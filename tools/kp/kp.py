# КП RICCA DESIGNS · Selin Residence: два документа (корпусная / мягкая), A4, HTML → PDF (Chromium)
import os, sys, segno, html
R = '/home/user/ricca-designs-/ricca'
OUT = os.path.dirname(os.path.abspath(__file__))
VIDEO_URL = 'https://ricca.design/kp/selin/'
DATE = '06.12.2026'
fmt = lambda n: f'{n:,}'.replace(',', ' ') + ' ₸'
e = html.escape

KORPUS = [
    ('Встроенная мебель', [
        ('Прихожая и коридор', 'Встроенный шкаф, консоль, зеркало', 1190000),
        ('Кухонный гарнитур', 'Нижние и верхние модули, пеналы под технику', 4160000),
        ('Витрина с подсветкой · 1 200 мм', 'Стекло в алюминиевом профиле, LED-подсветка', 1430000),
        ('Рабочие поверхности кухни', 'Кварцевый агломерат, вырезы под технику и мойку', 1190000),
        ('Кухонный остров · 2 000 мм', 'Хранение, каменная облицовка, барная часть', 1560000),
        ('Фартук и акцентная облицовка', 'Керамогранит КГ-03, 5,1 м², раскрой и монтаж', 900000),
        ('Гостиная', 'Подвесная ТВ-тумба 2 200 мм, полки и ниши с подсветкой', 1000000),
        ('Кабинет', 'Встроенный шкаф, стеллаж, рабочая зона', 1560000),
        ('Прачечная', 'Шкафы, полки, тумба, секция под технику', 1000000),
        ('Мастер-спальня', 'Две тумбы, подвесная консоль, зеркало с подсветкой, стеллаж', 1560000),
        ('Мастер-гардеробная', 'Шкафы, стеклянные секции, наполнение, остров', 4110000),
        ('Детская спальня', 'Шкаф, стеллаж, рабочая зона, тумбы, зеркало', 1500000),
        ('Детская гардеробная', 'Шкафы, витрина, наполнение, радиусные фасады', 2810000),
        ('Гостевой санузел', 'Подвесная тумба, столешница, шкаф, зеркало с подсветкой', 590000),
        ('Мастер-санузел', 'Тумба, каменная столешница, шкафы, зеркало с подсветкой', 850000),
        ('Детский санузел', 'Тумба, столешница, шкаф, полки, зеркало с подсветкой', 690000),
    ]),
    ('Стеновые панели и декор', [
        ('ДП-01 · Панели под ткань', '26,3 м², вставки и примыкания', 2250000),
        ('ДП-02 · Шпонированные панели', 'Коридор, гостиная, спальня', 1200000),
        ('ДП-02 · Радиусная облицовка', 'Натуральный шпон на формованном основании', 1050000),
        ('ДП-03 · Зеркальные панели', '2,2 м², латунный оттенок', 350000),
        ('ДП-04 · Рельефные панели', '7,1 м², коридор и кухня-гостиная', 1250000),
        ('ДП-05 / 06 / 07', 'МДФ, декоративная ниша, рифлёная панель', 500000),
        ('Фактура «Скала» · ТВ-зона', '5,1 м², бесшовная отделка', 850000),
        ('Металлические и деревянные профили', 'Металл 95 пог. м, дерево 85 пог. м', 990000),
        ('Молдинги М-01 / М-02 / М-03', '66 пог. м', 600000),
        ('Детская · рельефное панно «волны»', 'Со световым контуром', 1000000),
    ]),
]
SOFT = [
    ('Мягкая мебель', [
        ('Угловой диван · гостиная', 'Модульная композиция, 3 000 мм', 1250000),
        ('Прямой диван · кабинет', '2 000 мм', 950000),
        ('Парящая кровать · мастер-спальня', 'Усиленное основание, встроенная подсветка', 1450000),
        ('Кровать · детская', 'Индивидуальная форма, обивка по образцам', 850000),
        ('Кресла · мастер-спальня', '2 шт. × 285 000 ₸', 570000),
        ('Дизайнерское кресло', 'Геометрия и ткань по эскизу', 460000),
        ('Малые пуфы', 'Прихожая и мастер-спальня, 2 шт. × 220 000 ₸', 440000),
        ('Большой пуф · детская', 'У туалетной зоны', 290000),
    ]),
]

