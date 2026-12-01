/* RICCA · «Соберите свою мебель» — страница конструктора: состояние, шаги, поля, адрес, WhatsApp, localStorage.
   Тип → Форма → Размер → Ткань → Итог. Один setState() → validate → интерфейс → перестройка 3D (с задержкой) → адрес → сохранение.
   Параметры — в метрах (params.js), на экране — сантиметры. Цен нет: «Рассчитаем стоимость в WhatsApp». */

/* Сначала — интерфейс (параметры, проверка, адрес, ткани: лёгкие модули), 3D-движок (three.js, модель, материалы, сцена)
   догружается после первого показа шагов: initStage() → import(). Так кнопки выбора появляются, пока грузится 3D. */
import { validate, MSG_HARD } from './validate.js';
import * as P from './params.js';
import { loadLibrary, findFabric, defaultFabric, fabricOf, fabricRef, fabricShort, findFabricShort, allFabrics } from './fabrics.js';
import { encodeCfg, decodeCfg, cfgId, waText, waSizeText, waUrl, summaryLines, titleOf, optLabel, backLook, fmtCm, toCm, encodeRoom, decodeRoom, roomText } from './share.js';

let F = null, M = null;          // furniture3d.js, materials.js — после загрузки 3D
let engineP = null;
function loadEngine() {
  if (!engineP) engineP = Promise.all([import('./furniture3d.js'), import('./materials.js'), import('./stage.js')]).then(([f, m, st]) => { F = f; M = m; return { F: f, M: m, createStage: st.createStage }; });
  return engineP;
}
const engineApi = () => ({ exact: () => (exact && exact.id === activeModel ? exact.group : null), build: F.build, disposePiece: F.disposePiece, setMaterials: F.setMaterials, materialSet: M.materialSet, fabricMaterial: M.fabricMaterial, onMaterialUpdate: M.onMaterialUpdate, normalize: P.normalize, dims: P.dims, parts: P.parts, labelOf: P.labelOf, DEFAULTS: P.DEFAULTS, TYPES: P.TYPES });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const ICONS = 'img/cfg/icons.svg';
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="${ICONS}#${id}"/></svg>`;
const mqPhone = matchMedia('(max-width: 899px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isHttp = /^https?:$/.test(location.protocol);
const LS = { cfg: 'ricca.cfg.v1', room: 'ricca.room.v1', seen: 'ricca.cfg.seen', peek: 'ricca.cfg.peek' };
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* приватный режим — живём без него */ } };

/* ═════════ схема интерфейса ═════════ */
const SOFAS = new Set(['sofa', 'corner', 'ushape', 'modular']);
const WOOD = P.WOOD_FINISHES || ['oak', 'walnut', 'blackwood'];
const METAL = P.METAL_FINISHES || ['black', 'gold'];
const LOWHIGH = { sofa: [P.SOFA_H_LOW, P.SOFA_H_HIGH], corner: [P.SOFA_H_LOW, P.SOFA_H_HIGH], ushape: [P.SOFA_H_LOW, P.SOFA_H_HIGH], armchair: [P.ARMCHAIR_H_LOW, P.ARMCHAIR_H_HIGH] };

/* подписи на кнопках-чипах, где общий словарь звучит длинно под заголовком строки */
const CHIP = {
  side: { left: 'Слева', right: 'Справа' }, chaise: { none: 'Нет', left: 'Слева', right: 'Справа' },
  armStyle: { none: 'Без' }, backLook: { low: 'Низкая', high: 'Высокая' }, sections: { auto: 'Авто' },
  lift: { false: 'Без механизма', true: 'Подъёмный' }, piping: { false: 'Без канта', true: 'С кантом' },
  arms: { none: 'Без подлокотников', thin: 'Полукресло' },
  /* кровать */
  hbStyle: { frame: 'Рама', pillows: 'Две подушки', straps: 'На ремнях' }, base: { float: 'Парящее', podium: 'Подиум' },
  hbShape: { rect: 'Прямое', round: 'Скруглённое', arch: 'Арка', capsule: 'Капсула', wave: 'Волна', cloud: 'Облако' },
  hbInsert: { plain: 'Гладкая', channels: 'Вертикальная', hchannels: 'Горизонтальная', capitone: 'Стяжка' },
  railShape: { box: 'Прямые', soft: 'Округлые', split: 'Две половины', deck: 'Платформа' }, legKind: { cone: 'Конусные', metal: 'Тонкие', disc: 'Опоры-шайбы', runner: 'Полозья', blade: 'Плоские' },
  hbWrap: { none: 'Прямые', shell: 'Раковина', wings: 'Загнуты', sail: 'Стенки клином' }, hbLean: { none: 'Прямо', lean: '8°', deep: '15°' },
  hbRim: { none: 'Нет', roll: 'Валик' }, pipeTone: { match: 'В цвет ткани', dark: 'Тёмный' }, hbTone: { match: 'В цвет', light: 'Светлее' },
  /* диваны: дополнительные формы */
  sfShell: { none: 'Обычный', soft: 'Оболочка', oval: 'Овал' }, sfArmSide: { both: 'С двух сторон', left: 'Слева', right: 'Справа' },
  sfOpen: { none: 'Нет', left: 'Слева', right: 'Справа', all: 'Без спинки' }, sfBack: { std: 'Обычная', roll: 'Один валик', roll2: 'Два валика', pebble: 'Подушки' },
  sfPuff: { std: 'Обычные', puff: 'Пухлые' }, sfTuft: { none: 'Нет', channels: 'Вертикальная', grid: 'Клетками' },
  sfDecorKind: { square: 'Квадратные', roll: 'Валики', ball: 'Шары' }, sfLegShape: { straight: 'Прямые', cone: 'Конусные', block: 'Бруски', sled: 'Полозья', frame: 'Рама' },
  /* кресло и пуф: дополнительные формы */
  qLeg: { straight: 'Прямые', splay: 'Наклонные', ball: 'Шары', barrel: 'Бочонки', cross: 'X-база', sled: 'Полозья', frame: 'Рама', ends: 'Рамы по торцам' },
  qPlinth: { fabric: 'В ткани', dark: 'Тёмный' }, qShell: { std: 'Обычная', fan: 'Раскрыта кверху', wide: 'Веер' }, qSeat: { cushion: 'С подушкой', block: 'Цельное' },
  qBack: { std: 'Подушка', none: 'Без подушки', lumbar: 'Поясничный валик' }, qArmSide: { both: 'С двух сторон', left: 'Слева', right: 'Справа' },
  qDecor: { none: 'Нет', ball: 'Круглая', roll: 'Подушка-валик' }, qStack: { one: 'Один', two: 'Два', three: 'Три' }, qPlan: { rect: 'Прямые', stadium: 'Скруглённые' },
  form: { drum: 'Барабан', pebble: 'Капля' }, top: { channels: 'Каналы' },
  sfPlinth: { fabric: 'В ткани', wood: 'Дерево', podium: 'Подиум' }, sfLayout: { row: 'В ряд', cornerL: 'Угол слева', cornerR: 'Угол справа', arc: 'Дугой' },
};
const chipLabel = (type, key, v) => (CHIP[key] && CHIP[key][String(v)]) || cap(optLabel(type, key, v));

const row = (key, label, values, extra = {}) => ({ key, label, values, ...extra });
/* кровать: дополнительные формы — значение по умолчанию в параметрах не хранится (params.js → BED_EXTRA) */
const bedEff = (p, key) => (key === 'hbInsert' && (p[key] === undefined || p[key] === 'auto') ? (p.hbStyle === 'wings' ? 'channels' : 'plain') : p[key] !== undefined ? p[key] : (P.BED_EXTRA || {})[key]);
const bedRow = (key, label, values, extra = {}) => row(key, label, values, { get: (p) => bedEff(p, key), ...extra });
/* диваны: дополнительные формы (params.js → SF_OPTS); значение по умолчанию в параметрах не хранится (старые ссылки и номера — прежние) */
const sfV = (p, key) => (P.sfVal ? P.sfVal(p, key) : p[key]);
const sfRow = (key, label, values, extra = {}) => row(key, label, values, { get: (p) => sfV(p, key), ...extra });
const sfNoShell = (p) => sfV(p, 'sfShell') === 'none';
const SF_ROWS = (t) => [
  ...(t === 'sofa' ? [sfRow('sfShell', 'Корпус', () => ['none', 'soft', 'oval'], { more: true })] : []),
  ...(t === 'modular' ? [sfRow('sfLayout', 'Сборка', () => ['row', 'cornerL', 'cornerR', 'arc'], { more: true, when: (p) => p.chaise === 'none' })] : []),
  ...(t !== 'ushape' ? [sfRow('sfArmSide', 'Подлокотник', () => ['both', 'left', 'right'], { more: true, when: (p) => p.armStyle !== 'none' && sfNoShell(p) })] : []),
  ...(t !== 'ushape' ? [sfRow('sfOpen', 'Край без спинки', (p) => (t === 'corner' ? ['none', p.side === 'right' ? 'left' : 'right'] : t === 'sofa' ? ['none', 'left', 'right', 'all'] : ['none', 'left', 'right']), { more: true, when: sfNoShell })] : []),
  ...(t === 'sofa' || t === 'modular' ? [sfRow('sfBack', 'Вид спинки', () => ['std', 'roll', 'roll2', 'pebble'], { more: true, when: sfNoShell })] : []),
  sfRow('sfPuff', 'Подушки', () => ['std', 'puff'], { more: true }),
  sfRow('sfTuft', 'Простёжка', () => ['none', 'channels', 'grid'], { more: true }),
  { ...sfRow('sfDecor', 'Декоративные подушки', null, { more: true }), count: [0, 6] },
  sfRow('sfDecorKind', 'Вид декоративных подушек', () => ['square', 'roll', 'ball'], { more: true, when: (p) => sfV(p, 'sfDecor') > 0 }),
];
/* опоры дивана: форма ножек (только для видимых ножек), отделка цоколя, отделки металла шире */
const SF_LEGS = (t) => [
  sfRow('sfLegShape', 'Форма ножек', (p) => (p.legs === 'metal' ? ['straight', 'cone', 'block', 'sled', ...(t === 'sofa' ? ['frame'] : [])] : ['straight', 'cone', 'block']), { when: (p) => p.legs === 'metal' || p.legs === 'wood' }),
  sfRow('sfPlinth', 'Цоколь', () => ['fabric', 'wood', 'podium'], { when: (p) => p.legs === 'plinth' }),
  row('legFinish', 'Отделка ножек', (p) => (p.legs === 'metal' ? [...METAL, ...(P.SF_METAL_EXTRA || [])].filter((v, i, a) => a.indexOf(v) === i) : WOOD),
    { when: (p) => p.legs === 'metal' || p.legs === 'wood' || (p.legs === 'plinth' && sfV(p, 'sfPlinth') !== 'fabric') }),
];
/* кресло и пуф: дополнительные формы (params.js → AC_OPTS); значение по умолчанию в параметрах не хранится (старые ссылки и номера — прежние) */
const acV = (p, key) => (P.acVal ? P.acVal(p, key) : p[key]);
const acRow = (key, label, values, extra = {}) => row(key, label, values, { get: (p) => acV(p, key), ...extra });
const acRound = (p) => p.form === 'round';
const AC_LEGS = (t) => [
  acRow('qLeg', 'Форма ножек', (p) => (P.acLegShapes ? P.acLegShapes(t, p) : ['straight']), { when: (p) => (p.legs === 'metal' || p.legs === 'wood') && !(t === 'armchair' && p.form === 'drum') }),
  acRow('qPlinth', 'Цоколь', () => ['fabric', 'dark'], { when: (p) => p.legs === 'plinth' }),
  row('legFinish', 'Отделка ножек', (p) => (p.legs === 'metal' || p.legs === 'disc' ? [...METAL, ...(P.AC_METAL_EXTRA || [])].filter((v, i, a) => a.indexOf(v) === i) : WOOD), { when: (p) => p.legs === 'metal' || p.legs === 'wood' || p.legs === 'disc' }),
];
const AC_ROWS = (t) => (t === 'armchair' ? [
  acRow('qShell', 'Оболочка', () => ['std', 'fan', 'wide'], { more: true, when: acRound }),
  acRow('qSeat', 'Сиденье', () => ['cushion', 'block'], { more: true, when: acRound }),
  acRow('qBack', 'Подушка спинки', () => ['std', 'none', 'lumbar'], { more: true, when: acRound }),
  acRow('qArmSide', 'Подлокотник', () => ['both', 'left', 'right'], { more: true, when: (p) => p.form === 'classic' && p.armStyle !== 'none' }),
  acRow('qDecor', 'Декоративная подушка', () => ['none', 'ball', 'roll'], { more: true }),
] : [
  acRow('qStack', 'Набор', () => ['one', 'two', 'three'], { more: true, when: (p) => p.form === 'round' || p.form === 'oval' }),
  acRow('qPlan', 'Торцы', () => ['rect', 'stadium'], { more: true, when: (p) => p.form === 'bench' }),
]);
const ROWS = {
  arm: (t) => row('armStyle', 'Подлокотники', (p) => (t === 'armchair' && p.form === 'round' ? ['thin', 'wide', 'round'] : ['none', 'thin', 'wide', 'round'])),
  look: () => row('backLook', 'Спинка', () => ['low', 'high'], { get: (p, t) => (backLook(t, p) === 'низкая' ? 'low' : 'high') }),
  backC: () => row('backCushions', 'Подушки спинки', () => ['fixed', 'loose']),
  seatC: () => row('seatCushions', 'Сиденье', () => ['single', 'sections']),
  /* только те количества секций, что помещаются (validate: секция не уже 45 см) — иначе щелчок ничего бы не менял */
  sect: (t) => row('sections', 'Секций', (p) => ['auto', ...[2, 3, 4, 5].filter((n) => { try { return validate(t, { ...p, sections: n }).params.sections === n; } catch (e) { return true; } })], { when: (p) => p.seatCushions === 'sections' }),
  legs: (vals = ['hidden', 'metal', 'wood', 'plinth']) => row('legs', 'Ножки', () => vals),
  fin: () => row('legFinish', 'Отделка ножек', (p) => (p.legs === 'metal' || p.legs === 'disc' ? METAL : WOOD), { when: (p) => p.legs === 'metal' || p.legs === 'wood' || p.legs === 'disc' }),
  pipe: () => row('piping', 'Кант', () => [false, true]),
};
const FORM = {
  sofa: [ROWS.arm('sofa'), ROWS.look(), ROWS.backC(), ROWS.seatC(), ROWS.sect('sofa'), ROWS.legs(), ...SF_LEGS('sofa'), ROWS.pipe(), ...SF_ROWS('sofa')],
  corner: [row('side', 'Угол', () => ['left', 'right']), row('form', 'Форма', () => ['L', 'chaise']), ROWS.arm('corner'), ROWS.look(), ROWS.backC(), ROWS.seatC(), ROWS.sect('corner'), ROWS.legs(), ...SF_LEGS('corner'), ROWS.pipe(), ...SF_ROWS('corner')],
  ushape: [ROWS.arm('ushape'), ROWS.look(), ROWS.backC(), ROWS.seatC(), ROWS.sect('ushape'), ROWS.legs(), ...SF_LEGS('ushape'), ROWS.pipe(), ...SF_ROWS('ushape')],
  modular: [row('modules', 'Модулей', null, { count: [2, 6] }), row('chaise', 'Шезлонг', () => ['none', 'left', 'right']), ROWS.arm('modular'), ROWS.backC(), ROWS.legs(), ...SF_LEGS('modular'), ROWS.pipe(), ...SF_ROWS('modular')],
  bed: [row('hbStyle', 'Изголовье', () => ['plain', 'channels', 'capitone', 'wings', 'frame', 'pillows', 'straps']),
    bedRow('hbShape', 'Форма изголовья', () => ['rect', 'round', 'arch', 'capsule', 'wave', 'cloud']),
    bedRow('hbInsert', 'Вставка', () => ['plain', 'channels', 'hchannels', 'capitone'], { when: (p) => ['plain', 'wings', 'frame', 'pillows'].includes(p.hbStyle) }),
    row('base', 'Основание', () => ['plinth', 'legs', 'float', 'podium']),
    bedRow('legKind', 'Ножки', () => ['cone', 'metal', 'disc', 'runner', 'blade'], { when: (p) => p.base === 'legs' }),
    row('legFinish', 'Отделка ножек', (p) => (['metal', 'runner', 'blade'].includes(bedEff(p, 'legKind')) ? [...METAL, 'chrome'] : [...WOOD, ...METAL, 'chrome']), { when: (p) => p.base === 'legs' }),   // тонкие металлические, полозья, пластины — без дерева
    bedRow('railShape', 'Боковины', () => ['box', 'soft', 'split', 'deck']),
    row('lift', 'Подъёмный механизм', () => [false, true]), ROWS.pipe(),
    bedRow('pipeTone', 'Цвет канта', () => ['match', 'dark'], { when: (p) => p.piping, more: true }),
    bedRow('hbWrap', 'Края изголовья', () => ['none', 'shell', 'wings', 'sail'], { more: true }),
    bedRow('hbTone', 'Тон вставки', () => ['match', 'light'], { more: true }),
    bedRow('hbLean', 'Наклон изголовья', () => ['none', 'lean', 'deep'], { more: true }),
    bedRow('hbRim', 'Валик по краю изголовья', () => ['none', 'roll'], { more: true })],
  armchair: [row('form', 'Форма', () => ['classic', 'round', 'drum', 'pebble']), { ...ROWS.arm('armchair'), when: (p) => p.form === 'classic' || p.form === 'round' }, ROWS.look(), { ...ROWS.backC(), when: (p) => p.form === 'classic' },
    ROWS.legs(['hidden', 'metal', 'wood', 'plinth', 'disc']), ...AC_LEGS('armchair'), ROWS.pipe(), ...AC_ROWS('armchair')],
  pouf: [row('form', 'Форма', () => ['round', 'oval', 'square', 'bench']), row('top', 'Верх', (p) => (p.form === 'round' || p.form === 'oval' ? ['smooth', 'capitone'] : ['smooth', 'capitone', 'channels'])),
    ROWS.legs(['hidden', 'wood', 'metal', 'plinth']), ...AC_LEGS('pouf'), ROWS.pipe(), ...AC_ROWS('pouf')],
};

const fld = (key, label, when) => ({ key, label, when });
const legLabel = (p) => (p.legs === 'plinth' ? 'Высота цоколя' : 'Высота ножек');
const SOFA_FIELDS = (wLabel = 'Ширина') => [fld('w', wLabel), fld('d', 'Глубина'), fld('h', 'Высота'), fld('seatH', 'Высота сиденья'), fld('seatD', 'Глубина сиденья'),
  fld('armW', 'Ширина подлокотника', (p) => p.armStyle !== 'none'), fld('armH', 'Высота подлокотника', (p) => p.armStyle !== 'none'), fld('legH', legLabel, (p) => p.legs !== 'hidden')];
const SIZE = {
  sofa: SOFA_FIELDS(),
  corner: [fld('w', 'Длина вдоль спинки'), fld('l', (p) => (p.form === 'chaise' ? 'Длина шезлонга' : 'Вторая сторона')), fld('chaiseW', 'Ширина шезлонга', (p) => p.form === 'chaise'), ...SOFA_FIELDS().slice(1)],
  ushape: [fld('w', 'Ширина'), fld('l', 'Боковые стороны'), ...SOFA_FIELDS().slice(1)],
  modular: [fld('moduleW', 'Ширина модуля'), fld('chaiseL', 'Глубина шезлонга', (p) => p.chaise !== 'none'), ...SOFA_FIELDS().slice(1)],
  bed: [fld('mw', 'Ширина матраса'), fld('ml', 'Длина матраса'), fld('hbH', 'Высота изголовья'), fld('hbOver', 'Выступ изголовья'),
    fld('frameT', 'Боковина'), fld('railH', 'Высота царги'), fld('legH', (p) => (p.base === 'legs' ? 'Высота ножек' : p.base === 'podium' ? 'Высота подиума' : 'Высота цоколя'), (p) => p.base !== 'plinth'), fld('hbDepth', 'Толщина изголовья')],
  /* округлое кресло: оболочка вместо подлокотников — её толщина и высота спереди */
  armchair: [...SOFA_FIELDS().slice(0, 5), fld('armW', (p) => (p.form === 'round' ? 'Толщина оболочки' : 'Ширина подлокотника'), (p) => p.armStyle !== 'none' && p.form !== 'drum' && p.form !== 'pebble'),
    fld('armH', (p) => (p.form === 'round' ? 'Высота оболочки спереди' : p.form === 'drum' ? 'Высота валиков' : 'Высота подлокотника'), (p) => p.armStyle !== 'none' && p.form !== 'pebble'), fld('legH', legLabel, (p) => p.legs !== 'hidden')],
  pouf: [fld('w', (p) => ({ round: 'Диаметр', square: 'Сторона', bench: 'Длина' }[p.form] || 'Ширина')), fld('d', 'Глубина', (p) => p.form === 'bench' || p.form === 'oval'), fld('h', 'Высота'), fld('legH', 'Высота ножек', (p) => p.legs !== 'hidden')],
};
/* «Ещё размеры» (свёрнуто): посадка, подлокотники, ножки, царга — главное на экране: габарит, матрас, изголовье */
const SIZE_MORE = new Set(['seatH', 'seatD', 'armW', 'armH', 'legH', 'hbOver', 'frameT', 'railH', 'hbDepth']);
let sizeMoreOpen = false;
let formMoreOpen = false;   // шаг «Форма»: группа «Ещё настройки» (редкие опции) остаётся открытой при перерисовке
const KEY_CHIPS = { bed: { mw: [90, 120, 140, 160, 180, 200], ml: [190, 200, 210] } };
const lbl = (f, p) => (typeof f.label === 'function' ? f.label(p) : f.label);
const rangeOf = (type, key, p) => (P.rangeOf ? P.rangeOf(type, key, p) : null) || (P.RANGES[type] && P.RANGES[type][key]) || { min: 0.02, max: 6, def: p[key] };

/* побочные действия выбора (SPEC §1.1–1.2): новый стиль подлокотника — его ширина по умолчанию, ножки — отделка и высота и т. п. */
function sideEffects(type, key, v, p) {
  const def = (k) => { const r = rangeOf(type, k, p); return r ? r.def : p[k]; };
  if (key === 'backLook') { const lh = LOWHIGH[type]; if (lh) p.h = v === 'low' ? lh[0] : lh[1]; delete p.backLook; }
  if (key === 'armStyle') p.armW = v === 'none' ? 0 : P.armDef(type, v);
  if (key === 'legs') {
    if ((v === 'metal' || v === 'disc') && !METAL.includes(p.legFinish)) p.legFinish = 'black';
    if (v === 'wood' && !WOOD.includes(p.legFinish)) p.legFinish = 'oak';
    if (v === 'hidden') p.legH = P.HIDDEN_LEG_H || 0.02;
    else { const r = rangeOf(type, 'legH', p); if (r && (p.legH < r.min || p.legH > r.max)) p.legH = r.def; }
  }
  if (type === 'bed' && key === 'base') { const r = rangeOf(type, 'legH', p); if (r) p.legH = r.def; if (v === 'legs' && !p.legFinish) p.legFinish = 'oak'; }
  if (type === 'bed' && key === 'legKind') {
    const r = rangeOf(type, 'legH', p); if (r && (v === 'disc' || p.legH < r.min || p.legH > r.max)) p.legH = r.def;
    if ((v === 'metal' || v === 'runner' || v === 'blade') && WOOD.includes(p.legFinish)) p.legFinish = 'black';
  }
  /* диваны (sf*): значение по умолчанию не храним; цоколь из дерева — деревянная отделка */
  if (/^sf/.test(key) && P.SF_DEF && String(P.SF_DEF[key]) === String(v)) delete p[key];
  if (key === 'sfPlinth' && v !== 'fabric' && !WOOD.includes(p.legFinish)) p.legFinish = 'walnut';
  if (key === 'legs' && v === 'plinth' && p.sfPlinth && !WOOD.includes(p.legFinish)) p.legFinish = 'walnut';
  if (type === 'corner' && key === 'form') p.l = def('l');
  if (type === 'pouf' && key === 'form') {
    p.w = def('w'); p.d = v === 'bench' ? 0.45 : p.w; p.legs = v === 'bench' ? 'wood' : 'hidden'; p.legFinish = 'oak';
    p.legH = v === 'bench' ? 0.12 : (P.HIDDEN_LEG_H || 0.02); p.piping = v === 'round';
  }
  if (type === 'armchair' && key === 'form' && v === 'round' && p.armStyle === 'none') { p.armStyle = 'round'; p.armW = P.armDef(type, 'round'); }
  if (type === 'armchair' && key === 'form' && v === 'round') { const mx = p.d - Math.max(0.10, p.armW || 0.15) - 0.02; if (p.seatD > mx) p.seatD = Math.round(mx * 100) / 100; }
  /* округлое кресло — цельная оболочка, съёмных подушек спинки у него нет */
  if (type === 'armchair' && key === 'form' && v === 'round') p.backCushions = 'fixed';
  /* кресло и пуф (q*): значение по умолчанию не храним; «барабан» — с валиками, «капля» — без подлокотников; овальный пуф — своя глубина */
  if (/^q[A-Z]/.test(key) && P.AC_DEF && String(P.AC_DEF[key]) === String(v)) delete p[key];
  if (type === 'armchair' && key === 'form' && v === 'drum' && p.armStyle === 'none') { p.armStyle = 'round'; p.armW = 0.18; }
  if (type === 'armchair' && key === 'form' && v === 'pebble') { p.armStyle = 'none'; p.armW = 0; }
  if (type === 'pouf' && key === 'form' && v === 'oval') p.d = 0.5;
  if (type === 'pouf' && key === 'form' && (v === 'round' || v === 'oval') && p.top === 'channels') p.top = 'smooth';
  if (key === 'legs' && (type === 'armchair' || type === 'pouf')) { const r = rangeOf(type, 'legH', p); if (v !== 'hidden' && r && (p.legH < r.min || p.legH > r.max)) p.legH = r.def; }
}

/* ═════════ состояние ═════════ */
const lib = await loadLibrary();
const state = {
  v: 1, mode: 'model', type: 'sofa', params: {}, fabric: defaultFabric(lib), qty: 1, note: '', view: '3d', showDims: false, step: 1,
  notes: [], fieldNotes: {}, errors: [], inputErr: {}, inputRaw: {},
  /* ткань из ссылки/памяти, которой больше нет в библиотеке: на модели — спокойная по умолчанию, в итоге и WhatsApp — «подберём вместе» */
  fabricLost: false, visited: new Set([1]),
};
const MSG_FAB_LOST = 'Этой ткани нет в конструкторе — выберите похожую';
const MSG_TYPE_GONE = 'Ателье шьёт только мягкую мебель — показываем диван';
let pendingToast = '';
const memo = {};                // параметры других типов в этой сессии (вернуться без потерь)
let qtyTouched = false;

function runValidate(type, params) {
  try {
    const r = validate(type, params) || {};
    return { params: r.params || P.normalize(type, params), notes: r.notes || [], errors: r.errors || [], fieldNotes: r.fieldNotes || {} };
  } catch (e) {
    console.warn('validate', e);
    return { params: P.normalize(type, params), notes: [], errors: [], fieldNotes: {} };
  }
}
function applyParams(type, params) {
  const r = runValidate(type, params);
  state.type = type; state.params = r.params; state.notes = r.notes; state.fieldNotes = r.fieldNotes; state.errors = r.errors;
  return r;
}
const recipeDims = () => { try { return P.dims(state.type, state.params); } catch (e) { return null; } };
/* показываемые габариты: у ручной модели по фото (models3d/free) — её собственные размеры (пропорции сняты с фото; конструктор
   не умеет, например, диван ниже ~69 см), пересчитанные на текущий размер; у остальных — размеры рецепта. Подпись под 3D,
   чертёж и сообщение в WhatsApp берут их; подстройка модели под размер (rebuild) — recipeDims */
const curDims = () => {
  const d = recipeDims(); if (!d) return d;
  const cm = (v) => Math.round(v * 100) / 100;   // до целого сантиметра: на чертеже и в подписи не «215,8» и не «330,7»
  const g = exact && exact.id === activeModel ? exact.group : null, b = g && g.userData.free && g.userData.base;
  if (!b || !b.rw || !b.rd || !b.rh) return g ? { ...d, w: cm(d.w), d: cm(d.d), h: cm(d.h) } : d;
  return { ...d, w: cm(b.w * d.w / b.rw), d: cm(b.d * d.d / b.rd), h: cm(b.h * d.h / b.rh) };
};
const shownFabric = () => (state.fabricLost ? null : state.fabric);
const id = () => cfgId({ type: state.type, params: state.params, fabric: shownFabric() });
const cfgState = () => ({ type: state.type, params: state.params, fabric: shownFabric(), qty: state.qty, note: state.note, model: exactName() });
/* адрес варианта: #cfg=<параметры>&f=<коллекция>:<N> (ткань — номером цвета, как на сайте #fabric-<коллекция>-<N>) */
const hashOf = () => {
  const s = cfgState(); const fs = fabricShort(s.fabric);   // ткань, которой нет в библиотеке, в адрес не пишем
  const m = activeModel && catalogModels().some((x) => x.id === activeModel && x.glb) ? `&m=${encodeURIComponent(activeModel)}` : '';
  return `#cfg=${encodeCfg({ ...s, fabric: fs ? null : s.fabric }, { defaults: P.DEFAULTS[state.type] })}${fs ? `&f=${fs}` : ''}${m}`;
};
const variantLink = () => (isHttp ? `${location.origin}${location.pathname}${hashOf()}` : '');
/* «#cfg=…&f=alba:12», «#f=alba:12» (со страницы «Ткани»), «#room=…» → части */
function parseHash(h) {
  const out = { cfg: null, f: null, room: null, m: null, from: null, draw: false, free: null };
  String(h || '').replace(/^#/, '').split('&').forEach((part) => {
    if (part.startsWith('cfg=')) out.cfg = part.slice(4);
    else if (part.startsWith('f=')) { try { out.f = decodeURIComponent(part.slice(2)); } catch (e) { out.f = part.slice(2); } }
    else if (part.startsWith('room=')) out.room = part.slice(5);
    else if (part.startsWith('m=')) out.m = part.slice(2);
    else if (part.startsWith('free=')) { try { out.free = decodeURIComponent(part.slice(5)); } catch (e) { out.free = null; } }
    else if (part.startsWith('from=')) out.from = part.slice(5);
    else if (part.startsWith('draw=')) out.draw = part.slice(5) !== '0';   // &draw=1 — сразу открыть «Чертёж» (прямая ссылка на чертёж модели)
  });
  return out;
}
const hasErrors = () => state.errors.length > 0 || Object.keys(state.inputErr).length > 0;
const firstError = () => Object.values(state.inputErr)[0] || state.errors[0] || '';

