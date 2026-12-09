// Проекты (объекты) ателье: раздел «Проекты» на главной (лента кадров, рецепт DESIGN.md 4.14) и страница каждого проекта
// /projects/<slug> — устроена как страница модели (css/model.css). Владелец, 17 ноября: «в сайт как в каталоге: сначала карусель,
// потом, когда „Подробнее“ нажимаешь, уходит в страницу». Данные — tools/projects-data.json.
// Порядок: сначала python3 tools/gen-en.py (пересобирает ricca/en.html из index.html), затем этот скрипт (ставит английский блок
// в dist/RICCA-site/en.html — там метки есть).
// Запуск: node tools/project-pages.mjs  → ricca/projects/*.html, блоки в index.html / en.html / horeca.html (между метками
// projects:start … projects:end), копии в dist/RICCA-site и адреса в sitemap.xml (дата меняется только у изменившейся страницы;
// SITEMAP=0 — карту сайта не трогать). В ricca/en.html меток нет (gen-en.py убирает комментарии) — этот файл скрипт не меняет.
import fs from 'fs';
const ROOT = new URL('..', import.meta.url).pathname;
const DATA = JSON.parse(fs.readFileSync(ROOT + 'tools/projects-data.json', 'utf8'));
const SITE = 'https://ricca.design';
const WA = (t) => `https://wa.me/77079550808?text=${encodeURIComponent(t)}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// неразрывные пробелы: перед тире и после коротких предлогов и союзов — строка не начинается с тире и не кончается предлогом
const nb = (s) => esc(s).replace(/ (—|–)/g, '&nbsp;$1').replace(/(^|[\s(«])([а-яёА-ЯЁa-zA-Z]{1,2}) (?=\S)/g, '$1$2&nbsp;');
const two = (n) => String(n).padStart(2, '0');

/* размер WebP из заголовка файла (без сторонних библиотек) */
function webpSize(file) {
  const b = fs.readFileSync(file); const tag = b.toString('ascii', 12, 16);
  if (tag === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (tag === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (tag === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  throw new Error('не WebP: ' + file);
}
function photo(p, id) {
  const meta = p.photos[id]; if (!meta) throw new Error(`${p.slug}: нет фото ${id} в photos`);
  const src = `${p.dir}/${p.prefix}${id}.webp`, small = `${p.dir}/${p.prefix}${id}-1000.webp`;
  const [w, h] = webpSize(ROOT + 'ricca/' + src), [sw] = webpSize(ROOT + 'ricca/' + small);
  return { id, src, small, w, h, sw, land: w > h, ...meta };
}
const img = (q, sizes, { lazy = true, alt = q.alt } = {}) =>
  `<img src="/${q.src}" srcset="/${q.small} ${q.sw}w, /${q.src} ${q.w}w" sizes="${sizes}" width="${q.w}" height="${q.h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
const href = (p) => `/projects/${p.slug}.html`;
/* со страницы проекта — ссылка на страницу для бизнеса /horeca (вид — как у ссылки на проект на самой /horeca: .mp-link.hr-prj).
   Подпись короткая: на телефоне 360–390 px она входит в одну строку; полный заголовок /horeca занял бы две тесные строки */
const HORECA = { href: '/horeca', text: 'Мебель для отелей и ресторанов' };

