// Страницы-палитры тканей: /velyur (весь велюр) и /paddington (владелец, 3 декабря: «собери в сайт и там напиши подробно…»,
// «Paddington — своя страница»). Показать клиенту все цвета крупно и характеристики каждой коллекции.
// Фото и цвета — ricca/js/fabrics-data.js (тот же источник, что у раздела «Ткани» на главной и у конструктора 3D);
// тексты и проверенные характеристики — tools/fabric-pages.json (у каждой строки источник: бирка, запись разбора или официальная страница).
// Шапка, подвал и форма — как у страниц tools/extra-pages.mjs (/raboty, /shourum); model-pages.mjs не импортируем (он при импорте пишет страницы).
//
// Запуск из корня:
//   node tools/fabric-pages.mjs            → черновик во временной папке (сайт не трогает), отчёт проверок
//   node tools/fabric-pages.mjs --site     → ricca/<slug>.html
//   node tools/fabric-pages.mjs --dist     → то же + dist/RICCA-site/<slug>.html, картинки для соцсетей и адреса в dist/RICCA-site/sitemap.xml
// Перед записью — проверки: без цен, без названий поставщиков (список в tools/fabric-pages.json → checks.banned), один H1,
// title ≤ 60 и description ≤ 160 знаков, все фото и внутренние ссылки существуют. После полной сборки build-ricca-dist.sh запустить --dist снова.
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = new URL('..', import.meta.url).pathname;
const J = JSON.parse(fs.readFileSync(ROOT + 'tools/fabric-pages.json', 'utf8'));
const ARGS = process.argv.slice(2);
const DIST_MODE = ARGS.includes('--dist'), SITE_MODE = DIST_MODE || ARGS.includes('--site');
const OUT = path.join(os.tmpdir(), 'ricca-fabric-pages');
const DAY = process.env.DAY || new Date().toISOString().slice(0, 10);
const DIST = ROOT + 'dist/RICCA-site/';
globalThis.window = {};
await import(ROOT + 'ricca/js/fabrics-data.js');
const LIB = window.RICCA_FABRIC_LIBRARY;

/* ---- из tools/extra-pages.mjs (там — из model-pages.mjs); менять вместе ---- */
const SITE = 'https://ricca.design';
const WA = (t) => `https://wa.me/77079550808?text=${encodeURIComponent(t)}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nb = (s) => esc(s).replace(/ (—|–)/g, '&nbsp;$1').replace(/(^|\s)([а-яёА-ЯЁa-z]{1,2}) /g, '$1$2&nbsp;').replace(/(\d) (\d{3})/g, '$1&nbsp;$2')
  .replace(/(\d) (см|г|циклов|°)/g, '$1&nbsp;$2');
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
const FOOT = `<footer class="mp-foot"><p><a href="/">RICCA DESIGNS</a> · Ателье мягкой мебели · <a href="/dizayneram">Дизайнерам&nbsp;интерьера</a></p><p>Алматы, ул.&nbsp;Алишера Навои,&nbsp;208/2 · <a href="tel:+77079550808">+7&nbsp;(707)&nbsp;955-08-08</a></p><p class="mp-legal"><a href="/privacy">Политика конфиденциальности</a><a href="/oferta">Публичная оферта</a><a href="/dokumenty">Документы и&nbsp;реквизиты</a></p><p class="mp-copy">© RICCA DESIGNS. Фото тканей — официальные снимки коллекций; цвет на экране может отличаться от живого образца.</p></footer>`;

/* ---- коллекции ---- */
const ALLC = LIB.types.flatMap((t) => t.collections.map((c) => ({ ...c, type: t })));
const byId = new Map(ALLC.map((c) => [c.id, c]));
const T = J.collections || {};
const idsOf = (p) => (typeof p.ids === 'string' && p.ids.startsWith('type:') ? LIB.types.find((t) => t.id === p.ids.slice(5)).collections.map((c) => c.id) : p.ids);
const fact = (id, re) => ((T[id] && T[id].facts) || []).find((f) => re.test(f.label));
const cfgHref = (c, n) => (c.no3d || c.colours[n].no3d ? '' : `/configurator.html#f=${encodeURIComponent(c.id)}:${n + 1}`);
const kindOf = (c) => (T[c.id] && T[c.id].kind) || c.kind || c.type.title.toLowerCase();
const colourCap = (c, k) => (/^№/.test(k.name) ? `${c.title} · ${k.name}` : `${c.title} · ${k.name}`);

