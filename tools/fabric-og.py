#!/usr/bin/env python3
"""Картинки для соцсетей к страницам-палитрам тканей (tools/fabric-pages.mjs): ricca/img/v3/<slug>-og.jpg, 1200×630.
Только настоящие официальные фото цветов (из js/fabrics-data.js), мозаика 5 × 2 без надписей. Запуск из корня: python3 tools/fabric-og.py"""
import json, os, re, subprocess
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lib = json.loads(subprocess.check_output(['node', '-e', 'globalThis.window={};require(process.argv[1]);console.log(JSON.stringify(window.RICCA_FABRIC_LIBRARY))', os.path.join(ROOT, 'ricca/js/fabrics-data.js')]))
coll = {c['id']: c for t in lib['types'] for c in t['collections']}
velour = next(t for t in lib['types'] if t['id'] == 'velur')['collections']
PICK = {
    'velyur': [(c['id'], 0) for c in velour][:10],
    'paddington': [('paddington', i) for i in (0, 4, 8, 11, 15, 19, 24, 29, 34, 39)],
}
W, H, COLS, ROWS, GAP = 1200, 630, 5, 2, 4
for slug, picks in PICK.items():
    sheet = Image.new('RGB', (W, H), (255, 255, 255))
    cw, ch = (W - GAP * (COLS - 1)) // COLS, (H - GAP * (ROWS - 1)) // ROWS
    for k, (cid, n) in enumerate(picks):
        src = os.path.join(ROOT, 'ricca', coll[cid]['colours'][n]['src900'])
        im = Image.open(src).convert('RGB'); s = min(im.size)
        im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
        sc = max(cw / s, ch / s); im = im.resize((round(s * sc), round(s * sc)), Image.LANCZOS)
        im = im.crop(((im.width - cw) // 2, (im.height - ch) // 2, (im.width - cw) // 2 + cw, (im.height - ch) // 2 + ch))
        sheet.paste(im, ((k % COLS) * (cw + GAP), (k // COLS) * (ch + GAP)))
    out = os.path.join(ROOT, 'ricca/img/v3', f'{slug}-og.jpg')
    sheet.save(out, 'JPEG', quality=86, optimize=True, progressive=True)
    print(out, os.path.getsize(out) // 1024, 'KB')
