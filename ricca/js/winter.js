/* RICCA · Новый год по всему сайту (1 декабря, владелец: «снег повсюду, надо быть гирлянды, шарики для ёлок где-то добавляй»).
   Работает с 1 декабря по 14 января по времени Алматы (как js/season.js); заранее — ?ny=1, выключить показ — ?ny=0.
   1) Гирлянда — под шапкой каждой страницы: тонкий витой тёмно-зелёный провод провисает дугами, на нём стеклянные
      лампочки «C9» — бордо и изумруд через одну (?nylamps=red — только красные); медленно «дышат» по очереди (см. раздел 1).
   2) Ёлочные шары — на первом экране главной, по краям (на телефоне — по одному с каждой стороны, на компьютере — по два):
      висят на нитках и чуть качаются; стекло — светлый перелив с бликом, рисунок тонкой линией (полоски, точки,
      снежинка); колпачок и петелька — тем же чернилом, что рисунки категорий.
   3) Снег повсюду — редкие снежинки тонкой линией поверх страницы (не мешают читать: прозрачность 0,1–0,2, 10–28 штук
      на экран, не ловят нажатия). На первом экране главной у снега свой холст (js/snow.js) — там этот слой не рисует.
   1 декабря (вечер), владелец: «Чтобы при касании двигались прям плавно», «Гирлянды чтобы засвечивались», «кнопку типо убрать снег».
   4) Касание. Палец (touchstart/touchmove) и мышь (pointermove/pointerdown) слушаем на window пассивно: прокрутка, ссылки
      и кнопки работают как раньше, холсты по-прежнему не ловят нажатий. Шар — маятник с затуханием (угол и скорость,
      шаг расчёта ≤ 1/120 с): провели пальцем рядом — толкнули по ходу пальца, просто нажали — толчок от точки касания;
      качание 1,6–2,6 с (длиннее нитка — медленнее), размах гаснет за 4–6 с, шар чуть поворачивается на петельке, блик —
      всегда сверху слева. Гирлянда — у каждого пролёта точка провиса на пружине: толчок уходит к соседям затухающей
      волной, лампочки качаются следом за проводом. Снежинки у пальца мягко расступаются. Всё через скорость и пружины:
      без скачков, от частоты кадров не зависит.
   5) Свечение. При открытии страницы лампочки засвечиваются одна за другой (на главной с занавесом входа — когда он ушёл), ореолы — в цвет стекла,
      небольшие и мягкие (нарисованы заранее в маленькие холсты, каждый кадр только переносятся); бордовые и зелёные
      разгораются по очереди за 6 с, время от времени по гирлянде пробегает мягкая волна света, от касания ближние
      лампочки вспыхивают и за ~1,2 с гаснут до обычного.
   6) Кнопка «Убрать снег» — слева внизу, зеркально кнопке WhatsApp. Выбор запоминается: localStorage 'ricca:snow' = 'off',
      <html data-snow="off"> и событие 'ricca:snow' { on } — тот же договор, что в конструкторе; снег первого экрана
      (js/snow.js) слушает то же событие. Гирлянда и шары остаются всегда. Уступает место, как WhatsApp, только кнопкам, полям,
      мелким ссылкам и заголовкам; угол большой плитки или карточки закрывать можно; появившись, держится не меньше 1,2 с.
   Конфигуратор не трогаем (там 3D и своя кнопка). При «меньше движения» — гирлянда и шары стоят, касания их не двигают,
   снега и кнопки нет. В фоновой вкладке всё стоит; когда снег убран и всё успокоилось — 30 кадров в секунду вместо 60.
   Отладка: ?nydebug=1 — window.__ny (состояние, запись по кадрам); без параметра ничего не меняется. */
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
  const EN = root.lang === 'en' || /^\/en(\/|\.html|$)/.test(location.pathname);
  const DEBUG = /[?&]nydebug=1\b/.test(location.search);
  const INK = '#0A0A0A';
  const TAU = Math.PI * 2;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };
  const fit = (cv, w, h) => { const d = DPR(); cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g; };
  /* маленький холст «про запас»: ореол лампочки, стекло шара — рисуем один раз, в кадре только переносим (drawImage) */
  const sprite = (w, h, paint) => { const d = DPR(), c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); paint(g); return c; };
  /* палец только толкает: если он быстрее предмета в свою сторону — предмет догоняет долю разницы; навстречу или медленнее — ничего */
  const shove = (target, cur, share) => (target > 0 ? (cur < target ? (target - cur) * share : 0) : target < 0 ? (cur > target ? (target - cur) * share : 0) : 0);
  /* расстояние от точки до отрезка */
  const segDist = (px, py, ax, ay, bx, by) => {
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, k = l2 ? clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1) : 0;
    const dx = px - ax - vx * k, dy = py - ay - vy * k; return Math.sqrt(dx * dx + dy * dy);
  };

  /* ---------- снег вкл/выкл: 'ricca:snow' = 'off' — посетитель убрал снег; ключа нет — снег идёт ---------- */
  const KEY = 'ricca:snow';
  const readSnow = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  let snowOn = readSnow();
  if (!snowOn) root.dataset.snow = 'off';
  let T = 0;   // время общего цикла, с (стоит, пока вкладка в фоне)

  /* ---------- касание: точки пальца и мыши копятся до кадра. Координаты окна + прокрутка в момент события —
     чтобы шар, который едет вместе со страницей, понимал, двигался ли палец относительно него ---------- */
  const P = { q: [], prev: new Map(), x: 0, y: 0, t: -1e9, touch: 0, mouse: false };
  const now = () => performance.now();
  let wake = () => {};
  const sample = (id, x, y, tap) => {
    const t = now(), sy = window.scrollY, p = P.prev.get(id);
    if (tap) P.q.push({ x0: x, y0: y, s0: sy, x1: x, y1: y, s1: sy, dt: 0, tap: true });
    else if (p && t - p.t < 150) P.q.push({ x0: p.x, y0: p.y, s0: p.sy, x1: x, y1: y, s1: sy, dt: Math.max(0.004, (t - p.t) / 1000), tap: false });
    if (P.q.length > 120) P.q.splice(0, P.q.length - 120);
    P.prev.set(id, { x, y, t, sy }); P.x = x; P.y = y; P.t = t;
    wake();
  };
  /* сила «присутствия» пальца для снега: пока палец на экране — 1; мышь — пока двигается, потом плавно сходит на нет */
  const presence = (t) => {
    if (P.touch > 0) return 1;
    const age = (t - P.t) / 1000;
    if (P.mouse) return age < 1.2 ? 1 : clamp(1 - (age - 1.2) / 0.8, 0, 1);
    return clamp(1 - age / 0.35, 0, 1);
  };
  if (!STILL) {
    const o = { passive: true };
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; P.mouse = true; sample('m', e.clientX, e.clientY, false); }, o);
    window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; P.mouse = true; sample('m', e.clientX, e.clientY, true); }, o);
    window.addEventListener('touchstart', (e) => { P.touch = e.touches.length; for (let i = 0; i < e.changedTouches.length; i++) { const t = e.changedTouches[i]; sample(t.identifier, t.clientX, t.clientY, true); } }, o);
    window.addEventListener('touchmove', (e) => { for (let i = 0; i < e.changedTouches.length; i++) { const t = e.changedTouches[i]; sample(t.identifier, t.clientX, t.clientY, false); } }, o);
    const end = (e) => { P.touch = e.touches.length; for (let i = 0; i < e.changedTouches.length; i++) P.prev.delete(e.changedTouches[i].identifier); P.t = now(); };
    window.addEventListener('touchend', end, o);
    window.addEventListener('touchcancel', end, o);
    root.addEventListener('mouseleave', () => { P.mouse = false; P.prev.delete('m'); P.t = now(); });
    /* снег первого экрана (js/snow.js) берёт палец отсюда же */
    window.RICCA_NY_PTR = { get: () => { const s = presence(now()); return s > 0 ? { x: P.x, y: P.y, s } : null; } };
  }

  /* ---------- 1. гирлянда под шапкой ---------- */
  /* 1 декабря (ночь), владелец: «Лампочки получше сделай… Красными только. Или… зелёный и бордовый. Попремиальнее, интереснее».
     Исключение из холодной палитры сайта — только для лампочек гирлянды (золота, латуни, бежевого по-прежнему нет).
     Тема по умолчанию — бордо и изумруд через одну; ?nylamps=red — только красные (рубин, гранат, бордо), для просмотра,
     не запоминается. Лампочка — стеклянная «C9» (конус с плечиками): тёмный край, насыщенное тело, светлая горячая
     сердцевина, тонкий блик сверху слева; цоколь — воронёный графит с тонким светлым бликом. Всё нарисовано заранее
     в маленькие холсты: «стекло не горит», «стекло горит», «жар сердцевины» и ореол — в кадре только drawImage.
     rim — край, deep/body/bright — тело от края к середине, core — сердцевина, hot — жар при вспышке, off — стекло без света
     (off — тёмное, но цветное стекло: на спаде «дыхания» лампочка остаётся бордовой или изумрудной, а не чёрной каплей) */
  const LAMP_SETS = {
    duo: [
      { rim: '#260410', deep: '#4E081B', body: '#80102B', bright: '#B21B3A', core: '#FF8294', hot: '#FFEAED', off: ['#5A0C1C', '#3A0714', '#22040B'], halo: [160, 16, 44] },   // бордо
      { rim: '#03241A', deep: '#06503A', body: '#0B7A50', bright: '#16A86C', core: '#8CEBC0', hot: '#EAFFF5', off: ['#0E5A40', '#083A2A', '#04231A'], halo: [6, 146, 96] },     // изумруд, бутылочное стекло
    ],
    red: [
      { rim: '#33040C', deep: '#780A1C', body: '#BC132D', bright: '#EA2B43', core: '#FF9CA6', hot: '#FFEBED', off: ['#741020', '#4C0814', '#2A040B'], halo: [200, 22, 48] },    // рубин
      { rim: '#26030A', deep: '#5E0816', body: '#991027', bright: '#C91F3A', core: '#FF8494', hot: '#FFE8EB', off: ['#62101E', '#3E0711', '#230309'], halo: [168, 18, 44] },    // гранат
      { rim: '#1E0208', deep: '#480614', body: '#7A0E26', bright: '#A5193B', core: '#F27C92', hot: '#FFE6EB', off: ['#560C1C', '#360613', '#1E030A'], halo: [138, 16, 44] },    // бордо
    ],
  };
  const LAMPS = LAMP_SETS[/[?&]nylamps=red\b/.test(location.search) ? 'red' : 'duo'];
  const BREATH = 6;   // «дыхание»: два канала (бордо и изумруд, в красной теме — чётные и нечётные) разгораются по очереди, период 6 с
  const WIRE = ['#122A1D', '#356349'];   // провод: две тонкие тёмно-зелёные нити — тёмная по оси, светлее обвивает
  /* форма стекла «C9»: узкое горлышко под цоколем, плечики, конус к скруглённому кончику. y0 — верх стекла, W × H — размер */
  const glassPath = (g, W, H, y0) => {
    const h = W / 2, n = W * 0.36;
    g.beginPath(); g.moveTo(-n, y0);
    g.bezierCurveTo(-h * 0.95, y0 + H * 0.04, -h, y0 + H * 0.16, -h, y0 + H * 0.34);
    g.bezierCurveTo(-h, y0 + H * 0.6, -h * 0.34, y0 + H * 0.86, -h * 0.12, y0 + H * 0.98);
    g.quadraticCurveTo(0, y0 + H * 1.03, h * 0.12, y0 + H * 0.98);
    g.bezierCurveTo(h * 0.34, y0 + H * 0.86, h, y0 + H * 0.6, h, y0 + H * 0.34);
    g.bezierCurveTo(h, y0 + H * 0.16, h * 0.95, y0 + H * 0.04, n, y0);
    g.closePath();
  };
  /* заготовки одной лампочки: off — стекло без света с цоколем, on — горящее стекло с цоколем, hot — жар сердцевины.
     Начало координат — точка на проводе, ось лампочки — вниз */
  const lampSprites = (L, cw, ch, W, H) => {
    const y0 = ch - 0.35, pad = 1.5, sw = W + pad * 2, sh = ch + H + pad * 2, cx = -W * 0.06, cy = y0 + H * 0.44;
    const one = (paint) => sprite(sw, sh, (g) => { g.translate(sw / 2, pad); paint(g); });
    const shine = (g, a) => {   // тонкий блик сверху слева
      g.save(); g.globalAlpha = a; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(0.45, W * 0.1); g.lineCap = 'round';
      g.beginPath(); g.moveTo(-W * 0.3, y0 + H * 0.2); g.quadraticCurveTo(-W * 0.34, y0 + H * 0.36, -W * 0.22, y0 + H * 0.54); g.stroke(); g.restore();
    };
    const cap = (g) => {   // воронёный графит: хомутик на проводе, гильза, светлая тонкая полоска слева, одна насечка
      const lg = g.createLinearGradient(-cw / 2, 0, cw / 2, 0);
      lg.addColorStop(0, '#121418'); lg.addColorStop(0.3, '#4A515B'); lg.addColorStop(0.55, '#262A30'); lg.addColorStop(1, '#0E1013');
      g.fillStyle = lg; g.fillRect(-cw / 2 - 0.3, -0.4, cw + 0.6, 1.1); g.fillRect(-cw / 2, 0.5, cw, ch - 0.5);
      g.globalAlpha = 0.75; g.fillStyle = '#C3CBD5'; g.fillRect(-cw * 0.28, 0.9, Math.max(0.45, cw * 0.14), ch - 1.3);
      g.globalAlpha = 0.6; g.fillStyle = '#050607'; g.fillRect(-cw / 2, ch * 0.58, cw, 0.45); g.globalAlpha = 1;
    };
    const glass = (g, stops, rimA, shineA) => {
      glassPath(g, W, H, y0);
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, H * 0.66);
      stops.forEach(([o, c]) => rg.addColorStop(o, c));
      g.fillStyle = rg; g.fill();
      g.lineWidth = 0.55; g.strokeStyle = L.rim; g.globalAlpha = rimA; g.stroke(); g.globalAlpha = 1;
      shine(g, shineA); cap(g);
    };
    return {
      off: one((g) => glass(g, [[0, L.off[0]], [0.6, L.off[1]], [1, L.off[2]]], 0.9, 0.5)),
      on: one((g) => glass(g, [[0, L.core], [0.14, L.bright], [0.4, L.body], [0.78, L.deep], [1, L.rim]], 0.8, 0.85)),
      hot: one((g) => {
        glassPath(g, W, H, y0); g.clip();
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.4);
        rg.addColorStop(0, L.hot); rg.addColorStop(0.45, L.core); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.fillRect(-W, y0, W * 2, H);
      }),
      sw, sh, ox: sw / 2, oy: pad, mid: ch + H * 0.45,
    };
  };
  const GX = (TAU * 1.05) ** 2, GY = (TAU * 1.5) ** 2, GC = 2.6;   // провод: вбок ~1 Гц, вверх-вниз 1,5 Гц, гаснет за ~2 с
  const BK = (TAU * 2.1) ** 2, BC = 3.4, BG = 0.045;               // лампочка — короткий маятник: 2 Гц, отстаёт от провода
  const hdr = document.querySelector('.hdr, .mp-top');
  let G = null;
  if (hdr) {
    const cv = mk('ny-garland'); hdr.appendChild(cv);
    /* on0 — когда начинают засвечиваться лампочки (с); при занавесе входа главной — после него (см. start ниже) */
    G = { cv, g: null, w: 0, h: 64, spans: [], bulbs: [], halo: [], q: [], wave: null, nextWave: 2.6, on0: 0.25, rect: null, vis: true };
    G.size = () => {
      /* холст и заготовки — в 2x, как весь слой (проверено: 3x на телефоне роняет кадры при CPU ×6 на ~14 %) */
      const w = hdr.getBoundingClientRect().width || window.innerWidth, d = DPR();
      G.g = fit(cv, w, G.h);
      if (w === G.w && d === G.d && G.spans.length) return;   // ширина та же (на телефоне прячется панель адреса) — провод не сбрасываем
      G.w = w; G.d = d;
      const phone = w < 600, S = phone ? 118 : 168, n = Math.max(2, Math.round(w / S)), step = w / n, sag = phone ? 11 : 15, per = phone ? 4 : 5;
      G.R = phone ? 17 : 20;                                   // радиус ореола: небольшой и мягкий — красный не расплывается розовым пятном
      G.AX = phone ? 10 : 14; G.AY = phone ? 6 : 8;           // наибольший размах точки провиса вбок и вверх-вниз, px
      G.hp = phone ? 3.4 : 3.8;                                // шаг перекрута провода, px
      G.halo = LAMPS.map((l) => sprite(G.R * 2, G.R * 2, (g) => {
        const [r, gg, b] = l.halo, c = (a) => `rgba(${r},${gg},${b},${a})`, rg = g.createRadialGradient(G.R, G.R, 0, G.R, G.R, G.R);
        rg.addColorStop(0, c(0.66)); rg.addColorStop(0.16, c(0.45)); rg.addColorStop(0.38, c(0.17)); rg.addColorStop(0.68, c(0.04)); rg.addColorStop(1, c(0));
        g.fillStyle = rg; g.fillRect(0, 0, G.R * 2, G.R * 2);
      }));
      /* стекло 7 × 11 px на телефоне и 7,6 × 12 px на компьютере, цоколь 3,8 × 4 и 4,2 × 4,4 px —
         крупнее прежних холодных лампочек (эллипс 6,4 × 9,6 px). В холсте 64 px с запасом: при самом сильном размахе
         кончик лампочки не ниже ~41 px, край ореола не ниже ~58 px */
      G.lamp = LAMPS.map((l) => (phone ? lampSprites(l, 3.8, 4, 7, 11) : lampSprites(l, 4.2, 4.4, 7.6, 12)));
      G.spans = []; G.bulbs = []; G.q = [];
      for (let i = 0; i < n; i++) {
        G.spans.push({ x0: i * step, x1: (i + 1) * step, sag, ox: 0, oy: 0, vx: 0, vy: 0, ax: 0, ay: 0, pvx: 0, pvy: 0, ph: rnd(0, TAU), m: Math.max(2, Math.round(step / G.hp)) });
        for (let k = 1; k <= per; k++) { const j = i * per + k - 1; G.bulbs.push({ i, t: k / (per + 1), c: j % LAMPS.length, ch: j % 2, b: 0, bv: 0, fl: 0, x: 0, y: 0, a: 0 }); }
      }
    };
    /* точка провода: x — от края пролёта до края, вбок сдвигает точка провиса; y — дуга глубиной sag + oy */
    G.at = (s, t) => { const k = 4 * t * (1 - t); return [s.x0 + t * (s.x1 - s.x0) + k * s.ox, 1 + k * (s.sag + s.oy)]; };
    /* толчок пролёту i и затухающая волна к соседям: каждый следующий — вдвое слабее и на 0,09 с позже */
    G.kick = (i, dvx, dvy, T) => {
      for (let d = -3; d <= 3; d++) {
        const j = i + d; if (j < 0 || j >= G.spans.length) continue;
        const f = Math.pow(0.5, Math.abs(d));
        G.q.push({ j, at: T + 0.09 * Math.abs(d), dvx: dvx * f, dvy: dvy * f });
      }
      G.q.sort((a, b) => a.at - b.at);
    };
    G.calm = () => G.q.length === 0 && G.spans.every((s) => Math.abs(s.ox) < 0.9 && Math.abs(s.vx) < 3 && Math.abs(s.oy) < 0.5 && Math.abs(s.vy) < 3 && Math.abs(s.pvx) + Math.abs(s.pvy) < 0.5)
      && G.bulbs.every((b) => Math.abs(b.bv) < 0.08 && b.fl <= 0);
    G.step = (h, T) => {
      while (G.q.length && G.q[0].at <= T) { const k = G.q.shift(), s = G.spans[k.j]; if (s) { s.pvx += k.dvx; s.pvy += k.dvy; } }
      const rel = 1 - Math.exp(-h / 0.05);   // толчок отдаётся не мгновенно, а за ~0,1 с — без рывка даже в скорости
      for (const s of G.spans) {
        const dvx = s.pvx * rel, dvy = s.pvy * rel; s.pvx -= dvx; s.pvy -= dvy;
        const breeze = GX * 0.35 * Math.sin(T * 0.9 + s.ph);   // лёгкий ветерок: провод никогда не стоит мёртво
        s.ax = -GX * s.ox - GC * s.vx + breeze + dvx / h;
        s.ay = -GY * s.oy - GC * s.vy + dvy / h;
        s.vx += s.ax * h; s.vy += s.ay * h;
        /* мягкий предел размаха: гасим скорость, а не положение — провод не «прыгает» */
        const ex = s.ox * s.ox + (s.vx * s.vx) / GX, AX2 = G.AX * G.AX;
        if (ex > AX2) { s.vx = Math.sign(s.vx) * Math.sqrt(Math.max(0, AX2 - s.ox * s.ox) * GX); s.pvx *= 0.5; }
        const ey = s.oy * s.oy + (s.vy * s.vy) / GY, AY2 = G.AY * G.AY;
        if (ey > AY2) { s.vy = Math.sign(s.vy) * Math.sqrt(Math.max(0, AY2 - s.oy * s.oy) * GY); s.pvy *= 0.5; }
        s.ox += s.vx * h; s.oy += s.vy * h;
      }
      for (const b of G.bulbs) {   // лампочка висит на проводе и отстаёт от него, как маятник
        const s = G.spans[b.i], k = 4 * b.t * (1 - b.t);
        let acc = -BK * Math.sin(b.b) - BC * b.bv - BG * k * s.ax * Math.cos(b.b);
        const ex = Math.abs(b.b) - 0.55; if (ex > 0) acc -= Math.sign(b.b) * 400 * ex;
        b.bv += acc * h; b.b += b.bv * h;
      }
    };
    /* касание рядом с проводом (±22 px): ближний пролёт получает толчок по ходу пальца, лампочки рядом вспыхивают */
    G.input = (sg, T) => {
      const r = G.rect, x0 = sg.x0 - r.left, y0 = sg.y0 - r.top, x1 = sg.x1 - r.left, y1 = sg.y1 - r.top;
      if (Math.max(y0, y1) < -26 || Math.min(y0, y1) > G.h + 22) return;
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.min(40, Math.max(1, Math.ceil(len / 6))), stp = len / n;
      const hit = new Map();
      for (let m = 0; m <= n; m++) {
        const qx = x0 + ((x1 - x0) * m) / n, qy = y0 + ((y1 - y0) * m) / n;
        let best = 1e9, bi = -1, bx = 0, by = 0;
        G.spans.forEach((s, i) => {
          if (qx < s.x0 - 24 || qx > s.x1 + 24) return;
          for (let k = 0; k <= 12; k++) { const [px, py] = G.at(s, k / 12), d = Math.hypot(qx - px, qy - py); if (d < best) { best = d; bi = i; bx = px; by = py; } }
        });
        if (bi >= 0 && best < 22) {
          const w = smooth(1 - best / 22), e = hit.get(bi) || { w: 0, len: 0, nx: 0, ny: 0 };
          if (w > e.w) { e.w = w; const d = best || 1; e.nx = (bx - qx) / d; e.ny = best < 2 ? 1 : (by - qy) / d; }
          e.len += m ? stp : 0; hit.set(bi, e);
        }
        for (const b of G.bulbs) { const d = Math.hypot(qx - b.x, qy - b.y - 8); if (d < 36) b.fl = Math.max(b.fl, smooth(1 - d / 36)); }
      }
      hit.forEach((e, i) => {
        const s = G.spans[i];
        if (sg.tap) { G.kick(i, 60 * e.w * e.nx, 55 * e.w * e.ny, T); return; }   // нажатие — толчок от пальца
        const vx = clamp((x1 - x0) / sg.dt, -1800, 1800) * 0.35, vy = clamp((y1 - y0) / sg.dt, -1800, 1800) * 0.25;
        const share = Math.min(1, e.len / 18) * 0.8 * e.w;
        const dvx = shove(vx, s.vx + s.pvx, share), dvy = shove(vy, s.vy + s.pvy, share);
        if (dvx || dvy) G.kick(i, dvx, dvy, T);
      });
    };
    /* яркость лампочки: «дыхание» в два канала + бегущая волна + вспышка от касания; при открытии — засвечиваются слева направо.
       Каналы в противофазе: пока бордовые разгораются, зелёные притихают, общий свет гирлянды ровный. Случайного мерцания нет.
       На спаде яркость не ниже 0,55 — притихшая лампочка остаётся цветным стеклом */
    const lit = (b, T) => {
      if (STILL) return 0.85;   // «меньше движения» — горят ровно
      const on = smooth((T - G.on0 - (b.x / Math.max(1, G.w)) * 0.9) / 0.3);
      let I = 0.55 + 0.45 * (0.5 - 0.5 * Math.cos((TAU * T) / BREATH + (b.ch ? Math.PI : 0)));
      if (G.wave) { const d = (b.x - G.wave.x) / G.wave.wd; I += 0.7 * Math.exp(-d * d); }
      I += 0.85 * smooth(b.fl);
      return on * I;
    };
    /* волна света и угасание вспышек идут всегда, даже когда шапка спрятана */
    G.tick = (T, dt) => {
      if (STILL) return;
      if (!G.wave && T > G.nextWave) { const dir = Math.random() < 0.5 ? 1 : -1, pad = 160; G.wave = { x: dir > 0 ? -pad : G.w + pad, v: (dir * (G.w + 2 * pad)) / 1.9, wd: G.w < 600 ? 60 : 90, end: dir > 0 ? G.w + pad : -pad }; }
      if (G.wave) { G.wave.x += G.wave.v * dt; if ((G.wave.v > 0 && G.wave.x > G.wave.end) || (G.wave.v < 0 && G.wave.x < G.wave.end)) { G.wave = null; G.nextWave = T + rnd(7, 12); } }
      for (const b of G.bulbs) if (b.fl > 0) b.fl = Math.max(0, b.fl - dt / 1.2);
    };
    G.draw = (T) => {
      const g = G.g; if (!g) return;
      g.clearRect(0, 0, G.w, G.h);
      for (const b of G.bulbs) {
        const s = G.spans[b.i], [x, y] = G.at(s, b.t);
        const dx = (s.x1 - s.x0) + 4 * (1 - 2 * b.t) * s.ox, dy = 4 * (1 - 2 * b.t) * (s.sag + s.oy);
        b.x = x; b.y = y; b.a = Math.atan2(dy, dx) * 0.35 + b.b; b.I = lit(b, T);
      }
      /* ореолы — под проводом и лампочками, по центру стекла */
      const mid = G.lamp[0].mid;
      for (const b of G.bulbs) {
        if (b.I <= 0.01) continue;
        const R = G.R * (0.92 + 0.3 * clamp(b.I - 0.9, 0, 1)), cx = b.x - Math.sin(b.a) * mid, cy = b.y + Math.cos(b.a) * mid;
        g.globalAlpha = clamp(0.1 + 0.66 * b.I, 0, 1); g.drawImage(G.halo[b.c], cx - R, cy - R, R * 2, R * 2);
      }
      /* провод — две тонкие нити: тёмная идёт по оси, светлая обвивает её дужками на шаг перекрута, то сверху, то снизу.
         Нити тоньше лампочек по весу (0,8 и 0,55 px): главные — лампочки, провод их только держит */
      g.globalAlpha = 1; g.lineWidth = 0.8; g.strokeStyle = WIRE[0]; g.beginPath();
      for (const s of G.spans) { g.moveTo(s.x0, 1); g.quadraticCurveTo((s.x0 + s.x1) / 2 + 2 * s.ox, 1 + 2 * (s.sag + s.oy), s.x1, 1); }
      g.stroke();
      g.lineWidth = 0.55; g.strokeStyle = WIRE[1]; g.beginPath();
      for (const s of G.spans) {
        const L = s.x1 - s.x0, Y = s.sag + s.oy, m = s.m, A = 2 * 0.55;   // контрольная точка вдвое дальше — нить отходит от оси на 0,55 px
        g.moveTo(s.x0, 1);
        for (let k = 0; k < m; k++) {
          const tm = (k + 0.5) / m, tb = (k + 1) / m, km = 4 * tm * (1 - tm), kb = 4 * tb * (1 - tb);
          const tx = L + 4 * (1 - 2 * tm) * s.ox, ty = 4 * (1 - 2 * tm) * Y, il = 1 / Math.sqrt(tx * tx + ty * ty), o = k & 1 ? A : -A;
          g.quadraticCurveTo(s.x0 + tm * L + km * s.ox - ty * il * o, 1 + km * Y + tx * il * o, s.x0 + tb * L + kb * s.ox, 1 + kb * Y);
        }
      }
      g.stroke();
      /* лампочки: стекло без света, поверх — горящее с прозрачностью по яркости, ярче обычного — жар сердцевины */
      const d = G.d;
      for (const b of G.bulbs) {
        const s = G.lamp[b.c], co = Math.cos(b.a), si = Math.sin(b.a), I = b.I;
        g.setTransform(d * co, d * si, -d * si, d * co, d * b.x, d * b.y);
        g.globalAlpha = 1; g.drawImage(s.off, -s.ox, -s.oy, s.sw, s.sh);
        if (I > 0.01) { g.globalAlpha = I < 1 ? I : 1; g.drawImage(s.on, -s.ox, -s.oy, s.sw, s.sh); }
        if (I > 1.02) { g.globalAlpha = I < 2 ? I - 1 : 1; g.drawImage(s.hot, -s.ox, -s.oy, s.sw, s.sh); }
      }
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1;
    };
  }

  /* ---------- 2. ёлочные шары на первом экране главной ---------- */
  const intro = document.querySelector('#catalog .intro');
  const BC_ = 0.9;                                      // затухание шара: размах убывает как e^(−0,45 t) — до тихого покачивания за 4–5 с
  const KPHI = (TAU / 0.55) ** 2, CPHI = 5, GPHI = 1.2;   // поворот шара на петельке
  let B = null;
  if (intro) {
    const cv = mk('ny-balls'); intro.appendChild(cv);
    const TINTS = [['#FFFFFF', '#CFE2FA', '#8FB4E6'], ['#FFFFFF', '#EEF1F6', '#AAB5C6'], ['#FFFFFF', '#E7E3FA', '#A69DDB'], ['#FFFFFF', '#DDF1EE', '#8CC9C0']];
    B = { cv, g: null, w: 0, h: 0, off: 0, balls: [], rect: null, vis: true };
    B.size = () => {
      const r = intro.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth;
      /* холст — во всю ширину экрана (шар может качнуться за поле блока), шары — на прежних местах блока */
      const off = Math.max(0, Math.round(r.left)), w = Math.max(r.width, Math.min(vw, r.width + 2 * off));
      B.h = Math.min(r.height, 260); B.g = fit(cv, w, B.h);
      cv.style.left = -off + 'px'; cv.style.width = w + 'px'; cv.style.height = B.h + 'px';
      if (w === B.w && off === B.off && B.balls.length) return;
      B.w = w; B.off = off;
      const phone = r.width < 600;
      const spec = phone
        ? [[0.06, 22, 10, 'stripes', 0], [0.94, 44, 12, 'dots', 2]]
        : [[0.05, 64, 15, 'stripes', 0], [0.12, 138, 11, 'dots', 3], [0.88, 112, 13, 'flake', 2], [0.95, 52, 17, 'plain', 1]];
      B.balls = spec.map(([fx, len, R, pat, tint], i) => {
        const x0 = off + fx * r.width, w0 = TAU / clamp(1.6 + (len - 22) / 116, 1.6, 2.6), A = 0.06 + 0.02 * (i % 2), ph = i * 1.7;
        const lim = (room) => (room >= len ? 0.6 : Math.min(0.6, Math.asin(clamp(room / len, 0.05, 1))));
        const tn = TINTS[tint];
        const spr = sprite(R * 2 + 4, R * 2 + 4, (g) => {   // стекло: перелив и обводка, блик — сверху слева, не вращается
          const rg = g.createRadialGradient(R + 2 - R * 0.38, R + 2 - R * 0.42, R * 0.1, R + 2, R + 2, R * 1.05);
          rg.addColorStop(0, tn[0]); rg.addColorStop(0.55, tn[1]); rg.addColorStop(1, tn[2]);
          g.fillStyle = rg; g.beginPath(); g.arc(R + 2, R + 2, R, 0, TAU); g.fill();
          g.lineWidth = 1.2; g.strokeStyle = INK; g.globalAlpha = 0.85; g.stroke();
        });
        /* идём сразу с тихого покачивания: привод на собственной частоте даёт ровно размах A */
        return { x0, len, R, pat, spr, w0, k: w0 * w0, F: A * BC_ * w0, A, ph, th: STILL ? 0 : -A * Math.cos(ph), om: STILL ? 0 : A * w0 * Math.sin(ph), pom: 0, phi: 0, phv: 0,
          limL: lim(x0 - R - 3), limR: lim(w - x0 - R - 3), lx: x0, ly: 0, cx: x0, cy: len };
      });
    };
    /* петелька и центр шара: нитка — от верха до петельки, шар висит на петельке с небольшим своим поворотом phi */
    B.pos = (b) => {
      const a = b.th + b.phi, Lt = Math.max(2, b.len - b.R - 8.1);
      b.lx = b.x0 + Math.sin(b.th) * Lt; b.ly = Math.cos(b.th) * Lt;
      b.cx = b.lx + Math.sin(a) * (b.R + 8.1); b.cy = b.ly + Math.cos(a) * (b.R + 8.1);
    };
    B.calm = () => B.balls.every((b) => Math.abs(b.pom) < 0.02 && b.th * b.th + (b.om * b.om) / b.k < (b.A * 1.8) ** 2 && Math.abs(b.phv) < 0.05);
    B.step = (h, T) => {
      const rel = 1 - Math.exp(-h / 0.07);
      for (const b of B.balls) {
        const d = b.pom * rel; b.pom -= d;
        let acc = -b.k * Math.sin(b.th) - BC_ * b.om + b.F * Math.sin(b.w0 * T + b.ph) + d / h;
        /* мягкая стенка у края экрана: шар не уходит за край, а плавно тормозит */
        const L = b.th > 0 ? b.limR : b.limL, ex = Math.abs(b.th) - 0.8 * L;
        if (ex > 0) { acc -= Math.sign(b.th) * 260 * ex; if (b.om * b.th > 0) acc -= 6 * b.om; }
        b.phv += (-KPHI * b.phi - CPHI * b.phv - GPHI * acc) * h;
        b.phi += b.phv * h; if (Math.abs(b.phi) > 0.35) { b.phi = Math.sign(b.phi) * 0.35; b.phv = 0; }
        b.om += acc * h;
        const amp = b.th * b.th + (b.om * b.om) / b.k;   // предел размаха ~0,6 рад — гасим скорость, не положение
        if (amp > 0.36) { b.om = Math.sign(b.om) * Math.sqrt(Math.max(0, 0.36 - b.th * b.th) * b.k); b.pom *= 0.5; }
        b.th += b.om * h;
      }
    };
    /* касание у шара или нитки (запас 14 px) */
    B.input = (sg) => {
      const r = B.rect, sNow = window.scrollY;
      const x0 = sg.x0 - r.left, y0 = sg.y0 - r.top + (sg.s0 - sNow), x1 = sg.x1 - r.left, y1 = sg.y1 - r.top + (sg.s1 - sNow);
      if (Math.max(y0, y1) < -20 || Math.min(y0, y1) > B.h + 20) return;
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.min(40, Math.max(1, Math.ceil(len / 5))), stp = len / n;
      for (const b of B.balls) {
        B.pos(b);
        const ax = Math.sin(b.th), ay = Math.cos(b.th);
        let wMax = 0, inLen = 0, qx = 0, qy = 0;
        for (let m = 0; m <= n; m++) {
          const px = x0 + ((x1 - x0) * m) / n, py = y0 + ((y1 - y0) * m) / n;
          const d = Math.min(segDist(px, py, b.x0, 0, b.cx, b.cy), Math.hypot(px - b.cx, py - b.cy) - b.R);
          if (d < 14) { const w = d <= 0 ? 1 : smooth(1 - d / 14); inLen += m ? stp : 0; if (w > wMax) { wMax = w; qx = px; qy = py; } }
        }
        if (!wMax) continue;
        const tx = Math.cos(b.th), ty = -Math.sin(b.th);   // куда шар движется при росте угла
        const rc = clamp((qx - b.x0) * ax + qy * ay, 8, b.len);
        if (sg.tap) {   // нажатие без движения — толчок от точки касания
          const dx = b.cx - qx, dy = b.cy - qy, dl = Math.hypot(dx, dy) || 1;
          let dir = (dx * tx + dy * ty) / dl; if (Math.abs(dir) < 0.35) dir = (Math.sign(dx) || 1) * 0.35;
          b.pom += 0.95 * wMax * dir;
        } else {
          const vt = (((x1 - x0) * tx + (y1 - y0) * ty) / sg.dt) * 0.9;
          const target = clamp(vt / rc, -0.6 * b.w0, 0.6 * b.w0), share = Math.min(1, inLen / 20) * 0.85 * wMax;
          b.pom += shove(target, b.om + b.pom, share);
        }
      }
    };
    B.draw = () => {
      const g = B.g; if (!g) return;
      g.clearRect(0, 0, B.w, B.h);
      for (const b of B.balls) {
        B.pos(b);
        const a = b.th + b.phi, R = b.R, lx = b.lx, ly = b.ly, cx = b.cx, cy = b.cy;
        g.lineWidth = 1; g.strokeStyle = INK; g.globalAlpha = 0.45; g.beginPath(); g.moveTo(b.x0, 0); g.lineTo(lx, ly); g.stroke();
        g.save(); g.translate(cx, cy); g.rotate(-a);
        g.globalAlpha = 1;
        /* петелька и колпачок */
        g.lineWidth = 1; g.strokeStyle = INK; g.beginPath(); g.arc(0, -R - 6.5, 1.6, 0, TAU); g.stroke();
        g.fillStyle = '#EEF1F6'; g.beginPath(); g.rect(-R * 0.28, -R - 5, R * 0.56, 5); g.fill(); g.lineWidth = 1; g.stroke();
        g.beginPath(); for (let k = 1; k < 3; k++) { const x = -R * 0.28 + (R * 0.56 * k) / 3; g.moveTo(x, -R - 5); g.lineTo(x, -R); } g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
        g.restore();
        /* стекло (заранее нарисовано) */
        g.drawImage(b.spr, cx - R - 2, cy - R - 2, R * 2 + 4, R * 2 + 4);
        /* рисунок — поворачивается вместе с шаром */
        g.save(); g.translate(cx, cy); g.rotate(-a); g.beginPath(); g.arc(0, 0, R - 0.6, 0, TAU); g.clip();
        g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 0.9; g.globalAlpha = 0.55;
        if (b.pat === 'stripes') { for (const yy of [-R * 0.22, R * 0.22]) { g.beginPath(); g.ellipse(0, yy, R, R * 0.16, 0, 0, Math.PI); g.stroke(); } }
        else if (b.pat === 'dots') { g.beginPath(); g.ellipse(0, 0, R, R * 0.2, 0, 0, Math.PI); g.stroke(); for (let k = 0; k < 5; k++) { const q = Math.PI * (0.15 + k * 0.175); g.beginPath(); g.arc(Math.cos(q) * R * 0.95, Math.sin(q) * R * 0.2 + 0.2, 0.9, 0, TAU); g.fill(); } }
        else if (b.pat === 'flake') { const s = R * 0.48; g.beginPath(); for (let k = 0; k < 6; k++) { const q = (k * Math.PI) / 3; g.moveTo(0, 0); g.lineTo(Math.cos(q) * s, Math.sin(q) * s); } g.stroke(); }
        g.restore();
        /* блик — всегда сверху слева, как от света сверху */
        g.globalAlpha = 0.85; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(cx - R * 0.38, cy - R * 0.42, R * 0.2, R * 0.12, -0.6, 0, TAU); g.fill();
        g.globalAlpha = 1;
      }
    };
  }

  /* ---------- 3. снег по всей странице ---------- */
  let F = null;
  if (!STILL) {
    const cv = mk('ny-snow'); document.body.appendChild(cv);
    F = { cv, g: null, w: 0, h: 0, list: [], offAt: -1, idle: !snowOn };
    const make = (top) => { const r = rnd(3.2, 7); return { x: rnd(0, F.w), y: top ? rnd(-F.h * 0.3, -10) : rnd(0, F.h), r, vy: 10 + r * 1.6 + rnd(-2, 3), vx: rnd(-2, 3), amp: rnd(4, 12), fr: rnd(0.06, 0.16), ph: rnd(0, 6.3), a: rnd(0.1, 0.2), rot: rnd(0, 3.1), vr: rnd(-0.25, 0.25), ex: 0, ey: 0 }; };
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
    F.draw = (dt, t) => {
      const g = F.g; if (!g) return;
      g.clearRect(0, 0, F.w, F.h);
      let hole = null;   // первый экран главной: там свой снег и сугроб с ратраком — этот слой туда не рисует
      if (intro) { const r = intro.getBoundingClientRect(); if (r.bottom > 0 && r.top < F.h) hole = r; }
      /* палец или мышь рядом — снежинки мягко расступаются: отталкивание даёт скорость, а она сама затухает */
      const s = presence(t), RR = F.w < 600 ? 70 : 90, damp = Math.exp(-3 * dt);
      g.save();
      if (hole) { g.beginPath(); g.rect(0, 0, F.w, F.h); g.rect(hole.left, hole.top, hole.width, hole.height); g.clip('evenodd'); }
      g.strokeStyle = INK; g.lineWidth = 1; g.lineCap = 'round';
      for (const f of F.list) {
        f.ph += f.fr * 6.283 * dt; f.rot += f.vr * dt;
        const x = f.x + Math.sin(f.ph) * f.amp;
        if (s > 0) {
          const dx = x - P.x, dy = f.y - P.y, d2 = dx * dx + dy * dy;
          if (d2 < RR * RR && d2 > 0.01) { const d = Math.sqrt(d2), k = 1 - d / RR, a = 1400 * k * k * s * dt; f.ex += (dx / d) * a; f.ey += (dy / d) * a; }
        }
        f.ex *= damp; f.ey *= damp;
        f.y += (f.vy + f.ey) * dt; f.x += (f.vx + f.ex) * dt;
        if (f.y - f.r > F.h + 20) Object.assign(f, make(true));
        else if (f.y < -F.h * 0.4) f.y = -F.h * 0.4;
        if (f.x < -20) f.x += F.w + 40; else if (f.x > F.w + 20) f.x -= F.w + 40;
        g.globalAlpha = f.a; flake(g, f, f.x + Math.sin(f.ph) * f.amp);
      }
      g.restore(); g.globalAlpha = 1;
    };
  }

  /* ---------- 4. кнопка «Убрать снег»: слева внизу, зеркально WhatsApp; второстепенная — белая с тонкой рамкой ---------- */
  const TXT = EN ? ['Hide snow', 'Show snow'] : ['Убрать снег', 'Вернуть снег'];
  let btn = null, btnReady = false, showAt = 0, chkT = 0;
  const applySnow = (on, T) => {
    snowOn = on;
    if (on) delete root.dataset.snow; else root.dataset.snow = 'off';
    if (F) { if (on) F.idle = false; else F.offAt = T; }
    if (btn) { const l = TXT[on ? 0 : 1]; btn.setAttribute('aria-pressed', String(!on)); btn.setAttribute('aria-label', l); btn.title = l; }
    wake();
  };
  window.addEventListener('ricca:snow', (e) => { const on = !(e.detail && e.detail.on === false); if (on !== snowOn) applySnow(on, T); });
  window.addEventListener('storage', (e) => {   // убрали снег в соседней вкладке — здесь тоже
    if (e.key !== KEY && e.key !== null) return;
    const on = readSnow(); if (on !== snowOn) { applySnow(on, T); window.dispatchEvent(new CustomEvent('ricca:snow', { detail: { on } })); }
  });
  const setSnow = (on) => {
    try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch (e) { /* приватный режим: выбор живёт до перезагрузки */ }
    applySnow(on, T);
    window.dispatchEvent(new CustomEvent('ricca:snow', { detail: { on } }));
  };
  if (!STILL) {
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ny-toggle';
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="ny-toggle__f">'
      + '<path d="M12 3.4V20.6M19.45 7.7 4.55 16.3M19.45 16.3 4.55 7.7"/>'
      + '<path d="M13.72 4.93 12 6.6 10.28 4.93M18.99 9.95 16.68 9.3 17.26 6.97M17.26 17.03 16.68 14.7 18.99 14.05M10.28 19.07 12 17.4 13.72 19.07M5.01 14.05 7.32 14.7 6.74 17.03M6.74 6.97 7.32 9.3 5.01 9.95"/>'
      + '</g><g class="ny-toggle__x"><path class="ny-toggle__gap" d="M4.6 4.6 19.4 19.4"/><path d="M4.6 4.6 19.4 19.4"/></g></svg>';
    btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true');
    applySnow(snowOn, 0);
    btn.addEventListener('click', () => setSnow(!snowOn));
    document.body.appendChild(btn);
  }
  /* кнопка не закрывает действий — правило как у WhatsApp (js/site.js, fabOverlaps): уступает место кнопкам (.btn, .mp-btn, button),
     полям и вопросам (summary, .qa__q); на остановленной странице — ещё мелким ссылкам (ниже 72 px) и строкам заголовков h1/h2.
     Угол большой плитки или карточки (категории первого экрана, карточки изделий) закрывать можно — как и квадрат WhatsApp справа.
     1 декабря (вечер), после проверки: кнопка пряталась на первом экране главной и мигала при прокрутке. Теперь смотрим 9 точек
     внутри самой кнопки (сетка 3 × 3, elementsFromPoint, только верхний слой): кнопка или поле — 2 очка, мелкая ссылка или строка
     заголовка — 1, середина — вдвое; от 2 очков место занято, то есть одна задетая точка с краю не в счёт. Пока страницу листают,
     видимая кнопка уступает только кнопкам и полям (ссылки и заголовки проезжают под ней за мгновение); остановились — уступает
     и им. Появившись, держится не меньше 1,2 с и уходит, только если место занято две проверки подряд. Точки считаем только
     после прокрутки или смены размера окна, не чаще раза в 0,2 с (и раз в 1,5 с — вдруг страница перестроилась); на неподвижной
     странице это 9 вызовов elementsFromPoint раз в 1,5 с вместо 25 раз в 0,12 с. Проверка — внутри общего цикла */
  const HARD = '.btn, .mp-btn, .vbtn, .icon-btn, button, input, select, textarea, summary, .qa__q, [role="button"], label';   // .mp-btn — кнопки страниц моделей и категорий
  const ACT = 'a[href], [tabindex]:not([tabindex="-1"]), ' + HARD;
  const inLine = (h, x, y) => {   // точка попала в строку текста заголовка, а не в пустое поле рядом
    const rg = document.createRange(); rg.selectNodeContents(h);
    const rs = rg.getClientRects();
    for (let i = 0; i < rs.length; i++) { const q = rs[i]; if (x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2) return true; }
    return false;
  };
  const weight = (x, y) => {   // 2 — кнопка или поле, 1 — мелкая ссылка или строка заголовка, 0 — можно закрыть
    const st = document.elementsFromPoint(x, y);
    for (let k = 0; k < st.length; k++) {
      const el = st[k];
      if (btn.contains(el)) continue;
      const a = el.closest(ACT);
      if (a && !a.closest('dialog') && !a.classList.contains('wa-fab') && !a.classList.contains('lead-fab')) {
        if (a.matches(HARD)) return 2;
        return a.getBoundingClientRect().height < 72 ? 1 : 0;   // большая плитка или карточка — её угол закрывать можно
      }
      const h = el.closest('h1, h2');
      return h && inLine(h, x, y) ? 1 : 0;
    }
    return 0;
  };
  const COV = { hard: false, soft: false };
  const covers = () => {
    const r = btn.getBoundingClientRect(), dy = btn.classList.contains('is-on') ? 0 : -8;   // спрятанная кнопка сдвинута на 8 px вниз
    let ss = 0;
    COV.hard = COV.soft = true;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const w = weight(r.left + 5 + ((r.width - 10) * i) / 2, r.top + dy + 5 + ((r.height - 10) * j) / 2);
      if (w === 2) return;   // кнопка или поле — дальше не смотрим
      ss += i === 1 && j === 1 ? 2 * w : w;
    }
    COV.hard = false; COV.soft = ss >= 2;
  };
  /* фокус с клавиатуры держит кнопку на месте; после нажатия пальцем или мышью фокус не в счёт (Chrome на Android оставляет его на кнопке) */
  const kbdFocus = () => { try { return btn.matches(':focus-visible'); } catch (e) { return document.activeElement === btn; } };
  let covKey = '', covAt = -9, movedAt = -9, covN = 0, shownAt = 0;
  const btnShow = (T) => { btn.classList.add('is-on'); btn.tabIndex = 0; btn.removeAttribute('aria-hidden'); shownAt = T; showAt = 0; covN = 0; };
  const btnHide = () => {
    if (document.activeElement === btn) btn.blur();   // спрятанная кнопка не держит фокус
    btn.classList.remove('is-on'); btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true'); showAt = 0; covN = 0;
  };
  const btnCheck = (T) => {
    if (!btn || !btnReady) return;
    const on = btn.classList.contains('is-on');
    if (root.classList.contains('is-locked')) { if (on) btnHide(); showAt = 0; return; }   // открыто окно или меню — сразу уходит
    const key = Math.round(window.scrollY) + ',' + window.innerWidth + ',' + window.innerHeight;
    if (key !== covKey) { covKey = key; movedAt = T; }
    if ((movedAt > covAt && T - covAt >= 0.2) || T - covAt > 1.5) { covAt = T; covers(); }   // листают — не чаще 5 раз в секунду
    if (kbdFocus()) { if (!on) btnShow(T); return; }
    if (on) {
      const busy = COV.hard || (COV.soft && T - movedAt > 0.35);   // листают — уступаем только кнопкам и полям
      covN = busy ? covN + 1 : 0;
      if (covN >= 2 && T - shownAt >= 1.2) btnHide();
    } else if (COV.soft) showAt = 0;                                // вернуться — только на свободное место
    else { if (!showAt) showAt = T + 0.45; if (T >= showAt) btnShow(T); }
  };

  /* ---------- один цикл на всё ---------- */
  const sizeAll = () => { if (G) G.size(); if (B) B.size(); if (F) F.size(); };
  let raf = 0, t0 = 0, hotUntil = 0;
  const D = DEBUG ? (window.__ny = { G, B, F, P, rec: false, frames: [], T: () => T, snow: () => snowOn, set: setSnow }) : null;
  const input = () => {
    if (!P.q.length) return;
    for (const sg of P.q) { if (G) G.input(sg, T); if (B) B.input(sg); }
    P.q.length = 0; hotUntil = T + 0.6;
  };
  const frame = (nowMs) => {
    raf = requestAnimationFrame(frame);
    const snowLive = F && !F.idle;
    /* снег убран, касаний нет и всё успокоилось — рисуем 30 раз в секунду: мерцанию и тихому покачиванию этого хватает */
    if (t0 && !snowLive && T > hotUntil && !P.q.length && (!G || G.calm()) && (!B || B.calm()) && nowMs - t0 < 1000 / 31) return;
    const dt = t0 ? Math.min(1 / 30, (nowMs - t0) / 1000) : 0; t0 = nowMs;
    /* где сейчас холсты — один раз за кадр: и для касаний, и чтобы не рисовать то, что за экраном */
    if (G) { G.rect = G.cv.getBoundingClientRect(); G.vis = G.rect.bottom > 0 && G.rect.top < window.innerHeight; }
    if (B) { B.rect = B.cv.getBoundingClientRect(); B.vis = B.rect.bottom > 0 && B.rect.top < window.innerHeight; }
    input();
    if (dt > 0) {
      const n = Math.max(1, Math.ceil(dt * 120 - 1e-6)), h = dt / n;
      for (let k = 0; k < n; k++) { const ts = T + h * (k + 1); if (G) G.step(h, ts); if (B) B.step(h, ts); }
    }
    T += dt;
    if (G) { G.tick(T, dt); if (G.vis) G.draw(T); }
    if (B && B.vis) B.draw();
    if (F && !F.idle) {
      F.draw(dt, nowMs);
      if (!snowOn && F.offAt >= 0 && T - F.offAt > 0.6) { F.idle = true; F.g.clearRect(0, 0, F.w, F.h); }   // снег погас (css, 500 мс) — больше не считаем
    }
    if (btn && T >= chkT) { chkT = T + 0.12; btnCheck(T); }
    if (D && D.rec && D.frames.length < 4000) D.frames.push({ T, ms: nowMs, balls: B ? B.balls.map((b) => [b.cx, b.cy, b.th, b.om]) : [], spans: G ? G.spans.map((s) => [s.ox, s.oy]) : [], bulbs: G ? G.bulbs.map((b) => [b.x, b.y, b.a, b.I]) : [] });
  };
  const run = () => {
    if (STILL) { if (G) G.draw(0); if (B) B.draw(); return; }
    if (!raf && !document.hidden) { t0 = 0; raf = requestAnimationFrame(frame); }
  };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  wake = () => { hotUntil = Math.max(hotUntil, T + 0.6); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { sizeAll(); if (STILL) run(); }, 150); });
  const start = () => {
    /* первый заход на главную — занавес входа (html.intro) до ~1,6 с: лампочки засвечиваются, когда он ушёл, а не под ним */
    if (G && !STILL && root.classList.contains('intro')) {
      G.on0 = G.nextWave = Infinity;
      const lightUp = () => { if (G.on0 !== Infinity) return; G.on0 = T + 0.15; G.nextWave = T + 2.5; mo.disconnect(); };
      const mo = new MutationObserver(() => { if (!root.classList.contains('intro')) lightUp(); });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      setTimeout(lightUp, 3200);   // запас, если класс почему-то не сняли
    }
    sizeAll(); run(); root.classList.add('ny-on');
    /* кнопка снега появляется вместе со снегом первого экрана (главная — после рисования категорий), на остальных — чуть позже загрузки */
    if (btn) setTimeout(() => { btnReady = true; }, intro ? (root.classList.contains('intro') ? 2600 : 1800) : 600);
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
})();