/* ═════════ загрузка: адрес → localStorage → по умолчанию ═════════ */
function fromCfgString(str) {
  const d = decodeCfg(str, { defaults: P.DEFAULTS });
  if (!d.type) return false;
  /* старые ссылки на стол или стул: ателье их не делает — открываем диван по умолчанию, без ошибок */
  if (!P.DEFAULTS[d.type]) { if (!(P.REMOVED_TYPES || []).includes(d.type)) return false; applyParams('sofa', {}); state.qty = 1; state.note = d.note || ''; pendingToast = MSG_TYPE_GONE; return true; }
  applyParams(d.type, d.params);
  if (d.fabricRef) { const f = findFabric(d.fabricRef, lib); if (f) { state.fabric = f; state.fabricLost = false; } else { state.fabric = defaultFabric(lib); state.fabricLost = true; pendingToast = MSG_FAB_LOST; } }
  state.qty = d.qty || P.DEFAULTS[d.type].qty || 1; state.note = d.note || '';
  qtyTouched = d.qty > 1;
  return true;
}
let arrivedFabric = null, pendingModel = null, pendingDraw = false;   // точная модель из адреса (&m=…)         // ткань из ссылки «Примерить на мебели в 3D» (#f=…)
function load() {
  const h = parseHash(location.hash);
  const fab = h.f ? findFabricShort(h.f, lib) : null;
  const lost = !!h.f && !fab;
  if (h.m) pendingModel = h.m;
  /* предпросмотр ручной модели до записи в каталог: …&m=<id>&free=models3d/free/<файл>.json (только свой сайт, только папка models3d) */
  if (h.m && h.free && /^models3d\/[\w\-./]+\.json$/.test(h.free) && !/\.\./.test(h.free)) { const mm = (window.RICCA_CATALOG || []).find((x) => x && x.id === h.m); if (mm) mm.glb = h.free; }
  pendingDraw = h.draw;
  if (h.cfg && fromCfgString(h.cfg)) {
    if (fab) { state.fabric = fab; state.fabricLost = false; }
    if (lost) { state.fabricLost = true; pendingToast = MSG_FAB_LOST; return 'fabric'; }
    return 'hash';
  }
  if (!h.room && fromQuery()) {
    if (fab) { state.fabric = fab; state.fabricLost = false; }
    return 'query';
  }
  if (h.room) state.mode = 'room';
  const src = loadStored();
  if (fab) { state.fabric = fab; state.fabricLost = false; arrivedFabric = fab; return 'fabric'; }
  if (lost) { state.fabricLost = true; pendingToast = MSG_FAB_LOST; return 'fabric'; }
  return src;
}
/* ссылка с главной («Влезет ли диван»): ?len=280&depth=95&shape=corner&side=180 — сантиметры; shape: straight | corner.
   Открываем прямой или угловой диван этого размера на шаге «Размер»; проверка размеров (validate.js) поправит, что не сходится */
function fromQuery() {
  let sp; try { sp = new URLSearchParams(location.search); } catch (e) { return false; }
  const cm = (k) => { const v = parseFloat(String(sp.get(k) || '').replace(',', '.')); return Number.isFinite(v) && v >= 30 && v <= 2000 ? Math.round(v) : null; };
  const len = cm('len'); if (!len) return false;
  const corner = sp.get('shape') === 'corner';
  const depth = cm('depth'), side = cm('side');
  const parts = ['v1', `t.${corner ? 'corner' : 'sofa'}`, `w.${len}`];
  if (depth) parts.push(`d.${depth}`);
  if (corner && side) parts.push(`l.${side}`);
  return fromCfgString(parts.join('~'));
}
function loadStored() {
  const raw = lsGet(LS.cfg);
  if (raw) {
    try {
      const s = JSON.parse(raw);
      if (s && P.DEFAULTS[s.type]) {
        applyParams(s.type, s.params || {});
        if (s.fabricRef) { const f = findFabric(s.fabricRef, lib); if (f) state.fabric = f; else { state.fabricLost = true; pendingToast = MSG_FAB_LOST; } }
        state.qty = Math.max(1, Math.min(99, +s.qty || 1)); state.note = String(s.note || '').slice(0, 300); qtyTouched = !!s.qtyTouched;
        return 'storage';
      }
    } catch (e) { /* битая запись — по умолчанию */ }
  }
  applyParams('sofa', {}); state.qty = 1;
  return 'defaults';
}
function save() {
  lsSet(LS.cfg, JSON.stringify({ v: 1, type: state.type, params: state.params, fabricRef: state.fabricLost ? '' : fabricRef(state.fabric), qty: state.qty, qtyTouched, note: state.note }));
}
let hashT = 0, lastHash = '';
function writeHash() {
  clearTimeout(hashT);
  hashT = setTimeout(() => {
    if (state.mode !== 'model') return;
    lastHash = hashOf() + (cameFrom ? `&from=${cameFrom}` : '');   // «откуда пришли» остаётся в адресе (не в ссылке варианта): после обновления страницы «‹ Кровать Bukel» на месте
    try { history.replaceState(history.state, '', lastHash); } catch (e) { /* file:// и т. п. */ }   // запись открытого окна (cfgDlg) не теряем
  }, 300);
}

/* ═════════ setState: всё проходит здесь ═════════ */
function setState(patch = {}, { rebuild = 'auto', drag = false, structural = false } = {}) {
  Object.assign(state, patch);
  renderHeads(); renderSummary(); renderViewportSize();
  if (structural) { renderForm(); renderSize(); renderFabricVisibility(); } else { syncSize(); if (formKey() !== lastFormKey) renderForm(); }
  if (rebuild) scheduleRebuild(drag);
  writeHash(); save();
}

/* ═════════ шаг 1 — тип ═════════ */
/* плитки — группами по категории каталога (params.js → category): «Диваны» · «Кровати» · «Кресла и пуфы». Все семь видны сразу, без прокрутки
   (на телефоне кровать и кресло были за краем — клиенты их не находили). Под подписью «Диваны» у плитки короткое имя: «Прямой», не «Диван прямой»;
   полное название — в aria-label, его читает экранный диктор. Подпись группы — для глаз, радиогруппа одна: стрелки ходят по всем семи */
