import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch();
for (const f of process.argv.slice(2)) {
  const p = await b.newPage(); await p.goto('file://' + f); await p.waitForTimeout(500); await p.emulateMedia({media:'print'});
  const r = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((pg, i) => {
    const ft = pg.querySelector('.ft').getBoundingClientRect().top;
    let max = 0; pg.querySelectorAll('*').forEach(el => { if (el.closest('.ft')||el.closest('.hd')) return; const r = el.getBoundingClientRect(); if (r.height) max = Math.max(max, r.bottom); });
    return [i + 1, Math.round((ft - max) / 3.78)];
  }));
  console.log(f.split('/').pop(), JSON.stringify(r));
}
await b.close();
