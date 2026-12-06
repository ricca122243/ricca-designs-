# КП RICCA DESIGNS · Selin Residence, версия 2: по комнатам с фото проекта. Два файла: корпусная и мягкая. A4, HTML → PDF.
import os, sys, io, html, segno
R = '/home/user/ricca-designs-/ricca'
OUT = os.path.dirname(os.path.abspath(__file__))
RR = OUT + '/r2/'
VIDEO = 'https://ricca.design/kp/selin/'
OFFICE = 'https://ricca.design/projects/office'
DATE = '06.12.2026'
fmt = lambda n: f'{n:,}'.replace(',', ' ') + ' ₸'
e = html.escape
img = lambda n: f'file://{RR}{n}.jpg'

def qr(url, cls='qr'):
    b = io.BytesIO(); segno.make(url, error='m').save(b, kind='svg', scale=4, border=0, dark='#0A0A0A', xmldecl=False)
    return f'<span class="{cls}">{b.getvalue().decode()}</span>'

# комната: (название, [фото], [(изделие, описание, цена)])
KORPUS_ROOMS = [
    [('Прихожая и коридор', [2], [('Встроенный шкаф, консоль, зеркало', 'Облицовка стен — в разделе «Панели»', 1190000)]),
     ('Гостиная', [7], [('Подвесная ТВ-тумба 2 200 мм', 'Полки и ниши с подсветкой', 1000000)]),
     ('Кабинет', [24], [('Шкаф, стеллаж, рабочая зона', 'Встроенные, по размерам ниши', 1560000)])],
    [('Кухня', [17, 14], [('Кухонный гарнитур', 'Нижние и верхние модули, пеналы под технику', 4160000),
                          ('Витрина с подсветкой · 1 200 мм', 'Стекло в алюминиевом профиле, LED', 1430000),
                          ('Рабочие поверхности', 'Кварцевый агломерат, вырезы под технику и мойку', 1190000),
                          ('Остров · 2 000 мм', 'Хранение, каменная облицовка, барная часть', 1560000),
                          ('Фартук и акцентная облицовка', 'Керамогранит КГ-03, 5,1 м²', 900000)])],
    [('Мастер-спальня', [30], [('Тумбы, консоль, зеркало, стеллаж', 'Две тумбы, подвесная консоль, зеркало с подсветкой', 1560000)]),
     ('Мастер-гардеробная', [32], [('Шкафы, стеклянные секции, остров', 'С внутренним наполнением', 4110000)])],
    [('Детская спальня', [36], [('Шкаф, стеллаж, рабочая зона', 'Тумбы и зеркало', 1500000)]),
     ('Детская гардеробная', [41], [('Шкафы, витрина, наполнение', 'Радиусные фасады', 2810000)])],
    [('Прачечная', [25], [('Шкафы, полки, тумба', 'Рабочая поверхность, секция под технику', 1000000)]),
     ('Санузлы', [34], [('Гостевой санузел', 'Тумба, столешница, шкаф, зеркало с подсветкой', 590000),
                        ('Мастер-санузел', 'Тумба, каменная столешница, шкафы, зеркало', 850000),
                        ('Детский санузел', 'Тумба, столешница, шкаф, полки, зеркало', 690000)])],
]
PANELS = ('Стеновые панели и декор', [5, 36, 11], [
    ('ДП-01 · Панели под ткань', '26,3 м²', 2250000), ('ДП-02 · Шпонированные панели', 'Коридор, гостиная, спальня', 1200000),
    ('ДП-02 · Радиусная облицовка', 'Натуральный шпон', 1050000), ('ДП-03 · Зеркальные панели', '2,2 м²', 350000),
    ('ДП-04 · Рельефные панели', '7,1 м²', 1250000), ('ДП-05 / 06 / 07', 'МДФ, ниша, рифлёная панель', 500000),
    ('Фактура «Скала» · ТВ-зона', '5,1 м²', 850000), ('Профили металл и дерево', '95 + 85 пог. м', 990000),
    ('Молдинги М-01 / 02 / 03', '66 пог. м', 600000), ('Детская · панно «волны»', 'Со световым контуром', 1000000)])