/* ───── раздел «Проекты» на главной ───── */
function homeBlock(lang) {
  const en = lang === 'en', S = en ? DATA.section.en : DATA.section;
  const T = en ? { swipe: 'swipe sideways', prev: 'Back', next: 'Forward', photos: 'project photos' } : { swipe: 'листайте вбок', prev: 'Назад', next: 'Вперёд', photos: 'фото проекта' };
  const tx = (s) => (en ? esc(s) : nb(s));
  const items = DATA.projects.map((p) => {
    const H = en ? p.home.en : p.home, strip = p.home.strip.map((id) => photo(p, id));
    return `  <div class="prj__item rv">
    <ul class="prj__strip" role="list" tabindex="0" aria-label="${esc(H.title)}: ${T.photos} — ${T.swipe}" data-strip>
${strip.map((q, i) => `      <li style="--ar:${q.w}/${q.h};--fx:${q.fx}%;--fy:${q.fy}%"><a href="${href(p)}" tabindex="-1">${img(q, '(min-width: 900px) 46vw, 78vw', { alt: en ? (q.altEn || `${H.title}: photo ${i + 1} of ${strip.length}`) : q.alt })}</a></li>`).join('\n')}
    </ul>
    <div class="wrap prj__meta">
      <span class="prj__n" aria-hidden="true" data-strip-n>01 / ${two(strip.length)}</span>
      <span class="prj__track" aria-hidden="true"><span class="prj__fill" data-strip-fill style="transform:scaleX(${(1 / strip.length).toFixed(4)})"></span></span>
      <button class="icon-btn prj__prev" type="button" aria-label="${T.prev}" data-strip-prev><svg class="ico" aria-hidden="true"><use href="#i-chev-l"/></svg></button>
      <button class="icon-btn prj__next" type="button" aria-label="${T.next}" data-strip-next><svg class="ico" aria-hidden="true"><use href="#i-chev-r"/></svg></button>
      <p class="prj__cap"><a class="prj__name" href="${href(p)}">${tx(H.title)}</a><span class="prj__line">${tx(H.line)}</span></p>
      <a class="btn btn--line prj__more" href="${href(p)}">${tx(H.link)}</a>
    </div>
  </div>`;
  }).join('\n');
  return `<!-- projects:start — раздел «Проекты» собирает tools/project-pages.mjs из tools/projects-data.json; руками не править -->
<section class="sec prj" id="projects" aria-labelledby="prj-title">
  <div class="wrap">
    <header class="shead rv">
      <h2 class="title" id="prj-title">${tx(S.title)}</h2>
      <p class="shead__line">${tx(S.line)}</p>
    </header>
  </div>
${items}
</section>
<!-- projects:end -->`;
}

/* ───── страница HoReCa: первый экран — фото объекта листаются (владелец, 17 ноября: «я думал, ты фотографии туда поставишь»),
   под текстом — ссылка на страницу проекта. Каждый кадр на странице один раз ───── */
function horecaGal() {
  const p = DATA.projects[0], ph = p.horecaHero.map((id) => photo(p, id));
  return `<!-- horeca-gal:start — собирает tools/project-pages.mjs; руками не править -->
  <div class="mp-gal mp-gal--tall" aria-label="Фото проекта: ${esc(p.home.title)}" data-gal>${ph.map((q, i) => `<figure class="mp-ph" style="--fx:${q.fx}%;--fy:${q.fy}%">${img(q, '(min-width: 960px) 58vw, 100vw', { lazy: i > 0 })}</figure>`).join('')}</div>
  <p class="mp-gal__n" aria-hidden="true"><span data-gal-i>1</span> / ${ph.length}</p>
  <!-- horeca-gal:end -->`;
}
function horecaBlock() {
  return `<!-- projects:start — собирает tools/project-pages.mjs; руками не править -->
    <p class="mp-link hr-prj">${DATA.projects.map((p) => `<a href="${href(p)}">Проект: ${nb(p.home.title.charAt(0).toLowerCase() + p.home.title.slice(1))}</a>`).join('')}</p>
    <!-- projects:end -->`;
}

