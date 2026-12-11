// Страница каждой модели (владелец, 15 ноября: «как у Mononova — нажмёшь на диван, целая вкладка: размер, чертёж, 3D, всё аккуратно»).
// Запуск: node tools/model-pages.mjs  → ricca/models/<имя>.html и dist/RICCA-site/models/<имя>.html, + адреса в sitemap.xml.
// Страницы пишутся только для моделей из каталога: без hidden и без категорий, у которых нет своей страницы (стулья, столы).
// Модель скрыли — скрипт назовёт её лишний файл: удалить его в обеих папках и добавить адрес в tools/ricca-extra/_redirects и dist/RICCA-site/_redirects.
// Данные — js/catalog-data.js; габариты — тем же расчётом, что в конструкторе (js/cfg/params.js → dims).
import fs from 'fs';
const ROOT = new URL('..', import.meta.url).pathname;
const { decodeCfg } = await import(ROOT + 'ricca/js/cfg/share.js');
const { dims, normalize } = await import(ROOT + 'ricca/js/cfg/params.js');
globalThis.window = {}; await import(ROOT + 'ricca/js/catalog-data.js');
const ALL = window.RICCA_CATALOG_ALL;
const CATS = { sofas: ['Диваны', 'Диван'], beds: ['Кровати', 'Кровать'], armchairs: ['Кресла', 'Кресло'], poufs: ['Пуфы и банкетки', 'Пуф'], chairs: ['Стулья', 'Стул'], tables: ['Столы', 'Стол'] };
const SITE = 'https://ricca.design';
/* страницы категорий (владелец, 29 ноября, «План SEO»): настоящие адреса вместо #catalog/… — тексты в tools/category-pages.json */
const CATURL = { sofas: '/divany', beds: '/krovati', armchairs: '/kresla', poufs: '/pufy' };
const catHref = (c) => CATURL[c] || `/#catalog/${c}`;
/* 8 декабря (проверка сайта): у угловых диванов в крошках ещё одно звено — так страница /uglovye-divany получает ссылки со своих моделей */
const SUBCAT = { corner: ['Угловые диваны', '/uglovye-divany'] };
const WA = (t) => `https://wa.me/77079550808?text=${encodeURIComponent(t)}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
await import(ROOT + 'ricca/js/fabrics-data.js');
/* число коллекций и цветов считаем по js/fabrics-data.js и подставляем в тексты вместо {{коллекций}} и {{цветов}} (8 декабря: на /tkani стояло
   «46 коллекций» в шапке и «37 коллекций» в тексте) — так цифра везде одна и сама меняется вместе с данными */
const LIB = window.RICCA_FABRIC_LIBRARY.types.filter((t) => t.collections.length);
const N_COL = LIB.reduce((s, t) => s + t.collections.length, 0), N_CLR = LIB.reduce((s, t) => s + t.collections.reduce((q, k) => q + k.colours.length, 0), 0);
const nums = (s) => s.replace(/\{\{коллекций\}\}/g, `${N_COL} ${plural(N_COL, 'коллекция', 'коллекции', 'коллекций')}`).replace(/\{\{цветов\}\}/g, `${N_CLR} ${plural(N_CLR, 'цвет', 'цвета', 'цветов')}`);
/* статьи (tools/articles.json, «План SEO», этап 5): ссылки на них — из страниц категорий и из раздела «Ткань» каждой модели */
const ART = fs.existsSync(ROOT + 'tools/articles.json') ? JSON.parse(nums(fs.readFileSync(ROOT + 'tools/articles.json', 'utf8'))).articles : [];
/* страницы-палитры тканей (tools/fabric-pages.mjs, 3 декабря): плитки велюра ведут на /velyur, Paddington — на свою страницу */
const FP = (() => { const o = { type: {}, coll: {} }; try { const j = JSON.parse(fs.readFileSync(ROOT + 'tools/fabric-pages.json', 'utf8'));
  for (const p of j.pages) { if (typeof p.ids === 'string' && p.ids.startsWith('type:')) o.type[p.ids.slice(5)] = p.slug; else for (const id of p.ids) o.coll[id] = '/' + p.slug; } } catch (e) { /* нет файла — как раньше */ } return o; })();
const artLink = (parent) => ART.filter((a) => a.parent === parent).map((a) => `<p class="mp-link"><a href="/stati/${a.slug}">${esc(a.h1)}</a></p>`).join('');
const nb = (s) => esc(s).replace(/ (—|–)/g, '&nbsp;$1').replace(/(^|\s)([а-яёА-ЯЁa-z]{1,2}) /g, '$1$2&nbsp;');
/* в текстах категорий и статей ссылка пишется как [текст](/адрес) — только внутренние адреса; rich — для страницы, plain — для описаний и разметки */
const rich = (s) => nb(s).replace(/\[([^\]]+)\]\((\/[^)\s"]*)\)/g, '<a href="$2">$1</a>');
const plain = (s) => String(s).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
const slug = (m) => m.short.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const cm = (v) => Math.round(v * 100);

function size(m) {
  if (!m.cfg || m.nosize) return '';   // nosize (каталог): размеров от владельца нет — габарит на странице не пишем
  try { const s = decodeCfg(m.cfg.startsWith('t.') ? m.cfg : 't.' + m.cfg); const d = dims(s.type, normalize(s.type, s.params)); return `${cm(d.w)} × ${cm(d.d)} × ${cm(d.h)} см`; } catch { return ''; }
}

const cfgOf = (m) => (m.cfg.startsWith('t.') ? m.cfg : 't.' + m.cfg);
const cfgHref = (m) => `/configurator.html#cfg=v1~${cfgOf(m)}${m.fab ? `&f=${encodeURIComponent(m.fab)}` : ''}${m.glb ? `&m=${encodeURIComponent(m.id)}` : ''}`;
function seat(m) {
  if (!m.cfg || m.nosize || !['sofas', 'armchairs'].includes(m.category)) return '';
  try { const s = decodeCfg(cfgOf(m)); const p = normalize(s.type, s.params); return p.seatH ? `Высота сиденья — ${cm(p.seatH)}&nbsp;см, глубина посадки — ${cm(p.seatD)}&nbsp;см.` : ''; } catch { return ''; }
}
/* палитра на странице — только свои коллекции RICCA (букле, велюр, экокожа): крупные квадраты, ссылка на цвет в разделе «Ткани» */
const FAB = window.RICCA_FABRIC_LIBRARY.types.flatMap((t) => t.collections).filter((c) => /^ricca/.test(c.id))
  .flatMap((c) => c.colours.map((k, i) => ({ ...k, id: c.id, n: i + 1, kind: c.kind.split(':')[0] }))
    .filter((k, i) => (c.id === 'ricca' ? [0, 3, 6, 9, 12, 15].includes(i) : i < 3))).slice(0, 12);
