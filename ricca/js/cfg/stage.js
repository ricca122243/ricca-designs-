/* RICCA · конструктор — сцена: рендерер, студия (свет, пол, контактная тень, AO), камера и виды
   «3D · Спереди · Сбоку · Сверху» (плавный переход в ортографию), размерные линии, снимки. Рендер по требованию. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { onMaterialUpdate, setEnvMap } from './materials.js';

const BG = '#F2F3F5';
/* студийный свет «как на фото интерьера»: окружение и заполнение слабее, ключевой — сильнее и сбоку-сверху:
   верх подушек — цвет образца, фронты и бока на 15–25 % темнее — объём читается, а не «плоская заливка» */
/* ключевой — большое мягкое «окно» слева-сверху (чуть тёплый), заполнение со стороны камеры холоднее и слабее,
   контровой справа-сзади отделяет силуэт от светлого фона (на фото интерьеров — свет из окна за диваном) */
const LIGHT = { env: 0.42, hemi: 0.26, key: 1.5, fill: 0.28, rim: 0.42, exposure: 0.98, kx: -1.2, ky: 1.9, kz: 1.5, keyColor: 0xfff6ec, fillColor: 0xeef2f8, rimColor: 0xffffff };   // холодный светлый фон сайта (--paper-2)
/* ключевой с высоты ~45°: фронты и бока получают 60–75 % света верха (на фото ателье фронт лишь чуть темнее верха,
   а не «чёрный»), заполнение со стороны камеры 0,34 — тень в складках остаётся за AO и контактной тенью */
const FOV = 30;
/* поворот пальцем (1 декабря): ширина окна = 200°; докатывание после отпускания — затухание по времени τ 0,25 с, не быстрее
   2,6 рад/с (≈ 150°/с: докатывается не дальше ~37°, модель не «улетает»), остановка ниже 0,08 рад/с (≈ 5°/с); скорость берём
   по последним 100 мс движения, палец стоял дольше 80 мс перед отпусканием — модель не докатывается */
const ROT_PER_W = 200, SPIN_TAU = 0.25, SPIN_MAX = 2.6, SPIN_MIN = 0.08, SPIN_WIN = 100, SPIN_STALE = 80;
const AZ = THREE.MathUtils.degToRad(35), EL = THREE.MathUtils.degToRad(18), EL_PLAN = THREE.MathUtils.degToRad(25);
/* шов 1,6 мм рисуем только когда он не тоньше 1,2 px (иначе — «пунктир» из-за алиасинга) */
const SEAM_D = 0.0032, SEAM_MIN_PX = 1.2;
const DIRS = {
  front: new THREE.Vector3(0, 0, 1),
  side: new THREE.Vector3(-1, 0, 0),
  top: new THREE.Vector3(0, 1, 0.0001).normalize(),
};
const dirAt = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/* фон через EffectComposer проходит тон-маппинг (OutputPass) — подбираем такой линейный цвет, чтобы на экране
   получился ровно BG (бесшовно с рамкой страницы). Neutral tone mapping three.js, повторённый на JS. */
function neutralTM(c, exposure) {
  let r = c[0] * exposure, g = c[1] * exposure, b = c[2] * exposure;
  const x = Math.min(r, g, b), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  r -= off; g -= off; b -= off;
  const peak = Math.max(r, g, b), S = 0.76;
  if (peak < S) return [r, g, b];
  const d = 1 - S, np = 1 - (d * d) / (peak + d - S);
  r *= np / peak; g *= np / peak; b *= np / peak;
  const k = 1 - 1 / (0.15 * (peak - np) + 1);
  return [r + (np - r) * k, g + (np - g) * k, b + (np - b) * k];
}
function preToneMapped(hex, exposure) {
  const t = new THREE.Color(hex); const target = [t.r, t.g, t.b]; // линейные
  let c = target.slice();
  for (let i = 0; i < 60; i++) { const f = neutralTM(c, exposure); c = c.map((v, k) => Math.max(0, v + (target[k] - f[k]) * 1.5)); }
  return new THREE.Color(c[0], c[1], c[2]); // уже линейный: присваиваем компонентами
}
/* студия для отражений (PMREM): серая комната, светлый пол, софтбоксы — большой над изделием, ключевой слева-спереди
   (там же, где ключевой свет сцены), узкие полосы справа и сзади-справа (контур). Яркости — линейные */
let ENV_K = 1;
const STUDIO_ENV_K = 4.6;
function studioEnvironment() {
  const env = new THREE.Scene();
  const basic = (v, side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * 1.03), side });
  const room = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 14), basic(0.16, THREE.BackSide));
  room.position.y = 4; env.add(room);   // камера PMREM — в начале координат: пол чуть ниже неё
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), basic(0.2));
  floor.position.y = -0.45; env.add(floor);
  const box = (w, h, v, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(v, THREE.DoubleSide)); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0.8, 0); env.add(m); };
  box(6, 6, 10, [0, 8.9, 0.6]);        // над изделием
  box(3, 4, 5, [-5.6, 4.6, 4.2]);      // ключевой
  box(1.4, 5, 3, [6.2, 2.8, 2.4]);     // заполняющая полоса
  box(1.4, 5, 4.5, [3.6, 3.2, -6.2]);  // контур
  return env;
}
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;

/* 24 ноября: лёгкий кадр в движении (телефон) рисуется в линейный буфер — полупрозрачные тени там смешиваются в линейном
   пространстве и выходят светлее, чем в прямом кадре (смешение после sRGB). Для такого буфера у материалов теней своя версия
   шейдера: a' = 1 − (1 − a)^k, k подобран по снимкам (тень в движении и в покое одной плотности). Прямой кадр не меняется.
   0 — выключено (компьютер: там линейный буфер только у кадра с AO, его вид принят как есть) */
