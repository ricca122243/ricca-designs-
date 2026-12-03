/*
 * ФОТО — ТОЛЬКО ОФИЦИАЛЬНЫЕ, С САЙТОВ ПОСТАВЩИКОВ (img/fabrics/official/<коллекция>/; собирает tools/media-v3/build-fabrics-data.py).
 * Крупные планы и фото «в изделии» поставщика сюда не выводятся (на части — названия поставщика, люди, чужие интерьеры).
 * Код цвета (code) — как у поставщика.
 *
 * RICCA DESIGNS — ткани для раздела «Ткани» (только самые ходовые коллекции). Тот же файл читает конструктор 3D.
 *
 * Как показывается на сайте (js/site.js, экран «Ткани»): у каждой коллекции ОДНО большое квадратное фото выбранного цвета
 * (src900; если его нет — src450) и круглые кнопки цветов (заливка — hex). Номер цвета N — его место в списке colours
 * (первый = 1): на нём держатся ссылки #fabric-<id>-<N>, строки корзины и конструктор (configurator.html#f=<id>:<N>).
 *
 * Как устроено:
 *   types        — типы ткани (Эксклюзивные, Велюр, Букле, Шенилл, Рогожка, Жаккард, Мех, Замша, Экокожа), в том порядке, в каком они идут на сайте.
 *                  Новые коллекции добавляет tools/media-v3/fabrics-add.py (список и порядок — tools/media-v3/fabrics-new.json).
 *   collections  — коллекции внутри типа. У каждой:
 *     id       — короткое латинское имя (без пробелов), title — название коллекции,
 *     kind     — одна строка о материале («микровелюр», «букле»…),
 *     facts    — 2–3 коротких факта (до 8 слов), ТОЛЬКО то, что напечатано на карточке образца,
 *     texture  — простое фото ткани без надписей (сейчас — первый цвет коллекции) или null; на экране «Ткани» не показывается,
 *     colours  — цвета: name (простое русское название, без повторов в коллекции), finish — поверхность (только у экокожи),
 *                src900 — ГЛАВНОЕ фото, квадрат 900 × 900 (большое фото коллекции),
 *                src450 — квадрат 450 × 450 (запасное большое фото; образец в конструкторе),
 *                src240 — квадрат 240 × 240 (миниатюра в корзине и в конструкторе),
 *                strip — полоса (если есть; сайтом не используется),
 *                hex — цвет кнопки и подложки, пока грузится фото.
 *                code — (необязательно) код цвета поставщика, например «12» или «Milk 02»: виден рядом с названием цвета,
 *                       идёт в текст WhatsApp и в корзину. Название поставщика сюда не пишем.
 *
 * Как заменить фото (например, на качественные снимки поставщика) — без правки кода:
 *   1. Сделайте из снимка квадрат (обрезка по центру, ткань без рамок и подписей) и сохраните три размера .webp:
 *      1400 × 1400 (качество 90 — максимум, не уменьшать), 450 × 450 и 240 × 240 — например, img/fabrics/official/<коллекция>/<код>-1200.webp, …-600.webp, …-160.webp (их делает tools/media-v3/official-fabrics.py).
 *      Можно положить файлы поверх старых с теми же именами — тогда этот файл менять не нужно вовсе.
 *   2. Если имена новые — у нужного цвета поменяйте src900, src450 и src240 (больше ничего).
 *   3. Если цвет на новом фото заметно другой — поправьте hex (средний цвет фото, например «#d8d2c6»).
 *   4. Не меняйте порядок цветов и не вставляйте цвет в середину: N в старых ссылках и в корзинах покупателей укажет
 *      на другой цвет. Новый цвет — в конец списка коллекции.
 *   5. Обновите страницу и пролистайте цвета кнопками — каждое фото должно открыться.
 *
 * Как добавить коллекцию:
 *   1. Положите квадратные образцы в img/fabrics/<тип>/<коллекция>/: 01-molochnyy.webp (900×900),
 *      01-molochnyy-450.webp (450×450) и 01-molochnyy-240.webp (240×240).
 *   2. Скопируйте блок любой коллекции ниже (от «{» до «}»), вставьте в нужный тип и поменяйте
 *      id, title, kind, facts, texture и список colours (пути к файлам, названия и hex цветов).
 *   3. Цвета — в порядке карточки поставщика (или светлые → тёмные → цветные). Кнопки переносятся в несколько рядов, так что
 *      полный список коллекции помещается. По умолчанию показывается первый цвет, у которого есть src900.
 *   4. Названия поставщиков и фабрики на сайт не пишем; рекламные слова с карточки — тоже не пишем,
 *      только цифры и проверяемые факты (циклы, плотность, уход).
 *   5. Сохраните файл и обновите страницу — проверьте, что все фото открываются.
 * Убрать коллекцию — удалите её блок целиком (вместе с запятой). Убрать цвет из середины — лучше не надо (см. п. 4 выше).
 */
