/* RICCA · Санта пролетает над сайтом (1 декабря, владелец: «ещё Санта-Клауса надо добавить, типа пролетает над сайтом»;
   до этого — «попремиальнее, интереснее»). Подключает js/winter.js; отдельный файл, без глобальных имён.
   1) Рисунок — свой, «как гравюра»: сани с завитками и снежинкой на борту, Санта (шуба и колпак — глубокий бордовый,
      отделка белая), мешок подарков — тёмно-зелёный, упряжка из 2 оленей на телефоне и 3 на компьютере (рога, ноги в галопе,
      попона — тёмно-зелёная, ошейник с бубенцами; носы у всех одинаковые, чёрные). Тонкая чёрная линия 1–1,3 px, штриховка в тенях,
      без теней и градиентов; вокруг рисунка — белый просвет ~1 px, чтобы он не путался с буквами и фото под ним.
      Неподвижные части нарисованы заранее в маленькие холсты (сани с Сантой, олень), каждый кадр — только ноги, колпак,
      рука, вожжи и искры: простыми линиями. Части не поворачиваются, а встают на дугу по высоте — заготовки ложатся ровно
      по пикселям. Чётко на DPR до 3.
   2) Полёт — холст поверх страницы во всю ширину, от верха окна до низа полосы полёта (ниже Санта не бывает — так меньше
      пикселей, чем весь экран); не ловит нажатий, слой ниже шапки, кнопок и окон (окна <dialog> и так выше всего).
      Холст ставится на страницу там, где сейчас окно, и дальше едет вместе с ней: если листают во время пролёта, Санта
      уезжает вместе с текстом и не наезжает на заголовок; ушёл за край окна — пролёт заканчивается.
      По очереди справа налево и слева направо, по пологой дуге: над серединой выше всего, к краям ниже, к концу пролёта
      чуть выше, чем в начале. В тесном просвете (телефон, над заголовком главной) — арка с ровным верхом: над заголовком
      ровно, опускается только у краёв экрана, где текста нет.
      1 декабря (ночь), владелец: «санта слишком низко летает». Санта летит «по небу» — сразу под лампочками гирлянды, в
      верхней трети окна под шапкой; из подходящих полос — самая высокая (подробно — «где лететь» ниже). На главной без
      прокрутки — между гирляндой и крупным заголовком: над маленькой строкой «С наступающим 2027» и перед ёлочными
      шарами, строки заголовка не задевает. Если просвет мал, Санта немного меньше (до 0,7) и меньше покачивается; если
      меньше 0,85 — 2 оленя и на компьютере (планшет 768 px: над заголовком всего ~53 px).
      Сани чуть покачиваются; за санями — след искорок и снежинок, гаснут за ~1 с и не опускаются на строки под упряжкой.
      Скорость — по часам, а не по кадрам: на экранах 60 и 120 Гц и на медленном телефоне пролёт длится одинаково.
      Телефон: упряжка ~155 px, пролёт 5–6 с; компьютер: ~260 px, 8–10 с. Первый пролёт — через 4–6 с после загрузки
      (на главной — не раньше, чем уйдёт занавес входа), дальше раз в 45–75 с, пока вкладка видна. Между пролётами
      цикла анимации нет, холст пустой (1×1) и скрыт.
   3) Касание рядом с упряжкой (палец или мышь; слушатель на window, пассивный) — Санта машет рукой, из мешка — короткий
      салют из искорок и снежинок, упряжка на пару секунд ускоряется. Прокрутка, ссылки и кнопки работают как раньше.
   4) Не летает: при «меньше движения» (холста нет совсем); когда снег убран кнопкой (localStorage 'ricca:snow' = 'off',
      <html data-snow="off">, событие 'ricca:snow') — если был в полёте, гаснет за 0,4 с; снова включили — прилетит в своё
      время. Пока открыто окно или меню (html.is-locked) — не вылетает, а в полёте гаснет. Вне сезона (1 декабря — 14 января
      по Алматы, заранее ?ny=1) — ничего не делает. Без JS ничего нет.
   Отладка: ?santa=now — пролёт сразу и потом каждые 10 с; window.RICCA_SANTA (только с ?santa=…) — fly(), info(). */
