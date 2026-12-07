/* RICCA · конструктор — снег в окне 3D (1 декабря, владелец: «И в 3 д снег добавь, лаг убери, его двигать не удобно,
   и кнопку типо убрать снег»).
   Снег — отдельный 2D-холст поверх 3D (WebGL из-за снега не перерисовывается: в покое модель по-прежнему не рисует ни одного кадра).
   Объём «вокруг мебели»: у каждой снежинки своя глубина. Дальние — маленькие мягкие точки, медленные и бледные; ближние — крупные
   снежинки тонкой линией тем же чернилом, что снег на сайте (js/winter.js, flake), быстрее и заметнее; прозрачность 0,10–0,30.
   Когда модель поворачивают, снежинки смещаются с параллаксом по азимуту и наклону камеры (stage.orbit()): ближние идут за пальцем
   сильнее модели, самые дальние — чуть-чуть в обратную сторону, как будто они за изделием. Так снег читается объёмным.
   1 декабря (проверка: «дальние точки лежат на подушках — снег плоской вуалью перед моделью»): глубина изделия — Z_SOFA.
   Всё, что дальше, — мягкие точки за изделием: на силуэте мебели (stage.outline()) они гаснут и снова появляются за краем,
   как будто пролетают позади. Ближе изделия — только снежинки линией, они и летят поверх мебели.
   Сезон — как у снега на сайте (js/winter.js): с 1 декабря по 14 января по времени Алматы, заранее — ?ny=1, ?ny=0 снимает показ заранее.
   Кнопка «Снег» в окне 3D (#t-snow): «Убрать снег» / «Вернуть снег», выбор общий с сайтом — localStorage['ricca:snow'] = 'off',
   <html data-snow="off">, событие window 'ricca:snow' { detail: { on } }. При «меньше движения» снега и кнопки нет.
   Только режим «Модель»: в «Моей комнате», «Фото комнаты», без 3D и на плоских видах с размерами — скрыт. Свой лёгкий цикл кадров:
   стоит, когда снег выключен, вкладка в фоне или окно 3D вне экрана. В сохранённые фото, чертёж и AR снег не попадает —
   их снимает сцена WebGL, а снег живёт только на экране. */

const STORE = 'ricca:snow';
const FADE_MS = 500;
const TAU = Math.PI * 2;
/* глубина: 0 — далеко за изделием, Z_SOFA — само изделие (параллакс 0: стоит вместе с моделью), 1 — у камеры. Z_STAR — граница
   «звёздочек» и крупных снежинок. Доли при z = rand^1,3: точек за изделием ~51 %, звёздочек ~31 %, снежинок ~17 % */
const Z_SOFA = 0.42, Z_STAR = 0.78;

/* сезон — как js/winter.js (Алматы, 1 декабря — 14 января; ?ny=1 — показать заранее, до конца визита; ?ny=0 — снять этот показ) */
export function snowSeason(loc = location) {
  let show = false, md = [0, 0];
  const q = (loc.search.match(/[?&]ny=([01])\b/) || [])[1];
  try {
    if (q === '1') sessionStorage.setItem('ricca:ny', '1');
    if (q === '0') sessionStorage.removeItem('ricca:ny');
    show = sessionStorage.getItem('ricca:ny') === '1';
  } catch (e) { show = q === '1'; }
  try {
    new Intl.DateTimeFormat('en', { timeZone: 'Asia/Almaty', month: 'numeric', day: 'numeric' }).formatToParts(new Date())
      .forEach((p) => { if (p.type === 'month') md[0] = +p.value; if (p.type === 'day') md[1] = +p.value; });
  } catch (e) { const d = new Date(); md = [d.getMonth() + 1, d.getDate()]; }
  return show;   /* 8 декабря 2026: по дате не включается — только ?ny=1 */
}