/* ───── страница проекта ───── */
function page(p) {
  const P = p.page, u = `${SITE}/projects/${p.slug}`, cover = photo(p, p.cover);
  const used = new Set([p.cover]);
  /* ряды кадров зоны: горизонтальный — во всю ширину, два вертикальных подряд — парой, одиночный вертикальный — уже */
  const rows = (ids) => { const out = []; const ph = ids.map((id) => { if (used.has(id)) throw new Error(`${p.slug}: кадр ${id} стоит на странице дважды`); used.add(id); return photo(p, id); });
    for (let i = 0; i < ph.length; i++) { const a = ph[i], b = ph[i + 1];
      if (!a.land && b && !b.land) { out.push([a, b]); i++; } else out.push([a]); }
    return out; };
  const fig = (q, sizes) => `<figure class="pj-ph">${img(q, sizes)}${q.caption ? `<figcaption>${nb(q.caption)}</figcaption>` : ''}</figure>`;
  const zone = (z) => `<section class="mp-sec" id="${z.id}" aria-labelledby="${z.id}-t">
  <div class="mp-sec__in"><h2 class="mp-sec__t" id="${z.id}-t">${nb(z.name)}</h2><div class="mp-sec__p"><p>${nb(z.text)}</p></div></div>
  <div class="pj-stack">
${rows(z.photos).map((r) => (r.length === 2 ? `    <div class="pj-pair">${r.map((q) => fig(q, '(min-width: 960px) 28vw, 50vw')).join('')}</div>`
    : `    ${fig(r[0], '(min-width: 960px) 56vw, 100vw').replace('class="pj-ph"', `class="pj-ph${r[0].land ? '' : ' is-solo'}"`)}`)).join('\n')}
  </div>
</section>`;
  const zonesHtml = P.zones.map(zone).join('\n\n');
  const all = [cover, ...P.zones.flatMap((z) => z.photos.map((id) => photo(p, id)))];
  const ld = [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: P.h1, description: P.lead, url: u, image: all.map((q) => `${SITE}/${q.src}`), creator: { '@type': 'Organization', '@id': `${SITE}/#ricca`, name: 'RICCA DESIGNS', url: SITE + '/' } },   // тот же @id, что у компании на главной
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[1, 'Главная', `${SITE}/`], [2, DATA.section.title, `${SITE}/#projects`], [3, P.h1, u]].map(([position, name, item]) => ({ '@type': 'ListItem', position, name, item })) }];
  return `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/project-pages.mjs из tools/projects-data.json — правки вручную пропадут при следующем запуске -->
<title>${esc(p.meta.title)}</title>
<meta name="description" content="${esc(p.meta.description)}">
<link rel="canonical" href="${u}">
<meta property="og:title" content="${esc(p.meta.title)}">
<meta property="og:description" content="${esc(P.lead)}">
<meta property="og:image" content="${SITE}/${cover.src}">
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body>
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="/#projects">‹ ${esc(DATA.section.title)}</a>
</header>
<main>
<div class="pj-hero">
  <figure class="pj-hero__ph" style="--fx:${cover.fx}%;--fy:${cover.fy}%">${img(cover, '100vw', { lazy: false })}</figure>
  <div class="pj-hero__in">
    <div class="pj-hero__a">
      <p class="mp-k">${nb(P.kicker)}</p>
      <h1 class="mp-t">${nb(P.h1)}</h1>
    </div>
    <div class="pj-hero__b">
      <p class="mp-d">${nb(P.lead)}</p>
      <div class="mp-acts">
        <a class="mp-btn" href="${WA('Здравствуйте! Хочу обсудить мебель для объекта.')}" target="_blank" rel="noopener">Обсудить проект</a>
      </div>
      <p class="mp-link hr-prj"><a href="${HORECA.href}">${nb(HORECA.text)}</a></p>
    </div>
  </div>
</div>

<section class="mp-sec" id="made" aria-labelledby="made-t">
  <div class="mp-sec__in"><h2 class="mp-sec__t" id="made-t">${nb(P.madeTitle)}</h2></div>
  <ul class="pj-made" role="list">
${P.made.map((m) => `    <li><b>${nb(m.name)}</b><span>${nb(m.line)}</span></li>`).join('\n')}
  </ul>
</section>

${zonesHtml}

<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(P.h1)}">
  <h2 class="mp-ask__t" id="ask-t">Оставить заявку</h2>
  <p class="mp-ask__p">${nb(P.closingLine)}</p>
  <div data-lead data-lead-interest="other"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="https://wa.me/77079550808">WhatsApp</a>.</p></noscript>
</section>
</main>
<footer class="mp-foot"><p><a href="/">RICCA DESIGNS</a> · Ателье мягкой мебели · <a href="/dizayneram">Дизайнерам&nbsp;интерьера</a></p><p>Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2 · <a href="tel:+77079550808">+7&nbsp;(707)&nbsp;955-08-08</a></p><p class="mp-legal"><a href="/privacy">Политика конфиденциальности</a><a href="/oferta">Публичная оферта</a><a href="/dokumenty">Документы и&nbsp;реквизиты</a></p><p class="mp-copy">© 2026 RICCA DESIGNS. Фотографии, тексты, 3D-модели и&nbsp;чертежи принадлежат RICCA DESIGNS. Копирование и&nbsp;использование без письменного разрешения строго запрещены.</p></footer>
</body>
</html>
`;
}