(() => {
  'use strict';
  const root = document.documentElement;
  if (/configurator/.test(location.pathname)) return;

  /* ---------- сезон: та же проверка, что в js/winter.js ---------- */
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
  const mqStill = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  if (mqStill.matches) return;
  if (root.hasAttribute('data-ny-santa')) return;   // скрипт подключили дважды
  root.setAttribute('data-ny-santa', '');

  const QS = (location.search.match(/[?&]santa=([a-z0-9]+)/i) || [])[1] || '';
  const NOW = QS === 'now';

  /* ---------- цвета: линия сайта, бордовый и тёмно-зелёный (как у лампочек гирлянды), белый ---------- */
  const INK = '#0A0A0A', INK2 = '#6B6E73', PAPER = '#FFFFFF', PAPER2 = '#EEF0F3';
  const WINE = '#6A1526', WINE2 = '#4E0F1C', PINE = '#1D4434', PINE2 = '#122D22';
  const TAU = Math.PI * 2;
  const KO = 2.1;   // белый «просвет» вокруг рисунка, px: рисунок не путается с буквами и фото под ним
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const P = (d) => new Path2D(d);

  /* =====================================================================================================
     РИСУНОК. Единицы — «точки рисунка»; упряжка смотрит вправо, y вниз. Сани: полоз по y = 0, задок у x = 0.
     Олень: начало — середина корпуса; рисуется с масштабом RS (олени чуть меньше саней — так Санта главнее).
     ===================================================================================================== */
  const RS = 0.9;
  /* --- сани --- */
  const SL_BODY = P('M6,-8.6 C20,-7.4 40,-7.4 52,-9.2 C60,-10.6 65.4,-15.4 66.2,-21.8 C67,-28.4 64.4,-34.6 59.2,-35.6 '
    + 'C55.4,-36.4 52.2,-33.8 52.8,-30.6 C53.4,-27.6 50.6,-24.4 46.6,-23 C43.6,-22 40,-21.6 36,-21.6 L22.6,-21.6 '
    + 'C17.6,-21.6 15,-25.2 14,-29.4 C13,-33.8 10.2,-37.4 5.8,-37.4 C1.8,-37.4 -0.6,-34.4 0.4,-31.2 '
    + 'C1.4,-28.2 3.8,-26.8 4.2,-23 C4.6,-18.4 2.6,-12.8 6,-8.6 Z');
  const SL_RUN = P('M-1.6,-4.6 C-1.8,-1.6 0.4,0 3.6,0 L60,0 C69.4,0 75.6,-4.4 76.8,-11.6 C77.8,-18 73.6,-22.4 69.2,-21 '
    + 'C65.6,-19.8 66.4,-14.6 70.2,-15.4');
  const SL_STRUT = P('M12,0 L13.2,-8.2 M30,0 L30.4,-7.6 M47.6,0 L47.2,-8.4 M59.6,-0.2 C58.4,-3.8 59.6,-7.4 62,-10.2');
  const SL_ORN = P('M9.6,-11.8 C22,-10.8 40,-10.8 51.4,-12.4 C57.4,-13.4 61.6,-17.2 62.4,-22.4 '   // филёнка вдоль днища и носа
    + 'M8.2,-17.4 C7.8,-21.6 8.4,-26.6 10.6,-30.4 '                                         // филёнка спинки
    + 'M59.2,-35.6 C56,-35.2 55.2,-31.6 57.6,-30.6 C59.6,-29.8 60.8,-32.4 59,-33 '         // завиток носа
    + 'M0.4,-31.2 C0,-33.8 2.4,-35.6 4.4,-34.6 C6,-33.6 5.4,-31.4 3.8,-31.6 '               // завиток спинки
    + 'M22.6,-18.4 C29.4,-17.4 37.6,-17.4 44.6,-18.4 M46.4,-18 C49,-19 50.4,-20.8 50,-22.6 C49.6,-24 47.8,-24 47.6,-22.6');   // кант по борту с завитком
  /* --- мешок и подарок --- */
  const SACK = P('M2.4,-21.6 C-2.8,-26.6 -3.6,-35.4 0.8,-40.8 C3,-43.4 5.8,-44.4 7.4,-45.6 L15.2,-45.6 '
    + 'C17.6,-44.4 20.8,-42.4 22.6,-38.6 C24.4,-34.8 24.4,-28.4 23,-21.6 Z');
  const SACK_MOUTH = P('M5.2,-50.6 C8,-52.4 14.4,-52.6 17.6,-50.8 C14.6,-49.4 8.4,-49.2 5.2,-50.6 Z');
  const SACK_LIP = P('M7.4,-45.6 C5.6,-47 4.2,-48.8 5.2,-50.6 C8.4,-49.2 14.6,-49.4 17.6,-50.8 C18,-48.8 16.8,-46.8 15.2,-45.6 Z');
  const SACK_RUFF = P('M7.6,-46.2 C7.2,-47.6 7.4,-48.8 8.4,-49.6 M11.2,-46.4 C11,-47.6 11.2,-48.6 11.8,-49.4 M14.6,-46.2 C15,-47.4 15.4,-48.6 15.2,-49.6');
  const SACK_CORD = P('M6.8,-45 C9.4,-44 13.4,-44 16,-45.2 M7.2,-46 C9.6,-45.2 13.2,-45.2 15.6,-46.2');
  const SACK_FOLD = P('M8.4,-44.4 C4.6,-39 3.4,-31 4.6,-23 M11.4,-44.6 C10.8,-37.6 11.4,-30.6 13,-23.4 M14.8,-44.4 C18.4,-39.6 20.4,-33.6 20.8,-26.6 M3.2,-38.6 C1.8,-34 1.8,-29 3,-25');
  /* --- Санта --- */
  const COAT = P('M17.6,-15 C16.2,-25 17,-37.6 24.8,-41.8 C28.8,-43.6 33.6,-42.6 36.2,-39.6 C39.8,-35.8 42.6,-29.6 42.4,-21 L42,-15 Z');
  const COAT_TRIM = P('M35.4,-40.4 C39.2,-36.6 41.8,-30.4 41.6,-21 L41.4,-15 L38.4,-15 L38.6,-21 C38.8,-29.4 36.8,-34.8 33.4,-38.8 Z');
  const BELT = P('M16.6,-26.4 L41.8,-27.4 L41.8,-30 L16.8,-29 Z');
  const COAT_HATCH = P('M19.4,-25 C19.2,-30 20.2,-34.6 23,-38 M21.4,-24.6 C21.4,-29.4 22.2,-33.6 24.6,-37 M23.4,-24.4 C23.6,-28.6 24.2,-32 26.2,-35.2');
  const FACE = P('M30.9,-49.2 C30.9,-51.9 33,-53.8 35.6,-53.8 C38.3,-53.8 40.3,-51.8 40.3,-49.2 C40.3,-46.5 38.2,-44.6 35.6,-44.6 C33,-44.6 30.9,-46.5 30.9,-49.2 Z');
  const HAIR = P('M31.8,-51.6 C29.4,-51.2 28.2,-48.4 29.4,-45.2 C30.2,-46.8 31,-48 32.4,-48.6 Z');
  const BEARD = P('M31.4,-51 C30,-46.6 29.6,-41.6 31.6,-38.2 C32.8,-36.6 34.4,-36.2 35.4,-36.8 C36.2,-35.4 38.2,-35.2 39.4,-36.4 '
    + 'C40.8,-37.8 41.4,-40 40.8,-41.8 C41.4,-43.6 40.8,-45.4 39.6,-46.4 C38.4,-46 37,-46.4 36,-47.2 C35,-48 34,-49.4 33.6,-51 Z');
  const BEARD_LOCK = P('M32.2,-46.4 C31.6,-43.4 32.2,-40.6 33.8,-38.6 M35,-45 C34.8,-42.4 35.6,-39.8 37,-38 M37.8,-44.6 C38,-42.4 38.6,-40.8 39.6,-39.6');
  const MOUST = P('M40.8,-47.6 C39.8,-45.6 37.2,-45.2 35.6,-46.6 C37,-46.4 38.8,-46.8 40,-48 Z');
  const NOSE_S = P('M39.6,-50 C40.6,-50.6 42,-50 41.8,-48.8 C41.6,-47.8 40.4,-47.6 39.8,-48');
  const BROW = P('M36,-50.8 C36.8,-51.5 38,-51.5 38.8,-50.8');
  /* колпак: отворот (белый мех) — неподвижен относительно головы; конус и хвост с помпоном — каждый кадр */
  const BRIM = P('M30,-51.6 C29.4,-53.6 30.6,-55 32.6,-55.2 L37.8,-55.8 C39.8,-56 41,-54.8 40.6,-53.2 C40.2,-52 39,-51.8 37.8,-52 '
    + 'L32.2,-51.4 C31.2,-51.2 30.4,-51 30,-51.6 Z');
  const SHOULDER = [30.6, -39.4];
  /* --- олень (своя система; масштаб RS) --- */
  const DEER = P('M-12,-6.4 C-6,-7.6 3,-8.4 8.6,-7.2 C12,-8.8 16.6,-11.6 20.6,-14.4 C21.8,-15.6 23,-16.2 24.6,-16 '
    + 'C27.6,-15.6 31.6,-13.4 34.6,-11.4 C35.8,-10.6 35.4,-8.6 33.8,-8.4 C31.6,-8 29,-8.4 27,-9 '
    + 'C24.4,-8.4 21.8,-6 20.2,-3.4 C18.8,-1.2 17.8,0.8 16.2,3.2 C14.6,6 10.8,7.6 6.4,7.2 '
    + 'C1.4,6.8 -3.6,5.6 -8.4,6.2 C-11.6,6.6 -15.2,5.8 -16.8,2.8 C-18.2,-0.4 -16.6,-5.4 -12,-6.4 Z');
  const DEER_TAIL = P('M-14.6,-5 C-16.8,-6.2 -18.4,-7.4 -18.4,-8.8 C-16.8,-8.6 -15.4,-7.4 -13.8,-6 Z');
  const DEER_EAR = P('M22.6,-15.2 C20.4,-17.4 18.4,-17.8 17.2,-17.2 C18.4,-15.6 20.4,-14.4 22,-14.4 Z');
  const DEER_EAR_FAR = P('M24,-15.8 C23.2,-18.4 21.8,-19.6 20.8,-19.6 C21.2,-17.6 22.2,-16.2 23.2,-15.4 Z');
  const ANTLER = P('M23,-16 C22.2,-20.2 20,-24 16.6,-26.4 C14.8,-27.7 13,-28.4 11.2,-28.4 '
    + 'M22.2,-19.2 C23.8,-19.8 25.2,-21 26,-22.8 M20.2,-22.8 C21.4,-24.8 21.8,-27 21.4,-29.2 '
    + 'M17,-26 C17.8,-28.2 17.8,-30.4 17,-32.4 M13.4,-28.2 C13.2,-30 12.4,-31.4 11.2,-32.4 M22.8,-17.4 C24.2,-17.4 25.6,-18 26.6,-19');
  const DEER_HATCH = P('M-9,5.6 L-6.6,1.8 M-6.6,5.8 L-4.2,2 M-4.2,6 L-1.8,2.2 M-1.8,6.2 L0.6,2.4 M0.6,6.4 L3,2.6 M3,6.8 L5.4,3 M5.4,7 L7.6,3.6 M7.8,7 L9.6,4.2 '
    + 'M-15.4,1.8 C-14.6,-0.4 -14.2,-2.2 -14.4,-3.8 M-13.6,3.8 C-12.6,1.2 -12.2,-1 -12.4,-2.8 '
    + 'M18.4,-4.4 C17.6,-2.6 17,-0.8 16.8,1 M20.6,-6.8 C19.8,-5.6 19.2,-4.4 18.8,-3');
  const MANE = P('M23.4,-7.8 C22.6,-6.6 22.4,-5.4 22.8,-4.2 M21.8,-5.2 C20.8,-4 20.6,-2.8 21,-1.6 M20.2,-2.2 C19.2,-1.2 19,0 19.4,1.2');
  const CLOTH = P('M-7.6,-6.8 C-2.6,-7.8 2.6,-8 6.6,-7.2 L6,1.4 C5,2.4 4,2.4 3.2,1.6 C2.4,2.6 1.2,2.6 0.4,1.8 C-0.4,2.8 -1.8,2.8 -2.6,1.8 '
    + 'C-3.4,2.8 -4.8,2.8 -5.6,1.8 C-6.4,2.4 -7.2,2.2 -7.4,1.4 Z');
  const CLOTH_TRIM = P('M-6.2,-5.6 C-2.2,-6.4 2,-6.6 5.2,-6 L4.8,0 M-6.2,-5.6 L-6,0.2');
  const COLLAR = P('M10.2,-8.4 C13,-5.8 15.6,-2.4 17,1 L14.6,2.2 C13.4,-0.8 11,-4 8.2,-6.4 Z');
  const BRIDLE = P('M31.6,-13 L30,-8.4 M25.8,-15.4 L27.6,-9');
  const BELLS = [[12.6, -2.4], [14.6, 0.6], [10.6, -5]];
  const LEG = {   // крепление (передние — плечо, задние — бедро; внутри корпуса), длины звеньев, ширина у корпуса, у колена, ниже
    f: { at: [11.2, 3.4], l: [8.6, 8.2, 1.8], w: [4, 1.9, 1.05] },
    h: { at: [-12.2, 2], l: [10.2, 8.4, 1.8], w: [5.2, 2.1, 1.05] },
  };
  /* позы галопа: углы от вертикали вниз (+ — вперёд); E — ноги в полёте врозь, G — собраны под корпусом */
  const POSE = {
    f: { E: [1.0, 1.28, 1.6], G: [0.22, -1.85, -2.45] },
    h: { E: [-0.9, -1.32, -1.6], G: [0.5, 0.3, 0.85] },
  };
  /* точки упряжи в системе оленя */
  const D_BIT = [30.6, -9.4], D_COLLAR = [14.8, -1];

  /* ---------- холст-заготовка: единицы → пиксели экрана (k = масштаб · DPR), начало — по целому пикселю ---------- */
  const sprite = (k, x0, y0, x1, y1, paint) => {
    const ox = Math.floor(x0 * k), oy = Math.floor(y0 * k);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(x1 * k) - ox); c.height = Math.max(1, Math.ceil(y1 * k) - oy);
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -ox, -oy); g.lineCap = 'round'; g.lineJoin = 'round';
    paint(g);
    return { c, x: ox / k, y: oy / k, w: c.width / k, h: c.height / k };
  };
  const fillStroke = (g, p, fill, lw, col) => { g.fillStyle = fill; if (p) g.fill(p); else g.fill(); g.lineWidth = lw; g.strokeStyle = col || INK; if (p) g.stroke(p); else g.stroke(); };
  const hatch = (g, clip, p, lw, a, col) => { g.save(); g.clip(clip); g.globalAlpha = a; g.lineWidth = lw; g.strokeStyle = col || INK; g.stroke(p); g.restore(); };

  /* сани, мешок, Санта без колпака и руки. px — толщина основной линии в пикселях экрана, u — сколько пикселей в единице */
  const paintSleigh = (g, u) => {
    const L = 1.2 / u, Lt = 0.62 / u, K = KO / u;
    // просвет: белая обводка общего силуэта, под всем рисунком
    g.strokeStyle = PAPER; g.lineWidth = L + K;
    for (const p of [SACK, SACK_LIP, COAT, HAIR, FACE, BEARD, SL_BODY]) g.stroke(p);
    g.lineWidth = L * 1.3 + K; g.stroke(SL_RUN); g.lineWidth = L * 0.95 + K; g.stroke(SL_STRUT);
    g.save(); g.translate(11.4, -50.6); g.rotate(-0.22); g.lineWidth = L + K; g.strokeRect(-4.2, -6.4, 8.2, 7.8); g.restore();
    // мешок за спиной — тёмно-зелёный, складки светлой гравировкой
    fillStroke(g, SACK, PINE, L);
    hatch(g, SACK, SACK_FOLD, 0.7 / u, 0.38, PAPER);
    // подарок в мешке: белая коробка с лентой и бантом
    g.fillStyle = PINE2; g.fill(SACK_MOUTH);
    g.save(); g.translate(11.4, -50.6); g.rotate(-0.22);
    const box = P('M-4.2,-6.4 L4,-6.4 L4,1.4 L-4.2,1.4 Z');
    fillStroke(g, box, PAPER, L * 0.92);
    g.lineWidth = Lt * 1.5; g.strokeStyle = WINE; g.beginPath(); g.moveTo(-0.1, -6.4); g.lineTo(-0.1, 1.4); g.moveTo(-4.2, -2.6); g.lineTo(4, -2.6); g.stroke();
    g.fillStyle = PAPER; g.strokeStyle = WINE; g.lineWidth = Lt * 1.3;
    const bow = P('M-0.1,-6.4 C-2.4,-9.4 -4.6,-8.6 -3.8,-7.2 C-3.2,-6.4 -1.4,-6.3 -0.1,-6.4 C1.6,-9.2 3.8,-8.6 3.2,-7.2 C2.6,-6.4 1.2,-6.3 -0.1,-6.4 Z');
    g.fill(bow); g.stroke(bow);
    g.restore();
    fillStroke(g, SACK_LIP, PINE, L);
    hatch(g, SACK_LIP, SACK_RUFF, 0.7 / u, 0.4, PAPER);
    g.lineWidth = Lt * 1.5; g.strokeStyle = INK; g.stroke(SACK_CORD);
    // Санта: шуба, отделка, пояс
    fillStroke(g, COAT, WINE, L);
    hatch(g, COAT, COAT_HATCH, Lt, 0.55, INK);
    g.save(); g.clip(COAT); g.fillStyle = INK; g.fill(BELT); g.restore();
    fillStroke(g, COAT_TRIM, PAPER, L * 0.9);
    g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = Lt * 1.3; g.beginPath(); g.rect(37.2, -30.4, 3, 3.4); g.fill(); g.stroke();
    // голова: волосы, лицо, борода, усы, нос, бровь, глаз
    fillStroke(g, HAIR, PAPER, L * 0.9);
    fillStroke(g, FACE, PAPER, L);
    fillStroke(g, BEARD, PAPER, L);
    g.lineWidth = Lt; g.globalAlpha = 0.7; g.stroke(BEARD_LOCK); g.globalAlpha = 1;
    fillStroke(g, MOUST, PAPER, L * 0.85);
    g.fillStyle = PAPER; g.fill(NOSE_S); g.lineWidth = L * 0.85; g.stroke(NOSE_S);
    g.lineWidth = Lt * 1.6; g.stroke(BROW);
    g.fillStyle = INK; g.beginPath(); g.ellipse(37.4, -49.6, 0.62, 0.8, 0, 0, TAU); g.fill();
    g.globalAlpha = 0.18; g.fillStyle = WINE; g.beginPath(); g.arc(38.4, -48.1, 1.3, 0, TAU); g.fill(); g.globalAlpha = 1;   // румянец
    // сани поверх Санты: борт закрывает ноги
    fillStroke(g, SL_BODY, PAPER, L);
    const low = P('M0,-8 L66,-8 L66,-15.4 L0,-15.4 Z');   // штриховка тени у днища, по борту
    g.save(); g.clip(SL_BODY); g.clip(low); g.globalAlpha = 0.42; g.lineWidth = Lt; g.strokeStyle = INK; g.beginPath();
    for (let x = 2; x < 68; x += 2.1) { g.moveTo(x, -7.6); g.lineTo(x + 3, -13.4); }
    g.stroke(); g.restore();
    g.lineWidth = Lt * 1.5; g.strokeStyle = INK; g.stroke(SL_ORN);
    // снежинка-медальон на борту (тонкой бордовой линией)
    g.save(); g.translate(33.6, -12.8); g.strokeStyle = WINE; g.lineWidth = Lt * 1.3; g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 6, c = Math.cos(a), s2 = Math.sin(a);
      g.moveTo(0, 0); g.lineTo(c * 3.3, s2 * 3.3);
      for (const sd of [-1, 1]) { const a2 = a + sd * 0.8; g.moveTo(c * 1.9, s2 * 1.9); g.lineTo(c * 1.9 + Math.cos(a2) * 1.1, s2 * 1.9 + Math.sin(a2) * 1.1); }
    }
    g.stroke(); g.restore();
    g.lineWidth = L * 0.95; g.stroke(SL_STRUT);
    g.lineWidth = L * 1.3; g.stroke(SL_RUN);
    g.lineWidth = Lt; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(4.6, -1.5); g.lineTo(59, -1.5); g.stroke(); g.globalAlpha = 1;   // второй край полоза
  };

  /* просвет оленя: белый силуэт чуть шире контура — кладётся под ноги и тело */
  const paintDeerKO = (g, u) => {
    const L = 1.2 / u, K = KO / u;
    g.strokeStyle = PAPER; g.fillStyle = PAPER; g.fill(DEER);
    g.lineWidth = L + K; for (const p of [DEER, DEER_TAIL, DEER_EAR, DEER_EAR_FAR]) g.stroke(p);
    g.lineWidth = L * 1.12 + K; g.stroke(ANTLER);
    g.save(); g.translate(1.8, -0.9); g.lineWidth = L * 1.05 + K; g.stroke(ANTLER); g.restore();
  };
  /* олень без ног; у всех оленей одинаковый маленький чёрный нос (красный нос вожака — отсылка к известному персонажу, не берём) */
  const paintDeer = (g, u) => {
    const L = 1.2 / u, Lt = 0.6 / u;
    // дальние рог и ухо — серым, за головой
    g.save(); g.translate(1.8, -0.9); g.lineWidth = L * 1.05; g.strokeStyle = INK2; g.stroke(ANTLER); g.restore();
    fillStroke(g, DEER_EAR_FAR, PAPER2, L * 0.85, INK2);
    fillStroke(g, DEER_TAIL, PAPER, L * 0.9);
    fillStroke(g, DEER, PAPER, L);
    hatch(g, DEER, DEER_HATCH, Lt, 0.6);
    g.lineWidth = Lt; g.globalAlpha = 0.75; g.strokeStyle = INK; g.stroke(MANE); g.globalAlpha = 1;
    // попона: тёмно-зелёная, белая строчка; ошейник: бордовый, белые бубенцы
    fillStroke(g, CLOTH, PINE, L * 0.95);
    g.lineWidth = Lt * 1.1; g.strokeStyle = PAPER; g.globalAlpha = 0.8; g.stroke(CLOTH_TRIM); g.globalAlpha = 1;
    fillStroke(g, COLLAR, WINE, L * 0.9);
    for (const [x, y] of BELLS) { g.beginPath(); g.arc(x - 0.4, y + 1.3, 0.82, 0, TAU); fillStroke(g, undefined, PAPER, Lt * 1.2); }
    g.lineWidth = Lt * 1.3; g.strokeStyle = INK; g.stroke(BRIDLE);
    fillStroke(g, DEER_EAR, PAPER, L * 0.9);
    g.lineWidth = L * 1.12; g.strokeStyle = INK; g.stroke(ANTLER);
    g.fillStyle = INK; g.beginPath(); g.arc(27.4, -13.4, 0.72, 0, TAU); g.fill();
    g.beginPath(); g.arc(34.9, -10.1, 0.62, 0, TAU); g.fillStyle = INK; g.fill();
  };

  /* ---------- то, что двигается каждый кадр (рисуем в системе своей части) ---------- */
  /* нога: бедро/предплечье — сужающаяся полоса с белой серединой, ниже — тонкая тёмная кость и копыто */
  const legPts = (k, b, far, out) => {
    const L = LEG[k], E = POSE[k].E, G = POSE[k].G;
    let x = L.at[0] - (far ? 1.6 : 0), y = L.at[1] - (far ? 0.8 : 0);
    out[0] = x; out[1] = y;
    for (let i = 0; i < 3; i++) {
      const a = lerp(E[i], G[i], b);
      x += Math.sin(a) * L.l[i]; y += Math.cos(a) * L.l[i];
      out[2 + i * 2] = x; out[3 + i * 2] = y;
    }
    return out;
  };
  const LP = new Float32Array(8);
  const taper = (g, ax, ay, bx, by, wa, wb) => {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.moveTo(ax + nx * wa, ay + ny * wa); g.lineTo(bx + nx * wb, by + ny * wb);
    g.arc(bx, by, wb, Math.atan2(ny, nx), Math.atan2(-ny, -nx), dx * ny - dy * nx > 0);
    g.lineTo(ax - nx * wa, ay - ny * wa);
    g.arc(ax, ay, wa, Math.atan2(-ny, -nx), Math.atan2(ny, nx), dx * ny - dy * nx > 0);
    g.closePath();
  };
  const drawLeg = (g, k, b, far, L, K) => {
    const p = legPts(k, b, far, LP), W = LEG[k].w, col = far ? INK2 : INK;
    // просвет вокруг ноги
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = PAPER; g.lineWidth = W[2] * 1.55 + K;
    g.beginPath(); g.moveTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.lineTo(p[6], p[7]); g.stroke();
    g.beginPath(); taper(g, p[0], p[1], p[2], p[3], W[0] / 2 + L + K / 2, W[1] / 2 + L + K / 2); g.fillStyle = PAPER; g.fill();
    // нижнее звено — тонкое тёмное, копыто чуть шире
    g.lineCap = 'round'; g.strokeStyle = col;
    g.lineWidth = W[2]; g.beginPath(); g.moveTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.stroke();
    g.lineWidth = W[2] * 1.55; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p[4], p[5]); g.lineTo(p[6], p[7]); g.stroke();
    g.lineCap = 'round';
    // верхнее звено (бедро, предплечье): контур и белая середина; верх уходит под корпус
    g.beginPath(); taper(g, p[0], p[1], p[2], p[3], W[0] / 2 + L, W[1] / 2 + L); g.fillStyle = col; g.fill();
    g.beginPath(); taper(g, p[0], p[1], p[2], p[3], W[0] / 2, W[1] / 2); g.fillStyle = far ? PAPER2 : PAPER; g.fill();
  };
  /* колпак: конус и хвост с помпоном (fl — взмах хвоста, рад) */
  const HT = new Float32Array(40);
  const drawHat = (g, fl, L) => {
    const c0x = 35, c0y = -62, ang = Math.PI - 0.62 + fl, len = 10.4;
    const tx = c0x + Math.cos(ang) * len, ty = c0y + Math.sin(ang) * len;
    const qx = c0x - 4.6, qy = c0y - 3.4 + fl * 2;   // хвост сперва уходит назад-вверх, потом свисает
    const N = 9;
    for (let i = 0; i <= N; i++) {
      const t = i / N, it = 1 - t;
      const x = it * it * c0x + 2 * it * t * qx + t * t * tx, y = it * it * c0y + 2 * it * t * qy + t * t * ty;
      const dx = 2 * it * (qx - c0x) + 2 * t * (tx - qx), dy = 2 * it * (qy - c0y) + 2 * t * (ty - qy), l = Math.hypot(dx, dy) || 1;
      const w = lerp(2.1, 0.7, t);
      HT[i * 4] = x - (dy / l) * w; HT[i * 4 + 1] = y + (dx / l) * w; HT[i * 4 + 2] = x + (dy / l) * w; HT[i * 4 + 3] = y - (dx / l) * w;
    }
    g.beginPath();
    g.moveTo(31.2, -54.2);
    g.bezierCurveTo(30.8, -57.8, 31.6, -61, HT[2], HT[3]);
    for (let i = 1; i <= N; i++) g.lineTo(HT[i * 4 + 2], HT[i * 4 + 3]);
    for (let i = N; i >= 0; i--) g.lineTo(HT[i * 4], HT[i * 4 + 1]);
    g.bezierCurveTo(38.4, -61.6, 39.4, -58.4, 38.8, -55);
    g.closePath();
    g.lineWidth = L + KO / S; g.strokeStyle = PAPER; g.stroke();
    g.fillStyle = WINE; g.fill(); g.lineWidth = L; g.strokeStyle = INK; g.stroke();
    g.globalAlpha = 0.45; g.lineWidth = L * 0.5; g.beginPath();   // штрих тени на конусе
    g.moveTo(32.6, -54.4); g.quadraticCurveTo(32.4, -58.4, 33.8, -61); g.moveTo(34.4, -54.6); g.quadraticCurveTo(34.2, -58, 35.2, -60.6); g.stroke(); g.globalAlpha = 1;
    fillStroke(g, BRIM, PAPER, L);
    g.beginPath(); g.arc(tx, ty, 2.3, 0, TAU); g.lineWidth = L + KO / S; g.strokeStyle = PAPER; g.stroke(); fillStroke(g, undefined, PAPER, L);
    g.lineWidth = L * 0.55; g.beginPath(); g.arc(tx + 0.3, ty + 0.3, 1.1, 0.4, 2.4); g.stroke();
  };
  /* рука в рукаве: держит вожжи (w = 0) или машет (w = 1, osc — взмах кисти) */
  const ARM = { ex: 0, ey: 0, hx: 0, hy: 0 };
  const drawArm = (g, w, osc, L) => {
    const [sx, sy] = SHOULDER;
    const ex = lerp(36.2, 41.4, w), ey = lerp(-33.4, -37.6, w);
    const ha = lerp(Math.atan2(-0.2, 7.4), -1.02 + osc, w), hl = lerp(7.4, 8.2, w);
    const hx = ex + Math.cos(ha) * hl, hy = ey + Math.sin(ha) * hl;
    const cx = ex + Math.cos(ha) * hl * 0.74, cy = ey + Math.sin(ha) * hl * 0.74;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(cx, cy);
    g.strokeStyle = INK; g.lineWidth = 4.8 + L * 2; g.stroke(); g.strokeStyle = WINE; g.lineWidth = 4.8; g.stroke();
    // штрих тени по низу рукава
    g.globalAlpha = 0.5; g.lineWidth = L * 0.5; g.strokeStyle = INK; g.beginPath(); g.moveTo(sx + 1.2, sy + 1.6); g.lineTo(ex - 0.2, ey + 1.6); g.stroke(); g.globalAlpha = 1;
    // белая манжета
    const mx = ex + Math.cos(ha) * hl * 0.9, my = ey + Math.sin(ha) * hl * 0.9;
    g.lineCap = 'butt'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(mx, my);
    g.strokeStyle = INK; g.lineWidth = 5.4 + L * 2; g.stroke(); g.strokeStyle = PAPER; g.lineWidth = 5.4; g.stroke();
    g.lineCap = 'round';
    // варежка
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx, hy, 2.1, 1.75, ha, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx + Math.cos(ha - 1.4) * 1.7, hy + Math.sin(ha - 1.4) * 1.7, 0.85, 0, TAU); g.fill();
    ARM.hx = hx; ARM.hy = hy;
  };

  /* ---------- искры: заготовки (звёздочка, снежинка, точка) ---------- */
  let SPARK = null;
  const makeSparks = (dpr) => {
    const star = (r, col) => sprite(dpr, -r - 1, -r - 1, r + 1, r + 1, (g) => {
      g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0); g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0); g.quadraticCurveTo(0, 0, 0, -r);
      g.fillStyle = col; g.fill();
    });
    const flake = (r) => sprite(dpr, -r - 1, -r - 1, r + 1, r + 1, (g) => {
      g.strokeStyle = INK; g.lineWidth = 0.8; g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), b = r * 0.56, tl = r * 0.32;
        g.moveTo(0, 0); g.lineTo(c * r, s * r);
        for (const sd of [-1, 1]) { const a2 = a + sd * 0.78; g.moveTo(c * b, s * b); g.lineTo(c * b + Math.cos(a2) * tl, s * b + Math.sin(a2) * tl); }
      }
      g.stroke();
    });
    const dot = (r, col) => sprite(dpr, -r - 1, -r - 1, r + 1, r + 1, (g) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = col; g.fill(); });
    SPARK = {
      dpr,
      trail: [star(2.4, INK), star(3.4, INK), star(2.8, WINE), flake(3.2), flake(4), dot(0.9, INK), dot(0.8, INK)],
      burst: [star(3.8, INK), star(5.2, INK), star(4.4, WINE), star(3.6, WINE), flake(5), flake(4), dot(1.6, WINE), dot(1.6, PINE), dot(1.2, INK), star(4, PINE)],
    };
  };

  /* =====================================================================================================
     ПОЛЁТ
     ===================================================================================================== */
  const getHdr = () => document.querySelector('.hdr, .mp-top');
  let cv = null, ctx = null, W = 0, H = 0, DPR = 1, S = 1, phone = true, N = 2;
  let SPR = null, sprKey = '';
  let raf = 0, flying = false, t0 = 0, T = 0;
  let F = null;   // текущий пролёт
  let dirNext = -1;   // первый — справа налево, дальше по очереди
  const parts = [];   // сани и олени: { k: 'sl'|'deer', dx (единицы вдоль упряжки), x, y, th, ph, bob }
  const pool = []; let sparks = [];

  const css = () => {
    if (document.getElementById('ny-santa-css')) return;
    const st = document.createElement('style'); st.id = 'ny-santa-css';
    st.textContent = '.ny-santa{position:absolute;left:0;top:0;pointer-events:none;display:block;contain:strict}'
      + '.ny-santa[hidden]{display:none}@media print{.ny-santa{display:none!important}}';
    document.head.appendChild(st);
  };
  const ensureCanvas = () => {
    if (cv) return;
    css();
    cv = document.createElement('canvas'); cv.className = 'ny-santa'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
    /* слой: ниже шапки (на главной шапка — 60, WhatsApp и кнопка снега — 54; на страницах моделей шапка — 5), но выше снега (3) */
    let z = 50;
    try { const zh = parseInt(getComputedStyle(getHdr()).zIndex, 10); if (zh > 0) z = Math.max(4, Math.min(50, zh - 1)); } catch (e) { /* без шапки — 50 */ }
    cv.style.zIndex = String(z);
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
  };

  /* размеры под экран: телефон — 2 оленя и ~155 px, компьютер — 3 оленя и ~260 px (S0). Перед пролётом размер может
     стать немного меньше — до 0,7 от обычного, если иначе над заголовком не помещается (см. «где лететь») */
  const TEAM = (n) => ({ x0: -3, x1: 106 + (n - 1) * 50 + 30 });   // от задка полоза до носа вожака
  let S0 = 1;
  const SPRS = new Map();   // заготовки по размеру: размер выбирается перед каждым пролётом из четырёх, рисуем один раз
  const setScale = (s) => {
    S = s;
    const key = S.toFixed(4) + '|' + DPR;
    if (key === sprKey) return;
    sprKey = key;
    let spr = SPRS.get(key);
    if (!spr) {
      const k = S * DPR, kd = S * RS * DPR;
      spr = {
        sl: sprite(k, -5.5, -62.5, 81.5, 4.5, (g) => paintSleigh(g, S)),
        deer: sprite(kd, -21, -34.4, 37.6, 9, (g) => paintDeer(g, S * RS)),
        ko: sprite(kd, -22, -35.6, 38.8, 10, (g) => paintDeerKO(g, S * RS)),
      };
      if (SPRS.size >= 6) SPRS.clear();
      SPRS.set(key, spr);
    }
    SPR = spr;
  };
  const layout = () => {
    W = document.documentElement.clientWidth || window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    phone = W < 600; N = phone ? 2 : 3;
    const tw = phone ? clamp(W * 0.4, 140, 165) : clamp(W * 0.18, 220, 275);
    const tm = TEAM(N); S0 = tw / (tm.x1 - tm.x0);
    if (!SPARK || SPARK.dpr !== DPR) makeSparks(DPR);
    setScale(S0);
    team(N);
  };
  const team = (n) => {
    N = n; parts.length = 0;
    parts.push({ k: 'sl', dx: 0, x: 0, y: 0, th: 0, ph: 0, bob: 0 });
    for (let i = 0; i < N; i++) parts.push({ k: 'deer', dx: 106 + i * 50, x: 0, y: 0, th: 0, ph: rnd(0, TAU), bob: 0 });
  };

  /* дуга полёта: y(x) полоза саней в пикселях окна. c — высота в середине экрана; A — насколько ниже края дуги (пологая
     арка: к краям экрана упряжка опускается, над серединой — выше всего); Cl — набор высоты: вход ниже выхода на Cl */
  const pY = (x, c, A, Cl, dir, p) => {
    const u = x / W;
    if (!(p > 1)) return c + A * (1 - Math.sin(Math.PI * clamp(u, -0.35, 1.35))) + Cl * (dir > 0 ? 1 - u : u);
    /* p = 2, 3 — «арка с ровным верхом»: над серединой (над заголовком) ровно, опускается только у краёв экрана, где текста
       нет (у шаров). Подъём к концу — вход опускается глубже выхода на Cl */
    const h = Math.pow(1 - Math.sin(Math.PI * clamp(u, -0.1, 1.1)), p);
    return c + ((dir > 0 ? u < 0.5 : u > 0.5) ? A + Cl : A) * h;
  };
  const pathY = (x) => pY(x, F.c, F.A, F.Cl, F.dir, F.p);

  /* ---------- где лететь ----------
     1 декабря (ночь), владелец: «санта слишком низко летает». Санта летит «по небу» — в верхней части окна, сразу под
     гирляндой; правило — «как можно выше, из подходящих», а не «где меньше всего текста по всему экрану».
     Перед пролётом смотрим, что лежит от гирлянды до ~34 % окна под шапкой: каждая строка текста — своим прямоугольником
     (у крупных — по самим буквам, без пустоты строки), кнопки, рисунки, фото. Крупные заголовки (H1, H2 и всё от 22 px)
     и кнопки упряжка не закрывает, если есть другой высокий просвет; рисунки категорий и подписи к ним (ссылка с рисунком)
     — тоже, рамка рисунка — по самим линиям, с запасом 3 px; обычный текст — по возможности; прочие рисунки и значки —
     лучше нет; фото и маленькие строки (поздравление «С наступающим 2027») — можно. Холсты (снег, гирлянда, шары) не считаются:
     Санта пролетает перед шарами. Проверяется весь путь упряжки по дуге — по столбцам экрана (6 px на телефоне, до 24 px
     на большом экране): края дуги могут опускаться там, где текста нет (у шаров по бокам заголовка на главной).
     Если просвет над заголовком мал, Санта немного меньше (0,9 / 0,8 / 0,7 обычного размера) и меньше покачивается.
     Обход страницы — один раз за пролёт, внутрь блоков вне зоны не заходит; подбор — несколько миллисекунд. */
  const HARD = 300;                    // вес крупного заголовка и кнопки: задеть их хоть краем — как опуститься на сотни px
  const LAMBDA = 0.7;                  // «цена» каждого пикселя ниже верхней границы зоны (по самой высокой точке упряжки)
  const HIT = 500;                     // задеть крупный заголовок или кнопку: дороже, чем опуститься до низа зоны или уменьшить Санту
  const OB = [];                       // препятствия: x0, y0, x1, y1, вес — подряд
  let rng = null, mctx = null;
  const INK_M = new Map();
  /* где у строки этого шрифта буквы, относительно её прямоугольника: по 'Мбйё' (верх) и 'ру' (низ) */
  const inkOf = (el) => {
    const cs = getComputedStyle(el), f = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    if (INK_M.has(f)) return INK_M.get(f);
    let m = null;
    try {
      mctx = mctx || document.createElement('canvas').getContext('2d');
      mctx.font = f; const a = mctx.measureText('Мбйё'), d = mctx.measureText('ру');
      if (a.fontBoundingBoxAscent > 0 && a.actualBoundingBoxAscent > 0) m = { fa: a.fontBoundingBoxAscent, fd: a.fontBoundingBoxDescent, ia: a.actualBoundingBoxAscent, id: d.actualBoundingBoxDescent };
    } catch (e) { /* старый браузер — строка целиком */ }
    INK_M.set(f, m);
    return m;
  };
  const isBtn = (c, tg) => tg === 'BUTTON' || tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA' || c.getAttribute('role') === 'button'
    || (typeof c.className === 'string' && /(^|[\s_-])btn/.test(c.className));
  const scan = (el, w, y0, y1) => {
    for (let c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) {
        if (!/\S/.test(c.data)) continue;
        const pe = c.parentNode;
        let tw = w, m = null;
        if (w < HARD) { const fs = parseFloat(getComputedStyle(pe).fontSize) || 16; tw = fs >= 22 ? HARD : fs < 14 ? w * 0.5 : w; }
        if (tw >= HARD) m = inkOf(pe);
        rng.selectNodeContents(c);
        const rs = rng.getClientRects();
        for (let i = 0; i < rs.length; i++) {
          const b = rs[i];
          if (b.height <= 2 || b.width <= 2 || b.bottom <= y0 || b.top >= y1 || b.right <= 0 || b.left >= W) continue;
          let t = b.top, d = b.bottom;
          if (m) { const base = b.top + (b.height + m.fa - m.fd) / 2; t = Math.max(t, base - m.ia - 1); d = Math.min(d, base + m.id + 1); }
          OB.push(b.left, t, b.right, d, tw);
        }
      } else if (c.nodeType === 1) {
        const tg = c.tagName.toUpperCase();
        if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'NOSCRIPT' || tg === 'TEMPLATE' || tg === 'CANVAS' || tg === 'DIALOG') continue;
        const b = c.getBoundingClientRect();
        if (!b.width && !b.height) { if (getComputedStyle(c).display === 'contents') scan(c, w, y0, y1); continue; }
        if (b.bottom <= y0 || b.top >= y1 || b.right <= 0 || b.left >= W) continue;   // целиком вне зоны — внутрь не идём
        if (tg === 'IMG' || tg === 'VIDEO' || tg === 'IFRAME' || tg === 'PICTURE') { OB.push(b.left, b.top, b.right, b.bottom, 0.04); continue; }   // фото — можно
        if (tg === 'SVG') {
          if (w >= HARD && b.width >= 40) {   // рисунок-ссылка (рисунки категорий на главной) — нельзя; рамка по самим линиям
            let x0 = 1e9, t = 1e9, x1 = -1e9, d = -1e9;
            const sh = c.querySelectorAll('path,rect,ellipse,circle,line,polyline,polygon');
            for (let i = 0; i < sh.length; i++) {
              const q = sh[i].getBoundingClientRect();
              if (!q.width && !q.height) continue;
              if (q.left < x0) x0 = q.left; if (q.top < t) t = q.top; if (q.right > x1) x1 = q.right; if (q.bottom > d) d = q.bottom;
            }
            if (x1 < x0) { x0 = b.left; t = b.top; x1 = b.right; d = b.bottom; }
            OB.push(x0 - 3, t - 3, x1 + 3, d + 3, HARD);
          } else OB.push(b.left, b.top, b.right, b.bottom, 0.6);   // прочие рисунки и значки — лучше не закрывать
          continue;
        }
        if (b.width <= 2 || b.height <= 2) continue;   // текст «только для чтения с экрана»
        let cw = w;
        if (isBtn(c, tg)) { OB.push(b.left, b.top, b.right, b.bottom, HARD); cw = HARD; }
        else if (tg === 'H1' || tg === 'H2') cw = HARD;
        else if (tg === 'A' && cw < HARD) { const sv = c.querySelector('svg'); if (sv && sv.getBoundingClientRect().width >= 40) cw = HARD; }   // плитка «рисунок + подпись» (категории)
        else if (/^H[3-6]$/.test(tg)) cw = Math.max(w, 2);
        scan(c, cw, y0, y1);
      }
    }
  };
  /* верх зоны: под шапкой и под лампочками гирлянды (они висят на ~26 px ниже шапки на телефоне и ~32 px на компьютере —
     провис провода и сама лампочка, js/winter.js); шапка спрятана при прокрутке — место под неё всё равно оставляем */
  const zoneTop = () => {
    const hdr = getHdr();
    let y = hdr ? Math.max(hdr.offsetHeight, hdr.getBoundingClientRect().bottom) : 0;
    const gl = hdr && hdr.querySelector('.ny-garland');
    y += gl ? (gl.getBoundingClientRect().width < 600 ? 26 : 32) + 2 : 8;
    return Math.round(y);
  };
  /* Путь упряжки по столбцам экрана. Для размера s заранее считаем дугу в точках, где может оказаться рисунок, накрывающий
     столбец (по 5 точек на сани и на оленя): арка AF и подъём CF. Дальше любая дуга (A, Cl) — только сложения, без синусов */
  let TE = null, BE = null;
  const prep = (s, dir, cw, nc, p) => {
    const ks = KO + 0.5, ext = [[-4 * s - ks, 80 * s + ks], [-33 * RS * s - ks, 38 * RS * s + ks]];
    const AF = new Float32Array(nc * 10), CF = new Float32Array(nc * 10);
    for (let i = 0; i < nc; i++) {
      const xa = i * cw, xb = Math.min(W, xa + cw);
      for (let e = 0; e < 2; e++) {
        const e0 = dir > 0 ? ext[e][0] : -ext[e][1], e1 = dir > 0 ? ext[e][1] : -ext[e][0], lo = xa - e1, hi = xb - e0;
        for (let j = 0; j <= 4; j++) { const x = lo + ((hi - lo) * j) / 4, q = i * 10 + e * 5 + j; AF[q] = pY(x, 0, 1, 0, dir, p); CF[q] = pY(x, 0, 0, 1, dir, p); }
      }
    }
    return { s, AF, CF };
  };
  /* верх и низ рисунка в каждом столбце за весь пролёт (без сдвига c) */
  const envelope = (P, bk, A, Cl, nc) => {
    const s = P.s, ks = KO + 0.5, bob = 2.4 * s * bk, AF = P.AF, CF = P.CF;
    const st = -66 * s - ks - bob, sb = 3 * s + ks + bob, dt = -26 * s - 35 * RS * s - ks - s, db = -26 * s + 22 * RS * s + ks + 0.6 * s;
    for (let i = 0; i < nc; i++) {
      let t = 1e9, b = -1e9;
      for (let j = 0; j < 10; j++) {
        const q = i * 10 + j, y = A * AF[q] + Cl * CF[q], yt = y + (j < 5 ? st : dt), yb = y + (j < 5 ? sb : db);
        if (yt < t) t = yt; if (yb > b) b = yb;
      }
      TE[i] = t; BE[i] = b;
    }
  };
  const plan = (dir) => {
    const hdr = getHdr(), yMin = zoneTop(), hdrB = hdr ? hdr.offsetHeight : 0;
    /* низ зоны: верхние ~34 % окна под шапкой (до кнопок под пальцем и середины экрана не доходит) */
    const yLim = Math.max(yMin + 75 * S0 + 24, Math.round(hdrB + (H - hdrB) * 0.34));
    OB.length = 0;
    const ts = performance.now();
    try { rng = rng || document.createRange(); scan(document.body, 1, yMin - 2, yLim + 2); } catch (e) { OB.length = 0; }
    const tScan = performance.now() - ts;
    const cw = Math.max(6, W / 80), nc = Math.ceil(W / cw);
    TE = new Float32Array(nc); BE = new Float32Array(nc);
    /* препятствия по столбцам: сперва крупные (раньше видно, что вариант дорогой); для каждого — первый и последний столбец
       и ширина препятствия в каждом своём столбце (в общем массиве CWd с начала base) */
    const no = OB.length / 5, ord = [];
    for (let o = 0; o < no; o++) ord.push(o);
    ord.sort((u, v) => OB[v * 5 + 4] - OB[u * 5 + 4]);
    const OY0 = new Float32Array(no), OY1 = new Float32Array(no), OWt = new Float32Array(no);
    const OC0 = new Int32Array(no), OC1 = new Int32Array(no), OBS = new Int32Array(no), CWd = [];
    ord.forEach((o, r) => {
      const ox0 = OB[o * 5], ox1 = OB[o * 5 + 2], i0 = Math.max(0, Math.floor(ox0 / cw)), i1 = Math.min(nc - 1, Math.floor((ox1 - 0.01) / cw));
      OY0[r] = OB[o * 5 + 1]; OY1[r] = OB[o * 5 + 3]; OWt[r] = OB[o * 5 + 4]; OC0[r] = i0; OC1[r] = i1; OBS[r] = CWd.length - i0;
      for (let i = i0; i <= i1; i++) CWd.push(Math.max(0, Math.min((i + 1) * cw, ox1) - Math.max(i * cw, ox0)));
    });
    /* желаемая дуга: края ниже середины на A, вход ниже выхода на Cl («лёгкий подъём к концу»); немного случая.
       Формы: p = 1 — обычная пологая арка; p = 2, 3 — арка с ровным верхом (над серединой ровно, опускается только у краёв —
       для тесного просвета над заголовком на телефоне); меньше дуга; без дуги — только если иначе никак.
       «Цена» варианта: форма и размер (fixed) + высота самой высокой точки упряжки (LAMBDA за пиксель ниже верха зоны) +
       что закрывает; задеть крупный заголовок или кнопку — HIT, дороже любого другого варианта в зоне.
       Варианты — по fixed: дешевле найденного уже не будет — стоп */
    const Aw = clamp(W * 0.03, 12, 22) * rnd(0.85, 1.1), Cw = clamp(W * 0.015, 6, 12) * rnd(0.7, 1.1);
    const shapes = [];
    for (const k of [1, 0.9, 0.8, 0.7]) for (const bk of [1, 0.35]) {
      const base = 150 * (1 - k) + (bk < 1 ? 3 : 0);
      for (const [A, Cl] of [[Aw, Cw], [Aw, 0], [Aw * 0.4, Cw * 0.5]]) shapes.push({ k, bk, A, Cl, p: 1 });
      for (const p of [2, 3]) for (const [A, Cl] of [[Aw, Cw], [Aw * 0.6, Cw * 0.6], [Aw * 0.35, Cw * 0.5]]) shapes.push({ k, bk, A, Cl, p });
      shapes.push({ k, bk, A: 0, Cl: 0, p: 1, flat: 1 });
      for (let i = shapes.length - 10; i < shapes.length; i++) {
        const q = shapes[i];
        q.fixed = base + 0.35 * (Aw - q.A) + 0.2 * (Cw - q.Cl) + (q.p > 1 ? 0.5 + q.p * 0.5 : 0) + (q.flat ? 4 : 0) + Math.random() * 1.5;
      }
    }
    shapes.sort((u, v) => u.fixed - v.fixed);
    const PS = new Map();
    let best = null, n = 0;
    for (const sh of shapes) {
      if (best && sh.fixed >= best.cost) break;   // упряжка не выше верха зоны — дальше только дороже
      const { k, bk, A, Cl, p: sp } = sh;
      let P = PS.get(k + '|' + sp); if (!P) { P = prep(S0 * k, dir, cw, nc, sp); PS.set(k + '|' + sp, P); }
      envelope(P, bk, A, Cl, nc);
      let cLo = -1e9, cHi = 1e9, tMin = 1e9, bMax = -1e9;
      for (let i = 0; i < nc; i++) { cLo = Math.max(cLo, yMin - TE[i]); cHi = Math.min(cHi, yLim - BE[i]); tMin = Math.min(tMin, TE[i]); bMax = Math.max(bMax, BE[i]); }
      cLo = Math.ceil(cLo);
      if (cHi < cLo) { if (!sh.flat) continue; cHi = cLo; }   // дуга не помещается в зону — следующая форма; ровно не помещается — только самая высокая полоса
      for (let c = cLo, m = 0; c <= cHi && m < 200; c += 3, m++) {
        const lb = sh.fixed + LAMBDA * (tMin + c - yMin);
        if (best && lb >= best.cost) break;   // ниже будет только дороже
        let ov = 0, hard = 0;
        for (let r = 0; r < no; r++) {
          const oy0 = OY0[r] - c, oy1 = OY1[r] - c, ow = OWt[r];
          if (oy0 >= bMax || oy1 <= tMin) continue;
          const i0 = OC0[r], i1 = OC1[r], base = OBS[r];
          let a = 0;
          for (let i = i0; i <= i1; i++) {
            const v = (BE[i] < oy1 ? BE[i] : oy1) - (TE[i] > oy0 ? TE[i] : oy0);
            if (v > 0) a += v * CWd[base + i];
          }
          if (a) { ov += a * ow; if (ow >= HARD) { if (!hard) ov += HIT * W; hard += a; } if (best && lb + ov / W >= best.cost) break; }
        }
        n++;
        const cost = lb + ov / W;
        if (!best || cost < best.cost) best = { cost, k, s: S0 * k, bk, A, Cl, sp, c, hard: hard / W, yMin, yLim, top: tMin + c, bot: bMax + c };
      }
    }
    /* искры следа не опускаются на строки под упряжкой: для каждого столбца — «пол» (верх ближней строки, кнопки или рисунка ниже) */
    const p = best, fl = new Float32Array(nc);
    envelope(PS.get(p.k + '|' + p.sp), p.bk, p.A, p.Cl, nc);
    for (let i = 0; i < nc; i++) fl[i] = H + 50;
    for (let o = 0; o < OB.length; o += 5) {
      if (OB[o + 4] < 0.5) continue;
      const i0 = Math.max(0, Math.floor(OB[o] / cw)), i1 = Math.min(nc - 1, Math.floor((OB[o + 2] - 0.01) / cw));
      for (let i = i0; i <= i1; i++) if (OB[o + 1] >= BE[i] + p.c - 2 && OB[o + 1] - 2 < fl[i]) fl[i] = OB[o + 1] - 2;
    }
    p.floor = fl; p.cw = cw; p.n = n; p.obs = OB.length / 5; p.tScan = tScan;
    return p;
  };

  const start = (dir) => {
    ensureCanvas(); layout();
    const t0p = performance.now();
    const p = plan(dir), tPlan = performance.now() - t0p;
    setScale(p.s);
    if (N > 2 && p.k < 0.85) team(2);   // в тесном просвете Санта мельче — тогда 2 оленя, как на телефоне: упряжка не мельтешит
    const tm = TEAM(N), len = (tm.x1 - tm.x0) * S;
    /* холст — во всю ширину и от верха окна до низа полосы полёта с запасом на искры (ниже Санта не бывает).
       Холст привязан к странице, а не к окну: если листают во время пролёта, Санта уезжает вместе с текстом и не наезжает
       на заголовок, который был под ним; ушёл за край окна — пролёт заканчивается */
    const ch = Math.min(H, Math.ceil(p.bot + 80)), sy = window.pageYOffset || root.scrollTop || 0;
    cv.width = Math.max(1, Math.round(W * DPR)); cv.height = Math.max(1, Math.round(ch * DPR));
    cv.style.width = W + 'px'; cv.style.height = ch + 'px'; cv.style.top = sy + 'px'; cv.style.opacity = '1'; cv.hidden = false;
    const r0 = cv.getBoundingClientRect().top; if (Math.abs(r0) > 0.5) cv.style.top = (sy - r0) + 'px';
    /* скорость прежняя: телефон 5–6 с, планшет 6,5–8 с, компьютер 8–10 с на весь пролёт */
    const dur = phone ? rnd(5, 6) : W < 900 ? rnd(6.5, 8) : rnd(8, 10);
    const m = 30 + 30 * S0;
    F = {
      band: [Math.round(p.top), Math.round(p.bot), Math.round(p.hard * 10) / 10],   // для отладки: верх, низ, «сколько закрыто крупного»
      plan: { k: p.k, S: +p.s.toFixed(3), N, p: p.sp, bk: p.bk, A: Math.round(p.A), Cl: Math.round(p.Cl), c: p.c, cost: Math.round(p.cost * 10) / 10, yMin: p.yMin, yLim: p.yLim, n: p.n, obs: p.obs, ms: +tPlan.toFixed(1), all: +(performance.now() - t0p).toFixed(1), scan: +p.tScan.toFixed(1) },
      dir, c: p.c, A: p.A, Cl: p.Cl, p: p.sp, bk: p.bk, floor: p.floor, cw: p.cw, sy, ch,
      x: dir > 0 ? -len - m : W + len + m, end: dir > 0 ? W + 6 * S + m : -6 * S - m,
      v: (W + 2 * len + 2 * m) / dur, boost: 0, wave: -1, waveEnd: -1, fade: -1, emit: 0, bbox: [0, 0, 0, 0], prev: null,
    };
    for (const q of sparks) pool.push(q); sparks = [];
    flying = true; T = 0; run();
  };
  const finish = () => {
    flying = false; F = null; stop();
    for (const p of sparks) pool.push(p); sparks = [];
    if (cv) { cv.hidden = true; cv.width = 1; cv.height = 1; }
    schedule(NOW ? 10 : rnd(45, 75), true);
  };

  const spark = (x, y, vx, vy, life, set, i, grav, sc) => {
    const p = pool.pop() || {};
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.age = 0; p.life = life; p.spr = set[i]; p.g = grav; p.sc = sc; p.rot = rnd(0, TAU); p.vr = rnd(-2, 2); p.am = set === SPARK.burst ? 1 : 0.72; p.tw = rnd(0, TAU);
    sparks.push(p);
  };
  /* перевод точки из системы части (единицы) в окно */
  const toWorld = (pt, lx, ly, k) => {
    const c = Math.cos(pt.th), s = Math.sin(pt.th), x = lx * k * F.dir, y = ly * k;
    return [pt.x + c * x - s * y, pt.y + s * x + c * y];
  };

  const salute = () => {
    const sl = parts[0], [mx, my] = toWorld(sl, 11.4, -51, S);
    const n = phone ? 24 : 32, sp = phone ? 1 : 1.25, fw = F.dir * F.v * (1 + F.boost) * 0.8;   // искры сперва летят вместе с санями, потом отстают
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rnd(-0.95, 0.95), v = rnd(70, 175) * sp;
      spark(mx, my, Math.cos(a) * v + fw, Math.sin(a) * v, rnd(1, 1.5), SPARK.burst, (Math.random() * SPARK.burst.length) | 0, 130, rnd(0.9, 1.3));
    }
  };
  const tap = (x, y) => {
    if (!flying || !F || F.fade >= 0) return;
    const b = F.bbox, pad = 26;
    y += (window.pageYOffset || root.scrollTop || 0) - F.sy;   // холст едет со страницей
    if (x < b[0] - pad || x > b[2] + pad || y < b[1] - pad || y > b[3] + pad) return;
    if (F.lastTap && T - F.lastTap < 0.45) return;
    F.lastTap = T;
    F.wave = F.wave >= 0 && T < F.waveEnd ? F.wave : T; F.waveEnd = T + 1.55;
    F.boost = Math.max(F.boost, 0.55);
    salute(); run();
  };

  const frame = (ms) => {
    raf = 0;
    if (!flying || !F) return;
    /* шаг — по часам, а не по числу кадров: на экране 120 Гц и на медленном телефоне пролёт длится одинаково.
       Сброс t0 — только в run() (начало пролёта, возврат во вкладку); больше 0,1 с за кадр не считаем */
    const dt = t0 ? Math.min(0.1, Math.max(0, (ms - t0) / 1000)) : 1 / 60; t0 = ms; T += dt;
    const f0 = performance.now();
    F.boost *= Math.exp(-dt / 1.3);
    F.x += F.dir * F.v * (1 + F.boost) * dt;
    if (F.fade >= 0) { const k = 1 - (T - F.fade) / 0.4; cv.style.opacity = String(Math.max(0, k)); if (k <= 0) { finish(); return; } }
    const off = F.dir > 0 ? F.x > F.end : F.x < F.end;
    if (off && !sparks.length) { finish(); return; }
    const dy = (window.pageYOffset || root.scrollTop || 0) - F.sy;
    if (dy > F.ch + 4 || dy < -H - 4) { finish(); return; }   // пролистали так, что холст целиком за краем окна

    /* части упряжки по дуге: каждая на своём месте дуги (без наклона — заготовки ложатся ровно по пикселям, чётко);
       олени скачут, сани покачиваются вверх-вниз */
    const gal = TAU * 2.25 * (1 + F.boost * 0.7);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < parts.length; i++) {
      const pt = parts[i];
      pt.x = F.x + F.dir * pt.dx * S;
      if (pt.k === 'sl') {
        pt.bob = (Math.sin(T * 2.6) * 1.3 + Math.sin(T * 1.1 + 1) * 1.1) * S * F.bk;   // в тесном просвете покачивание меньше
        pt.y = pathY(pt.x) + pt.bob;
        pt.th = 0;
      } else {
        pt.ph += gal * dt;
        const b = smooth(0.5 - 0.5 * Math.cos(pt.ph));
        pt.b = b;
        pt.bob = (-1.6 * (1 - b) + 0.6) * S;
        pt.y = pathY(pt.x) - 26 * S + pt.bob;
        pt.th = 0;
      }
      const ex = pt.k === 'sl' ? [-4, 80, -66, 3] : [-33 * RS, 38 * RS, -35 * RS, 22 * RS];
      const ax = F.dir > 0 ? pt.x + ex[0] * S : pt.x - ex[1] * S, bx = F.dir > 0 ? pt.x + ex[1] * S : pt.x - ex[0] * S;
      x0 = Math.min(x0, ax); x1 = Math.max(x1, bx); y0 = Math.min(y0, pt.y + ex[2] * S); y1 = Math.max(y1, pt.y + ex[3] * S);
    }
    F.bbox[0] = x0; F.bbox[1] = y0; F.bbox[2] = x1; F.bbox[3] = y1;

    /* след: искорки и снежинки от задка саней */
    const sl = parts[0];
    if (!off && F.fade < 0) {
      F.emit += dt * (phone ? 20 : 28) * (1 + F.boost);
      while (F.emit >= 1) {
        F.emit -= 1;
        const [ex, ey] = toWorld(sl, rnd(-2, 8), rnd(-6, 1), S);
        spark(ex, ey, -F.dir * rnd(8, 30) * S, rnd(-6, 14), rnd(0.75, 1.1), SPARK.trail, (Math.random() * SPARK.trail.length) | 0, 22, rnd(0.6, 1));
      }
    }
    let sx0 = x0, sy0 = y0, sx1 = x1, sy1 = y1;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      p.vx *= Math.exp(-1.6 * dt); p.vy = p.vy * Math.exp(-1.6 * dt) + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      /* искра не опускается на строку под упряжкой: у «пола» своего столбца гаснет за 8 px */
      p.fl = F.floor[clamp(Math.floor(p.x / F.cw), 0, F.floor.length - 1)] - p.y;
      if (p.age >= p.life || p.fl <= 0) { pool.push(p); sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      if (p.x < sx0) sx0 = p.x; if (p.x > sx1) sx1 = p.x; if (p.y < sy0) sy0 = p.y; if (p.y > sy1) sy1 = p.y;
    }

    /* чистим только то, где рисовали в прошлом кадре */
    const g = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const pr = F.prev;
    if (pr) g.clearRect(pr[0], pr[1], pr[2] - pr[0], pr[3] - pr[1]);
    else g.clearRect(0, 0, cv.width, cv.height);
    const pad = 14;
    F.prev = [Math.max(0, Math.floor((sx0 - pad) * DPR)), Math.max(0, Math.floor((sy0 - pad) * DPR)), Math.min(cv.width, Math.ceil((sx1 + pad) * DPR)), Math.min(cv.height, Math.ceil((sy1 + pad) * DPR))];

    // 1) искры (под упряжкой)
    for (const p of sparks) {
      const k = p.age / p.life, a = (1 - k) * (2 - k) * 0.5 * (k < 0.06 ? k / 0.06 : 1) * (p.fl < 8 ? p.fl / 8 : 1);
      const sp = p.spr, sc = p.sc * (1 - k * 0.3) * (1 + 0.18 * Math.sin(p.tw + p.age * 14));   // искра чуть мерцает
      g.globalAlpha = a * p.am;
      const c = Math.cos(p.rot) * sc * DPR, s = Math.sin(p.rot) * sc * DPR;
      g.setTransform(c, s, -s, c, p.x * DPR, p.y * DPR);
      g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
    }
    g.globalAlpha = 1;
    if (!off || F.fade >= 0) drawTeam(g);
    if (QS) { DBG.ms.push(performance.now() - f0); if (DBG.ms.length > 1200) DBG.ms.splice(0, 600); }
    if (flying && !document.hidden) raf = requestAnimationFrame(frame);   // следующий кадр — без сброса часов
  };

  /* части упряжки: постромки, олени (дальние ноги → тело → ближние ноги), сани, колпак, рука, вожжи */
  const setT = (g, pt, k) => {
    const c = Math.cos(pt.th), s = Math.sin(pt.th), d = DPR;
    let X = pt.x, Y = pt.y;
    if (Math.abs(pt.th) < 0.004) { X = Math.round(X * d) / d; Y = Math.round(Y * d) / d; }   // без наклона — ровно по пикселю, чётко
    g.setTransform(d * k * F.dir * c, d * k * F.dir * s, -d * k * s, d * k * c, d * X, d * Y);
  };
  const BIT = [];
  const drawTeam = (g) => {
    const sl = parts[0], kS = S, kD = S * RS;
    // постромки: от носа саней к ошейникам
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.lineCap = 'round';
    g.beginPath();
    let [px, py] = toWorld(sl, 63.4, -15.6, kS); g.moveTo(px, py);
    for (let i = 1; i < parts.length; i++) { const [cx, cy] = toWorld(parts[i], D_COLLAR[0], D_COLLAR[1], kD); g.quadraticCurveTo((px + cx) / 2, (py + cy) / 2 + 3 * S, cx, cy); px = cx; py = cy; }
    g.strokeStyle = PAPER; g.lineWidth = 0.9 + KO; g.stroke();
    g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
    // олени
    const Lu = 1.05 / kD, Ku = KO / kD;
    for (let i = 1; i < parts.length; i++) {
      const pt = parts[i], b = pt.b, ph = pt.ph;
      setT(g, pt, kD);
      const bf = smooth(0.5 - 0.5 * Math.cos(ph + 0.5)), bh = smooth(0.5 - 0.5 * Math.cos(ph - 0.35)), bh2 = smooth(0.5 - 0.5 * Math.cos(ph + 0.1));
      const ko = SPR.ko; g.drawImage(ko.c, ko.x, ko.y, ko.w, ko.h);
      drawLeg(g, 'h', bh2, true, Lu, Ku); drawLeg(g, 'f', bf, true, Lu, Ku);
      drawLeg(g, 'h', bh, false, Lu, Ku); drawLeg(g, 'f', b, false, Lu, Ku);
      const sp = SPR[pt.k]; g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
      BIT[i] = toWorld(pt, D_BIT[0], D_BIT[1], kD);
    }
    // сани с Сантой, колпак, рука
    setT(g, sl, kS);
    const sp = SPR.sl; g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
    const L = 1.2 / kS;
    const fl = Math.sin(T * 7.4) * 0.1 + Math.sin(T * 12.6 + 1) * 0.05 + F.boost * 0.12;
    drawHat(g, fl, L);
    let w = 0, osc = 0;
    if (F.wave >= 0) {
      const a = T - F.wave, e = F.waveEnd - T;
      w = smooth(Math.min(a / 0.22, e / 0.3, 1));
      osc = Math.sin(a * 15) * 0.38 * w;
      if (e <= 0) F.wave = -1;
    }
    drawArm(g, w, osc, L);
    // вожжи: из варежки (когда машет — от передка саней) к удилам каждого оленя, чуть провисают и вздрагивают
    const [hx, hy] = toWorld(sl, ARM.hx, ARM.hy, kS), [dx2, dy2] = toWorld(sl, 58, -27, kS);
    let rx = lerp(hx, dx2, w), ry = lerp(hy, dy2, w);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.beginPath(); g.moveTo(rx, ry);
    for (let i = 1; i < parts.length; i++) {
      const [bx, by] = BIT[i], sag = (3.2 + Math.sin(T * 5.3 + i * 1.7) * 1.4) * S;
      g.quadraticCurveTo((rx + bx) / 2, Math.max(ry, by) + sag, bx, by); rx = bx; ry = by;
    }
    g.strokeStyle = PAPER; g.lineWidth = 0.85 + KO * 0.8; g.stroke();
    g.strokeStyle = INK; g.lineWidth = 0.85; g.stroke();
  };

  /* запуск цикла снаружи (начало пролёта, касание, возврат во вкладку): часы сбрасываются, только если цикл стоял */
  const run = () => { if (!raf && flying && !document.hidden) { t0 = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

  /* ---------- когда лететь ---------- */
  const KEY = 'ricca:snow';
  let snowOn = true;
  try { snowOn = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* без хранилища — снег идёт */ }
  if (root.dataset.snow === 'off') snowOn = false;
  const locked = () => root.classList.contains('is-locked') || !!document.querySelector('dialog[open]');
  const fadeOut = () => { if (flying && F && F.fade < 0) { F.fade = T; run(); } };
  let timer = 0, due = 0, left = 0;
  const schedule = (sec, fresh) => {
    clearTimeout(timer);
    if (fresh) left = sec * 1000;
    if (document.hidden) { due = 0; return; }   // в фоне отсчёт стоит
    due = performance.now() + left;
    timer = setTimeout(go, left);
  };
  const go = () => {
    timer = 0; due = 0;
    if (flying) return;
    if (document.hidden) { left = 2500; return; }
    if (mqStill.matches) return;
    if (!snowOn) { schedule(NOW ? 10 : rnd(45, 75), true); return; }   // снег убран — этот пролёт пропускаем, ждём следующего
    if (root.classList.contains('intro') || locked()) { schedule(1.5, true); return; }   // занавес входа или открыто окно — чуть позже
    if ((document.documentElement.clientWidth || window.innerWidth) < 200 || window.innerHeight < 200) { schedule(rnd(45, 75), true); return; }   // окно крошечное (или скрытая рамка) — не летим
    const dir = dirNext; dirNext = -dirNext;
    start(dir);
  };

  window.addEventListener('ricca:snow', (e) => {
    const on = !(e.detail && e.detail.on === false);
    if (on === snowOn) return;
    snowOn = on;
    if (!on) fadeOut();
  });
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (er) { /* */ }
    if (on !== snowOn) { snowOn = on; if (!on) fadeOut(); }
  });
  new MutationObserver(() => {
    if (root.dataset.snow === 'off' && snowOn) { snowOn = false; fadeOut(); }
    else if (root.dataset.snow !== 'off' && !snowOn) { let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* */ } snowOn = on; }
    if (flying && locked()) fadeOut();   // открыли меню или окно — Санта тихо уходит
  }).observe(root, { attributes: true, attributeFilter: ['data-snow', 'class'] });
  /* «меньше движения» включили — Санта уходит и не вылетает; выключили — прилетит в обычное время */
  const onStill = () => { if (mqStill.matches) { clearTimeout(timer); timer = 0; fadeOut(); } else if (!flying && !timer) schedule(rnd(45, 75), true); };
  if (mqStill.addEventListener) mqStill.addEventListener('change', onStill); else if (mqStill.addListener) mqStill.addListener(onStill);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      if (timer) { clearTimeout(timer); timer = 0; left = Math.max(1000, due - performance.now()); }
    } else {
      run();
      if (!flying && !timer && !mqStill.matches) schedule(left / 1000 || rnd(45, 75), false);
    }
  });
  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (!flying) return;
      const w = document.documentElement.clientWidth || window.innerWidth;
      if (Math.abs(w - W) > 2) { flying = false; finish(); }   // повернули телефон — этот пролёт заканчиваем
    }, 120);
  });

  /* касание: палец или мышь рядом с упряжкой; холст нажатий не ловит */
  const o = { passive: true };
  if (window.PointerEvent) window.addEventListener('pointerdown', (e) => tap(e.clientX, e.clientY), o);
  else window.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; if (t) tap(t.clientX, t.clientY); }, o);

  /* первый пролёт: через 4–6 с после загрузки (с ?santa=now — сразу) */
  const boot = () => { left = (NOW ? 0.6 : rnd(4, 6)) * 1000; schedule(left / 1000, true); };
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot, { once: true });

  /* ---------- отладка ---------- */
  const DBG = { ms: [] };
  if (QS) {
    window.RICCA_SANTA = {
      plan: (dir) => {   // подбор полосы без пролёта — для проверки
        if (flying) return null;
        layout(); const p = plan(dir || -1);
        return { k: p.k, S: +p.s.toFixed(3), p: p.sp, bk: p.bk, A: Math.round(p.A), Cl: Math.round(p.Cl), c: p.c, top: Math.round(p.top), bot: Math.round(p.bot), cost: Math.round(p.cost * 10) / 10, hard: Math.round(p.hard * 10) / 10, yMin: p.yMin };
      },
      fly: (dir) => { if (flying) return false; clearTimeout(timer); timer = 0; start(dir || dirNext); dirNext = -(dir || dirNext); return true; },
      info: () => {
        const dy = F ? (window.pageYOffset || root.scrollTop || 0) - F.sy : 0;
        return { flying, x: F && F.x, dir: F && F.dir, bbox: F && [F.bbox[0], F.bbox[1] - dy, F.bbox[2], F.bbox[3] - dy], dy, band: F && F.band, plan: F && F.plan, parts: parts.map((q) => [q.k, q.x, q.y]), T, sparks: sparks.length, S, N, DPR, W, H, z: cv && cv.style.zIndex, raf: !!raf, snowOn, frameMs: DBG.ms.slice(-240) };
      },
      poster: (c, opt) => {   // рисунок на чужом холсте — для проверки рисунка крупно
        opt = opt || {};
        const s0 = opt.s || 4, d0 = opt.dpr || 1, n = opt.n || 3, sv = { S, DPR, SPR, SPARK, sprKey, F, parts: parts.slice(), N, T, phone };
        S = s0; DPR = d0; N = n; sprKey = ''; phone = false;
        const k = S * DPR, kd = S * RS * DPR;
        SPR = { sl: sprite(k, -5.5, -62.5, 81.5, 4.5, (g) => paintSleigh(g, S)), deer: sprite(kd, -21, -34.4, 37.6, 9, (g) => paintDeer(g, S * RS)), ko: sprite(kd, -22, -35.6, 38.8, 10, (g) => paintDeerKO(g, S * RS)) };
        makeSparks(DPR);
        parts.length = 0; parts.push({ k: 'sl', dx: 0, x: 0, y: 0, th: 0, ph: 0, bob: 0 });
        for (let i = 0; i < n; i++) parts.push({ k: 'deer', dx: 106 + i * 50, x: 0, y: 0, th: 0, ph: (opt.ph || 0) + i * 1.1, bob: 0 });
        F = { dir: opt.dir || 1, x: opt.x || 20 * S, v: 0, boost: 0, wave: opt.wave ? 0 : -1, waveEnd: 9, fade: -1, bbox: [0, 0, 0, 0] };
        T = opt.wave ? 0.5 : 0.3;
        const y = opt.y || 70 * S;
        for (const pt of parts) {
          pt.x = F.x + F.dir * pt.dx * S;
          if (pt.k === 'sl') { pt.y = y; pt.th = 0; } else { const b = smooth(0.5 - 0.5 * Math.cos(pt.ph)); pt.b = b; pt.y = y - 26 * S + (-1.6 * (1 - b) + 0.6) * S; pt.th = 0; }
        }
        const sc = ctx; ctx = c.getContext('2d'); drawTeam(ctx); ctx = sc;
        ({ S, DPR, SPR, SPARK, sprKey, F, N, T, phone } = sv); parts.length = 0; sv.parts.forEach((p) => parts.push(p));
      },
    };
  }
})();