/* ---- оформление: токены сайта (css/model.css, DESIGN.md раздел 2); углы 0, без теней; движение — только окно просмотра, при «меньше движения» без него ---- */
const STYLE = `/* Палитра ткани (tools/fabric-pages.mjs). Образцы крупно, по 2 в ряд на телефоне; нажатие — окно просмотра во весь экран. */
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.fp-intro .mp-d + .mp-d { margin-top: 12px; }
.fp-nav { display: flex; flex-wrap: wrap; gap: 8px; margin: 28px 0 0; padding: 0; list-style: none; }
.fp-nav a { display: inline-flex; align-items: baseline; gap: 6px; min-height: 44px; padding: 13px 14px 0; border: 1px solid var(--line); font: 500 12px/1 var(--sans); letter-spacing: .06em; text-decoration: none; -webkit-tap-highlight-color: transparent; }
.fp-nav small { font-size: 11px; letter-spacing: 0; color: var(--ink-2); font-variant-numeric: tabular-nums; }
.fp-nav a:active { background: var(--mist); }
.fp-tblw { margin: 36px 0 0; padding: 0 var(--g); overflow-x: auto; -webkit-overflow-scrolling: touch; }
.fp-tbl { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.fp-tbl th, .fp-tbl td { padding: 12px 12px 12px 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.fp-tbl thead th { font: 500 11px/1.3 var(--sans); letter-spacing: .08em; color: var(--ink-2); }
.fp-tbl tbody th { font-weight: 500; white-space: nowrap; }
.fp-tbl tbody th small { display: block; margin-top: 2px; font-size: 11px; font-weight: 400; color: var(--ink-2); }
.fp-tbl tbody th a { text-decoration: none; }
.fp-tbl td { white-space: nowrap; }
@media (max-width: 599px) { .fp-tbl tbody th { white-space: normal; } .fp-tbl th, .fp-tbl td { padding-right: 8px; } }
.fp-note { margin-top: 16px; max-width: 60ch; font-size: 12px; line-height: 1.55; color: var(--ink-2); }
.fp-kind { margin: -12px 0 18px; font-size: 13px; color: var(--ink-2); }
.fp-facts { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px 20px; margin: 24px 0 0; }
.fp-facts div { min-width: 0; }
.fp-facts dt { font-size: 11px; line-height: 1.4; letter-spacing: .06em; color: var(--ink-2); }
.fp-facts dd { margin: 4px 0 0; font-size: 15px; line-height: 1.4; }
.fp-list { margin: 20px 0 0; padding: 0; list-style: none; }
.fp-list li { position: relative; padding-left: 18px; }
.fp-list li + li { margin-top: 8px; }
.fp-list li::before { content: ''; position: absolute; left: 0; top: .72em; width: 6px; height: 1px; background: var(--ink); }
.fp-care { margin-top: 20px; font-size: 13px; color: var(--ink-2); }
.fp-care b { font-weight: 500; color: var(--ink); }
.fp-sw { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 8px; margin: 36px 0 0; padding: 0 var(--g); list-style: none; }
.fp-sw a { display: block; text-decoration: none; -webkit-tap-highlight-color: transparent; }
.fp-sw img { width: 100%; aspect-ratio: 1; object-fit: cover; background: var(--mist); transition: opacity .3s var(--ease); }
.fp-sw a:active img { opacity: .75; }
.fp-sw span { display: block; margin-top: 8px; font-size: 13px; line-height: 1.3; font-variant-numeric: tabular-nums; }
.fp-own { margin-top: 20px; }
.fp-box { width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 0; border: 0; background: #111111; color: #F5F6F8; }
.fp-box[open] { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }
.fp-box::backdrop { background: rgba(17, 17, 17, .6); }
.fp-box__top, .fp-box__bot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: max(8px, env(safe-area-inset-top, 0px)) var(--g) 8px; }
.fp-box__bot { padding: 8px var(--g) max(12px, env(safe-area-inset-bottom, 0px)); }
.fp-box__cap { min-width: 0; font: 500 13px/1.3 var(--sans); letter-spacing: .04em; font-variant-numeric: tabular-nums; }
.fp-box__n { display: block; margin-top: 4px; color: #A6A9AF; font-weight: 400; white-space: nowrap; }
.fp-box [data-fp-prev], .fp-box [data-fp-next] { font-size: 22px; letter-spacing: 0; }
.fp-box button, .fp-box__3d { display: inline-flex; align-items: center; justify-content: center; min-width: 48px; min-height: 48px; padding: 0 14px; border: 1px solid rgba(255, 255, 255, .2); background: none; color: inherit; font: 500 11px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.fp-box button:active, .fp-box__3d:active { background: rgba(255, 255, 255, .1); }
.fp-box button:focus-visible, .fp-box__3d:focus-visible { outline: 2px solid #F5F6F8; outline-offset: 2px; }
.fp-box__ph { display: grid; place-items: center; min-height: 0; overflow: hidden; padding: 0 var(--g); touch-action: pan-y pinch-zoom; }
.fp-box__ph img { width: auto; max-width: 100%; max-height: calc(100vh - 150px); max-height: calc(100dvh - 150px); object-fit: contain; }
.fp-box[open] .fp-box__ph img { animation: fp-in .3s var(--ease); }
@keyframes fp-in { from { opacity: .4; } to { opacity: 1; } }
.fp-w { display: none; }
.fp-tbl th:last-child, .fp-tbl td:last-child { padding-right: 0; text-align: right; }
@media (min-width: 600px) { .fp-sw { grid-template-columns: repeat(3, minmax(0, 1fr)); } .fp-w { display: table-cell; } }
@media (min-width: 960px) {
  .fp-sw { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px 12px; margin-top: 0; padding: 0 var(--g) 0 0; }
  .fp-tblw { padding: 0 var(--g) 0 0; margin-top: 0; }
  .fp-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (hover: hover) { .fp-sw a:hover img { opacity: .85; } .fp-nav a:hover { border-color: var(--ink); } .fp-box button:hover, .fp-box__3d:hover { background: rgba(255, 255, 255, .08); } }
@media (prefers-reduced-motion: reduce) { .fp-box[open] .fp-box__ph img { animation: none; } }`;