const ATL = [['01', 'Каркас', 'Фанера и&nbsp;массив дерева. Детали вырезает станок с&nbsp;ЧПУ SCM&nbsp;— точно по&nbsp;чертежу.', 'img/process/atelier-02-cnc-1000.webp'],
  ['02', 'Пошив', 'Кроим по&nbsp;лекалам модели, шьём на&nbsp;промышленных машинах Dürkopp Adler.', 'img/process/atelier-04-sew-1000.webp'],
  ['03', 'Обивка', 'Обтяжка вручную: ткань без складок, швы по&nbsp;линии. Собираем, проверяем, упаковываем.', 'img/process/atelier-05-uph-1000.webp']];
const TIGHT = fs.existsSync(ROOT + 'ricca/img/catalog/t/tight.json') ? JSON.parse(fs.readFileSync(ROOT + 'ricca/img/catalog/t/tight.json', 'utf8')) : {};
const VIEWS = fs.existsSync(ROOT + 'ricca/img/drawings/views.json') ? JSON.parse(fs.readFileSync(ROOT + 'ricca/img/drawings/views.json', 'utf8')) : {};
const DET = /-(d\d|z\d|c\d)/, ZOOM = /-z\d/, REAL = /-d\d/;   // z — увеличенные вырезки: на крупном кадре размыты (владелец: «ужас, дешевит»), на странице не ставим
/* кадр, который на самом деле стоит на странице: студийное фото заранее вырезано 4:3 (img/catalog/t/, tight.json). Его же отдаём в og:image и в разметку —
   исходный файл без /t/ в копию для хостинга не попадает (8 декабря: у 25 страниц превью вело на 404) */
const tight = (p0) => { const t = TIGHT[p0.src]; return t ? { ...p0, src: t[0], src600: t[0].replace('.webp', '-900.webp'), w: t[1], h: t[2], w6: 900 } : p0; };
/* late — слайд галереи, кроме первого: на телефоне его не видно, пока не листнёшь, но браузер качал его вместе с главным фото. Адрес лежит в data-src,
   его подставляет js/model.js после загрузки страницы или при первом касании галереи; без JS фото даёт <noscript> (стиль NOJS прячет пустой тег) */