SOFT_ROOMS = [
    [('Гостиная', [8], [('Угловой диван', 'Модульная композиция, 3 000 мм', 1250000)]),
     ('Кабинет', [22], [('Прямой диван', '2 000 мм', 950000)])],
    [('Мастер-спальня', [27], [('Парящая кровать', 'Усиленное основание, встроенная подсветка', 1450000),
                                   ('Кресла', '2 шт. × 285 000 ₸', 570000),
                                   ('Дизайнерское кресло', 'Геометрия и ткань по эскизу', 460000)])],
    [('Детская спальня', [36], [('Кровать', 'Индивидуальная форма, обивка по образцам', 850000),
                                ('Большой пуф', 'У туалетной зоны', 290000)]),
     ('Прихожая и мастер-спальня', [2], [('Малые пуфы', '2 шт. × 220 000 ₸', 440000)])],
]

INCLUDED = ['Замер и чертежи изделий', 'Образцы материалов и тканей', 'Доставка по Алматы и занос',
            'Сборка, монтаж и регулировка', 'Персональный менеджер-технолог', 'Гарантия 5 лет']
DOCS = {
    'korpus': dict(file='RICCA_Selin_Residence_KP_Korpusnaya', kind='Корпусная мебель и стеновые панели', days=60, cover=7,
                   rooms=KORPUS_ROOMS, panels=PANELS,
                   materials=[('Корпуса', 'ЛДСП EGGER Eurodekor'), ('Фасады', 'Крашеный МДФ, матовая эмаль'),
                              ('Акценты', 'Натуральный шпон, стекло в алюминиевом профиле'), ('Столешницы', 'Кварцевый агломерат'),
                              ('Фурнитура', 'Blum: петли с доводчиками, выдвижные и подъёмные механизмы')],
                   optim=['<b>Фасады 50 / 50.</b> Крашеный МДФ — на видимых зонах, ЛДСП EGGER — в гардеробных, прачечной и технических шкафах.',
                          '<b>Внутренние секции — ЛДСП.</b> Вид снаружи не меняется.',
                          '<b>Фурнитура по задаче.</b> Blum — где часто открывают, надёжные аналоги — во внутренних секциях.',
                          '<b>Декор.</b> Часть шпона и панелей — МДФ или ЛДСП с той же фактурой.']),
    'soft': dict(file='RICCA_Selin_Residence_KP_Myagkaya', kind='Мягкая мебель', days=40, cover=9, rooms=SOFT_ROOMS, panels=None,
                 materials=[('Каркас', 'Берёзовая фанера и сухой брус'), ('Наполнитель', 'ELAX / EHR — держит форму'),
                            ('Обивка', 'Велюр, букле, шенилл, рогожка — по образцам'), ('Подсветка', 'Встроенная LED-подсветка кровати')],
                 optim=['<b>Ткани.</b> Подберём коллекции дешевле с тем же цветом и фактурой.',
                        '<b>Наполнение.</b> Жёсткость и состав — под каждое изделие, без переплаты.',
                        '<b>Комплект.</b> Пуфы и кресла в одной ткани с диваном — меньше обрезков.']),
}

def page(inner, n, T, cls=''):
    return (f'<section class="pg {cls}"><header class="hd"><span>RICCA DESIGNS</span><span>Selin Residence · {DATE}</span></header>{inner}'
            f'<footer class="ft"><span>ricca.design · +7 707 955 08 08</span><span>{n:02d} / {T:02d}</span></footer></section>')

def items_tbl(items):
    return '<table class="it">' + ''.join(f'<tr><td><b>{e(t)}</b><small>{e(s)}</small></td><td>{fmt(p)}</td></tr>' for t, s, p in items) + '</table>'

def room(title, photos, items, big=False):
    st = sum(p for *_, p in items)
    ph = ''.join(f'<img src="{img(n)}" alt="">' for n in photos)
    return (f'<div class="room{" big" if big else ""}"><div class="ph n{len(photos)}">{ph}</div>'
            f'<div class="rh"><h3>{e(title)}</h3><span>{fmt(st)}</span></div>{items_tbl(items)}</div>')