const prefGet = () => { try { return localStorage.getItem(STORE) !== 'off'; } catch (e) { return true; } };
const prefSet = (on) => { try { if (on) localStorage.removeItem(STORE); else localStorage.setItem(STORE, 'off'); } catch (e) { /* приватный режим: выбор живёт до перезагрузки */ } };

export function mountSnow({ stage, vp, main, button }) {
  const root = document.documentElement;
  const mqStill = matchMedia('(prefers-reduced-motion: reduce)');
  const season = snowSeason();
  let on = prefGet();
  if (on) delete root.dataset.snow; else root.dataset.snow = 'off';
  const usable = () => season && !mqStill.matches && !!stage && !!vp;
  let sync = () => {};   // видимость холста — ниже, когда он создан

  /* ---------- кнопка ---------- */
  function syncButton() {
    if (!button) return;
    button.hidden = !usable();
    button.setAttribute('aria-pressed', String(on));
    const t = on ? 'Убрать снег' : 'Вернуть снег';   // по-английски — js/cfg-en.js
    if (button.getAttribute('title') !== t) button.setAttribute('title', t);
    const sr = button.querySelector('.sr-only'); if (sr && sr.textContent !== t) sr.textContent = t;
  }
  function setOn(v, { broadcast = true } = {}) {
    v = !!v;
    if (v !== on) { on = v; prefSet(on); }
    if (on) delete root.dataset.snow; else root.dataset.snow = 'off';
    syncButton(); sync();
    if (broadcast) window.dispatchEvent(new CustomEvent('ricca:snow', { detail: { on } }));
  }
  if (button) button.addEventListener('click', () => setOn(!on));
  /* выбор, сделанный на сайте (в другой вкладке) или другим слоем снега на этой странице */
  window.addEventListener('ricca:snow', (e) => { const v = !!(e.detail && e.detail.on); if (v !== on) { on = v; syncButton(); sync(); } });
  window.addEventListener('storage', (e) => { if (e.key === STORE || e.key === null) { const v = prefGet(); if (v !== on) { on = v; if (on) delete root.dataset.snow; else root.dataset.snow = 'off'; syncButton(); sync(); } } });
  syncButton();
  if (!season || !stage || !vp) return { get on() { return on; }, set: (v) => setOn(v), running: false, shown: false, count: 0, frames: 0 };

  /* ---------- холст ---------- */
  const cv = document.createElement('canvas');
  cv.className = 'vp__snow'; cv.setAttribute('aria-hidden', 'true');
  const stageEl = vp && vp.querySelector('.vp__stage');
  if (vp) vp.insertBefore(cv, stageEl ? stageEl.nextSibling : vp.firstChild);
  const g = cv.getContext('2d');
  const INK = (getComputedStyle(root).getPropertyValue('--ink') || '').trim() || '#0A0A0A';
  let W = 1, H = 1, dpr = 1;
  const list = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* глубина z: 0 — далеко за изделием, 1 — у самой камеры; дальних больше, как в настоящем снегопаде */
  function make(f, anyY) {
    const z = Math.pow(Math.random(), 1.3);
    const kind = z < Z_SOFA ? 'dot' : z < Z_STAR ? 'star' : 'flake';
    const t = kind === 'dot' ? z / Z_SOFA : kind === 'star' ? (z - Z_SOFA) / (Z_STAR - Z_SOFA) : (z - Z_STAR) / (1 - Z_STAR);
    const sp = Math.min(1.6, Math.max(0.75, H / 420));   // высокое окно (компьютер) — тот же темп, что на телефоне
    Object.assign(f, {
      z, kind,
      r: kind === 'dot' ? 0.6 + 1.1 * t : kind === 'star' ? 2.2 + 1.6 * t : 4.2 + 3.4 * t,
      a: kind === 'dot' ? 0.1 + 0.08 * t : kind === 'star' ? 0.15 + 0.07 * t : 0.2 + 0.1 * t,
      vy: (7 + 32 * z + rnd(-2, 3)) * sp, vx: rnd(-2, 2.5),
      amp: rnd(3, 9) * (0.5 + z), fr: rnd(0.05, 0.15), ph: rnd(0, TAU),
      rot: rnd(0, Math.PI), vr: rnd(-0.3, 0.3),
      /* параллакс: доля сдвига на радиан поворота камеры — 0 на глубине изделия, за ним до −0,08 (против пальца), перед ним до 0,28 */
      pk: z < Z_SOFA ? -0.08 * (1 - z / Z_SOFA) : 0.28 * (z - Z_SOFA) / (1 - Z_SOFA),
      x: rnd(-8, W + 8), y: anyY ? rnd(-8, H + 8) : rnd(-24, -6),
    });
    return f;
  }
  function size() {
    if (!vp) return;
    const w = Math.max(1, vp.clientWidth), h = Math.max(1, vp.clientHeight), d = Math.min(window.devicePixelRatio || 1, 2);
    if (w === W && h === H && d === dpr && list.length) return;
    const kx = w / W, ky = h / H, had = list.length;
    W = w; H = h; dpr = d;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(20, Math.min(40, Math.round((W * H) / 4500)));
    if (had) list.forEach((f) => { f.x *= kx; f.y *= ky; });
    while (list.length < n) list.push(make({}, true));
    list.length = n;
    place();
  }
  /* где холст 3D внутри окна: силуэт изделия (stage.outline) — в его пикселях. На плоских видах телефона холст короче снизу */
  let ox = 0, oy = 0;
  function place() {
    if (!vp || !stageEl) return;
    const a = stageEl.getBoundingClientRect(), b = vp.getBoundingClientRect();
    ox = a.left - b.left; oy = a.top - b.top;
  }
  /* видна ли точка за изделием: 1 — да, 0 — её закрывает мебель. Край мягкий (от 2 px внутри силуэта до 10 px снаружи) —
     точка не исчезает рывком, а уходит за подлокотник и выходит из-за него */
  function seen(x, y, shp) {
    let sd = 1e9;
    for (const p of shp) {
      if (x < p.x0 - 10 || x > p.x1 + 10 || y < p.y0 - 10 || y > p.y1 + 10) continue;
      let d = -1e9; const e = p.e;
      for (let i = 0; i < e.length; i += 3) { const v = e[i] * x + e[i + 1] * y - e[i + 2]; if (v > d) d = v; }
      if (d < sd) sd = d;
    }
    if (sd >= 10) return 1;
    const t = Math.min(1, Math.max(0, (sd + 2) / 12));
    return t * t * (3 - 2 * t);
  }
  /* снежинка тонкой линией — шесть лучей с усиками (как flake() в js/winter.js); «звёздочка» — три линии без усиков */
  function draw() {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round';
    const shp = stage && stage.outline ? stage.outline() : null;
    for (const f of list) {
      const x = f.x + Math.sin(f.ph) * f.amp, y = f.y;
      if (f.kind === 'dot') {
        const k = f.k = shp && shp.length ? seen(x - ox, y - oy, shp) : 1;   // точка за изделием
        if (k < 0.02) continue;
        g.globalAlpha = f.a * 0.35 * k; g.beginPath(); g.arc(x, y, f.r * 2.2, 0, TAU); g.fill();
        g.globalAlpha = f.a * k; g.beginPath(); g.arc(x, y, f.r, 0, TAU); g.fill();
        continue;
      }
      g.globalAlpha = f.a; g.lineWidth = f.kind === 'star' ? 0.9 : 1;
      g.save(); g.translate(x, y); g.rotate(f.rot); g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a);
        g.moveTo(0, 0); g.lineTo(c * f.r, s * f.r);
        if (f.kind === 'flake') {
          const b = f.r * 0.58, tl = f.r * 0.3;
          for (const sd of [-1, 1]) { const a2 = a + sd * 0.75; g.moveTo(c * b, s * b); g.lineTo(c * b + Math.cos(a2) * tl, s * b + Math.sin(a2) * tl); }
        }
      }
      g.stroke(); g.restore();
    }
    g.globalAlpha = 1;
  }
  /* поворот камеры → сдвиг снежинок. F — фокусное расстояние в пикселях (на сколько пикселей сдвигается точка на радиан) */
  let pAz = null, pEl = null;
  function parallax() {
    const o = stage && stage.orbit ? stage.orbit() : null;
    if (!o) return;
    if (pAz === null) { pAz = o.az; pEl = o.el; return; }
    let dAz = o.az - pAz; dAz -= TAU * Math.round(dAz / TAU);   // переход азимута через ±π
    const dEl = o.el - pEl;
    pAz = o.az; pEl = o.el;
    if (Math.abs(dAz) > 0.6 || Math.abs(dEl) > 0.6 || (!dAz && !dEl)) return;   // скачок камеры (новый кадр, выход из комнаты) — без рывка снега
    const F = o.fov > 0 ? (o.h || H) / (2 * Math.tan((o.fov * Math.PI) / 360)) : (o.h || H) * 1.87;
    for (const f of list) { f.x -= dAz * F * f.pk; f.y += dEl * F * f.pk; }
  }
  function step(dt) {
    parallax();
    const m = 12;
    for (const f of list) {
      f.ph += f.fr * TAU * dt; f.rot += f.vr * dt; f.y += f.vy * dt; f.x += f.vx * dt;
      if (f.y - f.r > H + m) make(f, false);
      else if (f.y < -m - 40) f.y += H + 2 * m + 40;
      if (f.x < -m - f.amp) f.x += W + 2 * m + 2 * f.amp; else if (f.x > W + m + f.amp) f.x -= W + 2 * m + 2 * f.amp;
    }
  }

  /* ---------- цикл кадров и видимость ---------- */
  let raf = 0, last = 0, shown = false, inView = true, offT = 0, frames = 0;
  const loop = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    step(dt); draw(); frames++;
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf) { last = 0; pAz = null; raf = requestAnimationFrame(loop); } };
  const halt = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } g.clearRect(0, 0, W, H); };
  const wanted = () => usable() && on && inView && !document.hidden
    && main && main.dataset.mode === 'model' && !vp.classList.contains('no-3d')
    && !(vp.hasAttribute('data-dims') && vp.dataset.view !== '3d');
  sync = () => {
    const w = wanted();
    if (w) place();   // вид или «Размеры» сменились — холст 3D мог сдвинуться внутри окна
    if (w === shown) { if (w) run(); return; }
    shown = w; clearTimeout(offT);
    if (w) { size(); run(); requestAnimationFrame(() => { if (shown) cv.classList.add('is-on'); }); }
    else { cv.classList.remove('is-on'); offT = setTimeout(() => { if (!shown) halt(); }, document.hidden ? 0 : FADE_MS + 60); }
  };
  if (vp) {
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (raf || shown) size(); }).observe(vp);
    if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; sync(); }).observe(vp);
    new MutationObserver(sync).observe(vp, { attributes: true, attributeFilter: ['data-view', 'data-dims', 'class'] });
  }
  if (main) new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ['data-mode'] });
  document.addEventListener('visibilitychange', sync);
  const onMotion = () => { syncButton(); sync(); };
  if (mqStill.addEventListener) mqStill.addEventListener('change', onMotion); else if (mqStill.addListener) mqStill.addListener(onMotion);
  sync();

  return {
    get on() { return on; }, set: (v) => setOn(v),
    /* для проверок (?cfgtest): идёт ли цикл, сколько снежинок и нарисованных кадров */
    get running() { return !!raf; }, get shown() { return shown; }, get count() { return list.length; }, get frames() { return frames; },
    get flakes() { return list.map((f) => ({ x: f.x, sx: f.x + Math.sin(f.ph) * f.amp, y: f.y, z: f.z, pk: f.pk, kind: f.kind, k: f.kind === 'dot' ? f.k : 1 })); },
    get offset() { return [ox, oy]; },
  };
}