const TYPE_GROUPS = { sofas: 'Диваны', beds: 'Кровати', armchairs: 'Кресла и пуфы' };
const TYPE_SHORT = { sofa: 'Прямой', corner: 'Угловой', ushape: 'П-образный', modular: 'Модульный' };
function renderTypes() {
  const box = $('#types');
  /* «П-образный»: после дефиса — невидимый «соединитель слов» (U+2060), строка не рвётся на «П-» / «образный».
     Только в подписи плитки и только по-русски: название в params.js — ключ перевода (cfg-en.js), а в Montserrat нет неразрывного дефиса */
  const label = (s) => (window.RICCA_CFG_LANG === 'en' ? s : s.replace(/-/g, '-⁠'));
  /* «Пуф / банкетка»: на телефоне в плитке остаётся «Пуф» (css прячет .type__x — иначе подпись в две строки и ряд выше остальных);
     полное название — в aria-label и в заголовке шага */
  const short = (s) => { const i = s.indexOf(' / '); return i > 0 ? `${esc(s.slice(0, i))}<span class="type__x">${esc(s.slice(i))}</span>` : esc(s); };
  const cats = [...new Set(P.TYPES.map((t) => t.category))];
  box.innerHTML = cats.map((c) => {
    const ts = P.TYPES.filter((t) => t.category === c);
    return `<div class="types__g" data-n="${ts.length}"><p class="types__l" aria-hidden="true">${esc(TYPE_GROUPS[c] || '')}</p><div class="types__row">${ts.map((t) => `<button class="type" type="button" role="radio" aria-checked="${t.id === state.type}" aria-label="${esc(t.title)}" data-type="${t.id}">
      ${ico('t-' + t.id, 'type__ico')}<span class="type__t">${short(label(TYPE_SHORT[t.id] || t.title))}</span></button>`).join('')}</div></div>`;
  }).join('');
}
/* модели каталога (js/catalog-data.js, window.RICCA_CATALOG) с рецептом для 3D (поле cfg: «t.corner~f.chaise~…») — полоса фото под типами:
   щелчок собирает похожую модель. Новая модель в каталоге с полем cfg появляется здесь сама. */
const catalogModels = () => (Array.isArray(window.RICCA_CATALOG) ? window.RICCA_CATALOG : []).filter((m) => m && m.cfg && !m.no3d && m.photos && m.photos.length && !/^(chairs|tables)$/.test(m.category));   // no3d — 3D модели снято с сайта
const modelName = (m) => { const nm = (window.RICCA_MODEL_NAMES || {})[m.id]; return nm ? `${m.type || ''} ${nm}`.trim() : `${m.type || ''} № ${m.id.split('-').pop()}`; };
/* плашка в окне 3D после выбора модели: «Novel · точная модель» */
const modelTag = (m) => `${(window.RICCA_MODEL_NAMES || {})[m.id] || modelName(m)} · ${m.glb ? (/\.json$/.test(m.glb) ? 'собрано вручную по фото' : 'точная модель') : 'собрано по фото'}`;
/* тип по рецепту модели («t.corner~…» → corner) — как в applyModel */
const recipeType = (m) => { try { return decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }).type || ''; } catch (e) { return ''; } };
let activeModel = null, modelsType = '';
function renderModels() {
  const box = $('#models'); if (!box) return;
  /* тот же тип — только отметить выбранную (полоса не перестраивается, прокрутка и фото на месте) */
  if (state.type === modelsType && box.firstChild) { $$('[data-model]', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.model === activeModel))); return; }
  modelsType = state.type;
  /* в полосе — только модели с точной 3D-моделью (models3d) и только выбранного типа: у «Углового» — угловые, у «Прямого» — прямые.
     Собранные «по мотивам» на фото не похожи и клиента путают; модели другого типа при его выборе исчезали бы без объяснения */
  /* 12 ноября (владелец: «на каждую модель свой 3D»): в полосе ВСЕ модели каталога этого типа. У каждой свой рецепт (cfg), подобранный под фото;
     модели с точной сеткой (glb) идут первыми */
  const list = catalogModels().filter((m) => recipeType(m) === state.type).sort((a, b) => (b.glb ? 1 : 0) - (a.glb ? 1 : 0));
  box.hidden = false;
  if (!list.length) { box.innerHTML = '<p class="models__l models__l--none">В каталоге таких моделей пока нет — соберите свою из деталей.</p>'; return; }
  box.innerHTML = `<p class="models__l" id="models-l">Модели из каталога</p><div class="models__row" role="group" aria-labelledby="models-l">${list.map((m) => {
    const ph = m.photos.find((x) => x.studio) || m.photos[0];
    return `<button class="model${m.glb ? ' model--exact' : ''}" type="button" data-model="${esc(m.id)}" aria-pressed="${m.id === activeModel}" title="${esc(m.subtitle || '')}">
      <span class="model__img"><img src="${esc(ph.src600 || ph.src)}" alt="" loading="lazy" decoding="async" width="600" height="450"></span><span class="model__t">${esc(modelName(m))}</span></button>`;
  }).join('')}</div>`;
}
/* ═════════ точная 3D-модель из каталога (models3d/<id>.glb — сделана из фото) ═════════
   Показывается вместо собранной из деталей, пока форму и размер не меняют (ткань и ножки меняются: детали fabric / legs). */
let exact = null, exactLoading = null;
const exactCache = new Map();
/* «ручная» модель по фото: models3d/free/<id>.json — свободный список мягких форм (furniture3d.js → partsFromSpec).
   Строится тем же движком, что и изделие из деталей: ткань, швы и ножки настоящие; форма — своя у каждой модели */
async function loadFreeGroup(m) {
  const THREE = await import('three');
  let spec = exactCache.get(m.glb);
  if (!spec) { const r = await fetch(m.glb, { cache: 'no-cache' }); if (!r.ok) throw new Error(`free ${r.status}`); spec = await r.json(); exactCache.set(m.glb, spec); }
  const rc = decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }), rp = runValidate(rc.type, rc.params).params, q = quality();
  const mats0 = M.materialSet({ type: rc.type, params: rp, fabric: state.fabric, quality: q });
  /* вторая ткань модели (боковины, валики, кант в другом цвете): fab2 в файле, детали с m: "fabric2"; клиент меняет только основную */
  if (spec.fab2) { const f2 = findFabricShort(spec.fab2, lib); if (f2) mats0.fabric2 = M.fabricMaterial({ hex: f2.hex, kind: f2.kind, src450: f2.src450, src900: f2.src900, collectionId: f2.collectionId, finish: f2.finish, quality: q }); }
  const g = F.build(rc.type, rp, mats0, { quality: q, parts: F.partsFromSpec(spec) });
  /* 13 ноября (Morva на iPhone: «смотри что творится»): обивка ручной модели не принимает тени от карты теней — боковина клала
     на подушку и сиденье резкий косой треугольник, которого на фото нет. Мягкое затемнение углов и стыков даёт встроенное
     затенение (occ), тень на полу остаётся — как у точных моделей с 12 ноября */
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  /* габарит — по изделию без декора (подушки-декор и плед в размер не входят) */
  const box = new THREE.Box3(), bb = new THREE.Box3();
  g.updateMatrixWorld(true);
  /* деталь, повёрнутая в плане (rot по y, например дуга спинки Runvo), — габарит по вершинам: рамка повёрнутой детали шире самой детали
     (Runvo показывал 112 × 107 вместо 97 × 85). Остальные — как раньше, по рамке */
  g.traverse((o) => { if (o.isMesh && !o.userData.decor && o.userData.matKey !== 'decor' && o.userData.matKey !== 'throw') { o.geometry.computeBoundingBox(); if (Math.abs(o.rotation.y) > 0.01) bb.setFromObject(o, true); else bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(bb); } });
  if (box.isEmpty()) box.setFromObject(g);
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const d = P.dims(rc.type, rp) || { w: size.x, d: size.z, h: size.y };
  const wrap = new THREE.Group(); wrap.name = `exact:${m.id}`;
  /* модель построена в метрах и показывается как есть; размеры клиента растягивают её относительно размеров рецепта (rw, rd, rh) */
  wrap.userData.base = { w: size.x, d: size.z, h: size.y, rw: d.w, rd: d.d, rh: d.h };
  window.RICCA_FREE_DIMS = { id: m.id, w: size.x, d: size.z, h: size.y, rw: d.w, rd: d.d, rh: d.h };   // для проверки: габарит модели и рецепта
  wrap.userData.view = spec.view || null; wrap.userData.light = spec.light || null; wrap.userData.free = true;
  wrap.userData.freeDims = freeDims(spec.measure, { w: size.x, d: size.z, h: size.y });   // размеры частей — в рамке самой модели (чертёж строится по её габаритам)
  g.position.set(-c.x, -box.min.y, -c.z); wrap.add(g);
  return wrap;
}
/* размеры частей ручной модели для чертежа (measure в файле модели, метры): высота сиденья, подлокотника, ножек, ширина подлокотника,
   глубина сиденья; у кровати — высота царги и верх матраса. Линии стоят там же, где у изделия из деталей (params.js → dims) */
function freeDims(ms, d) {
  if (!ms || !d) return null;
  /* оси — как у деталей после parts(): x и z от середины изделия, y от пола; фронт — z = +глубина / 2 */
  const X0 = -d.w / 2, X1 = d.w / 2, Z0 = -d.d / 2, Z1 = d.d / 2, out = [], ok = (v, max) => Number.isFinite(v) && v > 0.01 && v < max - 0.005;
  const K = { x: 0, y: 1, z: 2 };
  const D = (id, label, view, axis, a, b, tier, place) => out.push({ id, label, value: Math.abs(b[K[axis]] - a[K[axis]]), view, axis, a, b, tier, place });
  const lg = ok(ms.legH, d.h) ? ms.legH : 0;
  if (ok(ms.seatH, d.h)) D('seatH', 'Высота сиденья', 'front', 'y', [X0, 0, Z1], [X0, ms.seatH, Z1], 1, 'left');
  if (ok(ms.armH, d.h)) D('armH', 'Высота подлокотника', 'front', 'y', [X0, 0, Z1], [X0, ms.armH, Z1], 0, 'left');
  if (ok(ms.railH, d.h)) D('railH', 'Высота царги', 'front', 'y', [X0, 0, Z1], [X0, ms.railH, Z1], 1, 'left');
  if (ok(ms.mTop, d.h)) D('mTop', 'Верх матраса', 'front', 'y', [X0, 0, Z1], [X0, ms.mTop, Z1], 0, 'left');
  if (lg) D('legH', ms.legLabel || 'Ножки', 'front', 'y', [X0, 0, Z1], [X0, lg, Z1], 2, 'left');
  if (ok(ms.armW, d.w / 2)) {
    if (ms.armSide !== 'right') D('armW-l', 'Подлокотник', 'front', 'x', [X0, lg, Z1], [X0 + ms.armW, lg, Z1], 2, 'bottom');
    if (ms.armSide !== 'left') D('armW-r', 'Подлокотник', 'front', 'x', [X1 - ms.armW, lg, Z1], [X1, lg, Z1], 2, 'bottom');
  }
  if (ok(ms.seatD, d.d)) {
    const y = ok(ms.seatH, d.h) ? ms.seatH : lg;
    D('backT', 'Спинка', 'side', 'z', [X0, y, Z0], [X0, y, Z1 - ms.seatD], 1, 'bottom');
    D('seatD', 'Глубина сиденья', 'side', 'z', [X0, y, Z1 - ms.seatD], [X0, y, Z1], 1, 'bottom');
  }
  return out.length ? out : null;
}
async function loadExactGroup(m) {
  if (/\.json(\?|$)/.test(m.glb)) return loadFreeGroup(m);
  const [THREE, { GLTFLoader }] = await Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js')]);
  let src = exactCache.get(m.glb);
  if (!src) { src = (await new GLTFLoader().loadAsync(m.glb)).scene; exactCache.set(m.glb, src); }
  const g = src.clone(true);
  const box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  /* базовые размеры — из рецепта модели (не из текущих параметров): текущие могут быть уже изменены клиентом */
  let d = null;
  try { const rc = decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }); d = P.dims(rc.type, runValidate(rc.type, rc.params).params); } catch (e) { d = recipeDims(); }
  d = d || { w: 2.2, d: 1, h: 0.8 };
  /* масштаб: наибольший горизонтальный размер модели = наибольший из рецепта (ширина или глубина, в метрах) —
     так и широкий диван, и глубокое узкое кресло получают реальные пропорции */
  const k = Math.max(d.w || 0, d.d || 0, 0.5) / Math.max(size.x, size.z, 0.01);
  const wrap = new THREE.Group(); wrap.name = `exact:${m.id}`;
  wrap.userData.base = { w: size.x * k, d: size.z * k, h: size.y * k, rw: d.w, rd: d.d, rh: d.h };   // размеры модели и рецепта в метрах
  wrap.userData.view = m.view || null; wrap.userData.light = m.light || null;   // ракурс и свет как на главном фото (поле view / light в каталоге)
  g.scale.setScalar(k); g.position.set(-c.x * k, -box.min.y * k, -c.z * k); wrap.add(g);
  g.traverse((o) => {
    if (!o.isMesh) return;
    const legs = /legs/.test(o.name) || (o.parent && /legs/.test(o.parent.name));
    /* кровати: матрас, одеяло и подушки — отдельная сетка «bedding» (tools/media-v3/model3d-bedding.py): белые, не цвета ткани */
    const bedding = /bedding/.test(o.name) || (o.parent && /bedding/.test(o.parent.name));
    o.userData.matKey = legs ? 'legs' : bedding ? 'bedding' : 'fabric'; o.castShadow = true; o.receiveShadow = false;   // 12 ноября: обивка точной модели не принимает тени (на телефонах — серые пятна от подушек); тень на полу остаётся
    o.geometry = o.geometry.clone(); prepExactGeo(THREE, o.geometry, k);
  });
  return wrap;
}
/* UV для ткани — проекция по осям в метрах (как у деталей конструктора: фактура одного масштаба), атрибуты швов — пустые */
function prepExactGeo(THREE, geo, k) {
  if (!geo.attributes.normal) geo.computeVertexNormals();   // в файле только вершины и грани — нормали считаем здесь (сетка склеена → гладкие)
  const pos = geo.attributes.position, nrm = geo.attributes.normal, n = pos.count, uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i) * k, y = pos.getY(i) * k, z = pos.getZ(i) * k;
    const nx = nrm ? Math.abs(nrm.getX(i)) : 0, ny = nrm ? Math.abs(nrm.getY(i)) : 1, nz = nrm ? Math.abs(nrm.getZ(i)) : 0;
    if (ny >= nx && ny >= nz) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else if (nx >= nz) { uv[i * 2] = z; uv[i * 2 + 1] = y; } else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (!geo.attributes.seam) geo.setAttribute('seam', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  if (!geo.attributes.occ) geo.setAttribute('occ', new THREE.BufferAttribute(new Float32Array(n), 1));
}
function exactHasLegs() {
  const g = exact && exact.id === activeModel ? exact.group : null; let has = false;
  if (g) g.traverse((o) => { if (o.isMesh && o.userData.matKey === 'legs') has = true; });
  return has;
}
function dropExact() { activeModel = null; exact = null; exactLoading = null; if (stage && stage.setDir3) stage.setDir3(null); if (stage && stage.setLight) stage.setLight(null); renderModels(); }
const EXACT_ROWS = new Set(['legFinish']);   // что можно менять у точной модели в «Форме» (вид ножек у модели из фото не меняется — только цвет)
const isExact = () => !!(activeModel && catalogModels().some((m) => m.id === activeModel && m.glb));
const isFreeModel = () => !!(activeModel && catalogModels().some((m) => m.id === activeModel && /\.json$/.test(m.glb || '')));
const exactName = () => { const m = activeModel && catalogModels().find((x) => x.id === activeModel && x.glb); return m ? modelName(m) : ''; };
/* «Собрать из деталей»: клиент хочет другую форму — переходим на модель из деталей с теми же параметрами */
function exactOff() { dropExact(); renderForm(); renderHeads(); setState({}, { structural: true }); toast('Собрано из деталей — меняйте форму'); }
function useExact(m) {
  if (!m.glb) { exact = null; exactLoading = null; return; }   // прежняя модель ещё грузилась — чертёж её больше не ждёт
  const my = exactLoading = loadExactGroup(m).then((g) => {
    if (exactLoading !== my || activeModel !== m.id) return;
    exact = { id: m.id, group: g }; rebuild(); renderForm(); renderHeads(); renderSummary(); renderViewportSize(); if (photoApi && state.mode === 'photo') photoApi.refresh();   // renderForm: «Отделка ножек» — только когда ножки у модели есть
    /* ручная модель открывается в ракурсе своего фото (view в файле модели) */
    const v = g.userData.view;
    if (stage && stage.setDir3) stage.setDir3(v ? v.az : null, v ? v.el : null, v ? v.fov : 0, v ? v.zoom : 1);
    if (stage && stage.setLight) stage.setLight(g.userData.light || null);   // свет как на фото модели (light в файле)
    if (stage && stage.setFabricTone && state.fabric) stage.setFabricTone(state.fabric.hex);
    if (stage && stage.frame) requestAnimationFrame(() => stage.frame({ animate: !reduced, reset: !!v }));
  }).catch((e) => { console.warn('exact', e); if (exactLoading === my) { exactLoading = null; rebuild(); toast('Точная модель не загрузилась — показываем похожую', 3500); } });
}
/* ссылка «Собрать похожий в 3D» с сайта: если параметры совпадают с рецептом модели — показать её точную модель */
function matchModel() {
  const mine = encodeCfg({ type: state.type, params: state.params }, { defaults: P.DEFAULTS[state.type], withNote: false, withQty: false });
  for (const m of catalogModels()) {
    if (!m.glb) continue;
    const d = decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }); if (d.type !== state.type) continue;
    const r = runValidate(d.type, d.params);
    if (encodeCfg({ type: d.type, params: r.params }, { defaults: P.DEFAULTS[d.type], withNote: false, withQty: false }) === mine) { activeModel = m.id; useExact(m); renderModels(); return; }
  }
}
/* ═════════ «назад» в шапке: откуда пришли ═════════
   Из окна изделия («Собрать похожий в 3D») — «‹ Кровать Bukel»: возврат к тому же изделию (history.back() — окно и место в списке
   восстанавливаются), а не к плиткам каталога. Изделие узнаём по &from=work-<id> в адресе; если сайт его не передал — по рецепту
   (#cfg=…), когда он в каталоге один такой. С сайта, но изделие неизвестно, — «‹ Назад»; пришли извне — «‹ Каталог», как раньше */