def build(key):
    d = DOCS[key]
    groups = [(t, it) for pg in d['rooms'] for t, _, it in pg] + ([(d['panels'][0], d['panels'][2])] if d['panels'] else [])
    total = sum(p for _, it in groups for *_, p in it)
    pre = round(total * .7); rest = total - pre
    pages = []
    pages.append(('p-cov', f'''<div class="cov-ph"><img src="{img(d['cover'])}" alt=""><span class="vis">Визуализация проекта</span></div>
<div class="cov"><p class="kick">Коммерческое предложение</p><h1>Selin Residence</h1><p class="sub">{e(d['kind'])}</p>
<div class="sum"><span>Стоимость под ключ</span><b>{fmt(total)}</b></div>
<dl class="keys"><div><dt>Срок</dt><dd>до {d['days']} дней</dd></div><div><dt>Предоплата</dt><dd>70%</dd></div><div><dt>В цене</dt><dd>доставка и монтаж</dd></div></dl></div>'''))
    for pg in d['rooms']:
        pages.append(('', ''.join(room(t, ph, it, big=len(pg) == 1) for t, ph, it in pg)))
    if d['panels']:
        t, ph, it = d['panels']
        pages.append(('', room(t, ph, it, big=True)))
    summ = ''.join(f'<tr><td>{e(t)}</td><td>{fmt(sum(p for *_, p in it))}</td></tr>' for t, it in groups)
    mats = ''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in d['materials'])
    pages.append(('', f'''<h2>Смета</h2><table class="sm">{summ}<tr class="tot"><td>Итого</td><td>{fmt(total)}</td></tr></table>
<h2>Материалы</h2><dl class="mat">{mats}</dl>'''))
    inc = ''.join(f'<li>{e(x)}</li>' for x in INCLUDED)
    pages.append(('', f'''<div class="opt"><h2>Как снизить стоимость</h2><ul>{''.join(f'<li>{x}</li>' for x in d['optim'])}</ul><p>Покажем варианты на образцах и пересчитаем смету за 1 рабочий день.</p></div>
<h2 class="mt">Уже включено в стоимость</h2><ul class="inc">{inc}</ul>
<h2 class="mt">Как работаем</h2><ol class="steps"><li><b>Замер и согласование.</b> Проверяем размеры на объекте, утверждаем материалы, оттенки и чертежи.</li>
<li><b>Производство — до {d['days']} дней.</b> Срок считаем после замера, утверждения спецификации и предоплаты.</li>
<li><b>Доставка, монтаж, приёмка.</b> Собираем на объекте, регулируем, принимаем вместе с вами.</li></ol>'''))
    frames = ''.join(f'<img src="{img(n)}" alt="">' for n in ('v12.5', 'v9', 'v17'))
    office = ''.join(f'<img src="file://{R}/img/objects/office/office-{n}-1000.webp" alt="">' for n in ('01', '05', '08'))
    pages.append(('', f'''<h2>Оплата и сроки</h2>
<table class="pay"><tr><td>Итого</td><td>{fmt(total)}</td></tr><tr><td>Предоплата 70% — при запуске</td><td>{fmt(pre)}</td></tr><tr><td>Остаток 30% — перед доставкой</td><td>{fmt(rest)}</td></tr></table>
<p class="days">Срок — <b>до {d['days']} дней</b> после замера и предоплаты.</p>
<a class="mgr" href="{VIDEO}"><span class="mgr-v"><img src="file://{R}/kp/selin/manager-poster.jpg" alt=""><i>▶</i></span>
<span class="mgr-t"><b>Смотреть видео: ваш менеджер-технолог</b><span>Нажмите на фото или наведите камеру на QR-код.</span>{qr(VIDEO)}</span></a>
<a class="off" href="{VIDEO}"><span class="cap">Esentai City — наш реализованный объект</span>
<span class="esc">Встроенные стеллажи и тумбы в натуральном шпоне, полки со скрытой LED-подсветкой, стойки под наклоном. Изготовили на своём производстве, доставили и смонтировали под ключ. Так же будем вести и ваш проект.</span>
<span class="strip s3">{frames}</span></a>
<a class="off" href="{OFFICE}"><span class="cap">Офис в Esentai — смотреть проект на ricca.design</span><span class="strip s3">{office}</span></a>
<p class="note">Не входят: стулья и столы, техника, сантехника, свет, двери, строительные работы и подключение к сетям. Цена фиксируется после замера.</p>'''))
    T = len(pages)
    body = ''.join(page(inner, i + 1, T, cls) for i, (cls, inner) in enumerate(pages))
    css = open(os.path.join(OUT, 'kp2.css')).read()
    doc = f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>{e(d["kind"])} — Selin Residence — RICCA DESIGNS</title><style>{css}</style></head><body>{body}</body></html>'
    out = os.path.join(OUT, d['file'] + '.html'); open(out, 'w', encoding='utf-8').write(doc)
    print(out, T, 'стр.', total, pre, rest)

for k in sys.argv[1:] or DOCS: build(k)