/* ───── «Новости» на главной (владелец, 30 ноября: «наш последний проект… надо добавить в последние новости») ─────
   Главная новость — крупно, с фото и ссылкой; ниже — короткие новости строками. Данные — DATA.news в tools/projects-data.json.
   Стоит после «В деталях» (#popular), перед конструктором; вид — css/home.css, блок «Новости». */
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (d, en) => { const [, m, dd] = d.split('-').map(Number); return en ? `${MON_EN[m - 1]} ${dd}` : `${dd} ${MON[m - 1]}`; };
function newsBlock(lang) {
  const N = DATA.news; if (!N) return '';
  const en = lang === 'en', T = en ? N.en : N, tx = (s) => (en ? esc(s) : nb(s));
  const p = DATA.projects.find((x) => x.slug === N.lead.project), q = photo(p, N.lead.photo);
  const L = en ? N.lead.en : N.lead, url = en ? N.lead.hrefEn || N.lead.href : N.lead.href;
  return `<!-- news:start — раздел «Новости» собирает tools/project-pages.mjs из tools/projects-data.json (news); руками не править -->
<section class="sec nws" id="news" aria-labelledby="news-title">
  <div class="wrap">
    <header class="shead rv">
      <h2 class="title" id="news-title">${esc(T.title)}</h2>
      <p class="shead__line">${tx(T.line)}</p>
    </header>
    <div class="nws__grid">
      <article class="nws__lead rv">
        <a class="nws__ph" href="${url}" tabindex="-1" aria-hidden="true" style="--fx:${q.fx}%;--fy:${q.fy}%">${img(q, '(min-width: 960px) 56vw, 100vw', { alt: '' })}</a>
        <p class="nws__k"><time datetime="${N.lead.date}">${day(N.lead.date, en)}</time> · ${esc(L.tag)}</p>
        <h3 class="nws__t"><a href="${url}">${tx(L.title)}</a></h3>
        <p class="nws__p">${tx(L.text)}</p>
        <p class="nws__more"><a class="more" href="${url}">${esc(L.link)}</a></p>
      </article>
      <ul class="nws__list rv" role="list">
${N.items.map((it) => { const I = en ? it.en : it, h = en ? it.hrefEn || it.href : it.href; return `        <li><p class="nws__k"><time datetime="${it.date}">${day(it.date, en)}</time> · ${esc(I.tag)}</p><a class="nws__a" href="${h}">${tx(I.title)}</a></li>`; }).join('\n')}
      </ul>
    </div>
  </div>
</section>
<!-- news:end -->`;
}

/* ───── запись ───── */
const between = (s, block, findAnchor, file) => {
  const a = s.indexOf('<!-- projects:start'), b = s.indexOf('<!-- projects:end -->');
  if (a >= 0 && b > a) return s.slice(0, a) + block + s.slice(b + '<!-- projects:end -->'.length);
  const at = findAnchor(s); if (at < 0) throw new Error('нет места для блока «Проекты»: ' + file);
  return s.slice(0, at) + block + '\n\n' + s.slice(at);
};
/* главная: перед разделом «Нам доверяют» (вместе с его комментарием, если он стоит вплотную) */
const beforeTrust = (s) => { const sec = s.indexOf('<section class="sec trust"'); if (sec < 0) return -1;
  const c = s.lastIndexOf('<!--', sec), ce = s.indexOf('-->', c); return c >= 0 && ce >= 0 && ce < sec && !s.slice(ce + 3, sec).trim() ? c : sec; };
const beforeClients = (s) => s.indexOf('<section class="mp-sec" id="clients"');
/* has — признак, что раздел в файле уже есть. ricca/en.html пишет tools/gen-en.py: он убирает комментарии вместе с метками, а сам раздел
   (переведённый словарём) оставляет. В такой файл блок не вставляем: получилось бы два раздела с одним id */
const patch = (file, block, anchor, has) => { const f = ROOT + file; if (!fs.existsSync(f)) return; const s = fs.readFileSync(f, 'utf8');
  if (has && !s.includes('<!-- projects:start') && s.includes(has)) return;
  const t = between(s, block, anchor, file); if (t !== s) fs.writeFileSync(f, t); };

const changed = new Set();   // страницы, которые в этом запуске изменились (сравниваем с копией в dist) — им ставим новую дату в карте сайта
for (const p of DATA.projects) {
  const html = page(p), was = `${ROOT}dist/RICCA-site/projects/${p.slug}.html`;
  if (!fs.existsSync(was) || fs.readFileSync(was, 'utf8') !== html) changed.add(p.slug);
  for (const dir of ['ricca/projects', 'dist/RICCA-site/projects']) { fs.mkdirSync(ROOT + dir, { recursive: true }); fs.writeFileSync(`${ROOT}${dir}/${p.slug}.html`, html); }
  fs.cpSync(ROOT + 'ricca/' + p.dir, ROOT + 'dist/RICCA-site/' + p.dir, { recursive: true });
}
const HAS_PRJ = '<section class="sec prj" id="projects"', HAS_NEWS = '<section class="sec nws" id="news"';
patch('ricca/index.html', homeBlock('ru'), beforeTrust, HAS_PRJ);
patch('dist/RICCA-site/index.html', homeBlock('ru'), beforeTrust, HAS_PRJ);
patch('dist/RICCA-site/en.html', homeBlock('en'), beforeTrust, HAS_PRJ);
patch('ricca/en.html', homeBlock('en'), beforeTrust, HAS_PRJ);   // английский блок из данных проекта — только если в файле есть метки или раздела ещё нет
/* «Новости»: между метками news:start … news:end; при первой записи — перед разделом конструктора (с его комментарием) */
const beforeCfg = (s) => { const sec = s.indexOf('<section class="sec cfg"'); if (sec < 0) return -1;
  const c = s.lastIndexOf('<!--', sec), ce = s.indexOf('-->', c); return c >= 0 && ce >= 0 && ce < sec && !s.slice(ce + 3, sec).trim() ? c : sec; };
