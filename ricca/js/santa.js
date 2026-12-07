/* RICCA · Санта пролетает над сайтом (1 декабря, владелец: «ещё Санта-Клауса надо добавить, типа пролетает над сайтом»;
   до этого — «попремиальнее, интереснее»). Подключает js/winter.js; отдельный файл, без глобальных имён.
   1) Рисунок — свой, «праздничная открытка» (2 декабря, владелец: «качество Санта Клауса — на максимум, они как страшилки»):
      гладкие объёмные формы, мягкие переходы цвета и блики, без штриховки и без белой обводки вокруг. Сани — глубокий лак
      бордо (темнее шубы — взгляд падает на Санту), сдержанный блик, серебряные кант, завитки на носу и задке, полозья и
      снежинка-медальон на борту; Санта — шуба и колпак бордо с белым мехом,
      объёмная белая борода, доброе лицо (румянец, глаза-точки с искоркой), графитовый ремень с серебряной пряжкой, варежки
      графит; мешок изумрудный с подарками; олени серебристо-белые, стройные, голова крупнее, морда длиннее, нос графитовый,
      рога серебряные — корона из тонкого сужающегося ствола с острыми отростками, белая «грива» под шеей, упряжь бордо с
      серебряными бубенцами; дальние ноги и рог — холоднее (глубина); 2 оленя на телефоне, 3 на компьютере. Тонкий
      графитовый контур только у оленей. Вожжи проходят за оленями (над бортом саней — поверх, варежка их держит).
      Всё нарисовано заранее в маленькие холсты (заготовки) в полном разрешении экрана (DPR до 3): олень — 12 кадров
      галопа, колпак — 8 положений хвоста, рука — держит вожжи или машет; в полёте — только drawImage, вожжи и искры.
      Части не поворачиваются, а встают на дугу по высоте — заготовки ложатся ровно по пикселям.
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
      Телефон: упряжка ~180–205 px, пролёт 5–6 с; компьютер: ~255–280 px, 8–10 с. Первый пролёт — через 4–6 с после загрузки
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
    if (show) ny = 'on';   /* 8 декабря 2026: по дате не включается — только ?ny=1 */
  }
  if (!ny) return;
  const mqStill = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  if (mqStill.matches) return;
  if (root.hasAttribute('data-ny-santa')) return;   // скрипт подключили дважды
  root.setAttribute('data-ny-santa', '');

  const QS = (location.search.match(/[?&]santa=([a-z0-9]+)/i) || [])[1] || '';
  const NOW = QS === 'now';

  /* ---------- цвета: бордо (рубин, гранат), изумруд, серебро и белое стекло, графит; в тенях белого — лёгкий холодный голубой ---------- */
  const RUBY_HI = '#C93D59', RUBY = '#9B2039', GARNET = '#600D20', GARNET_DK = '#3A0613';
  const LAC_HI = '#B03450', LAC = '#82182F', LAC_DK = '#66102A';   // лак саней — глубже шубы: сани не ярче Санты
  const EMER_HI = '#3DA77C', EMER = '#1C744C', EMER_DK = '#0A3C28';
  const SNOW = '#FFFFFF', FROST = '#E6ECF3', FROST2 = '#C2CDDA';
  const SILV = '#CDD4DD', SILV_MID = '#9AA4B1', SILV_DK = '#5D6774';
  const GRAPH = '#2C3037', GRAPH_DK = '#17191D';
  const SKIN = '#F8DCD6', SKIN_DK = '#E8AFAC';
  const TAU = Math.PI * 2;
  const KO = 2.1;   // запас вокруг рисунка при выборе полосы полёта, px (раньше — белый «просвет»; сейчас рисунок без обводки)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const P = (d) => new Path2D(d);

  /* =====================================================================================================
     РИСУНОК — «праздничная открытка»: гладкие объёмные формы, мягкие переходы цвета и блики, без штриховки и обводки
     вокруг рисунка. Всё рисуется заранее в маленькие холсты (заготовки) в полном разрешении экрана (DPR до 3):
     сани с Сантой и мешком; колпак — 8 положений хвоста с помпоном; рука — держит вожжи или машет (5 × 7 положений);
     олень — 12 кадров галопа целиком. В полёте — только drawImage; заготовки ложатся ровно по пикселям экрана.
     2 декабря (судья, вариант A + детали из B): сани темнее и без мелких завитков по борту, вожжи за оленями, рога-корона,
     голова оленя крупнее, тень у оленей глубже; рука в кадре не строится (ближайшая готовая); компьютер — упряжка ~278 px.
     Единицы — «точки рисунка»; упряжка смотрит вправо, y вниз. Сани: полоз по y = 0, задок у x = 0.
     Олень: начало — середина корпуса; рисуется с масштабом RS (олени чуть меньше саней — так Санта главнее).
     Свет — сверху слева; при полёте влево рисунок зеркалится целиком.
     ===================================================================================================== */
  const RS = 0.95;
  let KPX = 1;   // пикселей холста в единице рисунка: размытие теней задаётся в пикселях холста, а не в единицах

  const grad = (gr, st) => { for (let i = 0; i < st.length; i += 2) gr.addColorStop(st[i], st[i + 1]); return gr; };
  const LG = (g, x0, y0, x1, y1, ...st) => grad(g.createLinearGradient(x0, y0, x1, y1), st);
  const RG = (g, x0, y0, r0, x1, y1, r1, ...st) => grad(g.createRadialGradient(x0, y0, r0, x1, y1, r1), st);
  /* мягкая тень внутри формы у краёв (объём): маска «всё, кроме формы» отбрасывает тень внутрь со сдвигом dx, dy.
     Маска — на запасном холсте (форма из нескольких кругов — мех, борода — так получается без «дыр») */
  let SCR = null;
  const inner = (g, p, col, blur, dx, dy, bb) => {
    if (!g.getTransform) return;
    const cv = g.canvas, m = g.getTransform();
    /* bb — рамка формы в единицах рисунка: маска и тень — только в ней (с запасом на размытие), а не на всём холсте */
    let rx = 0, ry = 0, w = cv.width, h = cv.height;
    if (bb) {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const [u, v] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) {
        const X = m.a * u + m.c * v + m.e, Y = m.b * u + m.d * v + m.f;
        if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
      }
      const pad = (blur * 2 + Math.max(Math.abs(dx), Math.abs(dy))) * KPX + 2;
      rx = Math.max(0, Math.floor(a - pad)); ry = Math.max(0, Math.floor(b - pad));
      w = Math.min(cv.width, Math.ceil(c + pad)) - rx; h = Math.min(cv.height, Math.ceil(d + pad)) - ry;
      if (w <= 0 || h <= 0) return;
    }
    SCR = SCR || document.createElement('canvas');
    if (SCR.width < w || SCR.height < h) { SCR.width = Math.max(SCR.width, w); SCR.height = Math.max(SCR.height, h); }
    const sg = SCR.getContext('2d');
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'copy'; sg.fillStyle = '#000'; sg.fillRect(0, 0, w, h);
    sg.globalCompositeOperation = 'destination-out'; sg.setTransform(m.a, m.b, m.c, m.d, m.e - rx, m.f - ry); sg.fill(p);
    g.save(); g.clip(p); g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = col; g.shadowBlur = blur * KPX; g.shadowOffsetX = dx * KPX; g.shadowOffsetY = dy * KPX;
    g.drawImage(SCR, 0, 0, w, h, rx, ry, w, h);
    g.restore();
  };
  /* мягкое пятно внутри формы (блик или тень): круг с размытым краем, только в пределах формы */
  const glow = (g, clip, x, y, rx, ry, col, a) => {
    g.save(); if (clip) g.clip(clip);
    g.translate(x, y); g.scale(1, ry / rx);
    g.globalAlpha = a; g.fillStyle = RG(g, 0, 0, 0, 0, 0, rx, 0, col, 1, col + '00');   // col — #rrggbb
    g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
    g.restore();
  };
  /* «облако» из кругов: мех, борода, помпон (круги одного направления — без дыр) */
  const blob = (a) => { const p = new Path2D(); for (let i = 0; i < a.length; i += 3) { p.moveTo(a[i] + a[i + 2], a[i + 1]); p.arc(a[i], a[i + 1], a[i + 2], 0, TAU); } return p; };
  /* плавная полоса через точки (Катмулл — Ром) с шириной в каждой точке и круглыми концами: ноги, рога, рукав, колпак */
  const ribbon = (pts, ws, seg) => {
    const n = pts.length / 2, Lp = [], Rp = [], C = [];
    seg = seg || 7;
    const X = (i) => pts[2 * clamp(i, 0, n - 1)], Y = (i) => pts[2 * clamp(i, 0, n - 1) + 1];
    for (let i = 0; i < n - 1; i++) {
      const x0 = X(i - 1), y0 = Y(i - 1), x1 = X(i), y1 = Y(i), x2 = X(i + 1), y2 = Y(i + 1), x3 = X(i + 2), y3 = Y(i + 2);
      const last = i === n - 2;
      for (let s = 0; s < seg + (last ? 1 : 0); s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        const ax = -x0 + 3 * x1 - 3 * x2 + x3, bx = 2 * x0 - 5 * x1 + 4 * x2 - x3, cx = -x0 + x2;
        const ay = -y0 + 3 * y1 - 3 * y2 + y3, by = 2 * y0 - 5 * y1 + 4 * y2 - y3, cy = -y0 + y2;
        const x = 0.5 * (2 * x1 + cx * t + bx * t2 + ax * t3), y = 0.5 * (2 * y1 + cy * t + by * t2 + ay * t3);
        let dx = 0.5 * (cx + 2 * bx * t + 3 * ax * t2), dy = 0.5 * (cy + 2 * by * t + 3 * ay * t2);
        const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const w = lerp(ws[i], ws[i + 1], t) / 2;
        Lp.push(x - dy * w, y + dx * w); Rp.push(x + dy * w, y - dx * w); C.push(x, y, dx, dy, w);
      }
    }
    const p = new Path2D(), m = C.length - 5;
    p.moveTo(Lp[0], Lp[1]);
    for (let i = 2; i < Lp.length; i += 2) p.lineTo(Lp[i], Lp[i + 1]);
    for (let k = 1; k < 8; k++) {   // круглый конец
      const a = (k / 8) * Math.PI, c = Math.cos(a), s = Math.sin(a), [x, y, dx, dy, w] = C.slice(m, m + 5);
      p.lineTo(x + (-dy * c + dx * s) * w, y + (dx * c + dy * s) * w);
    }
    for (let i = Rp.length - 2; i >= 0; i -= 2) p.lineTo(Rp[i], Rp[i + 1]);
    for (let k = 1; k < 8; k++) {   // круглое начало
      const a = (k / 8) * Math.PI, c = Math.cos(a), s = Math.sin(a), [x, y, dx, dy, w] = C.slice(0, 5);
      p.lineTo(x + (dy * c - dx * s) * w, y + (-dx * c - dy * s) * w);
    }
    p.closePath();
    return p;
  };

  /* ---------- сани ---------- */
  const SL_BODY = P('M5,-8.4 C20,-7.4 40,-7.4 53.4,-8.8 C60.6,-9.8 65.2,-14.4 66.2,-21 C67.2,-27.6 64.8,-33.8 60,-35.4 '
    + 'C56.2,-36.6 52.8,-34.2 53,-31 C53.2,-28.6 51,-25 47.4,-23.4 C44.4,-22.2 40.4,-21.8 36.4,-21.8 L22.8,-21.8 '
    + 'C17.8,-21.8 15.2,-25.4 14.2,-29.6 C13.2,-34 10.4,-37.8 6,-37.8 C2,-37.8 -0.6,-34.6 0.4,-31.4 '
    + 'C1.4,-28.4 3.8,-27 4.2,-23.2 C4.6,-18.6 2.4,-12.8 5,-8.4 Z');
  /* верхний край борта — серебряный кант */
  const SL_RIM = P('M53,-31 C53.2,-28.6 51,-25 47.4,-23.4 C44.4,-22.2 40.4,-21.8 36.4,-21.8 L22.8,-21.8 C17.8,-21.8 15.2,-25.4 14.2,-29.6 '
    + 'C13.2,-34 10.4,-37.8 6,-37.8 C2,-37.8 -0.6,-34.6 0.4,-31.4');
  const SL_FRONT_RIM = P('M66.2,-21 C67.2,-27.6 64.8,-33.8 60,-35.4 C56.2,-36.6 52.8,-34.2 53,-31');
  /* филёнка по борту и завитки */
  const SL_PANEL = P('M10.4,-12.2 C22,-11.2 40,-11.2 51.8,-12.6 C57.2,-13.4 61,-16.8 61.8,-21.6 '
    + 'M8.6,-17.6 C8.2,-21.8 8.8,-26.6 10.8,-30.2');
  const SL_CURL_F = P('M60,-35.4 C57,-35 56.2,-31.6 58.4,-30.6 C60.2,-29.8 61.4,-32 59.8,-32.8');
  const SL_CURL_B = P('M0.4,-31.4 C0,-34 2.4,-35.8 4.4,-34.8 C6,-33.8 5.4,-31.6 3.8,-31.8');
  const SL_RUN = P('M1.2,-4.4 C0.8,-1.6 2.4,0 5,0 L58,0 C66.6,0 72.8,-3.8 75.2,-10.4 C77.2,-16 74.6,-21 70.4,-20.6 '
    + 'C66.8,-20.2 66,-15.8 68.8,-14.6 C70.6,-13.8 72.2,-15.4 71.2,-16.8');
  const SL_STRUT = P('M13,0 L13.8,-8 M30,0 L30.2,-7.6 M46.6,0 L46.4,-8.2 M59.2,-0.4 C58.2,-3.8 59.4,-7.2 61.8,-9.8');
  /* ---------- мешок и подарки ---------- */
  const SACK = P('M3,-21.8 C-1.8,-27 -2.6,-36 1.4,-41.6 C3.6,-44.4 6.4,-45.6 8.4,-46.6 L15.8,-46.6 '
    + 'C18.4,-45.4 21.8,-43 23.6,-38.8 C25.4,-34.6 25.2,-28 23.6,-21.8 Z');
  const SACK_LIP = P('M8.4,-46.6 C6.2,-47.8 4.8,-50 5.8,-51.8 C9,-50.6 14.6,-50.8 17.8,-52.2 C18.4,-50 17.2,-47.8 15.8,-46.6 Z');
  const SACK_MOUTH = P('M5.8,-51.8 C9,-53.6 15,-53.8 17.8,-52.2 C14.6,-50.8 9,-50.6 5.8,-51.8 Z');
  /* ---------- Санта ---------- */
  const COAT = P('M17.4,-16 C16,-26.4 17.2,-38.4 25.2,-42.6 C29.4,-44.4 34.2,-43.4 36.8,-40.4 C40.4,-36.6 43,-30.2 42.8,-21 L42.4,-16 Z');
  const FACE = P('M30,-47.4 C30,-50.6 32.4,-53 35.4,-53 C38.4,-53 40.6,-50.6 40.6,-47.6 C40.6,-44.6 38.2,-42.2 35.2,-42.2 C32.2,-42.2 30,-44.4 30,-47.4 Z');
  const HAIR = blob([30.4, -49.2, 1.9, 29.6, -46.8, 2, 30.2, -44.4, 1.9, 31.6, -50.6, 1.4]);
  const BEARD = blob([31.2, -45.8, 2.3, 31.6, -42.6, 2.7, 32.8, -39.6, 2.9, 35.2, -37.6, 2.8, 37.8, -38.4, 2.7, 39.8, -41, 2.5,
    40.6, -43.8, 2, 35.6, -42, 3.9, 34, -44.4, 2.6, 37.6, -44.6, 2.4, 35.6, -36.2, 1.9]);
  const MOUST = blob([38.4, -45.3, 1.25, 37, -44.9, 1.15, 35.7, -44.3, 0.95, 34.8, -43.5, 0.62, 40.6, -45.3, 1.15, 41.7, -44.7, 0.9, 42.3, -43.9, 0.55]);
  const SMILE = P('M37.3,-43.7 C38,-42.3 39.6,-42.2 40.4,-43.6 C39.4,-43.1 38.3,-43.1 37.3,-43.7 Z');
  const BROWS = blob([34.1, -50.1, 0.7, 35, -50.55, 0.85, 35.9, -50.3, 0.65, 37.7, -50.4, 0.6, 38.5, -50.7, 0.72, 39.2, -50.4, 0.52]);
  const FUR_FRONT = ribbon([38.2, -38.6, 39.8, -34, 40.8, -29, 41.2, -22], [2.6, 2.9, 3, 3], 6);
  const SHOULDER = [31.6, -38.8];
  const HEAD_K = 1.13, HEAD_P = [35.2, -41.8];   // голова и колпак чуть крупнее — лицо читается с одного взгляда

  /* ---------- олень (своя система; масштаб RS): стройный, грудь глубже, живот подтянут, шея с белой «гривой» снизу ---------- */
  /* голова крупнее на 11 % от основания шеи (13, −10), морда чуть длиннее (2 декабря, судья: «голова мелкая, похож на
     ягнёнка»): точки головы и верха шеи плавно раздвигаются от основания шеи, корпус и грудь — на месте. Все детали
     головы (ухо, глаз, нос, уздечка, рога, удила) — через ту же карту HM */
  const HB = [13, -10], HK = 0.11, HKF = 1 + HK;
  const HM = (x, y) => {
    const k = 1 + HK * smooth(((x - HB[0]) * 0.8 - (y - HB[1]) * 0.6 - 2.5) / 6);
    x += 0.12 * Math.max(0, x - 23.5);   // морда длиннее
    return [HB[0] + (x - HB[0]) * k, HB[1] + (y - HB[1]) * k];
  };
  const HP = (d) => new Path2D(d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (m, a, b) => HM(+a, +b).map((v) => +v.toFixed(2)).join(',')));
  const D_BODY = HP('M-11.79,-8.4 C-7.04,-9.6 0,-9.2 5,-9.8 C7.6,-10.2 9.6,-11.2 11.2,-12.6 C13.6,-14.8 15.8,-18 17.6,-20 '
    + 'C18.4,-20.9 19.6,-21.5 21,-21.5 C23.4,-21.4 26.4,-19 28.4,-17.4 C29.6,-16.5 29.9,-15.2 29,-14.7 '
    + 'C28.2,-14.2 26.8,-14.4 25.6,-14.6 C24,-14.9 22.6,-15.2 21.4,-14.6 C19,-13 17.6,-9.4 17,-5.8 '
    + 'C16.4,-2.2 15,2.2 11.8,3.9 C8,5 2,4.2 -2.11,3 C-4.4,2.4 -6.51,2.8 -8.27,4 '
    + 'C-11.97,4.6 -14.78,1.6 -14.61,-2.6 C-14.43,-5.8 -13.55,-7.8 -11.79,-8.4 Z');
  const D_EAR = HP('M19.2,-19.4 C17.6,-21.4 15.4,-22.4 13.5,-22.2 C14.5,-20.2 16.5,-18.6 18.6,-18.1 Z');
  const D_EAR_IN = HP('M18.4,-19.4 C17.2,-20.7 15.8,-21.4 14.6,-21.5 C15.4,-20.3 16.7,-19.3 18.1,-18.9 Z');
  const D_TAIL = P('M-11.6,-8.2 C-12.6,-8.6 -14,-9.8 -14.4,-11.2 C-13.2,-11.4 -11.6,-10.6 -10.8,-9.2 Z');
  /* белая «грива» под шеей — мягкие пряди от горла к груди */
  const D_RUFF = HP('M21.9,-15 C22.9,-14.3 22.6,-12.9 21.2,-12.6 C21.7,-11.6 21.1,-10.3 19.9,-10.2 C20.4,-9.1 19.7,-7.8 18.6,-7.8 '
    + 'C19,-6.7 18.4,-5.6 17.3,-5.4 L16.6,-6.2 C17.2,-9.4 18.4,-12.4 20.6,-14.8 Z');
  /* рога — корона (по образцу варианта B): тонкий сужающийся ствол назад-вверх с загибом вперёд и острые отростки —
     надглазный над мордой, средний вперёд-вверх, задний. Точки — от основания рога, в единицах короны (ANT_K — в оленя) */
  const ANT = [
    [[0, 0, -1.4, -3.9, -4.4, -6.3, -5.6, -9.9, -6.7, -13.3, -5.6, -16.9, -2, -18.3], 2.1, 0.5],   // ствол
    [[-0.6, -2.1, 1.4, -2.5, 3.4, -3.1, 4.6, -5.2], 1.2, 0.32],                                    // надглазный
    [[-4.2, -6.9, -1.9, -7.4, -0.2, -9.2, 0.3, -11.9], 1.1, 0.3],                                  // средний
    [[-6.1, -12.9, -7.9, -13.4, -9.3, -14.7, -9.8, -16.6], 0.95, 0.27],                            // задний
  ];
  const ANT_K = 0.64, ANT_B = ((q) => [q[0] - 0.1, q[1] + 0.6])(HM(19, -20.8));   // основание — чуть в голове; верх короны — не выше прежних рогов (−35)
  /* ноги: крепление (внутри корпуса), длины звеньев (предплечье/голень, пясть/плюсна, бабка), ширина у корпуса, у колена,
     у бабки, у копыта */
  const LEG = {
    f: { at: [12, 0.2], l: [7.4, 7.2, 2.7], w: [5, 1.9, 1.26, 1.32] },
    h: { at: [-10, 0.4], l: [8.6, 7.6, 2.7], w: [7.4, 2.25, 1.26, 1.32] },
  };
  /* галоп-прыжок: 4 опорные позы на круг (углы звеньев от вертикали вниз, + — вперёд), между ними — плавная кривая.
     0 — полёт врозь (передние тянутся вперёд, задние — назад), 1 — передние под грудью, 2 — собраны (передние подогнуты,
     задние под животом), 3 — задние толкают, передние идут вперёд */
  const GAIT = {
    f: [[1.18, 1.5, 1.0], [0.42, 0.2, 0.5], [-0.3, -2.05, -2.65], [0.9, -0.75, -1.5]],
    h: [[-1.02, -1.4, -1.85], [-0.42, -1.25, -0.85], [0.58, -0.06, 0.5], [0.05, -0.5, -0.15]],
  };
  const DEER_NF = 12;   // кадров галопа
  /* корпус чуть кивает на скаку: вперёд-вверх в сборе, ровно в полёте (поворот вокруг середины корпуса) */
  const deerPitch = (ph) => -0.04 - 0.045 * Math.sin(ph - 0.6);
  /* точки упряжи в системе оленя — без кивка; с кивком — по кадру (deerAt) */
  const D_BIT = HM(26.6, -15), D_COLLAR = [15.4, -4.4];
  /* детали головы — через карту HM */
  const D_EYE = HM(23, -18.45), D_GLINT = HM(23.32, -18.78), D_NOSE = HM(28.85, -15.75), D_NOSE_HI = HM(28.6, -16.1), D_FORE = HM(22.8, -20);
  const D_LID = HP('M21.8,-18.7 Q22.9,-19.85 24.1,-19.05'), D_MOUTH = HP('M28.4,-14.75 Q27.8,-14.55 27.1,-14.75');
  const D_BRIDLE = HP('M19.8,-20.1 Q20.7,-17.6 21.9,-15.2 M25.3,-19.4 Q26.1,-17.2 25.9,-14.8 M21.8,-15.9 Q23.9,-16.2 25.9,-15.9');
  const D_RUFF_LN = HP('M20.6,-14 Q21.4,-13.4 21.4,-12.8 M19.6,-11.6 Q20.4,-11 20.4,-10.4 M18.4,-9.2 Q19.2,-8.6 19.1,-8');
  const deerAt = (f, pt) => {   // точка pt оленя в кадре f, с кивком
    const a = deerPitch((f / DEER_NF) * TAU), c = Math.cos(a), s = Math.sin(a);
    return [pt[0] * c - pt[1] * s, pt[0] * s + pt[1] * c];
  };

  /* ---------- холст-заготовка: единицы → пиксели экрана (k = масштаб · DPR), начало — по целому пикселю ---------- */
  const sprite = (k, x0, y0, x1, y1, paint) => {
    const ox = Math.floor(x0 * k), oy = Math.floor(y0 * k);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(x1 * k) - ox); c.height = Math.max(1, Math.ceil(y1 * k) - oy);
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -ox, -oy); g.lineCap = 'round'; g.lineJoin = 'round';
    KPX = k; paint(g);
    return { c, x: ox / k, y: oy / k, w: c.width / k, h: c.height / k };
  };

  /* серебро: трубка (тёмный край, светлая середина, белый блик сверху) */
  const silverTube = (g, p, w) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = SILV_DK; g.lineWidth = w; g.stroke(p);
    g.strokeStyle = SILV_MID; g.lineWidth = w * 0.72; g.stroke(p);
    g.save(); g.translate(-w * 0.08, -w * 0.16); g.strokeStyle = SILV; g.lineWidth = w * 0.42; g.stroke(p);
    g.strokeStyle = SNOW; g.lineWidth = w * 0.16; g.stroke(p); g.restore();
  };
  /* белый мех: светлый верх, голубоватая тень снизу, мягкий край */
  const fur = (g, p, y0, y1, shade, bb) => {
    g.fillStyle = LG(g, 0, y0, 0, y1, 0, SNOW, 0.55, '#F4F7FA', 1, shade || FROST2); g.fill(p);
    inner(g, p, 'rgba(96,116,142,0.42)', 1.1, -0.35, -0.55, bb);
  };
  /* бубенец: серебряный шарик с бликом и прорезью */
  const bell = (g, x, y, r) => {
    g.fillStyle = RG(g, x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05, 0, SNOW, 0.35, SILV, 0.8, SILV_MID, 1, SILV_DK);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = SILV_DK; g.lineWidth = r * 0.22; g.beginPath(); g.moveTo(x - r * 0.5, y + r * 0.35); g.lineTo(x + r * 0.5, y + r * 0.35); g.stroke();
  };
  /* подарок: коробка с лентой и бантом (rot — наклон) */
  const gift = (g, cx, cy, w, h, rot, box, boxDk, rib, ribDk) => {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    const bx = P(`M${-w / 2},${-h / 2} L${w / 2},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`);
    g.fillStyle = LG(g, -w / 2, -h / 2, w / 2, h / 2, 0, box, 1, boxDk); g.fill(bx);
    inner(g, bx, 'rgba(60,70,90,0.35)', 0.8, -0.3, -0.3);
    g.fillStyle = LG(g, 0, -h / 2, 0, h / 2, 0, rib, 1, ribDk);
    g.fillRect(-w * 0.09, -h / 2, w * 0.18, h); g.fillRect(-w / 2, -h * 0.1, w, h * 0.2);
    const bow = P(`M0,${-h / 2} C${-w * 0.3},${-h * 0.95} ${-w * 0.58},${-h * 0.82} ${-w * 0.46},${-h * 0.62} C${-w * 0.36},${-h * 0.5} ${-w * 0.14},${-h * 0.5} 0,${-h / 2} `
      + `C${w * 0.2},${-h * 0.92} ${w * 0.52},${-h * 0.84} ${w * 0.42},${-h * 0.62} C${w * 0.34},${-h * 0.5} ${w * 0.14},${-h * 0.5} 0,${-h / 2} Z`);
    g.fillStyle = RG(g, -w * 0.15, -h * 0.75, 0, 0, -h * 0.6, w * 0.6, 0, rib, 1, ribDk); g.fill(bow);
    g.fillStyle = ribDk; g.beginPath(); g.arc(0, -h / 2, w * 0.08, 0, TAU); g.fill();
    g.restore();
  };

  /* задний план саней: мешок с подарками, шуба Санты с ремнём (рука ложится поверх, борода и борт саней — поверх руки) */
  const paintBack = (g) => {
    /* мешок за спиной — изумрудный бархат с мягким бликом */
    g.fillStyle = RG(g, 7, -38, 1, 12, -32, 16, 0, EMER_HI, 0.45, EMER, 1, EMER_DK); g.fill(SACK);
    inner(g, SACK, 'rgba(3,26,16,0.55)', 2.4, -1, -1.1);
    glow(g, SACK, 6.4, -39, 3.2, 4.4, '#FFFFFF', 0.2);
    g.save(); g.clip(SACK); g.strokeStyle = 'rgba(4,34,22,0.32)'; g.lineWidth = 0.5; g.beginPath();   // мягкие складки
    g.moveTo(9, -45.4); g.bezierCurveTo(5.4, -40, 4.4, -32, 5.6, -24); g.moveTo(15, -45.2); g.bezierCurveTo(18.6, -40.4, 20.6, -34, 20.8, -27); g.stroke(); g.restore();
    /* подарки из мешка: белый с рубиновой лентой и серебряный с изумрудной */
    g.fillStyle = EMER_DK; g.fill(SACK_MOUTH);
    gift(g, 15.4, -53.4, 5.2, 4.6, 0.26, '#E9EEF4', '#AEB9C7', EMER, EMER_DK);
    gift(g, 10.8, -54.4, 6.8, 6, -0.18, SNOW, '#D3DBE5', RUBY_HI, GARNET);
    g.fillStyle = RG(g, 9, -51, 0.5, 11.6, -49, 7, 0, EMER_HI, 1, EMER_DK); g.fill(SACK_LIP);
    inner(g, SACK_LIP, 'rgba(3,26,16,0.5)', 1, 0, -0.5);
    silverTube(g, P('M7.6,-46.4 C10,-45.4 13.8,-45.4 16.4,-46.6'), 1.05);   // шнур — серебро
    bell(g, 8.2, -44.6, 0.95);

    /* шуба — рубиновый бархат */
    g.fillStyle = RG(g, 25, -38, 1, 29, -30, 17, 0, RUBY_HI, 0.4, RUBY, 1, GARNET); g.fill(COAT);
    inner(g, COAT, 'rgba(40,0,10,0.55)', 2.2, -0.9, -0.8);
    glow(g, COAT, 23.6, -39.4, 3, 2.2, '#FFFFFF', 0.26);
    /* ремень — графит */
    g.save(); g.clip(COAT);
    g.fillStyle = LG(g, 0, -31.2, 0, -27.4, 0, '#535A63', 0.45, GRAPH, 1, GRAPH_DK);
    g.beginPath(); g.moveTo(16.4, -27.6); g.lineTo(43, -28.4); g.lineTo(43, -31.4); g.lineTo(16.6, -30.6); g.closePath(); g.fill();
    g.restore();
    /* мех по борту шубы и серебряная пряжка на нём */
    fur(g, FUR_FRONT, -39, -21);
    const bk = P('M31.4,-32 L35.8,-32.2 Q36.6,-32.2 36.6,-31.4 L36.6,-27.8 Q36.6,-27 35.8,-27 L31.4,-26.8 Q30.6,-26.8 30.6,-27.6 L30.6,-31.2 Q30.6,-32 31.4,-32 Z '
      + 'M32.1,-30.8 L32.1,-28.2 L35.1,-28.3 L35.1,-30.9 Z');
    g.fillStyle = LG(g, 30.6, -32.2, 36.6, -26.8, 0, SNOW, 0.35, SILV, 0.8, SILV_MID, 1, SILV_DK); g.fill(bk, 'evenodd');
  };

  /* передний план: голова (лицо, борода, усы) и сани */
  const headT = (g) => { g.translate(HEAD_P[0], HEAD_P[1]); g.scale(HEAD_K, HEAD_K); g.translate(-HEAD_P[0], -HEAD_P[1]); };
  const paintFront = (g) => {
    g.save(); headT(g);
    fur(g, HAIR, -52, -42);
    g.fillStyle = RG(g, 36.4, -49.6, 0.5, 35.4, -47.6, 6.2, 0, '#FDEDE9', 0.55, SKIN, 1, SKIN_DK); g.fill(FACE);
    glow(g, FACE, 33.3, -46.4, 2.1, 1.7, '#E46E82', 0.7);   // румянец
    glow(g, FACE, 38.4, -46.6, 1.5, 1.2, '#E46E82', 0.5);
    /* глаза — маленькие тёмные точки с искоркой; над ними белые брови */
    g.fillStyle = GRAPH; g.beginPath(); g.ellipse(35, -48.5, 0.6, 0.72, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(38.3, -48.7, 0.52, 0.66, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(35.2, -48.8, 0.2, 0, TAU); g.arc(38.45, -49, 0.18, 0, TAU); g.fill();
    g.fillStyle = LG(g, 0, -51.4, 0, -49.6, 0, SNOW, 1, FROST); g.fill(BROWS);
    fur(g, BEARD, -48, -34.6);
    g.save(); g.clip(BEARD); g.strokeStyle = 'rgba(130,150,175,0.22)'; g.lineWidth = 0.26; g.beginPath();   // мягкие пряди
    g.moveTo(32.6, -43); g.quadraticCurveTo(32.6, -40.4, 34, -38.6); g.moveTo(35.6, -42.4); g.quadraticCurveTo(35.6, -40, 36.4, -38.2);
    g.moveTo(38.4, -42.6); g.quadraticCurveTo(38.6, -40.8, 38.2, -39.4); g.stroke(); g.restore();
    g.fillStyle = '#B23A52'; g.fill(SMILE);   // улыбка из-под усов
    g.fillStyle = LG(g, 0, -46.6, 0, -43, 0, SNOW, 0.6, '#F3F6F9', 1, '#D2DBE6'); g.fill(MOUST);
    inner(g, MOUST, 'rgba(96,116,142,0.3)', 0.8, -0.2, -0.4);
    g.fillStyle = RG(g, 39.1, -47.3, 0.1, 39.6, -46.6, 1.5, 0, '#FFF1EE', 0.4, '#F2BDB9', 1, '#D98E90');   // нос
    g.beginPath(); g.arc(39.6, -46.6, 1.38, 0, TAU); g.fill();
    g.restore();

    /* сани поверх Санты: глубокий лак бордо, сдержанный блик, серебряный кант, завитки на носу и задке, снежинка-медальон */
    g.fillStyle = LG(g, 0, -37, 0, -8, 0, LAC_HI, 0.32, LAC, 0.78, LAC_DK, 1, GARNET); g.fill(SL_BODY);
    inner(g, SL_BODY, 'rgba(30,0,8,0.6)', 2.6, -1, -1.3);
    g.save(); g.clip(SL_BODY);
    g.globalAlpha = 0.18; g.fillStyle = LG(g, 0, -20.4, 0, -17.2, 0, 'rgba(255,255,255,0)', 0.5, 'rgba(255,240,244,1)', 1, 'rgba(255,255,255,0)');
    g.beginPath(); g.moveTo(9, -20.4); g.bezierCurveTo(24, -19.4, 44, -19.4, 61, -22); g.lineTo(61.4, -19.6); g.bezierCurveTo(44, -16.6, 24, -16.6, 9, -17.4); g.closePath(); g.fill();
    g.globalAlpha = 0.15; g.fillStyle = '#FFFFFF';
    g.beginPath(); g.ellipse(7.6, -31, 0.9, 4.2, 0.25, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(62.6, -26.4, 0.75, 3.8, -0.2, 0, TAU); g.fill();
    g.restore();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(40,0,10,0.4)'; g.lineWidth = 0.42; g.save(); g.translate(0.22, 0.32); g.stroke(SL_PANEL); g.restore();
    g.strokeStyle = 'rgba(255,225,232,0.5)'; g.lineWidth = 0.4; g.stroke(SL_PANEL);
    silverTube(g, SL_RIM, 1.05); silverTube(g, SL_FRONT_RIM, 1.05);
    silverTube(g, SL_CURL_F, 0.9); silverTube(g, SL_CURL_B, 0.9);
    /* серебряная снежинка-медальон на борту */
    g.save(); g.translate(34, -13.6);
    g.fillStyle = RG(g, -0.8, -0.8, 0.2, 0, 0, 4.4, 0, 'rgba(255,255,255,0.22)', 1, 'rgba(255,255,255,0)'); g.beginPath(); g.arc(0, 0, 4.4, 0, TAU); g.fill();
    g.lineCap = 'round'; g.strokeStyle = SILV; g.lineWidth = 0.46; g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 6, c = Math.cos(a), s2 = Math.sin(a);
      g.moveTo(0, 0); g.lineTo(c * 3.1, s2 * 3.1);
      for (const sd of [-1, 1]) { const a2 = a + sd * 0.8; g.moveTo(c * 1.8, s2 * 1.8); g.lineTo(c * 1.8 + Math.cos(a2) * 1, s2 * 1.8 + Math.sin(a2) * 1); }
    }
    g.stroke(); g.fillStyle = SNOW; g.beginPath(); g.arc(0, 0, 0.55, 0, TAU); g.fill(); g.restore();
    /* стойки и полоз — серебро */
    silverTube(g, SL_STRUT, 1.15);
    silverTube(g, SL_RUN, 1.6);
  };

  /* колпак: конус и хвост с помпоном (fl — взмах хвоста, рад), отворот — белый мех */
  const paintHat = (g, fl) => {
    g.save(); headT(g);
    const px = 34.4, py = -60.4, ang = Math.PI - 0.42 + fl, len = 9;
    const tx = px + Math.cos(ang) * len, ty = py + Math.sin(ang) * len;
    const mx = px - 3.2 + fl * 0.6, my = py - 2 + fl * 2.4;
    const cone = ribbon([35.6, -52.4, 35.3, -57, px, py, mx, my, tx, ty], [10.6, 8.2, 4.6, 2.8, 1.4], 8);
    g.save(); g.beginPath(); g.rect(14, -80, 40, 27.6); g.clip();   // конус — только выше отворота: лоб и глаза открыты
    g.fillStyle = RG(g, 33, -58.6, 0.5, 34, -56, 10, 0, RUBY_HI, 0.45, RUBY, 1, GARNET); g.fill(cone);
    inner(g, cone, 'rgba(40,0,10,0.55)', 1.6, -0.7, -0.6, [18, -68, 45, -50]);
    glow(g, cone, 33.2, -58.2, 1.4, 2.4, '#FFFFFF', 0.28);
    g.restore();
    const brim = blob([30.2, -51.6, 1.7, 32.4, -52.2, 1.85, 34.8, -52.6, 1.9, 37.2, -52.7, 1.9, 39.4, -52.5, 1.8, 41, -51.9, 1.5]);
    fur(g, brim, -54.6, -50, 0, [27.8, -55, 43, -49.4]);
    const pom = blob([tx, ty, 2, tx - 1.05, ty - 0.75, 1.25, tx + 1.05, ty - 0.65, 1.2, tx - 0.85, ty + 1.05, 1.2, tx + 0.95, ty + 0.95, 1.15]);
    fur(g, pom, ty - 2.3, ty + 2.3, 0, [tx - 3, ty - 3, tx + 3, ty + 3]);
    g.restore();
  };

  /* рука в рукаве: держит вожжи (w = 0) или машет (w = 1, osc — взмах кисти). Плечо — за бородой */
  const armPose = (w, osc) => {
    const [sx, sy] = SHOULDER;
    const ex = lerp(36.6, 43.4, w), ey = lerp(-31.4, -37, w);
    const ha = lerp(Math.atan2(-0.3, 7.4), -1.05 + osc, w), hl = lerp(7.4, 8.8, w);
    return { sx, sy, ex, ey, ha, hl, hx: ex + Math.cos(ha) * hl, hy: ey + Math.sin(ha) * hl };
  };
  const paintArm = (g, w, osc) => {
    const a = armPose(w, osc), c = Math.cos(a.ha), s = Math.sin(a.ha);
    const wx = a.ex + c * a.hl * 0.7, wy = a.ey + s * a.hl * 0.7;
    const sleeve = ribbon([a.sx, a.sy, a.ex, a.ey, wx, wy], [5.8, 4.6, 4.1], 7);
    g.fillStyle = RG(g, a.sx - 1, a.sy - 1.6, 0.5, a.ex, a.ey, 9, 0, RUBY_HI, 0.5, RUBY, 1, GARNET); g.fill(sleeve);
    inner(g, sleeve, 'rgba(40,0,10,0.55)', 1.4, -0.5, -0.7, [Math.min(a.sx, a.ex, wx) - 3.5, Math.min(a.sy, a.ey, wy) - 3.5, Math.max(a.sx, a.ex, wx) + 3.5, Math.max(a.sy, a.ey, wy) + 3.5]);
    /* манжета — мех */
    const cuff = blob([wx, wy, 2.25, wx + c * 0.9 - s * 1.3, wy + s * 0.9 + c * 1.3, 1.45, wx + c * 0.9 + s * 1.3, wy + s * 0.9 - c * 1.3, 1.45]);
    fur(g, cuff, wy - 2.6, wy + 2.6, 0, [wx - 3.6, wy - 3.6, wx + 3.6, wy + 3.6]);
    /* варежка — графит с бликом */
    const hx = a.hx, hy = a.hy;
    g.fillStyle = RG(g, hx - 0.8, hy - 0.9, 0.1, hx, hy, 2.4, 0, '#5B626C', 0.5, GRAPH, 1, GRAPH_DK);
    g.beginPath(); g.ellipse(hx, hy, 2.1, 1.72, a.ha, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx + Math.cos(a.ha - 1.45) * 1.65, hy + Math.sin(a.ha - 1.45) * 1.65, 0.8, 0, TAU); g.fill();
  };

  /* ---------- олень: кадр галопа целиком — серебристо-белый, объём мягкой тенью по низу и бликами, рога серебро ---------- */
  /* слой для частей, которые должны слиться в одну форму (корпус + ближние ноги): заливка, тень у краёв всей формы,
     блики — без швов в местах, где нога выходит из корпуса */
  const LAY = [];
  const layerOf = (g, i) => {
    const cv = g.canvas;
    let c = LAY[i];
    if (!c) c = LAY[i] = document.createElement('canvas');
    if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
    const lg = c.getContext('2d');
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1;
    lg.shadowColor = 'rgba(0,0,0,0)'; lg.shadowBlur = 0; lg.shadowOffsetX = 0; lg.shadowOffsetY = 0;
    lg.clearRect(0, 0, c.width, c.height);
    lg.setTransform(g.getTransform()); lg.lineCap = 'round'; lg.lineJoin = 'round';
    return lg;
  };
  const flatten = (g, lg) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lg.canvas, 0, 0); g.restore(); };
  /* тень внутрь у краёв всего слоя (по его прозрачности) */
  const innerL = (lg, col, blur, dx, dy) => {
    const c = lg.canvas, w = c.width, h = c.height;
    SCR = SCR || document.createElement('canvas');
    if (SCR.width < w || SCR.height < h) { SCR.width = Math.max(SCR.width, w); SCR.height = Math.max(SCR.height, h); }
    const sg = SCR.getContext('2d');
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'copy'; sg.fillStyle = '#000'; sg.fillRect(0, 0, w, h);
    sg.globalCompositeOperation = 'destination-out'; sg.drawImage(c, 0, 0);
    lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-atop';
    lg.shadowColor = col; lg.shadowBlur = blur * KPX; lg.shadowOffsetX = dx * KPX; lg.shadowOffsetY = dy * KPX;
    lg.drawImage(SCR, 0, 0, w, h, 0, 0, w, h);
    lg.restore();
  };
  /* мягкое пятно только поверх уже нарисованного в слое */
  const glowL = (lg, x, y, rx, ry, col, a) => {
    lg.save(); lg.globalCompositeOperation = 'source-atop';
    lg.translate(x, y); lg.scale(1, ry / rx);
    lg.globalAlpha = a; lg.fillStyle = RG(lg, 0, 0, 0, 0, 0, rx, 0, col, 1, col + '00');
    lg.beginPath(); lg.arc(0, 0, rx, 0, TAU); lg.fill();
    lg.restore();
  };
  /* размытая линия (складка мышцы) только поверх слоя: сама линия уходит далеко за холст, на место ложится её тень */
  const blurStroke = (lg, p, col, lw, blur) => {
    const m = lg.getTransform(), OFF = 4000;
    lg.save(); lg.globalCompositeOperation = 'source-atop';
    lg.shadowColor = col; lg.shadowBlur = blur * KPX; lg.shadowOffsetX = m.a * OFF; lg.shadowOffsetY = m.b * OFF;
    lg.translate(-OFF, 0); lg.strokeStyle = '#000'; lg.lineWidth = lw; lg.stroke(p);
    lg.restore();
  };
  /* углы звеньев ноги в фазе u (0..1): плавная кривая через 4 опорные позы по кругу */
  const gaitAng = (keys, u, out) => {
    const n = keys.length, x = (((u % 1) + 1) % 1) * n, i = Math.floor(x), t = x - i, t2 = t * t, t3 = t2 * t;
    for (let j = 0; j < 3; j++) {
      const p0 = keys[(i + n - 1) % n][j], p1 = keys[i][j], p2 = keys[(i + 1) % n][j], p3 = keys[(i + 2) % n][j];
      out[j] = 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }
    return out;
  };
  const GA = [0, 0, 0];
  /* нога: плавная полоса «корпус — колено — бабка — копыто»; копыто — графит */
  const legGeo = (k, ph, far) => {
    const L = LEG[k], W = L.w, a = gaitAng(GAIT[k], ph / TAU, GA);
    let x = L.at[0] - (far ? 1.3 : 0), y = L.at[1] - (far ? 0.6 : 0);
    const pts = [x, y];
    for (let i = 0; i < 3; i++) { x += Math.sin(a[i]) * L.l[i]; y += Math.cos(a[i]) * L.l[i]; pts.push(x, y); }
    const hx = lerp(pts[4], pts[6], 0.42), hy = lerp(pts[5], pts[7], 0.42);
    return {
      leg: ribbon(pts, W, 7),
      hoof: ribbon([hx, hy, pts[6], pts[7]], [W[2] * 1.06, W[3] * 1.22], 3),
      top: pts[1], bot: Math.max(pts[3], pts[5], pts[7]),
    };
  };
  /* сужающаяся ветвь рога вдоль цепочки кубических кривых — контур с острым кончиком, в Path2D (из варианта B) */
  const taperCurve = (p, s, w0, w1) => {
    const TP = [], n = (s.length - 2) / 6, st = 8;
    for (let j = 0; j < n; j++) {
      const o = j * 6;
      for (let i = j ? 1 : 0; i <= st; i++) {
        const t = i / st, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        TP.push(a * s[o] + b * s[o + 2] + c * s[o + 4] + d * s[o + 6], a * s[o + 1] + b * s[o + 3] + c * s[o + 5] + d * s[o + 7]);
      }
    }
    const m = TP.length / 2, L = [], R = [];
    for (let i = 0; i < m; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(m - 1, i + 1);
      let tx = TP[i1 * 2] - TP[i0 * 2], ty = TP[i1 * 2 + 1] - TP[i0 * 2 + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = lerp(w0, w1, Math.pow(i / (m - 1), 0.8)) / 2;
      L.push(TP[i * 2] - ty * w, TP[i * 2 + 1] + tx * w); R.push(TP[i * 2] + ty * w, TP[i * 2 + 1] - tx * w);
    }
    p.moveTo(L[0], L[1]);
    for (let i = 1; i < m; i++) p.lineTo(L[i * 2], L[i * 2 + 1]);
    p.lineTo(TP[(m - 1) * 2] + (TP[(m - 1) * 2] - TP[(m - 2) * 2]) * 0.6, TP[(m - 1) * 2 + 1] + (TP[(m - 1) * 2 + 1] - TP[(m - 2) * 2 + 1]) * 0.6);
    for (let i = m - 1; i >= 0; i--) p.lineTo(R[i * 2], R[i * 2 + 1]);
    p.closePath();
  };
  const ANT_PATH = new Path2D(), ANT_MID = new Path2D();
  for (const [sp, w0, w1] of ANT) taperCurve(ANT_PATH, sp, w0, w1);
  { const sp = ANT[0][0]; ANT_MID.moveTo(sp[0], sp[1]); for (let i = 2; i < sp.length; i += 6) ANT_MID.bezierCurveTo(sp[i], sp[i + 1], sp[i + 2], sp[i + 3], sp[i + 4], sp[i + 5]); }
  /* рог: тонкий контур (виден только снаружи), заливка серебром — у основания темнее, к кончикам светлее, блик по стволу.
     Дальний — светлее, чуть меньше, сдвинут вперёд и повёрнут на 0,2 рад (как в варианте B) */
  const paintAntlers = (g, far) => {
    const u = far ? ANT_K * 0.92 : ANT_K;   // единица короны в единицах оленя
    g.save();
    g.translate(ANT_B[0] + (far ? 2.8 : 0), ANT_B[1] - (far ? 0.4 : 0));
    if (far) g.rotate(0.2);
    g.scale(u, u);
    g.strokeStyle = far ? 'rgba(66,78,96,0.5)' : OUTL; g.lineWidth = 0.6 / u; g.stroke(ANT_PATH);
    g.fillStyle = far ? LG(g, 0, 0, 0, -18.5, 0, '#A3AEBC', 1, '#E4E9EF') : LG(g, 0, 0, 0, -18.5, 0, '#6F7A89', 0.4, '#AEB8C4', 1, '#F1F4F7');
    g.fill(ANT_PATH);
    if (!far) { g.save(); g.clip(ANT_PATH); g.translate(-0.4, -0.3); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.5; g.stroke(ANT_MID); g.restore(); }
    g.restore();
  };
  const OUTL = 'rgba(66,78,96,0.9)';
  const DEER_SH = '#AFBCCC';   // тень снизу у белого меха оленя — на тон глубже, чем у Санты: олень не теряется на голубом фоне
  const D_MUSCLE = [P('M-6.6,-6 C-5.6,-2.8 -6,0.4 -7.5,3.2'), P('M8.4,-8 C7.8,-4.6 8.6,-1.4 10.6,1.6')];
  const paintDeer = (g, ph) => {
    g.rotate(deerPitch(ph));
    /* дальние рог и ноги — в тени: на тон холоднее и темнее ближних (глубина) */
    paintAntlers(g, true);
    for (const k of ['h', 'f']) {
      const L = legGeo(k, ph + 0.42, true);
      g.strokeStyle = OUTL; g.lineWidth = 0.8; g.stroke(L.leg);
      g.fillStyle = LG(g, 0, L.top, 0, L.bot, 0, '#909DB0', 1, '#69788E'); g.fill(L.leg);
      g.fillStyle = GRAPH_DK; g.fill(L.hoof);
    }
    /* ближние части: общий контур тонкой линией (виден только снаружи), потом — одна форма в слое */
    const hN = legGeo('h', ph, false), fN = legGeo('f', ph, false);
    g.strokeStyle = OUTL; g.lineWidth = 0.8;
    for (const p of [D_TAIL, D_EAR, hN.leg, fN.leg, D_BODY]) g.stroke(p);
    const lg = layerOf(g, 0);
    lg.fillStyle = LG(lg, 0, 1, 0, 17, 0, '#B9C3D0', 0.4, '#DCE2EA', 1, '#A3AEBF');
    lg.fill(hN.leg); lg.fill(fN.leg);
    lg.fillStyle = GRAPH_DK; lg.fill(hN.hoof); lg.fill(fN.hoof);   // копыта — в слое: подогнутая нога прячется за корпус
    lg.fillStyle = LG(lg, 0, -22.8, 0, 4.4, 0, SNOW, 0.42, '#F4F6F9', 0.7, '#D8E0E9', 0.88, '#B5C1D0', 1, '#9AA7BA');
    lg.fill(D_BODY);
    innerL(lg, 'rgba(48,66,92,0.52)', 2.1, -0.7, -1.25);
    /* мышцы: передний край бедра и задний край лопатки — мягкие складки; блики на бедре, лопатке, спине и лбу */
    blurStroke(lg, D_MUSCLE[0], 'rgba(64,84,112,0.42)', 0.9, 1.5);
    blurStroke(lg, D_MUSCLE[1], 'rgba(64,84,112,0.3)', 0.8, 1.4);
    glowL(lg, -10.8, -3.4, 4.2, 4.0, '#FFFFFF', 0.55);
    glowL(lg, 13.2, -5.6, 3.2, 3.5, '#FFFFFF', 0.45);
    glowL(lg, 0, -7.9, 10, 1.6, '#FFFFFF', 0.8);
    glowL(lg, D_FORE[0], D_FORE[1], 2.8 * HKF, 1.2 * HKF, '#FFFFFF', 0.7);
    flatten(g, lg);
    /* хвост — белый мех */
    fur(g, D_TAIL, -11, -7.8, DEER_SH, [-15, -12, -10, -7.6]);
    /* ухо */
    g.fillStyle = LG(g, 14, -23.2, 19.8, -19.2, 0, '#E4EAF1', 1, '#FFFFFF'); g.fill(D_EAR);
    g.fillStyle = 'rgba(190,96,116,0.28)'; g.fill(D_EAR_IN);
    /* упряжь бордо: ошейник с бубенцами, подпруга с серебряной пряжкой */
    const collar = ribbon([11.4, -12.4, 13.9, -8.8, 16.6, -4.4], [2.3, 2.5, 2.4], 6);
    g.save(); g.clip(D_BODY);
    g.fillStyle = LG(g, 0, -12, 0, -4, 0, RUBY_HI, 0.5, RUBY, 1, GARNET); g.fill(collar);
    inner(g, collar, 'rgba(40,0,10,0.5)', 0.7, -0.25, -0.4, [10, -14, 18, -3]);
    const girth = ribbon([5.9, -10, 5.7, -3, 5, 4.2], [2.1, 2.05, 2.0], 5);
    g.fillStyle = LG(g, 0, -10, 0, 4.4, 0, RUBY_HI, 0.45, RUBY, 1, GARNET); g.fill(girth);
    inner(g, girth, 'rgba(40,0,10,0.45)', 0.7, -0.25, -0.35, [3.8, -11.2, 7.2, 5.4]);
    g.restore();
    /* белая «грива» под шеей — мягкие пряди поверх ошейника */
    g.fillStyle = LG(g, 0, -15.6, 0, -5.4, 0, SNOW, 0.6, '#F3F6F9', 1, '#CDD6E2'); g.fill(D_RUFF);
    inner(g, D_RUFF, 'rgba(96,116,142,0.3)', 0.8, -0.25, -0.4, [16.2, -16.2, 24.2, -5]);
    g.save(); g.clip(D_RUFF); g.strokeStyle = 'rgba(140,156,178,0.35)'; g.lineWidth = 0.2; g.stroke(D_RUFF_LN); g.restore();   // пряди
    g.fillStyle = LG(g, 4.5, -1.8, 6.7, 0.6, 0, SNOW, 0.5, SILV, 1, SILV_DK);   // пряжка
    g.beginPath(); if (g.roundRect) g.roundRect(4.4, -1.6, 2.1, 2.3, 0.35); else g.rect(4.4, -1.6, 2.1, 2.3); g.fill();
    g.fillStyle = GARNET; g.fillRect(4.95, -1.05, 1.0, 1.2);
    bell(g, 12.8, -10.1, 0.95); bell(g, 14.4, -7.5, 1.05); bell(g, 15.8, -4.9, 0.95);
    /* уздечка — тонкие ремешки бордо, серебряное кольцо у рта (удила) */
    g.lineCap = 'round'; g.strokeStyle = GARNET; g.lineWidth = 0.5; g.stroke(D_BRIDLE);
    g.fillStyle = LG(g, D_BIT[0] - 0.6, D_BIT[1] - 0.6, D_BIT[0] + 0.6, D_BIT[1] + 0.6, 0, SNOW, 1, SILV_MID); g.beginPath(); g.arc(D_BIT[0], D_BIT[1], 0.62, 0, TAU); g.fill();
    /* мордочка: большой тёмный глаз с искоркой и мягким веком, графитовый нос, рот */
    g.fillStyle = GRAPH_DK; g.beginPath(); g.ellipse(D_EYE[0], D_EYE[1], 0.98 * HKF, 0.82 * HKF, -0.15, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(D_GLINT[0], D_GLINT[1], 0.3, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(66,78,96,0.5)'; g.lineWidth = 0.22; g.stroke(D_LID);
    g.fillStyle = RG(g, D_NOSE_HI[0], D_NOSE_HI[1], 0.1, D_NOSE[0] + 0.05, D_NOSE[1] + 0.05, 1.1 * HKF, 0, '#646C77', 1, GRAPH_DK);
    g.beginPath(); g.ellipse(D_NOSE[0], D_NOSE[1], 0.98 * HKF, 0.8 * HKF, 0.55, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(66,78,96,0.7)'; g.lineWidth = 0.22; g.stroke(D_MOUTH);
    /* ближний рог — поверх головы */
    paintAntlers(g, false);
  };
  /* ---------- искры: заготовки — серебристо-белые звёздочки с мягким ореолом, точки, снежинки ---------- */
  let SPARK = null;
  const makeSparks = (dpr) => {
    /* искорка: тонкий крест из четырёх лучей (длинные — по осям, короткие — по диагоналям), белое ядро, серебристые концы */
    const star = (r, core, edge, halo) => sprite(dpr, -r * 1.6, -r * 1.6, r * 1.6, r * 1.6, (g) => {
      g.fillStyle = RG(g, 0, 0, 0, 0, 0, r * 1.5, 0, halo, 1, 'rgba(150,172,206,0)'); g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fill();
      const ray = (len, wd, rot) => {
        g.save(); g.rotate(rot); g.beginPath();
        g.moveTo(0, -len); g.quadraticCurveTo(wd * 0.25, -wd * 0.25, len, 0); g.quadraticCurveTo(wd * 0.25, wd * 0.25, 0, len);
        g.quadraticCurveTo(-wd * 0.25, wd * 0.25, -len, 0); g.quadraticCurveTo(-wd * 0.25, -wd * 0.25, 0, -len);
        g.fillStyle = RG(g, 0, 0, 0, 0, 0, len, 0, core, 0.3, core, 1, edge); g.fill(); g.restore();
      };
      ray(r, r * 0.55, 0); ray(r * 0.5, r * 0.4, Math.PI / 4);
      g.fillStyle = core; g.beginPath(); g.arc(0, 0, r * 0.16, 0, TAU); g.fill();
    });
    const flake = (r, col) => sprite(dpr, -r - 1, -r - 1, r + 1, r + 1, (g) => {
      g.strokeStyle = col; g.lineWidth = 0.7; g.lineCap = 'round'; g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), b = r * 0.56, tl = r * 0.32;
        g.moveTo(0, 0); g.lineTo(c * r, s * r);
        for (const sd of [-1, 1]) { const a2 = a + sd * 0.78; g.moveTo(c * b, s * b); g.lineTo(c * b + Math.cos(a2) * tl, s * b + Math.sin(a2) * tl); }
      }
      g.stroke();
    });
    const dot = (r, c0, c1) => sprite(dpr, -r - 1, -r - 1, r + 1, r + 1, (g) => {
      g.fillStyle = RG(g, -r * 0.3, -r * 0.35, 0, 0, 0, r, 0, c0, 1, c1); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    });
    const H = 'rgba(150,172,206,0.4)';
    SPARK = {
      dpr,
      trail: [star(2.6, SNOW, '#8E9DB2', H), star(3.4, SNOW, '#8796AC', H), star(2.2, SNOW, '#A2AFC1', H), star(1.8, SNOW, '#B4C0D0', H),
        flake(2.8, '#9AA6B6'), flake(3.4, '#AEB9C7'), dot(0.8, SNOW, '#8E9DB2'), dot(0.7, SNOW, '#A2AFC1')],
      burst: [star(4, SNOW, '#8796AC', H), star(5.2, SNOW, '#7F8EA4', H), star(4.2, '#FFF0F3', RUBY_HI, 'rgba(201,61,89,0.24)'), star(3.8, '#EFFFF7', EMER_HI, 'rgba(61,167,124,0.24)'),
        flake(4.4, '#9AA6B6'), flake(3.6, '#AEB9C7'), dot(1.4, '#F28CA0', GARNET), dot(1.4, '#7FD3AC', EMER_DK), dot(1.1, SNOW, '#8F9DB0'), star(3.4, SNOW, '#97A5B8', H)],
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

  /* размеры под экран: телефон — 2 оленя и ~195 px, компьютер — 3 оленя и ~270 px (S0). Перед пролётом размер может
     стать немного меньше — до 0,7 от обычного, если иначе над заголовком не помещается (см. «где лететь») */
  const TEAM = (n) => ({ x0: -3, x1: 106 + (n - 1) * 50 + 30 });   // от задка полоза до носа вожака
  let S0 = 1;
  /* заготовки по размеру: размер выбирается перед каждым пролётом (из четырёх), рисуем один раз. Каждый кадр строится,
     когда понадобился впервые, и заранее — в свободное время браузера (prewarm): на старте пролёта ничего не подтормаживает */
  const HAT_N = 8, HAT_A = -0.16, HAT_B = 0.3;   // колпак: 8 положений хвоста
  const ARM_W = 4, ARM_O = 3;                    // рука: «держит вожжи» + 4 ступени подъёма × 7 положений кисти
  const SPRS = new Map();
  const getSet = (s, dpr) => {
    const key = s.toFixed(4) + '|' + dpr;
    let set = SPRS.get(key);
    if (set) return set;
    const k = s * dpr, kd = s * RS * dpr;
    set = {
      key, back: null, front: null, hat: [], arm: [], deer: [],
      getBack() { return this.back || (this.back = sprite(k, -3.5, -62, 44.5, -15.5, paintBack)); },
      getFront() { return this.front || (this.front = sprite(k, -5.5, -55, 81.5, 4.5, paintFront)); },
      getHat(i) { return this.hat[i] || (this.hat[i] = sprite(k, 18, -68, 45, -48, (g) => paintHat(g, HAT_A + ((HAT_B - HAT_A) * i) / (HAT_N - 1)))); },
      getArm(i) {
        if (this.arm[i]) return this.arm[i];
        const wi = i ? 1 + (((i - 1) / (2 * ARM_O + 1)) | 0) : 0, oi = i ? ((i - 1) % (2 * ARM_O + 1)) - ARM_O : 0, w = wi / ARM_W;
        return (this.arm[i] = sprite(k, 26, -52.5, 54, -25, (g) => paintArm(g, w, (0.38 * w * oi) / ARM_O)));
      },
      getDeer(i) { return this.deer[i] || (this.deer[i] = sprite(kd, -33.6, -36.6, 39, 23.6, (g) => paintDeer(g, (i / DEER_NF) * TAU))); },
      /* в полёте: готовый кадр или ближайший готовый (пока остальные строятся в очереди) — кадр не ждёт рисования */
      near(arr, i, n, get) {
        if (arr[i]) return [arr[i], i];
        for (let d = 1; d <= n >> 1; d++) { const a = (i + d) % n, b = (i - d + n) % n; if (arr[a]) return [arr[a], a]; if (arr[b]) return [arr[b], b]; }
        return [get.call(this, i), i];
      },
    };
    if (SPRS.size >= 4) SPRS.clear();
    SPRS.set(key, set);
    return set;
  };
  /* заранее, понемногу, когда браузер свободен: кадры оленя, сани, колпак, рука с вожжами; рука, которая машет, — после */
  const idle = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60);
  /* очередь заготовок: строится понемногу — в свободное время браузера и в кадрах, пока упряжка ещё за краем экрана
     (в начале пролёта она ~1,5 с летит невидимой — за это время готовы все кадры), так что на экране только drawImage */
  /* заготовки — с коротким сроком ожидания: на занятом телефоне свободного времени почти нет, и с 400 мс до первого
     пролёта успевали только 4–7 кадров оленя из 12; с 150 мс — все кадры, сани и колпак за 2–4 с (задача — 2–4 мс).
  /* в полёте — реже (400 мс): заготовки не отнимают кадры у пролёта */
  const idleW = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: flying ? 400 : 150 }) : (f) => setTimeout(() => f({ timeRemaining: () => 8 }), flying ? 120 : 40);
  let WARM = [], warmIdle = false;
  const warmStep = (ms) => { const t = performance.now(); do { WARM.shift()(); } while (WARM.length && performance.now() - t < ms); };
  const prewarm = (set, wave) => {
    const jobs = [];
    /* сперва то, без чего кадр не нарисовать (по одному кадру оленя и колпака, сани, рука с вожжами); остальные кадры —
       вразбивку (0, 6, 3, 9, …): пока строятся, в полёте берётся ближайший готовый, и бег уже похож на бег */
    jobs.push(() => set.getDeer(0), () => set.getBack(), () => set.getFront(), () => set.getHat(3), () => set.getArm(0));
    for (const i of [6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11]) jobs.push(() => set.getDeer(i));
    for (const i of [0, 7, 5, 1, 6, 2, 4]) jobs.push(() => set.getHat(i));
    if (wave) for (let i = 1; i <= ARM_W * (2 * ARM_O + 1); i++) jobs.push(() => set.getArm(i));
    WARM = jobs;
    const step = (dl) => {
      warmIdle = false;
      if (!WARM.length) return;
      const t = performance.now();
      while (WARM.length && (performance.now() - t < 3) && (!dl || dl.timeRemaining() > 2 || performance.now() - t < 1)) WARM.shift()();   // по 3 мс: длинных задач меньше
      if (WARM.length) { warmIdle = true; idleW(step); }
    };
    if (!warmIdle) { warmIdle = true; idleW(step); }
  };
  const setScale = (s) => {
    S = s;
    const key = S.toFixed(4) + '|' + DPR;
    if (key === sprKey) return;
    sprKey = key;
    SPR = getSet(S, DPR);
  };
  const layout = () => {
    W = document.documentElement.clientWidth || window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    phone = W < 600; N = phone ? 2 : 3;
    /* компьютер: упряжка до ~278 px (судья, 2 декабря: 297 px — сильнее заходит на строку «С наступающим 2027») */
    const tw = phone ? clamp(W * 0.5, 172, 205) : clamp(W * 0.19, 250, 270);
    const tm = TEAM(N); S0 = tw / (tm.x1 - tm.x0);
    if (!SPARK || SPARK.dpr !== DPR) makeSparks(DPR);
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
    setScale(p.s); prewarm(SPR, true);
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
    if (SPR) prewarm(SPR, true);   // недостроенные заготовки (рука, которая машет) — в свободное время, до следующего пролёта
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
    const vis = x1 > -2 && x0 < W + 2;   // упряжка хоть краем на экране
    if (!vis && WARM.length) warmStep(3);
    if (vis && (!off || F.fade >= 0)) drawTeam(g);
    if (QS) { DBG.ms.push(performance.now() - f0); if (DBG.ms.length > 1200) DBG.ms.splice(0, 600); }
    if (flying && !document.hidden) raf = requestAnimationFrame(frame);   // следующий кадр — без сброса часов
  };

  /* части упряжки: постромки, олени (кадр галопа), сани с Сантой, колпак, рука, вожжи — всё готовыми заготовками */
  const setT = (g, pt, k) => {
    const c = Math.cos(pt.th), s = Math.sin(pt.th), d = DPR;
    let X = pt.x, Y = pt.y;
    if (Math.abs(pt.th) < 0.004) { X = Math.round(X * d) / d; Y = Math.round(Y * d) / d; }   // без наклона — ровно по пикселю, чётко
    g.setTransform(d * k * F.dir * c, d * k * F.dir * s, -d * k * s, d * k * c, d * X, d * Y);
  };
  const put = (g, sp) => g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
  const deerFrame = (pt) => { let f = Math.round((pt.ph / TAU) * DEER_NF) % DEER_NF; if (f < 0) f += DEER_NF; return f; };
  const BIT = [], DF = [];
  const ARM_N = 1 + ARM_W * (2 * ARM_O + 1);   // заготовок руки: «держит вожжи» + 4 ступени подъёма × 7 положений кисти
  /* вожжи: из варежки (когда машет — от передка саней) к удилам каждого оленя, чуть провисают и вздрагивают */
  const reins = (g, rx, ry) => {
    g.beginPath(); g.moveTo(rx, ry);
    for (let i = 1; i < parts.length; i++) {
      const [bx, by] = BIT[i], sag = (3.2 + Math.sin(T * 5.3 + i * 1.7) * 1.4) * S;
      g.quadraticCurveTo((rx + bx) / 2, Math.max(ry, by) + sag, bx, by); rx = bx; ry = by;
    }
    g.stroke();
  };
  const drawTeam = (g) => {
    const sl = parts[0], kS = S, kD = S * RS, set = SPR;
    for (let i = 1; i < parts.length; i++) DF[i] = set.near(set.deer, deerFrame(parts[i]), DEER_NF, set.getDeer);   // кадр бега каждого оленя
    /* поза руки (держит вожжи или машет) — заранее: вожжи рисуются под оленями. Заготовка — готовая или ближайшая готовая
       (в кадре ничего не строится); поза кисти для вожжей — по той заготовке, что легла на экран */
    let w = 0, sn = 0;
    if (F.wave >= 0) {
      const a = T - F.wave, e = F.waveEnd - T;
      w = smooth(Math.min(a / 0.22, e / 0.3, 1));
      sn = Math.sin(a * 15);
      if (e <= 0) F.wave = -1;
    }
    const wi0 = Math.round(w * ARM_W), oi0 = wi0 ? Math.round(sn * ARM_O) : 0;
    const [armSp, ai] = set.near(set.arm, wi0 ? 1 + (wi0 - 1) * (2 * ARM_O + 1) + oi0 + ARM_O : 0, ARM_N, set.getArm);
    const wi = ai ? 1 + (((ai - 1) / (2 * ARM_O + 1)) | 0) : 0, oi = ai ? ((ai - 1) % (2 * ARM_O + 1)) - ARM_O : 0, wq = wi / ARM_W;
    const hand = armPose(wq, (0.38 * wq * oi) / ARM_O);
    const [hx, hy] = toWorld(sl, hand.hx, hand.hy, kS), [dx2, dy2] = toWorld(sl, 58, -27, kS);
    const rx = lerp(hx, dx2, wq), ry = lerp(hy, dy2, wq);
    for (let i = 1; i < parts.length; i++) BIT[i] = toWorld(parts[i], ...deerAt(DF[i][1], D_BIT), kD);
    /* постромки: тонкий ремень бордо от передка саней к ошейникам */
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.lineCap = 'round';
    g.beginPath();
    let [px, py] = toWorld(sl, 62.4, -16.6, kS); g.moveTo(px, py);
    for (let i = 1; i < parts.length; i++) { const [cx, cy] = toWorld(parts[i], ...deerAt(DF[i][1], D_COLLAR), kD); g.quadraticCurveTo((px + cx) / 2, (py + cy) / 2 + 3 * S, cx, cy); px = cx; py = cy; }
    g.strokeStyle = GARNET; g.lineWidth = Math.max(0.75, 0.8 * S); g.stroke();
    /* вожжи — под оленями: проходят за ними и не перечёркивают рисунок */
    const rw = Math.max(0.7, 0.72 * S);
    g.strokeStyle = GARNET_DK; g.lineWidth = rw; reins(g, rx, ry);
    /* олени: кадр галопа по фазе */
    for (let i = 1; i < parts.length; i++) { setT(g, parts[i], kD); put(g, DF[i][0]); }
    /* сани с Сантой, рука, колпак (хвост с помпоном развевается) */
    setT(g, sl, kS);
    put(g, set.getBack());
    put(g, armSp);
    put(g, set.getFront());
    const fl = Math.sin(T * 7.4) * 0.1 + Math.sin(T * 12.6 + 1) * 0.05 + F.boost * 0.12;
    const hi = Math.round(((clamp(fl, HAT_A, HAT_B) - HAT_A) / (HAT_B - HAT_A)) * (HAT_N - 1));
    put(g, set.near(set.hat, hi, HAT_N, set.getHat)[0]);
    /* над бортом саней вожжи идут поверх саней (от края варежки до носа саней): варежка держит их, дальше они уходят за оленей */
    const [cx0] = toWorld(sl, hand.hx + 2.1, 0, kS), [cx1] = toWorld(sl, 80, 0, kS);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.save(); g.beginPath(); g.rect(Math.min(cx0, cx1), -1e5, Math.abs(cx1 - cx0), 2e5); g.clip();
    g.strokeStyle = GARNET_DK; g.lineWidth = rw; reins(g, rx, ry);
    g.restore();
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
  const boot = () => {
    left = (NOW ? 0.6 : rnd(4, 6)) * 1000; schedule(left / 1000, true);
    idle(() => {   // заготовки — заранее: того размера, какой, скорее всего, выберет первый пролёт (и обычного)
      try {
        if (flying) return;
        layout();
        let s1 = S0; try { s1 = plan(dirNext).s; } catch (e) { /* размер обычный */ }
        prewarm(getSet(s1, DPR), true);   // с рукой, которая машет: до первого пролёта 4–6 с — успевает всё, в полёте ничего не строится
        if (Math.abs(s1 - S0) > 1e-6) { const a = WARM; prewarm(getSet(S0, DPR), false); WARM = a.concat(WARM); }
      } catch (e) { /* заготовки построятся на пролёте */ }
    });
  };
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
        SPR = getSet(S, DPR);
        makeSparks(DPR);
        parts.length = 0; parts.push({ k: 'sl', dx: 0, x: 0, y: 0, th: 0, ph: 0, bob: 0 });
        for (let i = 0; i < n; i++) parts.push({ k: 'deer', dx: 106 + i * 50, x: 0, y: 0, th: 0, ph: (opt.ph || 0) + i * 1.1, bob: 0 });
        F = { dir: opt.dir || 1, x: opt.x || 20 * S, v: 0, boost: 0, wave: opt.wave ? 0 : -1, waveEnd: 9, fade: -1, bbox: [0, 0, 0, 0] };
        T = opt.wave ? (opt.t || 0.5) : 0.3;
        const y = opt.y || 70 * S;
        for (const pt of parts) {
          pt.x = F.x + F.dir * pt.dx * S;
          if (pt.k === 'sl') { pt.y = y; pt.th = 0; } else { const b = smooth(0.5 - 0.5 * Math.cos(pt.ph)); pt.b = b; pt.y = y - 26 * S + (-1.6 * (1 - b) + 0.6) * S; pt.th = 0; }
        }
        const sc = ctx; ctx = c.getContext('2d'); drawTeam(ctx); ctx = sc;
        ({ S, DPR, SPR, SPARK, sprKey, F, N, T, phone } = sv); parts.length = 0; sv.parts.forEach((p) => parts.push(p));
      },
      sprites: (s, d) => getSet(s, d),
      timeBuild: (s, d) => { SPRS.clear(); const set = getSet(s, d), t = performance.now(); for (let i = 0; i < DEER_NF; i++) set.getDeer(i); const t1 = performance.now(); set.getBack(); set.getFront(); for (let i = 0; i < HAT_N; i++) set.getHat(i); const t2 = performance.now(); for (let i = 0; i <= ARM_W * (2 * ARM_O + 1); i++) set.getArm(i); const t3 = performance.now(); SPRS.clear(); sprKey = ''; return { deer: +(t1 - t).toFixed(1), base_hat: +(t2 - t1).toFixed(1), arms: +(t3 - t2).toFixed(1) }; },
    };
  }
})();
