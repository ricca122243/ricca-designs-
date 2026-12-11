/* RICCA DESIGNS — английская страница (/en, файл en.html). Подключается ПОСЛЕ файлов данных и ДО js/cart.js и js/site.js.
   1) window.RICCA_T — словарь «русская строка интерфейса → английская»: tr('…') и tr`… ${x} …` в site.js / cart.js
      (ключ шаблона — его части через {}, в переводе {0}, {1}… — подстановки; формы множественного числа: ед. ч. и род. п. мн. ч.).
   2) Данные (названия работ и моделей, категории, ткани) переводятся прямо в объектах — site.js читает уже английские.
   Русская страница этот файл не подключает: там tr() возвращает текст как есть. */
(() => {
  'use strict';
  if (window.RICCA_CFG_LANG === 'ru') return;   // конструктор на русском (/configurator.html) — ничего не переводим
  const NB = ' ';
  window.RICCA_LANG = 'en';
  window.RICCA_T = {
    'Подробнее': 'Details',
    '3D-модель: {}': '3D model: {0}', 'Чертёж: {}': 'Drawing: {0}',   // окно модели: «3D-модель» и «Чертёж» (12 ноября)
    'Написать': 'Message', 'Написать в WhatsApp': 'Message on WhatsApp',   // плавающая кнопка WhatsApp (site.js)
    // форма заявки и кнопка WhatsApp (js/lead.js, 23 ноября)
    'Здравствуйте! Интересует мягкая мебель на заказ.': "Hello! I'm interested in custom upholstered furniture.",
    'Здравствуйте! Интересует': "Hello! I'm interested in", 'мягкая мебель на заказ': 'custom upholstered furniture', 'мебель из конструктора': 'furniture from the configurator',
    'Не заполняйте это поле': 'Leave this field empty', 'Имя': 'Name', 'Телефон': 'Phone', 'Что интересует': 'What are you interested in?',
    'Другое': 'Other', 'Добавить комментарий': 'Add a comment',   // «Диван», «Кровать», «Комментарий» — уже есть ниже
    'Отправить заявку': 'Send request', 'Отправляем…': 'Sending…',
    'Отправляя заявку, вы даёте согласие на обработку': 'By sending the request, you consent to the processing of your', 'персональных данных': 'personal data',
    'Спасибо! Перезвоним в течение 15 минут в рабочее время.': "Thank you! We'll call you back within 15 minutes during working hours.",
    'Укажите имя': 'Enter your name', 'Введите номер полностью': 'Enter the full number', 'Выберите вариант': 'Choose an option',
    'Остался один шаг': 'One step left', 'Нажмите кнопку — заявка уйдёт нам в WhatsApp. Имя и телефон уже в сообщении.': 'Tap the button and your request goes to us on WhatsApp. Your name and phone are already in the message.',
    'Отправить в WhatsApp': 'Send via WhatsApp', 'Изменить данные': 'Edit details', 'Интересует': 'Interested in',
    // готовые тексты WhatsApp (CONFIG.msg)
    'Здравствуйте! Хочу узнать о мебели RICCA на заказ.': "Hello! I'd like to know more about RICCA custom furniture.",
    'Здравствуйте! У меня вопрос по мебели RICCA.': 'Hello! I have a question about RICCA furniture.',
    'Здравствуйте! Хочу записаться на визит в шоурум RICCA на Навои, 208/2.': "Hello! I'd like to book a visit to the RICCA showroom at 208/2 Navoi St.",
    'Здравствуйте! Интересует диван на заказ. Пришлите, пожалуйста, подборку и расскажите, что нужно для расчёта.': "Hello! I'm interested in a custom sofa. Please send me a selection and tell me what you need for a quote.",
    'Здравствуйте! Интересует кровать на заказ. Размер матраса: 1600 × 2000 / 1800 × 2000 / свой. Пришлите, пожалуйста, подборку.': "Hello! I'm interested in a custom bed. Mattress size: 1600 × 2000 / 1800 × 2000 / custom. Please send me a selection.",
    'Здравствуйте! Интересует кресло. Пришлите, пожалуйста, подборку.': "Hello! I'm interested in an armchair. Please send me a selection.",
    'Здравствуйте! Помогите подобрать ткань.': 'Hello! Please help me choose a fabric.',
    'Здравствуйте! Хочу заказать мебель по фото.': "Hello! I'd like to order furniture from a photo.",
    'Здравствуйте! Хочу обсудить мягкую мебель для своей комнаты: гостиная / спальня / кабинет / другое. Размеры и фото пришлю следующим сообщением.': "Hello! I'd like to discuss upholstered furniture for my room: living room / bedroom / study / other. I'll send the dimensions and photos in my next message.",
    'Здравствуйте! Хочу обсудить проект для бизнеса: отель / ресторан / апарт-комплекс / жилой проект / офис.': "Hello! I'd like to discuss a business project: hotel / restaurant / apartment complex / residential project / office.",
    'Здравствуйте! У меня вопрос к мастеру RICCA.': 'Hello! I have a question for the RICCA master.',
    'Здравствуйте! Я из ___. Хочу заказать мебель с доставкой.': "Hello! I'm from ___. I'd like to order furniture with delivery.",
    'Здравствуйте! Я дизайнер / архитектор, хочу обсудить мебель по проекту. Чертежи, визуализации и спецификации пришлю следующим сообщением.': "Hello! I'm a designer / architect and I'd like to discuss furniture for a project. I'll send drawings, renderings and specifications in my next message.",
    // «Узнать цену» и заявка из окна изделия
    '{} шт.': '{0} pcs', 'ткань {}': 'fabric {0}', 'размер {}': 'size {0}',
    'Здравствуйте! Интересует {}{}.{} Подскажите, пожалуйста, цену и что нужно для расчёта.{}': "Hello! I'm interested in {0}{1}.{2} Could you tell me the price and what you need for a quote?{3}",
    // виды мебели (KINDS)
    'Шьём диваны': 'We make sofas', 'диван': 'a sofa', 'Диван': 'Sofa',
    'Шьём кровати': 'We make beds', 'кровать': 'a bed', 'Кровать': 'Bed',
    'Шьём кресла': 'We make armchairs', ['Шьём пуфы и' + NB + 'банкетки']: 'We make poufs and' + NB + 'benches', 'Пуфы': 'Poufs', 'Банкетки': 'Benches', ['Под' + NB + 'размер комнаты']: 'Sized to' + NB + 'your room', 'пуф или банкетку': 'a pouf or a bench', 'Пуф': 'Pouf', 'Здравствуйте! Интересует пуф или банкетка. Пришлите, пожалуйста, подборку.': 'Hello! I am interested in a pouf or a bench. Please send me a selection.', 'кресло': 'an armchair', 'Кресло': 'Armchair', ['Кресла и' + NB + 'пуфы']: 'Armchairs and' + NB + 'poufs',
    'Прямые': 'Straight', ['Угловые и' + NB + 'П-образные']: 'Corner and' + NB + 'U-shaped', 'Модульные': 'Modular', 'Раскладные': 'Sofa beds',
    ['С' + NB + 'подъёмным механизмом']: 'With a' + NB + 'lift-up mechanism', 'Без механизма': 'Without a mechanism',
    ['На' + NB + 'ножках или на' + NB + 'цоколе']: 'On' + NB + 'legs or on' + NB + 'a plinth', 'Под размер вашего матраса': 'Sized to your mattress',
    ['Кресла для' + NB + 'отдыха']: 'Lounge armchairs', ['Округлые, на' + NB + 'ножках или на' + NB + 'цоколе']: 'Rounded, on' + NB + 'legs or on' + NB + 'a plinth',
    ['Пуфы и' + NB + 'банкетки']: 'Poufs and' + NB + 'benches',
    // экран категории, работы
    '<span class="sr-only"> (откроется в&nbsp;WhatsApp)</span>': '<span class="sr-only"> (opens in&nbsp;WhatsApp)</span>',
    'Включить': 'Play', 'Остановить': 'Stop',
    'Шьём: {}': 'We make: {0}', 'Каталог': 'Catalogue', 'Модели: {}': 'Models: {0}', 'На&nbsp;заказ': 'Made to&nbsp;order',
    '{} на заказ — любой формы и размера, по вашему фото, эскизу или дизайн-проекту.': '{0} to order — any shape and size, from your photo, sketch or design project.',
    'Что шьём': 'What we make', 'Собрать в&nbsp;3D': 'Build in&nbsp;3D', 'деталь': 'detail', 'Крупно': 'Close-up',
    'Здравствуйте! Хочу заказать {} по фото.': "Hello! I'd like to order {0} from a photo.",
    'Отправить фото в&nbsp;WhatsApp': 'Send a photo via&nbsp;WhatsApp', 'В&nbsp;корзину&nbsp;— заявка': 'Add to&nbsp;cart&nbsp;— request',
    'Цену рассчитаем и&nbsp;ответим в&nbsp;WhatsApp.': "We'll quote the price and&nbsp;reply on&nbsp;WhatsApp.",
    'Наши работы': 'Our works', 'Реальные изделия ателье — сшиты по проектам клиентов.': "Real pieces by the atelier — made for our clients' projects.",
    'Работы ателье': 'Atelier works', 'Все': 'All',   // фишки-фильтры экрана «Наши работы» («Все · Диваны · Кровати · Кресла» — названия категорий из CAT_LABELS)
    'Назад': 'Back', 'По&nbsp;две в&nbsp;ряд': 'Two per row', 'Крупнее': 'Larger',   // телефон: «Назад» экрана работ, переключатель сетки моделей
    'Заявка в&nbsp;корзине&nbsp;— открыть': 'Request in&nbsp;cart&nbsp;— open',
    '{} по вашему проекту': '{0} to your project', 'По фото, эскизу или дизайн-проекту': 'From a photo, sketch or design project',
    'В корзине уже {} позиций — отправьте заявку, затем добавьте ещё': 'The cart already has {0} lines — send the request, then add more',
    'В корзине: {}': 'In the cart: {0}',
    // ткани
    'Ткань {}, цвет {}{}{}': 'Fabric {0}, colour {1}{2}{3}', 'Здравствуйте! Интересует ткань {}, цвет {}.{}': "Hello! I'm interested in the fabric {0}, colour {1}.{2}",
    'Цвет {}': 'Colour {0}', 'Ткани': 'Fabrics', 'Популярные коллекции. Выберите цвет — фото сменится.': 'Popular collections. Pick a colour — the photo will change.',
    'Предыдущий цвет': 'Previous colour', 'Следующий цвет': 'Next colour', 'Цвет ткани {}': 'Colour of fabric {0}', 'Хочу эту ткань': 'I want this fabric',
    'В&nbsp;корзину&nbsp;— образец': 'Add to&nbsp;cart&nbsp;— sample', 'Примерить на&nbsp;мебели в&nbsp;3D': 'Try it on&nbsp;furniture in&nbsp;3D',
    'Больше 200 коллекций и 5000 цветов — вживую в шоуруме на Навои, 208/2.': 'More than 200 collections and 5,000 colours — in person at the showroom, 208/2 Navoi St.',
    'Подобрать ткань в&nbsp;шоуруме': 'Choose a fabric in&nbsp;the showroom', 'Помогите подобрать ткань': 'Help me choose a fabric',
    'Образец в&nbsp;корзине': 'Sample in&nbsp;cart', 'Образец {}, {} в корзине — открыть корзину': 'Sample {0}, {1} is in the cart — open the cart',
    'В корзину — образец ткани {}, {}': 'Add to cart — fabric sample {0}, {1}', 'Хочу эту ткань: {}, {} — написать в WhatsApp': 'I want this fabric: {0}, {1} — message on WhatsApp',
    'Примерить ткань {}, {} на мебели в 3D': 'Try fabric {0}, {1} on furniture in 3D', '{}: {}, {} из {}': '{0}: {1}, {2} of {3}',
    'Ткань {}, {}': 'Fabric {0}, {1}', 'Образец в корзине: {}, {}': 'Sample in cart: {0}, {1}',
    '{}. Образцы&nbsp;— в&nbsp;шоуруме': '{0}. Samples&nbsp;— in&nbsp;the showroom', 'Подобрать ткань в&nbsp;WhatsApp': 'Choose a fabric on&nbsp;WhatsApp',
    // окно изделия
    'Свой размер': 'Custom size', ['{}' + NB + 'шт.']: '{0}' + NB + 'pcs', 'Выберите цвет&nbsp;— или оставьте выбор нам': 'Pick a colour&nbsp;— or leave it to us',
    'В&nbsp;корзине: {}&nbsp;шт.': 'In&nbsp;cart: {0}&nbsp;pcs', 'Открыть корзину': 'Open cart',
    ['Добавлено: {} — {}' + NB + 'шт.']: 'Added: {0} — {1}' + NB + 'pcs', ['{}: теперь {}' + NB + 'шт. в корзине']: '{0}: now {1}' + NB + 'pcs in the cart',
    'Фото {} из {}': 'Photo {0} of {1}', 'ширина × глубина × высота': 'width × depth × height', '{} мм': '{0} mm',
    'Узнать цену в WhatsApp: {}': 'Get a price on WhatsApp: {0}', 'Добавить в корзину: {}': 'Add to cart: {0}',
    'Размеры': 'Dimensions', 'Механизм': 'Mechanism', 'Гарантия': 'Warranty', 'Доставка': 'Delivery', 'Ткань и&nbsp;кожа': 'Fabric and&nbsp;leather', 'Наполнение': 'Filling', 'Срок': 'Lead time',
    // окно работы. Кнопка — коротко «I want this» (без {0}): «I want one like this» на телефоне в полкнопки ломалось на две строки;
    //   «one like this / ones like these» остаются в тексте сообщения WhatsApp. aria-label начинается так же, как видимая подпись
    'такую': 'one like this', 'такие': 'ones like these', 'такой': 'one like this',
    'Здравствуйте! Хочу {} же: {}{}. Подскажите, пожалуйста, цену и что нужно для расчёта.{}': "Hello! I'd like {0}: {1}{2}. Could you tell me the price and what you need for a quote?{3}",
    'В&nbsp;корзине': 'In&nbsp;cart', 'В&nbsp;корзину': 'Add to&nbsp;cart', '{} в корзине — открыть корзину': '{0} is in the cart — open the cart', 'В корзину: {}': 'Add to cart: {0}',
    '{} — фото {} из {}': '{0} — photo {1} of {2}', 'Хочу {}': 'I want this', 'Хочу {}: {} — написать в WhatsApp': 'I want this: {1} — message on WhatsApp',
    // корзина
    'Ткань: {}': 'Fabric: {0}', 'цвет не выбран': 'colour not chosen', 'Ткань: подберём вместе': "Fabric: we'll choose together", 'Размер: {}': 'Size: {0}',
    'Комментарий': 'Comment', 'Размер, механизм, пожелания': 'Size, mechanism, wishes', 'Количество: {}': 'Quantity: {0}', 'Меньше: {}': 'Less: {0}', 'Больше: {}': 'More: {0}',
    'Убрать из корзины: {}': 'Remove from cart: {0}', 'Комментарий к позиции: {}': 'Comment on the line: {0}',
    'Все {} {} открыты в WhatsApp.': 'All {0} {1} have been opened in WhatsApp.', 'Отправлено: {} из {}. Нажмите ещё раз — следующая часть.': 'Sent: {0} of {1}. Press again for the next part.',
    'Заявка длинная — она уйдёт {} сообщениями. Отправьте их по очереди этой кнопкой.': 'The request is long — it will go as {0} messages. Send them one by one with this button.',
    'Открыть WhatsApp ещё раз': 'Open WhatsApp again', 'Отправить<span class="cart__send-tail"> заявку</span> в&nbsp;WhatsApp': 'Send<span class="cart__send-tail"> the request</span> via&nbsp;WhatsApp',
    'Открыть часть {} из&nbsp;{} ещё раз': 'Open part {0} of&nbsp;{1} again', 'Отправить часть {} из&nbsp;{}': 'Send part {0} of&nbsp;{1}',
    'Корзина: {}': 'Cart: {0}', 'Корзина, пусто': 'Cart, empty', 'Корзина очищена': 'Cart cleared', 'Вернуть': 'Undo', 'Корзина возвращена': 'Cart restored',
    // текст заявки (cart.js)
    'ткань — подобрать вместе': 'fabric — to choose together', ' — интересует': ' — interested', ' — {} шт.': ' — {0} pcs',
    '\n(ссылку на конфигурацию пришлю отдельно)': "\n(I'll send the configuration link separately)",
    'Имя: {}': 'Name: {0}', 'Город: {}': 'City: {0}', 'Комментарий: {}': 'Comment: {0}', '{} {} мебели': '{0} {1} of furniture', ' и ': ' and ', 'Итого: {}.': 'Total: {0}.',
    'Здравствуйте! Заявка с сайта RICCA DESIGNS:': 'Hello! Request from the RICCA DESIGNS website:', 'Рассчитайте, пожалуйста, стоимость.': 'Please quote the cost.',
    ' (часть 1 из §):': ' (part 1 of §):', 'Продолжение заявки с сайта RICCA DESIGNS (часть {} из §):\n': 'Continuation of the request from the RICCA DESIGNS website (part {0} of §):\n',
    'в следующих сообщениях (части {}–{})': 'in the next messages (parts {0}–{1})', 'в следующем сообщении': 'in the next message',
    '\n\nЕщё {} {} — {}.': '\n\n{0} more {1} — {2}.', '\n\nОкончание — {}.': '\n\nThe ending — {0}.',
    // множественное число: plural3 берёт ед. ч. (1) и род. п. мн. ч. (остальное)
    'коллекция': 'collection', 'коллекций': 'collections', 'образец': 'sample', 'образцов': 'samples', 'модель': 'model', 'моделей': 'models',
    'цвет': 'colour', 'цветов': 'colours', 'предмет': 'item', 'предметов': 'items', 'часть': 'part', 'частей': 'parts',
    'ткань': 'fabric', 'тканей': 'fabrics', 'позиция': 'line', 'позиций': 'lines', 'работа': 'work', 'работ': 'works',
  };

  /* ---------- Данные: названия работ, моделей, категорий и тканей ---------- */
  const WORK_TITLES = {
    'Банкетка': 'Bench', 'Двухцветная кровать и пуф': 'Two-tone bed and pouf', 'Диван Comfort mini': 'Comfort mini sofa', 'Диван KRAFT': 'KRAFT sofa',
    'Диван Klint': 'Klint sofa', 'Диван Soho': 'Soho sofa', 'Диван VIVALDI': 'VIVALDI sofa', 'Диван Денвер': 'Denver sofa', 'Компактный угловой диван': 'Compact corner sofa',
    'Кресло': 'Armchair', 'Кровать': 'Bed', 'Кровать Duo': 'Duo bed', 'Кровать LOFT': 'LOFT bed', 'Кровать Modena': 'Modena bed', 'Кровать NUBO': 'NUBO bed',
    'Кровать с двойным изголовьем': 'Bed with a double headboard', 'Кровать с мягким изголовьем': 'Bed with an upholstered headboard',
    'Кровать с округлым изголовьем': 'Bed with a rounded headboard', 'Кровать с панельным изголовьем': 'Bed with a panelled headboard', 'Минималистичная кровать': 'Minimalist bed',
    'Модульный диван': 'Modular sofa', 'Модульный диван ARCO': 'ARCO modular sofa', 'Модульный диван Bubble': 'Bubble modular sofa', 'Округлое кресло': 'Rounded armchair',
    'П-образный модульный диван': 'U-shaped modular sofa', 'Пара кресел': 'A pair of armchairs', 'Парящая кровать': 'Floating bed', 'Пуф на трёх ножках': 'Three-legged pouf',
    'Угловой диван': 'Corner sofa', 'Угловой диван на ножках': 'Corner sofa on legs', 'Угловой диван с пуфом': 'Corner sofa with a pouf', 'Угловой модульный диван': 'Corner modular sofa',
    // фото владельца, 26 ноября
    'Модульный диван со скруглённой спинкой': 'Modular sofa with a rounded back', 'Модульный диван с кушеткой': 'Modular sofa with a daybed', 'Прямой диван': 'Straight sofa',
    'Диван честерфилд': 'Chesterfield sofa', 'Кровать с мягким изголовьем и кресла': 'Bed with an upholstered headboard and armchairs', 'Стеновая панель и банкетка': 'Wall panel and bench',
    'Кровать с каретной стяжкой': 'Bed with a button-tufted headboard', 'Кровать и стеновые панели': 'Bed and wall panels', 'Кровать в букле и банкетка': 'Bouclé bed and bench',
    'Кровать с прямым изголовьем и банкетка': 'Bed with a straight headboard and bench', 'Кресла на поворотной опоре': 'Swivel armchairs',
  };
  // подписи работ: «букле, молочный», «букле и замша, молочный и рыжий» — по словам
  const WORDS = {
    'букле': 'bouclé', 'велюр': 'velour', 'шенилл': 'chenille', 'рогожка': 'hopsack', 'замша': 'suede', 'айвори': 'ivory', 'бежевый': 'beige', 'белый': 'white',
    'графитовый': 'graphite', 'молочный': 'milk white', 'кант': 'piping', 'горчичный': 'mustard', 'зелёный': 'green', 'изумрудный': 'emerald', 'мокко': 'mocha',
    'пудровый': 'powder pink', 'светло-серый': 'light grey', 'серо-бежевый': 'greige', 'светлый серо-бежевый': 'light greige', 'светло-бежевый': 'light beige',
    'слоновая кость': 'ivory', 'терракотовый': 'terracotta', 'рыжий': 'rust', 'округлый': 'rounded', 'раскладной': 'sofa bed', 'угловой': 'corner',
    'кожа': 'leather', 'чёрный': 'black', 'тёмно-синий': 'navy', 'серо-голубой': 'grey-blue',
  };
  const MODEL_SUBS = {
    'Высокое мягкое изголовье': 'Tall upholstered headboard', 'Двух- и трёхместный, есть с шезлонгом': 'Two- and three-seater, chaise option',
    'Двухсекционный или с шезлонгом · раскладной': 'Two-section or with a chaise · sofa bed', 'Модульный · прямой или угловой': 'Modular · straight or corner',
    'На круглых опорах или с механизмом': 'On round legs or with a mechanism', 'На массивных ножках': 'On solid legs', 'На низком цоколе': 'On a low plinth',
    'На ножках · белое букле': 'On legs · white bouclé', 'На опорах или на цоколе с механизмом': 'On legs or on a plinth with a mechanism', 'На тонких ножках': 'On slim legs',
    'На тонких ножках или с механизмом': 'On slim legs or with a mechanism', 'Округлое': 'Rounded', 'Округлое · песочная и меланжевая ткань': 'Rounded · sand and mélange fabric',
    'Округлое, на основании-диске': 'Rounded, on a disc base', 'Округлый · пыльно-розовый шенилл': 'Rounded · dusty pink chenille', 'Подлокотники-валики': 'Bolster armrests',
    'Прямой': 'Straight', 'Прямой · два размера': 'Straight · two sizes', 'Прямой · раскладной': 'Straight · sofa bed', 'С подъёмным механизмом': 'With a lift-up mechanism',
    'С подъёмным механизмом или без': 'With or without a lift-up mechanism', 'С шезлонгом или прямой': 'With a chaise or straight', 'Прямой, с шезлонгом или угловой': 'Straight, with a chaise or as a corner sofa',
    // новые модели 14 октября
    'Модульный · низкий, с шезлонгом': 'Modular · low, with a chaise', 'Угловой · на чёрных ножках': 'Corner · on black legs',
    'Модульный · с шезлонгом, букле': 'Modular · with a chaise, bouclé', 'Округлый · из трёх секций': 'Rounded · three sections',
    'Прямой · на металлической базе': 'Straight · on a metal base', 'Прямой · раскладной, с подголовниками': 'Straight · sofa bed, with headrests',
    'Угловой · раскладной': 'Corner · sofa bed', 'С поясничной подушкой · на металлической базе': 'With a lumbar cushion · on a metal base',
    'На тонких ножках · велюр': 'On slim legs · velour', 'С высокой спинкой · меланжевое букле': 'With a tall back · mélange bouclé',
    'Округлое · на основании-диске, букле': 'Rounded · on a disc base, bouclé', 'Мягкое основание · низкое изголовье': 'Upholstered base · low headboard',
    'Угловой · на конусных ножках': 'Corner · on tapered legs', 'Мягкое основание · присборенная обивка': 'Upholstered base · gathered upholstery',
    'Тонкое изголовье с кантом · на металлических ножках': 'Slim piped headboard · on metal legs', 'Обволакивающее изголовье · цоколь': 'Wraparound headboard · plinth',
    'Скруглённое изголовье · кожа': 'Rounded headboard · leather', 'Букле · на высоких металлических ножках': 'Bouclé · on tall metal legs',
    'Модульный · угловой, со столиком': 'Modular · corner, with a side table', 'Кушетка · модуль без спинки': 'Daybed · backless module',
    'Модульный · скруглённые секции': 'Modular · rounded sections', 'Угловой · на подиуме': 'Corner · on a plinth', 'Радиусный · на подиуме': 'Curved · on a plinth', 'С валиком · на деревянной раме': 'With a bolster · on a wooden frame', 'Двухсекционный · гранёные боковины': 'Two sections · faceted sides', 'Угловой · с контрастным кантом': 'Corner · with contrast piping', 'Модульный · простёганный': 'Modular · quilted', 'Мягкая · на круглых опорах': 'Upholstered · on round feet', 'На двух рамах-опорах': 'On two frame supports', 'Изголовье волной · на низком основании': 'Wave-shaped headboard · on a low base', 'Круглый · разной высоты': 'Round · in different heights', 'Широкое · с круглой подушкой': 'Wide · with a round cushion', 'Высокое изголовье · широкие боковины': 'Tall headboard · wide side panels', 'На металлической раме': 'On a metal frame', 'Низкая · прямое изголовье': 'Low · straight headboard', 'Овальный · с кантом': 'Oval · with piping', 'Круглый · кант крест-накрест': 'Round · cross piping', 'Наклонное изголовье · кожа и ткань': 'Slanted headboard · leather and fabric', 'Двухместный · на металлической раме': 'Two-seater · on a metal frame', 'Низкий · спинка из валиков': 'Low · bolster back', 'Двухместный · спинка из двух подушек': 'Two-seater · two-cushion back', 'Низкое · округлая спинка': 'Low · rounded back', 'С высокой спинкой · на деревянных ножках': 'High back · on wooden legs', 'Простёганная · на цоколе': 'Channel-stitched · on a plinth', 'Двухместный · с высокой спинкой': 'Two-seater · high back', 'Изголовье из двух подушек · «гусиная лапка»': 'Two-cushion headboard · houndstooth', 'Округлое · из трёх объёмов': 'Rounded · three volumes', 'Квадратный · на металлическом основании': 'Square · on a metal base', 'Низкое · на деревянных ножках': 'Low · on wooden legs', 'Изголовье-подушка · кожаная рама': 'Cushion headboard · leather frame',
    'Модульный · шерпа': 'Modular · sherpa', 'Скруглённый край · на конусных ножках': 'Rounded end · on tapered legs',
    'Угловой · округлая секция и кушетка': 'Corner · rounded section and daybed', 'Широкое · букле, на металлических ножках': 'Wide · bouclé, on metal legs',
    'Модульный · с валиками, дугой или прямой': 'Modular · with bolsters, curved or straight', 'Прямой · двухместный, на чёрных ножках': 'Straight · two-seater, on black legs',
    'С кантом · на тонких металлических ножках': 'Piped · on slim metal legs',
    'Прямой · трёхместный, кожаный корпус': 'Straight · three-seater, leather body',
  };
  const CAT_LABELS = { 'Диваны': 'Sofas', 'Кровати': 'Beds', 'Кресла': 'Armchairs', 'Пуфы и банкетки': 'Poufs and benches', 'Стулья': 'Chairs', 'Столы': 'Tables', 'Наши работы': 'Our works', 'Ткани': 'Fabrics', 'Матрасы ELUNA': 'ELUNA mattresses' };
  const CAT_DESCS = { 'Пуфы, банкетки, под размер комнаты': 'Poufs and benches, sized to your room',
    'Прямые, угловые, модульные, раскладные': 'Straight, corner, modular, sofa beds', 'С подъёмным механизмом и без': 'With or without a lift-up mechanism',
    'Для отдыха: округлые, на цоколе': 'Lounge: rounded, on a plinth', 'Реальные изделия ателье': 'Real pieces by the atelier', 'Велюр, букле, шенилл': 'Velour, bouclé, chenille',
    'Ортопедические — на сайте ELUNA': 'Orthopaedic, on their own website',
  };
  const FAB_TYPES = { 'Эксклюзивные': 'Exclusive', 'Велюр': 'Velour', 'Букле': 'Bouclé', 'Шенилл': 'Chenille', 'Рогожка': 'Hopsack', 'Жаккард': 'Jacquard', 'Мех': 'Faux fur', 'Замша': 'Suede', 'Экокожа': 'Faux leather',
    'САМБИЯ': 'SAMBIA', 'ФАНТАСТИКА': 'FANTASTIKA', 'МАРМЕЛАД': 'MARMELAD' };   // типы и кириллические названия коллекций
  const FAB_KINDS = {
    'букле': 'bouclé', 'велюр': 'velour', 'велюр в рубчик': 'ribbed velour', 'искусственная замша': 'faux suede', 'микровелюр': 'microvelour',
    'микровелюр с муаром': 'microvelour with moiré', 'шенилл': 'chenille',
    'рогожка': 'hopsack', 'мех': 'faux fur', 'искусственный мех': 'faux fur', 'микрошенилл': 'microchenille', 'трикотажный велюр': 'knitted velour', 'жаккард': 'jacquard', 'микровелюр стёганый': 'quilted microvelour', '«гусиная лапка»': 'houndstooth',
    'экокожа': 'faux leather', 'зернистая': 'grained', 'гладкая': 'smooth', 'винтаж': 'vintage',
  };
  const COLOURS = { 'Серый меланж': 'Grey mélange', 'Графит': 'Graphite', 'Тёмно-зелёный': 'Dark green', 'Молочный': 'Milk white', 'Серо-бежевый': 'Greige',
    'Медный меланж': 'Copper mélange', 'Чёрно-бежевая полоса': 'Black and beige stripe', 'Светло-серый меланж': 'Light grey mélange', 'Тёмно-синий': 'Navy',
    'Серо-голубой меланж': 'Grey-blue mélange', 'Льняной': 'Linen', 'Дымчатый с розовой нитью': 'Smoky with pink thread', 'Песочный с белой нитью': 'Sand with white thread',
    'Серый твид': 'Grey tweed', 'Белый с чёрными пятнами': 'White with black spots', 'Чёрно-белый узор': 'Black and white pattern', 'Оливковый с розовым': 'Olive with pink',
    'Чёрный с белыми пятнами': 'Black with white spots', 'Пыльная роза': 'Dusty rose', 'Графит с молочным': 'Graphite with milk', 'Кремовый': 'Cream', 'Терракотовый': 'Terracotta', 'Морская волна': 'Teal', 'Чёрный': 'Black',
    'Красная': 'Red', 'Сливочная': 'Cream', 'Мокко': 'Mocha', 'Бордо': 'Burgundy', 'Коралловая': 'Coral', 'Оранжевая': 'Orange', 'Белая': 'White',
    'Бежевая, гладкая': 'Beige, smooth', 'Слоновая кость, гладкая': 'Ivory, smooth', 'Графит, винтаж': 'Graphite, vintage', 'Крем, винтаж': 'Cream, vintage' };   // цвета коллекции RICCA
  const sub = (s) => String(s || '').split(', ').map((p) => p.split(' и ').map((w) => WORDS[w] || w).join(' and ')).join(', ');
  const modelTitle = (t) => {
    const m = /^(Диван|Кресло|Кровать|Пуф|Банкетка|Кушетка) (.+)$/.exec(t || '');
    if (!m) return WORK_TITLES[t] || t;
    const kind = { 'Диван': 'sofa', 'Кресло': 'armchair', 'Кровать': 'bed', 'Пуф': 'pouf', 'Банкетка': 'bench', 'Кушетка': 'daybed' }[m[1]];
    const no = /^№\s*(\d+)$/.exec(m[2]);
    return no ? `${kind.replace(/^./, (c) => c.toUpperCase())} No. ${no[1]}` : `${m[2]} ${kind}`;
  };
  const FACTS = { 'хлопок 30 %, полиуретан 70 %': 'cotton 30 %, polyurethane 70 %', 'морозостойкость −20 °C': 'frost-resistant to −20 °C', 'для вакуумной упаковки': 'suitable for vacuum packing', 'чистка: мыльный раствор': 'cleaning: soapy water', 'чистка: сухая': 'cleaning: dry only',
    'водоотталкивающая пропитка': 'water-repellent finish', 'легко чистится': 'easy to clean', 'антикоготь': 'claw-resistant', 'не выгорает': 'fade-resistant' };
  const fact = (f) => FACTS[String(f)] || String(f).replace(/^(\d[\d ]*) циклов$/, '$1 cycles').replace(/г\/м\.п\./, 'g/lm').replace(/г\/м²/, 'g/m²')
    .replace(/^ширина (\d+) см$/, 'width $1 cm').replace(/^плотность /, 'density ').replace(/^состав: /, 'composition: ');

  (window.RICCA_WORKS || []).forEach((w) => { if (!w) return; w.title = WORK_TITLES[w.title] || w.title; w.sub = sub(w.sub); });
  (window.RICCA_MODELS || []).forEach((w) => { if (!w) return; w.title = modelTitle(w.title); w.sub = MODEL_SUBS[w.sub] || sub(w.sub); });
  /* модели каталога (подписи под фото в конструкторе /en/configurator) */
  (window.RICCA_CATALOG || []).forEach((m) => { if (m && m.subtitle) m.subtitle = MODEL_SUBS[m.subtitle] || sub(m.subtitle); });
  Object.values(window.RICCA_CATALOG_CATEGORIES || {}).forEach((c) => { if (!c) return; c.label = CAT_LABELS[c.label] || c.label; if (c.desc) c.desc = CAT_DESCS[c.desc] || c.desc; });
  (((window.RICCA_FABRIC_LIBRARY || {}).types) || []).forEach((t) => {
    if (!t) return;
    t.title = FAB_TYPES[t.title] || t.title;
    (t.collections || []).forEach((c) => {
      c.title = FAB_TYPES[c.title] || c.title;
      if (c.kind) c.kind = c.kind.split(': ').map((k) => k.split(', ').map((w) => FAB_KINDS[w] || w).join(', ')).join(': ');
      if (c.totalNote) c.totalNote = 'More than 200 collections and 5,000 colours — in the showroom';
      if (Array.isArray(c.facts)) c.facts = c.facts.map(fact);
      (c.colours || []).forEach((k) => { k.name = COLOURS[k.name] || k.name; });
    });
  });
  document.documentElement.lang = 'en';
})();
