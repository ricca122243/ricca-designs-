/* RICCA · Новый год по всему сайту (1 декабря, владелец: «снег повсюду, надо быть гирлянды, шарики для ёлок где-то добавляй»).
   Работает с 1 декабря по 14 января по времени Алматы (как js/season.js); заранее — ?ny=1, выключить показ — ?ny=0.
   1) Гирлянда — под шапкой каждой страницы: тонкий провод провисает дугами, на нём лампочки холодных тонов сайта
      (белый, ледяной голубой, серебристый, морозно-сиреневый, ледяной мятный) — мягко мерцают, каждая в своём ритме.
   2) Ёлочные шары — на первом экране главной, по краям (на телефоне — по одному с каждой стороны, на компьютере — по два):
      висят на нитках от шапки и чуть качаются; стекло — светлый перелив с бликом, рисунок тонкой линией (полоски, точки,
      снежинка); колпачок и петелька — тем же чернилом, что рисунки категорий.
   3) Снег повсюду — редкие снежинки тонкой линией поверх страницы (не мешают читать: прозрачность 0,1–0,2, 10–28 штук
      на экран, не ловят нажатия). На первом экране главной у снега свой холст (js/snow.js) — там этот слой не рисует.
   Конфигуратор не трогаем (там 3D). При «меньше движения» — гирлянда и шары стоят, снега нет. В фоновой вкладке всё стоит. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (/configurator/.test(location.pathname)) return;

  /* ---------- включено ли ---------- */
  let ny = root.dataset.ny || '';
  if (!ny) {
    let show = false, md = [0, 0];
    try {
      const q = (location.search.match(/[?&]ny=([01])\b/) || [])[1];
      if (q === '1') sessionStorage.setItem('ricca:ny', '1');
      if (q === '0') sessionStorage.removeItem('ricca:ny');
      show = sessionStorage.getItem('ricca:ny') === '1';
    } catch (e) { show = /[?&]ny=1\b/.test(location.search); }
    try {
      new Intl.DateTimeFormat('en', { timeZone: 'Asia/Almaty', month: 'numeric', day: 'numeric' }).formatToParts(new Date())
        .forEach((p) => { if (p.type === 'month') md[0] = +p.value; if (p.type === 'day') md[1] = +p.value; });
    } catch (e) { const d = new Date(); md = [d.getMonth() + 1, d.getDate()]; }
    if (md[0] === 12 || (md[0] === 1 && md[1] <= 14) || show) ny = 'on';
  }
  if (!ny) return;

  const STILL = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '#0A0A0A';
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  const COLORS = ['#FFFFFF', '#BFD8F7', '#8FB6EA', '#D9D3F5', '#A9DDD6'];
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };
  const fit = (cv, w, h) => { const d = DPR(); cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g; };

  /* ---------- 1. гирлянда под шапкой ---------- */
  const hdr = document.querySelector('.hdr, .mp-top');
  let G = null;
  if (hdr) {
    const cv = mk('ny-garland'); hdr.appendChild(cv);
    G = { cv, g: null, w: 0, h: 34, bulbs: [], segs: [] };
    G.size = () => {
      G.w = hdr.getBoundingClientRect().width || window.innerWidth; G.g = fit(cv, G.w, G.h);
      const S = G.w < 600 ? 118 : 168, n = Math.max(2, Math.round(G.w / S)), step = G.w / n, sag = G.w < 600 ? 11 : 15, per = G.w < 600 ? 4 : 5;
      G.segs = []; G.bulbs = [];
      for (let i = 0; i < n; i++) {
        const x0 = i * step, x1 = (i + 1) * step, cy = 1 + sag * 2;   // контрольная точка квадратичной кривой: провис = sag
        G.segs.push([x0, x1, cy]);
        for (let k = 1; k <= per; k++) {
          const t = k / (per + 1), x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * ((x0 + x1) / 2) + t * t * x1;
          const y = 1 + 2 * t * (1 - t) * (cy - 1), slope = 2 * (1 - t) * ((x0 + x1) / 2 - x0) + 2 * t * (x1 - (x0 + x1) / 2), dy = 2 * (1 - 2 * t) * (cy - 1);
          const ang = Math.atan2(dy, slope) * 0.35;   // лампочка чуть повёрнута по проводу
          G.bulbs.push({ x, y, ang, c: COLORS[(i * per + k) % COLORS.length], ph: Math.random() * Math.PI * 2, sp: 0.9 + Math.random() * 1.6 });
        }
      }
    };
    G.draw = (t) => {
      const g = G.g; if (!g) return;
      g.clearRect(0, 0, G.w, G.h);
      g.lineWidth = 1; g.strokeStyle = INK; g.globalAlpha = 0.5; g.beginPath();
      for (const [x0, x1, cy] of G.segs) { g.moveTo(x0, 1); g.quadraticCurveTo((x0 + x1) / 2, cy, x1, 1); }
      g.stroke();
      for (const b of G.bulbs) {
        const lit = STILL ? 0.75 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * b.sp + b.ph));
        g.save(); g.translate(b.x, b.y); g.rotate(b.ang);
        const rg = g.createRadialGradient(0, 8, 0, 0, 8, 11);   // свечение
        rg.addColorStop(0, b.c); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalAlpha = 0.55 * lit; g.fillStyle = rg; g.beginPath(); g.arc(0, 8, 11, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(-1.6, 0, 3.2, 3.2);   // цоколь
        g.beginPath(); g.ellipse(0, 7.6, 3, 4.6, 0, 0, Math.PI * 2);
        g.fillStyle = b.c; g.globalAlpha = 0.55 + 0.45 * lit; g.fill();
        g.globalAlpha = 0.55; g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke();
        g.globalAlpha = 0.9 * lit; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-1, 6.4, 0.9, 1.6, 0, 0, Math.PI * 2); g.fill();   // блик
        g.restore();
      }
      g.globalAlpha = 1;
    };
  }

  /* ---------- 2. ёлочные шары на первом экране главной ---------- */
  const intro = document.querySelector('#catalog .intro');
  let B = null;
  if (intro) {
    const cv = mk('ny-balls'); intro.appendChild(cv);
    const TINTS = [['#FFFFFF', '#CFE2FA', '#8FB4E6'], ['#FFFFFF', '#EEF1F6', '#AAB5C6'], ['#FFFFFF', '#E7E3FA', '#A69DDB'], ['#FFFFFF', '#DDF1EE', '#8CC9C0']];
    B = { cv, g: null, w: 0, h: 0, balls: [] };
    B.size = () => {
      const r = intro.getBoundingClientRect(); B.w = r.width; B.h = Math.min(r.height, 260); B.g = fit(cv, B.w, B.h);
      cv.style.height = B.h + 'px';
      const phone = B.w < 600;
      const spec = phone
        ? [[0.06, 22, 10, 'stripes', 0], [0.94, 44, 12, 'dots', 2]]
        : [[0.05, 64, 15, 'stripes', 0], [0.12, 138, 11, 'dots', 3], [0.88, 112, 13, 'flake', 2], [0.95, 52, 17, 'plain', 1]];
      B.balls = spec.map(([fx, len, rad, pat, tint], i) => ({ x: fx * B.w, len, rad, pat, tint: TINTS[tint], A: 0.06 + 0.02 * (i % 2), w: 1.05 + 0.23 * i, ph: i * 1.7 }));
    };
    B.draw = (t) => {
      const g = B.g; if (!g) return;
      g.clearRect(0, 0, B.w, B.h);
      for (const b of B.balls) {
        const th = STILL ? 0 : b.A * Math.sin(t * b.w + b.ph);
        const cx = b.x + Math.sin(th) * b.len, cy = Math.cos(th) * b.len, R = b.rad;
        g.lineWidth = 1; g.strokeStyle = INK; g.globalAlpha = 0.45; g.beginPath(); g.moveTo(b.x, 0); g.lineTo(cx - Math.sin(th) * (R + 6), cy - Math.cos(th) * (R + 6)); g.stroke();
        g.save(); g.translate(cx, cy); g.rotate(-th);
        g.globalAlpha = 1;
        /* петелька и колпачок */
        g.lineWidth = 1; g.strokeStyle = INK; g.beginPath(); g.arc(0, -R - 6.5, 1.6, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#EEF1F6'; g.beginPath(); g.rect(-R * 0.28, -R - 5, R * 0.56, 5); g.fill(); g.lineWidth = 1; g.stroke();
        g.beginPath(); for (let k = 1; k < 3; k++) { const x = -R * 0.28 + (R * 0.56 * k) / 3; g.moveTo(x, -R - 5); g.lineTo(x, -R); } g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
        /* стекло */
        const rg = g.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.1, 0, 0, R * 1.05);
        rg.addColorStop(0, b.tint[0]); rg.addColorStop(0.55, b.tint[1]); rg.addColorStop(1, b.tint[2]);
        g.fillStyle = rg; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
        g.lineWidth = 1.2; g.strokeStyle = INK; g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
        /* рисунок */
        g.save(); g.beginPath(); g.arc(0, 0, R - 0.6, 0, Math.PI * 2); g.clip();
        g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 0.9; g.globalAlpha = 0.55;
        if (b.pat === 'stripes') { for (const yy of [-R * 0.22, R * 0.22]) { g.beginPath(); g.ellipse(0, yy, R, R * 0.16, 0, 0, Math.PI); g.stroke(); } }
        else if (b.pat === 'dots') { g.beginPath(); g.ellipse(0, 0, R, R * 0.2, 0, 0, Math.PI); g.stroke(); for (let k = 0; k < 5; k++) { const a = Math.PI * (0.15 + k * 0.175); g.beginPath(); g.arc(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.2 + 0.2, 0.9, 0, Math.PI * 2); g.fill(); } }
        else if (b.pat === 'flake') { const s = R * 0.48; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; g.moveTo(0, 0); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.stroke(); }
        g.restore();
        /* блик */
        g.globalAlpha = 0.85; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-R * 0.38, -R * 0.42, R * 0.2, R * 0.12, -0.6, 0, Math.PI * 2); g.fill();
        g.restore(); g.globalAlpha = 1;
      }
    };
  }

  /* ---------- 3. снег по всей странице ---------- */
  let F = null;
  if (!STILL) {
    const cv = mk('ny-snow'); document.body.appendChild(cv);
    F = { cv, g: null, w: 0, h: 0, list: [] };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = (top) => { const r = rnd(3.2, 7); return { x: rnd(0, F.w), y: top ? rnd(-F.h * 0.3, -10) : rnd(0, F.h), r, vy: 10 + r * 1.6 + rnd(-2, 3), vx: rnd(-2, 3), amp: rnd(4, 12), fr: rnd(0.06, 0.16), ph: rnd(0, 6.3), a: rnd(0.1, 0.2), rot: rnd(0, 3.1), vr: rnd(-0.25, 0.25) }; };
    F.size = () => {
      F.w = window.innerWidth; F.h = window.innerHeight; F.g = fit(cv, F.w, F.h);
      const n = Math.max(10, Math.min(28, Math.round((F.w * F.h) / 52000)));
      while (F.list.length < n) F.list.push(make(false)); F.list.length = n;
    };
    const flake = (g, f, x) => {
      g.save(); g.translate(x, f.y); g.rotate(f.rot); g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), b = f.r * 0.58, tl = f.r * 0.3;
        g.moveTo(0, 0); g.lineTo(c * f.r, s * f.r);
        for (const sd of [-1, 1]) { const a2 = a + sd * 0.75; g.moveTo(c * b, s * b); g.lineTo(c * b + Math.cos(a2) * tl, s * b + Math.sin(a2) * tl); }
      }
      g.stroke(); g.restore();
    };
    F.draw = (dt) => {
      const g = F.g; if (!g) return;
      g.clearRect(0, 0, F.w, F.h);
      let hole = null;   // первый экран главной: там свой снег и сугроб с ратраком — этот слой туда не рисует
      if (intro) { const r = intro.getBoundingClientRect(); if (r.bottom > 0 && r.top < F.h) hole = r; }
      g.save();
      if (hole) { g.beginPath(); g.rect(0, 0, F.w, F.h); g.rect(hole.left, hole.top, hole.width, hole.height); g.clip('evenodd'); }
      g.strokeStyle = INK; g.lineWidth = 1; g.lineCap = 'round';
      for (const f of F.list) {
        f.ph += f.fr * 6.283 * dt; f.rot += f.vr * dt; f.y += f.vy * dt; f.x += f.vx * dt;
        if (f.y - f.r > F.h) Object.assign(f, make(true));
        if (f.x < -20) f.x += F.w + 40; else if (f.x > F.w + 20) f.x -= F.w + 40;
        g.globalAlpha = f.a; flake(g, f, f.x + Math.sin(f.ph) * f.amp);
      }
      g.restore(); g.globalAlpha = 1;
    };
  }

  /* ---------- один цикл на всё ---------- */
  const sizeAll = () => { if (G) G.size(); if (B) B.size(); if (F) F.size(); };
  let raf = 0, t0 = 0, T = 0;
  const frame = (now) => {
    const dt = t0 ? Math.min(0.05, (now - t0) / 1000) : 0; t0 = now; T += dt;
    if (G) G.draw(T); if (B) B.draw(T); if (F) F.draw(dt);
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (STILL) { if (G) G.draw(0); if (B) B.draw(0); return; } if (!raf && !document.hidden) { t0 = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { sizeAll(); if (STILL) run(); }, 150); });
  const start = () => { sizeAll(); run(); document.documentElement.classList.add('ny-on'); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
})();