const pic = (p0, sizes, lazy, alt, late = false) => {
  const p = tight(p0), src = (d) => `${d}src="/${esc(p.src)}"${p.src600 ? ` ${d}srcset="/${esc(p.src600)} ${p.w6 || 600}w, /${esc(p.src)} ${p.w || 1400}w" sizes="${sizes}"` : ''}`;
  const rest = ` width="${p.w || 1200}" height="${p.h || 900}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
  return late ? `<img ${src('data-')}${rest}<noscript><img ${src('')}${rest}</noscript>` : `<img ${src('')}${rest}`;
};
const NOJS = '<noscript><style>.mp-gal img[data-src] { display: none; }</style></noscript>';
/* шрифт заранее, как на главной: иначе текст сначала рисуется запасным шрифтом и на второй секунде перерисовывается */
const FONTS = ['cyrillic', 'latin'].map((k) => `<link rel="preload" as="font" type="font/woff2" href="/fonts/montserrat/montserrat-${k}-var-normal.woff2" crossorigin>`).join('\n');
/* настоящие размеры картинки для og:image:width / height — из заголовка файла (webp и jpeg) */
const SIZES = {};
function imgSize(rel) {
  if (SIZES[rel]) return SIZES[rel];
  const b = fs.readFileSync(ROOT + 'ricca/' + rel); let w = 0, h = 0;
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16);
    if (k === 'VP8X') { w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3); }
    else if (k === 'VP8L') { const n = b.readUInt32LE(21); w = 1 + (n & 0x3fff); h = 1 + ((n >>> 14) & 0x3fff); }
    else if (k === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  } else if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length;) { const k = b[i + 1]; if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break; } i += 2 + b.readUInt16BE(i + 2); }
  }
  if (!w || !h) throw new Error('не прочитан размер картинки: ' + rel);
  return (SIZES[rel] = [w, h]);
}
/* метки для превью ссылки в мессенджерах и соцсетях: адрес — тот же, что в canonical, размеры картинки — настоящие */
const og = (u, type, title, desc, image) => { const [w, h] = imgSize(image); return `<meta property="og:type" content="${type}">
<meta property="og:site_name" content="RICCA DESIGNS">
<meta property="og:url" content="${u}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/${esc(image)}">
<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta name="twitter:card" content="summary_large_image">`; };
const NAMES = new Set(ALL.flatMap((x) => [x.reading, x.short]).filter(Boolean));   // имена моделей: с них описание для поиска со строчной не начинаем

function page(m) {
  const [catName, kind] = CATS[m.category] || ['Каталог', m.type];
  const title = m.name, nm = esc(m.short), sz = size(m), u = `${SITE}/models/${slug(m)}`;
  /* каждый кадр — на странице один раз (владелец, 16 ноября: «два раза повторяются — дешевит»): виды → первый экран, четвёртый вид → 3D, крупные планы → «Дизайн» */
  const views = m.photos.filter((p) => !DET.test(p.src));
  const has3d = !!m.cfg && !m.no3d;   // no3d (каталог): 3D модели снято с сайта — ни кнопки, ни раздела «3D-модель», ни чертежа
  const hero = has3d && views.length >= 4 ? views.slice(0, 3) : views;
  const p3d = has3d && views.length >= 4 ? views[3] : null;
  const det = m.photos.filter((p) => REAL.test(p.src)).slice(0, 3);   // только настоящие крупные планы съёмки (-d); своих вырезок не ставим (владелец, 16 ноября)
  const heroL = hero.length ? hero : m.photos.slice(0, 1);
  const drw = has3d && VIEWS[slug(m)];   // три вида чертежа на прозрачном фоне (img/drawings/<имя>-front|side|top.webp, размеры — views.json)
  const same = ALL.filter((x) => !x.hidden && x.category === m.category && x.id !== m.id && x.photos?.length && x.short);   // скрытые модели в «похожие» не идут
  const i0 = same.findIndex((x) => ALL.indexOf(x) > ALL.indexOf(m));
  const rec = [...same.slice(Math.max(i0, 0)), ...same.slice(0, Math.max(i0, 0))].slice(0, 4);
  /* описание для поиска — до 160 знаков (8 декабря 2026): «Диван Svira на заказ в Алматы: первое предложение описания» и короткий хвост, если помещается.
     После двоеточия — со строчной, если фраза начинается с обычного русского слова (не с имени модели и не с латиницы).
     Короткому описанию (меньше 110 знаков) дописываем размер с фото, если он есть */
  const first = (m.description.match(/^.*?[.!?](?=\s|$)/) || [m.description])[0];
  const low = NAMES.has((first.match(/[A-Za-zА-Яа-яЁё-]+/) || [''])[0]) ? first : first.replace(/^([«"(]?)([А-ЯЁ])(?=[а-яё])/, (_, q, c) => q + c.toLowerCase());
  let desc = `${title} на заказ в Алматы: ${low}`;
  if (desc.length > 158) desc = desc.slice(0, 157).replace(/[\s,;:—-]+\S*$/, '') + '…';
  const fit = (a, b) => ((a + b).length <= 160 ? a + b : a), TAIL = ' До 30 дней, гарантия 5 лет.';
  desc = sz && fit(desc, TAIL).length < 110 ? fit(fit(desc, ` На фото ${sz}.`), TAIL) : fit(desc, TAIL);
  /* крошки: Главная / категория / (Угловые диваны) / модель — одни и те же на странице и в разметке.
     На экране уже 360 px второе слово звена («диваны») прячет css/model.css (.mp-crumbs__w), чтобы крошки остались в одну строку */
  const sub = Object.entries(SUBCAT).filter(([tag]) => m.category === 'sofas' && (m.tags || []).includes(tag)).map(([, v]) => v);
  const trail = [['Главная', '/'], [catName, catHref(m.category)], ...sub];
  /* разметка: страница модели, а не «товар» — у товара Google требует цену, отзывы или рейтинг, а цен на сайте нет (8 декабря, проверка сайта).
     Фото — те же файлы, что стоят на странице; about связывает страницу с карточкой компании на главной (@id …/#ricca) */
  const pics = [...new Set([...heroL, ...(p3d ? [p3d] : []), ...det].map((p) => tight(p).src))].slice(0, 6);
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemPage', '@id': `${u}#page`, url: u, name: title, description: m.description, inLanguage: 'ru',
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/${pics[0]}` }, image: pics.map((x) => `${SITE}/${x}`), about: { '@id': `${SITE}/#ricca` }, isPartOf: { '@type': 'WebSite', url: `${SITE}/`, name: 'RICCA DESIGNS' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [...trail.map(([name, href]) => [name, SITE + href]), [title, u]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  const img = (p, sizes, lazy = true, late = false) => pic(p, sizes, lazy, p.alt || title, late);
  const zoom = () => '';   // увеличение в браузере мылит на iPhone — изделие крупно даёт заранее вырезанный кадр (tight-crops.py)
  const fig = (p, cls = '') => `<figure class="mp-ph${p.studio && !p.scene && !DET.test(p.src) ? ' is-studio' : ''}${cls}"${p.studio && !p.scene && !DET.test(p.src) ? zoom(p) : ''}>${img(p, '(min-width: 960px) 60vw, 100vw')}</figure>`;
  const acc = (t, body, open = false) => `<details class="mp-acc"${open ? ' open' : ''}><summary>${t}<span class="mp-acc__i" aria-hidden="true"></span></summary><div class="mp-acc__b">${body}</div></details>`;
  const sec = (id, h, text, inner = '') => `<section class="mp-sec" id="${id}" aria-labelledby="${id}-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="${id}-t">${h}</h2>${text ? `<div class="mp-sec__p">${text}</div>` : ''}</div>${inner}</section>`;
  const waModel = WA(`Здравствуйте! Пришлите, пожалуйста, 3D-модель «${title}» для дизайн-проекта.`);
  return `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/model-pages.mjs из js/catalog-data.js — правки вручную пропадут при следующем запуске -->
<title>${esc(title)} на заказ в Алматы — RICCA DESIGNS</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${u}">
${og(u, 'website', `${title} — RICCA DESIGNS`, m.description, pics[0])}
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
${FONTS}
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
${NOJS}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body data-view-id="${esc(m.id)}" data-view-cat="${esc(m.category)}">
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="${catHref(m.category)}">‹ ${catName}</a>
</header>
<main>
<div class="mp-hero">
  <div class="mp-gal" aria-label="Фото модели" data-gal>${heroL.map((p, i) => `<figure class="mp-ph${p.studio && !p.scene ? ' is-studio' : ''}"${p.studio && !p.scene ? zoom(p) : ''}>${img(p, '(min-width: 960px) 60vw, 100vw', i > 0, i > 0)}</figure>`).join('')}</div>
  ${heroL.length > 1 ? `<p class="mp-gal__n" aria-hidden="true"><span data-gal-i>1</span> / ${heroL.length}</p>` : ''}
  <div class="mp-info">
    <nav class="mp-crumbs" aria-label="Вы здесь">${trail.map(([name, href]) => `<a href="${href}">${sub.some((x) => x[1] === href) ? esc(name).replace(/ (.+)$/, '<span class="mp-crumbs__w"> $1</span>') : esc(name)}</a><span aria-hidden="true">/</span>`).join('')}<span aria-current="page">${nm}</span></nav>
    ${m.subtitle && m.subtitle !== kind ? `<p class="mp-k">${esc(m.subtitle)}</p>` : ''}
    <h1 class="mp-t">${esc(title)}</h1>
    <p class="mp-d">${nb(m.description)}</p>
    ${sz ? `<p class="mp-size"><span>${sz.replace(' см', '')}</span> см · ширина × глубина × высота</p>` : ''}
    <div class="mp-acts">
      <a class="mp-btn" href="${WA(`Здравствуйте! Интересует ${title}. Подскажите стоимость и сроки.`)}" target="_blank" rel="noopener">Узнать цену</a>
      ${has3d ? `<a class="mp-btn mp-btn--line" href="${cfgHref(m)}">Собрать в 3D</a>` : `<a class="mp-btn mp-btn--line" href="#write">Написать нам</a>`}
    </div>
    <div class="mp-accs">
      ${acc('Размеры', `${sz ? `<p>На фото: ${sz} (ширина × глубина × высота).</p>` : ''}<p>${nb(m.sizes)}</p>${seat(m) ? `<p>${seat(m)}</p>` : ''}`, true)}
      ${acc('Ткань и наполнение', `<p>${nb(m.materials)}</p><p>${nb(m.filling)}</p>`)}
      ${acc('Доставка, сборка, упаковка', `<p>${nb(m.delivery)}. По Алматы привозим и собираем сами; в другие города отправляем транспортной компанией.</p><p>Каждое изделие упаковываем в плотную плёнку и картон, углы защищаем.</p>`)}
      ${acc('Сроки и гарантия', `<p>Изготовление&nbsp;— ${nb(m.lead.replace(/^До/, 'до'))}</p><p>Гарантия 5&nbsp;лет: если обнаружится брак, заменим. Срок службы&nbsp;— от&nbsp;15&nbsp;лет.</p>`)}
    </div>
  </div>
</div>

${drw ? sec('draw', 'Чертёж', `<p>Три проекции и&nbsp;точные габариты в&nbsp;сантиметрах. Пропорции выстраиваем под ваше пространство&nbsp;— чертёж пересчитается в&nbsp;конструкторе.</p><p class="mp-link"><a href="${cfgHref(m)}&draw=1">Открыть чертёж в&nbsp;конструкторе</a></p>`,
  `<div class="mp-draw">${[['front', 'Вид спереди'], ['side', 'Вид сбоку'], ['top', 'Вид сверху']].filter(([k]) => drw[k]).map(([k, t]) => `<figure class="mp-draw__v mp-draw__v--${k}"><img src="/img/drawings/${slug(m)}-${k}.webp" width="${drw[k][0]}" height="${drw[k][1]}" alt="Чертёж: ${esc(title)}, ${t.toLowerCase()} с размерами в сантиметрах" loading="lazy" decoding="async"></figure>`).join('')}</div>`) : ''}

${has3d ? sec('three', '3D-модель', `<p>Рассмотрите модель со&nbsp;всех сторон, примерьте ткань и&nbsp;размер&nbsp;— в&nbsp;3D-конструкторе. Для архитекторов и&nbsp;дизайнеров подготовим 3D-модель для&nbsp;проекта.</p>
  <p class="mp-dl"><a href="${waModel}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M4 15v4h16v-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>Получить 3D-модель ${nm}</a></p>`,
  `<a class="mp-3d" href="${cfgHref(m)}">${p3d ? `${fig(p3d)}<span class="mp-3d__b">Открыть в 3D</span>` : '<span class="mp-btn mp-btn--line">Открыть в 3D</span>'}</a>`) : ''}

