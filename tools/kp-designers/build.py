#!/usr/bin/env python3
"""КП «Дизайнерам интерьера» (RICCA DESIGNS) — сборка PDF одной командой.

    python3 tools/kp-designers/build.py              # собрать и положить PDF на сайт
    python3 tools/kp-designers/build.py --png DIR    # то же + каждый лист картинкой в DIR (для проверки глазами)

Исходник — tools/kp-designers/kp.html (его можно открыть в браузере как есть). Сборка:
  1) рисует QR-код WhatsApp с готовым сообщением дизайнера → tools/kp-designers/qr-whatsapp.svg;
  2) сжимает фото работ в JPEG (до 1600 px по длинной стороне) во временную папку — так PDF выходит лёгким;
  3) печатает страницу в PDF A4 через Playwright (render.mjs) и проверяет, что ни один блок не вылез за низ листа;
  4) проверяет вес (до 6 МБ) и число листов, кладёт PDF в ricca/files/ и dist/RICCA-site/files/.
Нужно: Python 3 с Pillow и segno, Node с Playwright (Chromium). Для --png — pdftoppm (poppler-utils).
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import quote

import segno
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RICCA = os.path.join(ROOT, 'ricca')
SRC = os.path.join(HERE, 'kp.html')
QR = os.path.join(HERE, 'qr-whatsapp.svg')
QR_IG = os.path.join(HERE, 'qr-instagram.svg')   # лист 6: все видео в Instagram
IG_URL = 'https://www.instagram.com/ricca.designs/reels/'
OUTS = [os.path.join(ROOT, 'ricca', 'files', 'RICCA-dizayneram-KP.pdf'),
        os.path.join(ROOT, 'dist', 'RICCA-site', 'files', 'RICCA-dizayneram-KP.pdf')]
# Сообщение из КП (кнопка и QR-код на последнем листе). Короче, чем на странице сайта: так QR-код реже и читается
# камерой даже с экрана ноутбука; по словам «по КП» владелец видит, откуда пришёл дизайнер
WA_TEXT = 'Здравствуйте! Я дизайнер интерьера, пишу по КП RICCA DESIGNS.'
WA_URL = 'https://wa.me/77079550808?text=' + quote(WA_TEXT, safe='')
PAGES = 7
MAX_BYTES = 6 * 1024 * 1024
PHOTO_PX, PHOTO_Q = 1600, 80


def fail(msg):
    print('ОШИБКА:', msg)
    sys.exit(1)


def main():
    png_dir = None
    if '--png' in sys.argv:
        i = sys.argv.index('--png')
        png_dir = os.path.abspath(sys.argv[i + 1]) if i + 1 < len(sys.argv) else fail('после --png нужна папка')

    html = open(SRC, encoding='utf-8').read()
    if html.count(WA_URL) != 2:
        fail('ссылки WhatsApp в kp.html (кнопка и QR) не совпадают с текстом WA_TEXT в build.py — поправьте одно из двух')

    # 1) QR-код: та же ссылка, что у кнопки; чёрный на белом, без рамки (белое поле даёт плашка в kp.html)
    segno.make(WA_URL, error='m').save(QR, kind='svg', scale=4, border=0, dark='#0A0A0A', xmldecl=False)
    segno.make(IG_URL, error='m').save(QR_IG, kind='svg', scale=4, border=0, dark='#0A0A0A', xmldecl=False)

    tmp = tempfile.mkdtemp(prefix='kp-designers-')
    try:
        os.makedirs(os.path.join(tmp, 'img'))
        shutil.copy(QR, tmp)
        shutil.copy(QR_IG, tmp)

        # 2) фото → JPEG, логотипы webp → PNG (прозрачность), svg — как есть
        def local(m):
            rel = m.group(1)
            path = os.path.join(RICCA, rel)
            if not os.path.isfile(path):
                fail('нет файла: ricca/' + rel)
            name = rel.replace('/', '_').rsplit('.', 1)[0]
            if rel.endswith('.svg'):
                return 'src="file://' + path + '"'
            im = Image.open(path)
            if rel.startswith('img/clients/'):
                dst = os.path.join(tmp, 'img', name + '.png')
                im.save(dst, optimize=True)
            else:
                im = im.convert('RGB')
                im.thumbnail((PHOTO_PX, PHOTO_PX), Image.LANCZOS)
                dst = os.path.join(tmp, 'img', name + '.jpg')
                im.save(dst, quality=PHOTO_Q, optimize=True, progressive=True)
            return 'src="file://' + dst + '"'

        html = re.sub(r'src="\.\./\.\./ricca/([^"]+)"', local, html)
        html = html.replace("url('../../ricca/", "url('file://" + RICCA + '/')   # шрифты Montserrat
        page = os.path.join(tmp, 'kp.html')
        open(page, 'w', encoding='utf-8').write(html)

        # 3) печать и проверка листов
        pdf = os.path.join(tmp, 'kp.pdf')
        r = subprocess.run(['node', os.path.join(HERE, 'render.mjs'), page, pdf], capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr.strip())
        if r.returncode != 0 or not os.path.isfile(pdf):
            fail('печать не прошла проверку (см. строку выше)')

        # 4) вес и листы
        size = os.path.getsize(pdf)
        try:
            from pypdf import PdfReader
            n = len(PdfReader(pdf).pages)
        except ImportError:
            n = PAGES
        if n != PAGES:
            fail(f'листов {n}, ожидалось {PAGES}')
        if size > MAX_BYTES:
            fail(f'PDF весит {size / 1048576:.1f} МБ, предел 6 МБ — уменьшите PHOTO_PX или PHOTO_Q')
        for out in OUTS:
            os.makedirs(os.path.dirname(out), exist_ok=True)
            shutil.copy(pdf, out)
            print('готово:', os.path.relpath(out, ROOT))
        print(f'листов: {n}, вес: {size / 1048576:.2f} МБ')

        if png_dir:
            os.makedirs(png_dir, exist_ok=True)
            subprocess.run(['pdftoppm', '-r', '110', '-png', pdf, os.path.join(png_dir, 'kp')], check=True)
            print('картинки листов:', png_dir)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
