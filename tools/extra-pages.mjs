// Страницы «Плана SEO», которые не строит tools/model-pages.mjs: /raboty («Наши работы») и /shourum («Шоурум в Алматы»).
// Тексты и настройки — tools/extra-pages.json; работы — ricca/js/works-data.js и список WORKS_SHOWN в ricca/js/site.js; офис — tools/projects-data.json.
// tools/model-pages.mjs ничего не экспортирует и при импорте сразу пишет 120 страниц моделей, категории, статьи и карту сайта, поэтому
// его НЕ импортируем: нужные куски шаблона повторены ниже (номера строк оригинала — в комментариях; менять вместе с ним).
//
// Запуск из корня репозитория:
//   node tools/extra-pages.mjs [--out <папка>]  → только черновик: raboty.html, shourum.html и report.json во временной папке; сайт не трогает
//   node tools/extra-pages.mjs --site            → ricca/raboty.html и ricca/shourum.html
//   node tools/extra-pages.mjs --dist            → то же + dist/RICCA-site/raboty.html и shourum.html, нужные фото в dist,
//                                                   адреса в dist/RICCA-site/sitemap.xml (прочие записи не трогает; дату меняет только у
//                                                   страницы, которая изменилась; SITEMAP=0 — карту сайта не трогать совсем)
//   node tools/extra-pages.mjs --links           → ссылка на /shourum на 6 страницах категорий и в 2 статьях (ricca и dist), один раз
// Перед записью скрипт проверяет обе страницы: без цен, без латинских слов вне списка (бренды), без запрещённых фото, один H1,
// title ≤ 60 и description ≤ 160 знаков, все фото и внутренние ссылки существуют, адрес/график/телефон совпадают с блоком «Шоурум» на главной.
// После полной сборки tools/build-ricca-dist.sh (она стирает dist) — запустить --dist ещё раз: сборка не знает об этих страницах, и их файлы,
// фото и адреса в карте сайта ставит только этот скрипт (как model-pages.mjs и project-pages.mjs — свои). В tools/ricca-extra/sitemap.xml
// адресов /raboty и /shourum нет намеренно: иначе после полной сборки карта сайта вела бы на две страницы, которых в dist ещё нет (404).
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = new URL('..', import.meta.url).pathname;
const J = JSON.parse(fs.readFileSync(ROOT + 'tools/extra-pages.json', 'utf8'));
const ARGS = process.argv.slice(2);
const DIST_MODE = ARGS.includes('--dist'), SITE_MODE = DIST_MODE || ARGS.includes('--site'), LINKS_MODE = ARGS.includes('--links');
const oi = ARGS.indexOf('--out');
const OUT = oi >= 0 ? path.resolve(ARGS[oi + 1]) : (process.env.EXTRA_OUT || path.join(os.tmpdir(), 'ricca-extra-pages'));
const DAY = process.env.DAY || new Date().toISOString().slice(0, 10);
const DIST = ROOT + 'dist/RICCA-site/';

