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
   снежинки мягко расступаются (где палец, берём у js/winter.js — window.RICCA_NY_PTR).
   1 декабря, владелец: «Ёлку добавь» — ёлка в своём холмике на полосе земли, позади ратрака (блок «ёлка» ниже).
   «Убрать снег» её не убирает; при «меньше движения» её нет, как и всего холста. */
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
    if (T && T.ok) tUpdate(dt);
  }
  function gDraw() {
    const s = S(), c = G.car, n = G.h.length;
    if (T && T.ok) tDraw();   // ёлка — позади сугроба и ратрака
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

  /* ---------- ёлка (1 декабря, владелец: «Ёлку добавь»; про оформление — «попремиальнее, интереснее», «дай им цвет») ----------
     Стоит в своём холмике снега на полосе «земли», на заднем плане: ратрак проезжает перед ней, отвал холмик не трогает.
     Место ищет сама (tPlace): ни ветка, ни звезда не заходят на рисунки и подписи категорий. На телефоне — справа от последней
     плитки, на планшете — рядом с ней, на компьютере — под строкой подписей, звездой в просвет между словами (полоса земли
     там на 24 px выше, если окно не ниже 800 px, home.css).
     Рисунок — ель ярусами: хвоя в пяти тонах тёмно-зелёного (свет слева, край яруса светлее, верх яруса в тени верхнего),
     снег отдельными комочками на освещённой стороне, тонкий чёрный контур, графитовый ствол; шары бордо, серебро и изумруд (как шары winter.js)
     с бликом; нитка серебристо-белых огоньков; белая звезда с гранями, мягким свечением и тонкими лучами. Без золота.
     Скорость: ёлка, шары и снег на лапах нарисованы один раз в маленький холст (tBuild) — в кадре один drawImage, при покачивании
     со сдвигом верхушки; огоньки и свечение звезды — заготовки, в кадре только переносим с прозрачностью. Градиентов в кадре нет.
     Огоньки медленно «дышат» волной вдоль нитки (5,2 с), звезда тихо светится (6,4 с). Касание пальцем или мышью рядом
     (слушатели на window, пассивные): огоньки вспыхивают волной от пальца, ёлка качается затухающим маятником (верхушка
     сдвигается на 4–8 px), с лап сыплется немного снега. Мышь, проведённая сквозь ёлку, задевает её слабее. */
  const TC = {
    fir: ['#0A2619', '#113A2A', '#1A4E39', '#286648', '#3E8463'],   // хвоя: глубокая тень → тень → тело → свет → край
    trunk: ['#4B525C', '#2B2F35', '#1A1D21'],                       // графит: свет → тело → тень
    snow: ['#FFFFFF', '#F4F8FC', '#C9D5E2'],                        // снег на лапах: верх → середина → низ в тени
    balls: [
      { lit: '#E2677D', bright: '#AA1C3B', body: '#7E0F2B', deep: '#4C0818', rim: '#22030D' },   // бордо
      { lit: '#FFFFFF', bright: '#E6EAEF', body: '#BCC4CE', deep: '#828C99', rim: '#4E5763' },   // серебро
      { lit: '#62D3A3', bright: '#119462', body: '#096B47', deep: '#044230', rim: '#021F17' },   // изумруд
    ],
  };
  const T = G ? { ok: false, key: '', geo: null, x: 0, by: 0, hill: 18, spr: null, ox: 0, oy: 0, sw: 0, sh: 0, glow: null, hot: null, halo: null, hl: null,
    k: 0, kv: 0, t: 0, fs: null, fEnd: -1, sF: -9, bits: [], q: [], brushT: -9 } : null;
  /* геометрия ели высотой ht (низ ствола — y = 0, вверх — минус): ярусы, кончики лап, снег, шары, огоньки, звезда и «обвод» —
     полуширина силуэта по высоте (по нему ищем место) */
  function tGeo(ht) {
    const big = ht >= 118, N = big ? 5 : 4;
    const rS = Math.max(5.5, Math.min(10.5, ht * 0.068)), apex = ht - rS * 1.2, hemB = ht * 0.115;
    const cone = (h) => 0.37 * (apex - h) + ht * 0.018;
    let sd = 11; const rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const tiers = [], balls = [], lights = [], caps = [], swags = [];
    const br = Math.max(2.3, Math.min(4.4, ht * 0.027));   // радиус шара
    for (let i = 0; i < N; i++) {
      const hem = apex - (apex - hemB) * Math.pow((i + 1) / N, 0.88), prev = i ? tiers[i - 1].hem : apex, vis = prev - hem;
      const top = i ? prev + vis * 0.55 : apex, hw = cone(hem), neck = i ? cone(top) * 0.5 : 0;
      const K = Math.max(3, Math.round((2 * hw) / (big ? 10 : 8.5))), sag = vis * 0.12, depth = Math.max(1.5, Math.min(4.2, vis * 0.15)), flare = hw * 0.05;
      /* кончики лап — неровно, как у живой ели: шаг ±18 %, глубина выреза ±25 %, крайние лапы чуть приподняты */
      const tips = [], dp = [];
      for (let j = 0; j <= K; j++) {
        const u = -1 + (2 * j + (j && j < K ? (rand() - 0.5) * 0.36 : 0)) / K;
        tips.push({ x: u * hw + (j === 0 ? -flare : j === K ? flare : 0), y: -(hem - sag * (1 - u * u)) - (j === 0 || j === K ? vis * 0.08 : 0) });
        if (j < K) dp.push(depth * (0.75 + rand() * 0.5));
      }
      /* снег: отдельные комочки, а не кайма по всему ярусу — чаще слева (там свет), в середине реже, справа редко;
         не длиннее двух лап подряд, на нижнем ярусе вдвое реже (1 декабря, проверка: «похоже на ёлку из стока»).
         th — толщина, off — зелёная кромка под снегом */
      const th = Math.max(1.4, Math.min(3.85, vis * 0.14)), off = Math.max(1, vis * 0.06), runs = [], sth = [], low = i === N - 1 ? 0.5 : 1;
      let a = -1;
      for (let j = 0; j < K; j++) {
        const u = (tips[j].x + tips[j + 1].x) / 2 / hw, keep = rand() < (u < -0.2 ? 0.6 : u < 0.35 ? 0.35 : 0.15) * low && !(a >= 0 && j - a >= 2);
        sth.push(th * (0.6 + rand() * 0.4) * (1.08 - 0.28 * u));
        if (keep && a < 0) a = j;
        if ((!keep || j === K - 1) && a >= 0) { const b = keep ? j + 1 : j; if (b > a) runs.push([a, b]); a = -1; }
      }
      const t = { i, hem, top, vis, hw, neck, K, sag, depth, dp, flare, tips, th, sth, off, runs };
      tiers.push(t);
      for (const [ra, rb] of runs) for (let j = ra; j < rb; j++) caps.push({ x: (tips[j].x + tips[j + 1].x) / 2, y: (tips[j].y + tips[j + 1].y) / 2 - dp[j] - off - sth[j] * 0.6 });
    }
    /* откуда сыплется снег при касании: комочки на верхних 70 % ели; если их там мало — ещё и кончики лап верхних ярусов */
    const drops = caps.filter((c) => c.y < -ht * 0.3);
    if (drops.length < 6) for (const t of tiers.slice(0, -1)) for (let j = 1; j < t.K; j++) drops.push({ x: t.tips[j].x, y: t.tips[j].y - t.depth - 1 });
    /* шары: висят под кончиками лап на ярусе ниже; у нижнего яруса — на самой хвое */
    let ci = 0;
    for (const t of tiers) {
      if (t.i === N - 1) break;
      const want = Math.min(3, t.i + 1), used = [];
      for (let n = 0; n < 12 && used.length < want; n++) {
        const j = 1 + Math.floor(rand() * (t.K - 1)), u = t.tips[j].x / t.hw;
        if (Math.abs(u) < 0.12 || Math.abs(u) > 0.9 || used.some((q) => Math.abs(q - j) < 2)) continue;
        used.push(j);
        const r = br * (0.82 + rand() * 0.22), tp = t.tips[j];
        balls.push({ x: tp.x, y: tp.y + r * 1.15 + 0.6, r, c: (ci++ + t.i) % 3, ty: tp.y - 0.5 });
      }
    }
    const bt = tiers[N - 1], hb = bt.hem + bt.vis * 0.42;
    for (const u of [-0.5, 0.42]) balls.push({ x: u * (bt.neck + (bt.hw - bt.neck) * 0.62), y: -hb, r: br * 0.92, c: (ci++ + 1) % 3, ty: null });
    /* огоньки: на каждом ярусе нитка дугой — слева выше, справа ниже (как спираль), бусины через 8–10 px */
    const sp = big ? 10 : 8.2;
    for (const t of tiers) {
      const yz0 = t.i ? Math.max(...tiers[t.i - 1].tips.map((q) => q.y)) + (t.i < N - 1 ? br * 0.9 : br * 0.4) : -apex + t.vis * 0.28;
      const yz1 = -(t.hem - t.sag) - t.off - t.th * 1.25;
      if (yz1 - yz0 < 3) continue;
      const ym = yz0 + (yz1 - yz0) * (t.i ? 0.42 : 0.55), tilt = (yz1 - yz0) * 0.22, sagS = (yz1 - yz0) * 0.3;
      const hwAt = (y) => { const h = -y, k = Math.max(0, Math.min(1, (t.top - h) / (t.top - t.hem))); return t.neck + (t.hw - t.neck) * k; };
      const L = { x: -hwAt(ym - tilt) * 0.9, y: ym - tilt }, R = { x: hwAt(ym + tilt * 0.4) * 0.9, y: ym + tilt * 0.4 }, C = { x: (L.x + R.x) / 2, y: (L.y + R.y) / 2 + sagS * 2 };
      swags.push([L, C, R]);
      const n = Math.max(2, Math.round((R.x - L.x) / sp));
      for (let j = 0; j < n; j++) {
        const s = (j + 0.5) / n, p = { x: (1 - s) * (1 - s) * L.x + 2 * s * (1 - s) * C.x + s * s * R.x, y: (1 - s) * (1 - s) * L.y + 2 * s * (1 - s) * C.y + s * s * R.y };
        if (balls.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 2.2)) continue;
        lights.push({ x: p.x, y: p.y, ph: lights.length * 0.62 + rand() * 0.5 });
      }
    }
    /* обвод: полуширина силуэта на каждом пикселе высоты (строка 0 — верх звезды) */
    const env = new Float32Array(Math.ceil(ht) + 2), put = (h0, h1, w) => { for (let h = Math.floor(h0); h <= Math.ceil(h1); h++) { const r = Math.round(ht - h); if (r >= 0 && r < env.length) env[r] = Math.max(env[r], w); } };
    for (const t of tiers) for (let h = Math.floor(t.hem - t.sag - 1); h <= Math.ceil(t.top); h++) put(h, h, t.neck + (t.hw + t.flare - t.neck) * Math.max(0, Math.min(1, (t.top - h) / (t.top - t.hem))));
    for (const b of balls) put(-b.y - b.r, -b.y + b.r, Math.abs(b.x) + b.r);
    put(ht - 2 * rS, ht, rS); put(ht - 1.75 * rS, ht - 0.25 * rS, 1.75 * rS);   // звезда и её лучи
    put(0, hemB, ht * 0.034);
    let hwMax = 0; for (const w of env) hwMax = Math.max(hwMax, w);
    return { ht, big, N, rS, apex, hemB, tiers, balls, lights, caps, drops, swags, env, hwMax, br, lw: big ? 1.25 : 1.05, star: { x: 0, y: -(ht - rS) } };
  }
  /* путь яруса: шейка → вогнутый бок → подол из кончиков лап → бок → шейка */
  function tierPath(g, t) {
    const yT = -t.top, L = t.tips[0], R = t.tips[t.K];
    g.beginPath(); g.moveTo(-t.neck, yT);
    g.quadraticCurveTo(-(t.neck + (t.hw - t.neck) * 0.32), yT + (L.y - yT) * 0.74, L.x, L.y);
    for (let j = 0; j < t.K; j++) { const a = t.tips[j], b = t.tips[j + 1]; g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - t.dp[j] * 2, b.x, b.y); }
    g.quadraticCurveTo(t.neck + (t.hw - t.neck) * 0.32, yT + (R.y - yT) * 0.74, t.neck, yT);
    if (t.neck > 0) g.quadraticCurveTo(0, yT - t.neck * 0.4, -t.neck, yT);
    g.closePath();
  }
  const mkSprite = (w, h, d, paint) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); paint(g); return c; };
  const inkA = (a) => { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(ink); return m ? `rgba(${m[1]},${m[2]},${m[3]},${a})` : `rgba(10,10,10,${a})`; };
  /* всё, что не движется, — в заготовки: ёлка целиком, свечение огонька, вспышка, ореол звезды, холмик */
  function tBuild() {
    const geo = T.geo, d = dpr, ht = geo.ht, pad = 6, w = Math.ceil(geo.hwMax + pad) * 2, h = Math.ceil(ht + pad * 2);
    T.sw = w; T.sh = h; T.ox = w / 2; T.oy = ht + pad;
    T.spr = mkSprite(w, h, d, (g) => {
      g.translate(T.ox, T.oy); g.lineJoin = 'round'; g.lineCap = 'round';
      const lw = geo.lw, F = TC.fir;
      /* ствол — графит, уходит в холмик ровно на 1,5 px: глубже его было видно сквозь снег */
      const tw = Math.max(2.2, ht * 0.032), tt = geo.hemB + 3, tb = 1.5 - (T.by - (H - T.hill));
      g.beginPath(); g.moveTo(-tw, tb); g.lineTo(-tw * 0.78, -tt); g.lineTo(tw * 0.78, -tt); g.lineTo(tw, tb); g.closePath();
      let lg = g.createLinearGradient(-tw, 0, tw, 0); lg.addColorStop(0, TC.trunk[0]); lg.addColorStop(0.45, TC.trunk[1]); lg.addColorStop(1, TC.trunk[2]);
      g.fillStyle = lg; g.fill(); g.strokeStyle = inkA(0.9); g.lineWidth = lw; g.stroke();
      /* ярусы снизу вверх: верхний ложится на нижний */
      for (let i = geo.N - 1; i >= 0; i--) {
        const t = geo.tiers[i], yT = -t.top, yB = Math.max(...t.tips.map((q) => q.y));
        g.save(); tierPath(g, t); g.clip();
        lg = g.createLinearGradient(-t.hw, 0, t.hw, 0);
        lg.addColorStop(0, F[3]); lg.addColorStop(0.36, F[2]); lg.addColorStop(0.74, F[1]); lg.addColorStop(1, F[0]);
        g.fillStyle = lg; g.fillRect(-t.hw - 8, yT - 8, 2 * t.hw + 16, yB - yT + 16);
        if (i) {   // верх яруса — в тени верхнего
          const vg = g.createLinearGradient(0, yT, 0, yT + (yB - yT) * 0.78);
          vg.addColorStop(0, 'rgba(3,16,10,.72)'); vg.addColorStop(0.5, 'rgba(3,16,10,.3)'); vg.addColorStop(1, 'rgba(3,16,10,0)');
          g.fillStyle = vg; g.fillRect(-t.hw - 8, yT - 8, 2 * t.hw + 16, yB - yT + 16);
        }
        /* ветки от ствола к кончикам — тонкие тёмные дуги; на них хвоя — короткие светлые штрихи */
        g.lineWidth = 0.6; g.strokeStyle = F[0]; g.globalAlpha = 0.55; g.beginPath();
        for (const q of t.tips) { const dy = q.y - yT; g.moveTo(q.x * 0.1, yT + dy * 0.3); g.quadraticCurveTo(q.x * 0.55, yT + dy * 0.5, q.x, q.y - 0.4); }
        g.stroke();
        const ndl = Math.max(1.6, t.vis * 0.13);
        for (const side of [-1, 1]) {
          g.beginPath(); g.globalAlpha = side < 0 ? 0.6 : 0.34; g.strokeStyle = side < 0 ? F[4] : F[3]; g.lineWidth = 0.7;
          for (const q of t.tips) {
            if ((q.x < 0 ? -1 : 1) !== side && Math.abs(q.x) > 0.5) continue;
            const dy = q.y - yT;
            for (const s of [0.5, 0.66, 0.82]) {
              const px = (1 - s) * (1 - s) * q.x * 0.1 + 2 * s * (1 - s) * q.x * 0.55 + s * s * q.x, py = (1 - s) * (1 - s) * (yT + dy * 0.3) + 2 * s * (1 - s) * (yT + dy * 0.5) + s * s * q.y;
              const dir = q.x < 0 ? -1 : 1;
              g.moveTo(px, py); g.lineTo(px + dir * ndl * 0.55, py + ndl * 0.85);
              g.moveTo(px, py); g.lineTo(px - dir * ndl * 0.25, py + ndl);
            }
          }
          g.stroke();
        }
        /* край яруса светлее */
        g.globalAlpha = 0.85; g.strokeStyle = F[4]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(t.tips[0].x, t.tips[0].y - 0.5);
        for (let j = 0; j < t.K; j++) { const a = t.tips[j], b = t.tips[j + 1]; g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - t.dp[j] * 2 - 0.5, b.x, b.y - 0.5); }
        g.stroke(); g.globalAlpha = 1;
        /* снег на лапах: нижний край повторяет кончики (с них свисают капли снега), верх — мягкие бугорки */
        for (const [a, b] of t.runs) {
          const P = t.tips, o = t.off, th = (j) => t.sth[j], et = (j) => (j === a || j === b ? 0.25 : 0.5) * (t.sth[Math.min(j, t.K - 1)] + t.sth[Math.max(0, j - 1)]) / 2;
          g.beginPath(); g.moveTo(P[a].x, P[a].y - o);
          for (let j = a; j < b; j++) g.quadraticCurveTo((P[j].x + P[j + 1].x) / 2, (P[j].y + P[j + 1].y) / 2 - t.dp[j] * 2 - o, P[j + 1].x, P[j + 1].y - o);
          g.lineTo(P[b].x * 0.985, P[b].y - o - et(b));
          for (let j = b - 1; j >= a; j--) {
            const e = P[j], ey = e.y - o - et(j), sy = P[j + 1].y - o - et(j + 1);
            const mid = (P[j].y + P[j + 1].y) / 2 - t.dp[j] - o - th(j);
            g.quadraticCurveTo((P[j].x + P[j + 1].x) / 2, 2 * mid - (ey + sy) / 2, e.x * 0.985, ey);
          }
          g.closePath();
          const sg = g.createLinearGradient(0, yB - t.depth * 1.3 - o - t.th * 2, 0, yB - o);
          sg.addColorStop(0, TC.snow[0]); sg.addColorStop(0.55, TC.snow[1]); sg.addColorStop(1, TC.snow[2]);
          g.fillStyle = sg; g.fill();
        }
        g.restore();
        tierPath(g, t); g.strokeStyle = inkA(0.88); g.lineWidth = lw; g.stroke();
      }
      /* нитка огоньков и сами бусины (негорящие — серебристые точки) */
      g.strokeStyle = 'rgba(214,222,232,.62)'; g.lineWidth = 0.55; g.beginPath();
      for (const [L, C, R] of geo.swags) { g.moveTo(L.x, L.y); g.quadraticCurveTo(C.x, C.y, R.x, R.y); }
      g.stroke();
      g.fillStyle = 'rgba(236,241,247,.9)';
      for (const l of geo.lights) { g.beginPath(); g.arc(l.x, l.y, geo.big ? 1.05 : 0.85, 0, Math.PI * 2); g.fill(); }
      /* шары: стекло с бликом, серебряный колпачок, тонкая нитка к лапе */
      for (const b of geo.balls) {
        const c = TC.balls[b.c];
        if (b.ty != null) { g.strokeStyle = 'rgba(200,208,218,.75)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(b.x, b.ty); g.lineTo(b.x, b.y - b.r); g.stroke(); }
        const rg = g.createRadialGradient(b.x - b.r * 0.38, b.y - b.r * 0.42, b.r * 0.05, b.x, b.y, b.r);
        rg.addColorStop(0, c.lit); rg.addColorStop(0.3, c.bright); rg.addColorStop(0.62, c.body); rg.addColorStop(0.9, c.deep); rg.addColorStop(1, c.rim);
        g.fillStyle = rg; g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
        g.strokeStyle = inkA(0.55); g.lineWidth = 0.5; g.stroke();
        g.fillStyle = '#C3CBD5'; g.fillRect(b.x - b.r * 0.28, b.y - b.r - b.r * 0.26, b.r * 0.56, b.r * 0.3);
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(b.x - b.r * 0.36, b.y - b.r * 0.4, Math.max(0.5, b.r * 0.24), 0, Math.PI * 2); g.fill();
      }
      /* звезда: пять лучей, каждый из двух граней — светлая к свету (слева сверху), серебристая в тени */
      const S = geo.star, R1 = geo.rS, R2 = geo.rS * 0.44, pt = (k, r) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; return { x: S.x + Math.cos(a) * r, y: S.y + Math.sin(a) * r }; };
      for (let k = 0; k < 10; k += 2) {
        const P = pt(k, R1);
        for (const s of [-1, 1]) {
          const I = pt(k + s, R2), nx = (I.x + P.x) / 2 - S.x, ny = (I.y + P.y) / 2 - S.y, lit = -0.6 * nx - 0.8 * ny > 0;
          g.beginPath(); g.moveTo(S.x, S.y); g.lineTo(P.x, P.y); g.lineTo(I.x, I.y); g.closePath();
          g.fillStyle = lit ? '#FFFFFF' : '#C4CCD7'; g.fill();
        }
      }
      g.beginPath(); for (let k = 0; k < 10; k++) { const p = pt(k, k % 2 ? R2 : R1); if (k) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.closePath();
      g.strokeStyle = inkA(0.88); g.lineWidth = Math.max(0.8, lw * 0.85); g.stroke();
    });
    /* свечение огонька и вспышка — холодный белый, без жёлтого */
    const RL = geo.big ? 5.6 : 4.6, RH = RL * 2.1;
    const halo = (r, a) => mkSprite(r * 2, r * 2, d, (g) => {
      const rg = g.createRadialGradient(r, r, 0, r, r, r);
      rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(0.16, `rgba(255,255,255,${a * 0.95})`); rg.addColorStop(0.34, `rgba(228,239,255,${a * 0.5})`);
      rg.addColorStop(0.66, `rgba(206,224,252,${a * 0.14})`); rg.addColorStop(1, 'rgba(206,224,252,0)');
      g.fillStyle = rg; g.fillRect(0, 0, r * 2, r * 2);
      /* искра: тонкий крест — огонёк блестит, а не просто светится */
      const q = r * (r > 8 ? 0.8 : 0.9);
      g.strokeStyle = `rgba(255,255,255,${a * 0.75})`; g.lineWidth = 0.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(r - q, r); g.lineTo(r + q, r); g.moveTo(r, r - q); g.lineTo(r, r + q); g.stroke();
    });
    T.glow = halo(RL, 1); T.hot = halo(RH, 1); T.rl = RL; T.rh = RH;
    /* ореол звезды: мягкий белый свет и восемь тонких лучей тем же чернилом, что рисунки */
    const RS = geo.rS * 3.4;
    T.halo = mkSprite(RS * 2, RS * 2, d, (g) => {
      const rg = g.createRadialGradient(RS, RS, 0, RS, RS, RS);
      rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.2, 'rgba(255,255,255,.85)'); rg.addColorStop(0.42, 'rgba(240,246,255,.38)'); rg.addColorStop(1, 'rgba(232,241,253,0)');
      g.fillStyle = rg; g.fillRect(0, 0, RS * 2, RS * 2);
      g.strokeStyle = inkA(0.34); g.lineWidth = 0.7; g.lineCap = 'round'; g.beginPath();
      for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + Math.PI / 8 + (k * Math.PI) / 4, r0 = geo.rS * 1.4, r1 = geo.rS * (Math.abs(Math.sin(a)) > 0.7 ? 2.35 : 1.8); g.moveTo(RS + Math.cos(a) * r0, RS + Math.sin(a) * r0); g.lineTo(RS + Math.cos(a) * r1, RS + Math.sin(a) * r1); }
      g.stroke();
    });
    T.rs = RS;
    /* холмик под ёлкой: белый, верхняя линия тем же чернилом и той же прозрачностью, что у сугроба */
    const hw = geo.tiers[geo.N - 1].hw * 1.3 + 12, hh = T.hill;
    T.hw = hw;
    T.hl = mkSprite(hw * 2 + 4, hh + 6, d, (g) => {
      g.translate(hw + 2, hh + 4);
      const yAt = (x) => -hh * Math.pow(0.5 + 0.5 * Math.cos((Math.PI * x) / hw), 1.15);
      g.beginPath(); g.moveTo(-hw, 2);
      for (let x = -hw; x <= hw; x += 2) g.lineTo(x, yAt(x));
      g.lineTo(hw, 2); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill();   // непрозрачный: ствол под снегом не просвечивает
      const sh = g.createRadialGradient(geo.ht * 0.02, -hh * 0.82, 0, geo.ht * 0.02, -hh * 0.82, hw * 0.55);
      sh.addColorStop(0, 'rgba(150,172,200,.26)'); sh.addColorStop(1, 'rgba(150,172,200,0)');
      g.fillStyle = sh; g.fill();
      const lg2 = g.createLinearGradient(-hw, 0, hw, 0);
      lg2.addColorStop(0, inkA(0)); lg2.addColorStop(0.22, inkA(0.32)); lg2.addColorStop(0.78, inkA(0.32)); lg2.addColorStop(1, inkA(0));
      g.beginPath(); for (let x = -hw; x <= hw; x += 2) { if (x === -hw) g.moveTo(x, yAt(x)); else g.lineTo(x, yAt(x)); }
      g.strokeStyle = lg2; g.lineWidth = 1.1; g.stroke();
    });
    T.fs = new Float32Array(geo.lights.length).fill(-9);
  }
  const hillAt = (x) => { const u = (x - T.x) / T.hw; return Math.abs(u) >= 1 ? 0 : T.hill * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * u), 1.15); };
  /* место: самая большая ёлка, которая встаёт на землю и не задевает ни рисунков, ни подписей; из подходящих мест —
     ближайшее к 3/4 ширины (на телефоне — к 4/5).
     Запасы (1 декабря, проверка). Телефон: от букв подписи до звезды не меньше 16 px — ближе звезда прижата к слову, а касание
     звезды браузер засчитывает как касание ссылки; правый запас 12 px — кончики нижних лап чуть уходят в растворение края.
     Компьютер, категории в один ряд: ёлка стоит под строкой подписей, звезда — в просвете между словами, не выше низа ближних
     подписей (160 px в стороны) плюс 8 px, и не прямо под словом (±14 px, на 40 px вниз) — иначе звезда читается значком
     между словами: «ТКАНИ ★ МАТРАСЫ». Не поместилась (низкое окно) —
     прежнее правило: верх ёлки в строке подписей, но не ближе 26 px к словам и 20 px к рисункам. */
  function tPlace(rc) {
    const phone = W < 600, wide = W >= 1100, edge = phone ? 12 : 22;
    T.hill = phone ? 18 : 24;
    const by = H - T.hill + (phone ? 4 : 5), maxH = phone ? 106 : wide ? 158 : 150, pref = W * (phone ? 0.8 : 0.74);
    const li = box.querySelectorAll('.cats > li'), row = !phone && li.length > 1 && Math.abs(li[0].getBoundingClientRect().top - li[li.length - 1].getBoundingClientRect().top) < 2;
    const els = [];
    box.querySelectorAll('.cats__i, .cats__t, .intro__title, .intro__ny').forEach((el) => {
      const r = el.getBoundingClientRect(), c = el.classList;
      if (r.width && r.height) els.push({ k: c.contains('cats__t') ? 't' : c.contains('cats__i') ? 'i' : 'h', l: r.left - rc.left, r: r.right - rc.left, t: r.top - rc.top, b: r.bottom - rc.top });
    });
    /* препятствия с запасом: у подписей — [по бокам, сверху, снизу], у рисунков и заголовка — со всех сторон одинаково */
    const mk = (mT, mI, mH, under) => els.flatMap((e) => {
      const q = e.k === 't' ? mT : e.k === 'i' ? [mI, mI, mI] : [mH, mH, mH], o = [{ l: e.l - q[0], r: e.r + q[0], t: e.t - q[1], b: e.b + q[2], tx: row && e.k === 't' ? e : null }];
      if (under && e.k === 't') o.push({ l: e.l - under[0], r: e.r + under[0], t: e.b, b: e.b + under[1], tx: null });   // прямо под словом веток нет
      return o;
    });
    const geos = new Map(), geoOf = (ht) => { if (!geos.has(ht)) geos.set(ht, tGeo(ht)); return geos.get(ht); };
    const find = (obs, minH) => {
      for (let ht = maxH; ht >= minH; ht -= 2) {
        const geo = geoOf(ht), top = by - ht, sr = geo.rS * 1.75;
        const lim = obs.map((o) => { if (o.b < top || o.t > by) return -1; let w = 0; for (let y = Math.max(o.t, top); y <= Math.min(o.b, by); y++) w = Math.max(w, geo.env[Math.round(y - top)] || 0); return w; });
        /* из подходящих мест — то, где до соседей просторнее (до 18 px на телефоне, 40 px на компьютере) и ближе к 3/4 ширины;
           в один ряд — ещё и звезда посередине просвета между словами над ней */
        let best = null, bs = -1e9;
        for (let x = Math.ceil(edge + geo.hwMax); x <= W - edge - geo.hwMax; x++) {
          let ok = true, cl = phone ? 18 : 40, gap = row ? 60 : 0;
          for (let k = 0; k < obs.length && ok; k++) {
            const o = obs[k];
            if (o.tx && o.tx.b > top - 90 && o.tx.b < by) gap = Math.min(gap, Math.max(0, x < o.tx.l ? o.tx.l - x : x > o.tx.r ? x - o.tx.r : 0) - sr);
            if (lim[k] < 0) continue;
            if (x + lim[k] > o.l && x - lim[k] < o.r) ok = false;
            else cl = Math.min(cl, x < o.l ? o.l - x - lim[k] : x - lim[k] - o.r);
          }
          const sc = cl * 2 + gap - Math.abs(x - pref) * 0.25;
          if (ok && sc > bs) { bs = sc; best = x; }
        }
        if (best != null) return { geo, x: best };
      }
      return null;
    };
    let pick = row ? find(mk([160, 60, 8], 20, 12, [14, 40]), 72) : null;
    if (!pick) pick = phone ? find(mk([16, 16, 16], 7, 7), 64) : row ? find(mk([26, 26, 26], 20, 12), 92) : find(mk([12, 12, 12], 12, 12), 92);
    if (!pick) { T.ok = false; delete cv.dataset.tree; return; }   // места нет — без ёлки, как раньше
    T.x = pick.x; T.by = by;
    const key = pick.geo.ht + '/' + dpr + '/' + T.hill;
    if (key !== T.key) { T.geo = pick.geo; T.key = key; tBuild(); }
    T.ok = true;
    cv.dataset.tree = [T.x, by - T.geo.ht, T.geo.hwMax * 2, T.geo.ht].map(Math.round).join(' ');   // для проверки: центр, верх, ширина, высота
  }
  /* касание: пальцем, кнопкой мыши; мышь, проведённая сквозь ёлку, задевает её слабее. В кадре разбираем очередь */
  const tq = (x, y, kind, vx) => { if (T && T.ok && raf && T.q.length < 12) T.q.push({ x, y, kind, vx }); };
  if (T) {
    const o = { passive: true };
    let last = null;
    const mv = (id, x, y) => { const t = performance.now(); let vx = 0; if (last && last.id === id && t - last.t < 120) vx = (x - last.x) / Math.max(0.008, (t - last.t) / 1000); last = { id, x, y, t }; tq(x, y, 'move', vx); };
    window.addEventListener('pointerdown', (e) => tq(e.clientX, e.clientY, 'tap', 0), o);
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mv('m', e.clientX, e.clientY); }, o);
    window.addEventListener('touchmove', (e) => { const t = e.changedTouches && e.changedTouches[0]; if (t) mv(t.identifier, t.clientX, t.clientY); }, o);
  }
  function tKick(lx, ly, power, dir) {
    const geo = T.geo, side = dir || (lx < -1 ? 1 : lx > 1 ? -1 : Math.random() < 0.5 ? -1 : 1);
    const hi = Math.min(1, Math.max(0.35, -ly / geo.ht + 0.25));   // чем выше коснулись — тем сильнее качнётся
    T.kv = Math.max(-0.36, Math.min(0.36, T.kv + side * 0.25 * power * hi));
    /* вспышка волной от пальца: ближние огоньки раньше */
    let far = 0;
    geo.lights.forEach((l, j) => { const dd = Math.hypot(l.x - lx, l.y - ly), s = T.t + 0.03 + dd / 230; if (power >= 0.9 || dd < 34) { T.fs[j] = s; far = Math.max(far, s); } });
    T.fEnd = Math.max(T.fEnd, far + 1.5);
    if (power >= 0.9 || Math.hypot(geo.star.x - lx, geo.star.y - ly) < 40) T.sF = T.t + 0.03 + Math.hypot(geo.star.x - lx, geo.star.y - ly) / 230;
    /* немного снега с лап — с ближних шапок */
    const n = Math.round((power >= 0.9 ? rnd(6, 11) : rnd(2, 4)) * (geo.big ? 1.25 : 1));
    const caps = geo.drops.slice().sort((a, b) => Math.hypot(a.x - lx, a.y - ly) - Math.hypot(b.x - lx, b.y - ly)).slice(0, Math.max(n + 3, 8));
    for (let k = 0; k < n && T.bits.length < 40; k++) {
      const c = caps[Math.floor(Math.random() * caps.length)], big = Math.random() < 0.35;
      T.bits.push({ x: T.x + c.x - T.k * c.y + rnd(-2, 2), y: T.by + c.y + rnd(-1, 1), vx: rnd(-8, 8) - T.kv * c.y * 0.5, vy: rnd(-14, 2), r: big ? rnd(1.2, 1.8) : rnd(0.7, 1.1), life: -rnd(0, 0.25) });
    }
  }
  function tUpdate(dt) {
    T.t += dt;
    if (T.q.length) {
      const rc = cv.getBoundingClientRect(), geo = T.geo, mg = W < 600 ? 26 : 34;
      for (const e of T.q) {
        const lx = e.x - rc.left - T.x + T.k * (e.y - rc.top - T.by), ly = e.y - rc.top - T.by;
        if (ly > 8 || ly < -geo.ht - mg || Math.abs(lx) > geo.hwMax + mg) continue;
        if (e.kind === 'tap') tKick(lx, ly, 1, 0);
        else if (T.t - T.brushT > 0.35 && Math.abs(e.vx) > 70) {
          const row = geo.env[Math.round(geo.ht + ly)] || 0;
          if (Math.abs(lx) < row + 6) { T.brushT = T.t; tKick(lx, ly, Math.min(0.55, Math.abs(e.vx) / 1600 + 0.2), e.vx > 0 ? 1 : -1); }
        }
      }
      T.q.length = 0;
    }
    /* верхушка — затухающий маятник: период 1,6–2,3 с, гаснет за 3–4 качания */
    if (T.k || T.kv) {
      const w = (Math.PI * 2) / (1.2 + T.geo.ht / 250);
      T.kv += (-w * w * T.k - 2 * 0.14 * w * T.kv) * dt; T.k += T.kv * dt;
      T.k = Math.max(-0.09, Math.min(0.09, T.k));
      if (Math.abs(T.k) < 2e-4 && Math.abs(T.kv) < 2e-3) T.k = T.kv = 0;
    }
    for (const b of T.bits) {
      b.life += dt; if (b.life < 0) continue;   // снег срывается не весь сразу
      b.vy += 95 * dt; b.vy *= Math.exp(-0.9 * dt); b.vx *= Math.exp(-1.6 * dt); b.x += (b.vx + Math.sin(b.life * 7 + b.r * 9) * 6) * dt; b.y += b.vy * dt;
      const fl = H - Math.max(gH(b.x), hillAt(b.x));
      if (b.y >= fl) { if (hillAt(b.x) <= gH(b.x)) gAdd(b.x, 0.12, 3); b.life = 9; }
    }
    if (T.bits.length) T.bits = T.bits.filter((b) => b.life < 4);
  }
  function tDraw() {
    const geo = T.geo, k = T.k, d = dpr, t = T.t;
    const snap = (v) => Math.round(v * d) / d;
    const X = k ? T.x : snap(T.x), Y = k ? T.by : snap(T.by);
    /* звезда: ореол позади, тихо «дышит» (6,4 с); касание — мягкая вспышка */
    const sx = X + geo.star.x - k * geo.star.y, sy = Y + geo.star.y, sf = t >= T.sF ? Math.exp(-(t - T.sF) / 0.6) * Math.min(1, (t - T.sF) / 0.1) : 0;
    ctx.globalAlpha = Math.min(1, 0.5 + 0.22 * Math.sin((t * Math.PI * 2) / 6.4) + 0.5 * sf);
    ctx.drawImage(T.halo, sx - T.rs, sy - T.rs, T.rs * 2, T.rs * 2);
    ctx.globalAlpha = 1;
    /* ёлка: один drawImage; при покачивании — сдвиг: низ стоит, верхушка уходит на k × высоту */
    if (k) { ctx.setTransform(d, 0, -k * d, d, X * d, Y * d); ctx.drawImage(T.spr, -T.ox, -T.oy, T.sw, T.sh); ctx.setTransform(d, 0, 0, d, 0, 0); }
    else ctx.drawImage(T.spr, X - T.ox, Y - T.oy, T.sw, T.sh);
    /* огоньки: волна света медленно бежит вдоль нитки (5,2 с); касание — вспышка */
    const L = geo.lights, flash = t < T.fEnd, rl = T.rl, rh = T.rh;
    for (let j = 0; j < L.length; j++) {
      const l = L[j], x = X + l.x - k * l.y, y = Y + l.y, s = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 5.2 - l.ph);
      ctx.globalAlpha = 0.26 + 0.74 * s * s;
      ctx.drawImage(T.glow, x - rl, y - rl, rl * 2, rl * 2);
      if (flash && t >= T.fs[j]) {
        const a = t - T.fs[j], f = a < 0.12 ? a / 0.12 : Math.exp(-(a - 0.12) / 0.42);
        if (f > 0.02) { ctx.globalAlpha = f; ctx.drawImage(T.hot, x - rh, y - rh, rh * 2, rh * 2); }
      }
    }
    ctx.globalAlpha = 1;
    /* свой холмик снега у основания — перед стволом, за сугробом и ратраком */
    ctx.drawImage(T.hl, snap(T.x - T.hw - 2), H - T.hill - 4, T.hw * 2 + 4, T.hill + 6);
    /* снег с лап: белые комочки с тонкой линией */
    if (T.bits.length) {
      ctx.beginPath();
      for (const b of T.bits) if (b.life >= 0) { ctx.moveTo(b.x + b.r, b.y); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); }
      ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.5; ctx.globalAlpha = 0.28; ctx.stroke(); ctx.globalAlpha = 1;
    }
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
    if (T) tPlace(rc);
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
