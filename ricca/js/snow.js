/* RICCA · новогодний вайб на первом экране (24 ноября, владелец: «новогодний вайб»).
   Работает, только когда у <html> есть data-ny — его ставит js/season.js с 1 декабря по 14 января (заранее — ?ny=1).
   Первый экран сайта — заголовок и линейные рисунки категорий на светлом (зимой — светло-голубом) фоне. Поэтому:
   1) поздравление над заголовком: до праздника «С наступающим 2027», после 1 января «С Новым 2027 годом»;
   2) снежинки тонкой линией 1,1 px, тем же чернилом, что рисунки категорий, — медленно падают и чуть поворачиваются;
      с 30 ноября долетают до низа блока и ложатся в сугроб, по которому ездит ратрак (см. блок «сугроб и ратрак» ниже).
      Прозрачные (0,12–0,3), их немного: 10–26 по площади экрана; лежат под текстом и рисунками.
      Холст 2D (не WebGL). Если на первом экране фото (?hero=1|2), снег — мягкие белые точки над фото, под текстом.
   Бесконечное движение — то же исключение, что смена кадров первого экрана (DESIGN.md, 3.2, п. 10): снег стоит, когда блок
   прокручен, вкладка в фоне или нажата пауза кадров; при «меньше движения» снега нет. Стартует после того, как рисунки
   категорий нарисовались, — один заметный эффект за раз. Без JS ничего не меняется.
   1 декабря (вечер), владелец: «кнопку типо убрать снег», «чтобы при касании двигались прям плавно». Кнопку ставит js/winter.js:
   localStorage 'ricca:snow' = 'off' и событие 'ricca:snow' { on }. Снег убран — новые снежинки не появляются, летящие плавно
   гаснут (0,5 с), сугроб и ратрак остаются; вернули — снег плавно проявляется по всему блоку. Палец или мышь рядом —
   снежинки мягко расступаются (где палец, берём у js/winter.js — window.RICCA_NY_PTR). */