DOCS = {
    'korpus': dict(
        file='RICCA_Selin_Residence_KP_Korpusnaya', kind='Корпусная мебель и стеновые панели', days=60, groups=KORPUS,
        photo='/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p14-14.jpg', renders=['/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p7-07.jpg', '/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p13-13.jpg', '/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p26-26.jpg'], strip=['office-04', 'office-14', 'office-08'],
        materials=[('Корпуса', 'ЛДСП EGGER Eurodekor'),
                   ('Фасады', 'Крашеный МДФ, матовая эмаль; радиусные и фрезерованные детали'),
                   ('Акценты', 'Натуральный шпон, стекло в алюминиевом профиле'),
                   ('Столешницы', 'Кварцевый агломерат'),
                   ('Фурнитура', 'Blum: петли с доводчиками, выдвижные и подъёмные механизмы')],
        optim=['<b>Фасады 50 / 50.</b> Крашеный МДФ — на видимых зонах: кухня, гостиная, прихожая. ЛДСП EGGER — внутри гардеробных, прачечной и технических шкафов.',
               '<b>Внутренние секции — ЛДСП.</b> Каркасы, полки и наполнение без изменения внешнего вида.',
               '<b>Фурнитура по задаче.</b> Blum — там, где часто открывают; надёжные аналоги — во внутренних и редко используемых секциях.',
               '<b>Декор.</b> Часть шпона и панелей можно заменить на МДФ или ЛДСП с той же фактурой.'],
    ),
    'soft': dict(
        file='RICCA_Selin_Residence_KP_Myagkaya', kind='Мягкая мебель', days=40, groups=SOFT,
        photo='/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p8-08.jpg', renders=['/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p10-10.jpg', '/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p26-26.jpg', '/tmp/claude-0/-home-user-ricca-designs-/7d4b9392-3709-5b3c-b3c8-5df7ba7c4e43/scratchpad/kp/rr/p36-36.jpg'], strip=['works/ricca-2490-1-800', 'works/ricca-2515-1-800', 'works/ricca-2521-1-800'],
        materials=[('Каркас', 'Берёзовая фанера и сухой брус'),
                   ('Наполнитель', 'ELAX / EHR — пена, которая держит форму'),
                   ('Обивка', 'Ткани из согласованной коллекции: велюр, букле, шенилл, рогожка'),
                   ('Подсветка', 'Встроенная LED-подсветка кровати'),
                   ('Образцы', 'Ткани и цвета подбираем в шоуруме до запуска')],
        optim=['<b>Ткани.</b> Подберём коллекции дешевле с тем же цветом и фактурой.',
               '<b>Наполнение.</b> Подбираем жёсткость и состав под каждое изделие, без переплаты.',
               '<b>Комплект.</b> Пуфы и кресла можно сделать в одной ткани с диваном — меньше обрезков.'],
    ),
}

INCLUDED = ['Замер и чертежи изделий', 'Образцы материалов и тканей', 'Доставка по Алматы и занос',
            'Сборка, монтаж и регулировка', 'Персональный менеджер и технолог', 'Гарантия 5 лет']

def qr_svg(url):
    q = segno.make(url, error='m')
    import io
    b = io.BytesIO(); q.save(b, kind='svg', scale=4, border=0, dark='#0A0A0A', xmldecl=False, svgns=True)
    return b.getvalue().decode()

CSS = open(os.path.join(OUT, 'kp.css')).read()

def page(inner, n, total, cls=''):
    return f'''<section class="pg {cls}"><header class="hd"><span>RICCA DESIGNS</span><span>Selin Residence · {DATE}</span></header>{inner}
<footer class="ft"><span>ricca.design · +7 707 955 08 08</span><span>{n:02d} / {total:02d}</span></footer></section>'''