let cameFrom = '';
const cameInside = (() => { try { const r = document.referrer && new URL(document.referrer); return !!r && r.origin === location.origin && !/configurator/.test(r.pathname); } catch (e) { return false; } })();
function recipeOwner() {
  const mine = encodeCfg({ type: state.type, params: state.params }, { defaults: P.DEFAULTS[state.type], withNote: false, withQty: false });
  const same = catalogModels().filter((m) => {
    try { const d = decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }); return d.type === state.type && encodeCfg({ type: d.type, params: runValidate(d.type, d.params).params }, { defaults: P.DEFAULTS[d.type], withNote: false, withQty: false }) === mine; } catch (e) { return false; }
  });
  return same.length === 1 ? same[0] : null;
}
function initBack(src) {
  const a = $('#hdr-back'), t = $('#hdr-back-t'); if (!a || !t) return;
  let from = parseHash(location.hash).from || '';
  if (!from) { try { from = new URLSearchParams(location.search).get('from') || ''; } catch (e) { from = ''; } }
  if (!/^work-[\w-]{1,60}$/.test(from)) from = '';
  let m = from ? (window.RICCA_CATALOG || []).find((x) => x && `work-m-${x.id}` === from) : null;
  if (!from && src === 'hash' && cameInside) { m = recipeOwner(); if (m) from = `work-m-${m.id}`; }
  cameFrom = from;
  if (m) {
    const nm = modelName(m), i = nm.indexOf(' ');
    t.innerHTML = i > 0 ? `<span class="hdr__back-k">${esc(nm.slice(0, i + 1))}</span>${esc(nm.slice(i + 1))}` : esc(nm);
    a.setAttribute('aria-label', `Назад: ${nm}`);
  } else if (from || cameInside) t.textContent = 'Назад';
  if (from) a.setAttribute('href', `index.html#${from}`);
  a.addEventListener('click', (e) => { if (cameInside && history.length > 1) { e.preventDefault(); history.back(); } });
  initExit(a);
}
/* «‹» в окне 3D на телефоне: та же ссылка, что «‹ Каталог» в шапке; виден, пока шапка за краем экрана */
function initExit(a) {
  const x = $('#t-exit'), vp = $('#vp'), hdr = $('#hdr');
  if (!x || !vp || !hdr || typeof IntersectionObserver === 'undefined') return;
  x.href = a.href; x.setAttribute('aria-label', a.getAttribute('aria-label') || `Назад: ${a.textContent.trim()}`);
  x.addEventListener('click', (e) => { e.preventDefault(); a.click(); });
  x.hidden = false; x.tabIndex = -1;
  new IntersectionObserver(([en]) => { const away = !en.isIntersecting; vp.classList.toggle('is-away', away); x.tabIndex = away ? 0 : -1; x.setAttribute('aria-hidden', String(!away)); }).observe(hdr);
}
function applyModel(mid) {
  const m = catalogModels().find((x) => x.id === mid); if (!m) return;
  const d = decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS });
  if (!d.type || !P.DEFAULTS[d.type]) return;
  memo[state.type] = state.params;
  state.inputErr = {};
  applyParams(d.type, d.params);
  /* ткань модели — ближайшая по цвету к фото (поле fab в js/catalog-data.js): 3D сразу «как на фото», дальше клиент меняет сам */
  if (m.fab) { const mf = findFabricShort(m.fab, lib); if (mf) { state.fabric = mf; state.fabricLost = false; } }
  activeModel = mid; exact = null; useExact(m);
  syncTypes(); setState({}, { structural: true }); renderForm(); renderHeads();
  if (stage && stage.frame) requestAnimationFrame(() => stage.frame({ animate: !reduced }));
  toast(modelTag(m));   // 2 с; касание модели убирает раньше
  const b = $(`[data-model="${CSS.escape(mid)}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
}
function syncTypes() {
  $$('#types .type').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.type === state.type)));
  const cat = (P.TYPES.find((t) => t.id === state.type) || {}).category || '';
  $('#to-catalog').href = `index.html#catalog${cat ? '/' + cat : ''}`;
  renderModels();
  const phi = $('#vp-ph-ico use'); if (phi) phi.setAttribute('href', `${ICONS}#t-${state.type}`);
}
/* точная модель бывает только своего типа — творительный падеж для плашки: «она бывает только прямой / кроватью» */
const TYPE_ONLY = { sofa: 'прямой', corner: 'угловой', ushape: 'П-образной', modular: 'модульной', bed: 'кроватью', armchair: 'креслом', pouf: 'пуфом' };
function setType(type) {
  if (type === state.type) return;
  const was = isExact() ? catalogModels().find((m) => m.id === activeModel) : null;   // точная модель с фото сейчас исчезнет — скажем почему
  dropExact();
  memo[state.type] = state.params;
  state.inputErr = {};
  applyParams(type, memo[type] || {});
  if (!qtyTouched) state.qty = (P.DEFAULTS[type] && P.DEFAULTS[type].qty) || 1;
  syncTypes();
  setState({}, { structural: true });
  if (stage && stage.frame) requestAnimationFrame(() => stage.frame({ animate: !reduced }));
  /* «Диван Rulva — точная модель с фото, она бывает только прямой. Диван угловой соберём из деталей.» — раньше Rulva пропадала молча */
  if (was) toast(`${modelName(was)} — точная модель с фото, она бывает только ${TYPE_ONLY[recipeType(was)] || 'такой'}. ${cap((P.TYPES.find((t) => t.id === type) || {}).title || '')} соберём из деталей.`, 3500);
}

/* ═════════ шаг 2 — форма ═════════ */
/* набор вариантов в «Форме» зависит от размера (например, сколько секций помещается) — перерисовать, когда он меняется */
let lastFormKey = '';
function formKey() {
  const p = state.params, t = state.type;
  return t + '|' + (FORM[t] || []).filter((r) => !r.when || r.when(p)).map((r) => r.key + ':' + (r.values ? r.values(p).join(',') : '')).join(';');
}
function renderForm() {
  lastFormKey = formKey();
  const p = state.params, t = state.type;
  const ex = isExact();
  /* точная модель: показываем только то, что на ней реально меняется (отделка ножек — если ножки видны);
     прежде серые неактивные кнопки формы выглядели как «не работают» (жалоба 15 окт.) — форму меняет кнопка «Собрать из деталей» */
  const exLegs = ex && exactHasLegs();
  const vis = (FORM[t] || []).filter((r) => (!r.when || r.when(p)) && (!ex || (r.key === 'legFinish' && exLegs)));
  const cells = vis.map((r) => {
    const off = ex && !EXACT_ROWS.has(r.key) ? ' disabled' : '';
    if (r.count) {
      const v = r.get ? r.get(p, t) : p[r.key];
      return `<div class="opt" data-row="${r.key}"><p class="opt__l" id="ol-${r.key}">${esc(r.label)}</p>
        <div class="num num--sm" role="group" aria-labelledby="ol-${r.key}">
          <button class="num__b" type="button" data-count="${r.key}" data-d="-1" aria-label="Меньше" ${v <= r.count[0] || off ? 'disabled' : ''}>${ico('i-minus')}</button>
          <output class="num__o" aria-live="polite">${v}</output>
          <button class="num__b" type="button" data-count="${r.key}" data-d="1" aria-label="Больше" ${v >= r.count[1] || off ? 'disabled' : ''}>${ico('i-plus')}</button>
        </div></div>`;
    }
    const cur = r.get ? r.get(p, t) : p[r.key];
    const vals = r.values(p);
    return `<div class="opt" data-row="${r.key}"><p class="opt__l" id="ol-${r.key}">${esc(r.label)}</p>
      <div class="chips" role="radiogroup" aria-labelledby="ol-${r.key}">${vals.map((v) => `<button class="chip" type="button" role="radio" aria-checked="${String(v) === String(cur)}" data-opt="${r.key}" data-v="${esc(String(v))}"${off}>${esc(chipLabel(t, r.key, v))}</button>`).join('')}</div></div>`;
  });
  /* редкие настройки (row.more) — в свёрнутой группе «Ещё настройки», как «Ещё размеры» в шаге «Размер» */
  const moreHtml = cells.filter((_, i) => vis[i].more).join('');
  const html = cells.filter((_, i) => !vis[i].more).join('') + (moreHtml ? `<details class="flds__more opts__more"${formMoreOpen ? ' open' : ''}><summary class="flds__sum">Ещё настройки<svg class="ico" aria-hidden="true"><use href="#i-chev-d"/></svg></summary>${moreHtml}</details>` : '');
  const note = ex ? `<div class="xn"><p class="xn__t">${html.includes('data-row="legFinish"') ? 'Меняются размер, ткань и цвет ножек.' : 'Меняются размер и ткань.'}</p>
    <button class="caps-link xn__b" type="button" data-exact-off>Изменить форму<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></button></div>` : '';
  $('#opts').innerHTML = note + html;
  const om = $('#opts .opts__more'); if (om) om.addEventListener('toggle', () => { formMoreOpen = om.open; });
}
function setOption(key, raw) {
  const t = state.type;
  const row0 = (FORM[t] || []).find((r) => r.key === key);
  const vals = row0 && row0.values ? row0.values(state.params) : [];
  const v = vals.find((x) => String(x) === raw);
  if (v === undefined) return;
  if (row0.more) formMoreOpen = true;
  const p = { ...state.params };
  if (key !== 'backLook') p[key] = v;
  sideEffects(t, key, v, p);
  state.inputErr = {};
  if (isExact() && !EXACT_ROWS.has(key)) return;   // у точной модели форму не меняем (кнопка «Собрать из деталей»)
  applyParams(t, p);
  const focusSel = `[data-opt="${key}"][data-v="${CSS.escape(raw)}"]`;
  setState({}, { structural: true });
  const el = $(focusSel); if (el) el.focus({ preventScroll: true });
}
function setCount(key, d) {
  const row0 = (FORM[state.type] || []).find((r) => r.key === key); if (!row0) return;
  const v = Math.max(row0.count[0], Math.min(row0.count[1], (state.params[key] || row0.count[0]) + d));
  if (v === state.params[key]) return;
  if (row0.more) formMoreOpen = true;
  applyParams(state.type, { ...state.params, [key]: v });
  setState({}, { structural: true });
  const el = $(`[data-count="${key}"][data-d="${d}"]`); if (el && !el.disabled) el.focus({ preventScroll: true });
}

/* ═════════ шаг 3 — размер ═════════ */
const fmtIn = (m) => fmtCm(m);
function presetActive(pr) {
  return Object.entries(pr.params).every(([k, v]) => (typeof v === 'number' ? toCm(v) === toCm(state.params[k] || 0) : String(state.params[k]) === String(v)));
}
function renderSize() {
  const t = state.type, p = state.params;
  const prs = (P.PRESETS[t] || []);
  $('#presets').innerHTML = prs.length ? `<p class="opt__l">Готовые размеры</p><div class="chips">${prs.map((pr, i) => `<button class="chip" type="button" aria-pressed="${presetActive(pr)}" data-preset="${i}">${esc(pr.label)}${/^\d/.test(pr.label) && !/[×x]/.test(pr.label) && t !== 'modular' ? ' см' : ''}</button>`).join('')}</div>` : '';
  const fields = (SIZE[t] || []).filter((f) => !f.when || f.when(p));
  const fldHtml = (f) => {
    const r = rangeOf(t, f.key, p);
    const min = Math.round(r.min * 100), max = Math.round(r.max * 100);
    const kc = KEY_CHIPS[t] && KEY_CHIPS[t][f.key];
    return `<div class="fld" data-key="${f.key}">
      ${kc ? `<div class="chips chips--key" role="group" aria-label="${esc(lbl(f, p))}: готовые">${kc.map((c) => `<button class="chip chip--s" type="button" data-keychip="${f.key}" data-v="${c}" aria-pressed="false">${c}</button>`).join('')}</div>` : ''}
      <div class="fld__top">
        <label class="fld__l" for="f-${f.key}">${esc(lbl(f, p))}</label>
        <div class="fld__num">
          <button class="fld__b" type="button" data-inc="-1" aria-label="${esc(lbl(f, p))}: меньше на 1 см">${ico('i-minus')}</button>
          <span class="fld__box"><input class="fld__i" id="f-${f.key}" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-describedby="fn-${f.key}"><span class="fld__u" aria-hidden="true">см</span></span>
          <button class="fld__b" type="button" data-inc="1" aria-label="${esc(lbl(f, p))}: больше на 1 см">${ico('i-plus')}</button>
        </div>
      </div>
      <input class="fld__r" type="range" min="${min}" max="${max}" step="1" aria-label="${esc(lbl(f, p))}, см" tabindex="-1">
      <div class="fld__scale" aria-hidden="true"><span>${min}</span><span>${max}</span></div>
      <p class="fld__n" id="fn-${f.key}" aria-live="polite"></p>
    </div>`;
  };
  const main = fields.filter((f) => !SIZE_MORE.has(f.key)), more = fields.filter((f) => SIZE_MORE.has(f.key));
  const open = sizeMoreOpen || more.some((f) => state.inputErr[f.key]);
  let html = main.map(fldHtml).join('');
  if (more.length) html += `<details class="flds__more"${open ? ' open' : ''}><summary class="flds__sum">Ещё размеры<svg class="ico" aria-hidden="true"><use href="#i-chev-d"/></svg></summary>${more.map(fldHtml).join('')}</details>`;
  $('#flds').innerHTML = html;
  syncSize(true);
}
function syncSize(all = false) {
  const t = state.type, p = state.params;
  $$('#flds .fld').forEach((el) => {
    const key = el.dataset.key; const v = p[key] === undefined && key === 'hbDepth' ? p.hbT : p[key];   // толщина изголовья: не задана — по стилю
    const inp = $('.fld__i', el), rng = $('.fld__r', el);
    const r = rangeOf(t, key, p);
    if (all || document.activeElement !== inp) { if (!state.inputErr[key]) inp.value = typeof v === 'number' ? fmtIn(v) : ''; }
    rng.min = Math.round(r.min * 100); rng.max = Math.round(r.max * 100);
    $('.fld__scale', el).innerHTML = `<span>${rng.min}</span><span>${rng.max}</span>`;
    if (!rng.matches(':active')) rng.value = String(Math.round((v || 0) * 100));
    const n = $('.fld__n', el);
    const err = state.inputErr[key];
    const note = err || state.fieldNotes[key] || '';
    if (err) {
      n.innerHTML = `${esc(err)} <a class="fld__wa" href="${esc(sizeWaHref())}" target="_blank" rel="noopener">Написать в WhatsApp с этим размером</a>`;
    } else n.textContent = note;
    n.classList.toggle('is-err', !!err); el.classList.toggle('has-err', !!err);
    $$('[data-keychip]', el).forEach((b) => b.setAttribute('aria-pressed', String(Math.round(v * 100) === +b.dataset.v)));
  });
  $$('#presets [data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(presetActive((P.PRESETS[t] || [])[+b.dataset.preset]))));
  const more = $('#flds .flds__more'); if (more && !more.open && $('.fld.has-err', more)) more.open = true;
}
function parseCm(s) {
  const t = String(s).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '');
  if (!t) return NaN;
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : NaN;
}
function setSize(key, cmVal, { drag = false } = {}) {
  if (!Number.isFinite(cmVal)) { delete state.inputErr[key]; syncSize(true); return; }
  const cand = { ...state.params, [key]: cmVal / 100 };
  const r = runValidate(state.type, cand);
  if (r.errors.length) {
    state.inputErr = { ...state.inputErr, [key]: r.fieldNotes[key] || r.errors[0] };
    state.inputRaw = { ...state.inputRaw, [key]: cmVal };          // этот размер уйдёт в «Напишите — сошьём»
    renderSummary(); syncSize();
    return;
  }
  delete state.inputErr[key];
  state.inputRaw = { ...state.inputRaw, [key]: cmVal };
  state.params = r.params; state.notes = r.notes; state.fieldNotes = r.fieldNotes; state.errors = r.errors;
  setState({}, { drag });
}
/* ± с повтором при удержании */
let holdT = 0, holdI = 0;
function stepOnce(btn) {
  const fl = btn && btn.closest('.fld'); if (!fl) return;
  const key = fl.dataset.key;
  const cur = toCm(state.params[key] || 0);
  setSize(key, Math.round(cur + (+btn.dataset.inc || 0)), { drag: true });
}
function holdStop() { clearTimeout(holdT); clearInterval(holdI); if (holdT || holdI) { holdT = holdI = 0; scheduleRebuild(false); } }