${sec('design', 'Дизайн', `<p>Форму и&nbsp;пропорции выстраиваем под ваше пространство, ткань подбираем вместе&nbsp;— в&nbsp;шоуруме или по&nbsp;фото.</p>`,
  det.length ? `<div class="mp-stack">${det.map((p) => fig(p)).join('')}</div>` : '')}

${sec('comfort', 'Комфорт', m.category === 'beds'
  ? `<p>Изголовье бывает высоким и&nbsp;низким, с&nbsp;мягкими «крыльями» по&nbsp;бокам или из&nbsp;двух подушек. Высоту изголовья и&nbsp;размер под матрас согласуем на&nbsp;проекте.</p><p>Ткани для обивки можно посмотреть в&nbsp;<a href="/shourum">шоуруме</a>.</p>`
  : `<p>Мягкость посадки подбираем индивидуально&nbsp;— от&nbsp;обволакивающей до&nbsp;упругой.${seat(m) ? ` ${seat(m)}` : ''}</p><p>Оценить посадку можно в&nbsp;<a href="/shourum">шоуруме</a>&nbsp;— вживую и&nbsp;не&nbsp;торопясь.</p>`)}

${sec('fabric', 'Ткань', `<p>Велюр, букле, шенилл и&nbsp;экокожа. В&nbsp;шоуруме образцы можно потрогать и&nbsp;сравнить при дневном свете.</p><p class="mp-link"><a href="/tkani">Вся палитра тканей</a></p><p class="mp-link"><a href="/shourum">Шоурум в&nbsp;Алматы</a></p>${artLink('tkani')}`,
  `<ul class="mp-fab" role="list">${FAB.map((f) => `<li><a href="/#fabric-${f.id}-${f.n}"><img src="/${esc(f.src450 || f.src900)}" width="600" height="600" alt="Ткань: ${esc(f.kind)}, ${esc(f.name.toLowerCase())}" loading="lazy" decoding="async"><span>${esc(f.name)}<small>${esc(f.kind)}</small></span></a></li>`).join('')}</ul>`)}