/* окно просмотра: без скрипта ссылка просто открывает большое фото */
const BOX = `<dialog class="fp-box" data-fp-box aria-label="Образец ткани крупно">
  <div class="fp-box__top"><p class="fp-box__cap" data-fp-cap></p><button type="button" data-fp-close aria-label="Закрыть">Закрыть</button></div>
  <div class="fp-box__ph"><img alt="" data-fp-img></div>
  <div class="fp-box__bot"><button type="button" data-fp-prev aria-label="Предыдущий цвет">‹</button><a class="fp-box__3d" data-fp-3d href="/configurator.html">Примерить в 3D</a><button type="button" data-fp-next aria-label="Следующий цвет">›</button></div>
</dialog>
<script>
(() => {
  const box = document.querySelector('[data-fp-box]'); if (!box || typeof box.showModal !== 'function') return;
  const img = box.querySelector('[data-fp-img]'), cap = box.querySelector('[data-fp-cap]'), d3 = box.querySelector('[data-fp-3d]');
  let list = [], i = 0, x0 = null;
  const show = (k) => {
    i = (k + list.length) % list.length; const a = list[i], th = a.querySelector('img');
    img.src = th.currentSrc || th.src; img.alt = th.alt;
    const hi = new Image(); hi.onload = () => { if (list[i] === a) img.src = hi.src; }; hi.src = a.href;
    cap.textContent = a.dataset.cap; const n = document.createElement('span'); n.className = 'fp-box__n'; n.textContent = (i + 1) + ' / ' + list.length; cap.append(n);
    if (a.dataset.cfg) { d3.href = a.dataset.cfg; d3.hidden = false; } else d3.hidden = true;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-fp]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); list = [...a.closest('[data-fp-list]').querySelectorAll('[data-fp]')]; show(list.indexOf(a)); box.showModal();
  });
  box.querySelector('[data-fp-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-fp-next]').addEventListener('click', () => show(i + 1));
  box.querySelector('[data-fp-close]').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  const ph = box.querySelector('.fp-box__ph');
  ph.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  ph.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); });
})();
</script>`;

