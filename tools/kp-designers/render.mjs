// КП «Дизайнерам интерьера»: HTML → PDF A4 (Chromium через Playwright). Запускает build.py — руками не нужно.
//   node tools/kp-designers/render.mjs <страница.html> <выход.pdf>
// Перед печатью проверяет каждый лист (.pg): ни один блок не заходит на нижнее поле и на строку внизу листа,
// фото-блоки, которые растягиваются по месту, не схлопнулись. Если что-то вылезло — PDF не пишет и выходит с ошибкой.
import { createRequire } from 'module';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { ({ chromium } = createRequire(process.execPath.replace(/bin\/node(\.exe)?$/, 'lib/node_modules/'))('playwright')); }

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('нужно: node render.mjs <страница.html> <выход.pdf>'); process.exit(2); }

const MM = 96 / 25.4;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Math.round(210 * MM), height: Math.round(297 * MM) } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => errors.push('не загрузилось: ' + r.url()));
await page.goto('file://' + src, { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
});

const report = await page.evaluate((MM) => {
  const bad = [];
  const pages = [...document.querySelectorAll('.pg')];
  pages.forEach((pg, n) => {
    const box = pg.getBoundingClientRect();
    const ft = pg.querySelector('.ft');
    const limit = (ft ? ft.getBoundingClientRect().top - 2 * MM : box.bottom - 10 * MM);   // строка внизу листа или поле 10 мм
    let low = 0;
    pg.querySelectorAll('*').forEach((el) => {
      if (el.closest('.ft, .hd') || el.closest('.cov-r')) return;   // фото обложки нарочно идёт до края листа
      if (el.children.length && el.tagName !== 'A') {   // рамку-контейнер меряем, только если у неё есть фон или линия снизу
        const cs = getComputedStyle(el);
        if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && !parseFloat(cs.borderBottomWidth)) return;
      }
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      low = Math.max(low, r.bottom);
      if (r.bottom > limit + 0.5) bad.push(`лист ${n + 1}: «${(el.textContent || el.tagName).trim().slice(0, 40)}» ниже края на ${((r.bottom - limit) / MM).toFixed(1)} мм`);
      if (r.right > box.right - 0.5 && !el.closest('.cov-r')) bad.push(`лист ${n + 1}: ${el.tagName} вылезает вправо`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') bad.push(`лист ${n + 1}: текст «${el.textContent.trim().slice(0, 30)}» не помещается по ширине`);
    });
    pg.querySelectorAll('.p2-ph .ph, .strip .ph').forEach((el) => {
      const h = el.getBoundingClientRect().height / MM;
      if (h < 30) bad.push(`лист ${n + 1}: блок ${el.className} сжат до ${h.toFixed(0)} мм`);
    });
    pg.dataset.free = ((limit - low) / MM).toFixed(1);
  });
  [...document.images].forEach((i) => { if (!i.naturalWidth) bad.push('пустая картинка: ' + i.src); });
  return { pages: pages.length, free: pages.map((p) => +p.dataset.free), bad };
}, MM);

console.log(JSON.stringify({ ...report, errors }));
if (report.bad.length || errors.length) { await browser.close(); process.exit(1); }

await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
await browser.close();
