// Каталог тканей ОТДЕЛЬНО от сайта ricca.design (владелец, 3 декабря: «отдельно, прям не в сайт рикки… новый сайт»).
// Берёт страницы, которые строит tools/fabric-pages.mjs (черновик во временной папке), и делает из них самостоятельную папку:
//   node tools/fabric-pages.mjs && node tools/fabric-standalone.mjs <папка>
// → <папка>/index.html (весь велюр), paddington.html, img/… (только нужные фото). Стили и скрипт встроены, шрифт — Montserrat (Google Fonts),
// ссылки на сайт RICCA — только «Примерить в 3D» (конструктор) и шоурум; формы заявки нет — WhatsApp и телефон.
// Страница не для поиска (noindex): в поиске есть ricca.design/velyur, копия не должна с ней спорить.
// index.html — без <!doctype>/<head>/<body>: так его принимает страница Claude (Artifact оборачивает сам); paddington.html — целый документ.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = path.resolve(process.argv[2] || 'fabric-standalone');
const SRC = '/tmp/ricca-fabric-pages';
const WA = 'https://wa.me/77079550808?text=' + encodeURIComponent('Здравствуйте! Хочу подобрать велюр для мебели.');
const css = fs.readFileSync(ROOT + 'ricca/css/model.css', 'utf8');
const js = fs.readFileSync(ROOT + 'ricca/js/model.js', 'utf8');
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap">';
const EXTRA = `
/* отдельный каталог: подпись под шапкой и блок связи вместо формы */
.sa-ask { margin-top: clamp(72px, 9vw, 120px); padding: 40px var(--g) 0; border-top: 1px solid var(--line); }
.sa-ask h2 { margin: 0 0 14px; font: 300 clamp(32px, 8vw, 48px)/1.05 var(--sans); letter-spacing: -.03em; }
.sa-ask p { max-width: 52ch; color: var(--ink-2); }
.sa-ask .mp-acts { max-width: 560px; }
.sa-tel { margin-top: 16px; font-size: 15px; font-variant-numeric: tabular-nums; user-select: all; }`;