window.RICCA_FABRIC_LIBRARY = {
  "types": [
    {
      "id": "exclusive",
      "title": "Эксклюзивные",
      "collections": [
        {
          "id": "exclusive",
          "title": "RICCA EXCLUSIVE",
          "kind": "букле",
          "facts": [],
          "texture": "img/fabrics/exclusive/01-1200.webp",
          "colours": [
            {
              "name": "Графит с молочным",
              "src900": "img/fabrics/exclusive/01-1200.webp",
              "src450": "img/fabrics/exclusive/01-600.webp",
              "src240": "img/fabrics/exclusive/01-160.webp",
              "hex": "#696662"
            },
            {
              "name": "Кремовый",
              "src900": "img/fabrics/exclusive/02-1200.webp",
              "src450": "img/fabrics/exclusive/02-600.webp",
              "src240": "img/fabrics/exclusive/02-160.webp",
              "hex": "#9d8f81"
            },
            {
              "name": "Терракотовый",
              "src900": "img/fabrics/exclusive/03-1200.webp",
              "src450": "img/fabrics/exclusive/03-600.webp",
              "src240": "img/fabrics/exclusive/03-160.webp",
              "hex": "#cf502e"
            }
          ]
        }
      ]
    },
    {
      "id": "velur",
      "title": "Велюр",
      "collections": [
        {
          "id": "ricca-velour",
          "title": "RICCA VELOUR",
          "kind": "велюр",
          "facts": [],
          "texture": "img/fabrics/ricca-velour/01-1200.webp",
          "colours": [
            {
              "name": "Пыльная роза",
              "src900": "img/fabrics/ricca-velour/01-1200.webp",
              "src450": "img/fabrics/ricca-velour/01-600.webp",
              "src240": "img/fabrics/ricca-velour/01-160.webp",
              "hex": "#996160"
            },
            {
              "name": "Морская волна",
              "src900": "img/fabrics/ricca-velour/02-1200.webp",
              "src450": "img/fabrics/ricca-velour/02-600.webp",
              "src240": "img/fabrics/ricca-velour/02-160.webp",
              "hex": "#597781"
            },
            {
              "name": "Чёрный",
              "src900": "img/fabrics/ricca-velour/03-1200.webp",
              "src450": "img/fabrics/ricca-velour/03-600.webp",
              "src240": "img/fabrics/ricca-velour/03-160.webp",
              "hex": "#212322"
            }
          ]
        },
        {
          "id": "alba",
          "title": "ALBA",
          "kind": "микровелюр",
          "facts": [
            "90 000 циклов",
            "480 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/alba/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/alba/01-1200.webp",
              "src450": "img/fabrics/official/alba/01-600.webp",
              "src240": "img/fabrics/official/alba/01-160.webp",
              "hex": "#b9b2a6"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/alba/02-1200.webp",
              "src450": "img/fabrics/official/alba/02-600.webp",
              "src240": "img/fabrics/official/alba/02-160.webp",
              "hex": "#ada291"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/alba/03-1200.webp",
              "src450": "img/fabrics/official/alba/03-600.webp",
              "src240": "img/fabrics/official/alba/03-160.webp",
              "hex": "#a9a49c"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/alba/04-1200.webp",
              "src450": "img/fabrics/official/alba/04-600.webp",
              "src240": "img/fabrics/official/alba/04-160.webp",
              "hex": "#868687"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/alba/05-1200.webp",
              "src450": "img/fabrics/official/alba/05-600.webp",
              "src240": "img/fabrics/official/alba/05-160.webp",
              "hex": "#6b6c6e"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/alba/06-1200.webp",
              "src450": "img/fabrics/official/alba/06-600.webp",
              "src240": "img/fabrics/official/alba/06-160.webp",
              "hex": "#3f3f3f"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/alba/07-1200.webp",
              "src450": "img/fabrics/official/alba/07-600.webp",
              "src240": "img/fabrics/official/alba/07-160.webp",
              "hex": "#493c33"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/alba/08-1200.webp",
              "src450": "img/fabrics/official/alba/08-600.webp",
              "src240": "img/fabrics/official/alba/08-160.webp",
              "hex": "#413a36"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/alba/09-1200.webp",
              "src450": "img/fabrics/official/alba/09-600.webp",
              "src240": "img/fabrics/official/alba/09-160.webp",
              "hex": "#9b792e"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/alba/10-1200.webp",
              "src450": "img/fabrics/official/alba/10-600.webp",
              "src240": "img/fabrics/official/alba/10-160.webp",
              "hex": "#284949"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/alba/11-1200.webp",
              "src450": "img/fabrics/official/alba/11-600.webp",
              "src240": "img/fabrics/official/alba/11-160.webp",
              "hex": "#27454b"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/alba/12-1200.webp",
              "src450": "img/fabrics/official/alba/12-600.webp",
              "src240": "img/fabrics/official/alba/12-160.webp",
              "hex": "#dad4c7"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/alba/13-1200.webp",
              "src450": "img/fabrics/official/alba/13-600.webp",
              "src240": "img/fabrics/official/alba/13-160.webp",
              "hex": "#d0c8b6"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/alba/14-1200.webp",
              "src450": "img/fabrics/official/alba/14-600.webp",
              "src240": "img/fabrics/official/alba/14-160.webp",
              "hex": "#d4bfa5"
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/alba/15-1200.webp",
              "src450": "img/fabrics/official/alba/15-600.webp",
              "src240": "img/fabrics/official/alba/15-160.webp",
              "hex": "#c0af98"
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/alba/16-1200.webp",
              "src450": "img/fabrics/official/alba/16-600.webp",
              "src240": "img/fabrics/official/alba/16-160.webp",
              "hex": "#8b8671"
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/alba/17-1200.webp",
              "src450": "img/fabrics/official/alba/17-600.webp",
              "src240": "img/fabrics/official/alba/17-160.webp",
              "hex": "#474c3d"
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/alba/18-1200.webp",
              "src450": "img/fabrics/official/alba/18-600.webp",
              "src240": "img/fabrics/official/alba/18-160.webp",
              "hex": "#855237"
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/alba/19-1200.webp",
              "src450": "img/fabrics/official/alba/19-600.webp",
              "src240": "img/fabrics/official/alba/19-160.webp",
              "hex": "#693831"
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/alba/20-1200.webp",
              "src450": "img/fabrics/official/alba/20-600.webp",
              "src240": "img/fabrics/official/alba/20-160.webp",
              "hex": "#76282d"
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/alba/21-1200.webp",
              "src450": "img/fabrics/official/alba/21-600.webp",
              "src240": "img/fabrics/official/alba/21-160.webp",
              "hex": "#a27572"
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/alba/22-1200.webp",
              "src450": "img/fabrics/official/alba/22-600.webp",
              "src240": "img/fabrics/official/alba/22-160.webp",
              "hex": "#6f5c53"
            }
          ]
        },
        {
          "id": "torrens-plain",
          "title": "TORRENS PLAIN",
          "kind": "микровелюр",
          "facts": [
            "190 000 циклов",
            "650 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/torrens-plain/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/torrens-plain/01-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/01-600.webp",
              "src240": "img/fabrics/official/torrens-plain/01-160.webp",
              "hex": "#dfdbd1"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/torrens-plain/02-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/02-600.webp",
              "src240": "img/fabrics/official/torrens-plain/02-160.webp",
              "hex": "#bfb9af"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/torrens-plain/03-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/03-600.webp",
              "src240": "img/fabrics/official/torrens-plain/03-160.webp",
              "hex": "#b7afa2"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/torrens-plain/04-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/04-600.webp",
              "src240": "img/fabrics/official/torrens-plain/04-160.webp",
              "hex": "#93887c"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/torrens-plain/05-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/05-600.webp",
              "src240": "img/fabrics/official/torrens-plain/05-160.webp",
              "hex": "#7b6e60"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/torrens-plain/06-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/06-600.webp",
              "src240": "img/fabrics/official/torrens-plain/06-160.webp",
              "hex": "#654743"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/torrens-plain/07-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/07-600.webp",
              "src240": "img/fabrics/official/torrens-plain/07-160.webp",
              "hex": "#5a5948"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/torrens-plain/08-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/08-600.webp",
              "src240": "img/fabrics/official/torrens-plain/08-160.webp",
              "hex": "#868888"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/torrens-plain/09-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/09-600.webp",
              "src240": "img/fabrics/official/torrens-plain/09-160.webp",
              "hex": "#afaba4"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/torrens-plain/10-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/10-600.webp",
              "src240": "img/fabrics/official/torrens-plain/10-160.webp",
              "hex": "#aea7a1"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/torrens-plain/11-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/11-600.webp",
              "src240": "img/fabrics/official/torrens-plain/11-160.webp",
              "hex": "#656360"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/torrens-plain/12-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/12-600.webp",
              "src240": "img/fabrics/official/torrens-plain/12-160.webp",
              "hex": "#625b58"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/torrens-plain/13-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/13-600.webp",
              "src240": "img/fabrics/official/torrens-plain/13-160.webp",
              "hex": "#474b50"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/torrens-plain/14-1200.webp",
              "src450": "img/fabrics/official/torrens-plain/14-600.webp",
              "src240": "img/fabrics/official/torrens-plain/14-160.webp",
              "hex": "#7b8f9d"
            }
          ]
        },
        {
          "id": "torrens",
          "title": "TORRENS",
          "kind": "микровелюр с муаром",
          "facts": [
            "190 000 циклов",
            "650 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/torrens/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/torrens/01-1200.webp",
              "src450": "img/fabrics/official/torrens/01-600.webp",
              "src240": "img/fabrics/official/torrens/01-160.webp",
              "hex": "#e0ddd6"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/torrens/02-1200.webp",
              "src450": "img/fabrics/official/torrens/02-600.webp",
              "src240": "img/fabrics/official/torrens/02-160.webp",
              "hex": "#c6c0b5"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/torrens/03-1200.webp",
              "src450": "img/fabrics/official/torrens/03-600.webp",
              "src240": "img/fabrics/official/torrens/03-160.webp",
              "hex": "#ada598"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/torrens/04-1200.webp",
              "src450": "img/fabrics/official/torrens/04-600.webp",
              "src240": "img/fabrics/official/torrens/04-160.webp",
              "hex": "#8e8377"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/torrens/05-1200.webp",
              "src450": "img/fabrics/official/torrens/05-600.webp",
              "src240": "img/fabrics/official/torrens/05-160.webp",
              "hex": "#847668"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/torrens/06-1200.webp",
              "src450": "img/fabrics/official/torrens/06-600.webp",
              "src240": "img/fabrics/official/torrens/06-160.webp",
              "hex": "#6d4e4b"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/torrens/07-1200.webp",
              "src450": "img/fabrics/official/torrens/07-600.webp",
              "src240": "img/fabrics/official/torrens/07-160.webp",
              "hex": "#5b5c4d"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/torrens/08-1200.webp",
              "src450": "img/fabrics/official/torrens/08-600.webp",
              "src240": "img/fabrics/official/torrens/08-160.webp",
              "hex": "#8a8e90"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/torrens/09-1200.webp",
              "src450": "img/fabrics/official/torrens/09-600.webp",
              "src240": "img/fabrics/official/torrens/09-160.webp",
              "hex": "#b3aea7"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/torrens/10-1200.webp",
              "src450": "img/fabrics/official/torrens/10-600.webp",
              "src240": "img/fabrics/official/torrens/10-160.webp",
              "hex": "#b1aaa2"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/torrens/11-1200.webp",
              "src450": "img/fabrics/official/torrens/11-600.webp",
              "src240": "img/fabrics/official/torrens/11-160.webp",
              "hex": "#696865"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/torrens/12-1200.webp",
              "src450": "img/fabrics/official/torrens/12-600.webp",
              "src240": "img/fabrics/official/torrens/12-160.webp",
              "hex": "#67615e"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/torrens/13-1200.webp",
              "src450": "img/fabrics/official/torrens/13-600.webp",
              "src240": "img/fabrics/official/torrens/13-160.webp",
              "hex": "#41474c"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/torrens/14-1200.webp",
              "src450": "img/fabrics/official/torrens/14-600.webp",
              "src240": "img/fabrics/official/torrens/14-160.webp",
              "hex": "#798e9c"
            }
          ]
        },
        {
          "id": "eclipse",
          "title": "ECLIPSE",
          "kind": "велюр",
          "facts": [
            "75 000 циклов",
            "427 г/м²",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/eclipse/100-1200.webp",
          "colours": [
            {
              "name": "№ 100",
              "src900": "img/fabrics/official/eclipse/100-1200.webp",
              "src450": "img/fabrics/official/eclipse/100-600.webp",
              "src240": "img/fabrics/official/eclipse/100-160.webp",
              "hex": "#dddbd6"
            },
            {
              "name": "№ 150",
              "src900": "img/fabrics/official/eclipse/150-1200.webp",
              "src450": "img/fabrics/official/eclipse/150-600.webp",
              "src240": "img/fabrics/official/eclipse/150-160.webp",
              "hex": "#d1c1a9"
            },
            {
              "name": "№ 290",
              "src900": "img/fabrics/official/eclipse/290-1200.webp",
              "src450": "img/fabrics/official/eclipse/290-600.webp",
              "src240": "img/fabrics/official/eclipse/290-160.webp",
              "hex": "#9d8f83"
            },
            {
              "name": "№ 520",
              "src900": "img/fabrics/official/eclipse/520-1200.webp",
              "src450": "img/fabrics/official/eclipse/520-600.webp",
              "src240": "img/fabrics/official/eclipse/520-160.webp",
              "hex": "#cc964a"
            },
            {
              "name": "№ 690",
              "src900": "img/fabrics/official/eclipse/690-1200.webp",
              "src450": "img/fabrics/official/eclipse/690-600.webp",
              "src240": "img/fabrics/official/eclipse/690-160.webp",
              "hex": "#bacdc5"
            },
            {
              "name": "№ 694",
              "src900": "img/fabrics/official/eclipse/694-1200.webp",
              "src450": "img/fabrics/official/eclipse/694-600.webp",
              "src240": "img/fabrics/official/eclipse/694-160.webp",
              "hex": "#697b63"
            },
            {
              "name": "№ 795",
              "src900": "img/fabrics/official/eclipse/795-1200.webp",
              "src450": "img/fabrics/official/eclipse/795-600.webp",
              "src240": "img/fabrics/official/eclipse/795-160.webp",
              "hex": "#426179"
            },
            {
              "name": "№ 924",
              "src900": "img/fabrics/official/eclipse/924-1200.webp",
              "src450": "img/fabrics/official/eclipse/924-600.webp",
              "src240": "img/fabrics/official/eclipse/924-160.webp",
              "hex": "#a1988d"
            },
            {
              "name": "№ 986",
              "src900": "img/fabrics/official/eclipse/986-1200.webp",
              "src450": "img/fabrics/official/eclipse/986-600.webp",
              "src240": "img/fabrics/official/eclipse/986-160.webp",
              "hex": "#696869"
            },
            {
              "name": "№ 990",
              "src900": "img/fabrics/official/eclipse/990-1200.webp",
              "src450": "img/fabrics/official/eclipse/990-600.webp",
              "src240": "img/fabrics/official/eclipse/990-160.webp",
              "hex": "#c0bfc0"
            },
            {
              "name": "№ 993",
              "src900": "img/fabrics/official/eclipse/993-1200.webp",
              "src450": "img/fabrics/official/eclipse/993-600.webp",
              "src240": "img/fabrics/official/eclipse/993-160.webp",
              "hex": "#939390"
            }
          ]
        },
        {
          "id": "beauty",
          "title": "BEAUTY",
          "kind": "велюр в рубчик",
          "facts": [
            "100 000 циклов",
            "320 г/м²",
            "для вакуумной упаковки"
          ],
          "texture": "img/fabrics/official/beauty/012-1200.webp",
          "colours": [
            {
              "name": "№ 012",
              "src900": "img/fabrics/official/beauty/012-1200.webp",
              "src450": "img/fabrics/official/beauty/012-600.webp",
              "src240": "img/fabrics/official/beauty/012-160.webp",
              "hex": "#a1a09f"
            },
            {
              "name": "№ 007",
              "src900": "img/fabrics/official/beauty/007-1200.webp",
              "src450": "img/fabrics/official/beauty/007-600.webp",
              "src240": "img/fabrics/official/beauty/007-160.webp",
              "hex": "#c5bfb5"
            },
            {
              "name": "№ 003",
              "src900": "img/fabrics/official/beauty/003-1200.webp",
              "src450": "img/fabrics/official/beauty/003-600.webp",
              "src240": "img/fabrics/official/beauty/003-160.webp",
              "hex": "#ccbfae"
            },
            {
              "name": "№ 013",
              "src900": "img/fabrics/official/beauty/013-1200.webp",
              "src450": "img/fabrics/official/beauty/013-600.webp",
              "src240": "img/fabrics/official/beauty/013-160.webp",
              "hex": "#a09287"
            },
            {
              "name": "№ 014",
              "src900": "img/fabrics/official/beauty/014-1200.webp",
              "src450": "img/fabrics/official/beauty/014-600.webp",
              "src240": "img/fabrics/official/beauty/014-160.webp",
              "hex": "#736051"
            },
            {
              "name": "№ 006",
              "src900": "img/fabrics/official/beauty/006-1200.webp",
              "src450": "img/fabrics/official/beauty/006-600.webp",
              "src240": "img/fabrics/official/beauty/006-160.webp",
              "hex": "#a39787"
            },
            {
              "name": "№ 016",
              "src900": "img/fabrics/official/beauty/016-1200.webp",
              "src450": "img/fabrics/official/beauty/016-600.webp",
              "src240": "img/fabrics/official/beauty/016-160.webp",
              "hex": "#60321b"
            },
            {
              "name": "№ 015",
              "src900": "img/fabrics/official/beauty/015-1200.webp",
              "src450": "img/fabrics/official/beauty/015-600.webp",
              "src240": "img/fabrics/official/beauty/015-160.webp",
              "hex": "#273852"
            },
            {
              "name": "№ 004",
              "src900": "img/fabrics/official/beauty/004-1200.webp",
              "src450": "img/fabrics/official/beauty/004-600.webp",
              "src240": "img/fabrics/official/beauty/004-160.webp",
              "hex": "#a0a0a2"
            },
            {
              "name": "№ 008",
              "src900": "img/fabrics/official/beauty/008-1200.webp",
              "src450": "img/fabrics/official/beauty/008-600.webp",
              "src240": "img/fabrics/official/beauty/008-160.webp",
              "hex": "#888883"
            },
            {
              "name": "№ 017",
              "src900": "img/fabrics/official/beauty/017-1200.webp",
              "src450": "img/fabrics/official/beauty/017-600.webp",
              "src240": "img/fabrics/official/beauty/017-160.webp",
              "hex": "#6a6e62"
            },
            {
              "name": "№ 002",
              "src900": "img/fabrics/official/beauty/002-1200.webp",
              "src450": "img/fabrics/official/beauty/002-600.webp",
              "src240": "img/fabrics/official/beauty/002-160.webp",
              "hex": "#223b35"
            },
            {
              "name": "№ 009",
              "src900": "img/fabrics/official/beauty/009-1200.webp",
              "src450": "img/fabrics/official/beauty/009-600.webp",
              "src240": "img/fabrics/official/beauty/009-160.webp",
              "hex": "#726f6a"
            },
            {
              "name": "№ 005",
              "src900": "img/fabrics/official/beauty/005-1200.webp",
              "src450": "img/fabrics/official/beauty/005-600.webp",
              "src240": "img/fabrics/official/beauty/005-160.webp",
              "hex": "#625c5a"
            },
            {
              "name": "№ 010",
              "src900": "img/fabrics/official/beauty/010-1200.webp",
              "src450": "img/fabrics/official/beauty/010-600.webp",
              "src240": "img/fabrics/official/beauty/010-160.webp",
              "hex": "#2a2c30"
            },
            {
              "name": "№ 018",
              "src900": "img/fabrics/official/beauty/018-1200.webp",
              "src450": "img/fabrics/official/beauty/018-600.webp",
              "src240": "img/fabrics/official/beauty/018-160.webp",
              "hex": "#1a1d20"
            }
          ]
        },
        {
          "id": "borneo",
          "title": "BORNEO",
          "kind": "микровелюр",
          "facts": [
            "100 000 циклов",
            "500 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/borneo/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/borneo/01-1200.webp",
              "src450": "img/fabrics/official/borneo/01-600.webp",
              "src240": "img/fabrics/official/borneo/01-160.webp",
              "hex": "#bfbabb",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/borneo/02-1200.webp",
              "src450": "img/fabrics/official/borneo/02-600.webp",
              "src240": "img/fabrics/official/borneo/02-160.webp",
              "hex": "#e4dfdb",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/borneo/03-1200.webp",
              "src450": "img/fabrics/official/borneo/03-600.webp",
              "src240": "img/fabrics/official/borneo/03-160.webp",
              "hex": "#d7cfcb",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/borneo/04-1200.webp",
              "src450": "img/fabrics/official/borneo/04-600.webp",
              "src240": "img/fabrics/official/borneo/04-160.webp",
              "hex": "#ad914b",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/borneo/05-1200.webp",
              "src450": "img/fabrics/official/borneo/05-600.webp",
              "src240": "img/fabrics/official/borneo/05-160.webp",
              "hex": "#7a5f41",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/borneo/06-1200.webp",
              "src450": "img/fabrics/official/borneo/06-600.webp",
              "src240": "img/fabrics/official/borneo/06-160.webp",
              "hex": "#505a38",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/borneo/08-1200.webp",
              "src450": "img/fabrics/official/borneo/08-600.webp",
              "src240": "img/fabrics/official/borneo/08-160.webp",
              "hex": "#40475b",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/borneo/09-1200.webp",
              "src450": "img/fabrics/official/borneo/09-600.webp",
              "src240": "img/fabrics/official/borneo/09-160.webp",
              "hex": "#6c7081",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/borneo/10-1200.webp",
              "src450": "img/fabrics/official/borneo/10-600.webp",
              "src240": "img/fabrics/official/borneo/10-160.webp",
              "hex": "#819ba0",
              "plain3d": true
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/borneo/12-1200.webp",
              "src450": "img/fabrics/official/borneo/12-600.webp",
              "src240": "img/fabrics/official/borneo/12-160.webp",
              "hex": "#beaaa6",
              "plain3d": true
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/borneo/14-1200.webp",
              "src450": "img/fabrics/official/borneo/14-600.webp",
              "src240": "img/fabrics/official/borneo/14-160.webp",
              "hex": "#807878",
              "plain3d": true
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/borneo/15-1200.webp",
              "src450": "img/fabrics/official/borneo/15-600.webp",
              "src240": "img/fabrics/official/borneo/15-160.webp",
              "hex": "#8e8991",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/borneo/16-1200.webp",
              "src450": "img/fabrics/official/borneo/16-600.webp",
              "src240": "img/fabrics/official/borneo/16-160.webp",
              "hex": "#b7b9c1",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/borneo/17-1200.webp",
              "src450": "img/fabrics/official/borneo/17-600.webp",
              "src240": "img/fabrics/official/borneo/17-160.webp",
              "hex": "#7b8190",
              "plain3d": true
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/borneo/18-1200.webp",
              "src450": "img/fabrics/official/borneo/18-600.webp",
              "src240": "img/fabrics/official/borneo/18-160.webp",
              "hex": "#383a39",
              "plain3d": true
            }
          ]
        },
        {
          "id": "kingsman-spy",
          "title": "KINGSMAN SPY",
          "kind": "микровелюр",
          "facts": [
            "90 000 циклов",
            "890 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/kingsman-spy/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/kingsman-spy/01-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/01-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/01-160.webp",
              "hex": "#dbcfca"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/kingsman-spy/02-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/02-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/02-160.webp",
              "hex": "#ccb59e"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/kingsman-spy/03-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/03-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/03-160.webp",
              "hex": "#846e3b"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/kingsman-spy/04-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/04-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/04-160.webp",
              "hex": "#9c9da3"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/kingsman-spy/05-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/05-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/05-160.webp",
              "hex": "#615e60"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/kingsman-spy/06-1200.webp",
              "src450": "img/fabrics/official/kingsman-spy/06-600.webp",
              "src240": "img/fabrics/official/kingsman-spy/06-160.webp",
              "hex": "#3a6dad",
              "plain3d": true
            }
          ]
        },
        {
          "id": "paddington",
          "title": "PADDINGTON",
          "kind": "микровелюр",
          "facts": [
            "110 000 циклов",
            "770 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/paddington/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/paddington/01-1200.webp",
              "src450": "img/fabrics/official/paddington/01-600.webp",
              "src240": "img/fabrics/official/paddington/01-160.webp",
              "hex": "#d9d9d1",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/paddington/02-1200.webp",
              "src450": "img/fabrics/official/paddington/02-600.webp",
              "src240": "img/fabrics/official/paddington/02-160.webp",
              "hex": "#c1bdbe",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/paddington/03-1200.webp",
              "src450": "img/fabrics/official/paddington/03-600.webp",
              "src240": "img/fabrics/official/paddington/03-160.webp",
              "hex": "#b1a6a1",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/paddington/04-1200.webp",
              "src450": "img/fabrics/official/paddington/04-600.webp",
              "src240": "img/fabrics/official/paddington/04-160.webp",
              "hex": "#b3ada0",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/paddington/05-1200.webp",
              "src450": "img/fabrics/official/paddington/05-600.webp",
              "src240": "img/fabrics/official/paddington/05-160.webp",
              "hex": "#878383",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/paddington/06-1200.webp",
              "src450": "img/fabrics/official/paddington/06-600.webp",
              "src240": "img/fabrics/official/paddington/06-160.webp",
              "hex": "#615651",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/paddington/07-1200.webp",
              "src450": "img/fabrics/official/paddington/07-600.webp",
              "src240": "img/fabrics/official/paddington/07-160.webp",
              "hex": "#6c6060",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/paddington/08-1200.webp",
              "src450": "img/fabrics/official/paddington/08-600.webp",
              "src240": "img/fabrics/official/paddington/08-160.webp",
              "hex": "#6e6160",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/paddington/09-1200.webp",
              "src450": "img/fabrics/official/paddington/09-600.webp",
              "src240": "img/fabrics/official/paddington/09-160.webp",
              "hex": "#8b857a",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/paddington/10-1200.webp",
              "src450": "img/fabrics/official/paddington/10-600.webp",
              "src240": "img/fabrics/official/paddington/10-160.webp",
              "hex": "#331212",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/paddington/11-1200.webp",
              "src450": "img/fabrics/official/paddington/11-600.webp",
              "src240": "img/fabrics/official/paddington/11-160.webp",
              "hex": "#ca9b9e",
              "plain3d": true
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/paddington/12-1200.webp",
              "src450": "img/fabrics/official/paddington/12-600.webp",
              "src240": "img/fabrics/official/paddington/12-160.webp",
              "hex": "#9f8fbc",
              "plain3d": true
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/paddington/13-1200.webp",
              "src450": "img/fabrics/official/paddington/13-600.webp",
              "src240": "img/fabrics/official/paddington/13-160.webp",
              "hex": "#79899f",
              "plain3d": true
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/paddington/14-1200.webp",
              "src450": "img/fabrics/official/paddington/14-600.webp",
              "src240": "img/fabrics/official/paddington/14-160.webp",
              "hex": "#a2845b",
              "plain3d": true
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/paddington/15-1200.webp",
              "src450": "img/fabrics/official/paddington/15-600.webp",
              "src240": "img/fabrics/official/paddington/15-160.webp",
              "hex": "#917e6c",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/paddington/16-1200.webp",
              "src450": "img/fabrics/official/paddington/16-600.webp",
              "src240": "img/fabrics/official/paddington/16-160.webp",
              "hex": "#a37335",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/paddington/17-1200.webp",
              "src450": "img/fabrics/official/paddington/17-600.webp",
              "src240": "img/fabrics/official/paddington/17-160.webp",
              "hex": "#668075",
              "plain3d": true
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/paddington/18-1200.webp",
              "src450": "img/fabrics/official/paddington/18-600.webp",
              "src240": "img/fabrics/official/paddington/18-160.webp",
              "hex": "#223829",
              "plain3d": true
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/paddington/19-1200.webp",
              "src450": "img/fabrics/official/paddington/19-600.webp",
              "src240": "img/fabrics/official/paddington/19-160.webp",
              "hex": "#4f5742",
              "plain3d": true
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/paddington/20-1200.webp",
              "src450": "img/fabrics/official/paddington/20-600.webp",
              "src240": "img/fabrics/official/paddington/20-160.webp",
              "hex": "#22393c",
              "plain3d": true
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/paddington/21-1200.webp",
              "src450": "img/fabrics/official/paddington/21-600.webp",
              "src240": "img/fabrics/official/paddington/21-160.webp",
              "hex": "#696f7a",
              "plain3d": true
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/paddington/22-1200.webp",
              "src450": "img/fabrics/official/paddington/22-600.webp",
              "src240": "img/fabrics/official/paddington/22-160.webp",
              "hex": "#252a33",
              "plain3d": true
            },
            {
              "name": "№ 23",
              "src900": "img/fabrics/official/paddington/23-1200.webp",
              "src450": "img/fabrics/official/paddington/23-600.webp",
              "src240": "img/fabrics/official/paddington/23-160.webp",
              "hex": "#7e8886",
              "plain3d": true
            },
            {
              "name": "№ 24",
              "src900": "img/fabrics/official/paddington/24-1200.webp",
              "src450": "img/fabrics/official/paddington/24-600.webp",
              "src240": "img/fabrics/official/paddington/24-160.webp",
              "hex": "#a5a6a3",
              "plain3d": true
            },
            {
              "name": "№ 25",
              "src900": "img/fabrics/official/paddington/25-1200.webp",
              "src450": "img/fabrics/official/paddington/25-600.webp",
              "src240": "img/fabrics/official/paddington/25-160.webp",
              "hex": "#d1d3cc",
              "plain3d": true
            },
            {
              "name": "№ 26",
              "src900": "img/fabrics/official/paddington/26-1200.webp",
              "src450": "img/fabrics/official/paddington/26-600.webp",
              "src240": "img/fabrics/official/paddington/26-160.webp",
              "hex": "#ccc9bd",
              "plain3d": true
            },
            {
              "name": "№ 27",
              "src900": "img/fabrics/official/paddington/27-1200.webp",
              "src450": "img/fabrics/official/paddington/27-600.webp",
              "src240": "img/fabrics/official/paddington/27-160.webp",
              "hex": "#c6bca8",
              "plain3d": true
            },
            {
              "name": "№ 28",
              "src900": "img/fabrics/official/paddington/28-1200.webp",
              "src450": "img/fabrics/official/paddington/28-600.webp",
              "src240": "img/fabrics/official/paddington/28-160.webp",
              "hex": "#b1a290",
              "plain3d": true
            },
            {
              "name": "№ 29",
              "src900": "img/fabrics/official/paddington/29-1200.webp",
              "src450": "img/fabrics/official/paddington/29-600.webp",
              "src240": "img/fabrics/official/paddington/29-160.webp",
              "hex": "#c8b596",
              "plain3d": true
            },
            {
              "name": "№ 30",
              "src900": "img/fabrics/official/paddington/30-1200.webp",
              "src450": "img/fabrics/official/paddington/30-600.webp",
              "src240": "img/fabrics/official/paddington/30-160.webp",
              "hex": "#c78c35",
              "plain3d": true
            },
            {
              "name": "№ 31",
              "src900": "img/fabrics/official/paddington/31-1200.webp",
              "src450": "img/fabrics/official/paddington/31-600.webp",
              "src240": "img/fabrics/official/paddington/31-160.webp",
              "hex": "#6b2b02",
              "plain3d": true
            },
            {
              "name": "№ 32",
              "src900": "img/fabrics/official/paddington/32-1200.webp",
              "src450": "img/fabrics/official/paddington/32-600.webp",
              "src240": "img/fabrics/official/paddington/32-160.webp",
              "hex": "#642605",
              "plain3d": true
            },
            {
              "name": "№ 33",
              "src900": "img/fabrics/official/paddington/33-1200.webp",
              "src450": "img/fabrics/official/paddington/33-600.webp",
              "src240": "img/fabrics/official/paddington/33-160.webp",
              "hex": "#6f744b",
              "plain3d": true
            },
            {
              "name": "№ 34",
              "src900": "img/fabrics/official/paddington/34-1200.webp",
              "src450": "img/fabrics/official/paddington/34-600.webp",
              "src240": "img/fabrics/official/paddington/34-160.webp",
              "hex": "#905f52",
              "plain3d": true
            },
            {
              "name": "№ 35",
              "src900": "img/fabrics/official/paddington/35-1200.webp",
              "src450": "img/fabrics/official/paddington/35-600.webp",
              "src240": "img/fabrics/official/paddington/35-160.webp",
              "hex": "#384028",
              "plain3d": true
            },
            {
              "name": "№ 36",
              "src900": "img/fabrics/official/paddington/36-1200.webp",
              "src450": "img/fabrics/official/paddington/36-600.webp",
              "src240": "img/fabrics/official/paddington/36-160.webp",
              "hex": "#181a12",
              "plain3d": true
            },
            {
              "name": "№ 37",
              "src900": "img/fabrics/official/paddington/37-1200.webp",
              "src450": "img/fabrics/official/paddington/37-600.webp",
              "src240": "img/fabrics/official/paddington/37-160.webp",
              "hex": "#2c1b24",
              "plain3d": true
            },
            {
              "name": "№ 38",
              "src900": "img/fabrics/official/paddington/38-1200.webp",
              "src450": "img/fabrics/official/paddington/38-600.webp",
              "src240": "img/fabrics/official/paddington/38-160.webp",
              "hex": "#273041",
              "plain3d": true
            },
            {
              "name": "№ 39",
              "src900": "img/fabrics/official/paddington/39-1200.webp",
              "src450": "img/fabrics/official/paddington/39-600.webp",
              "src240": "img/fabrics/official/paddington/39-160.webp",
              "hex": "#463222",
              "plain3d": true
            },
            {
              "name": "№ 40",
              "src900": "img/fabrics/official/paddington/40-1200.webp",
              "src450": "img/fabrics/official/paddington/40-600.webp",
              "src240": "img/fabrics/official/paddington/40-160.webp",
              "hex": "#042a49",
              "plain3d": true
            },
            {
              "name": "№ 41",
              "src900": "img/fabrics/official/paddington/41-1200.webp",
              "src450": "img/fabrics/official/paddington/41-600.webp",
              "src240": "img/fabrics/official/paddington/41-160.webp",
              "hex": "#13171e",
              "plain3d": true
            },
            {
              "name": "№ 42",
              "src900": "img/fabrics/official/paddington/42-1200.webp",
              "src450": "img/fabrics/official/paddington/42-600.webp",
              "src240": "img/fabrics/official/paddington/42-160.webp",
              "hex": "#6d6969",
              "plain3d": true
            }
          ]
        },
        {
          "id": "paddington-bast",
          "title": "PADDINGTON BAST",
          "kind": "микровелюр стёганый",
          "facts": [
            "110 000 циклов",
            "1010 г/м.п.",
            "ширина 136 см"
          ],
          "texture": "img/fabrics/official/paddington-bast/02-1200.webp",
          "colours": [
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/paddington-bast/02-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/02-600.webp",
              "src240": "img/fabrics/official/paddington-bast/02-160.webp",
              "hex": "#dcd9df",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/paddington-bast/05-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/05-600.webp",
              "src240": "img/fabrics/official/paddington-bast/05-160.webp",
              "hex": "#beb6b6",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/paddington-bast/08-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/08-600.webp",
              "src240": "img/fabrics/official/paddington-bast/08-160.webp",
              "hex": "#897a7c",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/paddington-bast/09-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/09-600.webp",
              "src240": "img/fabrics/official/paddington-bast/09-160.webp",
              "hex": "#9c9797",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/paddington-bast/17-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/17-600.webp",
              "src240": "img/fabrics/official/paddington-bast/17-160.webp",
              "hex": "#4b6268",
              "plain3d": true
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/paddington-bast/18-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/18-600.webp",
              "src240": "img/fabrics/official/paddington-bast/18-160.webp",
              "hex": "#375659",
              "plain3d": true
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/paddington-bast/19-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/19-600.webp",
              "src240": "img/fabrics/official/paddington-bast/19-160.webp",
              "hex": "#728171",
              "plain3d": true
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/paddington-bast/21-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/21-600.webp",
              "src240": "img/fabrics/official/paddington-bast/21-160.webp",
              "hex": "#596269",
              "plain3d": true
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/paddington-bast/22-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/22-600.webp",
              "src240": "img/fabrics/official/paddington-bast/22-160.webp",
              "hex": "#495470",
              "plain3d": true
            },
            {
              "name": "№ 24",
              "src900": "img/fabrics/official/paddington-bast/24-1200.webp",
              "src450": "img/fabrics/official/paddington-bast/24-600.webp",
              "src240": "img/fabrics/official/paddington-bast/24-160.webp",
              "hex": "#c1c3d0",
              "plain3d": true
            }
          ]
        },
        {
          "id": "river",
          "title": "RIVER",
          "kind": "велюр",
          "facts": [
            "145 000 циклов",
            "420 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/river/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/river/01-1200.webp",
              "src450": "img/fabrics/official/river/01-600.webp",
              "src240": "img/fabrics/official/river/01-160.webp",
              "hex": "#cbc9bf"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/river/02-1200.webp",
              "src450": "img/fabrics/official/river/02-600.webp",
              "src240": "img/fabrics/official/river/02-160.webp",
              "hex": "#b4af9d"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/river/03-1200.webp",
              "src450": "img/fabrics/official/river/03-600.webp",
              "src240": "img/fabrics/official/river/03-160.webp",
              "hex": "#9f978e"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/river/04-1200.webp",
              "src450": "img/fabrics/official/river/04-600.webp",
              "src240": "img/fabrics/official/river/04-160.webp",
              "hex": "#97a2a8"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/river/05-1200.webp",
              "src450": "img/fabrics/official/river/05-600.webp",
              "src240": "img/fabrics/official/river/05-160.webp",
              "hex": "#778488"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/river/06-1200.webp",
              "src450": "img/fabrics/official/river/06-600.webp",
              "src240": "img/fabrics/official/river/06-160.webp",
              "hex": "#495254"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/river/07-1200.webp",
              "src450": "img/fabrics/official/river/07-600.webp",
              "src240": "img/fabrics/official/river/07-160.webp",
              "hex": "#906a5e"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/river/08-1200.webp",
              "src450": "img/fabrics/official/river/08-600.webp",
              "src240": "img/fabrics/official/river/08-160.webp",
              "hex": "#5a4f41"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/river/09-1200.webp",
              "src450": "img/fabrics/official/river/09-600.webp",
              "src240": "img/fabrics/official/river/09-160.webp",
              "hex": "#9c5723"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/river/10-1200.webp",
              "src450": "img/fabrics/official/river/10-600.webp",
              "src240": "img/fabrics/official/river/10-160.webp",
              "hex": "#ba7e29"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/river/11-1200.webp",
              "src450": "img/fabrics/official/river/11-600.webp",
              "src240": "img/fabrics/official/river/11-160.webp",
              "hex": "#927e2a"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/river/12-1200.webp",
              "src450": "img/fabrics/official/river/12-600.webp",
              "src240": "img/fabrics/official/river/12-160.webp",
              "hex": "#3a3e23"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/river/13-1200.webp",
              "src450": "img/fabrics/official/river/13-600.webp",
              "src240": "img/fabrics/official/river/13-160.webp",
              "hex": "#273f4f"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/river/14-1200.webp",
              "src450": "img/fabrics/official/river/14-600.webp",
              "src240": "img/fabrics/official/river/14-160.webp",
              "hex": "#373738"
            }
          ]
        },
        {
          "id": "diagonal",
          "title": "DIAGONAL",
          "kind": "велюр",
          "facts": [
            "65 000 циклов",
            "360 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/diagonal/100-1200.webp",
          "colours": [
            {
              "name": "№ 100",
              "src900": "img/fabrics/official/diagonal/100-1200.webp",
              "src450": "img/fabrics/official/diagonal/100-600.webp",
              "src240": "img/fabrics/official/diagonal/100-160.webp",
              "hex": "#f4ebe3"
            },
            {
              "name": "№ 114",
              "src900": "img/fabrics/official/diagonal/114-1200.webp",
              "src450": "img/fabrics/official/diagonal/114-600.webp",
              "src240": "img/fabrics/official/diagonal/114-160.webp",
              "hex": "#dcccbe"
            },
            {
              "name": "№ 160",
              "src900": "img/fabrics/official/diagonal/160-1200.webp",
              "src450": "img/fabrics/official/diagonal/160-600.webp",
              "src240": "img/fabrics/official/diagonal/160-160.webp",
              "hex": "#dbd7cf"
            },
            {
              "name": "№ 233",
              "src900": "img/fabrics/official/diagonal/233-1200.webp",
              "src450": "img/fabrics/official/diagonal/233-600.webp",
              "src240": "img/fabrics/official/diagonal/233-160.webp",
              "hex": "#614946"
            },
            {
              "name": "№ 268",
              "src900": "img/fabrics/official/diagonal/268-1200.webp",
              "src450": "img/fabrics/official/diagonal/268-600.webp",
              "src240": "img/fabrics/official/diagonal/268-160.webp",
              "hex": "#554c47"
            },
            {
              "name": "№ 290",
              "src900": "img/fabrics/official/diagonal/290-1200.webp",
              "src450": "img/fabrics/official/diagonal/290-600.webp",
              "src240": "img/fabrics/official/diagonal/290-160.webp",
              "hex": "#b99c89"
            },
            {
              "name": "№ 310",
              "src900": "img/fabrics/official/diagonal/310-1200.webp",
              "src450": "img/fabrics/official/diagonal/310-600.webp",
              "src240": "img/fabrics/official/diagonal/310-160.webp",
              "hex": "#fde4de"
            },
            {
              "name": "№ 411",
              "src900": "img/fabrics/official/diagonal/411-1200.webp",
              "src450": "img/fabrics/official/diagonal/411-600.webp",
              "src240": "img/fabrics/official/diagonal/411-160.webp",
              "hex": "#b94f22"
            },
            {
              "name": "№ 540",
              "src900": "img/fabrics/official/diagonal/540-1200.webp",
              "src450": "img/fabrics/official/diagonal/540-600.webp",
              "src240": "img/fabrics/official/diagonal/540-160.webp",
              "hex": "#e4902b"
            },
            {
              "name": "№ 618",
              "src900": "img/fabrics/official/diagonal/618-1200.webp",
              "src450": "img/fabrics/official/diagonal/618-600.webp",
              "src240": "img/fabrics/official/diagonal/618-160.webp",
              "hex": "#60553f"
            },
            {
              "name": "№ 694",
              "src900": "img/fabrics/official/diagonal/694-1200.webp",
              "src450": "img/fabrics/official/diagonal/694-600.webp",
              "src240": "img/fabrics/official/diagonal/694-160.webp",
              "hex": "#78826d"
            },
            {
              "name": "№ 779",
              "src900": "img/fabrics/official/diagonal/779-1200.webp",
              "src450": "img/fabrics/official/diagonal/779-600.webp",
              "src240": "img/fabrics/official/diagonal/779-160.webp",
              "hex": "#022436"
            },
            {
              "name": "№ 900",
              "src900": "img/fabrics/official/diagonal/900-1200.webp",
              "src450": "img/fabrics/official/diagonal/900-600.webp",
              "src240": "img/fabrics/official/diagonal/900-160.webp",
              "hex": "#c8cdcf"
            },
            {
              "name": "№ 995",
              "src900": "img/fabrics/official/diagonal/995-1200.webp",
              "src450": "img/fabrics/official/diagonal/995-600.webp",
              "src240": "img/fabrics/official/diagonal/995-160.webp",
              "hex": "#848d9a"
            },
            {
              "name": "№ 997",
              "src900": "img/fabrics/official/diagonal/997-1200.webp",
              "src450": "img/fabrics/official/diagonal/997-600.webp",
              "src240": "img/fabrics/official/diagonal/997-160.webp",
              "hex": "#3b4550"
            },
            {
              "name": "№ 999",
              "src900": "img/fabrics/official/diagonal/999-1200.webp",
              "src450": "img/fabrics/official/diagonal/999-600.webp",
              "src240": "img/fabrics/official/diagonal/999-160.webp",
              "hex": "#254059"
            }
          ]
        },
        {
          "id": "foxy",
          "title": "FOXY",
          "kind": "велюр с меланжевым ворсом",
          "facts": [
            "50 000 циклов",
            "565 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/foxy/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/foxy/01-1200.webp",
              "src450": "img/fabrics/official/foxy/01-600.webp",
              "src240": "img/fabrics/official/foxy/01-160.webp",
              "hex": "#b25338",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/foxy/02-1200.webp",
              "src450": "img/fabrics/official/foxy/02-600.webp",
              "src240": "img/fabrics/official/foxy/02-160.webp",
              "hex": "#3e445a",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/foxy/03-1200.webp",
              "src450": "img/fabrics/official/foxy/03-600.webp",
              "src240": "img/fabrics/official/foxy/03-160.webp",
              "hex": "#4c4a4f",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/foxy/04-1200.webp",
              "src450": "img/fabrics/official/foxy/04-600.webp",
              "src240": "img/fabrics/official/foxy/04-160.webp",
              "hex": "#366863",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/foxy/05-1200.webp",
              "src450": "img/fabrics/official/foxy/05-600.webp",
              "src240": "img/fabrics/official/foxy/05-160.webp",
              "hex": "#8f7d1f",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/foxy/06-1200.webp",
              "src450": "img/fabrics/official/foxy/06-600.webp",
              "src240": "img/fabrics/official/foxy/06-160.webp",
              "hex": "#a8a09e",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/foxy/07-1200.webp",
              "src450": "img/fabrics/official/foxy/07-600.webp",
              "src240": "img/fabrics/official/foxy/07-160.webp",
              "hex": "#5e514a",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/foxy/09-1200.webp",
              "src450": "img/fabrics/official/foxy/09-600.webp",
              "src240": "img/fabrics/official/foxy/09-160.webp",
              "hex": "#e3dbd2",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/foxy/10-1200.webp",
              "src450": "img/fabrics/official/foxy/10-600.webp",
              "src240": "img/fabrics/official/foxy/10-160.webp",
              "hex": "#d2beb3",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/foxy/11-1200.webp",
              "src450": "img/fabrics/official/foxy/11-600.webp",
              "src240": "img/fabrics/official/foxy/11-160.webp",
              "hex": "#987143",
              "plain3d": true
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/foxy/13-1200.webp",
              "src450": "img/fabrics/official/foxy/13-600.webp",
              "src240": "img/fabrics/official/foxy/13-160.webp",
              "hex": "#945b65",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/foxy/16-1200.webp",
              "src450": "img/fabrics/official/foxy/16-600.webp",
              "src240": "img/fabrics/official/foxy/16-160.webp",
              "hex": "#9cada4",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/foxy/17-1200.webp",
              "src450": "img/fabrics/official/foxy/17-600.webp",
              "src240": "img/fabrics/official/foxy/17-160.webp",
              "hex": "#5a445a",
              "plain3d": true
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/foxy/19-1200.webp",
              "src450": "img/fabrics/official/foxy/19-600.webp",
              "src240": "img/fabrics/official/foxy/19-160.webp",
              "hex": "#245563",
              "plain3d": true
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/foxy/21-1200.webp",
              "src450": "img/fabrics/official/foxy/21-600.webp",
              "src240": "img/fabrics/official/foxy/21-160.webp",
              "hex": "#a8ad59",
              "plain3d": true
            },
            {
              "name": "№ 32",
              "src900": "img/fabrics/official/foxy/32-1200.webp",
              "src450": "img/fabrics/official/foxy/32-600.webp",
              "src240": "img/fabrics/official/foxy/32-160.webp",
              "hex": "#415768",
              "plain3d": true
            },
            {
              "name": "№ 50",
              "src900": "img/fabrics/official/foxy/50-1200.webp",
              "src450": "img/fabrics/official/foxy/50-600.webp",
              "src240": "img/fabrics/official/foxy/50-160.webp",
              "hex": "#285241",
              "plain3d": true
            },
            {
              "name": "№ 62",
              "src900": "img/fabrics/official/foxy/62-1200.webp",
              "src450": "img/fabrics/official/foxy/62-600.webp",
              "src240": "img/fabrics/official/foxy/62-160.webp",
              "hex": "#a03340",
              "plain3d": true
            },
            {
              "name": "№ 90",
              "src900": "img/fabrics/official/foxy/90-1200.webp",
              "src450": "img/fabrics/official/foxy/90-600.webp",
              "src240": "img/fabrics/official/foxy/90-160.webp",
              "hex": "#c39d79",
              "plain3d": true
            },
            {
              "name": "№ 98",
              "src900": "img/fabrics/official/foxy/98-1200.webp",
              "src450": "img/fabrics/official/foxy/98-600.webp",
              "src240": "img/fabrics/official/foxy/98-160.webp",
              "hex": "#cc852d",
              "plain3d": true
            }
          ]
        },
        {
          "id": "novus",
          "title": "NOVUS",
          "kind": "велюр",
          "facts": [
            "60 000 циклов",
            "515 г/м²",
            "ширина 141 см"
          ],
          "texture": "img/fabrics/official/novus/000-1200.webp",
          "colours": [
            {
              "name": "№ 000",
              "src900": "img/fabrics/official/novus/000-1200.webp",
              "src450": "img/fabrics/official/novus/000-600.webp",
              "src240": "img/fabrics/official/novus/000-160.webp",
              "hex": "#f8f7f6",
              "plain3d": true
            },
            {
              "name": "№ 020",
              "src900": "img/fabrics/official/novus/020-1200.webp",
              "src450": "img/fabrics/official/novus/020-600.webp",
              "src240": "img/fabrics/official/novus/020-160.webp",
              "hex": "#f1e7dd",
              "plain3d": true
            },
            {
              "name": "№ 150",
              "src900": "img/fabrics/official/novus/150-1200.webp",
              "src450": "img/fabrics/official/novus/150-600.webp",
              "src240": "img/fabrics/official/novus/150-160.webp",
              "hex": "#efdfc9",
              "plain3d": true
            },
            {
              "name": "№ 152",
              "src900": "img/fabrics/official/novus/152-1200.webp",
              "src450": "img/fabrics/official/novus/152-600.webp",
              "src240": "img/fabrics/official/novus/152-160.webp",
              "hex": "#d7bfad",
              "plain3d": true
            },
            {
              "name": "№ 230",
              "src900": "img/fabrics/official/novus/230-1200.webp",
              "src450": "img/fabrics/official/novus/230-600.webp",
              "src240": "img/fabrics/official/novus/230-160.webp",
              "hex": "#c0a6a5",
              "plain3d": true
            },
            {
              "name": "№ 236",
              "src900": "img/fabrics/official/novus/236-1200.webp",
              "src450": "img/fabrics/official/novus/236-600.webp",
              "src240": "img/fabrics/official/novus/236-160.webp",
              "hex": "#917d7d",
              "plain3d": true
            },
            {
              "name": "№ 238",
              "src900": "img/fabrics/official/novus/238-1200.webp",
              "src450": "img/fabrics/official/novus/238-600.webp",
              "src240": "img/fabrics/official/novus/238-160.webp",
              "hex": "#8c6262",
              "plain3d": true
            },
            {
              "name": "№ 410",
              "src900": "img/fabrics/official/novus/410-1200.webp",
              "src450": "img/fabrics/official/novus/410-600.webp",
              "src240": "img/fabrics/official/novus/410-160.webp",
              "hex": "#bf7461",
              "plain3d": true
            },
            {
              "name": "№ 659",
              "src900": "img/fabrics/official/novus/659-1200.webp",
              "src450": "img/fabrics/official/novus/659-600.webp",
              "src240": "img/fabrics/official/novus/659-160.webp",
              "hex": "#426b59",
              "plain3d": true
            },
            {
              "name": "№ 690",
              "src900": "img/fabrics/official/novus/690-1200.webp",
              "src450": "img/fabrics/official/novus/690-600.webp",
              "src240": "img/fabrics/official/novus/690-160.webp",
              "hex": "#b0d3d3",
              "plain3d": true
            },
            {
              "name": "№ 695",
              "src900": "img/fabrics/official/novus/695-1200.webp",
              "src450": "img/fabrics/official/novus/695-600.webp",
              "src240": "img/fabrics/official/novus/695-160.webp",
              "hex": "#758682",
              "plain3d": true
            },
            {
              "name": "№ 750",
              "src900": "img/fabrics/official/novus/750-1200.webp",
              "src450": "img/fabrics/official/novus/750-600.webp",
              "src240": "img/fabrics/official/novus/750-160.webp",
              "hex": "#7ea7ba",
              "plain3d": true
            },
            {
              "name": "№ 760",
              "src900": "img/fabrics/official/novus/760-1200.webp",
              "src450": "img/fabrics/official/novus/760-600.webp",
              "src240": "img/fabrics/official/novus/760-160.webp",
              "hex": "#187387",
              "plain3d": true
            },
            {
              "name": "№ 785",
              "src900": "img/fabrics/official/novus/785-1200.webp",
              "src450": "img/fabrics/official/novus/785-600.webp",
              "src240": "img/fabrics/official/novus/785-160.webp",
              "hex": "#2a6297",
              "plain3d": true
            },
            {
              "name": "№ 789",
              "src900": "img/fabrics/official/novus/789-1200.webp",
              "src450": "img/fabrics/official/novus/789-600.webp",
              "src240": "img/fabrics/official/novus/789-160.webp",
              "hex": "#354e6e",
              "plain3d": true
            },
            {
              "name": "№ 810",
              "src900": "img/fabrics/official/novus/810-1200.webp",
              "src450": "img/fabrics/official/novus/810-600.webp",
              "src240": "img/fabrics/official/novus/810-160.webp",
              "hex": "#cda1a3",
              "plain3d": true
            },
            {
              "name": "№ 905",
              "src900": "img/fabrics/official/novus/905-1200.webp",
              "src450": "img/fabrics/official/novus/905-600.webp",
              "src240": "img/fabrics/official/novus/905-160.webp",
              "hex": "#8e97aa",
              "plain3d": true
            },
            {
              "name": "№ 910",
              "src900": "img/fabrics/official/novus/910-1200.webp",
              "src450": "img/fabrics/official/novus/910-600.webp",
              "src240": "img/fabrics/official/novus/910-160.webp",
              "hex": "#b9b4b4",
              "plain3d": true
            },
            {
              "name": "№ 970",
              "src900": "img/fabrics/official/novus/970-1200.webp",
              "src450": "img/fabrics/official/novus/970-600.webp",
              "src240": "img/fabrics/official/novus/970-160.webp",
              "hex": "#d5e0ed",
              "plain3d": true
            },
            {
              "name": "№ 980",
              "src900": "img/fabrics/official/novus/980-1200.webp",
              "src450": "img/fabrics/official/novus/980-600.webp",
              "src240": "img/fabrics/official/novus/980-160.webp",
              "hex": "#726776",
              "plain3d": true
            },
            {
              "name": "№ 997",
              "src900": "img/fabrics/official/novus/997-1200.webp",
              "src450": "img/fabrics/official/novus/997-600.webp",
              "src240": "img/fabrics/official/novus/997-160.webp",
              "hex": "#7f7c83",
              "plain3d": true
            },
            {
              "name": "№ 998",
              "src900": "img/fabrics/official/novus/998-1200.webp",
              "src450": "img/fabrics/official/novus/998-600.webp",
              "src240": "img/fabrics/official/novus/998-160.webp",
              "hex": "#6a6778",
              "plain3d": true
            }
          ]
        },
        {
          "id": "romantika",
          "title": "РОМАНТИКА",
          "kind": "микровелюр",
          "facts": [
            "90 000 циклов",
            "450 г/м.п.",
            "ширина 145 см"
          ],
          "texture": "img/fabrics/official/romantika/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/romantika/01-1200.webp",
              "src450": "img/fabrics/official/romantika/01-600.webp",
              "src240": "img/fabrics/official/romantika/01-160.webp",
              "hex": "#ece8df",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/romantika/07-1200.webp",
              "src450": "img/fabrics/official/romantika/07-600.webp",
              "src240": "img/fabrics/official/romantika/07-160.webp",
              "hex": "#ddcbbd",
              "plain3d": true
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/romantika/18-1200.webp",
              "src450": "img/fabrics/official/romantika/18-600.webp",
              "src240": "img/fabrics/official/romantika/18-160.webp",
              "hex": "#9a8f7a",
              "plain3d": true
            },
            {
              "name": "№ 23",
              "src900": "img/fabrics/official/romantika/23-1200.webp",
              "src450": "img/fabrics/official/romantika/23-600.webp",
              "src240": "img/fabrics/official/romantika/23-160.webp",
              "hex": "#9f958c",
              "plain3d": true
            },
            {
              "name": "№ 42",
              "src900": "img/fabrics/official/romantika/42-1200.webp",
              "src450": "img/fabrics/official/romantika/42-600.webp",
              "src240": "img/fabrics/official/romantika/42-160.webp",
              "hex": "#87806d",
              "plain3d": true
            },
            {
              "name": "№ 43",
              "src900": "img/fabrics/official/romantika/43-1200.webp",
              "src450": "img/fabrics/official/romantika/43-600.webp",
              "src240": "img/fabrics/official/romantika/43-160.webp",
              "hex": "#65605e",
              "plain3d": true
            },
            {
              "name": "№ 52",
              "src900": "img/fabrics/official/romantika/52-1200.webp",
              "src450": "img/fabrics/official/romantika/52-600.webp",
              "src240": "img/fabrics/official/romantika/52-160.webp",
              "hex": "#46a6e1",
              "plain3d": true
            },
            {
              "name": "№ 53",
              "src900": "img/fabrics/official/romantika/53-1200.webp",
              "src450": "img/fabrics/official/romantika/53-600.webp",
              "src240": "img/fabrics/official/romantika/53-160.webp",
              "hex": "#306c9f",
              "plain3d": true
            },
            {
              "name": "№ 56",
              "src900": "img/fabrics/official/romantika/56-1200.webp",
              "src450": "img/fabrics/official/romantika/56-600.webp",
              "src240": "img/fabrics/official/romantika/56-160.webp",
              "hex": "#91bbad",
              "plain3d": true
            },
            {
              "name": "№ 62",
              "src900": "img/fabrics/official/romantika/62-1200.webp",
              "src450": "img/fabrics/official/romantika/62-600.webp",
              "src240": "img/fabrics/official/romantika/62-160.webp",
              "hex": "#b3994c",
              "plain3d": true
            },
            {
              "name": "№ 63",
              "src900": "img/fabrics/official/romantika/63-1200.webp",
              "src450": "img/fabrics/official/romantika/63-600.webp",
              "src240": "img/fabrics/official/romantika/63-160.webp",
              "hex": "#ca9c4f",
              "plain3d": true
            },
            {
              "name": "№ 80",
              "src900": "img/fabrics/official/romantika/80-1200.webp",
              "src450": "img/fabrics/official/romantika/80-600.webp",
              "src240": "img/fabrics/official/romantika/80-160.webp",
              "hex": "#297477",
              "plain3d": true
            },
            {
              "name": "№ 85",
              "src900": "img/fabrics/official/romantika/85-1200.webp",
              "src450": "img/fabrics/official/romantika/85-600.webp",
              "src240": "img/fabrics/official/romantika/85-160.webp",
              "hex": "#c1aaa9",
              "plain3d": true
            },
            {
              "name": "№ 86",
              "src900": "img/fabrics/official/romantika/86-1200.webp",
              "src450": "img/fabrics/official/romantika/86-600.webp",
              "src240": "img/fabrics/official/romantika/86-160.webp",
              "hex": "#9a8095",
              "plain3d": true
            },
            {
              "name": "№ 89",
              "src900": "img/fabrics/official/romantika/89-1200.webp",
              "src450": "img/fabrics/official/romantika/89-600.webp",
              "src240": "img/fabrics/official/romantika/89-160.webp",
              "hex": "#aa2946",
              "plain3d": true
            },
            {
              "name": "№ 98",
              "src900": "img/fabrics/official/romantika/98-1200.webp",
              "src450": "img/fabrics/official/romantika/98-600.webp",
              "src240": "img/fabrics/official/romantika/98-160.webp",
              "hex": "#573b59",
              "plain3d": true
            },
            {
              "name": "№ 270",
              "src900": "img/fabrics/official/romantika/270-1200.webp",
              "src450": "img/fabrics/official/romantika/270-600.webp",
              "src240": "img/fabrics/official/romantika/270-160.webp",
              "hex": "#24725d",
              "plain3d": true
            },
            {
              "name": "№ 402",
              "src900": "img/fabrics/official/romantika/402-1200.webp",
              "src450": "img/fabrics/official/romantika/402-600.webp",
              "src240": "img/fabrics/official/romantika/402-160.webp",
              "hex": "#a4a4b4",
              "plain3d": true
            },
            {
              "name": "№ 501",
              "src900": "img/fabrics/official/romantika/501-1200.webp",
              "src450": "img/fabrics/official/romantika/501-600.webp",
              "src240": "img/fabrics/official/romantika/501-160.webp",
              "hex": "#c0c2cf",
              "plain3d": true
            },
            {
              "name": "№ 503",
              "src900": "img/fabrics/official/romantika/503-1200.webp",
              "src450": "img/fabrics/official/romantika/503-600.webp",
              "src240": "img/fabrics/official/romantika/503-160.webp",
              "hex": "#78788c",
              "plain3d": true
            },
            {
              "name": "№ 504",
              "src900": "img/fabrics/official/romantika/504-1200.webp",
              "src450": "img/fabrics/official/romantika/504-600.webp",
              "src240": "img/fabrics/official/romantika/504-160.webp",
              "hex": "#615d70",
              "plain3d": true
            },
            {
              "name": "№ 505",
              "src900": "img/fabrics/official/romantika/505-1200.webp",
              "src450": "img/fabrics/official/romantika/505-600.webp",
              "src240": "img/fabrics/official/romantika/505-160.webp",
              "hex": "#9198ac",
              "plain3d": true
            },
            {
              "name": "№ 506",
              "src900": "img/fabrics/official/romantika/506-1200.webp",
              "src450": "img/fabrics/official/romantika/506-600.webp",
              "src240": "img/fabrics/official/romantika/506-160.webp",
              "hex": "#8594ac",
              "plain3d": true
            },
            {
              "name": "№ 507",
              "src900": "img/fabrics/official/romantika/507-1200.webp",
              "src450": "img/fabrics/official/romantika/507-600.webp",
              "src240": "img/fabrics/official/romantika/507-160.webp",
              "hex": "#9fb1c9",
              "plain3d": true
            },
            {
              "name": "№ 508",
              "src900": "img/fabrics/official/romantika/508-1200.webp",
              "src450": "img/fabrics/official/romantika/508-600.webp",
              "src240": "img/fabrics/official/romantika/508-160.webp",
              "hex": "#aab6d4",
              "plain3d": true
            },
            {
              "name": "№ 509",
              "src900": "img/fabrics/official/romantika/509-1200.webp",
              "src450": "img/fabrics/official/romantika/509-600.webp",
              "src240": "img/fabrics/official/romantika/509-160.webp",
              "hex": "#c1a5ab",
              "plain3d": true
            },
            {
              "name": "№ 510",
              "src900": "img/fabrics/official/romantika/510-1200.webp",
              "src450": "img/fabrics/official/romantika/510-600.webp",
              "src240": "img/fabrics/official/romantika/510-160.webp",
              "hex": "#c6a89a",
              "plain3d": true
            },
            {
              "name": "№ 511",
              "src900": "img/fabrics/official/romantika/511-1200.webp",
              "src450": "img/fabrics/official/romantika/511-600.webp",
              "src240": "img/fabrics/official/romantika/511-160.webp",
              "hex": "#dec2bc",
              "plain3d": true
            },
            {
              "name": "№ 512",
              "src900": "img/fabrics/official/romantika/512-1200.webp",
              "src450": "img/fabrics/official/romantika/512-600.webp",
              "src240": "img/fabrics/official/romantika/512-160.webp",
              "hex": "#a9adb1",
              "plain3d": true
            },
            {
              "name": "№ 513",
              "src900": "img/fabrics/official/romantika/513-1200.webp",
              "src450": "img/fabrics/official/romantika/513-600.webp",
              "src240": "img/fabrics/official/romantika/513-160.webp",
              "hex": "#c4cfc5",
              "plain3d": true
            },
            {
              "name": "№ 514",
              "src900": "img/fabrics/official/romantika/514-1200.webp",
              "src450": "img/fabrics/official/romantika/514-600.webp",
              "src240": "img/fabrics/official/romantika/514-160.webp",
              "hex": "#a5926e",
              "plain3d": true
            },
            {
              "name": "№ 516",
              "src900": "img/fabrics/official/romantika/516-1200.webp",
              "src450": "img/fabrics/official/romantika/516-600.webp",
              "src240": "img/fabrics/official/romantika/516-160.webp",
              "hex": "#ccb7b4",
              "plain3d": true
            },
            {
              "name": "№ 517",
              "src900": "img/fabrics/official/romantika/517-1200.webp",
              "src450": "img/fabrics/official/romantika/517-600.webp",
              "src240": "img/fabrics/official/romantika/517-160.webp",
              "hex": "#baaba9",
              "plain3d": true
            },
            {
              "name": "№ 518",
              "src900": "img/fabrics/official/romantika/518-1200.webp",
              "src450": "img/fabrics/official/romantika/518-600.webp",
              "src240": "img/fabrics/official/romantika/518-160.webp",
              "hex": "#ad9fa6",
              "plain3d": true
            },
            {
              "name": "№ 519",
              "src900": "img/fabrics/official/romantika/519-1200.webp",
              "src450": "img/fabrics/official/romantika/519-600.webp",
              "src240": "img/fabrics/official/romantika/519-160.webp",
              "hex": "#a89995",
              "plain3d": true
            },
            {
              "name": "№ 520",
              "src900": "img/fabrics/official/romantika/520-1200.webp",
              "src450": "img/fabrics/official/romantika/520-600.webp",
              "src240": "img/fabrics/official/romantika/520-160.webp",
              "hex": "#524b4f",
              "plain3d": true
            },
            {
              "name": "№ 523",
              "src900": "img/fabrics/official/romantika/523-1200.webp",
              "src450": "img/fabrics/official/romantika/523-600.webp",
              "src240": "img/fabrics/official/romantika/523-160.webp",
              "hex": "#8e9b72",
              "plain3d": true
            },
            {
              "name": "№ 525",
              "src900": "img/fabrics/official/romantika/525-1200.webp",
              "src450": "img/fabrics/official/romantika/525-600.webp",
              "src240": "img/fabrics/official/romantika/525-160.webp",
              "hex": "#dac245",
              "plain3d": true
            },
            {
              "name": "№ 526",
              "src900": "img/fabrics/official/romantika/526-1200.webp",
              "src450": "img/fabrics/official/romantika/526-600.webp",
              "src240": "img/fabrics/official/romantika/526-160.webp",
              "hex": "#ab6d58",
              "plain3d": true
            },
            {
              "name": "№ 527",
              "src900": "img/fabrics/official/romantika/527-1200.webp",
              "src450": "img/fabrics/official/romantika/527-600.webp",
              "src240": "img/fabrics/official/romantika/527-160.webp",
              "hex": "#9b818d",
              "plain3d": true
            },
            {
              "name": "№ 528",
              "src900": "img/fabrics/official/romantika/528-1200.webp",
              "src450": "img/fabrics/official/romantika/528-600.webp",
              "src240": "img/fabrics/official/romantika/528-160.webp",
              "hex": "#536f8c",
              "plain3d": true
            },
            {
              "name": "№ 529",
              "src900": "img/fabrics/official/romantika/529-1200.webp",
              "src450": "img/fabrics/official/romantika/529-600.webp",
              "src240": "img/fabrics/official/romantika/529-160.webp",
              "hex": "#2d4154",
              "plain3d": true
            },
            {
              "name": "№ 530",
              "src900": "img/fabrics/official/romantika/530-1200.webp",
              "src450": "img/fabrics/official/romantika/530-600.webp",
              "src240": "img/fabrics/official/romantika/530-160.webp",
              "hex": "#213367",
              "plain3d": true
            },
            {
              "name": "№ 531",
              "src900": "img/fabrics/official/romantika/531-1200.webp",
              "src450": "img/fabrics/official/romantika/531-600.webp",
              "src240": "img/fabrics/official/romantika/531-160.webp",
              "hex": "#677fc0",
              "plain3d": true
            }
          ]
        },
        {
          "id": "kiton",
          "title": "KITON",
          "kind": "микровелюр",
          "facts": [
            "100 000 циклов",
            "380 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/kiton/701-1200.webp",
          "colours": [
            {
              "name": "№ 701",
              "src900": "img/fabrics/official/kiton/701-1200.webp",
              "src450": "img/fabrics/official/kiton/701-600.webp",
              "src240": "img/fabrics/official/kiton/701-160.webp",
              "hex": "#c3c8bf"
            },
            {
              "name": "№ 702",
              "src900": "img/fabrics/official/kiton/702-1200.webp",
              "src450": "img/fabrics/official/kiton/702-600.webp",
              "src240": "img/fabrics/official/kiton/702-160.webp",
              "hex": "#c7c2b0"
            },
            {
              "name": "№ 703",
              "src900": "img/fabrics/official/kiton/703-1200.webp",
              "src450": "img/fabrics/official/kiton/703-600.webp",
              "src240": "img/fabrics/official/kiton/703-160.webp",
              "hex": "#afafa2"
            },
            {
              "name": "№ 704",
              "src900": "img/fabrics/official/kiton/704-1200.webp",
              "src450": "img/fabrics/official/kiton/704-600.webp",
              "src240": "img/fabrics/official/kiton/704-160.webp",
              "hex": "#6e8082"
            },
            {
              "name": "№ 705",
              "src900": "img/fabrics/official/kiton/705-1200.webp",
              "src450": "img/fabrics/official/kiton/705-600.webp",
              "src240": "img/fabrics/official/kiton/705-160.webp",
              "hex": "#66695f"
            },
            {
              "name": "№ 706",
              "src900": "img/fabrics/official/kiton/706-1200.webp",
              "src450": "img/fabrics/official/kiton/706-600.webp",
              "src240": "img/fabrics/official/kiton/706-160.webp",
              "hex": "#6d6351"
            },
            {
              "name": "№ 707",
              "src900": "img/fabrics/official/kiton/707-1200.webp",
              "src450": "img/fabrics/official/kiton/707-600.webp",
              "src240": "img/fabrics/official/kiton/707-160.webp",
              "hex": "#1d3646"
            },
            {
              "name": "№ 708",
              "src900": "img/fabrics/official/kiton/708-1200.webp",
              "src450": "img/fabrics/official/kiton/708-600.webp",
              "src240": "img/fabrics/official/kiton/708-160.webp",
              "hex": "#2b392e"
            },
            {
              "name": "№ 709",
              "src900": "img/fabrics/official/kiton/709-1200.webp",
              "src450": "img/fabrics/official/kiton/709-600.webp",
              "src240": "img/fabrics/official/kiton/709-160.webp",
              "hex": "#085242"
            },
            {
              "name": "№ 710",
              "src900": "img/fabrics/official/kiton/710-1200.webp",
              "src450": "img/fabrics/official/kiton/710-600.webp",
              "src240": "img/fabrics/official/kiton/710-160.webp",
              "hex": "#3d322a"
            },
            {
              "name": "№ 711",
              "src900": "img/fabrics/official/kiton/711-1200.webp",
              "src450": "img/fabrics/official/kiton/711-600.webp",
              "src240": "img/fabrics/official/kiton/711-160.webp",
              "hex": "#444f51"
            },
            {
              "name": "№ 712",
              "src900": "img/fabrics/official/kiton/712-1200.webp",
              "src450": "img/fabrics/official/kiton/712-600.webp",
              "src240": "img/fabrics/official/kiton/712-160.webp",
              "hex": "#51646f"
            },
            {
              "name": "№ 713",
              "src900": "img/fabrics/official/kiton/713-1200.webp",
              "src450": "img/fabrics/official/kiton/713-600.webp",
              "src240": "img/fabrics/official/kiton/713-160.webp",
              "hex": "#3a434b"
            },
            {
              "name": "№ 714",
              "src900": "img/fabrics/official/kiton/714-1200.webp",
              "src450": "img/fabrics/official/kiton/714-600.webp",
              "src240": "img/fabrics/official/kiton/714-160.webp",
              "hex": "#948778"
            },
            {
              "name": "№ 715",
              "src900": "img/fabrics/official/kiton/715-1200.webp",
              "src450": "img/fabrics/official/kiton/715-600.webp",
              "src240": "img/fabrics/official/kiton/715-160.webp",
              "hex": "#455a6b"
            },
            {
              "name": "№ 716",
              "src900": "img/fabrics/official/kiton/716-1200.webp",
              "src450": "img/fabrics/official/kiton/716-600.webp",
              "src240": "img/fabrics/official/kiton/716-160.webp",
              "hex": "#808475"
            },
            {
              "name": "№ 717",
              "src900": "img/fabrics/official/kiton/717-1200.webp",
              "src450": "img/fabrics/official/kiton/717-600.webp",
              "src240": "img/fabrics/official/kiton/717-160.webp",
              "hex": "#7c6c50"
            },
            {
              "name": "№ 718",
              "src900": "img/fabrics/official/kiton/718-1200.webp",
              "src450": "img/fabrics/official/kiton/718-600.webp",
              "src240": "img/fabrics/official/kiton/718-160.webp",
              "hex": "#285d60"
            },
            {
              "name": "№ 719",
              "src900": "img/fabrics/official/kiton/719-1200.webp",
              "src450": "img/fabrics/official/kiton/719-600.webp",
              "src240": "img/fabrics/official/kiton/719-160.webp",
              "hex": "#ca8206"
            },
            {
              "name": "№ 720",
              "src900": "img/fabrics/official/kiton/720-1200.webp",
              "src450": "img/fabrics/official/kiton/720-600.webp",
              "src240": "img/fabrics/official/kiton/720-160.webp",
              "hex": "#985951"
            },
            {
              "name": "№ 721",
              "src900": "img/fabrics/official/kiton/721-1200.webp",
              "src450": "img/fabrics/official/kiton/721-600.webp",
              "src240": "img/fabrics/official/kiton/721-160.webp",
              "hex": "#78606e"
            },
            {
              "name": "№ 722",
              "src900": "img/fabrics/official/kiton/722-1200.webp",
              "src450": "img/fabrics/official/kiton/722-600.webp",
              "src240": "img/fabrics/official/kiton/722-160.webp",
              "hex": "#717472"
            },
            {
              "name": "№ 723",
              "src900": "img/fabrics/official/kiton/723-1200.webp",
              "src450": "img/fabrics/official/kiton/723-600.webp",
              "src240": "img/fabrics/official/kiton/723-160.webp",
              "hex": "#69685e"
            },
            {
              "name": "№ 724",
              "src900": "img/fabrics/official/kiton/724-1200.webp",
              "src450": "img/fabrics/official/kiton/724-600.webp",
              "src240": "img/fabrics/official/kiton/724-160.webp",
              "hex": "#0e4d56"
            },
            {
              "name": "№ 725",
              "src900": "img/fabrics/official/kiton/725-1200.webp",
              "src450": "img/fabrics/official/kiton/725-600.webp",
              "src240": "img/fabrics/official/kiton/725-160.webp",
              "hex": "#3e413d"
            },
            {
              "name": "№ 726",
              "src900": "img/fabrics/official/kiton/726-1200.webp",
              "src450": "img/fabrics/official/kiton/726-600.webp",
              "src240": "img/fabrics/official/kiton/726-160.webp",
              "hex": "#48402f"
            },
            {
              "name": "№ 727",
              "src900": "img/fabrics/official/kiton/727-1200.webp",
              "src450": "img/fabrics/official/kiton/727-600.webp",
              "src240": "img/fabrics/official/kiton/727-160.webp",
              "hex": "#101018"
            }
          ]
        },
        {
          "id": "teddy",
          "title": "TEDDY",
          "kind": "бархат",
          "facts": [
            "100 000 циклов",
            "430 ± 20 г/м²",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/teddy/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/teddy/01-1200.webp",
              "src450": "img/fabrics/official/teddy/01-600.webp",
              "src240": "img/fabrics/official/teddy/01-160.webp",
              "hex": "#f2f3ec",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/teddy/03-1200.webp",
              "src450": "img/fabrics/official/teddy/03-600.webp",
              "src240": "img/fabrics/official/teddy/03-160.webp",
              "hex": "#e7e7d4",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/teddy/04-1200.webp",
              "src450": "img/fabrics/official/teddy/04-600.webp",
              "src240": "img/fabrics/official/teddy/04-160.webp",
              "hex": "#d8d3b8",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/teddy/05-1200.webp",
              "src450": "img/fabrics/official/teddy/05-600.webp",
              "src240": "img/fabrics/official/teddy/05-160.webp",
              "hex": "#dad8c9",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/teddy/07-1200.webp",
              "src450": "img/fabrics/official/teddy/07-600.webp",
              "src240": "img/fabrics/official/teddy/07-160.webp",
              "hex": "#a39379",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/teddy/08-1200.webp",
              "src450": "img/fabrics/official/teddy/08-600.webp",
              "src240": "img/fabrics/official/teddy/08-160.webp",
              "hex": "#e3cfb2",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/teddy/09-1200.webp",
              "src450": "img/fabrics/official/teddy/09-600.webp",
              "src240": "img/fabrics/official/teddy/09-160.webp",
              "hex": "#dcc2a6",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/teddy/10-1200.webp",
              "src450": "img/fabrics/official/teddy/10-600.webp",
              "src240": "img/fabrics/official/teddy/10-160.webp",
              "hex": "#ae8f67",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/teddy/11-1200.webp",
              "src450": "img/fabrics/official/teddy/11-600.webp",
              "src240": "img/fabrics/official/teddy/11-160.webp",
              "hex": "#c7a954",
              "plain3d": true
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/teddy/14-1200.webp",
              "src450": "img/fabrics/official/teddy/14-600.webp",
              "src240": "img/fabrics/official/teddy/14-160.webp",
              "hex": "#8e7b6b",
              "plain3d": true
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/teddy/15-1200.webp",
              "src450": "img/fabrics/official/teddy/15-600.webp",
              "src240": "img/fabrics/official/teddy/15-160.webp",
              "hex": "#483425",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/teddy/16-1200.webp",
              "src450": "img/fabrics/official/teddy/16-600.webp",
              "src240": "img/fabrics/official/teddy/16-160.webp",
              "hex": "#3a312d",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/teddy/17-1200.webp",
              "src450": "img/fabrics/official/teddy/17-600.webp",
              "src240": "img/fabrics/official/teddy/17-160.webp",
              "hex": "#63717c",
              "plain3d": true
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/teddy/18-1200.webp",
              "src450": "img/fabrics/official/teddy/18-600.webp",
              "src240": "img/fabrics/official/teddy/18-160.webp",
              "hex": "#49545a",
              "plain3d": true
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/teddy/20-1200.webp",
              "src450": "img/fabrics/official/teddy/20-600.webp",
              "src240": "img/fabrics/official/teddy/20-160.webp",
              "hex": "#333333",
              "plain3d": true
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/teddy/21-1200.webp",
              "src450": "img/fabrics/official/teddy/21-600.webp",
              "src240": "img/fabrics/official/teddy/21-160.webp",
              "hex": "#202020",
              "plain3d": true
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/teddy/22-1200.webp",
              "src450": "img/fabrics/official/teddy/22-600.webp",
              "src240": "img/fabrics/official/teddy/22-160.webp",
              "hex": "#bcbfbc",
              "plain3d": true
            },
            {
              "name": "№ 23",
              "src900": "img/fabrics/official/teddy/23-1200.webp",
              "src450": "img/fabrics/official/teddy/23-600.webp",
              "src240": "img/fabrics/official/teddy/23-160.webp",
              "hex": "#c6c9c1",
              "plain3d": true
            },
            {
              "name": "№ 24",
              "src900": "img/fabrics/official/teddy/24-1200.webp",
              "src450": "img/fabrics/official/teddy/24-600.webp",
              "src240": "img/fabrics/official/teddy/24-160.webp",
              "hex": "#a5a7a2",
              "plain3d": true
            },
            {
              "name": "№ 26",
              "src900": "img/fabrics/official/teddy/26-1200.webp",
              "src450": "img/fabrics/official/teddy/26-600.webp",
              "src240": "img/fabrics/official/teddy/26-160.webp",
              "hex": "#d2aa9f",
              "plain3d": true
            },
            {
              "name": "№ 27",
              "src900": "img/fabrics/official/teddy/27-1200.webp",
              "src450": "img/fabrics/official/teddy/27-600.webp",
              "src240": "img/fabrics/official/teddy/27-160.webp",
              "hex": "#eedad6",
              "plain3d": true
            },
            {
              "name": "№ 28",
              "src900": "img/fabrics/official/teddy/28-1200.webp",
              "src450": "img/fabrics/official/teddy/28-600.webp",
              "src240": "img/fabrics/official/teddy/28-160.webp",
              "hex": "#d3f0f3",
              "plain3d": true
            },
            {
              "name": "№ 29",
              "src900": "img/fabrics/official/teddy/29-1200.webp",
              "src450": "img/fabrics/official/teddy/29-600.webp",
              "src240": "img/fabrics/official/teddy/29-160.webp",
              "hex": "#c5d0b8",
              "plain3d": true
            },
            {
              "name": "№ 35",
              "src900": "img/fabrics/official/teddy/35-1200.webp",
              "src450": "img/fabrics/official/teddy/35-600.webp",
              "src240": "img/fabrics/official/teddy/35-160.webp",
              "hex": "#93a050",
              "plain3d": true
            },
            {
              "name": "№ 133",
              "src900": "img/fabrics/official/teddy/133-1200.webp",
              "src450": "img/fabrics/official/teddy/133-600.webp",
              "src240": "img/fabrics/official/teddy/133-160.webp",
              "hex": "#178da4",
              "plain3d": true
            },
            {
              "name": "№ 626",
              "src900": "img/fabrics/official/teddy/626-1200.webp",
              "src450": "img/fabrics/official/teddy/626-600.webp",
              "src240": "img/fabrics/official/teddy/626-160.webp",
              "hex": "#085647",
              "plain3d": true
            },
            {
              "name": "№ 628",
              "src900": "img/fabrics/official/teddy/628-1200.webp",
              "src450": "img/fabrics/official/teddy/628-600.webp",
              "src240": "img/fabrics/official/teddy/628-160.webp",
              "hex": "#f1d018",
              "plain3d": true
            },
            {
              "name": "№ 633",
              "src900": "img/fabrics/official/teddy/633-1200.webp",
              "src450": "img/fabrics/official/teddy/633-600.webp",
              "src240": "img/fabrics/official/teddy/633-160.webp",
              "hex": "#9a7c7b",
              "plain3d": true
            },
            {
              "name": "№ 638",
              "src900": "img/fabrics/official/teddy/638-1200.webp",
              "src450": "img/fabrics/official/teddy/638-600.webp",
              "src240": "img/fabrics/official/teddy/638-160.webp",
              "hex": "#906995",
              "plain3d": true
            },
            {
              "name": "№ 640",
              "src900": "img/fabrics/official/teddy/640-1200.webp",
              "src450": "img/fabrics/official/teddy/640-600.webp",
              "src240": "img/fabrics/official/teddy/640-160.webp",
              "hex": "#5d2249",
              "plain3d": true
            },
            {
              "name": "№ 641",
              "src900": "img/fabrics/official/teddy/641-1200.webp",
              "src450": "img/fabrics/official/teddy/641-600.webp",
              "src240": "img/fabrics/official/teddy/641-160.webp",
              "hex": "#d34a91",
              "plain3d": true
            },
            {
              "name": "№ 643",
              "src900": "img/fabrics/official/teddy/643-1200.webp",
              "src450": "img/fabrics/official/teddy/643-600.webp",
              "src240": "img/fabrics/official/teddy/643-160.webp",
              "hex": "#a02349",
              "plain3d": true
            },
            {
              "name": "№ 644",
              "src900": "img/fabrics/official/teddy/644-1200.webp",
              "src450": "img/fabrics/official/teddy/644-600.webp",
              "src240": "img/fabrics/official/teddy/644-160.webp",
              "hex": "#961b30",
              "plain3d": true
            },
            {
              "name": "№ 646",
              "src900": "img/fabrics/official/teddy/646-1200.webp",
              "src450": "img/fabrics/official/teddy/646-600.webp",
              "src240": "img/fabrics/official/teddy/646-160.webp",
              "hex": "#581f2f",
              "plain3d": true
            },
            {
              "name": "№ 654",
              "src900": "img/fabrics/official/teddy/654-1200.webp",
              "src450": "img/fabrics/official/teddy/654-600.webp",
              "src240": "img/fabrics/official/teddy/654-160.webp",
              "hex": "#31bcb9",
              "plain3d": true
            },
            {
              "name": "№ 663",
              "src900": "img/fabrics/official/teddy/663-1200.webp",
              "src450": "img/fabrics/official/teddy/663-600.webp",
              "src240": "img/fabrics/official/teddy/663-160.webp",
              "hex": "#1c8394",
              "plain3d": true
            },
            {
              "name": "№ 666",
              "src900": "img/fabrics/official/teddy/666-1200.webp",
              "src450": "img/fabrics/official/teddy/666-600.webp",
              "src240": "img/fabrics/official/teddy/666-160.webp",
              "hex": "#042450",
              "plain3d": true
            },
            {
              "name": "№ 727",
              "src900": "img/fabrics/official/teddy/727-1200.webp",
              "src450": "img/fabrics/official/teddy/727-600.webp",
              "src240": "img/fabrics/official/teddy/727-160.webp",
              "hex": "#3f3331",
              "plain3d": true
            },
            {
              "name": "№ 731",
              "src900": "img/fabrics/official/teddy/731-1200.webp",
              "src450": "img/fabrics/official/teddy/731-600.webp",
              "src240": "img/fabrics/official/teddy/731-160.webp",
              "hex": "#af9179",
              "plain3d": true
            },
            {
              "name": "№ 818",
              "src900": "img/fabrics/official/teddy/818-1200.webp",
              "src450": "img/fabrics/official/teddy/818-600.webp",
              "src240": "img/fabrics/official/teddy/818-160.webp",
              "hex": "#d5e89b",
              "plain3d": true
            },
            {
              "name": "№ 826",
              "src900": "img/fabrics/official/teddy/826-1200.webp",
              "src450": "img/fabrics/official/teddy/826-600.webp",
              "src240": "img/fabrics/official/teddy/826-160.webp",
              "hex": "#52d8f0",
              "plain3d": true
            },
            {
              "name": "№ 833",
              "src900": "img/fabrics/official/teddy/833-1200.webp",
              "src450": "img/fabrics/official/teddy/833-600.webp",
              "src240": "img/fabrics/official/teddy/833-160.webp",
              "hex": "#fca1be",
              "plain3d": true
            }
          ]
        },
        {
          "id": "crush",
          "title": "CRUSH",
          "kind": "микровелюр с мятым ворсом («мрамор»)",
          "facts": [
            "90 000 циклов",
            "500 г/м.п.",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/crush/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/crush/01-1200.webp",
              "src450": "img/fabrics/official/crush/01-600.webp",
              "src240": "img/fabrics/official/crush/01-160.webp",
              "hex": "#f3f3f3"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/crush/02-1200.webp",
              "src450": "img/fabrics/official/crush/02-600.webp",
              "src240": "img/fabrics/official/crush/02-160.webp",
              "hex": "#eae0dd"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/crush/03-1200.webp",
              "src450": "img/fabrics/official/crush/03-600.webp",
              "src240": "img/fabrics/official/crush/03-160.webp",
              "hex": "#d0c5c4"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/crush/04-1200.webp",
              "src450": "img/fabrics/official/crush/04-600.webp",
              "src240": "img/fabrics/official/crush/04-160.webp",
              "hex": "#d1c4c6"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/crush/05-1200.webp",
              "src450": "img/fabrics/official/crush/05-600.webp",
              "src240": "img/fabrics/official/crush/05-160.webp",
              "hex": "#d9c5b7"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/crush/06-1200.webp",
              "src450": "img/fabrics/official/crush/06-600.webp",
              "src240": "img/fabrics/official/crush/06-160.webp",
              "hex": "#c1b3ab"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/crush/07-1200.webp",
              "src450": "img/fabrics/official/crush/07-600.webp",
              "src240": "img/fabrics/official/crush/07-160.webp",
              "hex": "#cccfd3"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/crush/08-1200.webp",
              "src450": "img/fabrics/official/crush/08-600.webp",
              "src240": "img/fabrics/official/crush/08-160.webp",
              "hex": "#938b8d"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/crush/09-1200.webp",
              "src450": "img/fabrics/official/crush/09-600.webp",
              "src240": "img/fabrics/official/crush/09-160.webp",
              "hex": "#544749"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/crush/11-1200.webp",
              "src450": "img/fabrics/official/crush/11-600.webp",
              "src240": "img/fabrics/official/crush/11-160.webp",
              "hex": "#83a671"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/crush/12-1200.webp",
              "src450": "img/fabrics/official/crush/12-600.webp",
              "src240": "img/fabrics/official/crush/12-160.webp",
              "hex": "#406353"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/crush/13-1200.webp",
              "src450": "img/fabrics/official/crush/13-600.webp",
              "src240": "img/fabrics/official/crush/13-160.webp",
              "hex": "#338893"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/crush/14-1200.webp",
              "src450": "img/fabrics/official/crush/14-600.webp",
              "src240": "img/fabrics/official/crush/14-160.webp",
              "hex": "#bfdde0"
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/crush/15-1200.webp",
              "src450": "img/fabrics/official/crush/15-600.webp",
              "src240": "img/fabrics/official/crush/15-160.webp",
              "hex": "#495e94"
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/crush/16-1200.webp",
              "src450": "img/fabrics/official/crush/16-600.webp",
              "src240": "img/fabrics/official/crush/16-160.webp",
              "hex": "#785173"
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/crush/17-1200.webp",
              "src450": "img/fabrics/official/crush/17-600.webp",
              "src240": "img/fabrics/official/crush/17-160.webp",
              "hex": "#313037"
            },
            {
              "name": "№ 18",
              "src900": "img/fabrics/official/crush/18-1200.webp",
              "src450": "img/fabrics/official/crush/18-600.webp",
              "src240": "img/fabrics/official/crush/18-160.webp",
              "hex": "#dcd8d5",
              "plain3d": true
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/crush/19-1200.webp",
              "src450": "img/fabrics/official/crush/19-600.webp",
              "src240": "img/fabrics/official/crush/19-160.webp",
              "hex": "#c5beb8"
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/crush/20-1200.webp",
              "src450": "img/fabrics/official/crush/20-600.webp",
              "src240": "img/fabrics/official/crush/20-160.webp",
              "hex": "#b9aea5"
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/crush/21-1200.webp",
              "src450": "img/fabrics/official/crush/21-600.webp",
              "src240": "img/fabrics/official/crush/21-160.webp",
              "hex": "#756e6c"
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/crush/22-1200.webp",
              "src450": "img/fabrics/official/crush/22-600.webp",
              "src240": "img/fabrics/official/crush/22-160.webp",
              "hex": "#33373c"
            },
            {
              "name": "№ 24",
              "src900": "img/fabrics/official/crush/24-1200.webp",
              "src450": "img/fabrics/official/crush/24-600.webp",
              "src240": "img/fabrics/official/crush/24-160.webp",
              "hex": "#918d8c"
            },
            {
              "name": "№ 28",
              "src900": "img/fabrics/official/crush/28-1200.webp",
              "src450": "img/fabrics/official/crush/28-600.webp",
              "src240": "img/fabrics/official/crush/28-160.webp",
              "hex": "#456893"
            },
            {
              "name": "№ 29",
              "src900": "img/fabrics/official/crush/29-1200.webp",
              "src450": "img/fabrics/official/crush/29-600.webp",
              "src240": "img/fabrics/official/crush/29-160.webp",
              "hex": "#3a4a57"
            },
            {
              "name": "№ 30",
              "src900": "img/fabrics/official/crush/30-1200.webp",
              "src450": "img/fabrics/official/crush/30-600.webp",
              "src240": "img/fabrics/official/crush/30-160.webp",
              "hex": "#1d4343"
            },
            {
              "name": "№ 31",
              "src900": "img/fabrics/official/crush/31-1200.webp",
              "src450": "img/fabrics/official/crush/31-600.webp",
              "src240": "img/fabrics/official/crush/31-160.webp",
              "hex": "#07354b"
            },
            {
              "name": "№ 32",
              "src900": "img/fabrics/official/crush/32-1200.webp",
              "src450": "img/fabrics/official/crush/32-600.webp",
              "src240": "img/fabrics/official/crush/32-160.webp",
              "hex": "#052a23"
            },
            {
              "name": "№ 33",
              "src900": "img/fabrics/official/crush/33-1200.webp",
              "src450": "img/fabrics/official/crush/33-600.webp",
              "src240": "img/fabrics/official/crush/33-160.webp",
              "hex": "#648581"
            },
            {
              "name": "№ 34",
              "src900": "img/fabrics/official/crush/34-1200.webp",
              "src450": "img/fabrics/official/crush/34-600.webp",
              "src240": "img/fabrics/official/crush/34-160.webp",
              "hex": "#a6ac9d"
            },
            {
              "name": "№ 36",
              "src900": "img/fabrics/official/crush/36-1200.webp",
              "src450": "img/fabrics/official/crush/36-600.webp",
              "src240": "img/fabrics/official/crush/36-160.webp",
              "hex": "#3d1016"
            },
            {
              "name": "№ 37",
              "src900": "img/fabrics/official/crush/37-1200.webp",
              "src450": "img/fabrics/official/crush/37-600.webp",
              "src240": "img/fabrics/official/crush/37-160.webp",
              "hex": "#b07589"
            }
          ]
        }
      ]
    },
    {
      "id": "bukle",
      "title": "Букле",
      "collections": [
        {
          "id": "ricca",
          "title": "RICCA",
          "kind": "букле",
          "facts": [],
          "texture": "img/fabrics/ricca/01-1200.webp",
          "colours": [
            {
              "name": "Серый меланж",
              "src900": "img/fabrics/ricca/01-1200.webp",
              "src450": "img/fabrics/ricca/01-600.webp",
              "src240": "img/fabrics/ricca/01-160.webp",
              "hex": "#8d8b84"
            },
            {
              "name": "Графит",
              "src900": "img/fabrics/ricca/02-1200.webp",
              "src450": "img/fabrics/ricca/02-600.webp",
              "src240": "img/fabrics/ricca/02-160.webp",
              "hex": "#212121"
            },
            {
              "name": "Тёмно-зелёный",
              "src900": "img/fabrics/ricca/03-1200.webp",
              "src450": "img/fabrics/ricca/03-600.webp",
              "src240": "img/fabrics/ricca/03-160.webp",
              "hex": "#36382b"
            },
            {
              "name": "Молочный",
              "src900": "img/fabrics/ricca/04-1200.webp",
              "src450": "img/fabrics/ricca/04-600.webp",
              "src240": "img/fabrics/ricca/04-160.webp",
              "hex": "#d8d3c8"
            },
            {
              "name": "Серо-бежевый",
              "src900": "img/fabrics/ricca/05-1200.webp",
              "src450": "img/fabrics/ricca/05-600.webp",
              "src240": "img/fabrics/ricca/05-160.webp",
              "hex": "#8e8a85"
            },
            {
              "name": "Медный меланж",
              "src900": "img/fabrics/ricca/06-1200.webp",
              "src450": "img/fabrics/ricca/06-600.webp",
              "src240": "img/fabrics/ricca/06-160.webp",
              "hex": "#473529"
            },
            {
              "name": "Чёрно-бежевая полоса",
              "src900": "img/fabrics/ricca/07-1200.webp",
              "src450": "img/fabrics/ricca/07-600.webp",
              "src240": "img/fabrics/ricca/07-160.webp",
              "hex": "#6b6054"
            },
            {
              "name": "Светло-серый меланж",
              "src900": "img/fabrics/ricca/08-1200.webp",
              "src450": "img/fabrics/ricca/08-600.webp",
              "src240": "img/fabrics/ricca/08-160.webp",
              "hex": "#a7a39f"
            },
            {
              "name": "Тёмно-синий",
              "src900": "img/fabrics/ricca/09-1200.webp",
              "src450": "img/fabrics/ricca/09-600.webp",
              "src240": "img/fabrics/ricca/09-160.webp",
              "hex": "#1d222a"
            },
            {
              "name": "Серо-голубой меланж",
              "src900": "img/fabrics/ricca/10-1200.webp",
              "src450": "img/fabrics/ricca/10-600.webp",
              "src240": "img/fabrics/ricca/10-160.webp",
              "hex": "#7a7c81"
            },
            {
              "name": "Льняной",
              "src900": "img/fabrics/ricca/11-1200.webp",
              "src450": "img/fabrics/ricca/11-600.webp",
              "src240": "img/fabrics/ricca/11-160.webp",
              "hex": "#aaaeac"
            },
            {
              "name": "Дымчатый с розовой нитью",
              "src900": "img/fabrics/ricca/12-1200.webp",
              "src450": "img/fabrics/ricca/12-600.webp",
              "src240": "img/fabrics/ricca/12-160.webp",
              "hex": "#7c7c7e"
            },
            {
              "name": "Песочный с белой нитью",
              "src900": "img/fabrics/ricca/13-1200.webp",
              "src450": "img/fabrics/ricca/13-600.webp",
              "src240": "img/fabrics/ricca/13-160.webp",
              "hex": "#918c82"
            },
            {
              "name": "Серый твид",
              "src900": "img/fabrics/ricca/14-1200.webp",
              "src450": "img/fabrics/ricca/14-600.webp",
              "src240": "img/fabrics/ricca/14-160.webp",
              "hex": "#797a7e"
            },
            {
              "name": "Белый с чёрными пятнами",
              "src900": "img/fabrics/ricca/15-1200.webp",
              "src450": "img/fabrics/ricca/15-600.webp",
              "src240": "img/fabrics/ricca/15-160.webp",
              "hex": "#a1a2a1"
            },
            {
              "name": "Чёрно-белый узор",
              "src900": "img/fabrics/ricca/16-1200.webp",
              "src450": "img/fabrics/ricca/16-600.webp",
              "src240": "img/fabrics/ricca/16-160.webp",
              "hex": "#61625f"
            },
            {
              "name": "Оливковый с розовым",
              "src900": "img/fabrics/ricca/17-1200.webp",
              "src450": "img/fabrics/ricca/17-600.webp",
              "src240": "img/fabrics/ricca/17-160.webp",
              "hex": "#88816f"
            },
            {
              "name": "Чёрный с белыми пятнами",
              "src900": "img/fabrics/ricca/18-1200.webp",
              "src450": "img/fabrics/ricca/18-600.webp",
              "src240": "img/fabrics/ricca/18-160.webp",
              "hex": "#555453"
            }
          ]
        },
        {
          "id": "coco",
          "title": "COCO",
          "kind": "букле",
          "facts": [
            "65 000 циклов",
            "480 г/м²",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/coco/000-1200.webp",
          "colours": [
            {
              "name": "№ 000",
              "src900": "img/fabrics/official/coco/000-1200.webp",
              "src450": "img/fabrics/official/coco/000-600.webp",
              "src240": "img/fabrics/official/coco/000-160.webp",
              "hex": "#f5f1ea"
            },
            {
              "name": "№ 110",
              "src900": "img/fabrics/official/coco/110-1200.webp",
              "src450": "img/fabrics/official/coco/110-600.webp",
              "src240": "img/fabrics/official/coco/110-160.webp",
              "hex": "#efe6d4"
            },
            {
              "name": "№ 238",
              "src900": "img/fabrics/official/coco/238-1200.webp",
              "src450": "img/fabrics/official/coco/238-600.webp",
              "src240": "img/fabrics/official/coco/238-160.webp",
              "hex": "#6a5959"
            },
            {
              "name": "№ 260",
              "src900": "img/fabrics/official/coco/260-1200.webp",
              "src450": "img/fabrics/official/coco/260-600.webp",
              "src240": "img/fabrics/official/coco/260-160.webp",
              "hex": "#baa188"
            },
            {
              "name": "№ 380",
              "src900": "img/fabrics/official/coco/380-1200.webp",
              "src450": "img/fabrics/official/coco/380-600.webp",
              "src240": "img/fabrics/official/coco/380-160.webp",
              "hex": "#773341"
            },
            {
              "name": "№ 422",
              "src900": "img/fabrics/official/coco/422-1200.webp",
              "src450": "img/fabrics/official/coco/422-600.webp",
              "src240": "img/fabrics/official/coco/422-160.webp",
              "hex": "#d5793f"
            },
            {
              "name": "№ 523",
              "src900": "img/fabrics/official/coco/523-1200.webp",
              "src450": "img/fabrics/official/coco/523-600.webp",
              "src240": "img/fabrics/official/coco/523-160.webp",
              "hex": "#b37833"
            },
            {
              "name": "№ 540",
              "src900": "img/fabrics/official/coco/540-1200.webp",
              "src450": "img/fabrics/official/coco/540-600.webp",
              "src240": "img/fabrics/official/coco/540-160.webp",
              "hex": "#dfaa56"
            },
            {
              "name": "№ 610",
              "src900": "img/fabrics/official/coco/610-1200.webp",
              "src450": "img/fabrics/official/coco/610-600.webp",
              "src240": "img/fabrics/official/coco/610-160.webp",
              "hex": "#d3c17c"
            },
            {
              "name": "№ 694",
              "src900": "img/fabrics/official/coco/694-1200.webp",
              "src450": "img/fabrics/official/coco/694-600.webp",
              "src240": "img/fabrics/official/coco/694-160.webp",
              "hex": "#96ada2"
            },
            {
              "name": "№ 698",
              "src900": "img/fabrics/official/coco/698-1200.webp",
              "src450": "img/fabrics/official/coco/698-600.webp",
              "src240": "img/fabrics/official/coco/698-160.webp",
              "hex": "#45544c"
            },
            {
              "name": "№ 761",
              "src900": "img/fabrics/official/coco/761-1200.webp",
              "src450": "img/fabrics/official/coco/761-600.webp",
              "src240": "img/fabrics/official/coco/761-160.webp",
              "hex": "#416a7a"
            },
            {
              "name": "№ 785",
              "src900": "img/fabrics/official/coco/785-1200.webp",
              "src450": "img/fabrics/official/coco/785-600.webp",
              "src240": "img/fabrics/official/coco/785-160.webp",
              "hex": "#3e506d"
            },
            {
              "name": "№ 904",
              "src900": "img/fabrics/official/coco/904-1200.webp",
              "src450": "img/fabrics/official/coco/904-600.webp",
              "src240": "img/fabrics/official/coco/904-160.webp",
              "hex": "#a59e9c"
            },
            {
              "name": "№ 992",
              "src900": "img/fabrics/official/coco/992-1200.webp",
              "src450": "img/fabrics/official/coco/992-600.webp",
              "src240": "img/fabrics/official/coco/992-160.webp",
              "hex": "#c4bfbb"
            },
            {
              "name": "№ 999",
              "src900": "img/fabrics/official/coco/999-1200.webp",
              "src450": "img/fabrics/official/coco/999-600.webp",
              "src240": "img/fabrics/official/coco/999-160.webp",
              "hex": "#717275"
            }
          ]
        },
        {
          "id": "noble",
          "title": "NOBLE",
          "kind": "букле",
          "facts": [
            "65 000 циклов",
            "630 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/noble/000-1200.webp",
          "colours": [
            {
              "name": "№ 000",
              "src900": "img/fabrics/official/noble/000-1200.webp",
              "src450": "img/fabrics/official/noble/000-600.webp",
              "src240": "img/fabrics/official/noble/000-160.webp",
              "hex": "#d9d5ca"
            },
            {
              "name": "№ 010",
              "src900": "img/fabrics/official/noble/010-1200.webp",
              "src450": "img/fabrics/official/noble/010-600.webp",
              "src240": "img/fabrics/official/noble/010-160.webp",
              "hex": "#d6d1c4"
            },
            {
              "name": "№ 110",
              "src900": "img/fabrics/official/noble/110-1200.webp",
              "src450": "img/fabrics/official/noble/110-600.webp",
              "src240": "img/fabrics/official/noble/110-160.webp",
              "hex": "#c6b59e"
            },
            {
              "name": "№ 161",
              "src900": "img/fabrics/official/noble/161-1200.webp",
              "src450": "img/fabrics/official/noble/161-600.webp",
              "src240": "img/fabrics/official/noble/161-160.webp",
              "hex": "#a8987f"
            },
            {
              "name": "№ 229",
              "src900": "img/fabrics/official/noble/229-1200.webp",
              "src450": "img/fabrics/official/noble/229-600.webp",
              "src240": "img/fabrics/official/noble/229-160.webp",
              "hex": "#303535"
            },
            {
              "name": "№ 230",
              "src900": "img/fabrics/official/noble/230-1200.webp",
              "src450": "img/fabrics/official/noble/230-600.webp",
              "src240": "img/fabrics/official/noble/230-160.webp",
              "hex": "#7e7370"
            },
            {
              "name": "№ 250",
              "src900": "img/fabrics/official/noble/250-1200.webp",
              "src450": "img/fabrics/official/noble/250-600.webp",
              "src240": "img/fabrics/official/noble/250-160.webp",
              "hex": "#7f4f26"
            },
            {
              "name": "№ 260",
              "src900": "img/fabrics/official/noble/260-1200.webp",
              "src450": "img/fabrics/official/noble/260-600.webp",
              "src240": "img/fabrics/official/noble/260-160.webp",
              "hex": "#a79382"
            },
            {
              "name": "№ 420",
              "src900": "img/fabrics/official/noble/420-1200.webp",
              "src450": "img/fabrics/official/noble/420-600.webp",
              "src240": "img/fabrics/official/noble/420-160.webp",
              "hex": "#b0937c"
            },
            {
              "name": "№ 551",
              "src900": "img/fabrics/official/noble/551-1200.webp",
              "src450": "img/fabrics/official/noble/551-600.webp",
              "src240": "img/fabrics/official/noble/551-160.webp",
              "hex": "#a67f32"
            },
            {
              "name": "№ 610",
              "src900": "img/fabrics/official/noble/610-1200.webp",
              "src450": "img/fabrics/official/noble/610-600.webp",
              "src240": "img/fabrics/official/noble/610-160.webp",
              "hex": "#a59a63"
            },
            {
              "name": "№ 624",
              "src900": "img/fabrics/official/noble/624-1200.webp",
              "src450": "img/fabrics/official/noble/624-600.webp",
              "src240": "img/fabrics/official/noble/624-160.webp",
              "hex": "#5d6540"
            },
            {
              "name": "№ 669",
              "src900": "img/fabrics/official/noble/669-1200.webp",
              "src450": "img/fabrics/official/noble/669-600.webp",
              "src240": "img/fabrics/official/noble/669-160.webp",
              "hex": "#213627"
            },
            {
              "name": "№ 754",
              "src900": "img/fabrics/official/noble/754-1200.webp",
              "src450": "img/fabrics/official/noble/754-600.webp",
              "src240": "img/fabrics/official/noble/754-160.webp",
              "hex": "#435e63"
            },
            {
              "name": "№ 758",
              "src900": "img/fabrics/official/noble/758-1200.webp",
              "src450": "img/fabrics/official/noble/758-600.webp",
              "src240": "img/fabrics/official/noble/758-160.webp",
              "hex": "#203949"
            },
            {
              "name": "№ 786",
              "src900": "img/fabrics/official/noble/786-1200.webp",
              "src450": "img/fabrics/official/noble/786-600.webp",
              "src240": "img/fabrics/official/noble/786-160.webp",
              "hex": "#233151"
            },
            {
              "name": "№ 793",
              "src900": "img/fabrics/official/noble/793-1200.webp",
              "src450": "img/fabrics/official/noble/793-600.webp",
              "src240": "img/fabrics/official/noble/793-160.webp",
              "hex": "#708281"
            },
            {
              "name": "№ 870",
              "src900": "img/fabrics/official/noble/870-1200.webp",
              "src450": "img/fabrics/official/noble/870-600.webp",
              "src240": "img/fabrics/official/noble/870-160.webp",
              "hex": "#78616f"
            },
            {
              "name": "№ 981",
              "src900": "img/fabrics/official/noble/981-1200.webp",
              "src450": "img/fabrics/official/noble/981-600.webp",
              "src240": "img/fabrics/official/noble/981-160.webp",
              "hex": "#635f65"
            },
            {
              "name": "№ 996",
              "src900": "img/fabrics/official/noble/996-1200.webp",
              "src450": "img/fabrics/official/noble/996-600.webp",
              "src240": "img/fabrics/official/noble/996-160.webp",
              "hex": "#6c7171"
            }
          ]
        },
        {
          "id": "pique",
          "title": "PIQUE",
          "kind": "букле",
          "facts": [
            "50 000 циклов",
            "500 г/м²"
          ],
          "texture": "img/fabrics/official/pique/001-1200.webp",
          "colours": [
            {
              "name": "№ 001",
              "src900": "img/fabrics/official/pique/001-1200.webp",
              "src450": "img/fabrics/official/pique/001-600.webp",
              "src240": "img/fabrics/official/pique/001-160.webp",
              "hex": "#adaca3"
            },
            {
              "name": "№ 002",
              "src900": "img/fabrics/official/pique/002-1200.webp",
              "src450": "img/fabrics/official/pique/002-600.webp",
              "src240": "img/fabrics/official/pique/002-160.webp",
              "hex": "#a4a094"
            },
            {
              "name": "№ 003",
              "src900": "img/fabrics/official/pique/003-1200.webp",
              "src450": "img/fabrics/official/pique/003-600.webp",
              "src240": "img/fabrics/official/pique/003-160.webp",
              "hex": "#9e9283"
            },
            {
              "name": "№ 004",
              "src900": "img/fabrics/official/pique/004-1200.webp",
              "src450": "img/fabrics/official/pique/004-600.webp",
              "src240": "img/fabrics/official/pique/004-160.webp",
              "hex": "#8e8c83"
            },
            {
              "name": "№ 005",
              "src900": "img/fabrics/official/pique/005-1200.webp",
              "src450": "img/fabrics/official/pique/005-600.webp",
              "src240": "img/fabrics/official/pique/005-160.webp",
              "hex": "#5c584f"
            },
            {
              "name": "№ 006",
              "src900": "img/fabrics/official/pique/006-1200.webp",
              "src450": "img/fabrics/official/pique/006-600.webp",
              "src240": "img/fabrics/official/pique/006-160.webp",
              "hex": "#75695d"
            },
            {
              "name": "№ 007",
              "src900": "img/fabrics/official/pique/007-1200.webp",
              "src450": "img/fabrics/official/pique/007-600.webp",
              "src240": "img/fabrics/official/pique/007-160.webp",
              "hex": "#7b796a"
            },
            {
              "name": "№ 008",
              "src900": "img/fabrics/official/pique/008-1200.webp",
              "src450": "img/fabrics/official/pique/008-600.webp",
              "src240": "img/fabrics/official/pique/008-160.webp",
              "hex": "#43554f"
            },
            {
              "name": "№ 009",
              "src900": "img/fabrics/official/pique/009-1200.webp",
              "src450": "img/fabrics/official/pique/009-600.webp",
              "src240": "img/fabrics/official/pique/009-160.webp",
              "hex": "#364957"
            },
            {
              "name": "№ 010",
              "src900": "img/fabrics/official/pique/010-1200.webp",
              "src450": "img/fabrics/official/pique/010-600.webp",
              "src240": "img/fabrics/official/pique/010-160.webp",
              "hex": "#9e9c91"
            },
            {
              "name": "№ 011",
              "src900": "img/fabrics/official/pique/011-1200.webp",
              "src450": "img/fabrics/official/pique/011-600.webp",
              "src240": "img/fabrics/official/pique/011-160.webp",
              "hex": "#979594"
            },
            {
              "name": "№ 012",
              "src900": "img/fabrics/official/pique/012-1200.webp",
              "src450": "img/fabrics/official/pique/012-600.webp",
              "src240": "img/fabrics/official/pique/012-160.webp",
              "hex": "#6e6d69"
            },
            {
              "name": "№ 013",
              "src900": "img/fabrics/official/pique/013-1200.webp",
              "src450": "img/fabrics/official/pique/013-600.webp",
              "src240": "img/fabrics/official/pique/013-160.webp",
              "hex": "#5c5e5e"
            },
            {
              "name": "№ 014",
              "src900": "img/fabrics/official/pique/014-1200.webp",
              "src450": "img/fabrics/official/pique/014-600.webp",
              "src240": "img/fabrics/official/pique/014-160.webp",
              "hex": "#474b4b"
            }
          ]
        },
        {
          "id": "positiv",
          "title": "POSITIV",
          "kind": "букле",
          "facts": [
            "75 000 циклов",
            "910 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/positiv/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/positiv/01-1200.webp",
              "src450": "img/fabrics/official/positiv/01-600.webp",
              "src240": "img/fabrics/official/positiv/01-160.webp",
              "hex": "#f0eae5",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/positiv/02-1200.webp",
              "src450": "img/fabrics/official/positiv/02-600.webp",
              "src240": "img/fabrics/official/positiv/02-160.webp",
              "hex": "#e9dbd2",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/positiv/03-1200.webp",
              "src450": "img/fabrics/official/positiv/03-600.webp",
              "src240": "img/fabrics/official/positiv/03-160.webp",
              "hex": "#d7c0b4",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/positiv/04-1200.webp",
              "src450": "img/fabrics/official/positiv/04-600.webp",
              "src240": "img/fabrics/official/positiv/04-160.webp",
              "hex": "#b48f77",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/positiv/05-1200.webp",
              "src450": "img/fabrics/official/positiv/05-600.webp",
              "src240": "img/fabrics/official/positiv/05-160.webp",
              "hex": "#e7d8c8",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/positiv/06-1200.webp",
              "src450": "img/fabrics/official/positiv/06-600.webp",
              "src240": "img/fabrics/official/positiv/06-160.webp",
              "hex": "#ae6126",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/positiv/07-1200.webp",
              "src450": "img/fabrics/official/positiv/07-600.webp",
              "src240": "img/fabrics/official/positiv/07-160.webp",
              "hex": "#565e53",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/positiv/08-1200.webp",
              "src450": "img/fabrics/official/positiv/08-600.webp",
              "src240": "img/fabrics/official/positiv/08-160.webp",
              "hex": "#a5a691",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/positiv/09-1200.webp",
              "src450": "img/fabrics/official/positiv/09-600.webp",
              "src240": "img/fabrics/official/positiv/09-160.webp",
              "hex": "#cecbce",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/positiv/10-1200.webp",
              "src450": "img/fabrics/official/positiv/10-600.webp",
              "src240": "img/fabrics/official/positiv/10-160.webp",
              "hex": "#8d8a8e",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/positiv/11-1200.webp",
              "src450": "img/fabrics/official/positiv/11-600.webp",
              "src240": "img/fabrics/official/positiv/11-160.webp",
              "hex": "#677387",
              "plain3d": true
            }
          ]
        },
        {
          "id": "magnifico",
          "title": "MAGNIFICO",
          "kind": "букле",
          "facts": [
            "20 000 циклов",
            "720 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/magnifico/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/magnifico/01-1200.webp",
              "src450": "img/fabrics/official/magnifico/01-600.webp",
              "src240": "img/fabrics/official/magnifico/01-160.webp",
              "hex": "#c7c4c0"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/magnifico/02-1200.webp",
              "src450": "img/fabrics/official/magnifico/02-600.webp",
              "src240": "img/fabrics/official/magnifico/02-160.webp",
              "hex": "#bab7bb"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/magnifico/04-1200.webp",
              "src450": "img/fabrics/official/magnifico/04-600.webp",
              "src240": "img/fabrics/official/magnifico/04-160.webp",
              "hex": "#8d837c"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/magnifico/05-1200.webp",
              "src450": "img/fabrics/official/magnifico/05-600.webp",
              "src240": "img/fabrics/official/magnifico/05-160.webp",
              "hex": "#c2b464"
            }
          ]
        },
        {
          "id": "cano",
          "title": "CANO",
          "kind": "букле",
          "facts": [
            "65 000 циклов",
            "952 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/cano/21-1200.webp",
          "colours": [
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/cano/21-1200.webp",
              "src450": "img/fabrics/official/cano/21-600.webp",
              "src240": "img/fabrics/official/cano/21-160.webp",
              "hex": "#9e755e",
              "plain3d": true
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/cano/22-1200.webp",
              "src450": "img/fabrics/official/cano/22-600.webp",
              "src240": "img/fabrics/official/cano/22-160.webp",
              "hex": "#989f9f",
              "plain3d": true
            },
            {
              "name": "№ 23",
              "src900": "img/fabrics/official/cano/23-1200.webp",
              "src450": "img/fabrics/official/cano/23-600.webp",
              "src240": "img/fabrics/official/cano/23-160.webp",
              "hex": "#ab947b",
              "plain3d": true
            },
            {
              "name": "№ 24",
              "src900": "img/fabrics/official/cano/24-1200.webp",
              "src450": "img/fabrics/official/cano/24-600.webp",
              "src240": "img/fabrics/official/cano/24-160.webp",
              "hex": "#988558",
              "plain3d": true
            }
          ]
        }
      ]
    },
    {
      "id": "shenill",
      "title": "Шенилл",
      "collections": [
        {
          "id": "lucky",
          "title": "LUCKY",
          "kind": "шенилл",
          "facts": [
            "100 000 циклов",
            "420 г/м²"
          ],
          "texture": "img/fabrics/official/lucky/002-1200.webp",
          "colours": [
            {
              "name": "№ 002",
              "src900": "img/fabrics/official/lucky/002-1200.webp",
              "src450": "img/fabrics/official/lucky/002-600.webp",
              "src240": "img/fabrics/official/lucky/002-160.webp",
              "hex": "#cec8c0"
            },
            {
              "name": "№ 003",
              "src900": "img/fabrics/official/lucky/003-1200.webp",
              "src450": "img/fabrics/official/lucky/003-600.webp",
              "src240": "img/fabrics/official/lucky/003-160.webp",
              "hex": "#988f89"
            },
            {
              "name": "№ 021",
              "src900": "img/fabrics/official/lucky/021-1200.webp",
              "src450": "img/fabrics/official/lucky/021-600.webp",
              "src240": "img/fabrics/official/lucky/021-160.webp",
              "hex": "#a79588"
            },
            {
              "name": "№ 023",
              "src900": "img/fabrics/official/lucky/023-1200.webp",
              "src450": "img/fabrics/official/lucky/023-600.webp",
              "src240": "img/fabrics/official/lucky/023-160.webp",
              "hex": "#a89181"
            },
            {
              "name": "№ 022",
              "src900": "img/fabrics/official/lucky/022-1200.webp",
              "src450": "img/fabrics/official/lucky/022-600.webp",
              "src240": "img/fabrics/official/lucky/022-160.webp",
              "hex": "#8a7667"
            },
            {
              "name": "№ 004",
              "src900": "img/fabrics/official/lucky/004-1200.webp",
              "src450": "img/fabrics/official/lucky/004-600.webp",
              "src240": "img/fabrics/official/lucky/004-160.webp",
              "hex": "#928780"
            },
            {
              "name": "№ 005",
              "src900": "img/fabrics/official/lucky/005-1200.webp",
              "src450": "img/fabrics/official/lucky/005-600.webp",
              "src240": "img/fabrics/official/lucky/005-160.webp",
              "hex": "#453a34"
            },
            {
              "name": "№ 006",
              "src900": "img/fabrics/official/lucky/006-1200.webp",
              "src450": "img/fabrics/official/lucky/006-600.webp",
              "src240": "img/fabrics/official/lucky/006-160.webp",
              "hex": "#363232"
            },
            {
              "name": "№ 007",
              "src900": "img/fabrics/official/lucky/007-1200.webp",
              "src450": "img/fabrics/official/lucky/007-600.webp",
              "src240": "img/fabrics/official/lucky/007-160.webp",
              "hex": "#92958a"
            },
            {
              "name": "№ 009",
              "src900": "img/fabrics/official/lucky/009-1200.webp",
              "src450": "img/fabrics/official/lucky/009-600.webp",
              "src240": "img/fabrics/official/lucky/009-160.webp",
              "hex": "#252b25"
            },
            {
              "name": "№ 008",
              "src900": "img/fabrics/official/lucky/008-1200.webp",
              "src450": "img/fabrics/official/lucky/008-600.webp",
              "src240": "img/fabrics/official/lucky/008-160.webp",
              "hex": "#3b382c"
            },
            {
              "name": "№ 010",
              "src900": "img/fabrics/official/lucky/010-1200.webp",
              "src450": "img/fabrics/official/lucky/010-600.webp",
              "src240": "img/fabrics/official/lucky/010-160.webp",
              "hex": "#8b5830"
            },
            {
              "name": "№ 011",
              "src900": "img/fabrics/official/lucky/011-1200.webp",
              "src450": "img/fabrics/official/lucky/011-600.webp",
              "src240": "img/fabrics/official/lucky/011-160.webp",
              "hex": "#64393b"
            },
            {
              "name": "№ 012",
              "src900": "img/fabrics/official/lucky/012-1200.webp",
              "src450": "img/fabrics/official/lucky/012-600.webp",
              "src240": "img/fabrics/official/lucky/012-160.webp",
              "hex": "#184a56"
            },
            {
              "name": "№ 013",
              "src900": "img/fabrics/official/lucky/013-1200.webp",
              "src450": "img/fabrics/official/lucky/013-600.webp",
              "src240": "img/fabrics/official/lucky/013-160.webp",
              "hex": "#3f4145"
            },
            {
              "name": "№ 014",
              "src900": "img/fabrics/official/lucky/014-1200.webp",
              "src450": "img/fabrics/official/lucky/014-600.webp",
              "src240": "img/fabrics/official/lucky/014-160.webp",
              "hex": "#484a4d"
            },
            {
              "name": "№ 015",
              "src900": "img/fabrics/official/lucky/015-1200.webp",
              "src450": "img/fabrics/official/lucky/015-600.webp",
              "src240": "img/fabrics/official/lucky/015-160.webp",
              "hex": "#394753"
            },
            {
              "name": "№ 020",
              "src900": "img/fabrics/official/lucky/020-1200.webp",
              "src450": "img/fabrics/official/lucky/020-600.webp",
              "src240": "img/fabrics/official/lucky/020-160.webp",
              "hex": "#ae918e"
            },
            {
              "name": "№ 016",
              "src900": "img/fabrics/official/lucky/016-1200.webp",
              "src450": "img/fabrics/official/lucky/016-600.webp",
              "src240": "img/fabrics/official/lucky/016-160.webp",
              "hex": "#7a7e84"
            },
            {
              "name": "№ 017",
              "src900": "img/fabrics/official/lucky/017-1200.webp",
              "src450": "img/fabrics/official/lucky/017-600.webp",
              "src240": "img/fabrics/official/lucky/017-160.webp",
              "hex": "#575c5f"
            },
            {
              "name": "№ 018",
              "src900": "img/fabrics/official/lucky/018-1200.webp",
              "src450": "img/fabrics/official/lucky/018-600.webp",
              "src240": "img/fabrics/official/lucky/018-160.webp",
              "hex": "#303132"
            },
            {
              "name": "№ 019",
              "src900": "img/fabrics/official/lucky/019-1200.webp",
              "src450": "img/fabrics/official/lucky/019-600.webp",
              "src240": "img/fabrics/official/lucky/019-160.webp",
              "hex": "#2a2e30"
            }
          ]
        },
        {
          "id": "molly",
          "title": "MOLLY",
          "kind": "шенилл",
          "facts": [
            "80 000 циклов",
            "430 г/м²"
          ],
          "texture": "img/fabrics/official/molly/FL100-1200.webp",
          "colours": [
            {
              "name": "№ FL 100",
              "src900": "img/fabrics/official/molly/FL100-1200.webp",
              "src450": "img/fabrics/official/molly/FL100-600.webp",
              "src240": "img/fabrics/official/molly/FL100-160.webp",
              "hex": "#9b887a"
            },
            {
              "name": "№ 006",
              "src900": "img/fabrics/official/molly/006-1200.webp",
              "src450": "img/fabrics/official/molly/006-600.webp",
              "src240": "img/fabrics/official/molly/006-160.webp",
              "hex": "#aeaaa3"
            },
            {
              "name": "№ 004",
              "src900": "img/fabrics/official/molly/004-1200.webp",
              "src450": "img/fabrics/official/molly/004-600.webp",
              "src240": "img/fabrics/official/molly/004-160.webp",
              "hex": "#a89d92"
            },
            {
              "name": "№ 003",
              "src900": "img/fabrics/official/molly/003-1200.webp",
              "src450": "img/fabrics/official/molly/003-600.webp",
              "src240": "img/fabrics/official/molly/003-160.webp",
              "hex": "#bbaea4"
            },
            {
              "name": "№ 002",
              "src900": "img/fabrics/official/molly/002-1200.webp",
              "src450": "img/fabrics/official/molly/002-600.webp",
              "src240": "img/fabrics/official/molly/002-160.webp",
              "hex": "#766151"
            },
            {
              "name": "№ 001",
              "src900": "img/fabrics/official/molly/001-1200.webp",
              "src450": "img/fabrics/official/molly/001-600.webp",
              "src240": "img/fabrics/official/molly/001-160.webp",
              "hex": "#594b43"
            },
            {
              "name": "№ 013",
              "src900": "img/fabrics/official/molly/013-1200.webp",
              "src450": "img/fabrics/official/molly/013-600.webp",
              "src240": "img/fabrics/official/molly/013-160.webp",
              "hex": "#4f2a1a"
            },
            {
              "name": "№ FL 200",
              "src900": "img/fabrics/official/molly/FL200-1200.webp",
              "src450": "img/fabrics/official/molly/FL200-600.webp",
              "src240": "img/fabrics/official/molly/FL200-160.webp",
              "hex": "#8d837f"
            },
            {
              "name": "№ 012",
              "src900": "img/fabrics/official/molly/012-1200.webp",
              "src450": "img/fabrics/official/molly/012-600.webp",
              "src240": "img/fabrics/official/molly/012-160.webp",
              "hex": "#813223"
            },
            {
              "name": "№ 010",
              "src900": "img/fabrics/official/molly/010-1200.webp",
              "src450": "img/fabrics/official/molly/010-600.webp",
              "src240": "img/fabrics/official/molly/010-160.webp",
              "hex": "#926560"
            },
            {
              "name": "№ 015",
              "src900": "img/fabrics/official/molly/015-1200.webp",
              "src450": "img/fabrics/official/molly/015-600.webp",
              "src240": "img/fabrics/official/molly/015-160.webp",
              "hex": "#b07c32"
            },
            {
              "name": "№ 018",
              "src900": "img/fabrics/official/molly/018-1200.webp",
              "src450": "img/fabrics/official/molly/018-600.webp",
              "src240": "img/fabrics/official/molly/018-160.webp",
              "hex": "#242e3b"
            },
            {
              "name": "№ 016",
              "src900": "img/fabrics/official/molly/016-1200.webp",
              "src450": "img/fabrics/official/molly/016-600.webp",
              "src240": "img/fabrics/official/molly/016-160.webp",
              "hex": "#393328"
            },
            {
              "name": "№ 017",
              "src900": "img/fabrics/official/molly/017-1200.webp",
              "src450": "img/fabrics/official/molly/017-600.webp",
              "src240": "img/fabrics/official/molly/017-160.webp",
              "hex": "#273732"
            },
            {
              "name": "№ FL 300",
              "src900": "img/fabrics/official/molly/FL300-1200.webp",
              "src450": "img/fabrics/official/molly/FL300-600.webp",
              "src240": "img/fabrics/official/molly/FL300-160.webp",
              "hex": "#7e7e79"
            },
            {
              "name": "№ 023",
              "src900": "img/fabrics/official/molly/023-1200.webp",
              "src450": "img/fabrics/official/molly/023-600.webp",
              "src240": "img/fabrics/official/molly/023-160.webp",
              "hex": "#a7a39e"
            },
            {
              "name": "№ 027",
              "src900": "img/fabrics/official/molly/027-1200.webp",
              "src450": "img/fabrics/official/molly/027-600.webp",
              "src240": "img/fabrics/official/molly/027-160.webp",
              "hex": "#9b9a99"
            },
            {
              "name": "№ 024",
              "src900": "img/fabrics/official/molly/024-1200.webp",
              "src450": "img/fabrics/official/molly/024-600.webp",
              "src240": "img/fabrics/official/molly/024-160.webp",
              "hex": "#938985"
            },
            {
              "name": "№ 028",
              "src900": "img/fabrics/official/molly/028-1200.webp",
              "src450": "img/fabrics/official/molly/028-600.webp",
              "src240": "img/fabrics/official/molly/028-160.webp",
              "hex": "#8f8681"
            },
            {
              "name": "№ 022",
              "src900": "img/fabrics/official/molly/022-1200.webp",
              "src450": "img/fabrics/official/molly/022-600.webp",
              "src240": "img/fabrics/official/molly/022-160.webp",
              "hex": "#75706e"
            },
            {
              "name": "№ 021",
              "src900": "img/fabrics/official/molly/021-1200.webp",
              "src450": "img/fabrics/official/molly/021-600.webp",
              "src240": "img/fabrics/official/molly/021-160.webp",
              "hex": "#56514d"
            },
            {
              "name": "№ 030",
              "src900": "img/fabrics/official/molly/030-1200.webp",
              "src450": "img/fabrics/official/molly/030-600.webp",
              "src240": "img/fabrics/official/molly/030-160.webp",
              "hex": "#4f4a48"
            },
            {
              "name": "№ FL 400",
              "src900": "img/fabrics/official/molly/FL400-1200.webp",
              "src450": "img/fabrics/official/molly/FL400-600.webp",
              "src240": "img/fabrics/official/molly/FL400-160.webp",
              "hex": "#827a76"
            }
          ]
        },
        {
          "id": "sambia",
          "title": "САМБИЯ",
          "kind": "шенилл",
          "facts": [
            "70 000 циклов",
            "ширина 140 см",
            "чистка: мыльный раствор"
          ],
          "texture": "img/fabrics/official/sambia/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/sambia/01-1200.webp",
              "src450": "img/fabrics/official/sambia/01-600.webp",
              "src240": "img/fabrics/official/sambia/01-160.webp",
              "hex": "#d9dfdf"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/sambia/02-1200.webp",
              "src450": "img/fabrics/official/sambia/02-600.webp",
              "src240": "img/fabrics/official/sambia/02-160.webp",
              "hex": "#a3a9ae"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/sambia/03-1200.webp",
              "src450": "img/fabrics/official/sambia/03-600.webp",
              "src240": "img/fabrics/official/sambia/03-160.webp",
              "hex": "#7a848a"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/sambia/04-1200.webp",
              "src450": "img/fabrics/official/sambia/04-600.webp",
              "src240": "img/fabrics/official/sambia/04-160.webp",
              "hex": "#666c6d"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/sambia/05-1200.webp",
              "src450": "img/fabrics/official/sambia/05-600.webp",
              "src240": "img/fabrics/official/sambia/05-160.webp",
              "hex": "#393e3f"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/sambia/06-1200.webp",
              "src450": "img/fabrics/official/sambia/06-600.webp",
              "src240": "img/fabrics/official/sambia/06-160.webp",
              "hex": "#444442"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/sambia/07-1200.webp",
              "src450": "img/fabrics/official/sambia/07-600.webp",
              "src240": "img/fabrics/official/sambia/07-160.webp",
              "hex": "#dbdfd9"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/sambia/08-1200.webp",
              "src450": "img/fabrics/official/sambia/08-600.webp",
              "src240": "img/fabrics/official/sambia/08-160.webp",
              "hex": "#c5c5c0"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/sambia/09-1200.webp",
              "src450": "img/fabrics/official/sambia/09-600.webp",
              "src240": "img/fabrics/official/sambia/09-160.webp",
              "hex": "#84817d"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/sambia/10-1200.webp",
              "src450": "img/fabrics/official/sambia/10-600.webp",
              "src240": "img/fabrics/official/sambia/10-160.webp",
              "hex": "#915939"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/sambia/11-1200.webp",
              "src450": "img/fabrics/official/sambia/11-600.webp",
              "src240": "img/fabrics/official/sambia/11-160.webp",
              "hex": "#512d24"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/sambia/12-1200.webp",
              "src450": "img/fabrics/official/sambia/12-600.webp",
              "src240": "img/fabrics/official/sambia/12-160.webp",
              "hex": "#323c2c"
            }
          ]
        },
        {
          "id": "fantastika",
          "title": "ФАНТАСТИКА",
          "kind": "шенилл",
          "facts": [
            "80 000 циклов",
            "798 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/fantastika/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/fantastika/01-1200.webp",
              "src450": "img/fabrics/official/fantastika/01-600.webp",
              "src240": "img/fabrics/official/fantastika/01-160.webp",
              "hex": "#f1f0ee"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/fantastika/02-1200.webp",
              "src450": "img/fabrics/official/fantastika/02-600.webp",
              "src240": "img/fabrics/official/fantastika/02-160.webp",
              "hex": "#f2f0eb"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/fantastika/03-1200.webp",
              "src450": "img/fabrics/official/fantastika/03-600.webp",
              "src240": "img/fabrics/official/fantastika/03-160.webp",
              "hex": "#dcd1c8"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/fantastika/04-1200.webp",
              "src450": "img/fabrics/official/fantastika/04-600.webp",
              "src240": "img/fabrics/official/fantastika/04-160.webp",
              "hex": "#ab9e99"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/fantastika/05-1200.webp",
              "src450": "img/fabrics/official/fantastika/05-600.webp",
              "src240": "img/fabrics/official/fantastika/05-160.webp",
              "hex": "#a09997"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/fantastika/06-1200.webp",
              "src450": "img/fabrics/official/fantastika/06-600.webp",
              "src240": "img/fabrics/official/fantastika/06-160.webp",
              "hex": "#b27e2c"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/fantastika/07-1200.webp",
              "src450": "img/fabrics/official/fantastika/07-600.webp",
              "src240": "img/fabrics/official/fantastika/07-160.webp",
              "hex": "#612a23"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/fantastika/08-1200.webp",
              "src450": "img/fabrics/official/fantastika/08-600.webp",
              "src240": "img/fabrics/official/fantastika/08-160.webp",
              "hex": "#88645a"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/fantastika/09-1200.webp",
              "src450": "img/fabrics/official/fantastika/09-600.webp",
              "src240": "img/fabrics/official/fantastika/09-160.webp",
              "hex": "#3d2d1c"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/fantastika/10-1200.webp",
              "src450": "img/fabrics/official/fantastika/10-600.webp",
              "src240": "img/fabrics/official/fantastika/10-160.webp",
              "hex": "#242621"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/fantastika/11-1200.webp",
              "src450": "img/fabrics/official/fantastika/11-600.webp",
              "src240": "img/fabrics/official/fantastika/11-160.webp",
              "hex": "#102325"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/fantastika/12-1200.webp",
              "src450": "img/fabrics/official/fantastika/12-600.webp",
              "src240": "img/fabrics/official/fantastika/12-160.webp",
              "hex": "#151c2a"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/fantastika/13-1200.webp",
              "src450": "img/fabrics/official/fantastika/13-600.webp",
              "src240": "img/fabrics/official/fantastika/13-160.webp",
              "hex": "#4e4643"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/fantastika/14-1200.webp",
              "src450": "img/fabrics/official/fantastika/14-600.webp",
              "src240": "img/fabrics/official/fantastika/14-160.webp",
              "hex": "#302f33"
            }
          ]
        },
        {
          "id": "divo",
          "title": "DIVO",
          "kind": "шенилл",
          "facts": [
            "80 000 циклов",
            "812 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/divo/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/divo/01-1200.webp",
              "src450": "img/fabrics/official/divo/01-600.webp",
              "src240": "img/fabrics/official/divo/01-160.webp",
              "hex": "#f1ebe7"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/divo/02-1200.webp",
              "src450": "img/fabrics/official/divo/02-600.webp",
              "src240": "img/fabrics/official/divo/02-160.webp",
              "hex": "#e6cfbe"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/divo/03-1200.webp",
              "src450": "img/fabrics/official/divo/03-600.webp",
              "src240": "img/fabrics/official/divo/03-160.webp",
              "hex": "#beada2"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/divo/04-1200.webp",
              "src450": "img/fabrics/official/divo/04-600.webp",
              "src240": "img/fabrics/official/divo/04-160.webp",
              "hex": "#a9978d",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/divo/05-1200.webp",
              "src450": "img/fabrics/official/divo/05-600.webp",
              "src240": "img/fabrics/official/divo/05-160.webp",
              "hex": "#b6a8a3"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/divo/06-1200.webp",
              "src450": "img/fabrics/official/divo/06-600.webp",
              "src240": "img/fabrics/official/divo/06-160.webp",
              "hex": "#cdc4be"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/divo/07-1200.webp",
              "src450": "img/fabrics/official/divo/07-600.webp",
              "src240": "img/fabrics/official/divo/07-160.webp",
              "hex": "#a59b99"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/divo/08-1200.webp",
              "src450": "img/fabrics/official/divo/08-600.webp",
              "src240": "img/fabrics/official/divo/08-160.webp",
              "hex": "#403a37"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/divo/09-1200.webp",
              "src450": "img/fabrics/official/divo/09-600.webp",
              "src240": "img/fabrics/official/divo/09-160.webp",
              "hex": "#1d2536"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/divo/10-1200.webp",
              "src450": "img/fabrics/official/divo/10-600.webp",
              "src240": "img/fabrics/official/divo/10-160.webp",
              "hex": "#2e3528"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/divo/11-1200.webp",
              "src450": "img/fabrics/official/divo/11-600.webp",
              "src240": "img/fabrics/official/divo/11-160.webp",
              "hex": "#3d3624"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/divo/12-1200.webp",
              "src450": "img/fabrics/official/divo/12-600.webp",
              "src240": "img/fabrics/official/divo/12-160.webp",
              "hex": "#4a221f"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/divo/13-1200.webp",
              "src450": "img/fabrics/official/divo/13-600.webp",
              "src240": "img/fabrics/official/divo/13-160.webp",
              "hex": "#814c3a"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/divo/14-1200.webp",
              "src450": "img/fabrics/official/divo/14-600.webp",
              "src240": "img/fabrics/official/divo/14-160.webp",
              "hex": "#8b5b2c"
            }
          ]
        },
        {
          "id": "empire",
          "title": "EMPIRE",
          "kind": "шенилл",
          "facts": [
            "60 000 циклов",
            "800 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/empire/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/empire/01-1200.webp",
              "src450": "img/fabrics/official/empire/01-600.webp",
              "src240": "img/fabrics/official/empire/01-160.webp",
              "hex": "#f1eeea"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/empire/02-1200.webp",
              "src450": "img/fabrics/official/empire/02-600.webp",
              "src240": "img/fabrics/official/empire/02-160.webp",
              "hex": "#d2c1b3"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/empire/03-1200.webp",
              "src450": "img/fabrics/official/empire/03-600.webp",
              "src240": "img/fabrics/official/empire/03-160.webp",
              "hex": "#ae9e97"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/empire/04-1200.webp",
              "src450": "img/fabrics/official/empire/04-600.webp",
              "src240": "img/fabrics/official/empire/04-160.webp",
              "hex": "#c9a98a"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/empire/05-1200.webp",
              "src450": "img/fabrics/official/empire/05-600.webp",
              "src240": "img/fabrics/official/empire/05-160.webp",
              "hex": "#b9b69f"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/empire/06-1200.webp",
              "src450": "img/fabrics/official/empire/06-600.webp",
              "src240": "img/fabrics/official/empire/06-160.webp",
              "hex": "#595641"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/empire/07-1200.webp",
              "src450": "img/fabrics/official/empire/07-600.webp",
              "src240": "img/fabrics/official/empire/07-160.webp",
              "hex": "#ccc9d1"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/empire/08-1200.webp",
              "src450": "img/fabrics/official/empire/08-600.webp",
              "src240": "img/fabrics/official/empire/08-160.webp",
              "hex": "#515561"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/empire/09-1200.webp",
              "src450": "img/fabrics/official/empire/09-600.webp",
              "src240": "img/fabrics/official/empire/09-160.webp",
              "hex": "#2f3032"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/empire/10-1200.webp",
              "src450": "img/fabrics/official/empire/10-600.webp",
              "src240": "img/fabrics/official/empire/10-160.webp",
              "hex": "#efe3d5"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/empire/11-1200.webp",
              "src450": "img/fabrics/official/empire/11-600.webp",
              "src240": "img/fabrics/official/empire/11-160.webp",
              "hex": "#baa394"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/empire/12-1200.webp",
              "src450": "img/fabrics/official/empire/12-600.webp",
              "src240": "img/fabrics/official/empire/12-160.webp",
              "hex": "#bab3b0"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/empire/13-1200.webp",
              "src450": "img/fabrics/official/empire/13-600.webp",
              "src240": "img/fabrics/official/empire/13-160.webp",
              "hex": "#a19ea6"
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/empire/14-1200.webp",
              "src450": "img/fabrics/official/empire/14-600.webp",
              "src240": "img/fabrics/official/empire/14-160.webp",
              "hex": "#6d6360"
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/empire/15-1200.webp",
              "src450": "img/fabrics/official/empire/15-600.webp",
              "src240": "img/fabrics/official/empire/15-160.webp",
              "hex": "#253459"
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/empire/16-1200.webp",
              "src450": "img/fabrics/official/empire/16-600.webp",
              "src240": "img/fabrics/official/empire/16-160.webp",
              "hex": "#b4c4cd",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/empire/17-1200.webp",
              "src450": "img/fabrics/official/empire/17-600.webp",
              "src240": "img/fabrics/official/empire/17-160.webp",
              "hex": "#95816d"
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/empire/19-1200.webp",
              "src450": "img/fabrics/official/empire/19-600.webp",
              "src240": "img/fabrics/official/empire/19-160.webp",
              "hex": "#52636c"
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/empire/20-1200.webp",
              "src450": "img/fabrics/official/empire/20-600.webp",
              "src240": "img/fabrics/official/empire/20-160.webp",
              "hex": "#60322a"
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/empire/21-1200.webp",
              "src450": "img/fabrics/official/empire/21-600.webp",
              "src240": "img/fabrics/official/empire/21-160.webp",
              "hex": "#843425"
            },
            {
              "name": "№ 22",
              "src900": "img/fabrics/official/empire/22-1200.webp",
              "src450": "img/fabrics/official/empire/22-600.webp",
              "src240": "img/fabrics/official/empire/22-160.webp",
              "hex": "#354844"
            },
            {
              "name": "№ 23",
              "src900": "img/fabrics/official/empire/23-1200.webp",
              "src450": "img/fabrics/official/empire/23-600.webp",
              "src240": "img/fabrics/official/empire/23-160.webp",
              "hex": "#6f6e42"
            }
          ]
        },
        {
          "id": "les",
          "title": "LES",
          "kind": "шенилл",
          "facts": [
            "70 000 циклов",
            "630 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/les/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/les/01-1200.webp",
              "src450": "img/fabrics/official/les/01-600.webp",
              "src240": "img/fabrics/official/les/01-160.webp",
              "hex": "#f4f3f0"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/les/02-1200.webp",
              "src450": "img/fabrics/official/les/02-600.webp",
              "src240": "img/fabrics/official/les/02-160.webp",
              "hex": "#efe7de"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/les/03-1200.webp",
              "src450": "img/fabrics/official/les/03-600.webp",
              "src240": "img/fabrics/official/les/03-160.webp",
              "hex": "#d3c2b3"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/les/04-1200.webp",
              "src450": "img/fabrics/official/les/04-600.webp",
              "src240": "img/fabrics/official/les/04-160.webp",
              "hex": "#93785e"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/les/05-1200.webp",
              "src450": "img/fabrics/official/les/05-600.webp",
              "src240": "img/fabrics/official/les/05-160.webp",
              "hex": "#623628"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/les/06-1200.webp",
              "src450": "img/fabrics/official/les/06-600.webp",
              "src240": "img/fabrics/official/les/06-160.webp",
              "hex": "#40593a"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/les/07-1200.webp",
              "src450": "img/fabrics/official/les/07-600.webp",
              "src240": "img/fabrics/official/les/07-160.webp",
              "hex": "#2a2e1f"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/les/08-1200.webp",
              "src450": "img/fabrics/official/les/08-600.webp",
              "src240": "img/fabrics/official/les/08-160.webp",
              "hex": "#3b3a3d"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/les/09-1200.webp",
              "src450": "img/fabrics/official/les/09-600.webp",
              "src240": "img/fabrics/official/les/09-160.webp",
              "hex": "#a7a9ac"
            }
          ]
        },
        {
          "id": "for-rest",
          "title": "FOR REST",
          "kind": "шенилл",
          "facts": [
            "60 000 циклов",
            "660 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/for-rest/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/for-rest/01-1200.webp",
              "src450": "img/fabrics/official/for-rest/01-600.webp",
              "src240": "img/fabrics/official/for-rest/01-160.webp",
              "hex": "#ebe4da"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/for-rest/02-1200.webp",
              "src450": "img/fabrics/official/for-rest/02-600.webp",
              "src240": "img/fabrics/official/for-rest/02-160.webp",
              "hex": "#e1d5c9"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/for-rest/03-1200.webp",
              "src450": "img/fabrics/official/for-rest/03-600.webp",
              "src240": "img/fabrics/official/for-rest/03-160.webp",
              "hex": "#c1beb9"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/for-rest/04-1200.webp",
              "src450": "img/fabrics/official/for-rest/04-600.webp",
              "src240": "img/fabrics/official/for-rest/04-160.webp",
              "hex": "#bbada4"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/for-rest/05-1200.webp",
              "src450": "img/fabrics/official/for-rest/05-600.webp",
              "src240": "img/fabrics/official/for-rest/05-160.webp",
              "hex": "#8c3e2e"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/for-rest/06-1200.webp",
              "src450": "img/fabrics/official/for-rest/06-600.webp",
              "src240": "img/fabrics/official/for-rest/06-160.webp",
              "hex": "#b7998c"
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/for-rest/07-1200.webp",
              "src450": "img/fabrics/official/for-rest/07-600.webp",
              "src240": "img/fabrics/official/for-rest/07-160.webp",
              "hex": "#96927c"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/for-rest/08-1200.webp",
              "src450": "img/fabrics/official/for-rest/08-600.webp",
              "src240": "img/fabrics/official/for-rest/08-160.webp",
              "hex": "#40493f"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/for-rest/09-1200.webp",
              "src450": "img/fabrics/official/for-rest/09-600.webp",
              "src240": "img/fabrics/official/for-rest/09-160.webp",
              "hex": "#d4c072"
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/for-rest/10-1200.webp",
              "src450": "img/fabrics/official/for-rest/10-600.webp",
              "src240": "img/fabrics/official/for-rest/10-160.webp",
              "hex": "#745234"
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/for-rest/11-1200.webp",
              "src450": "img/fabrics/official/for-rest/11-600.webp",
              "src240": "img/fabrics/official/for-rest/11-160.webp",
              "hex": "#afabae"
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/for-rest/12-1200.webp",
              "src450": "img/fabrics/official/for-rest/12-600.webp",
              "src240": "img/fabrics/official/for-rest/12-160.webp",
              "hex": "#64616b"
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/for-rest/13-1200.webp",
              "src450": "img/fabrics/official/for-rest/13-600.webp",
              "src240": "img/fabrics/official/for-rest/13-160.webp",
              "hex": "#404751"
            }
          ]
        },
        {
          "id": "flame",
          "title": "FLAME",
          "kind": "шенилл",
          "facts": [
            "60 000 циклов",
            "705 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/flame/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/flame/01-1200.webp",
              "src450": "img/fabrics/official/flame/01-600.webp",
              "src240": "img/fabrics/official/flame/01-160.webp",
              "hex": "#e1e1df",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/flame/02-1200.webp",
              "src450": "img/fabrics/official/flame/02-600.webp",
              "src240": "img/fabrics/official/flame/02-160.webp",
              "hex": "#dedee0",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/flame/03-1200.webp",
              "src450": "img/fabrics/official/flame/03-600.webp",
              "src240": "img/fabrics/official/flame/03-160.webp",
              "hex": "#bdbab6",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/flame/04-1200.webp",
              "src450": "img/fabrics/official/flame/04-600.webp",
              "src240": "img/fabrics/official/flame/04-160.webp",
              "hex": "#bfb9ad",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/flame/06-1200.webp",
              "src450": "img/fabrics/official/flame/06-600.webp",
              "src240": "img/fabrics/official/flame/06-160.webp",
              "hex": "#242424",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/flame/07-1200.webp",
              "src450": "img/fabrics/official/flame/07-600.webp",
              "src240": "img/fabrics/official/flame/07-160.webp",
              "hex": "#3b3d3f",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/flame/08-1200.webp",
              "src450": "img/fabrics/official/flame/08-600.webp",
              "src240": "img/fabrics/official/flame/08-160.webp",
              "hex": "#a2a2ac",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/flame/09-1200.webp",
              "src450": "img/fabrics/official/flame/09-600.webp",
              "src240": "img/fabrics/official/flame/09-160.webp",
              "hex": "#a5a7b3",
              "plain3d": true
            }
          ]
        },
        {
          "id": "attika",
          "title": "ATTIKA",
          "kind": "шенилл",
          "facts": [
            "35 000 циклов",
            "602 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/attika/01-1200.webp",
          "no3d": true,
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/attika/01-1200.webp",
              "src450": "img/fabrics/official/attika/01-600.webp",
              "src240": "img/fabrics/official/attika/01-160.webp",
              "hex": "#e1ded8"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/attika/02-1200.webp",
              "src450": "img/fabrics/official/attika/02-600.webp",
              "src240": "img/fabrics/official/attika/02-160.webp",
              "hex": "#cecbc3"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/attika/03-1200.webp",
              "src450": "img/fabrics/official/attika/03-600.webp",
              "src240": "img/fabrics/official/attika/03-160.webp",
              "hex": "#c3c5c6"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/attika/04-1200.webp",
              "src450": "img/fabrics/official/attika/04-600.webp",
              "src240": "img/fabrics/official/attika/04-160.webp",
              "hex": "#cfcdc8"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/attika/05-1200.webp",
              "src450": "img/fabrics/official/attika/05-600.webp",
              "src240": "img/fabrics/official/attika/05-160.webp",
              "hex": "#cbbcb5"
            }
          ]
        },
        {
          "id": "rivers",
          "title": "RIVERS",
          "kind": "шенилл",
          "facts": [
            "80 000 циклов",
            "890 г/м.п.",
            "ширина 134 см"
          ],
          "texture": "img/fabrics/official/rivers/01-1200.webp",
          "no3d": true,
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/rivers/01-1200.webp",
              "src450": "img/fabrics/official/rivers/01-600.webp",
              "src240": "img/fabrics/official/rivers/01-160.webp",
              "hex": "#bbb6b4"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/rivers/02-1200.webp",
              "src450": "img/fabrics/official/rivers/02-600.webp",
              "src240": "img/fabrics/official/rivers/02-160.webp",
              "hex": "#3d3f3e"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/rivers/03-1200.webp",
              "src450": "img/fabrics/official/rivers/03-600.webp",
              "src240": "img/fabrics/official/rivers/03-160.webp",
              "hex": "#515355"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/rivers/04-1200.webp",
              "src450": "img/fabrics/official/rivers/04-600.webp",
              "src240": "img/fabrics/official/rivers/04-160.webp",
              "hex": "#5a3f20"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/rivers/05-1200.webp",
              "src450": "img/fabrics/official/rivers/05-600.webp",
              "src240": "img/fabrics/official/rivers/05-160.webp",
              "hex": "#383a2e"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/rivers/06-1200.webp",
              "src450": "img/fabrics/official/rivers/06-600.webp",
              "src240": "img/fabrics/official/rivers/06-160.webp",
              "hex": "#7b766e"
            }
          ]
        },
        {
          "id": "mone",
          "title": "MONE",
          "kind": "шенилл",
          "facts": [
            "18 000 циклов",
            "345 г/м²",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/mone/110-1200.webp",
          "colours": [
            {
              "name": "№ 110",
              "src900": "img/fabrics/official/mone/110-1200.webp",
              "src450": "img/fabrics/official/mone/110-600.webp",
              "src240": "img/fabrics/official/mone/110-160.webp",
              "hex": "#eeded0",
              "plain3d": true
            },
            {
              "name": "№ 910",
              "src900": "img/fabrics/official/mone/910-1200.webp",
              "src450": "img/fabrics/official/mone/910-600.webp",
              "src240": "img/fabrics/official/mone/910-160.webp",
              "hex": "#c7c0ba",
              "plain3d": true
            },
            {
              "name": "№ 960",
              "src900": "img/fabrics/official/mone/960-1200.webp",
              "src450": "img/fabrics/official/mone/960-600.webp",
              "src240": "img/fabrics/official/mone/960-160.webp",
              "hex": "#a7a196",
              "plain3d": true
            },
            {
              "name": "№ 934",
              "src900": "img/fabrics/official/mone/934-1200.webp",
              "src450": "img/fabrics/official/mone/934-600.webp",
              "src240": "img/fabrics/official/mone/934-160.webp",
              "hex": "#999590",
              "plain3d": true
            },
            {
              "name": "№ 542",
              "src900": "img/fabrics/official/mone/542-1200.webp",
              "src450": "img/fabrics/official/mone/542-600.webp",
              "src240": "img/fabrics/official/mone/542-160.webp",
              "hex": "#bd9573",
              "plain3d": true
            },
            {
              "name": "№ 715",
              "src900": "img/fabrics/official/mone/715-1200.webp",
              "src450": "img/fabrics/official/mone/715-600.webp",
              "src240": "img/fabrics/official/mone/715-160.webp",
              "hex": "#b7b1bd",
              "plain3d": true
            },
            {
              "name": "№ 290",
              "src900": "img/fabrics/official/mone/290-1200.webp",
              "src450": "img/fabrics/official/mone/290-600.webp",
              "src240": "img/fabrics/official/mone/290-160.webp",
              "hex": "#c8b090",
              "plain3d": true
            }
          ]
        }
      ]
    },
    {
      "id": "rogozhka",
      "title": "Рогожка",
      "collections": [
        {
          "id": "rafael",
          "title": "RAFAEL",
          "kind": "рогожка",
          "facts": [
            "45 000 циклов",
            "1330 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/rafael/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/rafael/01-1200.webp",
              "src450": "img/fabrics/official/rafael/01-600.webp",
              "src240": "img/fabrics/official/rafael/01-160.webp",
              "hex": "#dcd7d1",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/rafael/07-1200.webp",
              "src450": "img/fabrics/official/rafael/07-600.webp",
              "src240": "img/fabrics/official/rafael/07-160.webp",
              "hex": "#747071",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/rafael/10-1200.webp",
              "src450": "img/fabrics/official/rafael/10-600.webp",
              "src240": "img/fabrics/official/rafael/10-160.webp",
              "hex": "#a8a8aa",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/rafael/11-1200.webp",
              "src450": "img/fabrics/official/rafael/11-600.webp",
              "src240": "img/fabrics/official/rafael/11-160.webp",
              "hex": "#9a989b",
              "plain3d": true
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/rafael/12-1200.webp",
              "src450": "img/fabrics/official/rafael/12-600.webp",
              "src240": "img/fabrics/official/rafael/12-160.webp",
              "hex": "#a68b7b",
              "plain3d": true
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/rafael/13-1200.webp",
              "src450": "img/fabrics/official/rafael/13-600.webp",
              "src240": "img/fabrics/official/rafael/13-160.webp",
              "hex": "#ccbaa7",
              "plain3d": true
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/rafael/14-1200.webp",
              "src450": "img/fabrics/official/rafael/14-600.webp",
              "src240": "img/fabrics/official/rafael/14-160.webp",
              "hex": "#7a7b59",
              "plain3d": true
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/rafael/15-1200.webp",
              "src450": "img/fabrics/official/rafael/15-600.webp",
              "src240": "img/fabrics/official/rafael/15-160.webp",
              "hex": "#585f4f",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/rafael/16-1200.webp",
              "src450": "img/fabrics/official/rafael/16-600.webp",
              "src240": "img/fabrics/official/rafael/16-160.webp",
              "hex": "#4f5160",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/rafael/17-1200.webp",
              "src450": "img/fabrics/official/rafael/17-600.webp",
              "src240": "img/fabrics/official/rafael/17-160.webp",
              "hex": "#84381e",
              "plain3d": true
            }
          ]
        },
        {
          "id": "paradise",
          "title": "PARADISE",
          "kind": "рогожка",
          "facts": [
            "60 000 циклов",
            "714 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/paradise/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/paradise/01-1200.webp",
              "src450": "img/fabrics/official/paradise/01-600.webp",
              "src240": "img/fabrics/official/paradise/01-160.webp",
              "hex": "#a2a9a3",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/paradise/03-1200.webp",
              "src450": "img/fabrics/official/paradise/03-600.webp",
              "src240": "img/fabrics/official/paradise/03-160.webp",
              "hex": "#918f80",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/paradise/10-1200.webp",
              "src450": "img/fabrics/official/paradise/10-600.webp",
              "src240": "img/fabrics/official/paradise/10-160.webp",
              "hex": "#848270",
              "plain3d": true
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/paradise/12-1200.webp",
              "src450": "img/fabrics/official/paradise/12-600.webp",
              "src240": "img/fabrics/official/paradise/12-160.webp",
              "hex": "#413f37",
              "plain3d": true
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/paradise/13-1200.webp",
              "src450": "img/fabrics/official/paradise/13-600.webp",
              "src240": "img/fabrics/official/paradise/13-160.webp",
              "hex": "#777f7a",
              "plain3d": true
            },
            {
              "name": "№ 15",
              "src900": "img/fabrics/official/paradise/15-1200.webp",
              "src450": "img/fabrics/official/paradise/15-600.webp",
              "src240": "img/fabrics/official/paradise/15-160.webp",
              "hex": "#555d5a",
              "plain3d": true
            },
            {
              "name": "№ 27",
              "src900": "img/fabrics/official/paradise/27-1200.webp",
              "src450": "img/fabrics/official/paradise/27-600.webp",
              "src240": "img/fabrics/official/paradise/27-160.webp",
              "hex": "#814f2d",
              "plain3d": true
            },
            {
              "name": "№ 32",
              "src900": "img/fabrics/official/paradise/32-1200.webp",
              "src450": "img/fabrics/official/paradise/32-600.webp",
              "src240": "img/fabrics/official/paradise/32-160.webp",
              "hex": "#393c35",
              "plain3d": true
            },
            {
              "name": "№ 33",
              "src900": "img/fabrics/official/paradise/33-1200.webp",
              "src450": "img/fabrics/official/paradise/33-600.webp",
              "src240": "img/fabrics/official/paradise/33-160.webp",
              "hex": "#1e292f",
              "plain3d": true
            },
            {
              "name": "№ 35",
              "src900": "img/fabrics/official/paradise/35-1200.webp",
              "src450": "img/fabrics/official/paradise/35-600.webp",
              "src240": "img/fabrics/official/paradise/35-160.webp",
              "hex": "#242f26",
              "plain3d": true
            },
            {
              "name": "№ 38",
              "src900": "img/fabrics/official/paradise/38-1200.webp",
              "src450": "img/fabrics/official/paradise/38-600.webp",
              "src240": "img/fabrics/official/paradise/38-160.webp",
              "hex": "#181c1f",
              "plain3d": true
            }
          ]
        }
      ]
    },
    {
      "id": "zhakkard",
      "title": "Жаккард",
      "collections": [
        {
          "id": "sakura",
          "title": "SAKURA",
          "kind": "жаккард",
          "facts": [
            "50 000 циклов",
            "800 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/sakura/01-1200.webp",
          "no3d": true,
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/sakura/01-1200.webp",
              "src450": "img/fabrics/official/sakura/01-600.webp",
              "src240": "img/fabrics/official/sakura/01-160.webp",
              "hex": "#d0cec4"
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/sakura/02-1200.webp",
              "src450": "img/fabrics/official/sakura/02-600.webp",
              "src240": "img/fabrics/official/sakura/02-160.webp",
              "hex": "#bcb9b0"
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/sakura/03-1200.webp",
              "src450": "img/fabrics/official/sakura/03-600.webp",
              "src240": "img/fabrics/official/sakura/03-160.webp",
              "hex": "#c2b9ae"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/sakura/04-1200.webp",
              "src450": "img/fabrics/official/sakura/04-600.webp",
              "src240": "img/fabrics/official/sakura/04-160.webp",
              "hex": "#bcbcb7"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/sakura/05-1200.webp",
              "src450": "img/fabrics/official/sakura/05-600.webp",
              "src240": "img/fabrics/official/sakura/05-160.webp",
              "hex": "#b2b5b4"
            },
            {
              "name": "Plain № 01",
              "src900": "img/fabrics/official/sakura/plain-01-1200.webp",
              "src450": "img/fabrics/official/sakura/plain-01-600.webp",
              "src240": "img/fabrics/official/sakura/plain-01-160.webp",
              "hex": "#c6c2b9"
            },
            {
              "name": "Plain № 04",
              "src900": "img/fabrics/official/sakura/plain-04-1200.webp",
              "src450": "img/fabrics/official/sakura/plain-04-600.webp",
              "src240": "img/fabrics/official/sakura/plain-04-160.webp",
              "hex": "#b2b2b0"
            },
            {
              "name": "Plain № 05",
              "src900": "img/fabrics/official/sakura/plain-05-1200.webp",
              "src450": "img/fabrics/official/sakura/plain-05-600.webp",
              "src240": "img/fabrics/official/sakura/plain-05-160.webp",
              "hex": "#c5c7c3"
            }
          ]
        }
      ]
    },
    {
      "id": "meh",
      "title": "Мех",
      "collections": [
        {
          "id": "charisma",
          "title": "CHARISMA",
          "kind": "искусственный мех",
          "facts": [
            "85 000 циклов",
            "910 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/charisma/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/charisma/01-1200.webp",
              "src450": "img/fabrics/official/charisma/01-600.webp",
              "src240": "img/fabrics/official/charisma/01-160.webp",
              "hex": "#eae5df",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/charisma/02-1200.webp",
              "src450": "img/fabrics/official/charisma/02-600.webp",
              "src240": "img/fabrics/official/charisma/02-160.webp",
              "hex": "#beb6b0",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/charisma/03-1200.webp",
              "src450": "img/fabrics/official/charisma/03-600.webp",
              "src240": "img/fabrics/official/charisma/03-160.webp",
              "hex": "#837777"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/charisma/04-1200.webp",
              "src450": "img/fabrics/official/charisma/04-600.webp",
              "src240": "img/fabrics/official/charisma/04-160.webp",
              "hex": "#79602d"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/charisma/05-1200.webp",
              "src450": "img/fabrics/official/charisma/05-600.webp",
              "src240": "img/fabrics/official/charisma/05-160.webp",
              "hex": "#303d35"
            }
          ]
        },
        {
          "id": "cayman",
          "title": "CAYMAN",
          "kind": "искусственный мех",
          "facts": [
            "35 000 циклов",
            "833 г/м.п.",
            "ширина 140 см"
          ],
          "texture": "img/fabrics/official/cayman/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/cayman/01-1200.webp",
              "src450": "img/fabrics/official/cayman/01-600.webp",
              "src240": "img/fabrics/official/cayman/01-160.webp",
              "hex": "#cec3b8",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/cayman/02-1200.webp",
              "src450": "img/fabrics/official/cayman/02-600.webp",
              "src240": "img/fabrics/official/cayman/02-160.webp",
              "hex": "#cccbca",
              "plain3d": true
            }
          ]
        }
      ]
    },
    {
      "id": "zamsha",
      "title": "Замша",
      "collections": [
        {
          "id": "timeless",
          "title": "TIMELESS",
          "kind": "искусственная замша",
          "facts": [
            "40 000 циклов",
            "330 г/м²",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/timeless/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/timeless/01-1200.webp",
              "src450": "img/fabrics/official/timeless/01-600.webp",
              "src240": "img/fabrics/official/timeless/01-160.webp",
              "hex": "#ecefec"
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/timeless/04-1200.webp",
              "src450": "img/fabrics/official/timeless/04-600.webp",
              "src240": "img/fabrics/official/timeless/04-160.webp",
              "hex": "#a4a197"
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/timeless/05-1200.webp",
              "src450": "img/fabrics/official/timeless/05-600.webp",
              "src240": "img/fabrics/official/timeless/05-160.webp",
              "hex": "#a89a88"
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/timeless/06-1200.webp",
              "src450": "img/fabrics/official/timeless/06-600.webp",
              "src240": "img/fabrics/official/timeless/06-160.webp",
              "hex": "#cca982"
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/timeless/08-1200.webp",
              "src450": "img/fabrics/official/timeless/08-600.webp",
              "src240": "img/fabrics/official/timeless/08-160.webp",
              "hex": "#67564b"
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/timeless/09-1200.webp",
              "src450": "img/fabrics/official/timeless/09-600.webp",
              "src240": "img/fabrics/official/timeless/09-160.webp",
              "hex": "#938779"
            },
            {
              "name": "№ 101",
              "src900": "img/fabrics/official/timeless/101-1200.webp",
              "src450": "img/fabrics/official/timeless/101-600.webp",
              "src240": "img/fabrics/official/timeless/101-160.webp",
              "hex": "#6c828e"
            },
            {
              "name": "№ 20",
              "src900": "img/fabrics/official/timeless/20-1200.webp",
              "src450": "img/fabrics/official/timeless/20-600.webp",
              "src240": "img/fabrics/official/timeless/20-160.webp",
              "hex": "#d79d7c"
            },
            {
              "name": "№ 21",
              "src900": "img/fabrics/official/timeless/21-1200.webp",
              "src450": "img/fabrics/official/timeless/21-600.webp",
              "src240": "img/fabrics/official/timeless/21-160.webp",
              "hex": "#b6958d"
            },
            {
              "name": "№ 221",
              "src900": "img/fabrics/official/timeless/221-1200.webp",
              "src450": "img/fabrics/official/timeless/221-600.webp",
              "src240": "img/fabrics/official/timeless/221-160.webp",
              "hex": "#553f37"
            },
            {
              "name": "№ 27",
              "src900": "img/fabrics/official/timeless/27-1200.webp",
              "src450": "img/fabrics/official/timeless/27-600.webp",
              "src240": "img/fabrics/official/timeless/27-160.webp",
              "hex": "#1f4f94"
            },
            {
              "name": "№ 28",
              "src900": "img/fabrics/official/timeless/28-1200.webp",
              "src450": "img/fabrics/official/timeless/28-600.webp",
              "src240": "img/fabrics/official/timeless/28-160.webp",
              "hex": "#b6c3cc"
            },
            {
              "name": "№ 30",
              "src900": "img/fabrics/official/timeless/30-1200.webp",
              "src450": "img/fabrics/official/timeless/30-600.webp",
              "src240": "img/fabrics/official/timeless/30-160.webp",
              "hex": "#394550"
            },
            {
              "name": "№ 32",
              "src900": "img/fabrics/official/timeless/32-1200.webp",
              "src450": "img/fabrics/official/timeless/32-600.webp",
              "src240": "img/fabrics/official/timeless/32-160.webp",
              "hex": "#e2d2cb"
            },
            {
              "name": "№ 33",
              "src900": "img/fabrics/official/timeless/33-1200.webp",
              "src450": "img/fabrics/official/timeless/33-600.webp",
              "src240": "img/fabrics/official/timeless/33-160.webp",
              "hex": "#cbdbd0"
            },
            {
              "name": "№ 34",
              "src900": "img/fabrics/official/timeless/34-1200.webp",
              "src450": "img/fabrics/official/timeless/34-600.webp",
              "src240": "img/fabrics/official/timeless/34-160.webp",
              "hex": "#a5e1e6"
            },
            {
              "name": "№ 35",
              "src900": "img/fabrics/official/timeless/35-1200.webp",
              "src450": "img/fabrics/official/timeless/35-600.webp",
              "src240": "img/fabrics/official/timeless/35-160.webp",
              "hex": "#db5249"
            },
            {
              "name": "№ 37",
              "src900": "img/fabrics/official/timeless/37-1200.webp",
              "src450": "img/fabrics/official/timeless/37-600.webp",
              "src240": "img/fabrics/official/timeless/37-160.webp",
              "hex": "#d2bda2"
            },
            {
              "name": "№ 38",
              "src900": "img/fabrics/official/timeless/38-1200.webp",
              "src450": "img/fabrics/official/timeless/38-600.webp",
              "src240": "img/fabrics/official/timeless/38-160.webp",
              "hex": "#dcd7ca"
            },
            {
              "name": "№ 39",
              "src900": "img/fabrics/official/timeless/39-1200.webp",
              "src450": "img/fabrics/official/timeless/39-600.webp",
              "src240": "img/fabrics/official/timeless/39-160.webp",
              "hex": "#e0d8c4"
            },
            {
              "name": "№ 40",
              "src900": "img/fabrics/official/timeless/40-1200.webp",
              "src450": "img/fabrics/official/timeless/40-600.webp",
              "src240": "img/fabrics/official/timeless/40-160.webp",
              "hex": "#84b1be"
            },
            {
              "name": "№ 517",
              "src900": "img/fabrics/official/timeless/517-1200.webp",
              "src450": "img/fabrics/official/timeless/517-600.webp",
              "src240": "img/fabrics/official/timeless/517-160.webp",
              "hex": "#657480"
            },
            {
              "name": "№ 518",
              "src900": "img/fabrics/official/timeless/518-1200.webp",
              "src450": "img/fabrics/official/timeless/518-600.webp",
              "src240": "img/fabrics/official/timeless/518-160.webp",
              "hex": "#64737c"
            },
            {
              "name": "№ 522",
              "src900": "img/fabrics/official/timeless/522-1200.webp",
              "src450": "img/fabrics/official/timeless/522-600.webp",
              "src240": "img/fabrics/official/timeless/522-160.webp",
              "hex": "#bdc0c5"
            },
            {
              "name": "№ 523",
              "src900": "img/fabrics/official/timeless/523-1200.webp",
              "src450": "img/fabrics/official/timeless/523-600.webp",
              "src240": "img/fabrics/official/timeless/523-160.webp",
              "hex": "#c8cbcc"
            },
            {
              "name": "№ 524",
              "src900": "img/fabrics/official/timeless/524-1200.webp",
              "src450": "img/fabrics/official/timeless/524-600.webp",
              "src240": "img/fabrics/official/timeless/524-160.webp",
              "hex": "#abb1b4"
            },
            {
              "name": "№ 608",
              "src900": "img/fabrics/official/timeless/608-1200.webp",
              "src450": "img/fabrics/official/timeless/608-600.webp",
              "src240": "img/fabrics/official/timeless/608-160.webp",
              "hex": "#b29caf"
            },
            {
              "name": "№ 633",
              "src900": "img/fabrics/official/timeless/633-1200.webp",
              "src450": "img/fabrics/official/timeless/633-600.webp",
              "src240": "img/fabrics/official/timeless/633-160.webp",
              "hex": "#ac8d94"
            }
          ]
        },
        {
          "id": "graff",
          "title": "GRAFF",
          "kind": "искусственная замша",
          "facts": [
            "100 000 циклов",
            "605 г/м.п.",
            "ширина 142 см"
          ],
          "texture": "img/fabrics/official/graff/01-1200.webp",
          "colours": [
            {
              "name": "№ 01",
              "src900": "img/fabrics/official/graff/01-1200.webp",
              "src450": "img/fabrics/official/graff/01-600.webp",
              "src240": "img/fabrics/official/graff/01-160.webp",
              "hex": "#ececec",
              "plain3d": true
            },
            {
              "name": "№ 02",
              "src900": "img/fabrics/official/graff/02-1200.webp",
              "src450": "img/fabrics/official/graff/02-600.webp",
              "src240": "img/fabrics/official/graff/02-160.webp",
              "hex": "#e6dedc",
              "plain3d": true
            },
            {
              "name": "№ 03",
              "src900": "img/fabrics/official/graff/03-1200.webp",
              "src450": "img/fabrics/official/graff/03-600.webp",
              "src240": "img/fabrics/official/graff/03-160.webp",
              "hex": "#d5c6c2",
              "plain3d": true
            },
            {
              "name": "№ 04",
              "src900": "img/fabrics/official/graff/04-1200.webp",
              "src450": "img/fabrics/official/graff/04-600.webp",
              "src240": "img/fabrics/official/graff/04-160.webp",
              "hex": "#c2a797",
              "plain3d": true
            },
            {
              "name": "№ 05",
              "src900": "img/fabrics/official/graff/05-1200.webp",
              "src450": "img/fabrics/official/graff/05-600.webp",
              "src240": "img/fabrics/official/graff/05-160.webp",
              "hex": "#b19e8d",
              "plain3d": true
            },
            {
              "name": "№ 06",
              "src900": "img/fabrics/official/graff/06-1200.webp",
              "src450": "img/fabrics/official/graff/06-600.webp",
              "src240": "img/fabrics/official/graff/06-160.webp",
              "hex": "#bebebc",
              "plain3d": true
            },
            {
              "name": "№ 07",
              "src900": "img/fabrics/official/graff/07-1200.webp",
              "src450": "img/fabrics/official/graff/07-600.webp",
              "src240": "img/fabrics/official/graff/07-160.webp",
              "hex": "#d8cfc5",
              "plain3d": true
            },
            {
              "name": "№ 08",
              "src900": "img/fabrics/official/graff/08-1200.webp",
              "src450": "img/fabrics/official/graff/08-600.webp",
              "src240": "img/fabrics/official/graff/08-160.webp",
              "hex": "#d3ced2",
              "plain3d": true
            },
            {
              "name": "№ 09",
              "src900": "img/fabrics/official/graff/09-1200.webp",
              "src450": "img/fabrics/official/graff/09-600.webp",
              "src240": "img/fabrics/official/graff/09-160.webp",
              "hex": "#d4d7dc",
              "plain3d": true
            },
            {
              "name": "№ 10",
              "src900": "img/fabrics/official/graff/10-1200.webp",
              "src450": "img/fabrics/official/graff/10-600.webp",
              "src240": "img/fabrics/official/graff/10-160.webp",
              "hex": "#aca9b0",
              "plain3d": true
            },
            {
              "name": "№ 11",
              "src900": "img/fabrics/official/graff/11-1200.webp",
              "src450": "img/fabrics/official/graff/11-600.webp",
              "src240": "img/fabrics/official/graff/11-160.webp",
              "hex": "#867b88",
              "plain3d": true
            },
            {
              "name": "№ 12",
              "src900": "img/fabrics/official/graff/12-1200.webp",
              "src450": "img/fabrics/official/graff/12-600.webp",
              "src240": "img/fabrics/official/graff/12-160.webp",
              "hex": "#9596ad",
              "plain3d": true
            },
            {
              "name": "№ 13",
              "src900": "img/fabrics/official/graff/13-1200.webp",
              "src450": "img/fabrics/official/graff/13-600.webp",
              "src240": "img/fabrics/official/graff/13-160.webp",
              "hex": "#406f67",
              "plain3d": true
            },
            {
              "name": "№ 14",
              "src900": "img/fabrics/official/graff/14-1200.webp",
              "src450": "img/fabrics/official/graff/14-600.webp",
              "src240": "img/fabrics/official/graff/14-160.webp",
              "hex": "#2b415a",
              "plain3d": true
            },
            {
              "name": "№ 16",
              "src900": "img/fabrics/official/graff/16-1200.webp",
              "src450": "img/fabrics/official/graff/16-600.webp",
              "src240": "img/fabrics/official/graff/16-160.webp",
              "hex": "#db9d7e",
              "plain3d": true
            },
            {
              "name": "№ 17",
              "src900": "img/fabrics/official/graff/17-1200.webp",
              "src450": "img/fabrics/official/graff/17-600.webp",
              "src240": "img/fabrics/official/graff/17-160.webp",
              "hex": "#b27f74",
              "plain3d": true
            },
            {
              "name": "№ 19",
              "src900": "img/fabrics/official/graff/19-1200.webp",
              "src450": "img/fabrics/official/graff/19-600.webp",
              "src240": "img/fabrics/official/graff/19-160.webp",
              "hex": "#b083a2",
              "plain3d": true
            }
          ]
        }
      ]
    },
    {
      "id": "ekokozha",
      "title": "Экокожа",
      "collections": [
        {
          "id": "ricca-leather",
          "title": "RICCA LEATHER",
          "kind": "экокожа: зернистая, гладкая, винтаж",
          "facts": [
            "150 000 циклов",
            "хлопок 30 %, полиуретан 70 %",
            "морозостойкость −20 °C"
          ],
          "texture": "img/fabrics/ricca-leather/01-1200.webp",
          "colours": [
            {
              "name": "Красная",
              "src900": "img/fabrics/ricca-leather/01-1200.webp",
              "src450": "img/fabrics/ricca-leather/01-600.webp",
              "src240": "img/fabrics/ricca-leather/01-160.webp",
              "hex": "#c24439"
            },
            {
              "name": "Сливочная",
              "src900": "img/fabrics/ricca-leather/02-1200.webp",
              "src450": "img/fabrics/ricca-leather/02-600.webp",
              "src240": "img/fabrics/ricca-leather/02-160.webp",
              "hex": "#c8b692"
            },
            {
              "name": "Мокко",
              "src900": "img/fabrics/ricca-leather/03-1200.webp",
              "src450": "img/fabrics/ricca-leather/03-600.webp",
              "src240": "img/fabrics/ricca-leather/03-160.webp",
              "hex": "#7e624f"
            },
            {
              "name": "Бордо",
              "src900": "img/fabrics/ricca-leather/04-1200.webp",
              "src450": "img/fabrics/ricca-leather/04-600.webp",
              "src240": "img/fabrics/ricca-leather/04-160.webp",
              "hex": "#a2847c"
            },
            {
              "name": "Коралловая",
              "src900": "img/fabrics/ricca-leather/05-1200.webp",
              "src450": "img/fabrics/ricca-leather/05-600.webp",
              "src240": "img/fabrics/ricca-leather/05-160.webp",
              "hex": "#c06b64"
            },
            {
              "name": "Оранжевая",
              "src900": "img/fabrics/ricca-leather/06-1200.webp",
              "src450": "img/fabrics/ricca-leather/06-600.webp",
              "src240": "img/fabrics/ricca-leather/06-160.webp",
              "hex": "#bb4628"
            },
            {
              "name": "Белая",
              "src900": "img/fabrics/ricca-leather/07-1200.webp",
              "src450": "img/fabrics/ricca-leather/07-600.webp",
              "src240": "img/fabrics/ricca-leather/07-160.webp",
              "hex": "#d0d1c9"
            },
            {
              "name": "Бежевая, гладкая",
              "src900": "img/fabrics/ricca-leather/08-1200.webp",
              "src450": "img/fabrics/ricca-leather/08-600.webp",
              "src240": "img/fabrics/ricca-leather/08-160.webp",
              "hex": "#b3a796"
            },
            {
              "name": "Слоновая кость, гладкая",
              "src900": "img/fabrics/ricca-leather/09-1200.webp",
              "src450": "img/fabrics/ricca-leather/09-600.webp",
              "src240": "img/fabrics/ricca-leather/09-160.webp",
              "hex": "#ccc7b8"
            },
            {
              "name": "Графит, винтаж",
              "src900": "img/fabrics/ricca-leather/10-1200.webp",
              "src450": "img/fabrics/ricca-leather/10-600.webp",
              "src240": "img/fabrics/ricca-leather/10-160.webp",
              "hex": "#988b83"
            },
            {
              "name": "Крем, винтаж",
              "src900": "img/fabrics/ricca-leather/11-1200.webp",
              "src450": "img/fabrics/ricca-leather/11-600.webp",
              "src240": "img/fabrics/ricca-leather/11-160.webp",
              "hex": "#d0ccbf"
            }
          ]
        }
      ]
    }
  ],
  "totalNote": "Больше 200 коллекций и 5000 цветов — в шоуруме"
};