let LIN_SHADOW_K = 0;
function linShadow(mat) {
  mat.onBeforeCompile = (sh) => {
    if (!LIN_SHADOW_K || sh.outputColorSpace === THREE.SRGBColorSpace) return;
    sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `gl_FragColor.a = 1.0 - pow(max(1.0 - gl_FragColor.a, 0.0), ${LIN_SHADOW_K.toFixed(2)});\n#include <tonemapping_fragment>`);
  };
  mat.customProgramCacheKey = () => 'linShadow' + LIN_SHADOW_K;
  return mat;
}
export function createStage(container, { quality = 'auto', ao, antialias = true } = {}) {
  const phone = quality === 'auto' ? isPhone() : quality === 'mid' || quality === 'low';
  const Qv = quality === 'auto' ? (phone ? 'mid' : 'high') : quality;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  } catch (e) { throw new Error('webgl'); }
  if (!renderer.getContext()) throw new Error('webgl');
  /* чёткость: в покое — 2x (ткань и края чёткие), пока модель крутят — меньше (плавно, без лагов на телефоне) */
  /* компьютер: в покое всегда 2x, даже на экране 1x — кадр уменьшается браузером, края и мелкие швы без «лесенки» (жалоба 15 окт.) */
  /* телефон: в покое — до 3x (окно 3D маленькое, ~1,1 Мп: на экранах 3x кадр 2x выглядел мыльным — жалоба 12 ноября), в движении 1,5x */
  /* 15 ноября (владелец: «лаг до нуля»): на телефоне чёткость постоянная — 2,5x. Смена 3x ↔ 1,5x при каждом касании и отпускании
     пересоздавала буфер кадра — это и был рывок в начале и в конце движения. 2,5x почти не отличить от 3x на маленьком окне 3D */
  /* 1 декабря (владелец: «лаг убери, его двигать не удобно»): на компьютере было то же — холст переключался 2x → 1,25x в начале
     каждого поворота и обратно в конце (буфер кадра пересоздавался дважды за касание). Теперь холст всегда 2x, а лёгкий кадр в движении
     рисуется в заранее созданный буфер 1,25x — как на телефоне (ниже, ensureMoveComposer) */
  const dprFull = phone ? Math.min(window.devicePixelRatio || 1, 2.5) : 2;
  renderer.setPixelRatio(dprFull);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = LIGHT.exposure; // верх подушки ≈ цвет образца (ΔL* ≤ 2, SP/real3d/lum.mjs)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;   // тени пересчитываем только в покое: при облёте камерой они не меняются (renderFrame)
  const canvas = renderer.domElement;
  canvas.style.display = 'block'; canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.touchAction = 'none';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  const bgDirect = new THREE.Color(BG);
  let bgComposite = preToneMapped(BG, renderer.toneMappingExposure);
  const pmrem = new THREE.PMREMGenerator(renderer);
  /* 15 ноября (владелец: «3D реалистичнее, стильнее»): окружение — фотостудия с софтбоксами вместо «комнаты» three.js.
     Ворс и блик ткани отражают большие мягкие источники: на круглых подушках — плавный переход света в тень, как на
     студийном фото, а не ровная заливка. Старое окружение для сравнения — ?env=room */
  const roomEnv = typeof location !== 'undefined' && /[?&]env=room\b/.test(location.search);
  ENV_K = roomEnv ? 1 : STUDIO_ENV_K;
  const envRT = pmrem.fromScene(roomEnv ? new RoomEnvironment() : studioEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = LIGHT.env * ENV_K;
  pmrem.dispose();
  setEnvMap(envRT.texture);                 // металлу — своя сила отражений (materials.js)

  const hemi = new THREE.HemisphereLight(0xffffff, 0xc8ccd2, LIGHT.hemi);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(LIGHT.keyColor, LIGHT.key);
  key.castShadow = true;
  /* телефон (15 ноября, «лаг до нуля»): карта теней 1024 и размытие по 12 выборок — тень та же мягкая, расчёт в 4–8 раз легче */
  key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  key.shadow.radius = phone ? 6 : 12; key.shadow.blurSamples = phone ? 12 : 24; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.01;
  scene.add(key); scene.add(key.target);
  /* мягкий заполняющий свет со стороны камеры (без тени): бок, повёрнутый к зрителю, не проваливается в плоскую тень */
  const fill = new THREE.DirectionalLight(LIGHT.fillColor, LIGHT.fill);
  scene.add(fill); scene.add(fill.target);
  /* 14 ноября: заполняющий свет идёт за камерой. Владелец крутит модель пальцем — сзади и сбоку, куда не достаёт ключевой
     свет, обивка была почти чёрной. Чем дальше камера от стороны ключевого света, тем сильнее заполняющий: тыл модели
     читается так же, как фронт на фото (тень на полу остаётся от неподвижного ключевого) */
  let fillBase = LIGHT.fill;
  const _fd = new THREE.Vector3(), _kd = new THREE.Vector3();
  function followLight() {
    if (camera !== persp) return;
    _fd.copy(persp.position).sub(controls.target); _fd.y = 0;
    if (_fd.lengthSq() < 1e-8) return;
    _fd.normalize();
    _kd.copy(key.position).sub(key.target.position); _kd.y = 0; if (_kd.lengthSq() > 1e-8) _kd.normalize();
    const away = Math.min(1, Math.max(0, (-_fd.dot(_kd) + 0.2) / 1.2));   // 0 — камера со стороны ключевого света, 1 — строго напротив
    const r = Math.max(1, radius() * 1.4);
    fill.position.copy(center).addScaledVector(_fd, r * 3); fill.position.y = center.y + r * 1.4;
    fill.target.position.copy(center);
    fill.intensity = fillBase + key.intensity * 0.62 * away * away * (3 - 2 * away);
  }
  /* контровой: сзади-справа, чуть сверху — светлая кромка на спинке и подлокотнике, без тени */
  const rim = new THREE.DirectionalLight(LIGHT.rimColor, LIGHT.rim);
  scene.add(rim); scene.add(rim.target);

  /* студия: пол того же цвета, что фон (тень — ShadowMaterial), контактная тень */
  const studio = new THREE.Group(); studio.name = 'studio';
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), linShadow(new THREE.ShadowMaterial({ color: 0x2f3338, opacity: 0.15, depthWrite: false })));
  floor.receiveShadow = true; floor.renderOrder = 1; studio.add(floor);
  scene.add(studio);
  const contact = makeContactShadow(renderer);
  studio.add(contact.plane);

  const root = new THREE.Group(); root.name = 'content'; scene.add(root);

  /* камеры */
  const persp = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 200);
  let camera = persp;
  persp.position.set(3, 1.5, 4);
  const controls = new OrbitControls(persp, canvas);
  /* 1 декабря (владелец: «лаг убери, его двигать не удобно»): затухание OrbitControls выключено. Оно сдвигало камеру лишь на 8 %
     оставшегося поворота за вызов update() — модель тащилась за пальцем (до 90 % пути ~27 вызовов: ≈0,45 с при 60 к/с, ≈0,9 с
     на слабом телефоне) и потом долго скользила. Теперь модель идёт за пальцем в том же кадре, а после отпускания коротко
     докатывается сама (блок «Докатывание» ниже). rotateSpeed — в resize(): палец на всю ширину окна = поворот на 200° */
  controls.enableDamping = false;
  controls.minPolarAngle = THREE.MathUtils.degToRad(10); controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
  controls.enablePan = !phone; controls.screenSpacePanning = true;
  controls.zoomSpeed = 0.8; controls.rotateSpeed = 0.5;

  /* пост: RenderPass → GTAO → Output */
  /* AO (GTAO + шумоподавление) на телефоне — самое тяжёлое: один кадр после каждого поворота «подвисал»; там его нет —
     объём дают контактная тень и мягкий свет. Компьютер — AO в покое: при вращении кадр лёгкий, после — полный */
  /* 15 ноября (владелец: «3D реалистичнее»): на телефоне AO вернулось, но «поздним» кадром — через 0,45 с полной тишины
     (late): пока модель крутят и между касаниями кадр лёгкий, когда палец убран — мягкие тени в стыках подушек и складках.
     Компилируем заранее, в простое после загрузки (prewarm), — первый «тихий» кадр не ждёт сборки шейдеров */
  /* 24 ноября: AO на телефоне выключали ради плавности — владелец в тот же день: «кресла высвечиваются, дешевит». Вернули «поздним»
     кадром: плавность при вращении теперь даёт лёгкий кадр 1,5x (ниже), а мягкие тени в складках нужны в покое */
  const aoMode = ao === false ? 'off' : phone ? 'late' : 'idle';
  const AO_S = phone ? 10 : 24, AO_LATE_MS = 450;
  let aoReady = false, aoT = 0;
  let composer = null, gtao = null, renderPass = null;
  function ensureComposer() {
    if (composer || aoMode === 'off') return composer;
    const size = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio();
    /* свой буфер с MSAA ×4: у EffectComposer по умолчанию сглаживания нет — края модели после AO шли «лесенкой» */
    const rt = new THREE.WebGLRenderTarget(size.x * pr, size.y * pr, { type: THREE.HalfFloatType, samples: phone ? 2 : 4 });   // телефон: при 3x хватает ×2, буфер вдвое легче
    composer = new EffectComposer(renderer, rt);
    renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    gtao = new GTAOPass(scene, camera, size.x * pr, size.y * pr);
    gtao.output = GTAOPass.OUTPUT.Default;
    /* мягкое AO: малый радиус и сильнее шумоподавление — без «дымки» под ножками и шума в щели спинка/сиденье */
    gtao.blendIntensity = 0.9;
    gtao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 2, thickness: 0.7, scale: 1.0, samples: AO_S, distanceFallOff: 0.6 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 10, rings: 4, samples: AO_S });
    composer.addPass(gtao);
    composer.addPass(new OutputPass());
    return composer;
  }
  /* 24 ноября (владелец: «3D у всех лагает, когда двигаешь»): на телефоне, пока модель крутят, сцена рисуется в заранее созданный
     буфер 1,5x и растягивается на экран (OutputPass: тот же тон-маппинг и sRGB, что у прямого кадра). Пикселей на треть от 2,5x —
     ткань (physical + sheen + рельеф) считается втрое быстрее. Буфер холста не меняется (рывка, как от setPixelRatio, нет);
     в покое — прежний чёткий кадр 2,5x */
  /* 1 декабря: компьютер — тот же приём с буфером 1,25x (раньше холст сам уменьшался до 1,25x на время поворота). Тени в этом буфере —
     как в кадре с AO в покое (тоже линейный буфер, LIN_SHADOW_K = 0): на компьютере тень на полу больше не «мигает» в начале и конце */
  /* 1 декабря (проверка: «на слабых ноутбуках поворот может стать медленнее»): кадр в движении на компьютере не дороже прежнего
     прямого кадра 1,25x. Обычный экран (1x) — буфер 1x: картинка на нём та же (экран сам 1x), а ткань считается на 36 % пикселей
     меньше — это с запасом окупает растяжку на холст 2x. Экран Retina — 1,25x, как было, но сглаживание ×2 вместо ×4: буфер
     HalfFloat ×2 весит столько же, сколько прежний прямой кадр ×4. Телефон — без изменений (1,5x, ×4) */
  const MOVE_SHADOW_K = 2.2, DPR_MOVE_LOW = phone ? 1.5 : (window.devicePixelRatio || 1) > 1 ? 1.25 : 1, lowMove = dprFull > DPR_MOVE_LOW + 0.2;
  const MOVE_MSAA = phone || DPR_MOVE_LOW <= 1 ? 4 : 2;
  let moveComposer = null, moveRP = null, moveWarm = false;
  if (lowMove && phone) LIN_SHADOW_K = MOVE_SHADOW_K;
  function ensureMoveComposer() {
    if (moveComposer || !lowMove) return moveComposer;
    try {
      const sz = renderer.getSize(new THREE.Vector2());
      const rt = new THREE.WebGLRenderTarget(Math.round(sz.x * DPR_MOVE_LOW), Math.round(sz.y * DPR_MOVE_LOW), { type: THREE.HalfFloatType, samples: MOVE_MSAA });
      moveComposer = new EffectComposer(renderer, rt);
      moveComposer.setPixelRatio(DPR_MOVE_LOW); moveComposer.setSize(sz.x, sz.y);
      moveRP = new RenderPass(scene, camera);
      moveComposer.addPass(moveRP); moveComposer.addPass(new OutputPass());
    } catch (e) { moveComposer = null; }
    return moveComposer;
  }
  /* шейдеры для кадра в буфер (без тон-маппинга внутри) собираем заранее, в покое, — первое касание не ждёт сборки */
  function warmMove() {
    if (!lowMove || moveWarm || !renderer.compileAsync || !object || !ensureMoveComposer()) return;
    moveWarm = true;
    const prev = renderer.getRenderTarget();
    try { renderer.setRenderTarget(moveComposer.renderTarget1); renderer.compileAsync(scene, camera).catch(() => {}); } catch (e) { /* соберутся при первом кадре */ }
    renderer.setRenderTarget(prev);
  }
  function setPassCamera(cam) {
    if (!composer) return;
    renderPass.camera = cam; gtao.camera = cam;
    gtao.gtaoMaterial.defines.PERSPECTIVE_CAMERA = cam.isPerspectiveCamera ? 1 : 0; gtao.gtaoMaterial.needsUpdate = true;
    if (gtao.pdMaterial.defines && 'PERSPECTIVE_CAMERA' in gtao.pdMaterial.defines) { gtao.pdMaterial.defines.PERSPECTIVE_CAMERA = cam.isPerspectiveCamera ? 1 : 0; gtao.pdMaterial.needsUpdate = true; }
    gtao.setSize(gtao.width, gtao.height);
  }

  /* оверлей размеров (SVG поверх canvas) */
  const svgNS = 'http://www.w3.org/2000/svg';
  const overlay = document.createElementNS(svgNS, 'svg');
  overlay.setAttribute('class', 'cfg-dims');
  Object.assign(overlay.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' });
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.appendChild(overlay);
  let dimList = null;

  /* состояние */
  const listeners = {};
  const emit = (e, d) => (listeners[e] || []).forEach((fn) => fn(d));
  let view = '3d';
  /* рамка до первой модели — куб 1 м на полу, а не пустая: по пустой рамке (±Infinity) расстояние до камеры выходило NaN,
     NaN попадал в ограничения приближения, и они портили первый настоящий кадр — у изделия, собранного по параметрам
     (вход в конструктор без модели, ссылка «Примерить на мебели в 3D»), сцена оставалась пустой (найдено 26 ноября) */
  let object = null, box = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)), size = new THREE.Vector3(1, 1, 1), center = new THREE.Vector3(0, 0.5, 0), lastRadius = 0;
  let anim = null, raf = 0, idleT = 0, interacting = false, disposed = false, studioOn = true;
  let shadowDirty = true;   // тени пересчитываем только когда изменилась сама сцена (не камера и не ткань)
  let W = 1, H = 1;
  /* сверху холста на телефоне — кнопки окна (css: --stage-pad-top у контейнера); орто-виды кадрируются в полосу под ними */
  let padTop = 0;

  function resize() {
    const r = container.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    padTop = Math.min(parseFloat(getComputedStyle(container).getPropertyValue('--stage-pad-top')) || 0, H * 0.4);
    renderer.setSize(W, H, false);
    persp.aspect = W / H; persp.updateProjectionMatrix();
    /* OrbitControls поворачивает на 2π · rotateSpeed · смещение / высоту холста: подбираем скорость так, чтобы палец, прошедший
       всю ширину окна, поворачивал модель на ROT_PER_W градусов — одинаково на узком телефоне и широком компьютере
       (раньше 0,7 для всех: на телефоне ширина окна = 320°, на компьютере ≈ 290°, модель «улетала» из-под пальца) */
    controls.rotateSpeed = Math.min(1, Math.max(0.25, (ROT_PER_W / 360) * (H / W)));
    fitOrtho();
    if (composer) { composer.setSize(W, H); composer.setPixelRatio(dprFull); }
    if (moveComposer) moveComposer.setSize(W, H);
    requestRender();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container); else window.addEventListener('resize', resize);

  const radius = () => Math.max(0.3, size.length() / 2);
  /* угловые, П-образные и с шезлонгом (глубина > 1,4 м) — камера выше, чтобы читался план; длинные — плотнее в кадре */
  /* свой ракурс модели («как на фото», app.js → setDir3): азимут от фронта и высота камеры, в градусах */
  let dirOv = null, fovOv = 0, lightOv = null, zoomOv = 1;
  /* свет модели: az — с какой стороны ключевой свет (градусы от фронта, плюс — справа), contrast 0…1 — насколько глубже тени
     (меньше рассеянного света, сильнее ключевой), high — выше или ниже источник (1 — обычный) */
  /* 24 ноября (владелец: «многие кресла высвечиваются сильно — дешевит»): светлая ткань (молочное букле, белый, светло-голубой)
     при общей экспозиции уходила в белое — пропадали фактура и объём. Экспозиция подстраивается под яркость образца: до L 0,45
     (линейная) — как было, светлее — ниже, до −18 % у белого. Тёмные и средние ткани не меняются */
  let fabTrim = 1, fabHex = '';
  const expo = () => LIGHT.exposure * (lightOv ? lightOv.exposure : 1) * fabTrim;
  function setFabricTone(hex) {
    if (!hex || hex === fabHex) return;
    fabHex = hex;
    const c = new THREE.Color(hex);   // ColorManagement: hex sRGB → линейные компоненты
    const L = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    fabTrim = L > 0.45 ? Math.max(0.82, 1 - (L - 0.45) * 0.5) : 1;
    renderer.toneMappingExposure = expo();
    bgComposite = preToneMapped(BG, renderer.toneMappingExposure);
    requestRender();
  }
  function setLight(o) {
    lightOv = o && (o.az != null || o.contrast > 0 || o.exposure > 0 || o.top > 0) ? { az: o.az == null ? null : +o.az, contrast: Math.min(1, Math.max(0, +o.contrast || 0)), high: o.high > 0 ? +o.high : 1, top: o.top > 0 ? Math.min(4, +o.top) : 1, exposure: o.exposure >= 0.5 && o.exposure <= 1.5 ? +o.exposure : 1 } : null;
    renderer.toneMappingExposure = expo();
    bgComposite = preToneMapped(BG, renderer.toneMappingExposure);   // фон кадра с AO — под новую экспозицию (иначе у моделей со своей экспозицией фон окна темнее страницы)
    const c = lightOv ? lightOv.contrast : 0, mix = (a, b) => a + (b - a) * c;
    /* top — «свет сверху» (как софтбокс над изделием на студийном фото): верхние грани сиденья и подлокотников светлее фронтов */
    scene.environmentIntensity = mix(LIGHT.env, 0.2) * ENV_K; hemi.intensity = mix(LIGHT.hemi, 0.1) * (lightOv ? lightOv.top : 1); key.intensity = mix(LIGHT.key, 2.4); fillBase = mix(LIGHT.fill, 0.12); fill.intensity = fillBase; rim.intensity = mix(LIGHT.rim, 0.3);
    fitLight(); shadowDirty = true; requestRender();
  }
  const fov3 = () => fovOv || FOV;   // угол обзора 3D-вида: у ручной модели — как у её фото (view.fov), иначе обычный
  const dir3q = () => (dirOv ? dirAt(dirOv[0], dirOv[1]) : dirAt(AZ, size.z > 1.4 ? EL_PLAN : EL));
  function setDir3(az, el, fov, zoom) { dirOv = az == null ? null : [THREE.MathUtils.degToRad(az), THREE.MathUtils.degToRad(el == null ? 12 : el)]; fovOv = az != null && fov >= 8 && fov <= 60 ? fov : 0; zoomOv = az != null && zoom >= 0.6 && zoom <= 1.6 ? zoom : 1; }
  const fillFor = () => (W < 600 ? 0.7 : size.x / Math.max(0.01, size.y) > 2.2 ? 0.84 : 0.74);   // телефон: снизу кнопки видов
  const aimOf = () => center.clone().add(new THREE.Vector3(0, size.y * 0.06, 0));
  /* расстояние, при котором габарит занимает fill кадра по ширине и высоте */
  function fitDistance(dir, fov, aspect, fill = 0.74) {
    const f = dir.clone().normalize();
    const up = Math.abs(f.y) > 0.99 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
    const r = new THREE.Vector3().crossVectors(up, f).normalize(), u = new THREE.Vector3().crossVectors(f, r);
    const ty = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * fill, tx = ty * aspect;
    let dist = 0.5;
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(center);
      const cz = c.dot(f);
      dist = Math.max(dist, Math.abs(c.dot(r)) / tx + cz, Math.abs(c.dot(u)) / ty + cz);
    }
    return dist;
  }
  const framingDist = (dir) => fitDistance(dir || dir3q(), fov3(), W / H, Math.min(0.96, fillFor() * zoomOv));   // zoomOv — крупность ручной модели в кадре (view.zoom)
  /* полувысота кадра для оси вида */
  function orthoHalf(v, pad = padTop) {
    const ext = v === 'front' ? [size.x, size.y] : v === 'side' ? [size.z, size.y] : [size.x, size.z];
    const aspect = W / H;
    const m = dimList ? 1.34 : 1.18; // место под размерные ряды
    return Math.max(ext[1] / 2 * H / (H - pad), ext[0] / 2 / aspect) * m + 0.03;
  }
  function viewTarget(v) { return v === 'top' ? new THREE.Vector3(center.x, 0, center.z) : center.clone(); }
  /* точка взгляда живого орто-вида: выше центра на половину полосы под кнопками — изделие в середине свободной части окна */
  function liveTarget(v, half) {
    const t = viewTarget(v), s = half * padTop / H;
    return v === 'top' ? t.add(new THREE.Vector3(0, 0, -s)) : t.add(new THREE.Vector3(0, s, 0));
  }
  function fitOrtho(half) {
    const h = half || (view !== '3d' ? orthoHalf(view) : 1);
    const a = W / H;
    ortho.left = -h * a; ortho.right = h * a; ortho.top = h; ortho.bottom = -h; ortho.updateProjectionMatrix();
  }
  function useCamera(cam) {
    if (camera === cam) return;
    camera = cam; controls.object = cam; setPassCamera(cam);
  }

  /* ---------- рендер по требованию ---------- */
  function requestRender() { if (!raf && !disposed) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    let more = false;
    if (anim) { spin = null; more = stepAnim(now) || more; }
    else if (spin) more = stepSpin(now) || more;
    if (controls.enabled && !anim) { if (controls.update()) more = true; }
    if (spin) { spin.pos.copy(persp.position); spin.tgt.copy(controls.target); }
    renderFrame(more);
    if (more) requestRender();
  }

  /* ---------- докатывание после отпускания (1 декабря) ---------- */
  /* скорость — по движению указателя за последние 100 мс (время событий, а не кадров: на слабом телефоне кадры редкие, а скорость
     пальца та же). Докатывание гасит: новое касание, колесо, щипок, кнопки видов, «Сбросить вид», любая анимация камеры и любой
     внешний сдвиг камеры (комната, «Фото комнаты»). При «меньше движения» — не докатывается */
  let spin = null;
  const ptr = { list: [], up: 0, cancel: false };
  const evT = (e) => { const n = performance.now(), t = e && e.timeStamp; return t > n - 5000 && t <= n + 50 ? t : n; };
  const stopSpin = () => { spin = null; };
  const rotating = () => controls.enabled && controls.enableRotate && (controls.state === 0 || controls.state === 3);   // ROTATE, TOUCH_ROTATE
  const doc = canvas.ownerDocument;
  const onPtrMove = (e) => { if (!rotating()) return; ptr.list.push({ x: e.clientX, y: e.clientY, t: evT(e) }); if (ptr.list.length > 16) ptr.list.shift(); };
  const onPtrUp = (e) => { ptr.up = evT(e); };
  const onPtrCancel = () => { ptr.cancel = true; };
  canvas.addEventListener('pointerdown', stopSpin, true);
  canvas.addEventListener('wheel', stopSpin, { passive: true, capture: true });
  doc.addEventListener('pointermove', onPtrMove, { passive: true });
  doc.addEventListener('pointerup', onPtrUp, true);
  doc.addEventListener('pointercancel', onPtrCancel, true);
  function startSpin() {
    const s = ptr.list, up = ptr.up, cancelled = ptr.cancel;
    ptr.list = []; ptr.up = 0; ptr.cancel = false;
    if (!up || cancelled || reduced() || anim || camera !== persp || !controls.enabled || !controls.enableRotate || s.length < 2) return;
    const last = s[s.length - 1];
    if (up - last.t > SPIN_STALE) return;                       // палец остановился, потом отпустил — модель стоит
    let first = s[s.length - 2];
    for (let i = s.length - 2; i >= 0 && last.t - s[i].t <= SPIN_WIN; i--) first = s[i];
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.008 || dt > 0.25) return;
    const k = (2 * Math.PI * controls.rotateSpeed) / Math.max(1, canvas.clientHeight);   // как OrbitControls: пиксели → радианы
    let wl = ((last.x - first.x) / dt) * k, wu = ((last.y - first.y) / dt) * k;
    const w = Math.hypot(wl, wu);
    if (w < SPIN_MIN * 2) return;
    if (w > SPIN_MAX) { wl *= SPIN_MAX / w; wu *= SPIN_MAX / w; }
    spin = { wl, wu, t: performance.now(), pos: persp.position.clone(), tgt: controls.target.clone() };
    requestRender();
  }
  function stepSpin(now) {
    const s = spin;
    if (!controls.enabled || !controls.enableRotate || camera !== persp || interactingPtr()
      || s.pos.distanceToSquared(persp.position) > 1e-10 || s.tgt.distanceToSquared(controls.target) > 1e-10) { spin = null; return false; }
    /* точное затухание за dt: путь ω·τ·(1 − e^(−dt/τ)) — одинаковый при 120, 60 и 20 кадрах в секунду */
    const dt = Math.min(0.1, Math.max(0, (now - s.t) / 1000)); s.t = Math.max(s.t, now);
    const f = Math.exp(-dt / SPIN_TAU), d = SPIN_TAU * (1 - f);
    if (d > 0) { controls.rotateLeft(s.wl * d); controls.rotateUp(s.wu * d); }
    s.wl *= f; s.wu *= f;
    if (Math.hypot(s.wl, s.wu) < SPIN_MIN) { spin = null; return false; }
    return true;
  }
  const interactingPtr = () => controls.state !== -1;   // палец или мышь снова на холсте
  /* углы камеры — для слоя снега (js/cfg/snow3d.js): азимут вокруг точки взгляда (−π…π; переход через ±π учитывает тот, кто
     считает разницу), высота над горизонтом, угол обзора и высота холста в пикселях (для параллакса) */
  function orbit() {
    const c = camera.position, t = controls.target;
    const dx = c.x - t.x, dy = c.y - t.y, dz = c.z - t.z;
    return { az: Math.atan2(dx, dz), el: Math.atan2(dy, Math.hypot(dx, dz)), fov: camera.isPerspectiveCamera ? camera.fov : 0, view, h: H, w: W, moving: interacting || !!anim || !!spin };
  }
  /* силуэт изделия на экране — для снега (1 декабря, проверка: «дальние снежинки лежат на подушках»): снежинки за изделием
     не рисуются поверх мебели. Изделие в плане делится на клетки ~1/8 длины; у каждой клетки — рамка вершин, попавших в неё
     (у углового дивана тело — одна сетка, рамка целиком закрыла бы пустой угол; по клеткам — только там, где мебель есть,
     и спинка выше сиденья). 8 углов рамки проецируются камерой последнего кадра, берётся выпуклая оболочка; ответ —
     многоугольники в пикселях холста: рамка x0…x1, y0…y1 и рёбра e = [nx, ny, c, …] (nx·x + ny·y − c > 0 — снаружи ребра).
     Клетки считаются один раз на модель, проекция — не чаще раза за кадр WebGL: в покое снег берёт готовый список */
  let frameNo = 0, outFrame = -1, outObj = null, outM = null, outPts = [], outList = [];
  const _op = new THREE.Vector3();
  function outlineBoxes() {
    if (object === outObj && object && outM && outM.equals(object.matrixWorld)) return outPts;
    outObj = object; outPts = []; outM = null;
    if (!object) return outPts;
    object.updateMatrixWorld(true); outM = object.matrixWorld.clone();
    const cs = Math.max(0.12, Math.max(size.x, size.z) / 8);
    const nx = Math.min(16, Math.max(1, Math.ceil(size.x / cs))), nz = Math.min(16, Math.max(1, Math.ceil(size.z / cs)));
    const lo = new Float32Array(nx * nz * 3).fill(Infinity), hi = new Float32Array(nx * nz * 3).fill(-Infinity);
    object.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry || (o.userData && o.userData.detail === 'seam')) return;
      const pos = o.geometry.attributes && o.geometry.attributes.position; if (!pos) return;
      const m = o.matrixWorld.elements, step = Math.max(1, Math.ceil(pos.count / 60000));   // очень плотная сетка — каждая n-я вершина
      for (let i = 0; i < pos.count; i += step) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const wx = m[0] * x + m[4] * y + m[8] * z + m[12], wy = m[1] * x + m[5] * y + m[9] * z + m[13], wz = m[2] * x + m[6] * y + m[10] * z + m[14];
        const ci = Math.min(nx - 1, Math.max(0, Math.floor((wx - box.min.x) / cs))), cj = Math.min(nz - 1, Math.max(0, Math.floor((wz - box.min.z) / cs)));
        const k = (cj * nx + ci) * 3;
        if (wx < lo[k]) lo[k] = wx; if (wy < lo[k + 1]) lo[k + 1] = wy; if (wz < lo[k + 2]) lo[k + 2] = wz;
        if (wx > hi[k]) hi[k] = wx; if (wy > hi[k + 1]) hi[k + 1] = wy; if (wz > hi[k + 2]) hi[k + 2] = wz;
      }
    });
    for (let k = 0; k < lo.length; k += 3) {
      if (!(hi[k] >= lo[k])) continue;   // пустая клетка
      const a = new Float32Array(24);
      for (let i = 0; i < 8; i++) { a[i * 3] = i & 1 ? hi[k] : lo[k]; a[i * 3 + 1] = i & 2 ? hi[k + 1] : lo[k + 1]; a[i * 3 + 2] = i & 4 ? hi[k + 2] : lo[k + 2]; }
      outPts.push(a);
    }
    return outPts;
  }
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  function outline() {
    if (outFrame === frameNo) return outList;
    outFrame = frameNo; outList = [];
    for (const a of outlineBoxes()) {
      const p = []; let ok = true;
      for (let i = 0; i < 8 && ok; i++) {
        _op.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).project(camera);
        if (!(_op.z > -1 && _op.z < 1)) ok = false;   // угол за камерой или за дальней плоскостью — клетку пропускаем
        else p.push([(_op.x + 1) * W / 2, (1 - _op.y) * H / 2]);
      }
      if (!ok) continue;
      /* выпуклая оболочка (монотонная цепь) */
      p.sort((u, v) => u[0] - v[0] || u[1] - v[1]);
      const lo = [], up = [];
      for (const q of p) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
      for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
      lo.pop(); up.pop();
      const h = lo.concat(up);
      if (h.length < 3) continue;
      let cx = 0, cy = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const q of h) { cx += q[0] / h.length; cy += q[1] / h.length; x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      const e = new Float32Array(h.length * 3);
      for (let i = 0; i < h.length; i++) {
        const A = h[i], B = h[(i + 1) % h.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        let nx = (B[1] - A[1]) / L, ny = -(B[0] - A[0]) / L, c = nx * A[0] + ny * A[1];
        if (nx * cx + ny * cy - c > 0) { nx = -nx; ny = -ny; c = -c; }   // нормаль — наружу (центр оболочки внутри)
        e[i * 3] = nx; e[i * 3 + 1] = ny; e[i * 3 + 2] = c;
      }
      outList.push({ x0, y0, x1, y1, e });
    }
    return outList;
  }
  /* швы — по уровню детализации: видны, только когда их толщина на экране ≥ 1,2 px */
  function seamPx(cam, hpx, target) {
    if (cam.isOrthographicCamera) return (SEAM_D * hpx * cam.zoom) / Math.max(1e-6, cam.top - cam.bottom);
    const dist = Math.max(0.05, cam.position.distanceTo(target || controls.target));
    return (SEAM_D * hpx) / (2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  }
  function applySeamLOD(cam, hpx, target) {
    const on = seamPx(cam, hpx, target) >= SEAM_MIN_PX;
    root.traverse((o) => { if (o.isMesh && o.userData && o.userData.detail === 'seam') o.visible = on; });
  }
  function renderFrame(moving) {
    emit('beforeRender');
    followLight();
    applySeamLOD(camera, H);
    const still = !moving && !interacting;
    /* 14 ноября (владелец: «лаги 3D убрать»): тень под изделием и мягкие тени считаем только в покое — пока тянут ползунок размера (hold), кадр лёгкий */
    if (studioOn && contact.dirty && still) contact.update(scene, root);
    if (!still || aoMode !== 'late') { aoReady = false; clearTimeout(aoT); aoT = 0; }
    else if (!aoReady && !aoT) aoT = setTimeout(() => { aoT = 0; if (!interacting && !anim) { aoReady = true; requestRender(); } }, AO_LATE_MS);
    const useAO = aoMode === 'always' || (aoMode === 'idle' && still) || (aoMode === 'late' && still && aoReady);
    if (still && shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    if (renderer.getPixelRatio() !== dprFull) renderer.setPixelRatio(dprFull);   // холст — всегда в полной чёткости (буфер не пересоздаётся)
    if (useAO && ensureComposer()) {
      if (renderPass.camera !== camera) setPassCamera(camera);
      if (studioOn) scene.background = bgComposite;
      composer.render();
      if (studioOn) scene.background = bgDirect;
    } else if (!still && lowMove && ensureMoveComposer()) {
      moveRP.camera = camera;
      if (studioOn) scene.background = bgComposite;
      moveComposer.render();
      if (studioOn) scene.background = bgDirect;
    } else renderer.render(scene, camera);
    if (still && lowMove && !moveWarm) warmMove();
    if (!still) { clearTimeout(idleT); idleT = setTimeout(() => { interacting = false; requestRender(); }, 160); }
    if (dimList) drawDims();
    frameNo++;   // силуэт для снега (outline) — по этому кадру
    emit('render');
  }
  controls.addEventListener('change', () => requestRender());
  controls.addEventListener('start', () => { interacting = true; spin = null; ptr.list = []; ptr.up = 0; ptr.cancel = false; if (anim && anim.cancelable) anim = null; emit('interact'); });
  controls.addEventListener('end', () => { startSpin(); requestRender(); });

  /* ---------- объект ---------- */
  /* 15 ноября (владелец: «лаг до нуля»): у новой модели или ткани шейдеры собираются заранее и параллельно (compileAsync,
     KHR_parallel_shader_compile), прежняя модель стоит, пока новая не готова, — кадр не замирает на сборке. Если все материалы
     уже собраны (перестройка при смене размера), модель ставится сразу, как раньше */
  let pendingObj = null;
  function needsCompile(group) {
    let need = false;
    group.traverse((o) => {
      if (need || !o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !renderer.properties.get(m).currentProgram) { need = true; break; }
    });
    return need;
  }
  function setObject(group, opts = {}) {
    if (group && renderer.compileAsync && needsCompile(group)) {
      pendingObj = group;
      renderer.compileAsync(group, camera, scene).catch(() => {}).then(() => { if (pendingObj === group && !disposed) { pendingObj = null; setObjectNow(group, opts); } });
      return;
    }
    pendingObj = null;
    setObjectNow(group, opts);
  }
  const _bb = new THREE.Box3();
  function setObjectNow(group, { reframe = true } = {}) {
    moveWarm = false;   // новая модель или ткань — шейдеры кадра в движении соберём заново в покое
    if (object) root.remove(object);
    object = group;
    if (group) root.add(group);
    /* рамка модели: деталь, повёрнутая в плане (дуга спинки Runvo), — по вершинам, иначе кадр строился по завышенной рамке
       и модель стояла мелко и со сдвигом. Остальные детали — по рамке, как раньше */
    box.makeEmpty(); root.updateMatrixWorld(true);
    root.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (Math.abs(o.rotation.y) > 0.01) _bb.setFromObject(o, true); else _bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      box.union(_bb); });
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5));
    box.getSize(size); box.getCenter(center);
    fitLight();
    contact.fit(box); contact.dirty = true;
    shadowDirty = true;
    const r = radius();
    if (!reframe) { /* комната: камерой управляет room.js */ }
    else if (!lastRadius || Math.abs(r - lastRadius) / lastRadius > 0.1) { const first = !lastRadius; lastRadius = r; frame({ animate: !first && !reduced() }); }
    else if (view !== '3d') fitOrtho();
    requestRender();
  }
  function fitLight() {
    const r = Math.max(1, radius() * 1.4);
    /* ключевой свет: высоко, спереди-слева — короткая мягкая тень под изделием, без «плиты» сбоку */
    /* свет ручной модели (setLight): ключевой — с заданной стороны, как на её фото; иначе обычный, слева спереди */
    if (lightOv && lightOv.az != null) { const kr = Math.hypot(LIGHT.kx, LIGHT.kz), ka = THREE.MathUtils.degToRad(lightOv.az); key.position.set(center.x + r * kr * Math.sin(ka), r * LIGHT.ky * (lightOv.high || 1), center.z + r * kr * Math.cos(ka)); }
    else key.position.set(center.x + r * LIGHT.kx, r * LIGHT.ky, center.z + r * LIGHT.kz);
    key.target.position.copy(center);
    fill.position.copy(center).add(dirAt(AZ + THREE.MathUtils.degToRad(35), THREE.MathUtils.degToRad(25)).multiplyScalar(r * 3));
    fill.target.position.copy(center);
    rim.position.copy(center).add(dirAt(AZ + Math.PI - THREE.MathUtils.degToRad(40), THREE.MathUtils.degToRad(32)).multiplyScalar(r * 3));
    rim.target.position.copy(center);
    const cam = key.shadow.camera;
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r; cam.near = 0.1; cam.far = r * 6;
    cam.updateProjectionMatrix();
  }

  /* ---------- виды ---------- */
  function frame({ animate = true, reset = false } = {}) {
    spin = null;
    if (view === '3d') {
      const dir = camera === persp && !reset ? persp.position.clone().sub(controls.target).normalize() : dir3q();
      if (!isFinite(dir.x) || dir.lengthSq() < 0.5) dir.copy(dir3q());
      let fd = framingDist(dir);
      if (!Number.isFinite(fd) || fd <= 0) fd = Math.max(1, radius() * 3);   // рамка не готова — запасное расстояние, но не NaN
      const aim = aimOf();
      const to = { pos: aim.clone().add(dir.multiplyScalar(fd)), target: aim, fov: fov3() };
      const fromOk = [persp.position.x, persp.position.y, persp.position.z, controls.target.x].every(Number.isFinite);
      /* ограничения приближения — до controls.update(): он прижимает камеру к ним сразу же */
      controls.minDistance = fd * 0.6; controls.maxDistance = fd * 2.5;
      if (animate && fromOk && !reduced()) startAnim(persp.position.clone(), controls.target.clone(), persp.fov, to.pos, to.target, fov3(), 500, null);
      else { persp.position.copy(to.pos); controls.target.copy(to.target); persp.fov = fov3(); persp.updateProjectionMatrix(); controls.update(); }
    } else {
      ortho.zoom = 1; fitOrtho();
      const t = liveTarget(view, (ortho.top - ortho.bottom) / 2);
      ortho.position.copy(t).add(DIRS[view].clone().multiplyScalar(50)); ortho.lookAt(t);
      controls.target.copy(t); controls.update();
    }
    emit('frame');
    requestRender();
  }

  function setView(v, { animate = true } = {}) {
    spin = null;
    if (!['3d', 'front', 'side', 'top'].includes(v) || v === view) { if (v === view) frame({ animate }); return; }
    const from = view; view = v;
    const instant = !animate || reduced();
    const half = v === '3d' ? 0 : orthoHalf(v);
    const T = v === '3d' ? viewTarget('front') : liveTarget(v, half);
    if (v !== '3d') {
      /* перспектива → наклон к оси с сужением угла (dolly-zoom) → ортография */
      const endDir = DIRS[v].clone();
      if (from !== '3d') { /* из одного орто-вида в другой: через перспективу 6° */ enterPerspFromOrtho(); }
      const startDir = persp.position.clone().sub(controls.target).normalize();
      const startHalf = Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)) * persp.position.distanceTo(controls.target);
      controls.enableRotate = false; controls.enablePan = true;
      controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI; // иначе update() наклонит камеру на 2–10°
      const finish = () => {
        fitOrtho(half); ortho.zoom = 1;
        ortho.position.copy(T).add(endDir.clone().multiplyScalar(50)); ortho.up.set(0, 1, 0); ortho.lookAt(T);
        useCamera(ortho); floor.visible = false; controls.target.copy(T); controls.update(); emit('view', v); requestRender();
      };
      if (instant) { finish(); return; }
      anim = { start: performance.now(), dur: 650, kind: 'toOrtho', startDir, endDir, startHalf, endHalf: half, t0: controls.target.clone(), t1: T, f0: persp.fov, f1: 6, done: finish, cancelable: false };
      requestRender();
    } else {
      enterPerspFromOrtho();
      floor.visible = true;
      controls.enableRotate = true; controls.enablePan = !phone;
      controls.minPolarAngle = THREE.MathUtils.degToRad(10); controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
      const endDir = dir3q(), dist = framingDist(endDir);
      const startDir = persp.position.clone().sub(controls.target).normalize();
      const startHalf = Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)) * persp.position.distanceTo(controls.target);
      const endHalf = Math.tan(THREE.MathUtils.degToRad(fov3() / 2)) * dist;
      const finish = () => { emit('view', v); requestRender(); };
      const aim = aimOf();
      if (instant) { persp.fov = fov3(); persp.updateProjectionMatrix(); persp.position.copy(aim).add(endDir.multiplyScalar(dist)); controls.target.copy(aim); controls.update(); finish(); return; }
      anim = { start: performance.now(), dur: 650, kind: 'toPersp', startDir, endDir, startHalf, endHalf, t0: controls.target.clone(), t1: aim, f0: persp.fov, f1: fov3(), done: finish, cancelable: false };
      requestRender();
    }
  }
  /* из ортографии в узкую перспективу с тем же кадром */
  function enterPerspFromOrtho() {
    if (camera !== ortho) return;
    const half = (ortho.top - ortho.bottom) / 2 / ortho.zoom;
    const dir = ortho.position.clone().sub(controls.target).normalize();
    persp.fov = 6; persp.updateProjectionMatrix();
    const dist = half / Math.tan(THREE.MathUtils.degToRad(3));
    persp.up.set(0, 1, 0);
    persp.position.copy(controls.target).add(dir.multiplyScalar(dist));
    persp.lookAt(controls.target);
    useCamera(persp);
  }
  function slerpDir(a, b, t) {
    const q = new THREE.Quaternion().setFromUnitVectors(a, b);
    const qi = new THREE.Quaternion().slerp(q, t);
    return a.clone().applyQuaternion(qi).normalize();
  }
  function stepAnim(now) {
    const a = anim;
    if (a.kind === 'move') {
      const t = Math.min(1, (now - a.start) / a.dur), k = ease(t);
      persp.position.lerpVectors(a.p0, a.p1, k); controls.target.lerpVectors(a.t0, a.t1, k);
      persp.fov = a.f0 + (a.f1 - a.f0) * k; persp.updateProjectionMatrix(); persp.lookAt(controls.target);
      if (t >= 1) { anim = null; controls.update(); if (a.done) a.done(); return false; }
      return true;
    }
    const t = Math.min(1, (now - a.start) / a.dur), k = ease(t);
    const dir = slerpDir(a.startDir, a.endDir, k);
    const fov = a.f0 + (a.f1 - a.f0) * k;
    const half = a.startHalf + (a.endHalf - a.startHalf) * k;
    const tgt = a.t0.clone().lerp(a.t1, k);
    persp.fov = fov; persp.updateProjectionMatrix();
    const dist = half / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    persp.position.copy(tgt).add(dir.multiplyScalar(dist));
    persp.up.set(0, 1, 0);
    if (Math.abs(dir.y) > 0.999) persp.up.set(0, 0, -1);
    persp.lookAt(tgt); controls.target.copy(tgt);
    if (t >= 1) { anim = null; persp.up.set(0, 1, 0); a.done(); return false; }
    return true;
  }
  function startAnim(p0, t0, f0, p1, t1, f1, dur, done) {
    spin = null;
    anim = { kind: 'move', start: performance.now(), dur, p0, t0, f0, p1, t1, f1, done, cancelable: true };
    requestRender();
  }

  /* ---------- размеры (SVG) ---------- */
  function setDims(list) {
    const had = !!dimList;
    dimList = list && list.length ? list : null;
    if (!dimList) overlay.replaceChildren();
    if (view !== '3d' && camera === ortho && had !== !!dimList) { fitOrtho(); ortho.updateProjectionMatrix(); }
    requestRender();
  }
  const fmt = (m) => { const v = Math.round(m * 1000) / 10; return (Number.isInteger(v) ? String(v) : String(v).replace('.', ',')); };
  function toScreen(p) {
    const v = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
  }
  function drawDims() {
    const L = [], T = [];
    const line = (x1, y1, x2, y2) => L.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`);
    const label = (x, y, ang, txt) => T.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${ang} ${x.toFixed(1)} ${y.toFixed(1)})">${txt}</text>`);
    const tick = (x, y) => line(x - 3.5, y + 3.5, x + 3.5, y - 3.5);
    if (view === '3d') {
      /* 3D: Ш × Г × В по габариту — вдоль нижних рёбер и переднего правого ребра */
      const mn = box.min, mx = box.max;
      const c = toScreen([center.x, center.y, center.z]);
      const seg = (p, q, val) => {
        const a = toScreen(p), b = toScreen(q);
        let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy); if (len < 8) return;
        let nx = -dy / len, ny = dx / len;
        if (((a[0] + b[0]) / 2 - c[0]) * nx + ((a[1] + b[1]) / 2 - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const off = 22, A = [a[0] + nx * off, a[1] + ny * off], B = [b[0] + nx * off, b[1] + ny * off];
        line(a[0] + nx * 5, a[1] + ny * 5, A[0] + nx * 5, A[1] + ny * 5); line(b[0] + nx * 5, b[1] + ny * 5, B[0] + nx * 5, B[1] + ny * 5);
        line(A[0], A[1], B[0], B[1]); tick(A[0], A[1]); tick(B[0], B[1]);
        let ang = (Math.atan2(dy, dx) * 180) / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
        label((A[0] + B[0]) / 2 + nx * 10, (A[1] + B[1]) / 2 + ny * 10, ang, fmt(val));
      };
      /* цифры — размеры изделия (app.js → dimsForView('3d')), а не рамка сцены: у кровати рамку раздувают одеяло и подушки (195,8 × 222 вместо 172 × 216) */
      const dimOf = (ax, fb) => { const d = dimList && dimList.find((q) => q.axis === ax); return d ? d.value : fb; };
      seg([mn.x, 0, mx.z], [mx.x, 0, mx.z], dimOf('x', size.x));
      seg([mx.x, 0, mx.z], [mx.x, 0, mn.z], dimOf('z', size.z));
      seg([mx.x, 0, mx.z], [mx.x, mx.y, mx.z], dimOf('y', size.y));
    } else {
      /* орто-виды: ряды размеров снаружи силуэта, ярус 2 — ближе всего, 0 — дальше */
      let sx0 = Infinity, sx1 = -Infinity, sy0 = Infinity, sy1 = -Infinity;
      for (let i = 0; i < 8; i++) { const p = toScreen([i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z]); sx0 = Math.min(sx0, p[0]); sx1 = Math.max(sx1, p[0]); sy0 = Math.min(sy0, p[1]); sy1 = Math.max(sy1, p[1]); }
      const rowOff = (tier) => 14 + (2 - (tier ?? 1)) * 18;
      for (const d of dimList) {
        const a = toScreen(d.a), b = toScreen(d.b);
        const horiz = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);
        const len = horiz ? Math.abs(b[0] - a[0]) : Math.abs(b[1] - a[1]);
        if (len < 3) continue;
        const place = d.place || (horiz ? 'bottom' : 'right');
        const off = rowOff(d.tier);
        const txt = fmt(d.value);
        const tw = txt.length * 6.6 + 4;
        if (horiz) {
          const y = place === 'top' ? sy0 - off : sy1 + off, sgn = place === 'top' ? -1 : 1;
          line(a[0], a[1] + sgn * 3, a[0], y + sgn * 4); line(b[0], b[1] + sgn * 3, b[0], y + sgn * 4);
          line(a[0], y, b[0], y); tick(a[0], y); tick(b[0], y);
          const mid = (a[0] + b[0]) / 2, fits = tw < len - 4;
          label(fits ? mid : Math.max(a[0], b[0]) + tw / 2 + 4, y - 7, 0, txt);
        } else {
          const x = place === 'left' ? sx0 - off : sx1 + off, sgn = place === 'left' ? -1 : 1;
          line(a[0] + sgn * 3, a[1], x + sgn * 4, a[1]); line(b[0] + sgn * 3, b[1], x + sgn * 4, b[1]);
          line(x, a[1], x, b[1]); tick(x, a[1]); tick(x, b[1]);
          const mid = (a[1] + b[1]) / 2, fits = tw < len - 4;
          label(x - 7, fits ? mid : Math.min(a[1], b[1]) - tw / 2 - 4, -90, txt);
        }
      }
    }
    overlay.innerHTML = `<g fill="none" stroke="#111" stroke-width="0.8" stroke-linecap="round">${L.join('')}</g>` +
      `<g fill="#111" stroke="${BG}" stroke-width="3" paint-order="stroke" font-family="Montserrat, 'Helvetica Neue', Arial, sans-serif" font-size="11" font-weight="500" text-anchor="middle" dominant-baseline="middle" style="font-variant-numeric: tabular-nums; letter-spacing: .02em">${T.join('')}</g>`;
  }

  /* ---------- студия ---------- */
  function setStudio(on) { studioOn = !!on; studio.visible = studioOn; if (studioOn) scene.background = bgDirect; requestRender(); }

  /* ---------- снимок ---------- */
  /* «Глина» для эскиза чертежа (js/cfg/drawing.js): ровный светло-серый материал без рисунка ткани и направленный свет с глубокой
     тенью — карандаш передаёт форму, а не цвет; тёмный металл ножек — тёмной глиной. Всё возвращается после снимка */
  const CLAY = new THREE.MeshStandardMaterial({ color: 0xd9d6d0, roughness: 0.8, metalness: 0 });
  const CLAY_DARK = new THREE.MeshStandardMaterial({ color: 0x2c2c2c, roughness: 0.55, metalness: 0 });
  /* тень на полу в эскизе — только мягкая контактная (одинаково на любом устройстве: падающая тень на телефоне жёсткая и длинная —
     в эскизе выходила тёмным клином); на видах спереди, слева и сверху пола нет вовсе — линию пола рисует чертёж */
  function enterClay(sv) {
    const saved = { env: scene.environmentIntensity, hemi: hemi.intensity, key: key.intensity, fill: fill.intensity, rim: rim.intensity, fo: floor.material.opacity, studio: studio.visible, mats: [] };
    scene.environmentIntensity = 0.22; hemi.intensity = 0.16; key.intensity = LIGHT.key * 1.9; fill.intensity = 0.1; rim.intensity = 0.28; floor.material.opacity = 0;
    if (sv !== '3q' && sv !== '3d') studio.visible = false;
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material, c = m.color;
      const lum = c ? 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b : 0.5;
      saved.mats.push([o, o.material]);
      o.material = lum < 0.06 && !m.map ? CLAY_DARK : CLAY;
    });
    return () => {
      scene.environmentIntensity = saved.env; hemi.intensity = saved.hemi; key.intensity = saved.key; fill.intensity = saved.fill; rim.intensity = saved.rim; floor.material.opacity = saved.fo; studio.visible = saved.studio;
      for (const [o, m] of saved.mats) o.material = m;
    };
  }
  /* проходы для карандашного эскиза: нормали (в осях камеры) и глубина — тем же ракурсом; без пола и тени, без тон-маппинга */
  const NORMAL_MAT = new THREE.MeshNormalMaterial();
  const DEPTH_MAT = new THREE.MeshDepthMaterial();
  function sketchPasses(cam, RW, RH, width, height) {
    const prev = { bg: scene.background, cs: renderer.outputColorSpace, tm: renderer.toneMapping, studio: studio.visible, ov: scene.overrideMaterial, near: cam.near, far: cam.far };
    const grab = () => { const c = document.createElement('canvas'); c.width = width; c.height = height; c.getContext('2d').drawImage(canvas, 0, 0, RW, RH, 0, 0, width, height); return c; };
    try {
      studio.visible = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
      scene.background = new THREE.Color(1, 0, 1);
      scene.overrideMaterial = NORMAL_MAT; renderer.render(scene, cam); const normal = grab();
      /* глубина: близкая и дальняя плоскости — вплотную к изделию (256 уровней на габарит — видны щели между подушками) */
      const sph = box.getBoundingSphere(new THREE.Sphere()), d = cam.position.distanceTo(sph.center);
      cam.near = Math.max(0.01, d - sph.radius * 1.05); cam.far = d + sph.radius * 1.05; cam.updateProjectionMatrix();
      scene.background = new THREE.Color(0, 0, 0);
      scene.overrideMaterial = DEPTH_MAT; renderer.render(scene, cam); const depth = grab();
      return { normal, depth };
    } finally {
      scene.overrideMaterial = prev.ov; scene.background = prev.bg; renderer.outputColorSpace = prev.cs; renderer.toneMapping = prev.tm; studio.visible = prev.studio;
      cam.near = prev.near; cam.far = prev.far; cam.updateProjectionMatrix();
    }
  }
  async function snapshot({ width = 2400, height = 1600, view: sv = '3q', watermark = true, background = BG, project = null, clay = false, passes = false, ss: ssMax = 2, canvas: asCanvas = false } = {}) {
    const prevSize = renderer.getSize(new THREE.Vector2()), prevPR = renderer.getPixelRatio();
    const maxTex = renderer.capabilities.maxTextureSize || 4096;
    const ss = Math.min(ssMax, Math.floor(maxTex / Math.max(width, height) * 10) / 10) || 1;
    /* эскиз чертежа (clay + passes): тень ключевого света в нём не участвует (светотень — по нормалям и глубине, пол — контактная
       тень) — карту теней 4096² не строим (≈200 МБ видеопамяти и самая долгая часть снимка); виды спереди/слева/сверху —
       без студии и пола: обычный кадр ничего не даёт эскизу, его не рисуем вовсе */
    const sketch = clay && passes, ortho = sv !== '3q' && sv !== '3d' && sv !== 'current';
    const RW = Math.round(width * ss), RH = Math.round(height * ss);
    let cam;
    if (sv === '3q' || sv === '3d') {
      cam = new THREE.PerspectiveCamera(fov3(), RW / RH, 0.05, 200);
      const dist = fitDistance(dir3q(), fov3(), RW / RH, 0.8);
      cam.position.copy(center).add(dir3q().multiplyScalar(dist)); cam.lookAt(center);
    } else if (sv === 'current') {
      cam = camera.clone(); if (cam.isPerspectiveCamera) { cam.aspect = RW / RH; } else { const h = (camera.top - camera.bottom) / 2 / camera.zoom; cam.left = -h * RW / RH; cam.right = h * RW / RH; cam.top = h; cam.bottom = -h; cam.zoom = 1; }
      cam.updateProjectionMatrix();
    } else {
      cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 200);
      const savedW = W, savedH = H; W = RW; H = RH;
      const h = orthoHalf(sv, 0); W = savedW; H = savedH;
      cam.left = -h * RW / RH; cam.right = h * RW / RH; cam.top = h; cam.bottom = -h; cam.updateProjectionMatrix();
      const t = viewTarget(sv); cam.position.copy(t).add(DIRS[sv].clone().multiplyScalar(50)); cam.lookAt(t);
    }
    const prevBg = scene.background;
    applySeamLOD(cam, RH, sv === '3q' || sv === '3d' ? center : null);
    const useComp = aoMode !== 'off' && !phone;   // снимок на телефоне — без AO: буферы 4800×3200 с AO не влезут в память iPhone
    scene.background = useComp ? preToneMapped(background, renderer.toneMappingExposure) : new THREE.Color(background);
    const prevMap = key.shadow.mapSize.clone(), prevCast = key.castShadow;
    if (sketch) key.castShadow = false;
    else { key.shadow.mapSize.set(4096, 4096); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } renderer.shadowMap.needsUpdate = true; }
    renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
    const out = document.createElement('canvas'); out.width = width; out.height = height;
    const g = out.getContext('2d');
    const leaveClay = clay ? enterClay(sv) : null;
    let extra = null;
    try {
      if (sketch && ortho) { g.fillStyle = background; g.fillRect(0, 0, width, height); }
      else {
        if (useComp && ensureComposer()) {
          composer.setPixelRatio(1); composer.setSize(RW, RH);
          gtao.updateGtaoMaterial({ samples: 32 });
          setPassCamera(cam); composer.render();
        } else renderer.render(scene, cam);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(canvas, 0, 0, RW, RH, 0, 0, width, height);
      }
      if (passes) extra = sketchPasses(cam, RW, RH, width, height);
    } finally {
      if (leaveClay) leaveClay();
      scene.background = prevBg;
      key.castShadow = prevCast;
      if (!sketch) { key.shadow.mapSize.copy(prevMap); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } renderer.shadowMap.needsUpdate = true; }
      renderer.setPixelRatio(prevPR); renderer.setSize(prevSize.x, prevSize.y, false);
      if (composer) { composer.setPixelRatio(dprFull); composer.setSize(prevSize.x, prevSize.y); gtao.updateGtaoMaterial({ samples: AO_S }); setPassCamera(camera); }
      applySeamLOD(camera, H);
      requestRender();
    }
    /* project: точки мира → пиксели снимка (размеры на эскизе чертежа, js/cfg/drawing.js); тогда ответ — { blob, points } */
    const points = project ? project.map((p) => { const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam); return [(v.x + 1) / 2 * width, (1 - v.y) / 2 * height]; }) : null;
    if (watermark) {
      const fs = Math.round(height * 0.02);
      g.font = `500 ${fs}px Montserrat, 'Helvetica Neue', Arial, sans-serif`;
      if ('letterSpacing' in g) g.letterSpacing = `${Math.round(fs * 0.28)}px`;
      g.fillStyle = 'rgba(17,17,17,0.72)'; g.textBaseline = 'alphabetic';
      g.fillText('RICCA DESIGNS', Math.round(height * 0.04), Math.round(height - height * 0.04));
    }
    /* canvas: true — сам холст, без PNG (сжать и тут же разжать ≈1 Мп — лишние 0,1–1,5 с на снимок); холст освобождает вызывающий */
    if (asCanvas) return { canvas: out, points, camera: cam.position.toArray(), ...(extra || {}) };
    return new Promise((res) => out.toBlob((b) => res(points || extra ? { blob: b, points, camera: cam.position.toArray(), ...(extra || {}) } : b), 'image/png'));
  }

  const offMat = onMaterialUpdate(() => { moveWarm = false; requestRender(); });

  const stage = {
    renderer, scene, controls, canvas, root, studio, overlay,
    get camera() { return camera; },
    get view() { return view; },
    get box() { return box.clone(); },
    /* рамка только нужных сеток (например, кровать без одеяла и подушек — одеяло свисает шире рамы) */
    boxOf(keep) { const b = new THREE.Box3(); if (object) { object.updateMatrixWorld(true); object.traverse((o) => { if (o.isMesh && keep(o)) b.expandByObject(o); }); } return b; },
    supportsPhotoreal: false,
    setObject, setView, frame, setDir3, setLight, setFabricTone, setDims, setStudio, snapshot, resize,
    /* снаружи (комната двигает мебель): сцена могла измениться — тени пересчитать; markShadows=false — только перерисовать */
    requestRender: (markShadows = true) => { if (markShadows) shadowDirty = true; requestRender(); },
    cancelAnim() { anim = null; spin = null; },
    /* перестройка во время перетаскивания ползунка: кадр «в движении» — без пересчёта теней и с меньшим разрешением; через 220 мс тишины — полный кадр */
    hold() { interacting = true; clearTimeout(idleT); idleT = setTimeout(() => { interacting = false; requestRender(); }, 220); },
    /* крупный план точки (например, подушки сиденья — видна фактура ткани) с того же направления */
    closeUp(target, dist = 0.9, { animate = true } = {}) {
      spin = null;
      if (view !== '3d') setView('3d', { animate: false });
      const t = new THREE.Vector3(...target);
      let dir = persp.position.clone().sub(controls.target).normalize();
      if (!isFinite(dir.x) || dir.y < 0.15) dir = dir3q();
      const pos = t.clone().add(dir.multiplyScalar(dist));
      controls.minDistance = Math.min(controls.minDistance, dist * 0.6);
      if (animate && !reduced()) startAnim(persp.position.clone(), controls.target.clone(), persp.fov, pos, t, fov3(), 700, null);
      else { persp.position.copy(pos); controls.target.copy(t); controls.update(); applySeamLOD(persp, H); }
      requestRender();
    },
    get animating() { return !!anim; },
    /* углы камеры и силуэт изделия для слоя снега (snow3d.js); докатывание после отпускания идёт — spinning */
    orbit, outline, get spinning() { return !!spin; },
    /* после комнаты: запомнить текущий габарит как «последний», чтобы модель не перекадрировалась сама */
    resetFraming() { lastRadius = 0; },
    photoreal() { return null; },
    on(e, fn) { (listeners[e] = listeners[e] || []).push(fn); return stage; },
    off(e, fn) { listeners[e] = (listeners[e] || []).filter((f) => f !== fn); return stage; },
    renderNow() { renderFrame(false); },
    dispose() {
      disposed = true; spin = null; cancelAnimationFrame(raf); clearTimeout(idleT); clearTimeout(aoT); offMat();
      canvas.removeEventListener('pointerdown', stopSpin, true); canvas.removeEventListener('wheel', stopSpin, { capture: true });
      doc.removeEventListener('pointermove', onPtrMove); doc.removeEventListener('pointerup', onPtrUp, true); doc.removeEventListener('pointercancel', onPtrCancel, true);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      controls.dispose(); contact.dispose(); envRT.dispose();
      if (composer) composer.dispose();
      if (moveComposer) moveComposer.dispose();
      renderer.dispose(); canvas.remove(); overlay.remove();
    },
  };
  resize();
  frame({ animate: false });
  return stage;
}