const patchNews = (file, block) => { const f = ROOT + file; if (!fs.existsSync(f) || !block) return; const t0 = fs.readFileSync(f, 'utf8'); let t = t0;
  const a = t.indexOf('<!-- news:start'), b = t.indexOf('<!-- news:end -->');
  if (a >= 0 && b > a) t = t.slice(0, a) + block + t.slice(b + '<!-- news:end -->'.length);
  else if (t.includes(HAS_NEWS)) return;   // раздел есть, меток нет (ricca/en.html после gen-en.py) — второй не вставляем
  else { const at = beforeCfg(t); if (at < 0) throw new Error('нет места для «Новостей»: ' + file); t = t.slice(0, at) + block + '\n\n' + t.slice(at); }
  if (t !== t0) fs.writeFileSync(f, t); };
patchNews('ricca/index.html', newsBlock('ru')); patchNews('dist/RICCA-site/index.html', newsBlock('ru'));
patchNews('ricca/en.html', newsBlock('en')); patchNews('dist/RICCA-site/en.html', newsBlock('en'));
patch('ricca/horeca.html', horecaBlock(), beforeClients);
{ const f = ROOT + 'ricca/horeca.html', t = fs.readFileSync(f, 'utf8'), a = t.indexOf('<!-- horeca-gal:start'), b = t.indexOf('<!-- horeca-gal:end -->');
  if (a >= 0 && b > a) fs.writeFileSync(f, t.slice(0, a) + horecaGal() + t.slice(b + '<!-- horeca-gal:end -->'.length)); }
fs.copyFileSync(ROOT + 'ricca/horeca.html', ROOT + 'dist/RICCA-site/horeca.html');
for (const f of ['css/model.css', 'css/home.css', 'css/site.css', 'js/site.js', 'js/model.js', 'css/lead.css', 'js/lead.js', 'js/analytics.js', 'js/lang-en.js', 'js/cfg-en.js']) fs.copyFileSync(ROOT + 'ricca/' + f, ROOT + 'dist/RICCA-site/' + f);
/* карта сайта: запись страницы правим на месте, порядок адресов не меняется; записи проектов, которых больше нет, убираем.
   Дата lastmod: DAY из окружения; без него — сегодняшняя, если страница в этом запуске изменилась или записи ещё не было, иначе прежняя
   (повторный запуск ничего не меняет). SITEMAP=0 — карту сайта не трогать (например, пока её правит другой скрипт) */
if (process.env.SITEMAP !== '0') {
  const sm = ROOT + 'dist/RICCA-site/sitemap.xml', s0 = fs.readFileSync(sm, 'utf8'), today = new Date().toISOString().slice(0, 10);
  const slugs = new Set(DATA.projects.map((p) => p.slug));
  let s = s0.replace(/\n?[ \t]*<url><loc>https:\/\/ricca\.design\/projects\/([^<]*)<\/loc>[^]*?<\/url>/g, (m, slug) => (slugs.has(slug) ? m : ''));
  for (const p of DATA.projects) {
    const loc = `<loc>${SITE}/projects/${p.slug}</loc>`, at = s.indexOf(`<url>${loc}<lastmod>`), from = at + `<url>${loc}<lastmod>`.length, to = s.indexOf('</lastmod>', from);
    const day = process.env.DAY || (changed.has(p.slug) || at < 0 ? today : s.slice(from, to));
    if (at >= 0) s = s.slice(0, from) + day + s.slice(to);
    else {   // записи нет или она в другом виде — ставим заново, перед </urlset>
      s = s.replace(new RegExp(`\\n?[ \\t]*<url>\\s*${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^]*?</url>`, 'g'), '');
      s = s.replace('</urlset>', `  <url>${loc}<lastmod>${day}</lastmod><priority>0.8</priority></url>\n</urlset>`);
    }
  }
  if (s !== s0) fs.writeFileSync(sm, s);
}
console.log('проектов:', DATA.projects.length, '· страниц:', DATA.projects.map((p) => `/projects/${p.slug}`).join(', '));