/* ═════════ шаг 4 — ткань ═════════ */
let fabUI = { typeId: null, collectionId: null };
function renderFabricTabs() {
  const tabs = $('#fab-tabs');
  tabs.innerHTML = lib.types.map((t) => `<button class="fab__tab" type="button" role="tab" aria-selected="false" data-ftype="${esc(t.id)}">${esc(t.title)}</button>`).join('');
}
function renderFabric() {
  const f = state.fabric;
  if (!fabUI.typeId) { fabUI.typeId = f ? f.typeId : lib.types[0].id; fabUI.collectionId = f ? f.collectionId : null; }
  const t = lib.types.find((x) => x.id === fabUI.typeId) || lib.types[0];
  const col = t.collections.find((c) => c.id === fabUI.collectionId) || t.collections[0];
  fabUI.typeId = t.id; fabUI.collectionId = col.id;
  $$('#fab-tabs .fab__tab').forEach((b) => { const on = b.dataset.ftype === t.id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  $('#fab-cols').innerHTML = t.collections.map((c) => `<button class="fab__col" type="button" role="radio" aria-checked="${c.id === col.id}" data-fcol="${esc(c.id)}">
      <span class="fab__col-t">${esc(c.title)}</span><span class="fab__col-n">${c.colours.length} ${plural(c.colours.length, ['цвет', 'цвета', 'цветов'])}</span>
      ${c.kindTitle || c.facts ? `<span class="fab__col-f">${esc([cap(c.kindTitle), c.facts].filter(Boolean).join(' · '))}</span>` : ''}</button>`).join('');
  const ff = $('#fab-facts'); if (ff) ff.textContent = [cap(col.kindTitle), col.facts].filter(Boolean).join(' · ');
  $('#fab-sw').innerHTML = col.colours.map((c) => {
    const on = f && f.typeId === t.id && f.collectionId === col.id && f.slug === c.slug;
    const nm = c.finish ? `${c.name}, ${c.finish}` : c.name;
    return `<button class="sw" type="button" role="radio" aria-checked="${on}" data-fslug="${esc(c.slug)}" title="${esc(nm)}" aria-label="${esc(nm)}">
      <span class="sw__c" style="background-color:${c.hex};background-image:url('${esc(c.src240 || c.src450)}')"></span><span class="sw__n" aria-hidden="true">${esc(c.name)}${c.finish ? `<span class="sw__f">${esc(c.finish)}</span>` : ''}</span></button>`;
  }).join('');
  renderFabricPreview(); syncFades();
}
/* телефон: выбранный цвет — строкой над образцами («ALBA · № 12 … Крупно +»); строка или долгое касание образца открывают настоящий
   образец крупно — окно #dlg-fab, фото 4 : 3 во всю ширину (на 390 px — 350 × 263) */
function renderFabCur() {
  const b = $('#fab-cur'), f = shownFabric(); if (!b) return;
  b.hidden = !f; if (!f) return;
  const nm = `${f.collectionTitle} · ${f.colour}`;
  $('#fab-cur-t').textContent = nm; b.setAttribute('aria-label', `${nm}: показать ткань крупно`);
}
let fabHoldAt = 0;   // когда окно открыли долгим касанием: палец ещё лежит, его «нажатие» по фону окно не закрывает
function openFabZoom() {
  const f = shownFabric(); if (!f) return;
  const img = $('#fz-img'), t = lib.types.find((x) => x.id === f.typeId), c = t && t.collections.find((x) => x.id === f.collectionId);
  if (img.dataset.src !== f.src900) { img.removeAttribute('srcset'); img.removeAttribute('src'); img.style.backgroundColor = f.hex; img.dataset.src = f.src900; img.sizes = '(min-width: 900px) 520px, 100vw'; img.srcset = `${f.src450} 450w, ${f.src900} 900w`; img.src = f.src450; }
  img.alt = `${f.typeTitle} ${f.collectionTitle}, цвет «${f.colour}»${f.finish ? `, ${f.finish}` : ''}`;
  $('#fz-title').textContent = `${f.collectionTitle} · ${f.colour}`;
  $('#fz-f').textContent = [f.kindTitle && !/:/.test(f.kindTitle) ? cap(f.kindTitle) : f.typeTitle, c && c.facts, f.finish].filter(Boolean).join(' · ');
  openDialog($('#dlg-fab'));
}
/* телефон: вкладки типов и чипы коллекций листаются вбок — затухание справа только пока справа есть что листать (css: .is-more) */
function syncFades() { for (const el of [$('#fab-tabs'), $('#fab-cols')]) if (el) el.classList.toggle('is-more', el.scrollWidth - el.clientWidth - el.scrollLeft > 4); }
/* один раз: ряд коллекций сдвигается на 24 px и возвращается — видно, что он листается (css: cols-peek — 0,7 с, только transform) */
function peekCols() {
  const el = $('#fab-cols'); if (!el || !mqPhone.matches || reduced || state.step !== 4 || lsGet(LS.peek)) return;
  if (el.scrollWidth - el.clientWidth < 24 || el.scrollLeft > 0) return;
  lsSet(LS.peek, '1'); el.classList.add('is-peek'); setTimeout(() => el.classList.remove('is-peek'), 900);
}
function renderFabricPreview() {
  renderFabCur();
  const f = state.fabric; if (!f) return;
  const img = $('#fab-pv-img');
  if (img.dataset.src !== f.src900) { img.dataset.src = f.src900; img.src = f.src450; img.srcset = `${f.src450} 450w, ${f.src900} 900w`; img.sizes = '(min-width: 900px) 200px, 40vw'; }
  img.alt = `${f.typeTitle} ${f.collectionTitle}, цвет «${f.colour}»${f.finish ? `, ${f.finish}` : ''}`;
  $('#fab-pv-t').textContent = `${f.collectionTitle} · ${f.colour}`;
  $('#fab-pv-f').textContent = [f.kindTitle && !/:/.test(f.kindTitle) ? cap(f.kindTitle) : f.typeTitle, f.finish].filter(Boolean).join(' · ');
}
function renderFabricVisibility() { /* у всех изделий есть ткань (столы и стулья ателье не делает) */ }
function setFabric(slug) {
  const t = lib.types.find((x) => x.id === fabUI.typeId); const c = t && t.collections.find((x) => x.id === fabUI.collectionId);
  const col = c && c.colours.find((x) => x.slug === slug); if (!col) return;
  state.fabric = fabricOf(t, c, col); state.fabricLost = false;
  $$('#fab-sw .sw').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.fslug === slug)));
  renderFabricPreview();
  applyFabric();
  setState({}, { rebuild: false });
  renderFabChip();
}
const plural = (n, f) => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2]; };

/* «Нужен другой размер?»: текущий габарит + размеры, которые клиент ввёл (и те, что форма не приняла) */
function sizeWaHref() {
  const p = state.params, t = state.type;
  const wanted = Object.entries(state.inputRaw).map(([k, cm]) => { const f = (SIZE[t] || []).find((x) => x.key === k); return f && (state.inputErr[k] || Math.abs(cm - toCm(p[k] || 0)) > 0.05) ? { label: lbl(f, p), cm } : null; }).filter(Boolean);
  return waUrl(waSizeText(cfgState(), { link: variantLink(), id: id(), dims: curDims(), wanted }));
}

/* ═════════ шаг 5 — итог ═════════ */
function renderSummary() {
  const s = cfgState(); const d = curDims(); const rid = id();
  $('#sum-title').innerHTML = `${esc(titleOf(state.type, state.params))} <span class="sum__id">№&nbsp;${rid}</span>`;
  const lines = summaryLines(s, { dims: d }).filter((r) => r.label !== 'Количество' && r.label !== 'Пожелание');
  $('#sum-list').innerHTML = lines.map((r) => `<div class="sum__li"><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join('');
  $('#sum-notes').innerHTML = state.notes.map((n) => `<li>${esc(n)}</li>`).join('');
  const qty = $('#qty'); if (document.activeElement !== qty) qty.value = String(state.qty);
  const note = $('#note'); if (document.activeElement !== note && note.value !== state.note) note.value = state.note;
  $('#note-count').textContent = `${state.note.length} / 300`;
  const link = variantLink();
  const bad = hasErrors();
  const err = $('#sum-err'); err.hidden = !bad; err.textContent = bad ? firstError() : '';
  for (const a of [$('#wa-send'), $('#bar-wa')]) {
    if (a.id === 'bar-wa' && state.mode === 'room' && roomApi) { a.href = roomApi.waHref(); continue; }
    a.href = bad ? '#size' : waUrl(waText(s, { link, dims: d, id: rid }));
    a.classList.toggle('is-off', bad); a.setAttribute('aria-disabled', String(bad));
  }
  $$('[data-drawing]').forEach((b) => { b.disabled = bad; });   // «Чертёж»: окно 3D, плашка (шаг «Размер»), итог
  $('#wa-size').href = sizeWaHref();
  syncBar();
  const plain = $('[data-wa-plain]'); if (plain) plain.href = waUrl('Здравствуйте! Пишу из конструктора RICCA.');
}
function renderHeads() {
  const p = state.params, d = curDims();
  const set = (n, v) => { const el = $(`[data-step-val="${n}"]`); if (el) el.textContent = v; };
  set(1, (P.TYPES.find((t) => t.id === state.type) || {}).title || '');
  set(2, isExact() ? `Как на фото: ${exactName().replace(/^\S+\s/, '')}` : titleOf(state.type, p) === ((P.TYPES.find((t) => t.id === state.type) || {}).title) ? formHint() : titleOf(state.type, p));
  set(3, d ? `${fmtCm(d.w)} × ${fmtCm(d.d)} × ${fmtCm(d.h)} см` : '');
  set(4, state.fabricLost ? 'подберём вместе' : state.fabric ? `${state.fabric.collectionTitle} · ${state.fabric.colour}` : '');
  set(5, id());
}
function formHint() {
  const p = state.params, t = state.type;
  if (p.armStyle) return `${cap(optLabel(t, 'armStyle', p.armStyle))}${p.armStyle === 'none' ? '' : ' подлокотники'}`;
  if (t === 'bed') return cap(optLabel(t, 'hbStyle', p.hbStyle));
  return '';
}
let sizeAnnT = 0;
function renderViewportSize() {
  const d = curDims(); const txt = d ? `${fmtCm(d.w)} × ${fmtCm(d.d)} × ${fmtCm(d.h)} см` : '';
  $('#vp-size').textContent = txt;
  /* для экранного диктора — один раз, через 0,6 с после последнего изменения (не на каждом кадре ползунка) */
  clearTimeout(sizeAnnT); sizeAnnT = setTimeout(() => { const a = $('#sr-status'); if (a && a.dataset.last !== txt) { a.dataset.last = txt; a.textContent = txt ? `Размер ${txt}` : ''; } }, 600);
}

/* ═════════ шаги на телефоне: аккордеон ═════════ */
function syncSteps() {
  const phone = mqPhone.matches;
  $$('.step').forEach((li) => {
    const n = +li.dataset.step; const open = !phone || n === state.step;
    li.classList.toggle('is-open', open);
    const b = $('.step__head', li);
    /* на компьютере шаги всегда открыты — заголовок не притворяется кнопкой-аккордеоном */
    if (phone) { b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-controls', `sb-${n}`); b.removeAttribute('aria-disabled'); }
    else { b.removeAttribute('aria-expanded'); b.removeAttribute('aria-controls'); b.setAttribute('aria-disabled', 'true'); }
    b.tabIndex = phone ? 0 : -1;
    $('.step__body', li).hidden = !open;
  });
  syncBar(); syncFades();
  if (phone && state.step === 4) setTimeout(peekCols, 600);
}
/* нижняя плашка телефона: [Чертёж] [У себя дома] [Далее: форма 1/5] … на последнем шаге (или когда все пройдены) — [В WhatsApp] */
const STEP_NAMES = { 1: 'тип', 2: 'форма', 3: 'размер', 4: 'ткань', 5: 'итог' };
function nextStepFor() {
  if (state.visited.size >= 5 || state.step === 5) return 0;
  if (state.step >= 1 && state.step <= 4) return state.step + 1;
  for (let n = 1; n <= 5; n++) if (!state.visited.has(n)) return n;
  return 0;
}
function syncBar() {
  const nb = $('#bar-next'), wa = $('#bar-wa'); if (!nb || !wa) return;
  const model = state.mode === 'model';
  const n = model ? nextStepFor() : 0;
  nb.hidden = !n; wa.hidden = !!n;
  /* «Чертёж» — в плашке всегда: на каждом шаге модели, в комнате и на фото (раньше был только на «Размере», потом только в модели,
     и его искали; жалобы 1 и 12 нояб.). «У себя дома» — только в модели (css прячет её в комнате и на фото) */
  $('#bar-draw').hidden = false; $('#bar-ar').hidden = !model;
  if (n) { $('#bar-next-t').textContent = `Далее: ${STEP_NAMES[n]}`; $('#bar-next-n').textContent = `${Math.max(1, Math.min(5, n - 1 || 1))}/5`; nb.dataset.goto = String(n); }
  syncBarAwaySoon();
}
/* итог на телефоне: пока его кнопки («В WhatsApp на расчёт», «Чертёж», «У себя дома») видны между окном 3D и плашкой,
   плашку с теми же действиями убираем вниз (css: .bar--away). Видны — значит хотя бы на высоту кнопки, не за липким окном 3D */
let barAwayRaf = 0;
function syncBarAway() {
  const bar = $('#bar'), acts = $('.sum__acts'); if (!bar || !acts) return;
  let away = false;
  if (mqPhone.matches && state.mode === 'model' && acts.offsetParent) {
    const r = acts.getBoundingClientRect(), top = Math.max(r.top, $('#vp').getBoundingClientRect().bottom), bottom = Math.min(r.bottom, innerHeight - bar.offsetHeight);
    away = bottom - top >= 48;
  }
  bar.classList.toggle('bar--away', away);
}
const syncBarAwaySoon = () => { if (!barAwayRaf) barAwayRaf = requestAnimationFrame(() => { barAwayRaf = 0; syncBarAway(); }); };
function openStep(n, scroll = true) {
  state.step = n; if (n) state.visited.add(n); syncSteps();
  if (scroll && mqPhone.matches) {
    const li = $(`.step[data-step="${n}"]`);
    requestAnimationFrame(() => {
      /* шапка на телефоне не липкая: над шагом остаётся только липкое окно 3D (css: .vp { top: 0 }) */
      const top = li.getBoundingClientRect().top + window.scrollY - (state.mode === 'model' ? $('#vp').offsetHeight : 0);
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    });
  }
}

/* ═════════ 3D ═════════ */
let stage = null, piece = null, mats = null, rbT = 0, rbLast = 0;
const quality = () => (mqPhone.matches ? 'mid' : 'high');
/* модель подтянется, когда догрузится 3D */
function scheduleRebuild(drag) {
  if (!stage) return;
  clearTimeout(rbT);
  if (drag) {
    if (stage.hold) stage.hold();   // тени и тень под изделием — после того, как палец отпустил ползунок
    const now = performance.now();
    if (now - rbLast > 100) { rbLast = now; rebuild('mid'); }
    rbT = setTimeout(() => { rbT = 0; rebuild(quality()); }, 180);
  } else rbT = setTimeout(() => { rbT = 0; rebuild(quality()); }, 120);
}
/* перестройка ещё ждёт своей очереди (размер только что ввели) — сделать сейчас: чертёж снимает модель со сцены */
function flushRebuild() { if (rbT) { clearTimeout(rbT); rbT = 0; rebuild(quality()); } }
function rebuild(q = quality()) {
  if (!stage) return;
  try {
    const cfg = { type: state.type, params: state.params, fabric: state.fabric, quality: q };
    mats = M.materialSet(cfg);
    const ex = exact && exact.id === activeModel ? exact.group : null;
    const g = ex || F.build(state.type, state.params, mats, { quality: q });
    /* ручная модель ещё грузится (доли секунды): сборку из деталей не показываем — иначе на миг мелькает другая форма */
    if (!ex && exactLoading && isFreeModel()) g.visible = false;
    if (ex) {
      /* постель точной кровати — гладкий белый лён, как на студийных фото (раньше — стёганый материал матраса) */
      F.setMaterials(ex, { ...mats, bedding: M.decorMaterial('decor') });
      /* размеры клиента: модель растягивается по осям относительно размеров рецепта (форма — как на фото) */
      const b = ex.userData.base, cd = recipeDims();
      if (b && cd) ex.scale.set(cd.w / (b.rw || cd.w) || 1, cd.h / (b.rh || cd.h) || 1, cd.d / (b.rd || cd.d) || 1);
    }
    const old = piece; piece = g;
    if (state.mode === 'model') stage.setObject(g);
    if (old && old !== g && !(old.name || '').startsWith('exact:')) F.disposePiece(old);
    updateDims();
    if (state.mode === 'photo' && photoApi) photoApi.refresh();
  } catch (e) { console.error('3D', e); }
}
/* цвет ткани — без перестройки: заменить материал у всех тканевых деталей */
function applyFabric() {
  if (stage && stage.setFabricTone && state.fabric) stage.setFabricTone(state.fabric.hex);   // светлая ткань — экспозиция ниже (stage.js)
  if (!stage || !piece || !mats) return;
  try {
    const nf = M.fabricMaterial({ hex: state.fabric.hex, kind: state.fabric.kind, src450: state.fabric.src450, src900: state.fabric.src900, src900: state.fabric.src900, collectionId: state.fabric.collectionId, finish: state.fabric.finish, quality: quality() });
    if (typeof F.setMaterials === 'function') F.setMaterials(piece, { fabric: nf });           // furniture3d.js: ткань + швы по userData.matKey
    else {
      const old = mats.fabric;
      piece.traverse((o) => {
        if (!o.isMesh) return;
        const isFab = (m) => m === old || (o.userData && o.userData.mat === 'fabric' && m && !m.userData?.derived);
        if (Array.isArray(o.material)) o.material = o.material.map((m) => (isFab(m) ? nf : m));
        else if (isFab(o.material)) o.material = nf;
      });
    }
    mats = { ...mats, fabric: nf };
    if (state.mode === 'model') stage.requestRender(false);   // сменилась только ткань: тени те же
    if (state.mode === 'photo' && photoApi) photoApi.refresh();
  } catch (e) { console.error('fabric', e); rebuild(); }
}
function dimsForView(view) {
  let list = [];
  try { list = P.parts(state.type, state.params).dims || []; } catch (e) { return null; }
  if (view === '3d') {
    const seen = new Set(); return list.filter((d) => d.tier === 0 && !seen.has(d.axis) && seen.add(d.axis));
  }
  return list.filter((d) => d.view === view);
}
function updateDims() { if (stage && stage.setDims) stage.setDims(state.showDims && state.mode === 'model' ? dimsForView(stage.view || state.view) : null); }
/* окно 3D: вид и «Размеры» — атрибутами на #vp (css телефона: рамка холста под размерные ряды, какие кнопки видны), на полосе видов
   (компьютер) и на кнопке «Вид» (телефон: одна кнопка, по кругу 3D → Спереди → Сбоку → Сверху) */
const VIEWS = ['3d', 'front', 'side', 'top'];
const VIEW_NAMES = { '3d': '3D', front: 'Спереди', side: 'Сбоку', top: 'Сверху' };
function syncVp() {
  const vp = $('#vp'), v = VIEWS.includes(state.view) ? state.view : '3d';
  vp.dataset.view = v; vp.toggleAttribute('data-dims', state.showDims && state.mode === 'model');
  $$('.vp__views [data-view]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.view === v)));
  const b = $('#t-view'); if (!b) return;
  $('#t-view-t').textContent = VIEW_NAMES[v];
  b.setAttribute('aria-label', `Вид: ${VIEW_NAMES[v]}. Следующий: ${VIEW_NAMES[VIEWS[(VIEWS.indexOf(v) + 1) % VIEWS.length]]}`);
}
function setView(v) {
  state.view = v; syncVp();
  /* рамка холста на телефоне зависит от вида (css) — сцена берёт новый размер до расчёта кадра (ResizeObserver пришёл бы после него) */
  if (stage) { if (stage.resize) stage.resize(); stage.setView(v, { animate: !reduced }); updateDims(); }
}
function toggleDims() {
  state.showDims = !state.showDims; $('#t-dims').setAttribute('aria-pressed', String(state.showDims)); syncVp();
  if (!stage) return;
  if (stage.resize) stage.resize();
  updateDims();
  if (mqPhone.matches && state.mode === 'model' && stage.frame) stage.frame({ animate: false });   // окно и рамка холста изменились — кадр заново
}
let snowApi = null;   // снег в окне 3D (js/cfg/snow3d.js)
async function initStage() {
  const host = $('#stage');
  try {
    const eng = await loadEngine();
    stage = await Promise.resolve(eng.createStage(host, { quality: 'auto' }));
    if (stage.setFabricTone && state.fabric) stage.setFabricTone(state.fabric.hex);
  } catch (e) {
    stage = null;
    const msg = $('#vp-ph-msg'); msg.hidden = false;
    msg.textContent = 'Трёхмерный вид недоступен на этом устройстве. Параметры, ткань и отправка в WhatsApp работают.';
    $('#vp').classList.add('no-3d');
    return;
  }
  let shown = false;
  stage.on('render', () => { if (!shown) { shown = true; $('#vp-ph').classList.add('is-gone'); } });
  stage.on('interact', toastHide);   // повернули или приблизили модель — плашка уходит
  stage.on('view', (v) => { if (typeof v === 'string' && v !== state.view) { state.view = v; syncVp(); } updateDims(); });
  const real = $('#t-real');
  real.hidden = !(typeof stage.photoreal === 'function' && (stage.supportsPhotoreal === true || stage.photorealSupported === true));
  /* 1 декабря (владелец: «И в 3 д снег добавь… и кнопку типо убрать снег»): снег поверх 3D и кнопка «Снег» — только в новогодний
     сезон и без «меньше движения»; модуль маленький и грузится после сцены, первый кадр модели его не ждёт */
  import('./snow3d.js').then((m) => { snowApi = m.mountSnow({ stage, vp: $('#vp'), main: $('#main'), button: $('#t-snow') }); }).catch((e) => console.warn('snow', e));
  rebuild(quality());
  if (stage.frame && state.mode === 'model') stage.frame({ animate: false });
  renderFabChip();
}

/* ═════════ «На модели»: ткань в углу окна 3D; касание — крупный план подушки сиденья ═════════ */
function renderFabChip() {
  const chip = $('#vp-fab'); if (!chip) return;
  const f = state.fabric;
  if (!f || state.mode !== 'model') { chip.hidden = true; return; }
  chip.hidden = false;
  $('#vp-fab-c').style.backgroundImage = `url('${f.src240 || f.src450}')`; $('#vp-fab-c').style.backgroundColor = f.hex;
  $('#vp-fab-t').textContent = state.fabricLost ? 'Ткань подберём вместе' : `${f.collectionTitle} · ${f.colour}`;
  chip.setAttribute('aria-label', `${state.fabricLost ? 'Ткань подберём вместе' : `Ткань ${f.collectionTitle}, ${f.colour}`}: показать крупно на сиденье`);
}
function seatCloseUp() {
  if (!stage || !stage.closeUp) return;
  let it = null; try { it = P.parts(state.type, state.params).items.find((x) => x.role === 'seat'); } catch (e) { it = null; }
  const d = curDims();
  const target = it ? [it.x, it.y + it.sy / 2, it.z + it.sz * 0.15] : [0, d ? d.h * 0.55 : 0.4, 0];
  if (stage.view !== '3d') setView('3d');
  stage.closeUp(target, 0.95, { animate: !reduced });
}

/* ═════════ фото и файлы ═════════ */
/* подсказка в окне 3D: светлая плашка у верхнего края (телефон — под образцом ткани), уходит сама через ~2 с;
   касание плашки или модели убирает её сразу (initStage: stage.on('interact'), bind: click) */
function toast(msg, ms = 2000) {
  const t = $('#vp-toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(toastHide, ms);
}
function toastHide() { clearTimeout(toast.t); $('#vp-toast').hidden = true; }
/* выбранный цвет ткани — в поле зрения (после прихода из «Ткани крупно») */
function revealFabric() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const sw = $('#fab-sw .sw[aria-checked="true"]') || $('#fab-sw');
    if (sw) sw.scrollIntoView({ block: 'center', behavior: 'auto' });
    const col = $('#fab-cols .fab__col[aria-checked="true"]'); if (col && mqPhone.matches) col.scrollIntoView({ inline: 'center', block: 'nearest' });
  }));
}
/* радиогруппы (тип, опции, цвета, стены, пол): стрелки двигают выбор, Tab — одна остановка на группу */
function rovingSync(root = document) {
  $$('[role="radiogroup"]', root).forEach((g) => {
    const rs = $$('[role="radio"]', g).filter((r) => r.closest('[role="radiogroup"]') === g);
    if (!rs.length) return;
    const on = rs.find((r) => r.getAttribute('aria-checked') === 'true') || rs[0];
    rs.forEach((r) => { r.tabIndex = r === on ? 0 : -1; });
  });
}
function bindRadioKeys() {
  document.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const r = e.target.closest && e.target.closest('[role="radio"]'); if (!r) return;
    const g = r.closest('[role="radiogroup"]'); if (!g || g.classList.contains('vp__views')) return;
    const rs = $$('[role="radio"]', g).filter((x) => x.closest('[role="radiogroup"]') === g && !x.disabled);
    const i = rs.indexOf(r); if (i < 0) return;
    e.preventDefault();
    const n = rs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + rs.length) % rs.length];
    const sel = n.dataset.type ? `[data-type="${CSS.escape(n.dataset.type)}"]` : n.dataset.opt ? `[data-opt="${CSS.escape(n.dataset.opt)}"][data-v="${CSS.escape(n.dataset.v)}"]`
      : n.dataset.fcol ? `[data-fcol="${CSS.escape(n.dataset.fcol)}"]` : n.dataset.fslug ? `[data-fslug="${CSS.escape(n.dataset.fslug)}"]`
        : n.dataset.roomWall ? `[data-room-wall="${CSS.escape(n.dataset.roomWall)}"]` : n.dataset.roomFloor ? `[data-room-floor="${CSS.escape(n.dataset.roomFloor)}"]` : null;
    n.click();
    const m = (sel && $(sel)) || n; m.focus({ preventScroll: false });
  });
  new MutationObserver(() => rovingSync()).observe($('#main'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-checked'] });
  rovingSync();
}
function download(blob, name) {
  const a = document.createElement('a'); const url = URL.createObjectURL(blob);
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
async function shareOrDownload(blob, name, { title = 'RICCA DESIGNS', text = '' } = {}) {
  const file = new File([blob], name, { type: blob.type || 'image/png' });
  if (mqPhone.matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title, text }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  download(blob, name); return 'downloaded';
}
async function savePhoto() {
  if (!stage) return;
  const btn = $('#t-photo'); btn.disabled = true;
  try {
    const phone = mqPhone.matches;
    const blob = await stage.snapshot({ width: phone ? 1600 : 2400, height: 1600, view: 'current', watermark: true });
    if (blob) { const r = await shareOrDownload(blob, `ricca-${id()}.png`, { title: 'RICCA DESIGNS' }); if (r === 'downloaded') toast('Фото сохранено'); }
  } catch (e) { console.error(e); toast('Не получилось сохранить фото'); }
  btn.disabled = false;
}
let ptAbort = null, ptBlob = null;
async function photoreal() {
  if (!stage || typeof stage.photoreal !== 'function') return;
  const box = $('#vp-pt'); box.hidden = false; $('#vp-pt-save').hidden = true; $('#vp-pt-cancel').hidden = false;
  $('#vp-pt-txt').textContent = 'Фотореалистичный кадр'; $('#vp-pt-bar').style.transform = 'scaleX(0)';
  ptAbort = new AbortController(); ptBlob = null;
  try {
    const phone = mqPhone.matches;
    const blob = await stage.photoreal({ width: phone ? 1080 : 1500, height: phone ? 1080 : 1000, signal: ptAbort.signal, onProgress: (f) => { $('#vp-pt-bar').style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`; } });
    if (!blob) throw new Error('none');
    ptBlob = blob; $('#vp-pt-txt').textContent = 'Кадр готов'; $('#vp-pt-save').hidden = false; $('#vp-pt-cancel').textContent = 'Закрыть';
  } catch (e) {
    if (ptAbort && ptAbort.signal.aborted) { box.hidden = true; return; }
    box.hidden = true; toast('Не получилось — сохраните обычное фото');
  }
}