function page(P, body, ld) {
  const url = `${SITE}/${P.slug}`;
  return `<!doctype html>
<html lang="ru" translate="no">
<head>
<meta charset="utf-8">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Создано tools/fabric-pages.mjs из tools/fabric-pages.json и js/fabrics-data.js — правки вручную пропадут при следующем запуске -->
<title>${esc(P.title)}</title>
<meta name="description" content="${esc(P.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(P.title)}">
<meta property="og:description" content="${esc(P.description)}">
<meta property="og:image" content="${SITE}/img/v3/${esc(P.slug)}-og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(P.og_alt)}">
<link rel="icon" href="/img/v3/favicon-v3.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/fonts-v3.css">
<link rel="stylesheet" href="/css/model.css">
<link rel="stylesheet" href="/css/lead.css">
<style>${STYLE}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/js/model.js" defer></script>
<script src="/js/winter.js" defer></script>
<script src="/js/analytics.js" defer></script>
<script src="/js/lead.js" defer></script>
</head>
<body>
<header class="mp-top">
  <a class="mp-top__logo" href="/" aria-label="RICCA DESIGNS — на главную"><b>RD</b><span>RICCA<small>DESIGNS · ALMATY</small></span></a>
  <a class="mp-top__back" href="${esc(P.back[1])}">‹ ${esc(P.back[0])}</a>
</header>
<main>
${body}
</main>
${FOOT}
${BOX}
</body>
</html>
`;
}

function colSection(c, P) {
  const t = T[c.id] || {}, own = P.own_page && P.own_page[c.id] && P.own_page[c.id] !== P.slug ? P.own_page[c.id] : '';
  const facts = (t.facts || []).filter((f) => f.public !== false);
  const n = c.colours.length;
  const text = [
    `<p class="fp-kind">${nb(kindOf(c))} · ${n}&nbsp;${plural(n, 'цвет', 'цвета', 'цветов')}</p>`,
    t.description ? `<p>${nb(t.description)}</p>` : '',
    facts.length ? `<dl class="fp-facts">${facts.map((f) => `<div><dt>${nb(f.label)}</dt><dd>${nb(f.value)}</dd></div>`).join('')}</dl>` : '',
    (t.features || []).length ? `<ul class="fp-list">${t.features.map((f) => `<li>${nb(f.text || f)}</li>`).join('')}</ul>` : '',
    (t.care || []).length ? `<p class="fp-care"><b>Уход.</b> ${t.care.map((s) => nb(s.replace(/\.$/, ''))).join('; ')}.</p>` : '',
    own ? `<p class="mp-link fp-own"><a href="/${esc(own)}">Отдельная страница ${esc(c.title)}</a></p>` : '',
    cfgHref(c, 0) ? `<p class="mp-link"><a href="${cfgHref(c, 0)}">Примерить в&nbsp;3D</a></p>` : '',
  ].join('');
  const sw = c.colours.map((k, i) => {
    const alt = `Велюр ${c.title}, цвет ${k.name}`;
    return `<li><a href="/${esc(k.src900)}" data-fp data-cap="${esc(colourCap(c, k))}"${cfgHref(c, i) ? ` data-cfg="${esc(cfgHref(c, i))}"` : ''}><img src="/${esc(k.src450)}" srcset="/${esc(k.src450)} 700w, /${esc(k.src900)} 1400w" sizes="(min-width: 960px) 15vw, (min-width: 600px) 31vw, 47vw" width="700" height="700" alt="${esc(alt)}" loading="lazy" decoding="async"><span>${esc(k.name)}</span></a></li>`;
  }).join('');
  return `<section class="mp-sec" id="${esc(c.id)}" aria-labelledby="${esc(c.id)}-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="${esc(c.id)}-t">${esc(c.title)}</h2><div class="mp-sec__p">${text}</div></div><ul class="fp-sw" role="list" data-fp-list aria-label="Цвета ${esc(c.title)}">${sw}</ul></section>`;
}