/* ---- из tools/model-pages.mjs (строки 11, 15, 16, 20, 179, 182, 184) — без изменений, кроме nb(): у него добавлены правила для адреса ---- */
const SITE = 'https://ricca.design';
const WA = (t) => `https://wa.me/77079550808?text=${encodeURIComponent(t)}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* адрес не рвётся по строкам, как на главной («г.&nbsp;Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2»): «г.», «ул.», «пр.», «мкр.» — вместе
   со словом после них, номер дома с дробью — вместе с запятой перед ним, «ЖК» — вместе с названием в кавычках */
const nb = (s) => esc(s).replace(/ (—|–)/g, '&nbsp;$1').replace(/(^|\s)([а-яёА-ЯЁa-z]{1,2}) /g, '$1$2&nbsp;')
  .replace(/(^|[\s;(«])(г|ул|пр|мкр)\. /g, '$1$2.&nbsp;').replace(/, (\d+\/\d+)/g, ',&nbsp;$1').replace(/ЖК («)/g, 'ЖК&nbsp;$1');
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
const cSec = (id, h, text, inner = '') => `<section class="mp-sec" id="${id}" aria-labelledby="${id}-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="${id}-t">${h}</h2>${text ? `<div class="mp-sec__p">${text}</div>` : ''}</div>${inner}</section>`;
const FOOT = `<footer class="mp-foot"><p><a href="/">RICCA DESIGNS</a> · Ателье мягкой мебели · <a href="/dizayneram">Дизайнерам&nbsp;интерьера</a></p><p>Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2 · <a href="tel:+77079550808">+7&nbsp;(707)&nbsp;955-08-08</a></p><p class="mp-legal"><a href="/privacy">Политика конфиденциальности</a><a href="/oferta">Публичная оферта</a><a href="/dokumenty">Документы и&nbsp;реквизиты</a></p><p class="mp-copy">© 2026 RICCA DESIGNS. Фотографии, тексты, 3D-модели и&nbsp;чертежи принадлежат RICCA DESIGNS. Копирование и&nbsp;использование без письменного разрешения строго запрещены.</p></footer>`;
/* ссылки в абзацах — [текст](/адрес), как rich() в artPage (tools/model-pages.mjs, строка 297) */
const rich = (s) => nb(s).replace(/\[([^\]]+)\]\((\/[^)\s"]*)\)/g, '<a href="$2">$1</a>');
const link = ([t, h]) => `<p class="mp-link"><a href="${esc(h)}">${nb(t)}</a></p>`;
const NEWTAB = '<span class="sr-only"> (откроется в&nbsp;новой вкладке)</span>';

/* <head> и шапка — как у страниц категорий и статей (tools/model-pages.mjs, строки 218–249 и 312–339) */
const page = ({ title, description, url, ogTitle, ogImage, ogW, ogH, ogAlt, extraHead = '', style, ld, back, mainClass = '', body }) => `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/extra-pages.mjs из tools/extra-pages.json — правки вручную пропадут при следующем запуске -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${extraHead}<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/${esc(ogImage)}">
<meta property="og:image:width" content="${ogW}">
<meta property="og:image:height" content="${ogH}">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
<style>${style}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body>
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="${esc(back.href)}">‹ ${esc(back.text)}</a>
</header>
<main${mainClass ? ` class="${mainClass}"` : ''}>
${body}
</main>
${FOOT}
</body>
</html>
`;
const leadForm = (P) => `<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(P.page_name)}">
  <h2 class="mp-ask__t" id="ask-t">Оставить заявку</h2>
  <p class="mp-ask__p">${nb(P.cta)}</p>
  <div data-lead data-lead-interest="${esc(P.interest)}"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="${WA(P.wa_text)}">WhatsApp</a>.</p></noscript>
</section>`;
const crumbsLd = (name, u) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[1, 'Главная', `${SITE}/`], [2, name, u]].map(([position, n, item]) => ({ '@type': 'ListItem', position, name: n, item })) });
const crumbs = (t) => `<nav class="mp-crumbs" aria-label="Вы здесь"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">${esc(t)}</span></nav>`;