/* ═════════ «Чертёж» (js/cfg/drawing.js, лениво) ═════════ */
let drawing = null;
/* stalled: точная модель ещё грузится (медленная сеть) — лист без 3D-эскизов, но размеры как у точной модели (только габариты),
   иначе в спецификации «точная 3D-модель», а на видах — цепочки по деталям конструктора */
function drawingCfg(stalled = false) {
  const d = new Date();
  return {
    ...cfgState(), id: id(), title: titleOf(state.type, state.params), lines: summaryLines(cfgState(), { dims: curDims() }),
    notes: state.notes.slice(), dims: curDims(), exact: !!(exact && exact.id === activeModel) || (stalled && isExact()), freeDims: (exact && exact.id === activeModel && exact.group.userData.freeDims) || null, date: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`,
  };
}
let drawingJob = null, drawingLast = null, drawingSeq = 0;
const drawingKey = (c) => { const { id: _i, date: _d, ...rest } = c; return JSON.stringify(rest); };
/* телефон и узкое окно: тот же лист A4, что на компьютере и в PDF (владелец, 13 ноября: «чертёж у нас был А4, можно было приблизить
   и смотреть»), во весь доступный размер окна; крупнее — щипком, двойным касанием или «Крупно» (до ×5), лист двигается пальцем.
   Лист «в столбик» (drawing.js → portraitSheet) больше не показываем */
const drawingTall = () => window.innerWidth < 900;
async function openDrawing() {
  if (hasErrors()) return;
  /* только последнее открытие трогает лист: старый расчёт (закрыли и открыли другой вариант) молча уходит */
  const seq = ++drawingSeq, t0 = Date.now(), mine = () => seq === drawingSeq;
  const dlg = $('#dlg-drawing'); const img = $('#dd-img'); const wait = $('#dd-wait');
  $('#dd-id').textContent = `№ ${id()}`; $('#dd-open').hidden = true;
  /* на телефоне главное — отправить: «Отправить чертёж» первой и залитой */
  const ph = mqPhone.matches, send = $('#dd-send'), png = $('#dd-png');
  send.classList.toggle('btn--fill', ph); send.classList.toggle('btn--line', !ph); png.classList.toggle('btn--fill', !ph); png.classList.toggle('btn--line', ph);
  if (ph) send.parentNode.insertBefore(send, png); else png.parentNode.insertBefore(png, send);
  const tall = drawingTall(), R = { portrait: false }, busy = $('#dd-busy');
  dlg.classList.toggle('is-tall', tall); busy.hidden = true; drawingFit();
  /* точная модель ещё грузится (1,8 МБ на мобильной сети) — дождаться, иначе эскизы снимутся с «собранной» кровати,
     а модель подменится посреди съёмки. Но не дольше 8 с: сеть «повисла» — лист без 3D-эскизов, а не вечное ожидание */
  let stalled = false;
  if (exactLoading && !(exact && exact.id === activeModel)) {
    img.hidden = true; wait.hidden = false; wait.textContent = 'Готовим чертёж…'; openDialog(dlg);
    stalled = !(await Promise.race([Promise.resolve(exactLoading).then(() => true, () => true), new Promise((r) => setTimeout(r, 8000, false))]));
    if (!dlg.open || !mine()) return;
  }
  flushRebuild();   // ввели размер и сразу нажали «Чертёж»: иначе эскиз — со старой модели, а цифры — новые
  const cfg = drawingCfg(stalled), key = drawingKey(cfg) + (tall ? '|tall' : '');
  const show = (d) => { img.src = d.url; img.hidden = false; wait.hidden = true; ['#dd-png', '#dd-send', '#dd-svg'].forEach((s) => { $(s).disabled = false; }); $('#dd-open').hidden = false; };
  const put = (res, k) => {
    if (drawing && drawing.url) URL.revokeObjectURL(drawing.url);
    drawing = { ...res, url: URL.createObjectURL(new Blob([res.svg], { type: 'image/svg+xml' })), id: cfg.id, key: k };
    if (dlg.open) show(drawing);
  };
  const fail = (e) => { console.warn('drawing', e); if (mine()) busy.hidden = true; if (mine() && !drawingShown()) wait.textContent = 'Чертёж пока не получилось подготовить. Отправьте вариант в WhatsApp — мастер пришлёт схему.'; };
  ['#dd-png', '#dd-send', '#dd-svg'].forEach((s) => { $(s).disabled = true; });
  $('#dd-hint').hidden = true; zoomDrawing(false);
  /* тот же вариант — готовый чертёж сразу */
  if (drawing && drawing.key === key) { openDialog(dlg); show(drawing); return; }
  if (!(dlg.open && drawingShown())) { img.hidden = true; wait.hidden = false; wait.textContent = 'Готовим чертёж…'; }
  if (!dlg.open) openDialog(dlg);
  if (stalled) {   // лист с векторными видами — за доли секунды; не запоминаем, чтобы потом снять с точной модели
    try { const res = await (await import('./drawing.js')).render(cfg, R); if (mine()) put(res, null); } catch (e) { fail(e); return; }
    /* модель догрузится — перерисуем с эскизами карандашом (окно открыто — лист остаётся на месте) */
    if (!mine()) return;
    $('span', busy).textContent = 'Рисуем эскиз…'; busy.hidden = false;
    const ok = await Promise.race([Promise.resolve(exactLoading).then(() => true, () => false), new Promise((r) => setTimeout(r, 60000, false))]);
    if (!mine()) return;
    if (ok && dlg.open && exact && exact.id === activeModel) openDrawing(); else busy.hidden = true;
    return;
  }
  /* сразу — лист с векторными видами (доли секунды): окно не стоит пустым, пока снимаются эскизы карандашом; готовые эскизы
     заменят его. Кнопки работают уже с ним. Съёмка эскизов ждёт его: она надолго занимает телефон, и лист иначе появлялся
     только вместе с эскизами (на медленном телефоне — десятки секунд «Готовим чертёж…») */
  let final = false;
  const quick = import('./drawing.js').then((m) => m.render(cfg, R)).then((q) => {
    if (!mine() || final || !dlg.open) return;
    put(q, null); $('span', busy).textContent = 'Рисуем эскиз…'; busy.hidden = false;
  }).catch((e) => console.warn('drawing quick', e));
  /* один расчёт за раз: повторное нажатие того же варианта ждёт уже начатый; новый ждёт, пока отменённый отпустит сцену */
  if (!drawingJob || drawingJob.key !== key || drawingJob.ac.signal.aborted) {
    const ac = new AbortController(), prev = drawingLast;
    const job = { key, ac };
    if (drawingJob) drawingJob.ac.abort();
    job.p = (async () => {
      if (prev) await prev.catch(() => {});
      await quick;
      await new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 250); });   // лист успел нарисоваться
      const mod = await import('./drawing.js');
      if (ac.signal.aborted) return mod.render(cfg, R);
      let res;
      try {
        res = await mod.render(cfg, { ...R, stage, signal: ac.signal, budgetMs: 25000, onProgress: (i, n) => { if (drawingJob === job) { wait.textContent = `Готовим чертёж · ${i + 1}/${n}`; $('span', busy).textContent = `Рисуем эскиз · ${i + 1}/${n}`; } } });
      } catch (e) {
        console.warn('drawing 3d', e);
        res = { ...(await mod.render(cfg, R)), complete: false };   // без 3D-эскизов (векторные виды) — за доли секунды; не запоминаем — в следующий раз попробуем снова
      }
      return res;
    })();
    drawingJob = job; drawingLast = job.p;
  }
  const job = drawingJob;
  /* закрыли окно — расчёт не нужен (если тут же открыли снова — dlg.open, пусть идёт) */
  dlg.addEventListener('close', () => { if (drawingJob === job && !dlg.open) { job.ac.abort(); drawingJob = null; } }, { once: true });
  try {
    /* страховка: что бы ни случилось со сценой — через 45 с от нажатия лист без 3D-эскизов. Раньше было 20 с: на медленном
       телефоне эскизы не успевали, и у части моделей лист так и оставался без них, хотя был почти готов. Ждать не мешает —
       лист с видами и размерами уже на экране и кнопки работают */
    let res = await Promise.race([job.p, new Promise((r) => setTimeout(r, Math.max(4000, 45000 - (Date.now() - t0)), null))]);
    if (!mine()) return;
    if (!res) { job.ac.abort(); res = await (await import('./drawing.js')).render(cfg, R); if (!mine()) return; }
    if (drawingJob === job) drawingJob = null;
    final = true; busy.hidden = true;
    const z = drawingZ;
    put(res, res.complete && !job.ac.signal.aborted ? key : null);
    if (z > 1) requestAnimationFrame(() => drawingFit(z));   // клиент разглядывал крупно — не сбрасываем
  } catch (e) { fail(e); }
}
/* телефон в руке: лист во всю высоту окна шире экрана и листается в сторону — подсказка, только когда листать есть куда */
function syncDrawingHint() {
  const pan = $('#dd-pan'), hint = $('#dd-hint'); if (!pan || !hint) return;
  /* телефон (лист A4 целиком): подсказка про два пальца, пока лист не увеличен */
  if ($('#dlg-drawing').classList.contains('is-tall')) { hint.firstChild.textContent = 'Двумя пальцами — крупнее'; hint.hidden = $('#dd-img').hidden || drawingZ > 1.01; return; }
  hint.firstChild.textContent = 'Листайте чертёж в\u00a0сторону';
  hint.hidden = $('#dd-img').hidden || $('#dd-sheet').classList.contains('is-zoom') || pan.scrollWidth <= pan.clientWidth + 8;
}
const drawingShown = () => !$('#dd-img').hidden;
/* лист на телефоне: целиком в окне (z = 1), крупнее — щипком, двойным касанием или «Крупно» (до ×5); двигается пальцем.
   (cx, cy) — точка экрана, которая остаётся на месте. Прокрутка — родная (надёжно на iPhone), масштаб — ширина картинки */
let drawingZ = 1;
function drawingFit(z = 1, cx = null, cy = null) {
  const sheet = $('#dd-sheet'), pan = $('#dd-pan'), img = $('#dd-img'), b = $('#dd-open');
  z = Math.max(1, Math.min(5, z));
  const pr = pan.getBoundingClientRect(), r0 = img.getBoundingClientRect();
  if (cx == null) { cx = pr.left + pr.width / 2; cy = pr.top + Math.min(pr.height, Math.max(0, r0.bottom - pr.top)) / 2; }
  const fx = r0.width ? (cx - r0.left) / r0.width : 0.5, fy = r0.height ? (cy - r0.top) / r0.height : 0;
  drawingZ = z; sheet.style.setProperty('--dz', String(z));
  if (!$('#dlg-drawing').classList.contains('is-tall')) return;
  const r1 = img.getBoundingClientRect();
  if (z === 1) pan.scrollLeft = 0; else pan.scrollLeft += r1.left + fx * r1.width - cx;
  pan.scrollTop += r1.top + fy * r1.height - cy;
  const on = z > 1.01;
  b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Показать весь лист' : 'Показать чертёж крупно');
  $('span', b).textContent = on ? 'Весь лист' : 'Крупно';
  $('use', b).setAttribute('href', on ? `${ICONS}#i-minus` : '#i-plus');
  syncDrawingHint();
}
/* щипок и двойное касание (только лист «в столбик»; браузерный масштаб страницы отключён css: touch-action) */
function drawingGestures() {
  const pan = $('#dd-pan'), tall = () => $('#dlg-drawing').classList.contains('is-tall') && drawingShown();
  let pinch = null, tap = null;
  const two = (e) => { const [a, b] = e.touches; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; };
  pan.addEventListener('touchstart', (e) => { if (!tall()) return; if (e.touches.length === 2) { const t = two(e); pinch = { d0: t.d, z0: drawingZ }; tap = null; } }, { passive: true });
  pan.addEventListener('touchmove', (e) => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const t = two(e); drawingFit(pinch.z0 * (t.d / pinch.d0), t.x, t.y);
  }, { passive: false });
  pan.addEventListener('touchend', (e) => {
    if (pinch) { if (e.touches.length < 2) { pinch = null; if (drawingZ < 1.08) drawingFit(1); } return; }
    if (!tall() || e.touches.length || e.changedTouches.length !== 1) return;
    const c = e.changedTouches[0], now = performance.now();
    if (tap && now - tap.t < 320 && Math.hypot(c.clientX - tap.x, c.clientY - tap.y) < 32) {
      e.preventDefault(); tap = null;
      drawingFit(drawingZ > 1.01 ? 1 : 3, c.clientX, c.clientY);
    } else tap = { t: now, x: c.clientX, y: c.clientY };
  }, { passive: false });
  pan.addEventListener('gesturestart', (e) => { if (tall()) e.preventDefault(); });   // Safari: не масштабировать страницу
  pan.addEventListener('dblclick', (e) => { if (tall()) drawingFit(drawingZ > 1.01 ? 1 : 3, e.clientX, e.clientY); });
}
/* «Крупно» на телефоне — увеличение внутри окна: во встроенном браузере Instagram новая вкладка не открывается, и клиент оставался
   с голой картинкой вне конструктора. Лист вчетверо шире окна (css: .is-zoom), двигается пальцем в обе стороны, щипком — ещё крупнее;
   at — точка касания листа: она остаётся под пальцем. Кнопка становится «Весь лист». На компьютере — по-прежнему PNG в новой вкладке */