function build(P) {
  const ids = idsOf(P), cols = ids.map((id) => { const c = byId.get(id); if (!c) throw new Error(`${P.slug}: нет коллекции ${id} в fabrics-data.js`); return c; });
  const nClr = cols.reduce((s, c) => s + c.colours.length, 0), url = `${SITE}/${P.slug}`;
  const heroPick = P.hero.map((h) => { const [id, n] = h.split(':'); const c = byId.get(id); const k = c.colours[(+n || 1) - 1]; return { c, k }; });
  const hero = heroPick.map(({ c, k }, i) => `<figure class="mp-ph"><img src="/${esc(k.src900)}" srcset="/${esc(k.src450)} 700w, /${esc(k.src900)} 1400w" sizes="(min-width: 960px) 58vw, 100vw" width="1400" height="1400" alt="Велюр ${esc(c.title)}, цвет ${esc(k.name)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></figure>`).join('');
  const crumbs = `<nav class="mp-crumbs" aria-label="Вы здесь"><a href="/">Главная</a>${P.crumbs.map(([t, h]) => `<span aria-hidden="true">/</span><a href="${esc(h)}">${esc(t)}</a>`).join('')}<span aria-hidden="true">/</span><span aria-current="page">${esc(P.h1)}</span></nav>`;
  const k = `${P.kicker} · ${cols.length > 1 ? `${cols.length} ${plural(cols.length, 'коллекция', 'коллекции', 'коллекций')} · ` : ''}${nClr} ${plural(nClr, 'цвет', 'цвета', 'цветов')}`;
  const intro = (P.intro && P.intro.length ? P.intro : (T[ids[0]] && T[ids[0]].page_intro) || []).map((s) => `<p class="mp-d">${nb(s)}</p>`).join('');
  const nav = P.nav ? `<ul class="fp-nav" role="list" aria-label="Коллекции">${cols.map((c) => `<li><a href="#${esc(c.id)}">${esc(c.title)}<small>${c.colours.length}</small></a></li>`).join('')}</ul>` : '';
  const heroSec = `<section class="mp-hero"><div class="mp-gal" aria-label="Образцы" data-gal>${hero}</div><p class="mp-gal__n" aria-hidden="true">1 / ${heroPick.length}</p>
<div class="mp-info fp-intro">${crumbs}<p class="mp-k">${esc(k)}</p><h1 class="mp-t">${esc(P.h1)}</h1>${intro}${nav}
<div class="mp-acts"><a class="mp-btn" href="${WA(P.lead.wa_text)}" target="_blank" rel="noopener">Подобрать ткань<span class="sr-only"> (откроется WhatsApp)</span></a><a class="mp-btn mp-btn--line" href="/shourum">Шоурум</a></div></div></section>`;
  const val = (id, re) => { const f = fact(id, re); return f ? nb(f.value) : '—'; };
  const num = (id, re) => { const f = fact(id, re); const m = f && f.value.match(/\d[\d\s\u00a0]*\d|\d/); return m ? m[0].replace(/[\s\u00a0]/g, '').replace(/\B(?=(\d{3})+$)/g, '&nbsp;') : '—'; };
  const compare = P.compare ? `<section class="mp-sec" id="compare" aria-labelledby="compare-t"><div class="mp-sec__in"><h2 class="mp-sec__t" id="compare-t">Сравнить коллекции</h2><div class="mp-sec__p"><p>${nb('Главные цифры рядом: чем больше циклов истирания, тем дольше ткань сохраняет вид.')}</p><p class="fp-note">${nb('Износостойкость — сколько циклов истирания по методу Мартиндейла ткань выдержала в испытании. Плотность — вес погонного метра (г/м.п.) или квадратного метра (г/м²), как указано в характеристиках коллекции.')}</p></div></div>
<div class="fp-tblw"><table class="fp-tbl"><thead><tr><th scope="col">Коллекция</th><th scope="col">Циклов истирания</th><th scope="col">Плотность</th><th scope="col" class="fp-w">Ширина</th><th scope="col">Цветов</th></tr></thead><tbody>${cols.map((c) => `<tr><th scope="row"><a href="#${esc(c.id)}">${esc(c.title)}</a><small>${nb(kindOf(c))}</small></th><td>${num(c.id, /износ|истира/i)}</td><td>${val(c.id, /плотн|вес/i)}</td><td class="fp-w">${val(c.id, /ширин/i)}</td><td>${c.colours.length}</td></tr>`).join('')}</tbody></table></div></section>` : '';
  const lead = `<section class="mp-ask mp-ask--lead" id="write" aria-labelledby="ask-t" data-page-name="${esc(P.lead.page_name)}">
  <h2 class="mp-ask__t" id="ask-t">Подобрать ткань</h2>
  <p class="mp-ask__p">${nb(P.lead.cta)}</p>
  <div data-lead data-lead-interest="other"></div>
  <noscript><p class="mp-ask__p">Напишите нам в&nbsp;<a href="${WA(P.lead.wa_text)}">WhatsApp</a>.</p></noscript>
</section>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: P.title, description: P.description, url, inLanguage: 'ru', isPartOf: { '@type': 'WebSite', url: `${SITE}/`, name: 'RICCA DESIGNS' }, about: { '@id': `${SITE}/#ricca` },
      mainEntity: { '@type': 'ItemList', numberOfItems: cols.length, itemListElement: cols.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.title} — ${kindOf(c)}`, url: `${url}#${c.id}` })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Главная', `${SITE}/`], ...P.crumbs.map(([t, h]) => [t, SITE + h]), [P.h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const body = [heroSec, compare, ...cols.map((c) => colSection(c, P)), lead].join('\n');
  return { html: page(P, body, ld), cols };
}