function convert(html, slug) {
  const used = new Set();
  let h = html;
  const title = `<title>${slug === 'velyur' ? 'Велюр RICCA' : 'Paddington RICCA'}</title>`;   // имя страницы — коротко (2–4 слова)
  const style = (h.match(/<style>[\s\S]*?<\/style>/) || [''])[0].replace('</style>', EXTRA + '\n</style>');
  const body = h.slice(h.indexOf('<body>') + 6, h.lastIndexOf('</body>'));
  let b = body
    .replace(/<nav class="mp-crumbs"[\s\S]*?<\/nav>/g, '')
    .replace(/<a class="mp-top__logo" href="\/"/, '<a class="mp-top__logo" href="https://ricca.design" target="_blank" rel="noopener"')
    .replace(/<a class="mp-top__back" href="\/velyur">/, '<a class="mp-top__back" href="index.html">')
    .replace(/<a class="mp-top__back" href="\/tkani">‹ [^<]*<\/a>/, `<a class="mp-top__back" href="${WA}" target="_blank" rel="noopener">Написать</a>`)
    .replace(/href="\/configurator\.html/g, 'href="https://ricca.design/configurator.html')
    .replace(/data-cfg="\/configurator\.html/g, 'data-cfg="https://ricca.design/configurator.html')
    .replace(/href="\/shourum"/g, 'href="https://ricca.design/shourum" target="_blank" rel="noopener"')
    .replace(/href="\/paddington"/g, 'href="paddington.html"')
    .replace(/href="\/velyur"/g, 'href="index.html"')
    .replace(/<a href="\/">RICCA DESIGNS<\/a>/, '<a href="https://ricca.design" target="_blank" rel="noopener">RICCA DESIGNS</a>')
    .replace(/<section class="mp-ask mp-ask--lead"[\s\S]*?<\/section>/, `<section class="sa-ask" id="write" aria-labelledby="ask-t"><h2 id="ask-t">Подобрать ткань</h2><p>Напишите, какую мебель задумали и какой цвет понравился. Подберём ткань и&nbsp;покажем образцы в&nbsp;шоуруме в&nbsp;Алматы.</p><div class="mp-acts"><a class="mp-btn" href="${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a><a class="mp-btn mp-btn--line" href="https://ricca.design/shourum" target="_blank" rel="noopener">Шоурум</a></div><p class="sa-tel">+7&nbsp;(707)&nbsp;955-08-08</p></section>`)
    .replace(/(href|src)="\/img\//g, '$1="img/');
  // одно фото на цвет (у страницы Claude предел — 511 файлов на версию; 296 цветов × 2 размера в него не входят):
  // <код>-600.webp и <код>-1200.webp → <код>.webp, 1000 px — хватает и для сетки на телефоне, и для окна на компьютере
  b = b.replace(/\s(?:srcset|sizes)="[^"]*"/g, '')
    .replace(/(href|src)="(img\/[^"?#]+)-(?:600|1200)\.webp"/g, '$1="$2.webp"')
    .replace(/(<img [^>]*?)width="(?:700|1400)" height="(?:700|1400)"/g, '$1width="1000" height="1000"');
  for (const m of b.matchAll(/(?:href|src)="(img\/[^"?#]+)"/g)) used.add(m[1]);
  if (/(href|src)="\/(?!\/)/.test(b)) throw new Error(`${slug}: остался адрес сайта: ` + b.match(/(href|src)="\/[^"]*"/)[0]);
  const head = `${title}${slug === 'velyur' ? '\n<link rel="artifact-thumbnail" href="thumb.jpg">' : ''}\n<meta name="robots" content="noindex">\n${FONT}\n<style>${css}</style>\n${style}`;
  const script = `<script>${js}</script>`;
  return { head, body: b + '\n' + script, used };
}

fs.mkdirSync(OUT, { recursive: true });
const all = new Set();
const V = convert(fs.readFileSync(path.join(SRC, 'velyur.html'), 'utf8'), 'velyur');
fs.writeFileSync(path.join(OUT, 'index.html'), `${V.head}\n${V.body}\n`);
const Pd = convert(fs.readFileSync(path.join(SRC, 'paddington.html'), 'utf8'), 'paddington');
fs.writeFileSync(path.join(OUT, 'paddington.html'), `<!doctype html><html lang="ru" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n${Pd.head}\n</head><body>\n${Pd.body}\n</body></html>\n`);
for (const u of [...V.used, ...Pd.used]) all.add(u);
const make = [];   // [исходник 1400 px, куда 1000 px] — уменьшает Python (Pillow), цвет не меняется
for (const u of all) {
  const d = path.join(OUT, u); fs.mkdirSync(path.dirname(d), { recursive: true });
  if (fs.existsSync(ROOT + 'ricca/' + u)) { fs.copyFileSync(ROOT + 'ricca/' + u, d); continue; }
  const src = ROOT + 'ricca/' + u.replace(/\.webp$/, '-1200.webp');
  if (!fs.existsSync(src)) throw new Error('нет фото ' + src);
  if (!fs.existsSync(d) || fs.statSync(d).mtimeMs < fs.statSync(src).mtimeMs) make.push([src, d]);
}
if (make.length) {
  const list = path.join(OUT, '.resize.json'); fs.writeFileSync(list, JSON.stringify(make));
  execFileSync('python3', ['-c', `import json,sys\nfrom PIL import Image\nfor s,d in json.load(open(sys.argv[1])):\n  im=Image.open(s).convert('RGB')\n  if im.width>1000: im=im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS)\n  im.save(d,'WEBP',quality=84,method=6)`, list], { stdio: 'inherit' });
  fs.unlinkSync(list);
}
const size = [...all].reduce((s, u) => s + fs.statSync(path.join(OUT, u)).size, 0);
console.log(OUT, 'фото:', all.size, (size / 1e6).toFixed(1), 'МБ');