const drawingZoomed = () => $('#dd-sheet').classList.contains('is-zoom');
function zoomDrawing(on, at) {
  const sheet = $('#dd-sheet'), pan = $('#dd-pan'), img = $('#dd-img'), b = $('#dd-open'), phone = mqPhone.matches;
  on = !!on && phone;
  const pr = pan.getBoundingClientRect(), r0 = img.getBoundingClientRect();
  const px = at ? at.clientX : pr.left + pr.width / 2, py = at ? at.clientY : pr.top + pr.height / 2;
  const fx = r0.width ? Math.max(0, Math.min(1, (px - r0.left) / r0.width)) : 0.5, fy = r0.height ? Math.max(0, Math.min(1, (py - r0.top) / r0.height)) : 0.5;
  sheet.classList.toggle('is-zoom', on);
  if (phone) b.setAttribute('aria-pressed', String(on)); else b.removeAttribute('aria-pressed');
  b.setAttribute('aria-label', !phone ? 'Открыть чертёж во весь экран' : on ? 'Показать весь лист' : 'Показать чертёж крупно');
  $('span', b).textContent = on ? 'Весь лист' : 'Крупно';
  $('use', b).setAttribute('href', on ? `${ICONS}#i-minus` : '#i-plus');
  if (on) {
    $('#dd-hint').hidden = true;
    const r1 = img.getBoundingClientRect();
    pan.scrollLeft += r1.left + fx * r1.width - px; pan.scrollTop += r1.top + fy * r1.height - py;
  } else { pan.scrollLeft = 0; pan.scrollTop = 0; syncDrawingHint(); }
}
/* лист «в столбик» — 1600 px в ширину (≈ 1600 × 5000): в WhatsApp читается как на экране; широкий лист — A4 300 dpi */
async function drawingPng() { const b = await drawing.toPNG(drawing.portrait ? 1600 : 3508); return b; }
/* чертёж во весь экран: PNG в новой вкладке — можно увеличить пальцами */
async function openDrawingFull() {
  if (!drawing) return;
  const w = window.open('', '_blank');
  try { const png = await drawingPng(); const u = URL.createObjectURL(png); if (w) w.location.href = u; else window.location.href = u; } catch (e) { if (w) w.close(); }
}
async function sendDrawing() {
  if (!drawing) return;
  const btn = $('#dd-send'); btn.disabled = true;
  try {
    const png = await drawingPng();
    const name = `ricca-chertezh-${drawing.id}.png`;
    const file = new File([png], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Чертёж RICCA', text: waText(cfgState(), { link: variantLink(), dims: curDims(), id: drawing.id }) }); btn.disabled = false; return; } catch (e) { if (e && e.name === 'AbortError') { btn.disabled = false; return; } }
    }
    download(png, name);
    window.open(waUrl(waText(cfgState(), { link: variantLink(), dims: curDims(), id: drawing.id, drawingLater: true })), '_blank', 'noopener');
  } catch (e) { console.error(e); }
  btn.disabled = false;
}

/* ═════════ «Посмотреть у себя дома» (js/cfg/ar.js и qr.js, лениво) ═════════ */
let arSession = null, arAbort = null;
const isPhoneDevice = () => {
  const touch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  return touch && (matchMedia('(pointer: coarse)').matches || mobileUA);
};
/* встроенные браузеры Instagram, Facebook, LINE и вебвью: камера и AR там не запускаются */
const inAppBrowser = () => /Instagram|FBAN|FBAV|FB_IAB|Line\/|; wv\)/.test(navigator.userAgent);
async function openAR() {
  const dlg = $('#dlg-ar'); const phone = isPhoneDevice();
  $('#ar-phone').hidden = !phone; $('#ar-desk').hidden = phone;
  const go = $('#ar-go'), msg = $('#ar-msg'), copy = $('#ar-copy');
  msg.hidden = true; go.disabled = true; go.hidden = false; go.textContent = 'Готовим модель…'; copy.hidden = true;
  openDialog(dlg);
  lsSet(LS.seen, '1');
  if (phone && inAppBrowser()) {
    go.hidden = true; msg.hidden = false; copy.hidden = !isHttp;
    msg.textContent = 'Instagram открывает сайт во встроенном браузере — камера здесь не запустится. Нажмите ⋯ вверху справа → «Открыть в браузере».';
    return;
  }
  if (!phone) {
    const qr = $('#ar-qr'); qr.innerHTML = '';
    if (!isHttp) { qr.hidden = true; return; }
    qr.hidden = false;
    try { const q = await import('./qr.js'); qr.innerHTML = q.qrSvg(variantLink(), { size: 200, ecl: 'M' }); } catch (e) { console.warn('qr', e); qr.hidden = true; }
    return;
  }
  arAbort = new AbortController();
  try {
    await loadEngine();
    const ar = await import('./ar.js');
    arSession = await ar.prepareAR({ type: state.type, params: state.params, fabric: state.fabric, engine: { build: F.build, disposePiece: F.disposePiece, materialSet: M.materialSet, dims: P.dims }, signal: arAbort.signal });
    if (!arSession.canActivate) { arNoSupport(); return; }
    go.disabled = false; go.textContent = 'Открыть камеру';
  } catch (e) {
    if (arAbort && arAbort.signal.aborted) return;
    console.warn('ar', e); arNoSupport();
  }
}
function arNoSupport() {
  const go = $('#ar-go'), msg = $('#ar-msg');
  go.disabled = true; go.textContent = 'Открыть камеру';
  msg.hidden = false;
  msg.textContent = 'Этот телефон не может показать мебель через камеру в браузере — откройте страницу в Safari на iPhone или в Chrome на Android. Или посмотрите вариант в шоуруме.';
}
async function arGo() {
  if (!arSession) return;
  if (!arSession.canActivate) { arNoSupport(); return; }
  try { await arSession.activate(); } catch (e) { console.warn(e); arNoSupport(); }
}
function closeAR() {
  if (arAbort) arAbort.abort();
  if (arSession && arSession.dispose) arSession.dispose();
  arSession = null; arAbort = null;
}

/* ═════════ окна ═════════ */
let lastFocus = null;
/* 15 ноября (владелец: «быстрые кнопки Назад»): у окна (чертёж, ткань, AR) своя запись в истории — кнопка «Назад» телефона
   и жест «назад» закрывают окно, а не уводят из конструктора. ✕, Esc и касание фона закрывают окно и убирают эту запись */