/* ---- проверки ---- */
function check(P, html) {
  const err = [];
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) err.push('H1 не один');
  if (P.title.length > 60) err.push(`title ${P.title.length} > 60`);
  if (P.description.length > 160) err.push(`description ${P.description.length} > 160`);
  if (/\d\s*(₸|тенге|тг\.?(\s|$)|руб|\$)|цена\s*[:—-]?\s*\d|стоимост/i.test(text)) err.push('похоже на цену');
  for (const b of (J.checks && J.checks.banned) || []) if (new RegExp(b, 'i').test(html)) err.push(`запрещённое слово «${b}»`);
  for (const m of html.matchAll(/(?:src|href)="\/(img\/[^"?#]+)"/g)) if (!fs.existsSync(ROOT + 'ricca/' + m[1])) err.push('нет файла ' + m[1]);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for (const s of m[1].split(',')) { const f = s.trim().split(' ')[0].replace(/^\//, ''); if (!fs.existsSync(ROOT + 'ricca/' + f)) err.push('нет файла ' + f); }
  for (const m of html.matchAll(/href="\/([a-z0-9-]+)(?:#[^"]*)?"/g)) if (!fs.existsSync(ROOT + `ricca/${m[1]}.html`) && !J.pages.some((p) => p.slug === m[1])) err.push('нет страницы /' + m[1]);
  return err;
}

fs.mkdirSync(OUT, { recursive: true });
const report = [];
let bad = 0;
for (const P of J.pages) {
  const { html, cols } = build(P);
  const err = check(P, html);
  const noText = cols.filter((c) => !T[c.id] || !T[c.id].description).map((c) => c.id);
  report.push({ slug: P.slug, bytes: html.length, collections: cols.length, colours: cols.reduce((s, c) => s + c.colours.length, 0), err, noText });
  if (err.length) bad++;
  fs.writeFileSync(path.join(OUT, `${P.slug}.html`), html);
  if (SITE_MODE && !err.length) {
    fs.writeFileSync(ROOT + `ricca/${P.slug}.html`, html);
    if (DIST_MODE) fs.writeFileSync(DIST + `${P.slug}.html`, html);
  }
}
if (DIST_MODE && !bad) {
  for (const P of J.pages) { const og = `img/v3/${P.slug}-og.jpg`; if (fs.existsSync(ROOT + 'ricca/' + og)) fs.copyFileSync(ROOT + 'ricca/' + og, DIST + og); else console.log('нет картинки для соцсетей', og); }
  const sm = DIST + 'sitemap.xml'; let s = fs.readFileSync(sm, 'utf8');
  for (const P of J.pages) s = s.replace(new RegExp(`\\s*<url><loc>${SITE.replace(/\./g, '\\.')}/${P.slug}</loc>[^]*?</url>`, 'g'), '');
  s = s.replace('</urlset>', J.pages.map((P) => `  <url><loc>${SITE}/${P.slug}</loc><lastmod>${DAY}</lastmod><priority>0.7</priority></url>`).join('\n') + '\n</urlset>');
  fs.writeFileSync(sm, s);
}
console.log(JSON.stringify(report, null, 1));
console.log(SITE_MODE ? (bad ? 'НЕ ЗАПИСАНО: есть ошибки' : 'записано') : `черновик: ${OUT}`);
if (bad) process.exitCode = 1;