/* размер WebP из заголовка файла (tools/project-pages.mjs, строки 18–23) */
function webpSize(file) {
  const b = fs.readFileSync(file); const tag = b.toString('ascii', 12, 16);
  if (tag === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (tag === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (tag === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  throw new Error('не WebP: ' + file);
}

/* ═════════ «Наши работы» /raboty ═════════ */
async function raboty() {
  const T = J.raboty;
  /* работы — тот же источник, что у главной (ricca/js/works-data.js), и тот же список показанных (WORKS_SHOWN в ricca/js/site.js) */
  globalThis.window = globalThis.window || {};
  await import(ROOT + 'ricca/js/works-data.js');
  const ALLW = window.RICCA_WORKS || [];
  const siteJs = fs.readFileSync(ROOT + 'ricca/js/site.js', 'utf8');
  const owner = JSON.parse((siteJs.match(/const OWNER_WORKS = (\[[^\]]*\])/) || [])[1].replace(/'/g, '"'));
  const extra = [...(siteJs.match(/const WORKS_SHOWN = \[\.\.\.OWNER_WORKS, ([^\]]*)\]/) || [])[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const SHOWN = [...owner, ...extra];
  if (JSON.stringify(SHOWN) !== JSON.stringify(T.shown)) throw new Error(`список работ на сайте изменился: ${SHOWN.join(' ')} — обновите raboty.shown в tools/extra-pages.json`);
  /* skip — работы с главной, которые сюда не ставим (чужой знак в кадре и т. п.); override — подпись только на этой странице (works-data.js не меняем) */
  const SKIP = Object.keys(T.skip || {}), OVR = T.override || {};
  for (const id of [...SKIP, ...Object.keys(OVR)]) if (!SHOWN.includes(id)) throw new Error(`skip/override: работы ${id} нет на сайте`);
  const WORKS = ALLW.filter((w) => SHOWN.includes(w.id) && !SKIP.includes(w.id)).map((w) => ({ ...w, ...(OVR[w.id] || {}) }));   // порядок — как в works-data.js
  for (const w of WORKS) if (!T.alt[w.id] || T.alt[w.id].length < w.photos.length) throw new Error(`нет alt для ${w.id}`);
  for (const w of WORKS) for (const p of w.photos) for (const f of [p.src, p.src800]) if (!fs.existsSync(ROOT + 'ricca/' + f)) throw new Error('нет файла ' + f);

  /* офис — tools/projects-data.json (те же данные, что у tools/project-pages.mjs) */
  const PD = JSON.parse(fs.readFileSync(ROOT + 'tools/projects-data.json', 'utf8'));
  const OP = PD.projects.find((p) => p.slug === T.office.project);
  const oph = OP.photos[T.office.photo];
  if (!oph) throw new Error(`офис: нет кадра ${T.office.photo} в tools/projects-data.json`);
  const oBig = `${OP.dir}/${OP.prefix}${T.office.photo}.webp`, oSmall = `${OP.dir}/${OP.prefix}${T.office.photo}-1000.webp`;
  const [ow, oh] = webpSize(ROOT + 'ricca/' + oBig), [osw, osh] = webpSize(ROOT + 'ricca/' + oSmall);

  const u = `${SITE}/${T.slug}`, n = WORKS.length;
  const groups = T.groups.map((g) => ({ ...g, list: WORKS.filter((w) => w.cat === g.cat) })).filter((g) => g.list.length);
  let idx = 0;
  const card = (w) => {
    const p = w.photos[0], i = idx++;
    const set = p.w > p.w800 ? ` srcset="/${esc(p.src800)} ${p.w800}w, /${esc(p.src)} ${p.w}w" sizes="(min-width: 960px) 22vw, 46vw"` : '';
    const pos = p.pos && /^[\d.]+% [\d.]+%$/.test(p.pos) ? ` style="object-position:${p.pos}"` : '';
    return `<li id="w-${esc(w.id)}"><a href="/#work-${esc(w.id)}"><span class="mp-rec__ph"><img src="/${esc(p.src800)}"${set} width="${p.w800}" height="${p.h800}" alt="${esc(T.alt[w.id][0])}"${i === 0 ? ' fetchpriority="high"' : i < 4 ? '' : ' loading="lazy"'} decoding="async"${pos}></span><span class="mp-rec__n">${nb(w.title)}</span>${w.sub ? `<span class="mp-rec__s">${nb(w.sub)}</span>` : ''}</a></li>`;
  };
  const groupHtml = groups.map((g) => `<section class="mp-sec mp-rec" id="${g.id}" aria-labelledby="${g.id}-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="${g.id}-t">${esc(g.h2)}</h2><div class="mp-sec__p"><p>${g.list.length}&nbsp;${plural(g.list.length, 'работа', 'работы', 'работ')}</p></div></div>
  <ul class="mp-rec__l rb-l" role="list">${g.list.map(card).join('')}</ul>
  <div class="rb-more">${g.links.map(link).join('')}</div>
</section>`).join('\n');
  const chips = `<nav class="rb-chips" aria-label="${esc(T.chips_label)}">${groups.map((g) => `<a href="#${g.id}">${esc(g.h2)} <small>${g.list.length}</small></a>`).join('')}</nav>`;
  const office = cSec(T.office.id, esc(T.office.h2), `<p>${nb(T.office.text)}</p>`,
    `<ul class="pj-cards" role="list"><li><a href="${esc(T.office.href)}"><figure class="mp-ph pj-cards__ph" style="--fx:${oph.fx}%;--fy:${oph.fy}%"><img src="/${oSmall}" srcset="/${oSmall} ${osw}w, /${oBig} ${ow}w" sizes="(min-width: 960px) 56vw, 100vw" width="${osw}" height="${osh}" alt="${esc(oph.alt)}" loading="lazy" decoding="async"></figure><span class="pj-cards__n">${nb(OP.home.title)}</span><span class="pj-cards__l">${nb(OP.home.line)}</span></a></li></ul>`);
  const about = cSec('about', nb(T.about_h), T.intro.map((p) => `<p>${nb(p)}</p>`).join('') + T.about_links.map(link).join(''));

  /* разметка: ImageGallery (вид CollectionPage) + ItemList из ImageObject, BreadcrumbList */
  const imgObj = (w, p, k) => ({ '@type': 'ImageObject', contentUrl: `${SITE}/${p.src}`, thumbnailUrl: `${SITE}/${p.src800}`, width: p.w, height: p.h,
    name: (T.ld_name && T.ld_name[w.id]) || w.title, caption: T.alt[w.id][k], creator: { '@type': 'Organization', name: 'RICCA DESIGNS', url: `${SITE}/` },
    creditText: 'RICCA DESIGNS', copyrightNotice: '© RICCA DESIGNS' });
  const ld = [
    { '@context': 'https://schema.org', '@type': 'ImageGallery', name: T.h1, description: T.description, url: u, inLanguage: 'ru',
      isPartOf: { '@type': 'WebSite', url: `${SITE}/`, name: 'RICCA DESIGNS' }, about: { '@id': `${SITE}/#ricca` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/${T.og_image}` },
      mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: groups.flatMap((g) => g.list).map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: imgObj(w, w.photos[0], 0) })) },
      relatedLink: [`${SITE}${T.office.href}`, `${SITE}/divany`, `${SITE}/krovati`, `${SITE}/kresla`, `${SITE}/shourum`] },
    crumbsLd(T.crumb, u)];

  const og = WORKS.flatMap((w) => w.photos).find((p) => p.src === T.og_image);
  if (!og) throw new Error(`raboty.og_image (${T.og_image}) — не фото работы с этой страницы`);
  const html = page({
    title: T.title, description: T.description, url: u, ogTitle: T.og_title, ogImage: T.og_image, ogW: og.w, ogH: og.h,
    ogAlt: T.alt[WORKS.find((w) => w.photos.includes(og)).id][0], back: T.back, ld,
    style: `/* «Наши работы»: фото интерьеров — кадр 4 : 5 без полей (у моделей — 4 : 3 на белом); подпись — как у страниц категорий;
  фишки видов — ссылки на разделы страницы (работают без JS); первый экран — одна колонка, без закрепления */
.mp-rec__s { display: block; margin-top: 2px; font-size: 12px; color: var(--ink-2); }
.rb-l { margin-top: 16px; }   /* строка «5 работ» не прилипает к фото */
.rb-l .mp-rec__ph { aspect-ratio: 4 / 5; background: var(--mist); }
.rb-l .mp-rec__ph img { object-fit: cover; padding: 0; }
.rb-more { margin-top: 20px; padding: 0 var(--g); }
.rb-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }
.rb-chips a { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 16px; border: 1px solid var(--line); border-radius: var(--r-ctl, 6px); font-size: 13px; text-decoration: none; -webkit-tap-highlight-color: transparent; }
.rb-chips a:active { opacity: .6; }
.rb-chips small { font-size: 11px; color: var(--ink-2); }
@media (hover: hover) { .rb-chips a:hover { border-color: var(--ink); } }
@media (min-width: 960px) { .rb-head { position: static; padding: 56px var(--g) 8px; } .rb-head .mp-acts { max-width: 520px; } }`,
    body: `<div class="mp-info rb-head">
  ${crumbs(T.crumb)}
  <p class="mp-k">${esc(T.kicker)} · ${n} ${plural(n, 'работа', 'работы', 'работ')}</p>
  <h1 class="mp-t">${nb(T.h1)}</h1>
  <p class="mp-d">${nb(T.lead)}</p>
  <div class="mp-acts">
    <a class="mp-btn" href="${WA(T.wa_text)}" target="_blank" rel="noopener">${esc(T.button)}</a>
    <a class="mp-btn mp-btn--line" href="#${groups[0].id}">${esc(T.button2)}</a>
  </div>
  ${chips}
</div>
${groupHtml}
${office}
${about}
${leadForm(T)}`,
  });
  return { slug: T.slug, html, info: { count: n, groups: groups.map((g) => `${g.h2} ${g.list.length}`), skip: SKIP, override: Object.keys(OVR) }, skipIds: SKIP };
}

/* ═════════ «Шоурум в Алматы» /shourum — вид статьи (main.mp-art: одна колонка, на компьютере до 860 px) ═════════ */
function shourum() {
  const S = J.shourum, st = S.store, u = `${SITE}/${S.slug}`;
  const maps = S.maps || [], map0 = maps[0];
  if (!map0) throw new Error('shourum.maps: нужна хотя бы одна карта');
  const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${text}${NEWTAB}</a>`;
  const rows = [
    [S.phone.label, `<a href="tel:${esc(S.phone.tel)}">${nb(S.phone.text).replace(/ /g, '&nbsp;')}</a>`],
    [S.address.label, ext(map0.href, nb(S.address.text))],
    [S.hours.label, nb(S.hours.text)],
  ];
  const contacts = `<ul class="pj-made" role="list">${rows.map(([b, s]) => `<li><b>${nb(b)}</b><span>${s}</span></li>`).join('')}</ul>`;
  const R = S.route;
  const route = `<section class="mp-art__s" aria-labelledby="route-t"><h2 id="route-t">${nb(R.h2)}</h2>${[...R.paras, R.entrance, R.parking].filter(Boolean).map((p) => `<p>${rich(p)}</p>`).join('')}`
    + maps.map((m) => `<p class="mp-link">${ext(m.href, `Маршрут в&nbsp;${esc(m.name)}`)}</p>`).join('') + '</section>';
  /* «Отзывы» — свой раздел после фото: сначала ссылки «оставить отзыв» (review_write), затем страницы отзывов (reviews_href).
     Просьба одна для всех посетителей, без отбора довольных — этого требуют правила карт */
  const RV = S.reviews;
  const revLinks = [...maps.filter((m) => m.review_write).map((m) => [m.review_write, m.review_write_text]), ...maps.filter((m) => m.reviews_href).map((m) => [m.reviews_href, m.reviews_text])];
  for (const [h, t] of revLinks) if (!h || !t) throw new Error('shourum.maps: у ссылки на отзывы нужен и адрес, и текст (review_write + review_write_text, reviews_href + reviews_text)');
  const reviews = RV && revLinks.length ? `<section class="mp-art__s" aria-labelledby="rev-t"><h2 id="rev-t">${nb(RV.h2)}</h2>${(RV.paras || []).map((p) => `<p>${rich(p)}</p>`).join('')}`
    + revLinks.map(([h, t]) => `<p class="mp-link">${ext(h, nb(t))}</p>`).join('') + '</section>' : '';
  const V = S.see;
  const see = `<section class="mp-art__s" aria-labelledby="see-t"><h2 id="see-t">${nb(V.h2)}</h2><ul class="mp-art__l" role="list">${V.list.map((li) => `<li>${rich(li)}</li>`).join('')}</ul>${(V.after || []).map((p) => `<p>${rich(p)}</p>`).join('')}<div class="mp-art__more">${(V.links || []).map(link).join('')}</div></section>`;
  /* фото — внутри своего раздела: первое крупно (обрезка 4 : 5, до 480 px), остальные парой (.pj-pair, кадр целиком) */
  const P = S.photos.items || [];
  for (const p of P) for (const f of [p.src, p.src2x]) if (!fs.existsSync(ROOT + 'ricca/' + f)) throw new Error('нет файла ' + f);
  const img = (p, sizes) => `<img src="/${esc(p.src2x)}" srcset="/${esc(p.src)} ${p.w}w, /${esc(p.src2x)} ${p.w2x}w" sizes="${sizes}" width="${p.w2x}" height="${p.h2x}" alt="${esc(p.alt)}" loading="lazy" decoding="async"${p.pos && /^[\d.]+% [\d.]+%$/.test(p.pos) ? ` style="object-position:${p.pos}"` : ''}>`;
  const photos = P.length ? `<section class="mp-art__s" aria-labelledby="photos-t"><h2 id="photos-t">${nb(S.photos.h2)}</h2>`
    + `<figure class="sr-cover">${img(P[0], '(min-width: 960px) 480px, calc(100vw - 40px)')}<figcaption>${nb(P[0].caption)}</figcaption></figure>`
    + (P.length > 1 ? `<div class="pj-pair sr-photos">${P.slice(1).map((p) => `<figure class="pj-ph">${img(p, '(min-width: 960px) 390px, calc(50vw - 24px)')}<figcaption>${nb(p.caption)}</figcaption></figure>`).join('')}</div>` : '')
    + '</section>' : '';
  const big = (p) => `${SITE}/${p.src2x}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${u}#page`, url: u, name: S.h1, description: S.description, inLanguage: 'ru',
      isPartOf: { '@type': 'WebSite', url: `${SITE}/`, name: 'RICCA DESIGNS' },
      ...(P.length ? { primaryImageOfPage: { '@type': 'ImageObject', url: big(P[0]), width: P[0].w2x, height: P[0].h2x } } : {}),
      mainEntity: { '@id': `${SITE}/#ricca` }, breadcrumb: { '@id': `${u}#crumbs` } },
    /* тот же @id, что у FurnitureStore на главной: поисковик понимает, что это то же место. Без priceRange (без цен).
       hasMap — карта с пометкой ld_map (карточка Google), иначе первая; sameAs — Instagram и карточки компании на всех картах */
    { '@context': 'https://schema.org', '@type': 'FurnitureStore', '@id': `${SITE}/#ricca`, name: 'RICCA DESIGNS', ...(st.alternateName ? { alternateName: st.alternateName } : {}),
      url: `${SITE}/`, ...(st.logo ? { logo: `${SITE}/${st.logo}` } : {}), telephone: S.phone.tel, email: st.email,
      address: { '@type': 'PostalAddress', streetAddress: st.streetAddress, addressLocality: st.addressLocality, addressRegion: st.addressRegion, postalCode: st.postalCode, addressCountry: 'KZ' },
      geo: { '@type': 'GeoCoordinates', latitude: st.geo[0], longitude: st.geo[1] },
      openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: st.opens, closes: st.closes },
      hasMap: (maps.find((m) => m.ld_map) || map0).href, ...(P.length ? { image: P.map(big) } : {}), sameAs: [st.instagram, ...maps.map((m) => m.href)] },
    { ...crumbsLd(S.h1, u), '@id': `${u}#crumbs` }];
  const html = page({
    title: S.title, description: S.description, url: u, ogTitle: S.og_title, ogImage: S.og_image.path, ogW: S.og_image.w, ogH: S.og_image.h, ogAlt: S.og_image.alt,
    extraHead: `<meta name="geo.region" content="${esc(st.geo_region)}">\n<meta name="geo.placename" content="${esc(st.addressLocality)}">\n<meta name="geo.position" content="${st.geo[0]};${st.geo[1]}">\n`,
    back: S.back, ld, mainClass: 'mp-art',
    style: `/* «Шоурум»: вид статьи; строки контактов (.pj-made) внутри колонки — отступы уже даёт .mp-info; кадры из видео шоурума показываем
  сдержанно (BRIEF.md): первый — 4 : 5 до 480 px, остальные парой, у каждого подпись */
.mp-art .pj-made { padding: 0; margin-top: 24px; }
.mp-art .pj-made li { padding: 14px 0; }   /* три строки контактов ниже — кнопка «Записаться» видна на 390 × 700 */
.sr-cover { margin: 0; max-width: 480px; }
.sr-cover img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: var(--r-photo); background: var(--mist); }
.sr-cover figcaption { margin-top: 8px; font-size: 12px; line-height: 1.45; color: var(--ink-2); }
.sr-photos { margin-top: 24px; max-width: 780px; }
.sr-photos .pj-ph img { border-radius: var(--r-photo); }
.sr-photos .pj-ph figcaption { font-size: 12px; line-height: 1.45; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
/* компьютер: у страниц моделей блок .mp-info закреплён рядом с фото (css/model.css); здесь одна колонка — закреплённый блок с заголовком
   оставался на экране и закрывал текст и фото при прокрутке. Как у «Наших работ» (.rb-head) — не закрепляем */
@media (min-width: 960px) { .mp-art__head { position: static; } }`,
    body: `<div class="mp-info mp-art__head">
  ${crumbs(S.crumb)}
  <p class="mp-k">${esc(S.kicker)}</p>
  <h1 class="mp-art__t">${nb(S.h1)}</h1>
  <p class="mp-d">${nb(S.lead)}</p>
  ${contacts}
  <div class="mp-acts" data-fab-off>
    <a class="mp-btn" href="${WA(S.wa_text)}" target="_blank" rel="noopener">${nb(S.button)}${NEWTAB}</a>
    <a class="mp-btn mp-btn--line" href="${esc(map0.href)}" target="_blank" rel="noopener">Маршрут в&nbsp;${esc(map0.name)}${NEWTAB}</a>
  </div>
</div>
<div class="mp-art__body">
${route}
${see}
${photos}
${reviews}
</div>
${leadForm(S)}`,
  });
  return { slug: S.slug, html, info: { photos: P.length, maps: maps.map((m) => m.name) } };
}

/* ═════════ проверки (без браузера) ═════════ */
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function corpus(html) {
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  const ldText = [];
  (function walk(o, k) {
    if (Array.isArray(o)) o.forEach((x) => walk(x, k));
    else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, kk));
    else if (typeof o === 'string' && ['name', 'caption', 'description', 'headline', 'streetAddress', 'addressLocality', 'creditText', 'copyrightNotice'].includes(k)) ldText.push(o);
  })(ld);
  const visible = decode(html.replace(/<script[^]*?<\/script>|<style[^]*?<\/style>|<!--[^]*?-->/g, ' ').replace(/^[^]*?<body>/, '').replace(/<[^>]+>/g, ' '));
  const attrs = [...html.matchAll(/\s(?:alt|aria-label|title|content)="([^"]*)"/g)].map((m) => decode(m[1])).filter((v) => !/^(https?:|width=|\d|[A-Z]{2}-\d+$|website$|notranslate$)/.test(v));
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  return { ld, text: [visible, ...attrs, title, ...ldText].join('\n'), title, desc: decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '') };
}
function urlsOf(html) {
  const imgs = new Set(), links = new Set();
  for (const m of html.matchAll(/\ssrc="\/([^"]+)"/g)) imgs.add(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) for (const part of m[1].split(',')) imgs.add(part.trim().split(/\s+/)[0].replace(/^\//, ''));
  for (const m of html.matchAll(/content="https:\/\/ricca\.design\/(img\/[^"]+)"/g)) imgs.add(m[1]);
  for (const m of html.matchAll(/"(?:contentUrl|thumbnailUrl|url)":"https:\/\/ricca\.design\/(img\/[^"]+)"/g)) imgs.add(m[1]);
  for (const m of html.matchAll(/"https:\/\/ricca\.design\/(img\/[^"]+)"/g)) imgs.add(m[1]);
  for (const m of html.matchAll(/\shref="(\/[^"#?]*)/g)) links.add(m[1]);
  return { imgs: [...imgs].filter((x) => !/^(css|js)\//.test(x)), links: [...links] };
}
const BUILT = [`/${J.raboty.slug}`, `/${J.shourum.slug}`];   // эти две страницы появятся при записи
const pageFile = (base, p) => { if (p === '/') return base + 'index.html'; const s = p.replace(/^\//, ''); return [base + s, base + s + '.html', base + s + '/index.html'].find((f) => fs.existsSync(f) && fs.statSync(f).isFile()); };
function check(pg, extraForbidden = []) {
  const err = [];
  const { text, title, desc } = corpus(pg.html);
  if ([...title].length > 60) err.push(`title длиннее 60 знаков (${[...title].length})`);
  if ([...desc].length < 50 || [...desc].length > 160) err.push(`description ${[...desc].length} знаков (нужно 50–160)`);
  const h1 = (pg.html.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) err.push(`H1: ${h1}`);
  /* цены */
  const price = text.match(/₸|тенге|(?<![\p{L}])тг(?![\p{L}])|KZT|цен[аеуы]?\s+от|от\s*\d[\d\s ]*(?:₸|тг|тенге|руб|\$)|скидк|прайс/iu);
  if (price) err.push(`цена: «${price[0]}»`);
  if (/priceRange|"price"/.test(pg.html)) err.push('цена в разметке');
  /* латинские слова — бренды и поставщики: всё вне списка разрешённых */
  const allow = new Set([...(J.checks.latin_allow || []), ...((J.shourum.maps || []).flatMap((m) => m.name.match(/[A-Za-z]+/g) || []))]);
  const latin = [...new Set((text.match(/(?<![\p{L}\p{N}])[A-Za-zÀ-ÖØ-öø-ÿ]+(?![\p{L}])/gu) || []))].filter((w) => !allow.has(w));
  if (latin.length) err.push(`латинские слова не из списка checks.latin_allow (бренд?): ${latin.join(', ')}`);
  /* фото */
  const { imgs, links } = urlsOf(pg.html);
  const bad = [...(J.checks.forbidden_photos || []), ...extraForbidden];
  for (const f of imgs) {
    if (!fs.existsSync(ROOT + 'ricca/' + f)) err.push(`нет фото: ${f}`);
    const hit = bad.find((re) => new RegExp(re).test(f)); if (hit) err.push(`запрещённое фото: ${f} (${hit})`);
  }
  for (const l of links) if (!BUILT.includes(l) && !pageFile(ROOT + 'ricca/', l)) err.push(`ссылка никуда не ведёт: ${l}`);
  return { err, imgs, text };
}
function checkShourum(pg) {
  const S = J.shourum, c = check(pg), err = c.err, text = c.text;
  const t = text.toLowerCase();
  if (!S.route.parking && /парковк|стоянк/.test(t)) err.push('слово «парковка», а ответа владельца нет (shourum.route.parking пусто)');
  if (!S.route.entrance && /вход со двора|вход с улицы|этаж/.test(t)) err.push('про вход, а ответа владельца нет (shourum.route.entrance пусто)');
  const names = (S.maps || []).map((m) => m.name.toLowerCase()).join(' ');
  for (const [re, nm] of [[/google|гугл/, 'google'], [/яндекс|yandex/, 'яндекс']]) if (re.test(t) && !names.includes(nm)) err.push(`упомянуты карты ${nm}, а в shourum.maps их нет`);
  /* факты — как в блоке «Шоурум» на главной (его не трогаем; если там поменяют — скрипт остановится) */
  const home = fs.readFileSync(ROOT + 'ricca/index.html', 'utf8');
  const blk = decode(((home.match(/<section class="sec showroom"[^]*?<\/section>/) || [])[0] || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  for (const [what, v] of [['адрес', 'ул. Алишера Навои, 208/2'], ['ЖК', 'ЖК «Шахристан»'], ['график', flat(S.hours.text)], ['телефон', flat(S.phone.text)]]) if (!blk.includes(v)) err.push(`${what} «${v}» не совпадает с блоком «Шоурум» на главной`);
  if (!flat(S.address.text).includes('ул. Алишера Навои, 208/2')) err.push('адрес в shourum.address не тот, что на главной');
  /* карточки на картах — те же, что в разметке компании на главной (sameAs). В подвале и блоке «Шоурум» главной стоит короткая ссылка 2ГИС
     на ту же карточку — эти блоки не трогаем */
  for (const m of S.maps || []) if (!home.includes(`"${m.href}"`)) err.push(`карта «${m.name}»: адреса ${m.href} нет в разметке главной (sameAs)`);
  return { err };
}

/* ═════════ сборка ═════════ */
const R = await raboty();
const Sh = shourum();
const problems = [
  ...check(R, R.skipIds).err.map((e) => `/raboty: ${e}`),
  ...checkShourum(Sh).err.map((e) => `/shourum: ${e}`),
];
if (problems.length) { console.error('Проверка не прошла — ничего не записано:\n  ' + problems.join('\n  ')); process.exit(1); }

const written = [];
const put = (file, s) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, s); written.push(file.startsWith(ROOT) ? path.relative(ROOT, file) : file); };
if (!SITE_MODE && !LINKS_MODE) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of [R, Sh]) put(path.join(OUT, `${p.slug}.html`), p.html);
  put(path.join(OUT, 'report.json'), JSON.stringify({ day: DAY, raboty: R.info, shourum: Sh.info, checks: 'пройдены' }, null, 1));
}
if (SITE_MODE) for (const p of [R, Sh]) put(`${ROOT}ricca/${p.slug}.html`, p.html);
if (DIST_MODE) {
  /* изменилась ли страница в этом запуске (сравниваем с копией в dist) — от этого зависит дата в карте сайта */
  const changed = new Set([R, Sh].filter((p) => { const f = `${DIST}${p.slug}.html`; return !fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== p.html; }).map((p) => p.slug));
  for (const p of [R, Sh]) put(`${DIST}${p.slug}.html`, p.html);
  /* фото страниц: в dist кладём только недостающие или изменённые (img/v3 в dist сейчас без кадров шоурума) */
  const imgs = [...new Set([...check(R, R.skipIds).imgs, ...check(Sh).imgs])];
  let copied = 0;
  for (const f of imgs) {
    const a = ROOT + 'ricca/' + f, b = DIST + f;
    if (fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b))) continue;
    fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); copied++; written.push('dist/RICCA-site/' + f);
  }
  /* карта сайта — только в dist (как у model-pages.mjs и project-pages.mjs). Запись страницы правим на месте: порядок адресов не меняется.
     Дата lastmod: DAY из окружения; без него — сегодняшняя, если страница в этом запуске изменилась или записи ещё не было, иначе прежняя
     (повторный запуск ничего не меняет). SITEMAP=0 — карту сайта не трогать (например, пока её правит другой скрипт) */
  if (process.env.SITEMAP !== '0') {
    const sm = DIST + 'sitemap.xml', s0 = fs.readFileSync(sm, 'utf8'), reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let s = s0;
    for (const p of [R, Sh]) {
      const loc = `<loc>${SITE}/${p.slug}</loc>`, re = new RegExp(`(<url>${reEsc(loc)}<lastmod>)([^<]*)(</lastmod>)`), m = s.match(re);
      const day = process.env.DAY || changed.has(p.slug) || !m ? DAY : m[2];
      if (m) s = s.replace(re, `$1${day}$3`);
      else {   // записи нет или она в другом виде — ставим заново, перед </urlset>
        s = s.replace(new RegExp(`\\n?[ \\t]*<url>${reEsc(loc)}[^]*?</url>`, 'g'), '');
        s = s.replace('</urlset>', `  <url>${loc}<lastmod>${day}</lastmod><priority>0.8</priority></url>\n</urlset>`);
      }
    }
    if (s !== s0) { fs.writeFileSync(sm, s); written.push(path.relative(ROOT, sm)); }
  }
  console.log('фото скопировано в dist:', copied);
}
if (LINKS_MODE) {
  for (const P of J.links.patches) for (const f of P.files) for (const base of ['ricca/', 'dist/RICCA-site/']) {
    const file = ROOT + base + f; if (!fs.existsSync(file)) continue;
    const s = fs.readFileSync(file, 'utf8'); let t = s;
    if (P.after) {
      if (s.includes(P.after + P.insert)) continue;
      if (s.split(P.after).length !== 2) throw new Error(`${base}${f}: строка-якорь найдена не один раз: ${P.after}`);
      t = s.replace(P.after, P.after + P.insert);
    } else {
      if (s.includes(P.with)) continue;
      if (s.split(P.replace).length !== 2) throw new Error(`${base}${f}: фраза найдена не один раз: ${P.replace}`);
      t = s.replace(P.replace, P.with);
    }
    fs.writeFileSync(file, t); written.push(base + f);
  }
}
console.log('raboty:', R.info.count, 'работ —', R.info.groups.join(', '), (R.info.skip.length ? `· без: ${R.info.skip.join(', ')}` : ''), '· shourum: фото', Sh.info.photos, '· карты:', Sh.info.maps.join(', '));
console.log('проверки пройдены; записано:', written.length ? '\n  ' + written.join('\n  ') : 'ничего');
