#!/usr/bin/env python3
"""Папка с тканями одного типа для показа клиенту (владелец, 3 декабря: «собери в папку… отдельно, не в сайт»).

  python3 tools/fabric-folder.py velur <куда>        → <куда>/RICCA — Велюр/ и <куда>/RICCA — Велюр.zip

Внутри — папка на каждую коллекцию («01 PADDINGTON — 42 цвета»), в ней фото каждого цвета JPEG и «Характеристики.txt».
Фото — самое крупное, что есть: исходник официального фото (ricca/content/fabrics/_official/<коллекция>/colours/<код>.jpg, кадр целиком),
если он не меньше 1400 px по длинной стороне; иначе — большое фото сайта (ricca/img/fabrics/official/<коллекция>/<код>-1200.webp, 1400 × 1400).
Длинная сторона не больше 2000 px (чётко на любом экране, архив открывается на телефоне). Цвет не меняется.
Тексты «Характеристик» — из tools/fabric-pages.json (проверенные, без поставщиков, страны и цен)."""
import json, os, re, shutil, subprocess, sys, zipfile
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TYPE, OUT = sys.argv[1], os.path.abspath(sys.argv[2])
lib = json.loads(subprocess.check_output(['node', '-e', 'globalThis.window={};require(process.argv[1]);console.log(JSON.stringify(window.RICCA_FABRIC_LIBRARY))', os.path.join(ROOT, 'ricca/js/fabrics-data.js')]))
T = json.load(open(os.path.join(ROOT, 'tools/fabric-pages.json'), encoding='utf-8')).get('collections', {})
typ = next(t for t in lib['types'] if t['id'] == TYPE)
MAXSIDE = 2000
plural = lambda n, a, b, c: a if n % 10 == 1 and n % 100 != 11 else b if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14 else c
safe = lambda s: re.sub(r'[\\/:*?"<>|]+', '-', s).strip()

def original(cid, code):
    d = os.path.join(ROOT, 'ricca/content/fabrics/_official', cid)
    meta = os.path.join(d, 'COLOURS.json')
    if not os.path.exists(meta): return None
    for c in json.load(open(meta, encoding='utf-8')):
        if str(c.get('code')) == code and c.get('image'):
            p = os.path.join(d, c['image'])
            if os.path.exists(p): return p
    return None

top = os.path.join(OUT, f'RICCA — {typ["title"]}')
if os.path.exists(top): shutil.rmtree(top)
os.makedirs(top)
total = 0
for i, c in enumerate(typ['collections'], 1):
    n = len(c['colours'])
    folder = os.path.join(top, safe(f'{i:02d} {c["title"]} — {n} {plural(n, "цвет", "цвета", "цветов")}'))
    os.makedirs(folder)
    for k in c['colours']:
        m = re.match(r'№\s*(\S+)', k['name'])
        code = m.group(1) if m else None
        src = original(c['id'], code) if code else None
        if src:
            im = Image.open(src)
            if max(im.size) < 1400: src = None
        if not src: src = os.path.join(ROOT, 'ricca', k['src900'])
        im = Image.open(src).convert('RGB')
        if max(im.size) > MAXSIDE:
            s = MAXSIDE / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        name = f'{c["title"]} {code}' if code else f'{c["title"]} — {k["name"]}'
        im.save(os.path.join(folder, safe(name) + '.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
        total += 1
    t = T.get(c['id'], {})
    lines = [f'{c["title"]} — {t.get("kind") or c.get("kind") or typ["title"].lower()}, {n} {plural(n, "цвет", "цвета", "цветов")}', '']
    if t.get('description'): lines += [t['description'], '']
    facts = [f for f in t.get('facts', []) if f.get('public', True)]
    if facts: lines += ['Характеристики:'] + [f'— {f["label"]}: {f["value"]}' for f in facts] + ['']
    feats = [f['text'] if isinstance(f, dict) else f for f in t.get('features', [])]
    if feats: lines += ['Свойства:'] + [f'— {x}' for x in feats] + ['']
    if t.get('care'): lines += ['Уход: ' + '; '.join(x.rstrip('.') for x in t['care']) + '.', '']
    lines += ['Цвет на экране может немного отличаться от живого образца — сверим в шоуруме.', 'RICCA DESIGNS, Алматы, ул. Алишера Навои, 208/2 · +7 (707) 955-08-08']
    open(os.path.join(folder, 'Характеристики.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
zp = top + '.zip'
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_STORED) as z:
    for dp, _, fs in os.walk(top):
        for f in sorted(fs):
            p = os.path.join(dp, f); z.write(p, os.path.relpath(p, OUT))
print(top, total, 'фото', round(os.path.getsize(zp) / 1e6, 1), 'МБ')