/* ---------- контактная тень: глубина снизу → размытие → плоскость на полу ---------- */
function makeContactShadow(renderer) {
  const RES = 512, HEIGHT = 0.3, DARK = 1.8, OPACITY = 0.7;
  const rt = new THREE.WebGLRenderTarget(RES, RES); rt.texture.generateMipmaps = false;
  const rtB = new THREE.WebGLRenderTarget(RES, RES); rtB.texture.generateMipmaps = false;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2), linShadow(new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, opacity: OPACITY, depthWrite: false, toneMapped: false })));
  plane.renderOrder = 2; plane.position.y = 0.001; plane.scale.y = -1; plane.name = 'contact-shadow';
  plane.material.color.set(0x24272c);
  const cam = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, HEIGHT);
  cam.rotation.x = Math.PI / 2;
  const depthMat = new THREE.MeshDepthMaterial();
  depthMat.userData.darkness = { value: DARK };
  depthMat.onBeforeCompile = (sh) => {
    sh.uniforms.darkness = depthMat.userData.darkness;
    sh.fragmentShader = `uniform float darkness;\n${sh.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );')}`;
  };
  depthMat.depthTest = false; depthMat.depthWrite = false;
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec4 s = vec4(0.0);
        s += texture2D(tDiffuse, vUv - 4.0*dir) * 0.051; s += texture2D(tDiffuse, vUv - 3.0*dir) * 0.0918; s += texture2D(tDiffuse, vUv - 2.0*dir) * 0.12245;
        s += texture2D(tDiffuse, vUv - 1.0*dir) * 0.1531; s += texture2D(tDiffuse, vUv) * 0.1633; s += texture2D(tDiffuse, vUv + 1.0*dir) * 0.1531;
        s += texture2D(tDiffuse, vUv + 2.0*dir) * 0.12245; s += texture2D(tDiffuse, vUv + 3.0*dir) * 0.0918; s += texture2D(tDiffuse, vUv + 4.0*dir) * 0.051;
        gl_FragColor = s; }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat);
  const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qscene = new THREE.Scene(); qscene.add(quad);
  let size = 1;
  const blur = (amount) => {
    blurMat.uniforms.tDiffuse.value = rt.texture; blurMat.uniforms.dir.value.set(amount / RES, 0);
    renderer.setRenderTarget(rtB); renderer.render(qscene, qcam);
    blurMat.uniforms.tDiffuse.value = rtB.texture; blurMat.uniforms.dir.value.set(0, amount / RES);
    renderer.setRenderTarget(rt); renderer.render(qscene, qcam);
  };
  return {
    plane, dirty: true,
    fit(box) {
      const s = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) + 0.8;
      size = s;
      const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
      plane.scale.set(s, -1, s); plane.position.set(cx, 0.001, cz);
      cam.left = -s / 2; cam.right = s / 2; cam.top = s / 2; cam.bottom = -s / 2; cam.updateProjectionMatrix();
      cam.position.set(cx, 0, cz);
    },
    update(scene, root) {
      this.dirty = false;
      const bg = scene.background, env = scene.environment;
      scene.background = null; scene.environment = null;
      const vis = [];
      scene.children.forEach((c) => { if (c !== root) { vis.push([c, c.visible]); c.visible = false; } });
      scene.overrideMaterial = depthMat;
      const prevClear = renderer.getClearAlpha(), prevCol = renderer.getClearColor(new THREE.Color());
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
      scene.overrideMaterial = null;
      blur(3.5); blur(1.4);
      renderer.setRenderTarget(null);
      renderer.setClearColor(prevCol, prevClear);
      vis.forEach(([c, v]) => (c.visible = v));
      scene.background = bg; scene.environment = env;
    },
    dispose() { rt.dispose(); rtB.dispose(); plane.geometry.dispose(); plane.material.dispose(); blurMat.dispose(); quad.geometry.dispose(); depthMat.dispose(); },
  };
}