function openDialog(dlg) {
  lastFocus = document.activeElement;
  const was = dlg.open;
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  document.documentElement.classList.add('is-locked');
  if (!was) { try { history.pushState({ cfgDlg: dlg.id }, '', location.href); } catch (e) { /* file:// */ } }
}
function closeDialog(dlg) {
  if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
}
let backFromDlg = false;
window.addEventListener('popstate', () => {
  const open = document.querySelectorAll('dialog.dlg[open]');
  if (!open.length && !backFromDlg) return;
  backFromDlg = false;
  open.forEach((d) => { d._byBack = true; closeDialog(d); });
  /* в окне могли сменить ткань или размер — адрес текущего варианта остаётся, прежний из истории не возвращаем */
  if (lastHash && location.hash !== lastHash) { try { history.replaceState(history.state, '', lastHash); } catch (e) { /* */ } }
});
function onDialogClosed(dlg) {
  if (!dlg._byBack && history.state && history.state.cfgDlg === dlg.id) { backFromDlg = true; try { history.back(); } catch (e) { backFromDlg = false; } }
  dlg._byBack = false;
  document.documentElement.classList.remove('is-locked');
  if (dlg.id === 'dlg-ar') closeAR();
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

/* ═════════ «Моя комната» (js/cfg/room.js, лениво) ═════════ */
let roomApi = null, roomLoading = null;
function loadRoom() {
  if (roomApi) return Promise.resolve(roomApi);
  if (roomLoading) return roomLoading;
  const status = $('[data-room-status]');
  roomLoading = Promise.all([import('./room.js'), loadEngine(), stageReady]).then(([m]) => {
    roomApi = m.mountRoom({
      stage, panel: $('#room-panel'), viewport: $('#vp'),
      engine: engineApi(),
      share: { encodeRoom, decodeRoom, roomText, waUrl, titleOf, fmtCm },
      fabrics: { library: lib, findFabric, defaultFabric: () => defaultFabric(lib), fabricRef, all: () => allFabrics(lib) },
      getCurrent: () => ({ type: state.type, params: { ...state.params }, fabric: state.fabric }),
      onEdit: (item) => editFromRoom(item),
      initialHash: location.hash.startsWith('#room=') ? location.hash.slice(6) : null,
      storageKey: LS.room,
      onChange: () => syncRoomBar(),
    });
    return roomApi;
  }).catch((e) => {
    console.warn('room', e); roomLoading = null;
    if (status) status.textContent = 'Планировщик комнаты не загрузился. Обновите страницу.';
    throw e;
  });
  return roomLoading;
}
const MODES = ['model', 'room', 'photo'];
async function setMode(mode, { focus = false } = {}) {
  if (mode === state.mode && (mode === 'photo' ? photoApi : roomApi)) return;
  const prev = state.mode; state.mode = mode;
  const room = mode === 'room', photo = mode === 'photo', model = mode === 'model';
  $('#main').dataset.mode = mode;
  $$('[data-mode-tab]').forEach((b) => { const on = b.dataset.modeTab === mode; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  $('#steps').hidden = !model; $('#room-panel').hidden = !room; $('#photo-panel').hidden = !photo;
  $('.vp__views').hidden = !model; $('#t-view').hidden = !model; $('#t-dims').hidden = !model; $('#vp-size').hidden = !model;   // «Чертёж» в окне 3D — во всех режимах
  syncVp();
  $('#photo-host').hidden = !photo; $('#ph-empty').hidden = !photo || !!(photoApi && photoApi.hasPhoto);
  if (focus) $(`[data-mode-tab="${mode}"]`).focus();
  if (prev === 'photo' && photoApi && photoApi.leave) photoApi.leave();
  if (prev === 'room' && !room && roomApi && roomApi.leave) roomApi.leave();
  if (photo) {
    updateDims(); renderFabChip(); syncBar(); syncPhotoUI();
    try {
      const api = await loadPhoto();
      if (state.mode === 'photo') { api.enter(); syncPhotoUI(); }
    } catch (e) { /* статус уже показан */ }
  } else if (room) {
    updateDims();
    renderFabChip(); syncBar();
    try {
      const api = await loadRoom();
      if (state.mode === 'room' && api.enter) {
        api.enter();
        /* пустая комната — сразу «Мой вариант», чтобы было что двигать */
        if (!api.room.items.length) { api.addItem({ type: state.type, params: { ...state.params }, fabric: state.fabric, mine: true }, { quiet: true }); api.status && api.status('Ваш вариант уже в комнате. Двигайте его пальцем или мышью', 8000); }
        syncRoomBar();
      }
    } catch (e) { /* статус уже показан */ }
  } else {
    if (roomApi && roomApi.leave) roomApi.leave();
    if (stage) { if (stage.setStudio) stage.setStudio(true); if (piece) stage.setObject(piece); setView(state.view); if (stage.frame) stage.frame({ animate: false, reset: true }); updateDims(); }
    renderSummary(); renderFabChip(); syncBar();
    writeHash();
  }
}
/* ═════════ «Фото комнаты» (js/cfg/photo.js, лениво) ═════════ */
let photoApi = null, photoLoading = null, photoBusy = false;
function photoStatus(msg, ms = 0) {
  const el = $('[data-ph-status]'); if (!el) return;
  el.textContent = msg; clearTimeout(photoStatus.t);
  if (ms) photoStatus.t = setTimeout(() => { el.textContent = ''; }, ms);
}
function loadPhoto() {
  if (photoApi) return Promise.resolve(photoApi);
  if (photoLoading) return photoLoading;
  photoLoading = Promise.all([import('./photo.js'), loadEngine(), stageReady]).then(([m]) => {
    photoApi = m.mountPhoto({
      host: $('#photo-host'), engine: engineApi(),
      getCurrent: () => ({ type: state.type, params: { ...state.params }, fabric: state.fabric }),
      onChange: () => syncPhotoUI(),
    });
    return photoApi;
  }).catch((e) => {
    console.warn('photo', e); photoLoading = null;
    photoStatus(e && e.message === 'webgl' ? 'В этом браузере 3D не работает — попробуйте другой браузер.' : 'Режим «Фото комнаты» не загрузился. Обновите страницу.');
    throw e;
  });
  return photoLoading;
}
function syncPhotoUI() {
  const has = !!(photoApi && photoApi.hasPhoto);
  $('#ph-empty').hidden = state.mode !== 'photo' || has;
  $$('[data-ph-need]').forEach((b) => { b.disabled = !has || photoBusy; });
  const f = state.fabric;
  $('#ph-model').textContent = `${titleOf(state.type, state.params)} · ${fmtCm(P.dims(state.type, state.params).w)} см · ${state.fabricLost || !f ? 'ткань подберём вместе' : `${f.collectionTitle} · ${f.colour}`}`;
  if (has) {
    const st = photoApi.state;
    $('#ph-eye').value = Math.round(st.eye * 100); $('#ph-eye-v').textContent = `${Math.round(st.eye * 100)} см`;
    $('#ph-tilt').value = Math.round(st.tilt); $('#ph-tilt-v').textContent = `${Math.round(st.tilt)}°`;
  }
  const phone = isPhoneDevice();
  $('#ph-desk-note').hidden = phone || !isHttp;
  $$('[data-ph-pick="camera"]').forEach((b) => { b.hidden = !phone; });
}
function photoPick(how) {
  const inp = $('#ph-file');
  if (how === 'camera') inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
  inp.value = ''; inp.click();
}
async function photoChosen(file) {
  if (!file) return;
  photoBusy = true; syncPhotoUI(); photoStatus('Готовим фото…');
  try {
    const api = await loadPhoto();
    await api.setPhoto(file);
    photoStatus('');
    if (state.mode !== 'photo') await setMode('photo'); else api.enter();
  } catch (e) { console.warn('photo', e); photoStatus('Не удалось открыть фото. Попробуйте другое.'); }
  photoBusy = false; syncPhotoUI();
}
async function photoShot() {
  if (!photoApi || !photoApi.hasPhoto) return null;
  photoBusy = true; syncPhotoUI();
  try { return await photoApi.snapshot({ watermark: true }); }
  catch (e) { console.error(e); toast('Не получилось сделать снимок'); return null; }
  finally { photoBusy = false; syncPhotoUI(); }
}
async function photoSave() {
  const blob = await photoShot(); if (!blob) return;
  const r = await shareOrDownload(blob, `ricca-${id()}-v-komnate.jpg`, { title: 'RICCA DESIGNS' });
  if (r === 'downloaded') toast('Фото сохранено');
}
/* в WhatsApp: на телефоне — через «Поделиться» (там выбирают WhatsApp), на компьютере — файл сохраняется, открывается чат с текстом */
async function photoSend() {
  const blob = await photoShot(); if (!blob) return;
  const text = `${waText(cfgState(), { link: variantLink(), id: id() })}\nПримерка в моей комнате — фото во вложении.`;
  const file = new File([blob], `ricca-${id()}-v-komnate.jpg`, { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'RICCA DESIGNS', text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  download(blob, file.name);
  toast('Фото сохранено — прикрепите его в чате', 4200);
  window.open(waUrl(text), '_blank', 'noopener');
}
/* «У себя дома»: всегда — в «Фото комнаты» (работает на любом телефоне); живая камера (AR) — кнопкой внутри */
async function openHome() {
  await setMode('photo');
  if (mqPhone.matches) {
    const vp = $('#vp');   // окно 3D липнет к верху экрана — подводим его туда
    requestAnimationFrame(() => { const top = vp.getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' }); });
  }
}
/* в комнате нижняя кнопка «В WhatsApp» отправляет план комнаты (размер + предметы + параметры «Моего варианта») */
function syncRoomBar() {
  const a = $('#bar-wa'); if (!a) return;
  if (state.mode === 'room' && roomApi && roomApi.waHref) { a.href = roomApi.waHref(); a.classList.remove('is-off'); a.setAttribute('aria-disabled', 'false'); }
  else renderSummary();
}
async function addToRoom() {
  await setMode('room');
  try { const api = await loadRoom(); api.addItem({ type: state.type, params: { ...state.params }, fabric: state.fabric, from: 'model' }); } catch (e) { /* статус уже показан */ }
}
function editFromRoom(item) {
  if (!item || !P.DEFAULTS[item.type]) return;
  memo[state.type] = state.params;
  applyParams(item.type, item.params || {});
  if (item.fabric) { state.fabric = item.fabric; state.fabricLost = false; }
  syncTypes(); renderFabric();
  setMode('model').then(() => { setState({}, { structural: true }); openStep(3); });
}

/* ═════════ события ═════════ */
function bind() {
  $('#types').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) setType(b.dataset.type); });
  $('#models').addEventListener('click', (e) => { const b = e.target.closest('[data-model]'); if (b) applyModel(b.dataset.model); });
  $('#opts').addEventListener('click', (e) => {
    const c = e.target.closest('[data-opt]'); if (c) return setOption(c.dataset.opt, c.dataset.v);
    const n = e.target.closest('[data-count]'); if (n) setCount(n.dataset.count, +n.dataset.d);
    if (e.target.closest('[data-exact-off]')) exactOff();
  });
  $('#presets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-preset]'); if (!b) return;
    const pr = (P.PRESETS[state.type] || [])[+b.dataset.preset]; if (!pr) return;
    state.inputErr = {}; applyParams(state.type, { ...state.params, ...pr.params });
    setState({}, { structural: true });
    const nb = $(`[data-preset="${b.dataset.preset}"]`); if (nb) nb.focus({ preventScroll: true });
  });
  const flds = $('#flds');
  flds.addEventListener('click', (e) => {
    const kc = e.target.closest('[data-keychip]'); if (kc) setSize(kc.dataset.keychip, +kc.dataset.v);
    const st = e.target.closest('.fld__b[data-inc]'); if (st && e.detail === 0) { stepOnce(st); scheduleRebuild(false); }   // клавиатура
  });
  flds.addEventListener('pointerdown', (e) => {
    const st = e.target.closest('.fld__b[data-inc]'); if (!st || e.button > 0) return;
    e.preventDefault(); stepOnce(st);
    holdT = setTimeout(() => { holdI = setInterval(() => stepOnce(st), 70); }, 420);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => flds.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest('.fld__b[data-inc]')) holdStop(); }));
  window.addEventListener('pointerup', holdStop);
  flds.addEventListener('input', (e) => {
    if (e.target.classList.contains('fld__r')) { const key = e.target.closest('.fld').dataset.key; setSize(key, +e.target.value, { drag: true }); }
  });
  flds.addEventListener('change', (e) => {
    const key = e.target.closest('.fld') && e.target.closest('.fld').dataset.key; if (!key) return;
    if (e.target.classList.contains('fld__r')) { scheduleRebuild(false); return; }
    if (e.target.classList.contains('fld__i')) setSize(key, parseCm(e.target.value));
  });
  flds.addEventListener('keydown', (e) => {
    if (!e.target.classList.contains('fld__i')) return;
    const key = e.target.closest('.fld').dataset.key;
    if (e.key === 'Enter') { e.preventDefault(); setSize(key, parseCm(e.target.value)); e.target.select(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setSize(key, Math.round(toCm(state.params[key] || 0)) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1)); }
  });
  flds.addEventListener('toggle', (e) => { const m = e.target; if (!m.classList || !m.classList.contains('flds__more')) return; if (!m.open && $('.fld.has-err', m)) { m.open = true; return; } sizeMoreOpen = m.open; }, true);   // «Ещё размеры» остаётся открытым при перерисовке; с ошибкой внутри не закрывается   // «Ещё размеры» остаётся открытым при перерисовке
  flds.addEventListener('focusout', (e) => { if (e.target.classList.contains('fld__i')) { const key = e.target.closest('.fld').dataset.key; if (!state.inputErr[key]) e.target.value = fmtIn(state.params[key]); } });

  $('#fab-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-ftype]'); if (!b) return; fabUI = { typeId: b.dataset.ftype, collectionId: null }; renderFabric(); });
  $('#fab-tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const tabs = $$('#fab-tabs .fab__tab'); const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    fabUI = { typeId: n.dataset.ftype, collectionId: null }; renderFabric(); $(`[data-ftype="${CSS.escape(n.dataset.ftype)}"]`).focus();
  });
  $('#fab-cols').addEventListener('click', (e) => { const b = e.target.closest('[data-fcol]'); if (!b) return; fabUI.collectionId = b.dataset.fcol; renderFabric(); const nb = $(`[data-fcol="${CSS.escape(b.dataset.fcol)}"]`); if (nb) nb.focus({ preventScroll: true }); });
  /* долгое касание образца (телефон): выбрать цвет и показать образец крупно; «нажатие» от того же касания гасим */
  const fsw = $('#fab-sw'); let lpT = 0, lpDone = false, lpXY = null;
  fsw.addEventListener('click', (e) => { if (lpDone) { lpDone = false; return; } const b = e.target.closest('[data-fslug]'); if (b) setFabric(b.dataset.fslug); });
  fsw.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-fslug]'); clearTimeout(lpT); lpDone = false;
    if (!b || e.pointerType !== 'touch') return;
    lpXY = [e.clientX, e.clientY];
    lpT = setTimeout(() => { lpDone = true; fabHoldAt = performance.now(); setFabric(b.dataset.fslug); openFabZoom(); }, 480);
  });
  fsw.addEventListener('pointermove', (e) => { if (lpXY && Math.hypot(e.clientX - lpXY[0], e.clientY - lpXY[1]) > 10) clearTimeout(lpT); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => fsw.addEventListener(ev, () => clearTimeout(lpT)));
  fsw.addEventListener('contextmenu', (e) => e.preventDefault());
  $('#fab-cur').addEventListener('click', openFabZoom);
  for (const el of [$('#fab-tabs'), $('#fab-cols')]) el.addEventListener('scroll', syncFades, { passive: true });
  window.addEventListener('resize', syncFades);

  $('#note').addEventListener('input', (e) => { state.note = e.target.value.slice(0, 300); setState({}, { rebuild: false }); });
  $('#qty').addEventListener('change', (e) => { const q = parseInt(e.target.value, 10); qtyTouched = true; setState({ qty: Math.max(1, Math.min(99, Number.isFinite(q) ? q : state.qty)) }, { rebuild: false }); });
  $$('[data-qty]').forEach((b) => b.addEventListener('click', () => { qtyTouched = true; setState({ qty: Math.max(1, Math.min(99, state.qty + (+b.dataset.qty))) }, { rebuild: false }); }));
  for (const a of [$('#wa-send'), $('#bar-wa')]) a.addEventListener('click', (e) => { if (state.mode === 'room' && a.id === 'bar-wa') return; if (state.mode === 'photo' && a.id === 'bar-wa') { e.preventDefault(); if (photoApi && photoApi.hasPhoto) photoSend(); else photoPick(isPhoneDevice() ? 'camera' : 'gallery'); return; } if (hasErrors()) { e.preventDefault(); openStep(3); const m = $('#flds .flds__more'); if (m && $('.fld.has-err', m)) m.open = true; requestAnimationFrame(() => { const f = $('#flds .has-err .fld__i'); if (f) f.focus(); }); } });

  $$('[data-drawing]').forEach((b) => b.addEventListener('click', openDrawing));
  $('#b-ar').addEventListener('click', openHome); $('#bar-ar').addEventListener('click', openHome);
  $('#ph-ar').addEventListener('click', openAR); $('#ph-qr').addEventListener('click', openAR);
  $('#ph-file').addEventListener('change', (e) => photoChosen(e.target.files && e.target.files[0]));
  document.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-ph-pick]'); if (pick) return photoPick(pick.dataset.phPick);
    const rot = e.target.closest('[data-ph-rot]'); if (rot && photoApi) return photoApi.rotate(+rot.dataset.phRot);
    const dist = e.target.closest('[data-ph-dist]'); if (dist && photoApi) return photoApi.closer(+dist.dataset.phDist);
    const edit = e.target.closest('[data-ph-edit]'); if (edit) return setMode('model').then(() => openStep(+edit.dataset.phEdit));
    if (e.target.closest('[data-ph-center]') && photoApi) photoApi.center();
  });
  $('#ph-eye').addEventListener('input', (e) => { if (photoApi) { photoApi.set('eye', +e.target.value / 100); $('#ph-eye-v').textContent = `${e.target.value} см`; } });
  $('#ph-tilt').addEventListener('input', (e) => { if (photoApi) { photoApi.set('tilt', +e.target.value); $('#ph-tilt-v').textContent = `${e.target.value}°`; } });
  $('#ph-save').addEventListener('click', photoSave); $('#ph-wa').addEventListener('click', photoSend);
  $('#bar-next').addEventListener('click', () => { const n = +$('#bar-next').dataset.goto; if (n) openStep(n); });
  $('#ar-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(variantLink()); toast('Ссылка скопирована'); } catch (e) { toast('Скопируйте адрес из строки браузера'); } });
  $('#dd-open').addEventListener('click', () => ($('#dlg-drawing').classList.contains('is-tall') ? drawingFit(drawingZ > 1.01 ? 1 : 3) : mqPhone.matches ? zoomDrawing(!drawingZoomed()) : openDrawingFull()));
  $('#dd-img').addEventListener('click', (e) => { if ($('#dd-open').hidden || $('#dlg-drawing').classList.contains('is-tall')) return; if (mqPhone.matches) zoomDrawing(!drawingZoomed(), e); else openDrawingFull(); });
  drawingGestures();
  $('#dd-img').addEventListener('load', syncDrawingHint); window.addEventListener('resize', syncDrawingHint);
  $('#dd-pan').addEventListener('scroll', () => { if ($('#dd-pan').scrollLeft > 24) $('#dd-hint').hidden = true; }, { passive: true });   // уже листают — подсказка не нужна
  $('#vp-fab').addEventListener('click', seatCloseUp);
  $('#vp-toast').addEventListener('click', toastHide);
  $('#ar-go').addEventListener('click', arGo);
  $('#b-to-room').addEventListener('click', addToRoom);
  $('#b-reset').addEventListener('click', () => {
    state.inputErr = {}; state.inputRaw = {}; applyParams(state.type, {}); state.note = ''; qtyTouched = false; state.qty = (P.DEFAULTS[state.type] && P.DEFAULTS[state.type].qty) || 1;
    state.fabric = defaultFabric(lib); state.fabricLost = false; fabUI = { typeId: null, collectionId: null }; renderFabric(); renderFabChip();
    setState({}, { structural: true }); applyFabric();
  });
  $('#dd-png').addEventListener('click', async () => { if (!drawing) return; const b = $('#dd-png'); b.disabled = true; try { download(await drawingPng(), `ricca-chertezh-${drawing.id}.png`); } catch (e) { console.error(e); } b.disabled = false; });
  $('#dd-svg').addEventListener('click', () => { if (drawing) download(new Blob([drawing.svg], { type: 'image/svg+xml' }), `ricca-chertezh-${drawing.id}.svg`); });
  $('#dd-send').addEventListener('click', sendDrawing);
  $$('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg && dlg.id === 'dlg-fab' && performance.now() - fabHoldAt < 700) return;
      if (e.target === dlg || e.target.closest('[data-close]')) closeDialog(dlg);
    });
    dlg.addEventListener('close', () => onDialogClosed(dlg));
  });

  $$('.vp__views [data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  $('.vp__views').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = $$('.vp__views [data-view]'); const i = bs.findIndex((b) => b.dataset.view === state.view);
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; setView(n.dataset.view); n.focus();
  });
  /* телефон, «Модель»: вертикальный свайп одним пальцем по окну 3D листает страницу (css: touch-action: pan-y). Пока браузер не забрал
     жест, он успевает прислать 1–2 движения — без этой проверки камера при каждом пролистывании наклонялась бы на ~6°. Жест, начатый
     вертикально, до камеры не доходит; начатый вбок — вращает как раньше; два пальца (приближение) не трогаем */
  let swipe = null;
  $('#stage').addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    swipe = e.isPrimary && e.target.tagName === 'CANVAS' && getComputedStyle(e.target).touchAction === 'pan-y' ? { id: e.pointerId, x: e.clientX, y: e.clientY, v: null } : null;
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!swipe || e.pointerId !== swipe.id) return;
    if (swipe.v === null) { const dx = Math.abs(e.clientX - swipe.x), dy = Math.abs(e.clientY - swipe.y); if (dx + dy < 3) return; swipe.v = dy > dx; }
    if (swipe.v) e.stopImmediatePropagation();
  }, true);
  ['pointerup', 'pointercancel'].forEach((ev) => window.addEventListener(ev, (e) => { if (swipe && e.pointerId === swipe.id) swipe = null; }, true));
  $('#t-dims').addEventListener('click', toggleDims);
  $('#t-view').addEventListener('click', () => setView(VIEWS[(VIEWS.indexOf(state.view) + 1) % VIEWS.length]));
  $('#t-photo').addEventListener('click', () => (state.mode === 'photo' ? photoSave() : savePhoto()));
  $('#t-frame').addEventListener('click', () => { if (state.mode === 'photo' && photoApi) { photoApi.reset(); syncPhotoUI(); return; } if (state.mode === 'room' && roomApi) { roomApi.resetView(); return; } if (stage && stage.frame) stage.frame({ animate: !reduced }); });
  $('#t-real').addEventListener('click', photoreal);
  $('#vp-pt-cancel').addEventListener('click', () => { if (ptAbort) ptAbort.abort(); $('#vp-pt').hidden = true; $('#vp-pt-cancel').textContent = 'Отменить'; });
  $('#vp-pt-save').addEventListener('click', async () => { if (ptBlob) await shareOrDownload(ptBlob, `ricca-${id()}-foto.png`); $('#vp-pt').hidden = true; $('#vp-pt-cancel').textContent = 'Отменить'; });

  $$('[data-mode-tab]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.modeTab)));
  $('.modes').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') setMode(MODES[(MODES.indexOf(state.mode) + (e.key === 'ArrowRight' ? 1 : MODES.length - 1)) % MODES.length], { focus: true }); });

  $$('.step__head').forEach((b) => b.addEventListener('click', () => {
    if (!mqPhone.matches) return;
    const n = +b.closest('.step').dataset.step; openStep(n === state.step ? 0 : n, n !== state.step);
  }));
  $$('[data-next]').forEach((b) => b.addEventListener('click', () => openStep(+b.dataset.next)));
  mqPhone.addEventListener('change', () => { syncSteps(); if (stage) rebuild(quality()); });
  window.addEventListener('scroll', syncBarAwaySoon, { passive: true }); window.addEventListener('resize', syncBarAwaySoon);
  bindRadioKeys();

  window.addEventListener('hashchange', () => {
    const h = location.hash;
    if (h === lastHash) return;
    const ph = parseHash(h);
    const fab = ph.f ? findFabricShort(ph.f, lib) : null;
    const lost = !!ph.f && !fab;
    pendingToast = '';
    if ((ph.cfg && fromCfgString(ph.cfg)) || fab || lost) {
      if (fab) { state.fabric = fab; state.fabricLost = false; }
      if (lost) { state.fabricLost = true; pendingToast = MSG_FAB_LOST; }
      syncTypes(); fabUI = { typeId: null, collectionId: null }; renderFabric(); setMode('model'); setState({}, { structural: true });
      if (stage) { applyFabric(); rebuild(quality()); }
      renderFabChip();
      if ((fab && !ph.cfg) || lost) { openStep(4); revealFabric(); }
      if (pendingToast) toast(pendingToast, 3500);
      if (ph.draw) openDrawing();
    }
    else if (ph.room) setMode('room');
  });
}

/* ═════════ старт ═════════ */
let stageReady = null;
function init() {
  const src = load();
  renderTypes(); syncTypes(); renderFabricTabs(); renderFabric();
  renderForm(); renderSize(); renderFabricVisibility(); renderSummary(); renderHeads(); renderViewportSize();
  state.step = src === 'hash' ? 5 : src === 'fabric' ? 4 : src === 'query' ? 3 : 1;
  if (src === 'hash') [1, 2, 3, 4, 5].forEach((n) => state.visited.add(n));
  if (src === 'query') [1, 2, 3].forEach((n) => state.visited.add(n));
  state.visited.add(state.step);
  initBack(src); syncVp();
  syncSteps();
  bind();
  document.documentElement.classList.add('cfg-ui');
  /* 3D — после того как шаги уже на экране; three.js и модель — параллельно, без цепочки импортов */
  for (const u of ['../../vendor/three/build/three.core.js', '../../vendor/three/build/three.module.js', './stage.js', './furniture3d.js', './materials.js']) {
    const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = new URL(u, import.meta.url).href; document.head.appendChild(l);
  }
  stageReady = new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0))).then(initStage).then(() => {
    if (pendingModel && catalogModels().some((m) => m.id === pendingModel && m.glb && decodeCfg(`v1~${m.cfg}`, { defaults: P.DEFAULTS }).type === state.type)) { activeModel = pendingModel; useExact(catalogModels().find((m) => m.id === pendingModel)); renderModels(); }
    else if (src === 'hash') matchModel();
    if (state.mode === 'room') setMode('room');
    if (pendingToast) toast(pendingToast, 3500);
    if (pendingDraw) { pendingDraw = false; openDrawing(); }   // точная модель уже грузится — openDrawing её дождётся
  });
  if (pendingToast && !stage) toast(pendingToast, 3500);
  /* пришли со страницы «Ткани» — сразу к шагу «Ткань» (на телефоне — под моделью, на компьютере — в колонке справа) */
  if (src === 'fabric') {
    if (mqPhone.matches) { openStep(4); revealFabric(); }
    else requestAnimationFrame(() => { const li = $('.step[data-step="4"]'); if (li) window.scrollTo({ top: Math.max(0, li.getBoundingClientRect().top + window.scrollY - $('#hdr').offsetHeight - 16), behavior: 'auto' }); revealFabric(); });
  }
  writeHash(); save();
  document.documentElement.classList.add('cfg-ready');
  /* для автоматических проверок (только с ?cfgtest в адресе) */
  if (/[?&]cfgtest\b/.test(location.search)) window.__cfg = { state, get F() { return F; }, get M() { return M; }, P, get stage() { return stage; }, get piece() { return piece; }, get room() { return roomApi; }, get photo() { return photoApi; }, get ar() { return arSession; }, get snow() { return snowApi; }, setOption, setSize, setType, setFabric, setView, rebuild };
}
init();