${sec('atelier', 'Сделано в&nbsp;Алматы', `<p>Каждую модель шьём в&nbsp;своём ателье&nbsp;— от&nbsp;первого эскиза до&nbsp;последнего стежка.</p><p class="mp-link"><a href="/#atelier">Подробнее об&nbsp;ателье</a></p>`,
  `<ol class="mp-atl" role="list">${ATL.map(([n, h, t, s]) => `<li><figure class="mp-ph"><img src="/${s}" width="1000" height="1250" alt="" loading="lazy" decoding="async"></figure><p class="mp-atl__n">${n}</p><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol>`)}


${rec.length ? `<section class="mp-sec mp-rec" aria-labelledby="rec-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="rec-t">Ещё ${catName.toLowerCase()}</h2></div>
  <ul class="mp-rec__l" role="list">${rec.map((x) => { const p = x.photos.find((q) => q.studio && !q.scene) || x.photos[0]; return `<li><a href="/models/${slug(x)}"><span class="mp-rec__ph"><img src="/${esc(p.src600 || p.src)}" width="600" height="450" alt="" loading="lazy" decoding="async"></span><span class="mp-rec__n">${esc(x.name)}</span></a></li>`; }).join('')}</ul>
</section>` : ''}
<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(title)}">
  <h2 class="mp-ask__t" id="ask-t">Оставить заявку</h2>
  <p class="mp-ask__p">Перезвоним и&nbsp;рассчитаем стоимость ${esc(m.name.replace(/^\S+/, (w) => ({ Диван: 'дивана', Кровать: 'кровати', Кресло: 'кресла', Пуф: 'пуфа', Банкетка: 'банкетки', Стул: 'стула', Стол: 'стола' })[w] || w.toLowerCase()))} и&nbsp;сроки.</p>
  <div data-lead data-lead-interest="${m.category === 'sofas' ? 'sofa' : m.category === 'beds' ? 'bed' : 'other'}"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="${WA(`Здравствуйте! Интересует ${title}.`)}">WhatsApp</a>.</p></noscript>
</section>
</main>
<footer class="mp-foot"><p><a href="/">RICCA DESIGNS</a> · Ателье мягкой мебели · <a href="/dizayneram">Дизайнерам&nbsp;интерьера</a></p><p>Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2 · <a href="tel:+77079550808">+7&nbsp;(707)&nbsp;955-08-08</a></p><p class="mp-legal"><a href="/privacy">Политика конфиденциальности</a><a href="/oferta">Публичная оферта</a><a href="/dokumenty">Документы и&nbsp;реквизиты</a></p><p class="mp-copy">© 2026 RICCA DESIGNS. Фотографии, тексты, 3D-модели и&nbsp;чертежи принадлежат RICCA DESIGNS. Копирование и&nbsp;использование без письменного разрешения строго запрещены.</p></footer>
</body>
</html>
`;
}

/* 8 декабря (проверка сайта): страницы пишем только для того, что есть в каталоге, — без скрытых моделей (hidden) и без стульев и столов
   (у них нет страницы категории). Прежние адреса закрыты переадресацией в tools/ricca-extra/_redirects. */
const list = ALL.filter((m) => !m.hidden && m.short && m.photos?.length && CATURL[m.category]);
for (const dir of ['ricca/models', 'dist/RICCA-site/models']) {
  fs.mkdirSync(ROOT + dir, { recursive: true });
  for (const m of list) fs.writeFileSync(`${ROOT}${dir}/${slug(m)}.html`, page(m));
  const stale = fs.readdirSync(ROOT + dir).filter((f) => f.endsWith('.html') && !list.some((m) => `${slug(m)}.html` === f));
  if (stale.length) console.log(`лишние файлы в ${dir} (нет в каталоге — удалить вручную и закрыть адрес в _redirects):`, stale.join(' '));
}
for (const f of ['css/model.css', 'js/model.js', 'css/lead.css', 'js/lead.js', 'js/analytics.js']) fs.copyFileSync(ROOT + 'ricca/' + f, ROOT + 'dist/RICCA-site/' + f);
fs.cpSync(ROOT + 'ricca/img/catalog/t', ROOT + 'dist/RICCA-site/img/catalog/t', { recursive: true });
fs.cpSync(ROOT + 'ricca/img/drawings', ROOT + 'dist/RICCA-site/img/drawings', { recursive: true });
// карта сайта: главная, en и страницы моделей
const sm = ROOT + 'dist/RICCA-site/sitemap.xml'; let s = fs.readFileSync(sm, 'utf8').replace(/\s*<url><loc>https:\/\/ricca\.design\/models\/[^]*?<\/url>/g, '');
const day = new Date().toISOString().slice(0, 10);
s = s.replace('</urlset>', list.map((m) => `  <url><loc>${SITE}/models/${slug(m)}</loc><lastmod>${day}</lastmod><priority>0.7</priority></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(sm, s);
console.log('страниц:', list.length, 'без размера:', list.filter((m) => !size(m)).map((m) => m.id).join(' '));

/* ---------- Страницы категорий: /divany, /uglovye-divany, /modulnye-divany, /krovati, /kresla, /pufy, /tkani (владелец, 29 ноября: «План SEO для ricca.design», этап 1).
   Каталог на главной открывается окном по #catalog/… — для поисковика это одна страница; здесь у каждой категории свой адрес, заголовок,
   текст, вопросы-ответы и обычные ссылки на все модели. Вид — как у страниц моделей (css/model.css), тексты — tools/category-pages.json. */
const CP = JSON.parse(nums(fs.readFileSync(ROOT + 'tools/category-pages.json', 'utf8'))).pages;
await import(ROOT + 'ricca/js/models-data.js');
const SHOW = (window.RICCA_MODELS || []).map((x) => String(x.id).replace(/^m-/, ''));   // порядок «витрины», как в каталоге на главной
const VIS = window.RICCA_CATALOG.filter((m) => !m.hidden && m.short && m.photos?.length);
const ord = (m) => { const i = SHOW.indexOf(m.id); return i < 0 ? 1e4 + VIS.indexOf(m) : i; };
/* pick в category-pages.json — тег модели (corner, modular): на странице только модели с этим тегом; PICKRE — какие из них ставить в первые три кадра */
const picked = (c) => VIS.filter((m) => m.category === c.cat && (!c.pick || (m.tags || []).includes(c.pick)));
const PICKRE = { corner: /Углов/, modular: /Модульн/ };
const cAcc = (t, body) => `<details class="mp-acc"><summary>${t}<span class="mp-acc__i" aria-hidden="true"></span></summary><div class="mp-acc__b">${body}</div></details>`;
const cSec = (id, h, text, inner = '') => `<section class="mp-sec" id="${id}" aria-labelledby="${id}-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="${id}-t">${h}</h2>${text ? `<div class="mp-sec__p">${text}</div>` : ''}</div>${inner}</section>`;
const studio = (x) => x.photos.find((q) => q.studio && !q.scene) || x.photos[0];
const FOOT = `<footer class="mp-foot"><p><a href="/">RICCA DESIGNS</a> · Ателье мягкой мебели · <a href="/dizayneram">Дизайнерам&nbsp;интерьера</a></p><p>Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2 · <a href="tel:+77079550808">+7&nbsp;(707)&nbsp;955-08-08</a></p><p class="mp-legal"><a href="/privacy">Политика конфиденциальности</a><a href="/oferta">Публичная оферта</a><a href="/dokumenty">Документы и&nbsp;реквизиты</a></p><p class="mp-copy">© 2026 RICCA DESIGNS. Фотографии, тексты, 3D-модели и&nbsp;чертежи принадлежат RICCA DESIGNS. Копирование и&nbsp;использование без письменного разрешения строго запрещены.</p></footer>`;
const FABSEC = cSec('fabric', 'Ткань', `<p>Велюр, букле, шенилл и&nbsp;экокожа. В&nbsp;шоуруме образцы можно потрогать и&nbsp;сравнить при дневном свете.</p><p class="mp-link"><a href="/tkani">Вся палитра тканей</a></p><p class="mp-link"><a href="/shourum">Шоурум в&nbsp;Алматы</a></p>${artLink('tkani')}`,
  `<ul class="mp-fab" role="list">${FAB.map((f) => `<li><a href="/#fabric-${f.id}-${f.n}"><img src="/${esc(f.src450 || f.src900)}" width="600" height="600" alt="Ткань: ${esc(f.kind)}, ${esc(f.name.toLowerCase())}" loading="lazy" decoding="async"><span>${esc(f.name)}<small>${esc(f.kind)}</small></span></a></li>`).join('')}</ul>`);
const ATLSEC = cSec('atelier', 'Сделано в&nbsp;Алматы', `<p>Каждую модель шьём в&nbsp;своём ателье&nbsp;— от&nbsp;первого эскиза до&nbsp;последнего стежка.</p><p class="mp-link"><a href="/#atelier">Подробнее об&nbsp;ателье</a></p>`,
  `<ol class="mp-atl" role="list">${ATL.map(([n, h, t, s]) => `<li><figure class="mp-ph"><img src="/${s}" width="1000" height="1250" alt="" loading="lazy" decoding="async"></figure><p class="mp-atl__n">${n}</p><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol>`);

function catPage(c) {
  const u = `${SITE}/${c.slug}`, par = c.parent && CP.find((x) => x.slug === c.parent);
  const lib = LIB, nCol = N_COL, nClr = N_CLR;
  const models = c.cat === 'fabrics' ? [] : picked(c).sort((a, b) => ord(a) - ord(b));
  const k = c.cat === 'fabrics' ? `${nCol} ${plural(nCol, 'коллекция', 'коллекции', 'коллекций')} · ${nClr} ${plural(nClr, 'цвет', 'цвета', 'цветов')}` : `Каталог · ${models.length} ${plural(models.length, 'модель', 'модели', 'моделей')}`;
  /* первый экран: три кадра — студийные фото первых моделей (тот же вырезанный кадр 4:3, что на страницах моделей); у тканей — первые цвета коллекций */
  const heroModels = [...models].sort((a, b) => (PICKRE[c.pick] ? (PICKRE[c.pick].test(b.subtitle || '') - PICKRE[c.pick].test(a.subtitle || '')) : 0)).slice(0, 3);
  const heroImgs = c.cat === 'fabrics'
    ? ['paddington', 'coco', 'empire'].map((id) => lib.flatMap((t) => t.collections).find((x) => x.id === id)).filter(Boolean)
      .map((x, i) => `<figure class="mp-ph">${pic({ src: x.colours[0].src900, src600: x.colours[0].src450, w6: 700, w: 1400, h: 1400 }, '(min-width: 960px) 60vw, 100vw', i > 0, `Ткань ${x.title}: ${x.kind.split(':')[0]}`, i > 0)}</figure>`)
    : heroModels.map((m, i) => `<figure class="mp-ph is-studio">${pic(studio(m), '(min-width: 960px) 60vw, 100vw', i > 0, `${m.name} — ${m.subtitle || m.type}`, i > 0)}</figure>`);
  const ogImg = c.cat === 'fabrics' ? 'img/v3/og-image-v3.jpg' : tight(studio(heroModels[0])).src;   // превью ссылки — первый кадр страницы, тот же файл
  const crumbs = [[1, 'Главная', `${SITE}/`], ...(par ? [[2, par.h1.replace(/ на заказ.*$/, ''), `${SITE}/${par.slug}`]] : []), [par ? 3 : 2, c.h1, u]];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.h1, description: c.description, url: u, isPartOf: { '@type': 'WebSite', url: `${SITE}/`, name: 'RICCA DESIGNS' }, about: { '@id': `${SITE}/#ricca` },
      ...(models.length ? { mainEntity: { '@type': 'ItemList', numberOfItems: models.length, itemListElement: models.map((m, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/models/${slug(m)}`, name: m.name })) } } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([position, name, item]) => ({ '@type': 'ListItem', position, name, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) }];
  const grid = models.length ? `<section class="mp-sec mp-rec" id="models" aria-labelledby="models-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="models-t">${esc(c.models_h)}</h2></div>
  <ul class="mp-rec__l" role="list">${models.map((m) => { const p = studio(m); return `<li><a href="/models/${slug(m)}"><span class="mp-rec__ph"><img src="/${esc(p.src600 || p.src)}" width="600" height="450" alt="${esc(m.name)}" loading="lazy" decoding="async"></span><span class="mp-rec__n">${esc(m.name)}</span>${m.subtitle ? `<span class="mp-rec__s">${esc(m.subtitle)}</span>` : ''}</a></li>`; }).join('')}</ul>
</section>` : '';
  const fabrics = c.cat === 'fabrics' ? lib.map((t) => cSec(`t-${t.id}`, esc(t.title), `<p>${t.collections.length} ${plural(t.collections.length, 'коллекция', 'коллекции', 'коллекций')} · ${t.collections.reduce((q, x) => q + x.colours.length, 0)} ${plural(t.collections.reduce((q, x) => q + x.colours.length, 0), 'цвет', 'цвета', 'цветов')}</p>${FP.type[t.id] ? `<p class="mp-link"><a href="/${FP.type[t.id]}">Все цвета и&nbsp;характеристики</a></p>` : ''}`,
    `<ul class="mp-fab" role="list">${t.collections.map((x) => { const k0 = x.colours[0]; return `<li><a href="${FP.coll[x.id] || (FP.type[t.id] ? `/${FP.type[t.id]}#${esc(x.id)}` : `/#fabric-${esc(x.id)}-1`)}"><img src="/${esc(k0.src450 || k0.src900)}"${k0.src240 ? ` srcset="/${esc(k0.src240)} 160w, /${esc(k0.src450)} 700w" sizes="(min-width: 960px) 16vw, 31vw"` : ''} width="700" height="700" alt="Ткань ${esc(x.title)}: ${esc(x.kind.split(':')[0])}" loading="lazy" decoding="async"><span>${esc(x.title)}<small>${esc(x.kind.split(':')[0])} · ${x.colours.length} ${plural(x.colours.length, 'цвет', 'цвета', 'цветов')}</small></span></a></li>`; }).join('')}</ul>`)).join('\n') : '';
  const kids = CP.filter((x) => x.parent === c.slug);
  const about = cSec('about', esc(c.about_h), c.intro.map((p) => `<p>${rich(p)}</p>`).join('')
    + (kids.length ? kids.map((x) => `<p class="mp-link"><a href="/${x.slug}">${esc(x.h1)}</a></p>`).join('') : '')
    + artLink(c.slug)
    + (c.cfg ? `<p class="mp-link"><a href="/configurator.html#cfg=v1~t.${c.cfg}">Собрать в&nbsp;3D-конструкторе</a></p>` : `<p class="mp-link"><a href="/configurator.html">Примерить ткань в&nbsp;3D</a></p>`)
    + (c.cat === 'fabrics' ? '<p class="mp-link"><a href="/shourum">Шоурум в&nbsp;Алматы</a></p>' : ''));   // 2 декабря: страница шоурума (tools/extra-pages.mjs)
  /* sections в category-pages.json — свои разделы страницы после «Как шьём…» (8 декабря: «Диван по фото или дизайн-проекту» на /divany) */
  const extra = (c.sections || []).map((x) => cSec(x.id, esc(x.h2), x.paras.map((p) => `<p>${rich(p)}</p>`).join(''))).join('\n');
  const interest = c.cat === 'sofas' ? 'sofa' : c.cat === 'beds' ? 'bed' : 'other';
  return `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/model-pages.mjs из tools/category-pages.json и js/catalog-data.js — правки вручную пропадут при следующем запуске -->
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${u}">
${og(u, 'website', `${c.h1} — RICCA DESIGNS`, c.description, ogImg)}
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
${FONTS}
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
${NOJS}
<style>/* подпись под названием модели в сетке категории — 2 px под названием, вторичный цвет (DESIGN.md 4.5);
  вопросы — обычным регистром: длинный вопрос капителью читается тяжело */
.mp-rec__s { display: block; margin-top: 2px; font-size: 12px; color: var(--ink-2); }
.mp-accs--qa .mp-acc summary { gap: 16px; padding: 14px 0; font: 400 15px/1.4 var(--sans); letter-spacing: 0; text-transform: none; }</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body>
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="${par ? `/${par.slug}` : '/#catalog'}">‹ ${par ? esc(par.h1.replace(/ на заказ.*$/, '')) : 'Каталог'}</a>
</header>
<main>
<div class="mp-hero">
  <div class="mp-gal" aria-label="${c.cat === 'fabrics' ? 'Ткани' : 'Модели'}" data-gal>${heroImgs.join('')}</div>
  ${heroImgs.length > 1 ? `<p class="mp-gal__n" aria-hidden="true"><span data-gal-i>1</span> / ${heroImgs.length}</p>` : ''}
  <div class="mp-info">
    <nav class="mp-crumbs" aria-label="Вы здесь"><a href="/">Главная</a><span aria-hidden="true">/</span>${par ? `<a href="/${par.slug}">${esc(par.h1.replace(/ на заказ.*$/, ''))}</a><span aria-hidden="true">/</span>` : ''}<span aria-current="page">${esc(c.h1.replace(/ (на заказ|для мягкой мебели).*$/, ''))}</span></nav>
    <p class="mp-k">${k}</p>
    <h1 class="mp-t">${nb(c.h1)}</h1>
    <p class="mp-d">${nb(c.lead)}</p>
    <div class="mp-acts">
      <a class="mp-btn" href="${WA(c.wa_text)}" target="_blank" rel="noopener">${esc(c.button)}</a>
      <a class="mp-btn mp-btn--line" href="#${models.length ? 'models' : `t-${lib[0].id}`}">${models.length ? 'Смотреть модели' : 'Смотреть ткани'}</a>
    </div>
    <div class="mp-accs mp-accs--qa">${c.faq.map((f) => cAcc(nb(f.q), `<p>${rich(f.a)}</p>`)).join('')}</div>
  </div>
</div>
${grid}
${fabrics}
${about}
${extra}
${c.cat === 'fabrics' ? '' : FABSEC}
${ATLSEC}
<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(c.page_name)}">
  <h2 class="mp-ask__t" id="ask-t">Оставить заявку</h2>
  <p class="mp-ask__p">${nb(c.cta)}</p>
  <div data-lead data-lead-interest="${interest}"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="${WA(c.wa_text)}">WhatsApp</a>.</p></noscript>
</section>
</main>
${FOOT}
</body>
</html>
`;
}
for (const dir of ['ricca', 'dist/RICCA-site']) for (const c of CP) fs.writeFileSync(`${ROOT}${dir}/${c.slug}.html`, catPage(c));
{ // карта сайта: страницы категорий — сразу после главной, /en и /horeca
  let s2 = fs.readFileSync(sm, 'utf8').replace(new RegExp(`\\s*<url><loc>https:\\/\\/ricca\\.design\\/(${CP.map((c) => c.slug).join('|')})<\\/loc>[^]*?<\\/url>`, 'g'), '');
  s2 = s2.replace('</urlset>', CP.map((c) => `  <url><loc>${SITE}/${c.slug}</loc><lastmod>${day}</lastmod><priority>0.8</priority></url>`).join('\n') + '\n</urlset>');
  fs.writeFileSync(sm, s2);
}
console.log('страниц категорий:', CP.length, CP.map((c) => `${c.slug}: ${c.cat === 'fabrics' ? '—' : picked(c).length}`).join(', '));

/* ---------- Статьи /stati/<адрес> (владелец, 29 ноября: «дальше по плану»; «План SEO», этап 5 — «Как выбрать диван на заказ», «Букле или велюр»).
   Тексты — tools/articles.json: собраны по данным сайта и открытым источникам, проверены отдельно на факты, правила владельца и язык.
   В абзацах ссылка пишется как [текст](/адрес) — только внутренние адреса. Вид — блок «Статьи» в css/model.css. */
function artPage(a) {
  const u = `${SITE}/stati/${a.slug}`, par = CP.find((x) => x.slug === a.parent);
  const parName = par.h1.replace(/ (на заказ|для мягкой мебели).*$/, '');
  const mod = a.modified || a.date;   // одна дата — в разметке (dateModified), в карте сайта и на странице под заголовком
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const ruDate = (iso) => { const [y, mo, d] = iso.split('-').map(Number); return `${d} ${MONTHS[mo - 1]} ${y}`; };
  const ORG = { '@type': 'Organization', '@id': `${SITE}/#ricca`, name: 'RICCA DESIGNS', url: `${SITE}/` };   // та же компания, что в разметке главной
  const words = [a.lead, ...a.sections.flatMap((s) => [...s.paras, ...(s.list || [])]), ...a.faq.flatMap((f) => [f.q, f.a])].join(' ').split(/\s+/).length;
  const fig = (im, first) => `<figure class="mp-art__ph${im.h >= im.w * .95 ? ' mp-art__ph--tall' : ''}"><img src="/${esc(im.path)}" width="${im.w}" height="${im.h}" alt="${esc(im.alt)}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"><figcaption>${nb(im.caption || im.alt)}</figcaption></figure>`;
  const imgs = a.images || [];
  const others = ART.filter((x) => x.slug !== a.slug);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.h1, description: a.description, inLanguage: 'ru', url: u, mainEntityOfPage: u,
      image: imgs.map((im) => `${SITE}/${im.path}`), datePublished: a.date, dateModified: mod,
      author: ORG, publisher: { ...ORG, logo: { '@type': 'ImageObject', url: `${SITE}/img/v3/favicon-v3.svg` } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[1, 'Главная', `${SITE}/`], [2, parName, `${SITE}/${par.slug}`], [3, a.h1, u]].map(([position, name, item]) => ({ '@type': 'ListItem', position, name, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) }];
  const body = a.sections.map((s, i) => `<section class="mp-art__s" aria-labelledby="s${i}-t"><h2 id="s${i}-t">${nb(s.h2)}</h2>${s.paras.map((p) => `<p>${rich(p)}</p>`).join('')}${s.list?.length ? `<ul class="mp-art__l" role="list">${s.list.map((li) => `<li>${rich(li)}</li>`).join('')}</ul>` : ''}${s.after ? s.after.map((p) => `<p>${rich(p)}</p>`).join('') : ''}</section>`
    + imgs.filter((im) => im.after_section === i).map((im) => fig(im, false)).join('')).join('\n');
  return `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/model-pages.mjs из tools/articles.json — правки вручную пропадут при следующем запуске -->
<title>${esc(a.title)} · RICCA DESIGNS</title>
<meta name="description" content="${esc(a.description)}">
<link rel="canonical" href="${u}">
${og(u, 'article', a.h1, a.description, (a.og || imgs[0]).path)}
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
${FONTS}
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
<style>.mp-accs--qa .mp-acc summary { gap: 16px; padding: 14px 0; font: 400 15px/1.4 var(--sans); letter-spacing: 0; text-transform: none; }</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body>
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="/${par.slug}">‹ ${esc(parName)}</a>
</header>
<main class="mp-art">
<div class="mp-info mp-art__head">
  <nav class="mp-crumbs" aria-label="Вы здесь"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="/${par.slug}">${esc(parName)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.crumb || a.h1)}</span></nav>
  <p class="mp-k">Статья · ${Math.max(2, Math.round(words / 180))} мин чтения</p>
  <h1 class="mp-art__t">${nb(a.h1)}</h1>
  <p class="mp-k">${mod === a.date ? 'Опубликовано' : 'Обновлено'} <time datetime="${mod}">${ruDate(mod)}</time></p>
  <p class="mp-d">${rich(a.lead)}</p>
  <div class="mp-acts">
    <a class="mp-btn" href="${WA(a.wa_text)}" target="_blank" rel="noopener">${esc(a.button)}</a>
    <a class="mp-btn mp-btn--line" href="/${par.slug}">${esc(a.button2)}</a>
  </div>
</div>
<div class="mp-art__body">
${imgs.filter((im) => im.after_section === -1).map((im) => fig(im, true)).join('')}
${body}
<section class="mp-art__s" aria-labelledby="faq-t"><h2 id="faq-t">Вопросы и ответы</h2><div class="mp-accs mp-accs--qa">${a.faq.map((f) => cAcc(nb(f.q), `<p>${rich(f.a)}</p>`)).join('')}</div></section>
<section class="mp-art__s" aria-label="Об авторе"><p>Статью подготовило ателье RICCA DESIGNS. Шьём мягкую мебель в&nbsp;Алматы с&nbsp;2015&nbsp;года, вопросы по&nbsp;тексту можно задать в&nbsp;<a href="${WA(`Здравствуйте! Вопрос по статье «${a.h1}».`)}" target="_blank" rel="noopener">WhatsApp</a>.</p></section>
<section class="mp-art__s" aria-labelledby="more-t"><h2 id="more-t">Читайте также</h2><div class="mp-art__more">${[...others.map((x) => [`/stati/${x.slug}`, x.h1]), [`/${par.slug}`, par.h1], ...(a.more || [])].map(([h, t]) => `<p class="mp-link"><a href="${esc(h)}">${nb(t)}</a></p>`).join('')}</div></section>
</div>
<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(a.h1)}">
  <h2 class="mp-ask__t" id="ask-t">Оставить заявку</h2>
  <p class="mp-ask__p">${nb(a.cta)}</p>
  <div data-lead data-lead-interest="${a.parent === 'divany' ? 'sofa' : 'other'}"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="${WA(a.wa_text)}">WhatsApp</a>.</p></noscript>
</section>
</main>
${FOOT}
</body>
</html>
`;
}
if (ART.length) {
  for (const dir of ['ricca/stati', 'dist/RICCA-site/stati']) { fs.mkdirSync(ROOT + dir, { recursive: true }); for (const a of ART) fs.writeFileSync(`${ROOT}${dir}/${a.slug}.html`, artPage(a)); }
  let s3 = fs.readFileSync(sm, 'utf8').replace(/\s*<url><loc>https:\/\/ricca\.design\/stati\/[^]*?<\/url>/g, '');
  s3 = s3.replace('</urlset>', ART.map((a) => `  <url><loc>${SITE}/stati/${a.slug}</loc><lastmod>${a.modified || a.date}</lastmod><priority>0.6</priority></url>`).join('\n') + '\n</urlset>');
  fs.writeFileSync(sm, s3);
  console.log('статей:', ART.length, ART.map((a) => a.slug).join(', '));
}
