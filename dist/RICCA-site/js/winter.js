/* RICCA · Новый год по всему сайту (1 декабря, владелец: «снег повсюду, надо быть гирлянды, шарики для ёлок где-то добавляй»).
   Работает с 1 декабря по 14 января по времени Алматы (как js/season.js); заранее — ?ny=1, выключить показ — ?ny=0.
   1) Гирлянда — под шапкой каждой страницы: тонкий витой тёмно-зелёный провод провисает дугами, на нём стеклянные
      лампочки «C9» — бордо и изумруд через одну (?nylamps=red — только красные); медленно «дышат» по очереди (см. раздел 1).
   2) Ёлочные шары — на первом экране главной, по краям (на телефоне — до восьми каскадом, на компьютере — до шести, сколько
      поместится рядом с заголовком, не задевая его): висят на нитках и чуть качаются. Цветное стекло в гамме гирлянды — бордо,
      изумруд, серебро; тонкий узор (пояс с точками, снежинка, горошек, полосы), колпачок — серебристая сталь (см. раздел 2).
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
      мелким ссылкам, заголовкам и подписям категорий; угол большой плитки или карточки закрывать можно; появившись, держится
      не меньше 1,2 с.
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
  /* Санта (js/santa.js) — подключаем отсюда, чтобы не править 130 страниц; тот же ?v=, что у этого файла.
     Только после события load (8 декабря): иначе его 33 КБ качаются вместе с главным фото страницы. Сам Санта и так стартует после load. */
  if (!STILL && document.currentScript && document.currentScript.src) {
    try {
      const me = new URL(document.currentScript.src), u = new URL('santa.js', me); u.search = me.search;
      const add = () => { const s = document.createElement('script'); s.src = u.href; s.defer = true; document.head.appendChild(s); };
      if (document.readyState === 'complete') add(); else window.addEventListener('load', add, { once: true });
    } catch (e) { /* без Санты */ }
  }
  const EN =root.lang === 'en' || /^\/en(\/|\.html|$)/.test(location.pathname);
  const DEBUG = /[?&]nydebug=1\b/.test(location.search);
  const INK = '#0A0A0A';
  const TAU = Math.PI * 2;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };
  const fit = (cv, w, h, d = DPR()) => { cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g; };
  /* маленький холст «про запас»: ореол лампочки, стекло шара — рисуем один раз, в кадре только переносим (drawImage) */
  const sprite = (w, h, paint, d = DPR()) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); paint(g); return c; };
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
     в маленькие холсты: «стекло не горит», «стекло горит», «жар сердцевины» и ореол — в кадре только drawImage. */
  /* 2 декабря, владелец (скриншот с iPhone): «Качество гирлянд… на максимум сделай… Гирлянду тоже прям красиво сделай».
     Было: холст в 2x (на iPhone 3x картинка растягивалась и мылилась), стекло 7 × 11 px, тусклое, ореол — круглое розовое пятно.
     Стало: гирлянда рисуется в полную чёткость экрана (до 3x — только этот холст и его заготовки; снег и шары — как были, 2x:
     общий 3x на iPhone при процессоре ×6 ронял кадры с 20,5 до 14,8 в секунду). Стекло «C9» крупнее: 10,6 × 17,2 px через ~32 px
     на телефоне, 13,5 × 22 px через ~50 px на компьютере; бордо и изумруд через одну.
     Лампочка «горит» — свет изнутри: у нити накала маленькое светлое пятно, дальше насыщенный рубин или изумруд, к краю тело
     темнеет в свой же цвет (не в чёрный); тонкие грани-рёбра по форме, острый блик-серп слева и мягкий рефлекс справа.
     Цоколь — светлое серебро в одну семью с колпачками шаров: резьба, блик, воротничок, хомутик на проводе. Ореол — по форме
     стекла: тонкая цветная кайма у стекла и широкое мягкое сияние ниже, к проводу гаснет (провод остаётся чисто зелёным).
     В точках подвеса — маленькие серебряные колечки. «Дыхание», волна и вспышка от касания меняют яркость ядра и силу ореола.
     Всё нарисовано заранее, на каждый цвет и размер (заготовки хранятся, при смене ширины не пересобираются): стекло без света
     (только пока лампочка загорается), горящее стекло с ядром — 16 ступеней яркости, жар (волна и вспышка), ореол — 19 повёрнутых
     копий. В кадре обычно две картинки на лампочку: ореол без поворота точно в пиксели экрана и стекло с поворотом. Градиентов в кадре нет.
     rim — край, deep/body/bright — тело от края к середине, core — свет ядра, white — его центр у нити, off — стекло без света,
     halo — цвет ореола у стекла, aura — цвет мягкого сияния вокруг */
  const LAMP_SETS = {
    duo: [
      { rim: '#19020A', deep: '#4A0516', body: '#8A0B29', bright: '#BE1C3B', core: '#E8455C', white: '#FFE9EC', off: ['#640D20', '#3E0716', '#1C030A'], halo: [194, 18, 50], aura: [138, 10, 38] },   // бордо (гранат)
      { rim: '#021B13', deep: '#044633', body: '#097A51', bright: '#19B373', core: '#4FD79C', white: '#E9FFF4', off: ['#0E5A41', '#083A2A', '#032017'], halo: [12, 172, 108], aura: [6, 112, 72] },   // изумруд
    ],
    red: [
      { rim: '#260308', deep: '#760A1D', body: '#C0142F', bright: '#EC3049', core: '#F45A6C', white: '#FFEDEF', off: ['#7A1022', '#4E0814', '#28040B'], halo: [226, 28, 54], aura: [170, 14, 40] },   // рубин
      { rim: '#200207', deep: '#5E0816', body: '#9A1028', bright: '#CB223D', core: '#EC4C61', white: '#FFEBEE', off: ['#62101E', '#3E0711', '#210309'], halo: [196, 20, 48], aura: [140, 12, 36] },   // гранат
      { rim: '#1A0208', deep: '#4A0615', body: '#7E0E27', bright: '#AE1B3E', core: '#E4475F', white: '#FFEAEE', off: ['#560C1C', '#360613', '#1C030A'], halo: [168, 18, 50], aura: [120, 10, 36] },   // бордо
    ],
  };
  const LAMPS = LAMP_SETS[/[?&]nylamps=red\b/.test(location.search) ? 'red' : 'duo'];
  const BREATH = 6;   // «дыхание»: два канала (бордо и изумруд, в красной теме — чётные и нечётные) разгораются по очереди, период 6 с
  const WIRE = ['#0D2117', '#2E5A41', '#9CC9AE'];   // провод: тёмная жила по оси, светлее — вторая обвивает её, тонкий блик
  const GDPR = () => Math.min(window.devicePixelRatio || 1, 3);   // гирлянда — в полную чёткость экрана (iPhone — 3x)
  /* ступеней яркости ядра (см. lampKit): при 16 скачок между соседними — не больше ~5 единиц яркости из 255, глазом не виден
     (при 11 — до 8). Память почти вся у ореолов, ступени ядра — ~0,25 МБ на телефоне */
  const LV = 16;
  const KITS = new Map();   // готовые заготовки по размеру и плотности: при смене ширины окна не рисуем заново
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgbaH = (h, a) => `rgba(${hexRgb(h).join(',')},${a})`;
  const rgbaA = (c, a) => `rgba(${c.join(',')},${a})`;
  /* серебро — та же сталь, что у колпачков шаров (раздел 2) */
  const SILVER = [[0, '#4A515C'], [0.18, '#AEB6C1'], [0.34, '#F5F7FA'], [0.48, '#C6CDD6'], [0.76, '#78818D'], [1, '#3A4049']];
  /* заготовки одной лампочки. Начало координат — точка на проводе, ось лампочки — вниз.
     cw × ch — цоколь, W × H — стекло, d — плотность пикселей */
  const lampKit = (L, cw, ch, W, H, d) => {
    const y0 = ch - 0.7, h = W / 2, n = W * 0.33;   // стекло заходит под воротничок цоколя
    /* правый край стекла сверху вниз — по нему идут грани-рёбра */
    const bz = (a, b, c, e, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; };
    const edge = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; edge.push([bz(n, h * 0.92, h, h, t), bz(y0, y0 + 0.03 * H, y0 + 0.15 * H, y0 + 0.32 * H, t)]); }
    for (let i = 1; i <= 14; i++) { const t = i / 14; edge.push([bz(h, h, h * 0.42, h * 0.16, t), bz(y0 + 0.32 * H, y0 + 0.55 * H, y0 + 0.82 * H, y0 + 0.96 * H, t)]); }
    /* форма «C9»: узкое горлышко под цоколем, плечики, конус к скруглённому кончику */
    const path = (g) => {
      g.beginPath(); g.moveTo(-n, y0);
      g.bezierCurveTo(-h * 0.92, y0 + 0.03 * H, -h, y0 + 0.15 * H, -h, y0 + 0.32 * H);
      g.bezierCurveTo(-h, y0 + 0.55 * H, -h * 0.42, y0 + 0.82 * H, -h * 0.16, y0 + 0.96 * H);
      g.quadraticCurveTo(0, y0 + 1.03 * H, h * 0.16, y0 + 0.96 * H);
      g.bezierCurveTo(h * 0.42, y0 + 0.82 * H, h, y0 + 0.55 * H, h, y0 + 0.32 * H);
      g.bezierCurveTo(h, y0 + 0.15 * H, h * 0.92, y0 + 0.03 * H, n, y0);
      g.closePath();
    };
    /* эллиптический радиальный градиент: центр x, y, полуоси rx, ry */
    const ell = (g, x, y, rx, ry, stops) => {
      g.save(); g.translate(x, y); g.scale(1, ry / rx);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      stops.forEach(([o, c]) => rg.addColorStop(o, c));
      g.fillStyle = rg; g.fillRect(-rx * 3, -rx * 3, rx * 6, rx * 6); g.restore();
    };
    const rrect = (g, x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const metal = (g, w, stops) => { const lg = g.createLinearGradient(-w / 2, 0, w / 2, 0); stops.forEach(([o, c]) => lg.addColorStop(o, c)); return lg; };
    /* цоколь: хомутик на проводе, гильза светлого серебра с резьбой и бликом, воротничок. lit — стекло горит:
       нижняя кромка воротничка ловит цветной свет */
    const cap = (g, lit) => {
      const cwT = cw + 1.1, cwC = cw + 0.7;
      g.fillStyle = metal(g, cwT, [[0, '#262B32'], [0.22, '#5E6671'], [0.38, '#BCC3CC'], [0.52, '#6A727D'], [1, '#23272D']]);
      rrect(g, -cwT / 2, -1.55, cwT, 2.9, 1.0); g.fill();
      g.fillStyle = metal(g, cw, SILVER);
      g.fillRect(-cw / 2, 1.1, cw, ch - 2.3);
      for (let y = 2.1; y < ch - 1.6; y += 1.15) {   // резьба: тонкая канавка и светлый край под ней
        g.fillStyle = 'rgba(24,28,34,.35)'; g.fillRect(-cw / 2, y, cw, 0.36);
        g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-cw / 2, y + 0.36, cw, 0.28);
      }
      g.fillStyle = metal(g, cwC, [[0, '#3A4049'], [0.2, '#8E97A2'], [0.35, '#F2F4F7'], [0.46, '#C3CAD3'], [0.74, '#66707B'], [1, '#353B43']]);
      rrect(g, -cwC / 2, ch - 1.55, cwC, 1.55, 0.45); g.fill();
      g.fillStyle = 'rgba(20,24,30,.45)'; g.fillRect(-cwC / 2 + 0.3, ch - 1.55, cwC - 0.6, 0.28);
      if (lit) { g.fillStyle = rgbaH(L.bright, 0.7); g.fillRect(-cwC / 2 + 0.5, ch - 0.35, cwC - 1, 0.35); }
    };
    /* грани-рёбра: тонкая светлая линия и тёмная рядом, по форме стекла */
    const ribs = (g, light, dark) => {
      g.lineWidth = 0.34; g.lineJoin = 'round';
      for (const s of [-0.7, -0.28, 0.28, 0.7]) {
        g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(s * x, y) : g.moveTo(s * x, y))); g.strokeStyle = light; g.stroke();
        const o = s > 0 ? 0.36 : -0.36;
        g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(s * x + o, y) : g.moveTo(s * x + o, y))); g.strokeStyle = dark; g.stroke();
      }
    };
    /* блики: острый серп по левому плечу — одинаков во всех слоях, поэтому не «мигает» */
    const spec = (g) => {
      g.save(); g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.94;
      g.beginPath(); g.moveTo(-0.29 * W, y0 + 0.12 * H);
      g.quadraticCurveTo(-0.48 * W, y0 + 0.34 * H, -0.27 * W, y0 + 0.62 * H);
      g.quadraticCurveTo(-0.33 * W, y0 + 0.36 * H, -0.29 * W, y0 + 0.12 * H); g.fill();
      g.restore();
    };
    /* стекло: заливка, край, рёбра, мягкое отражение слева и рефлекс справа внизу, тонкий контур, блики, цоколь.
       Горящее стекло к краю темнеет в свой цвет (body → deep), не в чёрный: лампочка светится, а не обведена */
    const glass = (g, stops, lit) => {
      g.save(); path(g); g.clip();
      ell(g, -0.04 * W, y0 + 0.4 * H, 0.6 * W, 0.6 * W * 1.5, stops);
      path(g); g.strokeStyle = lit ? rgbaH(L.body, 0.3) : rgbaH(L.rim, 0.4); g.lineWidth = W * 0.26; g.stroke();
      path(g); g.strokeStyle = lit ? rgbaH(L.deep, 0.4) : rgbaH(L.rim, 0.6); g.lineWidth = W * 0.09; g.stroke();
      ribs(g, lit ? rgbaH(L.core, 0.16) : 'rgba(255,255,255,.08)', rgbaH(L.rim, lit ? 0.12 : 0.22));
      ell(g, -0.25 * W, y0 + 0.36 * H, 0.16 * W, 0.3 * H, [[0, `rgba(255,255,255,${lit ? 0.3 : 0.22})`], [1, 'rgba(255,255,255,0)']]);
      ell(g, 0.27 * W, y0 + 0.6 * H, 0.1 * W, 0.22 * H, [[0, lit ? rgbaH(L.core, 0.45) : 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
      g.restore();
      path(g); g.strokeStyle = lit ? rgbaH(L.deep, 0.5) : rgbaH(L.rim, 0.55); g.lineWidth = 0.4; g.stroke();
      spec(g); cap(g, lit);
    };
    /* нить накала: две ножки и спираль у горлышка — видна, когда ядро горит */
    const filament = (g) => {
      g.save(); g.strokeStyle = '#FFFFFF'; g.lineCap = 'round';
      const xa = -0.09 * W, xb = 0.09 * W, ya = y0 - 0.2, yb = y0 + 0.3 * H;
      g.globalAlpha = 0.4; g.lineWidth = 0.24; g.beginPath(); g.moveTo(xa, ya); g.lineTo(xa, yb); g.moveTo(xb, ya); g.lineTo(xb, yb); g.stroke();
      g.globalAlpha = 0.7; g.lineWidth = 0.34; g.beginPath(); g.moveTo(xa, yb);
      const m = 6; for (let k = 0; k < m; k++) { const x1 = xa + ((xb - xa) * (k + 1)) / m; g.quadraticCurveTo(x1 - (xb - xa) / m / 2, yb + (k & 1 ? 0.4 : -0.4), x1, yb); }
      g.stroke(); g.restore();
    };
    /* ядро: свет изнутри — светлое только у самой нити (до ~0,13 радиуса), дальше насыщенный цвет ядра и яркое тело */
    const core = (g, r, wA) => {
      g.save(); path(g); g.clip();
      ell(g, -0.02 * W, y0 + 0.36 * H, r * W, r * W * 2, [[0, rgbaH(L.white, wA)], [0.14, rgbaH(L.white, wA * 0.75)], [0.32, rgbaH(L.core, 1)], [0.6, rgbaH(L.core, 0.55)], [0.85, rgbaH(L.bright, 0.25)], [1, rgbaH(L.bright, 0)]]);
      filament(g);
      g.restore(); spec(g);
    };
    /* ореол — по форме стекла: размытая тень формы (shadowBlur — есть во всех браузерах, и в Safari); сама форма закрашена
       тем же цветом и в кадре лежит под стеклом. Ниже — широкое мягкое сияние; вверху, у цоколя и провода, ореол стёрт
       (красный свет на тёмно-зелёном проводе давал бурый отсвет). Рисуем один раз прямо, затем — повёрнутые копии через
       0,08 рад (±0,72): в кадре ореол ставится без поворота и точно в пиксели экрана — так в разы дешевле, а расхождение
       с наклоном стекла (до 0,04 рад) в размытом свете не видно */
    const PAD = 8, hw = W + PAD * 2, hh = ch + H + PAD * 2, hox = hw / 2, hoy = PAD - 1;
    const halo = sprite(hw, hh, (g) => {
      g.translate(hox, hoy);
      const glow = (blur, color) => {
        g.save(); g.shadowColor = color; g.shadowBlur = blur * d; path(g); g.fillStyle = color; g.fill(); g.restore();
      };
      const k = W / 10.6, rx = Math.min(hw / 2 - 0.5, 11 * k);
      ell(g, 0, y0 + 0.58 * H, rx, 13 * k, [[0, rgbaA(L.aura, 0.42)], [0.4, rgbaA(L.aura, 0.2)], [0.75, rgbaA(L.aura, 0.05)], [1, rgbaA(L.aura, 0)]]);
      glow(5, rgbaA(L.halo, 0.9)); glow(5, rgbaA(L.halo, 0.6)); glow(1.2, rgbaA(L.halo, 0.8));
      /* у провода свет гаснет: стираем верх ореола мягким переходом от провода до плечиков стекла */
      g.globalCompositeOperation = 'destination-out';
      const lg = g.createLinearGradient(0, 1.2, 0, y0 + 0.12 * H);
      lg.addColorStop(0, 'rgba(0,0,0,1)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.fillRect(-hox, -hoy, hw, y0 + 0.12 * H + hoy);
      g.globalCompositeOperation = 'source-over';
    }, d);
    const HA = 0.08, HN = 9, halos = [];
    const outline = edge.concat(edge.map(([x, y]) => [-x, y]), [[0, 0], [-hw / 2 + PAD, 0], [hw / 2 - PAD, 0]]);
    for (let q = -HN; q <= HN; q++) {
      const a = q * HA, co = Math.cos(a), si = Math.sin(a);
      let x0 = 1e9, y0b = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [x, y] of outline) { const rx = x * co - y * si, ry = x * si + y * co; x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0b = Math.min(y0b, ry); y1 = Math.max(y1, ry); }
      const X0 = Math.floor((x0 - PAD) * d), Y0 = Math.floor((y0b - PAD) * d), X1 = Math.ceil((x1 + PAD) * d), Y1 = Math.ceil((y1 + PAD) * d);
      const c = document.createElement('canvas'); c.width = X1 - X0; c.height = Y1 - Y0;
      const g = c.getContext('2d'); g.translate(-X0, -Y0); g.rotate(a); g.drawImage(halo, -hox * d, -hoy * d);
      halos.push({ c, x: X0, y: Y0 });
    }
    const sw = W + 4, sh = ch + H + 4, ox = sw / 2, oy = 2;
    const one = (paint) => sprite(sw, sh, (g) => { g.translate(ox, oy); paint(g); }, d);
    /* ядро и жар — только в пределах стекла (вдвое меньше пикселей в кадре) */
    const cwB = W + 1.2, chB = H + 1.6, cox = cwB / 2, coy = -(y0 - 0.8);
    const oneC = (paint) => sprite(cwB, chB, (g) => { g.translate(cox, coy); paint(g); }, d);
    const on = one((g) => glass(g, [[0, L.core], [0.28, L.bright], [0.6, L.body], [0.9, L.body], [1, L.deep]], true));
    const cr = oneC((g) => core(g, 0.46, 1));
    /* горящее стекло сразу с ядром — 16 ступеней яркости ядра от 0,5 до 1: в кадре одна повёрнутая картинка на лампочку вместо двух */
    const lv = [];
    for (let q = 0; q < LV; q++) lv.push(one((g) => { g.drawImage(on, -ox, -oy, sw, sh); g.globalAlpha = 0.5 + (0.5 * q) / (LV - 1); g.drawImage(cr, -cox, -coy, cwB, chB); }));
    return {
      off: one((g) => glass(g, [[0, L.off[0]], [0.6, L.off[1]], [1, L.off[2]]], false)),
      lv, hot: oneC((g) => core(g, 0.66, 1)),
      halos, ha: HA, hn: HN, sw, sh, ox, oy, cwB, chB, cox, coy, mid: y0 + H * 0.45,
    };
  };
  /* колечко подвеса: серебряная проволока ~3 px и лёгкая тень под ним; провод продет в него. Центр заготовки — точка подвеса */
  const hookKit = (d) => {
    const S = 8, c = S / 2;
    const img = sprite(S, S, (g) => {
      g.translate(c, c);
      g.save(); g.shadowColor = 'rgba(10,14,20,.35)'; g.shadowBlur = 1.2 * d; g.shadowOffsetY = 0.5 * d;
      g.strokeStyle = '#8D96A1'; g.lineWidth = 0.8; g.beginPath(); g.arc(0, 0.5, 1.35, 0, TAU); g.stroke(); g.restore();
      const lg = g.createLinearGradient(-1.8, 0, 1.8, 0);
      SILVER.forEach(([o, col]) => lg.addColorStop(o, col));
      g.strokeStyle = lg; g.lineWidth = 0.8; g.beginPath(); g.arc(0, 0.5, 1.35, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.4; g.beginPath(); g.arc(0, 0.5, 1.35, Math.PI * 1.05, Math.PI * 1.5); g.stroke();
    }, d);
    return { img, S, c };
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
      /* холст и заготовки — в полную чёткость экрана (до 3x); снег и шары по-прежнему в 2x (см. LAMP_SETS) */
      /* ширина — не больше ширины страницы (clientWidth): сразу после поворота телефона шапка и innerWidth ещё старые (822 вместо 390),
         и гирлянда оставалась сжатой — лампочки узкие и гуще (проверка 1 декабря, ночь) */
      const w = Math.min(hdr.getBoundingClientRect().width || window.innerWidth, document.documentElement.clientWidth || Infinity), d = GDPR();
      G.g = fit(cv, w, G.h, d);
      if (w === G.w && d === G.d && G.spans.length) return;   // ширина та же (на телефоне прячется панель адреса) — провод не сбрасываем
      G.w = w; G.d = d;
      /* пролёты ~130 px на телефоне и ~168 px на компьютере; лампочки — по всей длине через равный шаг (~32 и ~50 px),
         и у колечек тоже: группы по пролётам не видны. Провис 10 и 15 px — с ореолом и раскачкой лампочки не выходят за холст 64 px */
      const phone = w < 600, S = phone ? 130 : 168, n = Math.max(2, Math.round(w / S)), step = w / n, sag = phone ? 10 : 15;
      const per = Math.max(2, Math.round(step / (phone ? 32 : 50)));
      G.AX = phone ? 10 : 14; G.AY = phone ? 6 : 8;           // наибольший размах точки провиса вбок и вверх-вниз, px
      G.hp = phone ? 3.6 : 4;                                  // шаг перекрута провода, px
      G.ww = phone ? 1.5 : 1.7;                                // толщина провода, px
      /* стекло 10,6 × 17,2 px и цоколь 5,2 × 5,8 px на телефоне, 13,5 × 22 и 6,4 × 7,2 px на компьютере.
         Заготовки — из запаса по размеру и плотности: растягивание окна их не пересобирает */
      const key = `${phone}|${d}`;
      if (!KITS.has(key)) KITS.set(key, { kit: LAMPS.map((l) => (phone ? lampKit(l, 5.2, 5.8, 10.6, 17.2, d) : lampKit(l, 6.4, 7.2, 13.5, 22, d))), hook: hookKit(d) });
      G.kit = KITS.get(key).kit; G.hook = KITS.get(key).hook;
      G.mid = G.kit[0].mid;
      G.spans = []; G.bulbs = []; G.q = [];
      for (let i = 0; i < n; i++) {
        G.spans.push({ x0: i * step, x1: (i + 1) * step, sag, ox: 0, oy: 0, vx: 0, vy: 0, ax: 0, ay: 0, pvx: 0, pvy: 0, ph: rnd(0, TAU), m: Math.max(2, Math.round(step / G.hp)) });
        for (let k = 1; k <= per; k++) { const j = i * per + k - 1; G.bulbs.push({ i, t: (k - 0.5) / per, c: j % LAMPS.length, ch: j % 2, b: 0, bv: 0, fl: 0, x: 0, y: 0, a: 0 }); }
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
        for (const b of G.bulbs) { const d = Math.hypot(qx - b.x, qy - b.y - G.mid); if (d < 36) b.fl = Math.max(b.fl, smooth(1 - d / 36)); }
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
    /* яркость → прозрачность слоёв. Стекло включается целиком (на спаде «дыхания» — тоже), дышит ядро: от 0,5 до 1;
       ореол — от ~0,55 до 0,9; волна и вспышка (яркость выше 1) — жар ядра и второй слой ореола */
    const coreA = (I) => (I < 0.55 ? (0.5 * I) / 0.55 : Math.min(1, 0.5 + (0.5 * (I - 0.55)) / 0.45));
    const haloA = (I) => clamp(0.14 + 0.76 * I, 0, 1);
    G.draw = (T) => {
      const g = G.g; if (!g) return;
      const d = G.d;
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1;
      g.clearRect(0, 0, G.w, G.h);
      for (const b of G.bulbs) {
        const s = G.spans[b.i], [x, y] = G.at(s, b.t);
        const dx = (s.x1 - s.x0) + 4 * (1 - 2 * b.t) * s.ox, dy = 4 * (1 - 2 * b.t) * (s.sag + s.oy);
        b.x = x; b.y = y; b.a = Math.atan2(dy, dx) * 0.35 + b.b; b.I = lit(b, T);
      }
      /* провод — витой, двужильный: тёмная жила по оси, вторая (светлее) обвивает её дужками на шаг перекрута,
         то сверху, то снизу; по каждой дужке — тонкий блик сверху */
      const wire = (lw, col, A, dy) => {
        g.lineWidth = lw; g.strokeStyle = col; g.beginPath();
        for (const s of G.spans) {
          const L = s.x1 - s.x0, Y = s.sag + s.oy, m = s.m;
          g.moveTo(s.x0, 1 + dy);
          for (let k = 0; k < m; k++) {
            const tm = (k + 0.5) / m, tb = (k + 1) / m, km = 4 * tm * (1 - tm), kb = 4 * tb * (1 - tb);
            const tx = L + 4 * (1 - 2 * tm) * s.ox, ty = 4 * (1 - 2 * tm) * Y, il = 1 / Math.sqrt(tx * tx + ty * ty), o = k & 1 ? A : -A;
            g.quadraticCurveTo(s.x0 + tm * L + km * s.ox - ty * il * o, 1 + dy + km * Y + tx * il * o, s.x0 + tb * L + kb * s.ox, 1 + dy + kb * Y);
          }
        }
        g.stroke();
      };
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = G.ww; g.strokeStyle = WIRE[0]; g.beginPath();
      for (const s of G.spans) { g.moveTo(s.x0, 1); g.quadraticCurveTo((s.x0 + s.x1) / 2 + 2 * s.ox, 1 + 2 * (s.sag + s.oy), s.x1, 1); }
      g.stroke();
      /* жила и блик — в один пиксель экрана: так же видно витьё, а рисуется в разы быстрее толстой линии */
      wire(1 / d, WIRE[1], G.ww * 0.62, 0);
      g.globalAlpha = 0.7; wire(1 / d, WIRE[2], G.ww * 0.5, -G.ww * 0.25); g.globalAlpha = 1;
      /* колечки подвеса — на стыках пролётов (у краёв экрана провод уходит дальше, там колечек нет) */
      const hk = G.hook;
      for (let i = 1; i < G.spans.length; i++) g.drawImage(hk.img, G.spans[i].x0 - hk.c, 1 - hk.c, hk.S, hk.S);
      /* ореолы — поверх провода (свет ложится на провод рядом), под лампочками; поворачиваются вместе с лампочкой */
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const b of G.bulbs) {
        const I = b.I; if (I <= 0.01) continue;
        const k = G.kit[b.c], h = k.halos[clamp(Math.round(b.a / k.ha), -k.hn, k.hn) + k.hn], x = Math.round(d * b.x) + h.x, y = Math.round(d * b.y) + h.y;
        g.globalAlpha = haloA(I); g.drawImage(h.c, x, y);
        if (I > 1.02) { g.globalAlpha = 0.7 * Math.min(1, (I - 1) / 0.7); g.drawImage(h.c, x, y); }
      }
      /* лампочки: стекло без света (пока не загорелось), горящее стекло с ядром нужной яркости, жар при волне и вспышке */
      for (const b of G.bulbs) {
        const k = G.kit[b.c], co = Math.cos(b.a), si = Math.sin(b.a), I = b.I, on = I >= 0.55 ? 1 : I / 0.55;
        g.setTransform(d * co, d * si, -d * si, d * co, d * b.x, d * b.y);
        if (on < 0.999) { g.globalAlpha = 1; g.drawImage(k.off, -k.ox, -k.oy, k.sw, k.sh); }
        if (on > 0.001) { g.globalAlpha = on; g.drawImage(k.lv[clamp(Math.round((coreA(I) - 0.5) * 2 * (LV - 1)), 0, LV - 1)], -k.ox, -k.oy, k.sw, k.sh); }
        if (I > 1.02) { g.globalAlpha = Math.min(1, (I - 1) / 0.7); g.drawImage(k.hot, -k.cox, -k.coy, k.cwB, k.chB); }
      }
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1;
    };
  }

  /* ---------- 2. ёлочные шары на первом экране главной ---------- */
  /* 1 декабря (ночь), владелец: «Дай им цвет, внимание должно падать на них — на оформление сайта».
     Шары — цветное стекло в гамме лампочек гирлянды: глубокое бордо, изумруд и серебристо-белое (зеркальное) стекло.
     На цветных — тонкий белый узор (пояс с точками, снежинка, горошек), на серебряных — бордовый или изумрудный.
     Объём: тёмный край, насыщенное тело, мягкое «окно» света сверху слева и тонкий острый блик, рефлекс снизу,
     еле заметное свечение в цвет стекла вокруг. Колпачок — серебристая сталь с бликом и зубчиками, петелька из проволоки.
     Каждый шар — четыре заготовки в маленьких холстах (стекло со свечением, узор, свет, колпачок): в кадре только drawImage
     и поворот, ни одного градиента. Узор и колпачок поворачиваются вместе с шаром, свет и блик — всегда сверху слева.
     Места шаров не заданы числами намертво: при каждой смене размера ищем, где им свободно — по строкам заголовка
     и поздравления (а не по рамке блока) и выше рисунков категорий; шар, которому места нет, не рисуем.
     Место выбираем так, чтобы и от касания шар мог качнуться в обе стороны, не задев строки и не уйдя за край экрана;
     предел размаха каждого шара считаем по тем же строкам (reach). Шары — парами слева и справа.
     1 декабря (ночь), владелец: «Шариков мало в телефоне». Телефон — до восьми шаров каскадом, рамкой вокруг заголовка:
     у краёв экрана шары крупнее и ниже (по одному на длинной нитке — сбоку от последней строки), к середине — мельче и выше,
     четыре мелких висят в полосе 32 px над поздравлением (home.css). Вес слева и справа уравновешен по диагонали: слева
     вверху крупное бордо, справа внизу крупный изумруд. Где крупному изумруду у второй строки заголовка места нет (320–360,
     en.html), справа наоборот: крупный изумруд вверху на короткой нитке, на длинной — бордо поменьше. Мелкие шары —
     не меньше 18 px. Соседние шары при качании не проходят друг сквозь друга. */
  const intro = document.querySelector('#catalog .intro');
  const BC_ = 0.9;                                      // затухание шара: размах убывает как e^(−0,45 t) — до тихого покачивания за 4–5 с
  const KPHI = (TAU / 0.55) ** 2, CPHI = 5, GPHI = 1.2;   // поворот шара на петельке
  let B = null;
  if (intro) {
    const cv = mk('ny-balls'); intro.appendChild(cv);
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
    /* стекло: rim — край, deep/body/bright — тело от края к свету, lit — свет у «окна», refl — рефлекс снизу, glow — свечение вокруг */
    const GLASS = {
      bordo: { rim: '#22030D', deep: '#4C0818', body: '#7E0F2B', bright: '#AA1C3B', lit: '#D9546C', refl: '#E8536B', glow: '#A0102E', ga: 0.16, ink: '#FFFFFF' },
      emerald: { rim: '#021F17', deep: '#044230', body: '#096B47', bright: '#119462', lit: '#4FCB98', refl: '#3CD195', glow: '#08865A', ga: 0.18, ink: '#FFFFFF' },
      silver: { rim: '#4E5763', deep: '#828C99', body: '#BCC4CE', bright: '#E6EAEF', lit: '#FFFFFF', refl: '#FFFFFF', glow: '#FFFFFF', ga: 0.55, mirror: true },
    };
    const INK_BORDO = '#7A0F2A', INK_EMERALD = '#08603F', THREAD = '#2E343B';
    /* узор лежит на сфере: смотрим чуть сверху (TILT), экватор — пологая дуга ниже середины; у края узор тускнеет */
    const TILT = 0.24;
    const proj = (R, la, lo) => { const cl = Math.cos(la), x = R * cl * Math.sin(lo), yu = R * Math.sin(la), z = R * cl * Math.cos(lo); return [x, z * Math.sin(TILT) - yu * Math.cos(TILT), z * Math.cos(TILT) + yu * Math.sin(TILT)]; };
    const visible = (R, la) => { const out = []; for (let k = 0; k <= 72; k++) { const p = proj(R, la, -Math.PI + (k / 72) * TAU); if (p[2] > -0.5) out.push(p); } return out; };
    const parallel = (g, R, la) => { visible(R, la).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); };
    const band = (g, R, la, hw) => {   // полоса между двумя параллелями
      const a = visible(R, la + hw), b = visible(R, la - hw).reverse();
      g.beginPath(); a.concat(b).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    };
    const dot = (g, R, la, lo, r) => { const [x, y, z] = proj(R, la, lo); if (z < R * 0.1) return; g.beginPath(); g.ellipse(x, y, Math.max(0.2, (r * z) / R), r, Math.atan2(y, x), 0, TAU); g.fill(); };
    const flake = (g, s) => {
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const q = (k * Math.PI) / 3 - Math.PI / 2, c = Math.cos(q), si = Math.sin(q);
        g.moveTo(0, 0); g.lineTo(c * s, si * s);
        for (const [at, tl] of [[0.4, 0.3], [0.68, 0.22]]) for (const sd of [-1, 1]) { const q2 = q + sd * 0.82; g.moveTo(c * s * at, si * s * at); g.lineTo(c * s * at + Math.cos(q2) * s * tl, si * s * at + Math.sin(q2) * s * tl); }
      }
      g.stroke();
    };
    const PATTERN = {
      /* пояс: узкая полоса по экватору с тонкой кромкой и два ряда точек */
      belt: (g, R, ink, lw) => {
        g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = lw;
        g.globalAlpha = 0.2; band(g, R, 0, 0.085);
        g.globalAlpha = 0.95; for (const la of [0.085, -0.085]) { g.beginPath(); parallel(g, R, la); g.stroke(); }
        for (const [la, off] of [[0.33, 0], [-0.3, 0.26]]) for (let lo = -Math.PI + off; lo < Math.PI; lo += 0.52) dot(g, R, la, lo, R * 0.048);
      },
      /* снежинка спереди и редкие точки вокруг */
      flake: (g, R, ink, lw) => {
        g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = lw; g.lineCap = 'round'; g.globalAlpha = 0.95;
        g.save(); g.translate(0, R * 0.04); g.scale(1, 0.95); flake(g, R * 0.5); g.restore();
        for (const [la, lo] of [[0.66, -0.5], [0.62, 0.62], [-0.52, -0.78], [-0.58, 0.66], [0.06, -1.12], [0.02, 1.1]]) dot(g, R, la, lo, R * 0.045);
      },
      /* две полосы и ряд точек по экватору */
      bands: (g, R, ink) => {
        g.fillStyle = ink; g.globalAlpha = 0.9;
        band(g, R, 0.34, 0.05); band(g, R, -0.3, 0.05);
        for (let lo = -Math.PI; lo < Math.PI; lo += 0.42) dot(g, R, 0.02, lo, R * 0.042);
      },
      /* горошек по всей сфере, ряды со сдвигом */
      dots: (g, R, ink) => {
        g.fillStyle = ink; g.globalAlpha = 0.92;
        [-0.98, -0.62, -0.25, 0.12, 0.48, 0.84].forEach((la, i) => { for (let lo = -Math.PI + (i % 2) * 0.33; lo < Math.PI; lo += 0.66) dot(g, R, la, lo, R * 0.052); });
      },
    };
    /* заготовки одного шара. Начало координат — центр шара; колпачок — над ним по оси */
    const ballSprites = (R, gl, pat, ink) => {
      const GR = R * 1.55, S = Math.ceil(GR * 2 + 2), h = S / 2;
      const lw = Math.max(0.7, R * 0.04);
      const base = sprite(S, S, (g) => {
        g.translate(h, h);
        /* свечение в цвет стекла: еле заметное, за краем шара быстро сходит на нет */
        let rg = g.createRadialGradient(0, 0, R * 0.9, 0, 0, GR);
        rg.addColorStop(0, rgba(gl.glow, gl.ga)); rg.addColorStop(0.35, rgba(gl.glow, gl.ga * 0.4)); rg.addColorStop(0.7, rgba(gl.glow, gl.ga * 0.08)); rg.addColorStop(1, rgba(gl.glow, 0));
        g.fillStyle = rg; g.fillRect(-h, -h, S, S);
        /* тело: свет сверху слева, к краю стекло темнее */
        g.beginPath(); g.arc(0, 0, R, 0, TAU);
        rg = g.createRadialGradient(-R * 0.34, -R * 0.4, R * 0.02, -R * 0.07, -R * 0.09, R * 1.07);
        rg.addColorStop(0, gl.lit); rg.addColorStop(0.17, gl.bright); rg.addColorStop(0.5, gl.body); rg.addColorStop(0.82, gl.deep); rg.addColorStop(1, gl.rim);
        g.fillStyle = rg; g.fill();
        if (gl.mirror) {   // зеркальное стекло: тёмная полоса «горизонта» чуть ниже середины, светлое «небо» сверху
          g.save(); g.clip();
          let lg = g.createLinearGradient(0, -R * 0.12, 0, R * 0.55);
          lg.addColorStop(0, 'rgba(52,60,72,0)'); lg.addColorStop(0.42, 'rgba(52,60,72,.34)'); lg.addColorStop(1, 'rgba(52,60,72,0)');
          g.fillStyle = lg; g.fillRect(-R, -R, R * 2, R * 2);
          lg = g.createLinearGradient(0, -R, 0, 0); lg.addColorStop(0, 'rgba(255,255,255,.35)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = lg; g.fillRect(-R, -R, R * 2, R);
          g.restore();
        }
      });
      /* узор: рисуем на сфере, у края гасим (сфера уходит от взгляда) */
      const P = Math.ceil(R * 2 + 2), ph = P / 2;
      const patc = sprite(P, P, (g) => {
        g.translate(ph, ph); g.beginPath(); g.arc(0, 0, R - 0.3, 0, TAU); g.clip();
        PATTERN[pat](g, R, ink, lw);
        g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in';
        const rg = g.createRadialGradient(0, 0, R * 0.45, 0, 0, R);
        rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.6, 'rgba(0,0,0,.7)'); rg.addColorStop(1, 'rgba(0,0,0,.18)');
        g.fillStyle = rg; g.fillRect(-ph, -ph, P, P);
      });
      /* свет: тёмный край поверх узора, рефлекс снизу, светлая кромка, мягкое окно и острый блик */
      const light = sprite(P, P, (g) => {
        g.translate(ph, ph);
        g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
        let rg = g.createRadialGradient(-R * 0.2, -R * 0.24, R * 0.5, -R * 0.04, -R * 0.05, R * 1.04);
        rg.addColorStop(0, rgba(gl.rim, 0)); rg.addColorStop(0.62, rgba(gl.rim, 0.16)); rg.addColorStop(1, rgba(gl.rim, gl.mirror ? 0.5 : 0.62));
        g.fillStyle = rg; g.fillRect(-R, -R, R * 2, R * 2);
        rg = g.createRadialGradient(R * 0.2, R * 0.66, 0, R * 0.2, R * 0.66, R * 0.66);
        rg.addColorStop(0, rgba(gl.refl, gl.mirror ? 0.55 : 0.42)); rg.addColorStop(1, rgba(gl.refl, 0));
        g.fillStyle = rg; g.fillRect(-R, -R, R * 2, R * 2);
        g.restore();
        g.lineCap = 'round';
        g.strokeStyle = gl.refl; g.globalAlpha = gl.mirror ? 0.5 : 0.3; g.lineWidth = Math.max(0.6, R * 0.04);
        g.beginPath(); g.arc(0, 0, R - g.lineWidth * 0.9, 0.12 * Math.PI, 0.64 * Math.PI); g.stroke();
        /* «окно» — мягкое светлое пятно сверху слева */
        g.save(); g.translate(-R * 0.37, -R * 0.43); g.rotate(-0.72); g.scale(1, 0.6);
        rg = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.36);
        rg.addColorStop(0, 'rgba(255,255,255,.72)'); rg.addColorStop(0.45, 'rgba(255,255,255,.34)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalAlpha = 1; g.fillStyle = rg; g.beginPath(); g.arc(0, 0, R * 0.36, 0, TAU); g.fill(); g.restore();
        /* острый блик — тонкая дуга и точка */
        g.strokeStyle = '#FFFFFF'; g.globalAlpha = 0.92; g.lineWidth = Math.max(0.7, R * 0.05);
        g.beginPath(); g.arc(0, 0, R * 0.8, Math.PI * 1.13, Math.PI * 1.31); g.stroke();
        g.fillStyle = '#FFFFFF'; g.globalAlpha = 1; g.beginPath(); g.arc(-R * 0.2, -R * 0.64, Math.max(0.55, R * 0.042), 0, TAU); g.fill();
      });
      /* колпачок: серебристая сталь, блик полосой, насечки, зубчики на стекле; петелька из проволоки */
      const cw = Math.max(6, R * 0.44), capH = Math.max(4.5, R * 0.27), lr = Math.max(1.9, R * 0.1), tooth = Math.max(1, R * 0.06);
      const CW = Math.ceil(cw + 4), CH = Math.ceil(capH + lr * 2.4 + tooth + 4), cy0 = CH - tooth - 2;
      const cap = sprite(CW, CH, (g) => {
        g.translate(CW / 2, cy0);
        const lg = g.createLinearGradient(-cw / 2, 0, cw / 2, 0);
        lg.addColorStop(0, '#4A515C'); lg.addColorStop(0.2, '#AEB6C1'); lg.addColorStop(0.33, '#F5F7FA'); lg.addColorStop(0.47, '#C6CDD6'); lg.addColorStop(0.75, '#78818D'); lg.addColorStop(1, '#3A4049');
        g.fillStyle = lg;
        g.beginPath(); g.moveTo(-cw / 2, 0); g.lineTo(-cw * 0.46, -capH + 0.8); g.quadraticCurveTo(-cw * 0.45, -capH, -cw * 0.36, -capH);
        g.lineTo(cw * 0.36, -capH); g.quadraticCurveTo(cw * 0.45, -capH, cw * 0.46, -capH + 0.8); g.lineTo(cw / 2, 0);
        const n = 4; for (let k = n; k > 0; k--) { const xa = -cw / 2 + (cw * k) / n, xm = xa - cw / n / 2; g.lineTo(xm, tooth); g.lineTo(xa - cw / n, 0); }
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,34,40,.45)'; g.lineWidth = 0.5; g.beginPath();
        for (let k = 1; k < 4; k++) { const x = -cw / 2 + (cw * k) / 4; g.moveTo(x, -capH + 1.2); g.lineTo(x, -0.6); }
        g.stroke();
        g.fillStyle = 'rgba(30,34,40,.5)'; g.fillRect(-cw * 0.44, -capH * 0.52, cw * 0.88, 0.5);
        /* петелька */
        g.lineWidth = Math.max(0.8, lr * 0.42); g.strokeStyle = '#7D8692'; g.beginPath(); g.arc(0, -capH - lr * 0.8, lr, 0, TAU); g.stroke();
        g.strokeStyle = '#F2F4F7'; g.globalAlpha = 0.85; g.lineWidth = Math.max(0.5, lr * 0.22); g.beginPath(); g.arc(0, -capH - lr * 0.8, lr, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
      });
      const out = { base, S, patc, light, P, cap, CW, CH, capY: -R + 1 - cy0, hang: R - 1 + capH + lr * 1.8, H: Math.max(S / 2, R - 1 + cy0) + 1 };
      /* мелкий шар (до 15 px радиусом — на телефоне их шесть из восьми): все четыре слоя сводим в одну заготовку и в кадре
         ставим одним drawImage с поворотом. Блик поворачивается вместе с шаром — на таком размере при качании этого не видно */
      if (R < 15) {
        const H = out.H, OS = Math.ceil(H * 2);
        out.one = sprite(OS, OS, (g) => {
          g.translate(OS / 2, OS / 2);
          g.drawImage(base, -S / 2, -S / 2, S, S); g.drawImage(patc, -P / 2, -P / 2, P, P); g.drawImage(light, -P / 2, -P / 2, P, P);
          g.drawImage(cap, -CW / 2, out.capY, CW, CH);
        });
        out.OS = OS;
      }
      return out;
    };
    B = { cv, g: null, w: 0, h: 0, off: 0, key: '', balls: [], pairs: [], rect: null, vis: true };
    const SPR = new Map();
    /* свободное место: строки текста (поздравление, заголовок) с запасом и верх рисунков категорий */
    const lines = (el, ox, oy) => {
      const out = []; if (!el) return out;
      const er = el.getBoundingClientRect(); if (er.width < 4 || er.height < 4) return out;   // заголовок спрятан (вариант с фото)
      const rg = document.createRange(); rg.selectNodeContents(el);
      const rs = rg.getClientRects();
      for (let i = 0; i < rs.length; i++) { const q = rs[i]; if (q.width > 1 && q.height > 1) out.push([q.left - ox, q.top - oy, q.right - ox, q.bottom - oy]); }
      return out;
    };
    const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    /* касание качает шар сильнее тихого покачивания. Шар должен отойти вбок в обе стороны хотя бы на 16 px (телефон) или 20 px
       (компьютер) и не меньше чем на 0,16 рад — длинной нитке нужно больше, — не задев строки и не уйдя за край экрана */
    const swing = (len, phone, f) => f * Math.max(phone ? 16 : 20, len * 0.16);
    /* reach: насколько (рад) шар можно качнуть в сторону s (+1 — вправо, −1 — влево). Шар — рамкой с запасом ms,
       колпачок с петелькой — узкой рамкой, нитка — отрезком (запас 3 px), поворот шара на петельке — небольшой запас наружу;
       край экрана — 2 px */
    const reach = (x0, len, R, hang, s, text, W, ms) => {
      const Lt = Math.max(2, len - hang), cw = Math.max(3, R * 0.22) + 4; let ok = 0;
      for (let i = 1; i <= 120; i++) {
        const t = i * 0.005, th = s * t, a = th + s * 0.08, lx = x0 + Math.sin(th) * Lt, ly = Math.cos(th) * Lt;
        const cx = lx + Math.sin(a) * hang, cy = ly + Math.cos(a) * hang;
        if (cx - R < 2 || cx + R > W - 2) break;
        const bb = [cx - R - ms, cy - R - ms, cx + R + ms, cy + R + ms], cb = [Math.min(cx, lx) - cw, ly - 3, Math.max(cx, lx) + cw, cy - R];
        let bad = false;
        for (const q of text) {
          if (hit(bb, q) || hit(cb, q)) { bad = true; break; }
          const ya = Math.max(0, q[1] - 3), yb = Math.min(ly, q[3] + 3);   // нитка на высоте строки
          if (ya < yb) { const xa = x0 + ((lx - x0) * ya) / ly, xb = x0 + ((lx - x0) * yb) / ly; if (Math.max(xa, xb) > q[0] - 3 && Math.min(xa, xb) < q[2] + 3) { bad = true; break; } }
        }
        if (bad) break;
        ok = t;
      }
      return ok;
    };
    /* place: ищем для каждого шара (по очереди важности) точку подвеса и длину нитки ближе всего к задуманным,
       чтобы шар с колпачком, его тихий размах и нитка не задевали текст, другие шары и их нитки,
       а при касании шар мог отойти вбок (swing) и всё равно не задеть строки и край экрана */
    const place = (spec, W, floor, text, phone, strip, alt) => {
      /* запас до текста: вбок на телефоне 10 px, на компьютере 2,5 % ширины (18–36 px); по высоте — 6 px и 60 % от бокового.
         Шары рядом с заголовком, но не жмутся к нему. При качании от касания запас меньше: ms */
      const mx = phone ? 10 : clamp(W * 0.025, 18, 36), my = phone ? 4 : mx * 0.6, mt = phone ? 6 : 10, edge = phone ? 8 : 12, gap = phone ? 6 : 14, gt = 3, ms = phone ? 3 : 6, out = [];
      /* «меньше движения» на телефоне: шары стоят — места на качание не оставляем, поместится больше */
      const still = STILL && phone;
      /* шары ставим парами — слева и справа: пара, у которой встала только одна сторона, не нужна (иначе композиция перекошена).
         Исключение — первая пара (лучше один шар, чем ни одного); остальные пары — только при целой первой.
         Ряд мелких шаров над поздравлением (пары 4–5 и 6–7) — только когда над ним есть полоса (strip, home.css): без неё
         (окно 600–640 px, где блок уже телефонный, а полосы ещё нет; «меньше движения») они втиснулись бы сбоку от строки */
      const groups = phone ? (strip ? [[0, 1], [2, 3], [4, 5], [6, 7]] : [[0, 1], [2, 3]]) : [[0, 1], [2, 3], [4, 5]];
      let sp = spec;
      for (const grp of groups) {
        const snap = out.length;
        if (snap === 1 || (snap === 0 && grp[0] > 0)) break;   // главная пара не встала целиком — остальных шаров не нужно
        for (const gi of grp) {
          let s = sp[gi]; if (!s) continue;
          /* не помещается — пробуем шар поменьше (два главных — до двух третей, остальные — до 0,88), и только потом пропускаем:
             мелкие «крошки» на компьютере не нужны. Главной паре на каждом размере сначала полный размах от касания, затем 0,6 от него,
             в крайнем случае 0,35 (узкий телефон 320, en.html: у краёв заголовка мало места); остальным на компьютере — только полный,
             на телефоне — до 0,2 (каскад у края экрана: качание всё равно ограничит reach по строкам и краю) */
          const levelsOf = (s) => {
            let levels = snap < 2 ? [1, 0.88, 0.76, 0.66].flatMap((v) => [[v, 1], [v, 0.6]]).concat([1, 0.88, 0.76, 0.66].map((v) => [v, 0.35]))
              : phone ? [1, 0.88, 0.76].flatMap((v) => [[v, 1], [v, 0.6], [v, 0.35], [v, 0.2]]) : [[1, 1], [0.88, 1]];
            /* lt — допуск по длине нитки (телефон, длинные нитки каскада): ищем место с ниткой не дальше lt от задуманной
               на любом размере и размахе; не нашлось — главной паре любую длину, остальным шарам каскада такой шар не нужен */
            if (s.lt) levels = levels.map((l) => l.concat(s.lt)).concat(snap < 2 ? levels : []);
            return levels;
          };
          /* телефон: крупный изумруд справа на длинной нитке — только если встаёт крупным (от 0,88 размера, с размахом от касания
             не меньше 0,6). Иначе (320–360, en.html: справа от второй строки заголовка мало места) правая сторона
             меняется местами (alt): крупный изумруд — на короткую нитку справа вверху, где поля шире, на длинную — шар поменьше */
          let placed = false;
          if (s.strict && alt) { placed = put(s, [[1, 1, s.lt], [1, 0.6, s.lt], [0.88, 1, s.lt], [0.88, 0.6, s.lt]]); if (!placed) { sp = alt; s = sp[gi]; } }
          if (!placed) placed = put(s, levelsOf(s));
          if (!placed && snap > 0 && grp.length > 1) { out.length = snap; break; }   // пара встала не целиком — убираем её
        }
      }
      return out;
      function put(s, levels) {
        for (const [shrink, sf, lt = Infinity] of levels) {
          const R = s.R * shrink, hang = R + Math.max(4.5, R * 0.27) + Math.max(1.9, R * 0.1) * 1.8 - 1, cw2 = Math.max(3, R * 0.22) + 1;
          if (R < s.min - 1e-6) continue;   // мелкий шар телефона не меньше 18 px: узор на нём ещё виден; не встал — пара не нужна
          const xp = s.fx * W, span = (s.sp || (phone ? 0.25 : 0.09)) * W;
          let x0a = Math.max(R + edge, xp - span), x0b = Math.min(W - R - edge, xp + span);
          /* левые шары — левее середины, правые — правее, с просветом посередине: 20 px от шара до середины (мелким шарам телефона —
             12 px: на 320 ряд из четырёх мелких над поздравлением иначе не помещается) */
          const cm = phone && s.min ? 12 : 20;
          if (s.side === 'L') x0b = Math.min(x0b, W / 2 - R - cm); else if (s.side === 'R') x0a = Math.max(x0a, W / 2 + R + cm);
          if (x0a > x0b) continue;
          const Lw = s.len * (phone ? 1 : clamp(W / 1440, 0.75, 1));
          let best = null, bc = Infinity;
          /* одна длина нитки: все проверки «рамка против рамки» дают запретные отрезки для точки подвеса x0 —
             склеиваем их и берём свободную точку, ближайшую к задуманной */
          const bad = [];
          const tryLen = (len) => {
            const cl = ((len - Lw) / 36) ** 2; if (cl >= bc) return;
            /* шар — стекло с размахом; колпачок с петелькой — узкая полоса над ним, нитка — ещё уже */
            /* тихое покачивание, рад; на телефоне длинная нитка у края экрана качается чуть меньше */
            const A = still ? 0.002 : phone ? clamp(4 / len + 0.012, 0.035, 0.08) : clamp(5 / len + 0.02, 0.04, 0.08), sw = len * A + 1, st = (len - hang) * A + 1, sc = (len - R) * A + cw2;
            /* размах от касания: шар с колпачком отходит на D, нитка — пропорционально высоте (три куска клина) */
            const D = still ? 0 : swing(len, phone, sf), Lt = len - hang;
            const ew = R + len * A * 1.25 + 2;   // тихое покачивание (с запасом) не доводит шар до края экрана ближе 2 px
            const lo = Math.max(x0a, R + D + 2, ew), hi = Math.min(x0b, W - R - D - 2, W - ew); if (lo > hi) return;
            /* [полуширина, верх, низ] — рамки вокруг x0: покой (шар, нитка, колпачок с запасом) и качание от касания */
            const rs = [R + sw + mx, len - R - 1 - my, len + R + my, st + mt, 0, len - hang, sc + mt, len - hang - my, len - R,
              R + D + ms + 3, len - R - ms, len + R + ms, cw2 + 3 + (D * (len - R)) / len, Lt - 3, len - R];
            for (let k = 1; k <= 3; k++) rs.push((D * Lt * k) / (3 * len) + 3, (Lt * (k - 1)) / 3, (Lt * k) / 3);
            bad.length = 0;
            for (const q of text) for (let i = 0; i < rs.length; i += 3) if (rs[i + 1] < q[3] && rs[i + 2] > q[1]) bad.push([q[0] - rs[i], q[2] + rs[i]]);
            /* другие шары — с зазором gap; нитка мимо шара — с зазором gt и с отклонением нитки (тихое покачивание) на той высоте,
               где она проходит мимо шара: у верха нитка почти не двигается — каскад у края экрана (телефон) так и помещается */
            for (const o of out) {
              const og = [o.ball[0] - gap, o.ball[1] - gap, o.ball[2] + gap, o.ball[3] + gap];
              if (len - R - 1 < og[3] && len + R > og[1]) bad.push([og[0] - R - sw, og[2] + R + sw]);
              if (!phone) {   // компьютер и планшет — как было: нитка рамкой во всю длину с размахом у шара
                if (len - R - 1 > og[1] && og[3] > 0) bad.push([og[0] - sc, og[2] + sc]);
                if (len - R - 1 - gap < o.thr[3]) bad.push([o.thr[0] - R - sw - gap, o.thr[2] + R + sw + gap]);
                continue;
              }
              if (len - R - 1 > o.ball[1] - gt && o.ball[3] > 0) { const y = Math.min(o.ball[3] + gt, len - R - 1), hw = y * A + (y > len - hang - 1 ? cw2 : 1.5); bad.push([o.ball[0] - gt - hw, o.ball[2] + gt + hw]); }
              if (len - R - 1 - gt < o.thr[3]) { const y = Math.min(len + R + gt, o.thr[3]), hw = y * o.A + (y > o.len - o.hang - 1 ? o.cw2 : 1.5); bad.push([o.x0 - hw - R - sw - gt, o.x0 + hw + R + sw + gt]); }
            }
            /* идём по запретным отрезкам слева направо, в каждом просвете — точка, ближайшая к задуманной */
            if (bad.length > 1) bad.sort((u, v) => u[0] - v[0]);
            let x0 = NaN, dx = Infinity, cur = lo;
            const near = (a, b) => { if (a > b) return; const x = clamp(xp, a, b), d = Math.abs(x - xp); if (d < dx) { dx = d; x0 = x; } };
            for (const [u, v] of bad) { if (v <= cur) continue; if (u >= cur) near(cur, Math.min(u, hi)); cur = v; if (cur > hi) break; }
            near(cur, hi);
            if (x0 !== x0) return;
            const c = (dx / (0.04 * W)) ** 2 + cl;
            if (c < bc) { bc = c; best = { s, R, x0, len, A, hang, cw2, ball: [x0 - R - sw, len - R - 1, x0 + R + sw, len + R], thr: [x0 - sc, 0, x0 + sc, len - R - 1] }; }
          };
          /* длины — шагом 3 px от задуманной наружу (как только отступ по длине сам дороже найденного места — стоп),
             потом уточняем ±1–2 px вокруг лучшей */
          const lens = []; for (let len = hang + 2; len + R + 2 <= floor; len += 3) lens.push(len);
          lens.sort((u, v) => Math.abs(u - Lw) - Math.abs(v - Lw));
          for (const len of lens) { if (((len - Lw) / 36) ** 2 >= bc || Math.abs(len - Lw) > lt) break; tryLen(len); }
          if (best) { const L0 = best.len; for (const dl of [-2, -1, 1, 2]) if (L0 + dl >= hang + 2 && L0 + dl + R + 2 <= floor && Math.abs(L0 + dl - Lw) <= lt) tryLen(L0 + dl); }
          if (best) { out.push(best); return true; }
        }
        return false;
      }
    };
    B.size = () => {
      const r = intro.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth;
      /* холст — во всю ширину экрана (шар может качнуться за поле блока) */
      const off = Math.max(0, Math.round(r.left)), w = Math.max(r.width, Math.min(vw, r.width + 2 * off));
      B.h = Math.min(r.height, 260); B.g = fit(cv, w, B.h); B.d = DPR(); B.full = true;
      cv.style.left = -off + 'px'; cv.style.width = w + 'px'; cv.style.height = B.h + 'px';
      const ox = r.left - off, oy = r.top, phone = r.width < 600;
      const text = lines(intro.querySelector('.intro__ny'), ox, oy).concat(lines(intro.querySelector('.intro__title'), ox, oy));
      /* другие украшения первого экрана могут попросить шары их не загораживать: атрибут data-ny-avoid */
      intro.querySelectorAll('[data-ny-avoid]').forEach((e) => { const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1) text.push([q.left - ox, q.top - oy, q.right - ox, q.bottom - oy]); });
      const ic = intro.querySelector('.cats__i') || intro.querySelector('.cats');
      const floor = Math.min(B.h, ic ? ic.getBoundingClientRect().top - oy - (phone ? 10 : 18) : B.h);
      const key = [w, off, DPR(), Math.round(floor)].concat(text.map((q) => q.map(Math.round).join(','))).join('|');
      if (key === B.key && B.balls.length) return;
      B.key = key; B.w = w; B.off = off;
      /* [сторона, место (доля ширины), радиус, глубина центра, стекло, узор, чернила узора, разброс места (доля ширины),
         допуск по длине нитки]; порядок — по важности. Телефон — четыре пары: крупное бордо слева вверху и крупный изумруд
         справа внизу на длинной нитке; серебро слева внизу на длинной нитке и бордо справа вверху; две пары мелких над
         поздравлением. Компьютер — по три с каждой стороны, разной величины и высоты */
      const k = phone ? clamp(w / 390, 0.86, 1.1) : clamp(w / 1440, 0.78, 1);
      /* полоса над поздравлением (home.css): есть только на телефоне при Новом годе и без «меньше движения» */
      const strip = phone && parseFloat(getComputedStyle(intro).paddingTop) >= 24;
      /* min — нижний предел радиуса (мелкие шары телефона — от 18 px), strict — см. place (alt) */
      const mkSpec = (list) => list.map(([side, fx, R, len, gl, pat, ink, sp, lt, min, strict]) => ({ side, fx: (off + fx * r.width) / w, R: Math.max(min || 0, R * k), len, gl, pat, ink, sp, lt, min, strict }));
      const PH = [['L', 0.14, 20, 36, 'bordo', 'belt'], ['R', 0.91, 18, 165, 'emerald', 'flake', 0, 0.12, 40, 0, true],
        ['L', 0.05, 13, 150, 'silver', 'bands', INK_BORDO, 0.12, 40], ['R', 0.81, 14, 40, 'bordo', 'dots'],
        ['L', 0.26, 10, 19, 'emerald', 'flake', 0, 0.06, 0, 9], ['R', 0.7, 10, 19, 'silver', 'belt', INK_EMERALD, 0.06, 0, 9],
        ['L', 0.36, 8.5, 20, 'bordo', 'bands', 0, 0.05, 0, 9], ['R', 0.6, 8.5, 20, 'emerald', 'dots', 0, 0.05, 0, 9]];
      const spec = mkSpec(phone ? PH
        : [['L', 0.06, 31, 86, 'bordo', 'belt'], ['R', 0.94, 29, 104, 'emerald', 'flake'], ['L', 0.14, 24, 176, 'silver', 'bands', INK_BORDO],
          ['R', 0.86, 25, 182, 'bordo', 'dots'], ['L', 0.215, 26, 120, 'emerald', 'dots'], ['R', 0.785, 23, 70, 'silver', 'flake', INK_EMERALD]]);
      /* телефон, узкий экран: справа крупный изумруд вверху на короткой нитке, на длинной — бордо с горошком поменьше */
      const alt = phone ? mkSpec(PH.map((q, i) => (i === 1 ? ['R', 0.84, 18, 44, 'emerald', 'flake'] : i === 3 ? ['R', 0.92, 13, 165, 'bordo', 'dots', 0, 0.12, 40] : q))) : null;
      const spots = place(spec, w, floor, text, phone, strip, alt);
      const ms = phone ? 3 : 6;
      B.balls = spots.map(({ s, R, x0, len, A }, i) => {
        /* заготовки шара рисуются не здесь, а в первых кадрах (B.draw, по три за кадр): расчёт мест остаётся быстрым.
           Того же размера и вида уже есть (поворот экрана, догрузка шрифта) — берём их. Петелька — та же, что в ballSprites */
        const ink = s.ink || GLASS[s.gl].ink, sk = [R.toFixed(2), s.gl, s.pat, ink, DPR()].join('|'), sp = SPR.get(sk) || null;
        const hang = R - 1 + Math.max(4.5, R * 0.27) + Math.max(1.9, R * 0.1) * 1.8;
        const w0 = TAU / clamp(1.6 + (len - 22) / 116, 1.6, 2.6), ph = i * 1.7;
        /* пределы размаха в каждую сторону — по строкам текста и краю экрана; весь размах — не больше меньшего из них
           (и не дальше ~56 px вбок у длинной нитки): шар, толкнутый к тексту, не долетит до строки, а качнувшись обратно — до края */
        const limL = reach(x0, len, R, hang, -1, text, w, ms), limR = reach(x0, len, R, hang, 1, text, w, ms);
        const am = Math.max(A * 1.2, Math.min(limL, limR, 0.6, 56 / len));
        /* идём сразу с тихого покачивания: привод на собственной частоте даёт ровно размах A */
        return { x0, len, R, sp, sk, ink, hang, gl: s.gl, pat: s.pat, w0, k: w0 * w0, F: A * BC_ * w0, A, ph, th: STILL ? 0 : -A * Math.cos(ph), om: STILL ? 0 : A * w0 * Math.sin(ph), pom: 0, phi: 0, phv: 0,
          am2: am * am, limL, limR, lx: x0, ly: 0, cx: x0, cy: len };
      });
      B.pairs = pairs();
    };
    /* пары шаров, которые при качании могут коснуться друг друга (для B.step) */
    const pairs = () => {
      const out = [], L = B.balls;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], c = L[j], ra = Math.sqrt(a.am2) * a.len + 2, rc = Math.sqrt(c.am2) * c.len + 2;
        if (Math.hypot(a.x0 - c.x0, a.len - c.len) < a.R + c.R + ra + rc) out.push([i, j]);
      }
      return out;
    };
    /* петелька и центр шара: нитка — от верха до петельки, шар висит на петельке с небольшим своим поворотом phi */
    B.pos = (b) => {
      const a = b.th + b.phi, Lt = Math.max(2, b.len - b.hang);
      b.lx = b.x0 + Math.sin(b.th) * Lt; b.ly = Math.cos(b.th) * Lt;
      b.cx = b.lx + Math.sin(a) * b.hang; b.cy = b.ly + Math.cos(a) * b.hang;
    };
    B.calm = () => B.balls.every((b) => Math.abs(b.pom) < 0.02 && b.th * b.th + (b.om * b.om) / b.k < (b.A * 1.8) ** 2 && Math.abs(b.phv) < 0.05);
    B.step = (h, T) => {
      const rel = 1 - Math.exp(-h / 0.07);
      for (const b of B.balls) {
        const d = b.pom * rel; b.pom -= d;
        let acc = -b.k * Math.sin(b.th) - BC_ * b.om + b.F * Math.sin(b.w0 * T + b.ph) + d / h;
        /* мягкая стенка у края экрана и у строк текста: шар не доходит до предела, а плавно тормозит */
        const L = Math.max(b.th > 0 ? b.limR : b.limL, b.A * 1.2), ex = Math.abs(b.th) - 0.8 * L;
        if (ex > 0) { acc -= Math.sign(b.th) * 260 * ex; if (b.om * b.th > 0) acc -= 6 * b.om; }
        b.phv += (-KPHI * b.phi - CPHI * b.phv - GPHI * acc) * h;
        b.phi += b.phv * h; if (Math.abs(b.phi) > 0.35) { b.phi = Math.sign(b.phi) * 0.35; b.phv = 0; }
        b.om += acc * h;
        /* предел размаха (am2: не больше 0,6 рад, ~56 px вбок и меньшего из пределов по тексту и краю) — гасим скорость,
           не положение. Если шар уже у предела и идёт назад, его не держим: иначе он застрял бы в крайней точке */
        const amp = b.th * b.th + (b.om * b.om) / b.k;
        if (amp > b.am2 && (b.om * b.th > 0 || b.th * b.th < b.am2)) { b.om = Math.sign(b.om) * Math.sqrt(Math.max(0, b.am2 - b.th * b.th) * b.k); b.pom *= 0.5; }
        b.th += b.om * h;
      }
      /* соседние шары не проходят друг сквозь друга: коснулись и сходятся — мягко отталкиваются (стекло «звякает»), скорости
         меняются только вдоль линии центров; положение не сдвигаем — пределы по тексту и краю (am2) остаются в силе */
      for (const [i, j] of B.pairs) {
        const a = B.balls[i], c = B.balls[j]; B.pos(a); B.pos(c);
        const dx = a.cx - c.cx, dy = a.cy - c.cy, dd = dx * dx + dy * dy, rr = a.R + c.R + 2.5;
        if (dd >= rr * rr || dd < 1e-6) continue;
        const dl = Math.sqrt(dd), nx = dx / dl, ny = dy / dl;
        const ta = nx * Math.cos(a.th) - ny * Math.sin(a.th), tc = nx * Math.cos(c.th) - ny * Math.sin(c.th);
        const vn = a.om * a.len * ta - c.om * c.len * tc; if (vn >= 0) continue;
        const ma = a.R * a.R, mc = c.R * c.R, J = (-1.35 * vn) / ((ta * ta) / ma + (tc * tc) / mc + 1e-9);
        a.om += (J * ta) / (ma * a.len); c.om -= (J * tc) / (mc * c.len); a.pom *= 0.5; c.pom *= 0.5;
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
        /* толчок не больше, чем шар может принять до своего предела размаха: тогда он сам замедляется к краю дуги,
           а не упирается в предел (скорость, а не положение) */
        const vMax = Math.sqrt(Math.max(0, b.am2 * 0.94 - b.th * b.th) * b.k), v0 = b.om + b.pom;
        const fit = (v) => (Math.abs(v) <= Math.max(vMax, Math.abs(v0)) ? v : Math.sign(v) * Math.max(vMax, Math.abs(v0)));
        if (sg.tap) {   // нажатие без движения — толчок от точки касания
          const dx = b.cx - qx, dy = b.cy - qy, dl = Math.hypot(dx, dy) || 1;
          let dir = (dx * tx + dy * ty) / dl; if (Math.abs(dir) < 0.35) dir = (Math.sign(dx) || 1) * 0.35;
          b.pom = fit(v0 + 0.95 * wMax * dir) - b.om;
        } else {
          const vt = (((x1 - x0) * tx + (y1 - y0) * ty) / sg.dt) * 0.9;
          const target = clamp(vt / rc, -0.6 * b.w0, 0.6 * b.w0), share = Math.min(1, inLen / 20) * 0.85 * wMax;
          b.pom = fit(v0 + shove(target, v0, share)) - b.om;
        }
      }
    };
    B.draw = () => {
      const g = B.g; if (!g) return;
      const d = B.d;
      /* недостающие заготовки — по три за кадр, крупные шары первыми (при «меньше движения» кадр один — все сразу) */
      let todo = STILL ? 99 : 3;
      for (const b of B.balls) if (!b.sp && todo-- > 0) { if (!(b.sp = SPR.get(b.sk))) { if (SPR.size > 40) SPR.clear(); b.sp = ballSprites(b.R, GLASS[b.gl], b.pat, b.ink); SPR.set(b.sk, b.sp); } }
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1;
      /* стираем не весь холст, а только где шары с нитками были в прошлом кадре (после нового расчёта мест — весь) */
      if (B.full) { g.clearRect(0, 0, B.w, B.h); B.full = false; }
      else for (const b of B.balls) if (b.bb) g.clearRect(b.bb[0], b.bb[1], b.bb[2] - b.bb[0], b.bb[3] - b.bb[1]);
      /* нитки — тонкой графитовой линией, одним путём */
      g.lineWidth = 0.8; g.strokeStyle = THREAD; g.globalAlpha = 0.55; g.beginPath();
      for (const b of B.balls) { if (!b.sp) continue; B.pos(b); g.moveTo(b.x0, 0); g.lineTo(b.lx, b.ly); }
      g.stroke(); g.globalAlpha = 1;
      for (const b of B.balls) {
        /* стекло со свечением и свет — не вращаются (свет всегда сверху слева); узор и колпачок — вместе с шаром */
        const s = b.sp; if (!s) continue;
        const a = b.th + b.phi, co = Math.cos(a), si = Math.sin(a), H = s.H * 1.42 + 2;   // рамка с запасом на поворот
        b.bb = [Math.min(b.x0, b.cx - H) - 2, 0, Math.max(b.x0, b.cx + H) + 2, b.cy + H];
        if (s.one) { g.setTransform(d * co, -d * si, d * si, d * co, d * b.cx, d * b.cy); g.drawImage(s.one, -s.OS / 2, -s.OS / 2, s.OS, s.OS); continue; }
        g.setTransform(d, 0, 0, d, 0, 0);
        g.drawImage(s.base, b.cx - s.S / 2, b.cy - s.S / 2, s.S, s.S);
        g.setTransform(d * co, -d * si, d * si, d * co, d * b.cx, d * b.cy);
        g.drawImage(s.patc, -s.P / 2, -s.P / 2, s.P, s.P);
        g.setTransform(d, 0, 0, d, 0, 0);
        g.drawImage(s.light, b.cx - s.P / 2, b.cy - s.P / 2, s.P, s.P);
        g.setTransform(d * co, -d * si, d * si, d * co, d * b.cx, d * b.cy);
        g.drawImage(s.cap, -s.CW / 2, s.capY, s.CW, s.CH);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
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
      const h = el.closest('h1, h2, footer p, footer li');
      return h && inLine(h, x, y) ? 1 : 0;
    }
    return 0;
  };
  /* 1 декабря (ночь), после проверки: подпись категории (КРЕСЛА) лежит внутри ссылки-плитки, угол которой закрывать можно, —
     сетка точек её не видела, и кнопка вставала на буквы (375 × 667) или вплотную к ним (390 × 700). Подписи проверяем отдельно,
     по строкам текста: кнопка заходит на буквы или ближе 3 px к ним — место занято, как строкой заголовка */
  let LABELS = null;
  const onLabel = (r) => {
    if (!LABELS) LABELS = document.querySelectorAll('.cats__t');
    for (let i = 0; i < LABELS.length; i++) {
      const t = LABELS[i], b = t.getBoundingClientRect();
      if (b.right < r.left - 12 || b.left > r.right + 12 || b.bottom < r.top - 12 || b.top > r.bottom + 12) continue;   // строка текста бывает чуть выше рамки
      const rg = document.createRange(); rg.selectNodeContents(t);
      const rs = rg.getClientRects();
      for (let k = 0; k < rs.length; k++) { const q = rs[k]; if (q.width > 1 && q.right > r.left - 3 && q.left < r.right + 3 && q.bottom > r.top - 3 && q.top < r.bottom + 3) return true; }
    }
    return false;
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
    COV.hard = false; COV.soft = ss >= 2 || onLabel({ left: r.left, right: r.right, top: r.top + dy, bottom: r.bottom + dy });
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
  /* после смены размера — расчёт через 0,15 с и ещё раз через 0,6 с: при повороте телефона ширина шапки устанавливается не сразу,
     а второго события resize может не быть (повторный расчёт с той же шириной ничего не сбрасывает) */
  let rz = 0, rz2 = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz); clearTimeout(rz2);
    rz = setTimeout(() => { sizeAll(); if (STILL) run(); }, 150);
    rz2 = setTimeout(() => { sizeAll(); if (STILL) run(); }, 600);
  });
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
    /* шрифт заголовка догрузился и строки легли иначе — места шаров пересчитываются (если строки те же — ничего не меняется) */
    if (B && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { B.size(); if (STILL) B.draw(); });
    /* кнопка снега появляется вместе со снегом первого экрана (главная — после рисования категорий), на остальных — чуть позже загрузки */
    if (btn) setTimeout(() => { btnReady = true; }, intro ? (root.classList.contains('intro') ? 2600 : 1800) : 600);
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
})();