(() => {
  'use strict';
  const root = document.documentElement, ny = root.dataset.ny;
  if (!ny) return;
  const EN = root.lang === 'en';
  const photo = root.dataset.hero && root.dataset.hero !== '0' ? document.querySelector('.hero') : null;
  const box = photo || document.querySelector('#catalog .intro');
  if (!box) return;

  /* ---------- поздравление ---------- */
  let year = new Date().getFullYear();
  if (ny === 'pre' && new Date().getMonth() >= 10) year += 1;   // ноябрь (показ) и декабрь — наступающий год
  const text = ny === 'pre' ? (EN ? `Happy New Year ${year}` : `С наступающим ${year}`) : (EN ? `Happy New Year ${year}` : `С Новым ${year} годом`);
  if (photo) { const eye = photo.querySelector('.hero__eye'); if (eye) eye.textContent = text; }
  else {
    const h1 = box.querySelector('.intro__title');
    if (h1) { const p = document.createElement('p'); p.className = 'intro__ny'; p.textContent = text; h1.before(p); }
  }

  /* ---------- снег ---------- */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const host = photo ? photo.querySelector('.hero__media') : box;
  if (!host) return;
  const cv = document.createElement('canvas');
  cv.className = photo ? 'hero__snow' : 'intro__snow'; cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  if (photo) host.appendChild(cv);   // над фото и затемнением, под текстом
  const ctx = cv.getContext('2d');
  if (!ctx) { cv.remove(); return; }

  /* фото: мягкая белая точка — рисуем один раз и дальше только переносим */
  let dot = null;
  if (photo) {
    const SP = 32; dot = document.createElement('canvas'); dot.width = dot.height = SP;
    const g = dot.getContext('2d'), rg = g.createRadialGradient(SP / 2, SP / 2, 0, SP / 2, SP / 2, SP / 2);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.45, 'rgba(255,255,255,.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, SP, SP);
  }
  const ink = getComputedStyle(box).color || '#0A0A0A';
  const paper = getComputedStyle(document.body).backgroundColor || '#EDF3FA';

  /* ---------- сугроб и ратрак (30 ноября, владелец: «анимацию снега и вездехода, который очищает снег снизу… плавно, качественно»).
     Только на первом экране без фото. Снежинки, долетев до низа блока, ложатся в сугроб (под категориями — своя полоса земли,
     css/home.css). Раз в 10–16 с по низу проезжает ратрак — линейный рисунок тем же чернилом и той же линией, что рисунки
     категорий: отвал впереди сгребает снег в валик, с валика летят крошки, сзади остаётся укатанная полоса с «вельветом».
     Туда и обратно по очереди; вечером (с 17 до 8 по Алматы) светит фарами. Колёса и гусеница крутятся по пройденному пути. */
  const G = photo ? null : { step: 3, h: [], groom: [], base: 3, max: 20, car: null, wait: 4, dir: 1, puffs: [], bits: [], berm: 0, puffT: 0, seed: Math.random() * 100 };
  const night = () => { let hr = new Date().getHours(); try { hr = +new Intl.DateTimeFormat('en', { timeZone: 'Asia/Almaty', hour: 'numeric', hour12: false }).format(new Date()) % 24; } catch (e) { /* местное время */ } return hr >= 17 || hr < 8; };
  function gInit() {
    const n = Math.ceil(W / G.step) + 2, sd = G.seed;
    G.max = W < 600 ? 15 : 20;
    G.h = Array.from({ length: n }, (_, i) => G.base + 3 + 3.2 * (1 + Math.sin(i * 0.11 + sd)) + 2.2 * (1 + Math.sin(i * 0.37 + sd * 2.3)) * 0.5);
    G.groom = new Array(n).fill(0); G.car = null; G.bits.length = 0; G.puffs.length = 0; G.berm = 0;
  }
  const col = (x) => Math.max(0, Math.min(G.h.length - 1, Math.round(x / G.step)));
  const gH = (x) => { const f = x / G.step, i = Math.max(0, Math.min(G.h.length - 2, Math.floor(f))), k = Math.min(1, Math.max(0, f - i)); return G.h[i] * (1 - k) + G.h[i + 1] * k; };
  function gAdd(x, amt, w) {   // насыпать снег горкой шириной w px
    const c0 = col(x - w), c1 = col(x + w);
    for (let c = c0; c <= c1; c++) { const d = (c * G.step - x) / w; const add = amt * Math.max(0, 1 - d * d); G.h[c] = Math.min(G.max, G.h[c] + add); if (G.h[c] > G.base + 2.5) G.groom[c] *= 0.97; }
  }
  const S = () => (W < 600 ? 0.72 : W < 1000 ? 0.86 : 1);   // масштаб ратрака: 72 px на телефоне, 100 px на компьютере
  function gUpdate(dt) {
    if (!dt) return;
    if (snowOn && Math.random() < dt * 1.6) gAdd(rnd(0, W), 0.5, rnd(6, 16));   // мелкий снег, которого не видно глазом, — сугроб растёт сам (пока снег идёт)
    for (let c = 0; c < G.groom.length; c++) if (G.groom[c] > 0) G.groom[c] = Math.max(0, G.groom[c] - dt * 0.012);
    const s = S(), half = 50 * s;
    if (!G.car) {
      G.wait -= dt;
      if (G.wait <= 0) G.car = { x: G.dir > 0 ? -half - 30 : W + half + 30, v: 0, dist: 0, bx: null, tx: null };
    } else {
      const c = G.car, vmax = Math.max(34, Math.min(80, W / 16));
      c.v += (vmax - c.v) * Math.min(1, dt * 1.2);   // плавный разгон
      const dx = c.v * dt; c.x += dx * G.dir; c.dist += dx;
      const bx = c.x + G.dir * 47 * s, tx = c.x - G.dir * 42 * s;
      if (c.bx != null) {   // отвал: всё, что выше укатанного слоя, уходит в валик
        const a = Math.min(c.bx, bx), b = Math.max(c.bx, bx);
        for (let k = col(a); k <= col(b); k++) { const over = G.h[k] - G.base; if (over > 0) { G.berm += over * G.step; G.h[k] = G.base; } }
      }
      if (c.tx != null) { const a = Math.min(c.tx, tx), b = Math.max(c.tx, tx); for (let k = col(a); k <= col(b); k++) { G.h[k] = G.base; G.groom[k] = 1; } }
      c.bx = bx; c.tx = tx;
      const lose = G.berm * Math.min(1, dt * 0.35); G.berm -= lose;   // часть валика уходит по краям отвала
      if (G.berm > 30 && Math.random() < dt * Math.min(28, G.berm / 6)) {   // крошки с валика
        G.bits.push({ x: bx + G.dir * rnd(0, 6) * s, y: H - G.base - rnd(4, 12) * s, vx: G.dir * rnd(18, 55), vy: -rnd(25, 70), r: rnd(0.7, 1.5), life: 0 });
      }
      G.puffT -= dt;
      if (G.puffT <= 0) { G.puffT = 0.42; G.puffs.push({ x: c.x - G.dir * 24 * s, y: H - G.base - 41 * s, r: 1.4 * s + 0.6, life: 0, vx: -G.dir * rnd(4, 9) }); }
      if ((G.dir > 0 && c.x - half > W + 40) || (G.dir < 0 && c.x + half < -40)) { G.car = null; G.wait = rnd(10, 16); G.dir = -G.dir; G.berm = 0; }
    }
    for (const b of G.bits) { b.life += dt; b.vy += 160 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const gy = H - gH(b.x); if (b.y >= gy) { gAdd(b.x, 0.25, 4); b.life = 9; } }
    G.bits = G.bits.filter((b) => b.life < 3);
    for (const p of G.puffs) { p.life += dt; p.y -= 9 * dt; p.x += p.vx * dt; p.r += 2.4 * dt; }
    G.puffs = G.puffs.filter((p) => p.life < 1.6);
  }
  function gDraw() {
    const s = S(), c = G.car, n = G.h.length;
    /* валик перед отвалом — горка, которая едет вместе с ним */
    const bh = c ? Math.min(13 * s, Math.sqrt(G.berm) * 0.55) : 0, bx = c ? c.x + G.dir * 49 * s : 0, bw = 7 + bh * 1.6;
    const top = (i) => { const x = i * G.step; let h = G.h[i]; if (bh > 0.5) { const d = (x - bx) * G.dir; if (d > -2 && d < bw) h += bh * Math.cos(((d + 2) / (bw + 2)) * Math.PI / 2); } return H - h; };
    ctx.beginPath(); ctx.moveTo(0, H + 2); ctx.lineTo(0, top(0));
    for (let i = 1; i < n; i++) { const x0 = (i - 1) * G.step, x1 = i * G.step; ctx.quadraticCurveTo(x0, top(i - 1), (x0 + x1) / 2, (top(i - 1) + top(i)) / 2); }
    ctx.lineTo(W, top(n - 1)); ctx.lineTo(W, H + 2); ctx.closePath();
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, top(0));
    for (let i = 1; i < n; i++) { const x0 = (i - 1) * G.step, x1 = i * G.step; ctx.quadraticCurveTo(x0, top(i - 1), (x0 + x1) / 2, (top(i - 1) + top(i)) / 2); }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.32; ctx.stroke();
    /* «вельвет» укатанной полосы — частые короткие штрихи, со временем заносит снегом */
    ctx.beginPath();
    for (let i = 0; i < n; i += 1) if (G.groom[i] > 0.04 && i % 2 === 0) { const x = i * G.step, y = H - G.h[i]; ctx.moveTo(x, y + 1.2); ctx.lineTo(x, y + 1.2 + 2.6 * G.groom[i]); }
    ctx.globalAlpha = 0.22; ctx.lineWidth = 1; ctx.stroke();
    ctx.globalAlpha = 1;
    if (c) car(c.x, H - G.base + Math.sin(c.dist * 0.16) * 0.35, G.dir, c.dist, s);
    /* дым и крошки */
    ctx.lineWidth = 1; ctx.strokeStyle = ink;
    for (const p of G.puffs) { ctx.globalAlpha = 0.28 * (1 - p.life / 1.6); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = ink;
    for (const b of G.bits) { ctx.globalAlpha = 0.38; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  /* ратрак, вид сбоку: локальные координаты 100 × 50, низ гусеницы — y = 0, перед — справа (x > 0).
     1 декабря, владелец: «закрасить на жёлтый, там бесцветно — некрасиво»: корпус и кабина сигнально-жёлтые (две ступени —
     для объёма), стекло голубоватое, гусеница графитовая, катки, фреза и отвал — светлая сталь, маячок оранжевый.
     Контур — прежние чернила 1,35 px. Исключение из холодной палитры — только для новогоднего ратрака. */
  const CAR = { y: '#F7C80A', y2: '#E2AF00', glass: '#D3E5F6', steel: '#DCE1E8', track: '#3A3F47', tread: '#99A2AE', beacon: '#FF8A1F', beaconOff: '#FFD9AE', lamp: '#FFFBEA' };
  function car(cx, gy, dir, dist, s) {
    const lw = 1.35 / s, d = dist / s;
    ctx.save(); ctx.translate(cx, gy); ctx.scale(dir * s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.fillStyle = paper; ctx.lineWidth = lw;
    if (night()) {   // фары: мягкий свет вперёд
      const g2 = ctx.createLinearGradient(30, -26, 96, -18); g2.addColorStop(0, 'rgba(255,255,255,0.75)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(29, -28); ctx.lineTo(98, -46); ctx.lineTo(98, -2); ctx.closePath(); ctx.fill(); ctx.fillStyle = paper;
    }
    const path = (f) => { ctx.beginPath(); f(); ctx.fill(); ctx.stroke(); };
    const rr = (x, y, w, h, r) => { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    /* задняя фреза — она и оставляет «вельвет» */
    ctx.fillStyle = CAR.steel; path(() => rr(-44, -10, 9, 8, 2)); ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(-42 + k * 3, -2); ctx.lineTo(-42 + k * 3, 0); } ctx.moveTo(-35, -7); ctx.lineTo(-30, -13); ctx.stroke();
    /* корпус, моторный отсек, кабина */
    ctx.fillStyle = CAR.y; path(() => rr(-30, -24, 62, 10, 2));
    ctx.fillStyle = CAR.y2; path(() => rr(-32, -33, 27, 9, 2)); ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(-28 + k * 5, -31); ctx.lineTo(-28 + k * 5, -26); } ctx.stroke();
    ctx.fillStyle = CAR.y; path(() => { ctx.moveTo(-4, -24); ctx.lineTo(-4, -44); ctx.lineTo(14, -44); ctx.lineTo(24, -32); ctx.lineTo(30, -24); ctx.closePath(); });
    ctx.fillStyle = CAR.glass; ctx.beginPath(); ctx.moveTo(-1, -41); ctx.lineTo(12, -41); ctx.lineTo(19.5, -32); ctx.lineTo(-1, -32); ctx.closePath(); ctx.fill(); ctx.moveTo(6, -41); ctx.lineTo(6, -32); ctx.stroke();
    /* маячок мигает раз в секунду, выхлопная труба, фара */
    const blink = (Math.floor(d / 22) % 2 === 0);
    ctx.beginPath(); ctx.rect(3, -47.5, 5, 3.5); ctx.fillStyle = blink ? CAR.beacon : CAR.beaconOff; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, -33); ctx.lineTo(-24, -41); ctx.moveTo(-25.5, -41); ctx.lineTo(-22.5, -41); ctx.stroke();
    ctx.fillStyle = CAR.lamp; path(() => ctx.arc(26.5, -27, 1.6, 0, Math.PI * 2));
    /* гусеница: рамка, бегущие траки, катки с поворотом по пути */
    ctx.fillStyle = CAR.track; path(() => rr(-34, -14, 66, 14, 7));
    ctx.save(); ctx.beginPath(); rr(-32, -12, 62, 10, 5); ctx.setLineDash([2.2, 2.6]); ctx.lineDashOffset = d; ctx.lineWidth = lw * 0.9; ctx.strokeStyle = CAR.tread; ctx.stroke(); ctx.restore();
    ctx.fillStyle = CAR.steel;
    for (const wx of [-26, -13, 0, 13, 25]) {
      const a = d / 4.5;
      ctx.beginPath(); ctx.arc(wx, -7, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (let k = 0; k < 3; k++) { const b = a + k * 2.094; ctx.moveTo(wx, -7); ctx.lineTo(wx + Math.cos(b) * 3.2, -7 + Math.sin(b) * 3.2); } ctx.stroke();
    }
    /* отвал впереди на двух тягах */
    ctx.beginPath(); ctx.moveTo(32, -20); ctx.lineTo(39, -17); ctx.moveTo(31, -11); ctx.lineTo(39, -9); ctx.stroke();
    ctx.fillStyle = CAR.steel; path(() => { ctx.moveTo(38, -25); ctx.quadraticCurveTo(51, -15, 47, 0); ctx.lineTo(41, 0); ctx.quadraticCurveTo(44, -13, 36.5, -22); ctx.closePath(); });
    ctx.restore();
  }

  let W = 0, H = 0, dpr = 1, flakes = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* снег вкл/выкл: ключа нет — идёт; fade — общая прозрачность снежинок (сугроб и ратрак от неё не зависят) */
  let snowOn = true;
  try { snowOn = localStorage.getItem('ricca:snow') !== 'off'; } catch (e) { /* приватный режим — снег идёт */ }
  let fade = snowOn ? 1 : 0;
  window.addEventListener('ricca:snow', (e) => {
    const on = !(e.detail && e.detail.on === false);
    if (on && !snowOn && fade <= 0) flakes.forEach((f) => Object.assign(f, make()));   // вернули — по всему блоку, проявляются за 0,5 с
    snowOn = on;
  });
  const make = (y) => {
    if (photo) {
      const r = 0.7 + Math.pow(Math.random(), 2.2) * 2.1;   // больше мелких, редкие крупные: 0,7–2,8 px; крупные быстрее и ярче
      return { x: rnd(0, W), y: y == null ? rnd(-H, H) : y, r, vy: 14 + r * 13 + rnd(-3, 3), vx: rnd(-3, 5), amp: rnd(4, 16), fr: rnd(0.15, 0.45), ph: rnd(0, Math.PI * 2), a: Math.min(0.92, 0.3 + r * 0.22), rot: 0, vr: 0, ex: 0, ey: 0 };
    }
    const r = rnd(5, 11);   // радиус снежинки 5–11 px
    return { x: rnd(0, W), y: y == null ? rnd(-H * 0.2, H) : y, r, vy: 7 + r * 1.2 + rnd(-2, 2), vx: rnd(-2, 3), amp: rnd(5, 14), fr: rnd(0.08, 0.2), ph: rnd(0, Math.PI * 2),
      a: rnd(0.12, 0.3), rot: rnd(0, Math.PI), vr: rnd(-0.25, 0.25), ex: 0, ey: 0 };
  };
  /* снежинка линией: шесть лучей, на каждом — «галочка» ближе к концу */
  function flake(f, x) {
    ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot);
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), b = f.r * 0.58, t = f.r * 0.3;
      ctx.moveTo(0, 0); ctx.lineTo(c * f.r, s * f.r);
      for (const side of [-1, 1]) { const a2 = a + side * 0.75; ctx.moveTo(c * b, s * b); ctx.lineTo(c * b + Math.cos(a2) * t, s * b + Math.sin(a2) * t); }
    }
    ctx.stroke(); ctx.restore();
  }
  function size() {
    const rc = (photo || host).getBoundingClientRect();
    W = Math.max(1, Math.round(rc.width)); H = Math.max(1, Math.round(rc.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const n = photo ? Math.max(30, Math.min(90, Math.round((W * H) / 9000))) : Math.max(10, Math.min(26, Math.round((W * H) / 26000)));
    while (flakes.length < n) flakes.push(make());
    flakes.length = n;
    if (G && (!G.h.length || Math.abs(G.h.length - (Math.ceil(W / G.step) + 2)) > 2)) gInit();
    draw(0);
  }
  function draw(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!photo) { ctx.strokeStyle = ink; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; }
    fade = Math.max(0, Math.min(1, fade + (snowOn ? dt : -dt) / 0.5));
    /* палец рядом — отталкивание даёт снежинке скорость, а она сама затухает: без рывков */
    let px = 0, py = 0, ps = 0;
    const ptr = dt && fade > 0 && window.RICCA_NY_PTR && window.RICCA_NY_PTR.get();
    if (ptr) { const rc = cv.getBoundingClientRect(); px = ptr.x - rc.left; py = ptr.y - rc.top; ps = ptr.s; }
    const RR = W < 600 ? 70 : 90, damp = Math.exp(-3 * dt);
    for (const f of flakes) {
      if (fade <= 0) break;   // снег убран и погас — снежинки не считаем, сугроб и ратрак ниже идут как раньше
      f.ph += f.fr * Math.PI * 2 * dt; f.rot += f.vr * dt;
      if (ps) {
        const dx = f.x + Math.sin(f.ph) * f.amp - px, dy = f.y - py, d2 = dx * dx + dy * dy;
        if (d2 < RR * RR && d2 > 0.01) { const d = Math.sqrt(d2), k = 1 - d / RR, a = 1400 * k * k * ps * dt; f.ex += (dx / d) * a; f.ey += (dy / d) * a; }
      }
      f.ex *= damp; f.ey *= damp;
      f.y += (f.vy + f.ey) * dt; f.x += (f.vx + f.ex) * dt;
      if (f.y < -H) f.y = -H;   // отталкивание вверх не уносит снежинку далеко за край
      if (G) { if (f.y > H - gH(f.x + Math.sin(f.ph) * f.amp) - 1) { gAdd(f.x + Math.sin(f.ph) * f.amp, f.r * 0.1, f.r * 1.5); Object.assign(f, make(-f.r * 3 - rnd(0, 40))); } }
      else if (f.y - f.r * 3 > H) Object.assign(f, make(-f.r * 3 - rnd(0, 40)));
      if (f.x < -30) f.x += W + 60; else if (f.x > W + 30) f.x -= W + 60;
      const x = f.x + Math.sin(f.ph) * f.amp;
      ctx.globalAlpha = f.a * fade;
      if (photo) { const d = f.r * 3.2; ctx.drawImage(dot, x - d / 2, f.y - d / 2, d, d); } else flake(f, x);
    }
    ctx.globalAlpha = 1;
    if (G) { gUpdate(dt); gDraw(); }
  }

  /* ---------- когда идёт: блок виден, вкладка открыта, пауза кадров не нажата ---------- */
  const on = { view: true, tab: !document.hidden, pp: true };
  let raf = 0, t0 = 0, started = false;
  const loop = (t) => {
    const dt = t0 ? Math.min(0.05, (t - t0) / 1000) : 0;   // после паузы не «прыгаем»: шаг не больше 50 мс
    t0 = t; draw(dt); raf = requestAnimationFrame(loop);
  };
  const sync = () => {
    const go = started && on.view && on.tab && on.pp;
    if (go && !raf) { t0 = 0; raf = requestAnimationFrame(loop); }
    else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { on.view = es[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(photo || host);
  document.addEventListener('visibilitychange', () => { on.tab = !document.hidden; sync(); });
  /* кнопка паузы смены кадров (js/hero.js, aria-pressed="true" — на паузе) останавливает и снег над фото */
  const ppState = () => { const b = photo && photo.querySelector('.hero__pp'); on.pp = !(b && b.getAttribute('aria-pressed') === 'true'); sync(); };
  if (photo) photo.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.hero__pp')) setTimeout(ppState, 0); });
  if ('ResizeObserver' in window) new ResizeObserver(() => size()).observe(photo || host); else window.addEventListener('resize', size);

  /* старт после загрузки и после рисования категорий (~1,8 с; занавес входа — ещё позже), появление — плавно, 1,2 с */
  const start = () => { started = true; size(); ppState(); requestAnimationFrame(() => cv.classList.add('is-on')); };
  const later = () => setTimeout(start, root.classList.contains('intro') ? 2600 : photo ? 300 : 1800);
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
})();