def build(key):
    d = DOCS[key]
    total = sum(p for _, items in d['groups'] for *_, p in items)
    pre, rest = round(total * .7), total - round(total * .7)
    T = 3 if key == 'soft' else 4
    cover = f'''<div class="cov-ph"><img src="file://{d['photo']}" alt=""><span class="vis">Визуализация проекта</span></div>
<div class="cov">
  <p class="kick">Коммерческое предложение</p>
  <h1>Selin Residence</h1>
  <p class="sub">{e(d['kind'])}</p>
  <div class="sum"><span>Стоимость под ключ</span><b>{fmt(total)}</b></div>
  <dl class="keys"><div><dt>Срок</dt><dd>до {d['days']} дней</dd></div><div><dt>Предоплата</dt><dd>70%</dd></div><div><dt>В цене</dt><dd>доставка и монтаж</dd></div></dl>
</div>'''
    rows = ''
    for g, items in d['groups']:
        st = sum(p for *_, p in items)
        rows += f'<tr class="grp"><td>{e(g)}</td><td>{fmt(st)}</td></tr>'
        rows += ''.join(f'<tr><td><b>{e(t)}</b><small>{e(s)}</small></td><td>{fmt(p)}</td></tr>' for t, s, p in items)
    rows += f'<tr class="tot"><td>Итого</td><td>{fmt(total)}</td></tr>'
    spec = f'<h2>Спецификация</h2><table class="spec">{rows}</table>'
    mats = ''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in d['materials'])
    inc = ''.join(f'<li>{e(x)}</li>' for x in INCLUDED)
    p3 = f'''<h2>Материалы</h2><dl class="mat">{mats}</dl>
<h2>Уже включено в стоимость</h2><ul class="inc">{inc}</ul>
<div class="opt"><h3>Как снизить стоимость</h3><ul>{''.join(f'<li>{x}</li>' for x in d['optim'])}</ul>
<p>Покажем варианты на образцах и пересчитаем смету за 1 рабочий день.</p></div>'''
    strip = ''.join(f'<img src="file://{R}/img/{s if "/" in s else "objects/office/" + s + "-1000"}.webp" alt="">' for s in d['strip'])
    rend = ''.join(f'<img src="file://{x}" alt="">' for x in d['renders'])
    p4 = f'''<h2>Оплата и сроки</h2>
<table class="pay"><tr><td>Итого</td><td>{fmt(total)}</td></tr><tr><td>Предоплата 70% — при запуске</td><td>{fmt(pre)}</td></tr><tr><td>Остаток 30% — перед доставкой</td><td>{fmt(rest)}</td></tr></table>
<ol class="steps"><li><b>Замер и согласование.</b> Проверяем размеры на объекте, утверждаем материалы, оттенки и чертежи.</li>
<li><b>Производство — до {d['days']} дней.</b> Срок считаем после замера, утверждения спецификации и предоплаты.</li>
<li><b>Доставка, монтаж, приёмка.</b> Собираем на объекте, регулируем, принимаем вместе.</li></ol>
<div class="mgr"><div class="mgr-v"><img src="file://{R}/kp/selin/manager-poster.jpg" alt=""><span>▶</span></div>
<div class="mgr-t"><h3>Ваш менеджер-технолог</h3><p>Ведёт проект от образцов до приёмки: график, контроль узлов и отделки по чертежам. Видео — о нашей работе на объекте.</p>
<div class="qr">{qr_svg(VIDEO_URL)}<a href="{VIDEO_URL}">ricca.design/kp/selin</a></div></div></div>
<p class="cap">Проект Selin Residence · визуализация</p><div class="strip">{rend}</div><p class="cap">Наши выполненные работы</p><div class="strip">{strip}</div>
<p class="note">Не входят: стулья, техника, сантехника, свет, межкомнатные двери; общестроительные работы и подключение к сетям. Изделия ставим на подготовленные основания. Цена фиксируется после замера.</p>'''
    if key == 'soft':
        body = page(cover, 1, T, 'p-cov') + page(spec + '<div class="gap"></div>' + p3, 2, T) + page(p4, 3, T)
    else:
        body = page(cover, 1, T, 'p-cov') + page(spec, 2, T) + page(p3, 3, T) + page(p4, 4, T)
    doc = f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>{e(d["kind"])} — Selin Residence — RICCA DESIGNS</title><style>{CSS}</style></head><body>{body}</body></html>'
    out = os.path.join(OUT, d['file'] + '.html'); open(out, 'w', encoding='utf-8').write(doc)
    print(out, total, pre, rest)

for k in sys.argv[1:] or DOCS: build(k)
