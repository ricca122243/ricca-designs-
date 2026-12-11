#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Рассылка дизайнерам «в одно касание» — RICCA DESIGNS.

Берёт список дизайнеров и делает два файла:
  outreach.csv  — таблица для Google Таблиц и Excel (UTF-8 с BOM);
  outreach.html — пульт для телефона: кнопка открывает чат с готовым текстом,
                  «Отправить» нажимает сам владелец.

Скрипт ничего не отправляет и никуда не ходит по сети.

Запуск:
  python3 outreach.py список.csv --out ПАПКА
  python3 outreach.py список.txt --out ПАПКА --start 2026-12-10 --per-day 25
  cat список.txt | python3 outreach.py - --out ПАПКА --key dekabr

Вход — что угодно из этого:
  * CSV или TSV с заголовками по-русски или по-английски:
      имя/name, обращение/salutation, instagram, телефон/phone, город/city,
      деталь/detail/note (идёт в сообщение), заметка/comment (только для себя);
  * простой текст, по строке на контакт: «Имя; @insta; +7 707 …; деталь; заметка».
    Порядок полей в строке не важен: @ник, телефон и город узнаются сами,
    первый оставшийся текст — имя, второй — деталь, остальное — заметка.

Только стандартная библиотека Python 3.
"""

import argparse
import csv
import datetime as dt
import html
import io
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import quote

# ════════════════════════════════════════════════════════════════════════════
#  ТЕКСТЫ. Первый вариант в каждом списке — дословно из ДИЗАЙНЕРАМ.md.
#  Остальные — те же фразы в другом порядке или с другим приветствием,
#  чтобы сообщения не были одинаковыми (одинаковые WhatsApp и Instagram
#  считают спамом). {имя} — обращение, {деталь} — деталь из профиля.
#  Если имени нет, «Здравствуйте, {имя}!» само станет «Здравствуйте!».
#  Поменяли текст в ДИЗАЙНЕРАМ.md — поменяйте и здесь: скрипт сверяет
#  первые варианты с файлом и предупредит, если они разошлись.
# ════════════════════════════════════════════════════════════════════════════

PAGE_URL = "https://ricca.design/dizayneram"
PDF_URL = "https://ricca.design/files/RICCA-dizayneram-KP.pdf"

# 1. Instagram, вариант А — есть деталь из профиля. Без ссылок: ссылку в первом
#    сообщении Instagram прячет в «Запросы» или считает спамом.
IG_WITH_DETAIL = [
    "Здравствуйте, {имя}! Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Мы RICCA DESIGNS, своё ателье мягкой мебели в Алматы: диваны, кровати, кресла и стеновые панели по чертежам дизайнера, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Ищем дизайнеров для постоянной совместной работы — за каждого клиента платим хороший процент. Прислать короткое КП?",

    "Добрый день, {имя}! Мы RICCA DESIGNS, своё ателье мягкой мебели в Алматы: диваны, кровати, кресла и стеновые панели по чертежам дизайнера, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Ищем дизайнеров для постоянной совместной работы — за каждого клиента платим хороший процент. Прислать короткое КП?",

    "{имя}, здравствуйте! Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Мы RICCA DESIGNS, своё ателье мягкой мебели в Алматы: диваны, кровати, кресла и стеновые панели по чертежам дизайнера, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Ищем дизайнеров для постоянной совместной работы — за каждого клиента платим хороший процент. Удобно, если отправлю условия сюда или в WhatsApp?",
]

# 1. Instagram, вариант Б — детали нет (профиль закрыт или проектов мало).
IG_NO_DETAIL = [
    "Здравствуйте, {имя}! Мы RICCA DESIGNS, ателье мягкой мебели в Алматы. Шьём по чертежам и эскизам дизайнеров: диваны, кровати, кресла, панели — до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Хотим предложить вам совместную работу: за каждого клиента — хороший процент. Удобно, если отправлю условия сюда или в WhatsApp?",

    "Добрый день, {имя}! Мы RICCA DESIGNS, ателье мягкой мебели в Алматы. Хотим предложить вам совместную работу: за каждого клиента — хороший процент.\n"
    "Шьём по чертежам и эскизам дизайнеров: диваны, кровати, кресла, панели — до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество. Удобно, если отправлю условия сюда или в WhatsApp?",

    "{имя}, здравствуйте! Мы RICCA DESIGNS, ателье мягкой мебели в Алматы. Шьём по чертежам и эскизам дизайнеров: диваны, кровати, кресла, панели — до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Хотим предложить вам совместную работу: за каждого клиента — хороший процент. Прислать короткое КП?",
]

# 2. WhatsApp — первое сообщение. В WhatsApp ссылку можно сразу.
WA_FIRST = [
    "Здравствуйте, {имя}! Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент. Коротко об условиях: https://ricca.design/dizayneram\n"
    "Если интересно — расскажу подробнее или пришлю КП файлом.",

    "Добрый день, {имя}! Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент.\n"
    "Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество. Коротко об условиях: https://ricca.design/dizayneram\n"
    "Если интересно — расскажу подробнее или пришлю КП файлом.",

    "{имя}, здравствуйте! Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент. Если интересно — расскажу подробнее или пришлю КП файлом.\n"
    "Коротко об условиях: https://ricca.design/dizayneram",
]

# 2а. WhatsApp, если есть деталь. В ДИЗАЙНЕРАМ.md такого текста нет — он собран
#     из его же фраз: WhatsApp-текст + строка про проекты из варианта А.
WA_WITH_DETAIL = [
    "Здравствуйте, {имя}! Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество. Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент. Коротко об условиях: https://ricca.design/dizayneram\n"
    "Если интересно — расскажу подробнее или пришлю КП файлом.",

    "Добрый день, {имя}! Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент. Коротко об условиях: https://ricca.design/dizayneram\n"
    "Если интересно — расскажу подробнее или пришлю КП файлом.",

    "{имя}, здравствуйте! Это RICCA DESIGNS — ателье мягкой мебели в Алматы. Посмотрели ваши проекты — {деталь}, очень красиво.\n"
    "Предлагаем дизайнерам постоянную совместную работу: за каждого клиента — хороший процент. Шьём по чертежам дизайнеров диваны, кровати, кресла и стеновые панели, до 30 дней, гарантия 5 лет. Работаем на хороший результат и высокое качество.\n"
    "Коротко об условиях: https://ricca.design/dizayneram",
]

# 4. Напоминание — через 3–4 дня, если не ответили. Только один раз.
REMINDER = [
    "{имя}, добрый день! Напомню о себе — RICCA DESIGNS, ателье мягкой мебели. Если сейчас есть проект с мягкой мебелью или панелями, посчитаем бесплатно по эскизу. Условия для дизайнеров: https://ricca.design/dizayneram",

    "Здравствуйте, {имя}! Напомню о себе — RICCA DESIGNS, ателье мягкой мебели. Если сейчас есть проект с мягкой мебелью или панелями, посчитаем бесплатно по эскизу. Условия для дизайнеров: https://ricca.design/dizayneram",
]

# 3. Ответили «да, присылайте» — в WhatsApp (после текста прикрепить PDF).
KP_WHATSAPP = [
    "Отлично! Вот условия и наши работы: https://ricca.design/dizayneram\n"
    "Если удобнее файлом — прикрепляю КП.\n"
    "Процент обсуждаем лично, зависит от объёма заказов. Можно созвониться или встретиться в шоуруме на Навои, 208/2 — покажем ткани и образцы. Когда вам удобно?",
]

# 3а. Ответили в Instagram — файл там не отправить, зовём в WhatsApp.
#     В ДИЗАЙНЕРАМ.md такого текста нет: это текст 3 со ссылкой на WhatsApp ателье.
KP_INSTAGRAM = [
    "Отлично! Вот условия и наши работы: https://ricca.design/dizayneram\n"
    "КП файлом пришлём в WhatsApp — напишите нам: https://wa.me/77079550808\n"
    "Процент обсуждаем лично, зависит от объёма заказов. Можно созвониться или встретиться в шоуруме на Навои, 208/2 — покажем ткани и образцы. Когда вам удобно?",
]

# Какие тексты обязаны совпадать с ДИЗАЙНЕРАМ.md (первые варианты).
VERBATIM = {
    "Instagram, вариант А": IG_WITH_DETAIL[0],
    "Instagram, вариант Б": IG_NO_DETAIL[0],
    "WhatsApp": WA_FIRST[0],
    "Напоминание": REMINDER[0],
    "Ответ с КП": KP_WHATSAPP[0],
}

DEFAULT_PER_DAY = 25      # новых сообщений в день с одного аккаунта (в ДИЗАЙНЕРАМ.md — 20–30)
REMIND_AFTER_DAYS = 4     # напоминание через столько дней после отправки

CSV_COLUMNS = ["№", "Имя", "Instagram", "Телефон", "Город", "Текст Instagram", "Текст WhatsApp",
               "Ссылка WhatsApp", "Ссылка Instagram", "Статус", "Дата отправки", "Напомнить", "Заметки"]

# ════════════════════════════════════════════════════════════════════════════
#  Разбор списка
# ════════════════════════════════════════════════════════════════════════════

HEADER_ALIASES = {
    "salut": ["обращение", "какобращаться", "обращатьсяк", "salutation", "firstname", "greeting"],
    "name": ["имя", "фио", "name", "fullname", "дизайнер", "designer", "контакт", "contact"],
    "ig": ["instagram", "инстаграм", "инстаграмм", "инста", "инст", "insta", "ig"],
    "phone": ["телефон", "тел", "phone", "номер", "whatsapp", "ватсап", "вацап", "вотсап", "wa",
              "мобильный", "mobile", "tel"],
    "city": ["город", "city"],
    "detail": ["деталь", "detail", "details", "note", "комплимент"],
    "note": ["заметка", "заметки", "примечание", "комментарий", "notes", "comment", "comments"],
}

CITIES = {
    "алматы", "алма-ата", "астана", "нур-султан", "шымкент", "караганда", "актобе", "атырау", "актау",
    "тараз", "павлодар", "усть-каменогорск", "оскемен", "семей", "костанай", "кызылорда", "уральск",
    "петропавловск", "талдыкорган", "туркестан", "кокшетау", "экибастуз", "жезказган", "конаев",
    "каскелен", "бишкек", "ташкент", "москва", "almaty", "astana", "shymkent", "dubai", "дубай",
}

UP = "A-ZА-ЯЁӘҒҚҢӨҰҮҺІ"
LO = "a-zа-яёәғқңөұүһі"
NAME_WORD = re.compile(rf"[{UP}][{LO}]+(?:-[{UP}][{LO}]+)?")
# окончания фамилий: по ним из «Айгерим Сапарова» берём «Айгерим»
# («-ина» нет специально: Марина, Алина, Карина — это имена)
SURNAME_END = re.compile(r"(ова|ева|ёва|ов|ев|ёв|ин|ын|ская|цкая|ский|цкий|енко|ук|юк|улы|кызы|ян|дзе|швили|"
                         r"ova|eva|ov|ev|in|skaya|skiy|enko|uly|kyzy)$", re.I)
# короткие фамилии без такого окончания, частые в Казахстане: «Марина Ким» → «Марина»
SHORT_SURNAMES = {"ким", "ли", "пак", "цой", "тен", "хан", "шин", "югай", "нам", "огай", "тян", "kim", "li", "pak", "tsoy"}
NOT_A_NAME = {"studio", "design", "designs", "interior", "interiors", "home", "decor", "architects",
              "architecture", "bureau", "group", "lab", "студия", "дизайн", "бюро", "интерьер",
              "интерьеры", "архитектор", "архитекторы", "декор", "мастерская"}


def norm_header(h):
    h = (h or "").strip().lower().replace("ё", "е")
    return re.sub(r"[^a-zа-я0-9]", "", h)


def header_key(h):
    n = norm_header(h)
    if not n:
        return None
    for key, aliases in HEADER_ALIASES.items():
        for a in aliases:
            if n == a or (len(a) >= 3 and n.startswith(a)):
                return key
    return None


def read_text(path):
    data = sys.stdin.buffer.read() if path == "-" else Path(path).read_bytes()
    for enc in ("utf-8-sig", "cp1251"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    return data.decode("utf-8", errors="replace")


def detect_table(text):
    """Если первая строка — заголовок таблицы, вернуть (разделитель, карта колонок)."""
    lines = [l for l in text.splitlines() if l.strip()]
    if not lines:
        return None
    first = lines[0]
    for sep in ("\t", ";", ","):
        if sep not in first:
            continue
        cells = next(csv.reader([first], delimiter=sep))
        keys = [header_key(c) for c in cells]
        found = {k for k in keys if k}
        if len(found) >= 2 and found & {"name", "ig", "phone", "salut"}:
            return sep, keys
    return None


def parse_table(text, sep, keys):
    rows = []
    reader = csv.reader(io.StringIO(text), delimiter=sep)
    next(reader, None)
    for line_no, cells in enumerate(reader, start=2):
        if not any(c.strip() for c in cells):
            continue
        rec = {"line": line_no}
        for k, v in zip(keys, cells):
            if k and v.strip() and k not in rec:
                rec[k] = v.strip()
        rows.append(rec)
    return rows


def classify_token(t):
    low = t.lower()
    if t.startswith("@") or "instagram.com" in low or "ig.me/" in low:
        return "ig"
    if re.match(r"^(ig|insta|инста|инстаграм|instagram)\s*[:\-]\s*\S", t, re.I):
        return "ig"
    if "wa.me/" in low:
        return "phone"
    digits = re.sub(r"\D", "", t)
    if len(digits) >= 7 and re.fullmatch(r"[+\d\s().\-–,]+", t):
        return "phone"
    if re.match(r"^(тел|телефон|phone|whatsapp|wa|ватсап|вацап)\.?\s*[:\-]?\s*[+\d(]", t, re.I):
        return "phone"
    if low.replace("г.", "").strip() in CITIES:
        return "city"
    if re.fullmatch(r"[a-z0-9._]{3,30}", t) and re.search(r"[._0-9]", t):
        return "ig"   # ник без @: example_designer_1
    return "text"


def parse_lines(text):
    rows = []
    for line_no, line in enumerate(text.splitlines(), start=1):
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        s = re.sub(r"^(\d+[.)]|[-•*–])\s+", "", s)
        sep = next((d for d in (";", "\t", "|") if d in s), None)
        if sep:
            parts, join_rest = [p.strip() for p in s.split(sep)], False
        else:
            parts, join_rest = [p.strip() for p in s.split(",")], True
        rec = {"line": line_no}
        texts = []
        for p in parts:
            if not p:
                continue
            m = re.match(r"^(заметка|заметки|примечание|комментарий|note|comment|деталь|detail|обращение|город)\s*[:\-]\s*(.+)$",
                         p, re.I)
            if m:                                   # «заметка: …», «деталь: …» — поле названо явно
                label = m.group(1).lower()
                field = {"деталь": "detail", "detail": "detail", "обращение": "salut", "город": "city"}.get(label, "note")
                rec[field] = (rec[field] + "; " + m.group(2)) if field in rec else m.group(2)
                continue
            kind = classify_token(p)
            if kind == "text" or kind in rec:
                texts.append(p)
            else:
                rec[kind] = re.sub(r"^(ig|insta|инста|инстаграм|instagram|тел|телефон|phone|whatsapp|wa|ватсап|вацап)\.?\s*[:\-]\s*",
                                   "", p, flags=re.I)
        if texts:
            rec["name"] = texts[0]
        rest = texts[1:]
        if rest and "detail" not in rec:
            rec["detail"] = ", ".join(rest) if join_rest else rest[0]
            rest = [] if join_rest else rest[1:]
        if rest:
            rec["note"] = "; ".join(([rec["note"]] if "note" in rec else []) + rest)
        if len(rec) > 1:
            rows.append(rec)
    return rows


# ════════════════════════════════════════════════════════════════════════════
#  Нормализация
# ════════════════════════════════════════════════════════════════════════════

def fmt_phone(d):
    return f"+{d[0]} {d[1:4]} {d[4:7]} {d[7:9]} {d[9:11]}" if len(d) == 11 else "+" + d


def norm_one_phone(raw):
    """→ (цифры для ссылки или '', заметка)."""
    m = re.search(r"wa\.me/(\d+)", raw)
    if m:
        raw = "+" + m.group(1)
    digits = re.sub(r"\D", "", raw)
    plus = raw.strip().startswith("+")
    if len(digits) == 11 and (digits[0] == "7" or (digits[0] == "8" and not plus)):
        d = "7" + digits[1:]
    elif len(digits) == 10 and not plus and digits[0] in "79":
        d = "7" + digits                     # 707 123 45 67 → 77071234567
    elif plus and digits and digits[0] != "7" and 8 <= len(digits) <= 15:
        return digits, "иностранный номер — проверить"
    else:
        return "", "проверить номер"
    if d[1] == "7" and d[2] in "12":         # 71x/72x — коды городов Казахстана (727 — Алматы)
        return d, "похоже на городской номер — есть ли там WhatsApp?"
    return d, ""


def norm_phone(raw):
    raw = (raw or "").strip()
    if not raw:
        return "", "", ""
    parts = [p for p in re.split(r"[,;/]| или |\s{3,}", raw) if re.sub(r"\D", "", p)]
    if len(parts) > 1:
        for p in parts:
            d, note = norm_one_phone(p)
            if d:
                extra = "в ячейке несколько номеров — взят первый"
                return d, fmt_phone(d), (note + "; " + extra) if note else extra
    d, note = norm_one_phone(raw)
    return d, (fmt_phone(d) if d else raw), note


def norm_ig(raw):
    s = (raw or "").strip()
    if not s:
        return "", "", ""
    m = re.search(r"(?:instagram\.com|ig\.me/m)/([^/?#\s]+)", s, re.I)
    if m:
        s = m.group(1)
    s = s.strip().lstrip("@").strip().rstrip("/").lower()
    if re.fullmatch(r"[a-z0-9._]{1,30}", s) and s not in {"p", "reel", "reels", "stories", "explore", "direct"} \
            and not s.startswith(".") and not s.endswith("."):
        return s, s, ""
    return "", raw.strip(), "проверить Instagram"


def guess_salutation(full):
    words = [w.strip(".,;:()«»\"") for w in (full or "").split()]
    words = [w for w in words if w]
    if not words or any(w.lower() in NOT_A_NAME for w in words):
        return ""
    if len(words) == 1:
        return words[0] if NAME_WORD.fullmatch(words[0]) else ""
    if len(words) == 2:
        a, b = words
        is_surname = lambda w: bool(SURNAME_END.search(w)) or w.lower() in SHORT_SURNAMES
        sa, sb = is_surname(a), is_surname(b)
        if sa != sb:
            w = b if sa else a
            return w if NAME_WORD.fullmatch(w) else ""
    return ""


def clean_detail(s):
    s = re.sub(r"\s+", " ", (s or "").strip())
    s = s.strip("«»\"' ").lstrip("—–- ").rstrip(".!;,… ")
    if len(s) > 1 and re.match(r"[А-ЯЁӘҒҚҢӨҰҮҺІ][а-яёәғқңөұүһі]", s):
        s = s[0].lower() + s[1:]
    return s


def fill(tpl, name, detail):
    t = tpl
    if not name:
        t = re.sub(r",\s*\{имя\}(?=\s*[!?.,])", "", t)                   # «Здравствуйте, {имя}!» → «Здравствуйте!»
        t = re.sub(r"\{имя\},\s*(\S)", lambda m: m.group(1).upper(), t)  # «{имя}, добрый день!» → «Добрый день!»
    return t.replace("{имя}", name).replace("{деталь}", detail)


def wa_link(phone, text):
    return f"https://wa.me/{phone}?text={quote(text, safe='')}"


# ════════════════════════════════════════════════════════════════════════════
#  Сверка с ДИЗАЙНЕРАМ.md
# ════════════════════════════════════════════════════════════════════════════

def find_source_md():
    here = Path(__file__).resolve()
    for p in [here.parent, *here.parents]:
        f = p / "ДИЗАЙНЕРАМ.md"
        if f.exists():
            return f
    return None


def check_texts():
    f = find_source_md()
    if not f:
        return []
    quotes, cur = [], []
    for line in f.read_text(encoding="utf-8").splitlines():
        if line.startswith(">"):
            cur.append(line[1:].strip())
        elif cur:
            quotes.append(" ".join(cur))
            cur = []
    if cur:
        quotes.append(" ".join(cur))
    squash = lambda s: re.sub(r"\s+", " ", s).strip()
    have = {squash(q) for q in quotes}
    return [name for name, tpl in VERBATIM.items() if squash(tpl) not in have]


# ════════════════════════════════════════════════════════════════════════════
#  Сборка
# ════════════════════════════════════════════════════════════════════════════

def build_contacts(rows):
    contacts, by_key, skipped = [], {}, []
    for r in rows:
        phone, phone_show, pnote = norm_phone(r.get("phone", ""))
        ig, ig_show, inote = norm_ig(r.get("ig", ""))
        keys = [k for k in (("wa:" + phone) if phone else "", ("ig:" + ig) if ig else "") if k]
        dup = next((by_key[k] for k in keys if k in by_key), None)
        if dup is not None:                         # тот же человек ещё раз — дополняем, не дублируем
            c = contacts[dup]
            if phone and not c["phone"]:
                c.update(phone=phone, phone_show=phone_show)
                c["notes"] = [n for n in c["notes"] if n != "проверить номер"] + ([pnote] if pnote else [])
            if ig and not c["ig"]:
                c.update(ig=ig, ig_show=ig_show)
                c["notes"] = [n for n in c["notes"] if n != "проверить Instagram"]
            for f in ("name", "salut", "city", "detail", "note"):
                if r.get(f) and not c["raw"].get(f):
                    c["raw"][f] = r[f]
            for k in keys:
                by_key.setdefault(k, dup)
            skipped.append((r["line"], c["raw"].get("name") or c["ig"] or c["phone_show"]))
            continue
        notes = [n for n in (pnote, inote) if n]       # предупреждения скрипта; заметка владельца — отдельно
        c = {"raw": dict(r), "phone": phone, "phone_show": phone_show, "ig": ig, "ig_show": ig_show,
             "notes": notes}
        contacts.append(c)
        for k in keys:
            by_key[k] = len(contacts) - 1
    return contacts, skipped


def finish(contacts, start, per_day):
    out, k = [], 0
    for i, c in enumerate(contacts):
        r = c["raw"]
        name = (r.get("name") or "").strip()
        salut = (r.get("salut") or "").strip() or guess_salutation(name)
        detail = clean_detail(r.get("detail", ""))
        notes = list(c["notes"])
        if name and not salut:
            notes.append("без обращения по имени — «Здравствуйте!»")
        if len(detail) > 120:
            notes.append("деталь длинная — сократить")
        v = i  # номер варианта текста: у соседних контактов тексты разные
        ig_text = fill((IG_WITH_DETAIL if detail else IG_NO_DETAIL)[v % 3], salut, detail) if c["ig"] else ""
        wa_text = fill((WA_WITH_DETAIL if detail else WA_FIRST)[v % 3], salut, detail) if c["phone"] else ""
        rem_text = fill(REMINDER[v % len(REMINDER)], salut, detail)
        kp_wa = fill(KP_WHATSAPP[0], salut, detail)
        kp_ig = fill(KP_INSTAGRAM[0], salut, detail)
        has_channel = bool(c["phone"] or c["ig"])
        if not has_channel:
            notes.append("нет ни телефона, ни Instagram — писать некуда")
        plan = remind = ""
        if has_channel:
            day = start + dt.timedelta(days=k // per_day)
            plan, remind = day.isoformat(), (day + dt.timedelta(days=REMIND_AFTER_DAYS)).isoformat()
            k += 1
        cid = ("ig:" + c["ig"]) if c["ig"] else ("wa:" + c["phone"]) if c["phone"] else f"row:{i + 1}"
        alt = [("wa:" + c["phone"])] if c["ig"] and c["phone"] else []
        out.append({
            "n": i + 1, "id": cid, "alt": alt, "name": name, "salut": salut, "detail": detail,
            "city": (r.get("city") or "").strip(),
            "ig": c["ig"], "ig_show": c["ig_show"], "phone": c["phone"], "phone_show": c["phone_show"],
            "ig_text": ig_text, "wa_text": wa_text, "rem_text": rem_text, "kp_wa": kp_wa, "kp_ig": kp_ig,
            "wa_link": wa_link(c["phone"], wa_text) if c["phone"] else "",
            "wa_rem": wa_link(c["phone"], rem_text) if c["phone"] else "",
            "wa_kp": wa_link(c["phone"], kp_wa) if c["phone"] else "",
            "ig_link": f"https://ig.me/m/{c['ig']}" if c["ig"] else "",
            "ig_profile": f"https://www.instagram.com/{c['ig']}/" if c["ig"] else "",
            "plan": plan, "remind": remind, "warn": "; ".join(notes), "note": (r.get("note") or "").strip(),
        })
    return out


def csv_row(c):
    return [c["n"], c["name"], c["ig"] or c["ig_show"], c["phone"] or c["phone_show"], c["city"],
            c["ig_text"], c["wa_text"], c["wa_link"], c["ig_link"], "новый", c["plan"], c["remind"],
            "; ".join(x for x in (c["warn"], c["note"]) if x)]


def write_csv(path, items, sep):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=sep, quoting=csv.QUOTE_MINIMAL)
        w.writerow(CSV_COLUMNS)
        for c in items:
            w.writerow(csv_row(c))


# ════════════════════════════════════════════════════════════════════════════
#  Пульт (HTML)
# ════════════════════════════════════════════════════════════════════════════

CSS = r"""
:root{
  --paper:#FFFFFF;--paper-2:#F4F5F7;--ink:#0A0A0A;--ink-2:#6B6E73;--line:#E6E8EB;--line-2:#C9CCD1;
  --noir:#111111;--on-noir:#F5F6F8;--on-noir-2:#A6A9AF;--r:6px;--pad:16px;
  --sans:'Montserrat','Helvetica Neue',Arial,system-ui,sans-serif;
  color-scheme:light;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 15px/1.55 var(--sans);
  -webkit-font-smoothing:antialiased;overflow-x:hidden;padding-bottom:96px}
h1,h2,h3,p,ol{margin:0}
a{color:inherit}
button,select{font:inherit;color:inherit}
[hidden]{display:none!important}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.wrap{width:100%;max-width:640px;margin:0 auto;padding:0 var(--pad)}
.caps{font:500 11px/1.5 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink-2)}
.top{padding:24px 0 8px}
.top h1{font:300 30px/1.1 var(--sans);letter-spacing:-.02em;margin:8px 0 6px}
.sub{color:var(--ink-2);font-size:13px;overflow-wrap:anywhere}
.meter{margin-top:16px;padding:14px 16px;border:1px solid var(--line);border-radius:var(--r);display:flex;flex-wrap:wrap;gap:4px 16px;align-items:baseline}
.meter b{font-weight:600;font-size:20px}
.meter>span{font-size:13px;color:var(--ink-2)}
.warn{margin-top:8px;padding:12px 16px;border-radius:var(--r);background:var(--noir);color:var(--on-noir);font-size:14px}
.how{margin:16px 0 0;padding-left:20px;font-size:14px;color:var(--ink)}
.how li{margin:2px 0}
.how-note{margin-top:8px;font-size:13px;color:var(--ink-2)}
.filters{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:20px 0 4px}
.chip{min-height:44px;padding:0 14px;border:1px solid var(--line-2);border-radius:var(--r);background:var(--paper);
  font:500 13px/1 var(--sans);cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;text-align:left}
.chip[aria-pressed="true"]{background:var(--noir);border-color:var(--noir);color:var(--on-noir)}
.chip [data-count]{opacity:.65;font-weight:400}
.empty{padding:32px 0;color:var(--ink-2);text-align:center}
.card{border-top:1px solid var(--line);padding:20px 0}
.card:last-of-type{border-bottom:1px solid var(--line)}
.card__top{display:flex;align-items:baseline;gap:10px}
.card__n{font:500 11px/1 var(--sans);color:var(--ink-2);min-width:20px}
.card__name{font:500 17px/1.3 var(--sans);flex:1;min-width:0;overflow-wrap:anywhere}
.tag{font:500 11px/1 var(--sans);letter-spacing:.06em;text-transform:uppercase;padding:6px 8px;border:1px solid var(--line-2);border-radius:var(--r);white-space:nowrap;color:var(--ink-2)}
.card[data-status="sent"] .tag,.card[data-status="kp"] .tag{color:var(--ink);border-color:var(--ink)}
.card[data-status="replied"] .tag,.card[data-status="meet"] .tag,.card[data-status="order"] .tag{background:var(--noir);border-color:var(--noir);color:var(--on-noir)}
.card__meta{margin-top:6px;font-size:13px;color:var(--ink-2);overflow-wrap:anywhere}
.card__meta a{color:var(--ink);text-underline-offset:3px;white-space:nowrap}
.card__detail{margin-top:8px;font-size:14px}
.card__note{margin-top:8px;font-size:13px;padding:8px 12px;border-left:2px solid var(--ink);background:var(--paper-2)}
.card__info{margin-top:12px;font-size:14px}
.step{margin-top:14px}
.hint{font-size:13px;color:var(--ink-2);margin-bottom:8px}
.row{display:flex;flex-wrap:wrap;gap:8px}
.row>.btn{flex:1 1 140px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 16px;
  border:1px solid var(--noir);border-radius:var(--r);background:transparent;color:var(--ink);
  font:500 14px/1.2 var(--sans);text-decoration:none;text-align:center;cursor:pointer;
  -webkit-tap-highlight-color:transparent;transition:background-color .2s,color .2s}
.btn--dark,.btn.is-hot{background:var(--noir);color:var(--on-noir)}
.btn--wide{width:100%;margin-top:8px}
.btn--small{min-height:44px;padding:10px 14px;font-size:13px}
.link{display:inline-flex;align-items:center;min-height:44px;font-size:14px;text-underline-offset:3px}
.status{display:flex;align-items:center;gap:12px;margin-top:16px;font-size:13px;color:var(--ink-2)}
.status select{flex:1;min-width:0;min-height:44px;padding:0 12px;border:1px solid var(--line-2);border-radius:var(--r);
  background:var(--paper);font-size:16px;color:var(--ink)}
.texts{margin-top:12px}
.texts summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font:500 13px/1.2 var(--sans);list-style:none}
.texts summary::-webkit-details-marker{display:none}
.texts summary::after{content:"+";margin-left:8px;font-weight:400}
.texts[open] summary::after{content:"−"}
.texts h3{font:500 11px/1.5 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink-2);margin:12px 0 6px}
.text{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--paper-2);padding:12px;border-radius:var(--r);font-size:14px;margin-bottom:8px}
.foot{padding:28px 0 0;font-size:13px;color:var(--ink-2)}
.foot p{margin-top:8px}
.toast{position:fixed;left:var(--pad);right:var(--pad);bottom:calc(16px + env(safe-area-inset-bottom));max-width:608px;margin:0 auto;
  display:flex;align-items:center;gap:12px;padding:12px 12px 12px 16px;border-radius:var(--r);background:var(--noir);color:var(--on-noir);
  font-size:14px;z-index:10}
.toast p{flex:1;min-width:0}
.toast button{min-height:44px;padding:0 12px;border:1px solid var(--on-noir-2);border-radius:var(--r);background:transparent;color:var(--on-noir);cursor:pointer;font:500 13px/1 var(--sans)}
@media (min-width:700px){.top h1{font-size:36px}}
@media (max-width:359px){.chip{padding:0 10px;font-size:12px}}
@media (prefers-reduced-motion:reduce){.btn{transition:none}}
"""

JS = r"""
(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('outreach-data').textContent);
  var KEY = 'ricca-outreach:' + D.key;
  var LIMIT = D.limit, AFTER = D.after;
  var NAMES = {'new': 'Новый', sent: 'Отправлено', replied: 'Ответил', kp: 'КП отправлено', meet: 'Встреча', order: 'Заказ', refused: 'Отказ'};
  var NEXT = {'new': ['sent', 'Отметить: отправлено'], sent: ['replied', 'Ответил(а)'], replied: ['kp', 'Отметить: КП отправлено'], kp: ['meet', 'Встреча назначена'], meet: ['order', 'Отметить: заказ']};
  var CH = {wa: 'WhatsApp', ig: 'Instagram'};
  var EMPTY = {all: 'Список пуст.', 'new': 'Всем уже написали.', sent: 'Пока никому не отправлено.', due: 'Напоминать пока некому.'};
  var state = {}, canStore = true, filter = 'all', timer = 0;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function plus(s, n) { var p = s.split('-'); return iso(new Date(+p[0], +p[1] - 1, +p[2] + n)); }
  function dm(s) { var p = s.split('-'); return p[2] + '.' + p[1]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) { var saved = JSON.parse(raw); if (saved && saved.items) state = saved.items; }
  } catch (e) { canStore = false; }
  try { var f = window.localStorage.getItem(KEY + ':filter'); if (f && EMPTY[f]) filter = f; } catch (e) {}
  Object.keys(D.items).forEach(function (id) {          // у контакта сменился ключ (добавили Instagram) — переносим отметки
    if (state[id]) return;
    (D.items[id].alt || []).forEach(function (a) { if (!state[id] && state[a]) state[id] = state[a]; });
  });

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify({v: 1, items: state})); canStore = true; }
    catch (e) { canStore = false; }
    $('[data-js=nostore]').hidden = canStore;
  }
  function get(id) { return state[id] || {s: 'new'}; }
  function isDue(x) { return x.s === 'sent' && !!x.d && !x.r && plus(x.d, AFTER) <= today(); }
  function sentToday() {
    var t = today(), n = 0;
    Object.keys(D.items).forEach(function (id) { var x = get(id); if (x.s !== 'new' && x.d === t) n++; });
    return n;
  }
  function matches(x) {
    if (filter === 'new') return x.s === 'new';
    if (filter === 'sent') return x.s !== 'new';
    if (filter === 'due') return isDue(x);
    return true;
  }
  function show(card, step, on) { var el = $('[data-step=' + step + ']', card); if (el) el.hidden = !on; }

  function paint(card) {
    var id = card.getAttribute('data-id'), x = get(id), info = '';
    card.setAttribute('data-status', x.s);
    $('[data-js=status]', card).textContent = NAMES[x.s];
    if (x.s === 'sent') {
      info = 'Отправлено ' + dm(x.d) + (x.ch ? ' в ' + CH[x.ch] : '') + '. ';
      info += x.r ? 'Напомнили ' + dm(x.r) + ' — больше не пишем, ждём ответа.'
        : isDue(x) ? 'Ответа нет — можно напомнить один раз.'
        : 'Если не ответят — напомнить с ' + dm(plus(x.d, AFTER)) + '.';
    } else if (x.s === 'replied') info = 'Ответил(а). Отправьте условия и КП.';
    else if (x.s === 'kp') info = 'КП отправлено' + (x.k ? ' ' + dm(x.k) : '') + '. Договоритесь о звонке или встрече. Процент — только лично.';
    else if (x.s === 'meet') info = 'Звонок или встреча. Если не договорились — статус «Отказ» в блоке «Тексты и статус».';
    else if (x.s === 'order') info = 'Заказ. Процент и порядок выплаты закрепите письменно до начала работы.';
    else if (x.s === 'refused') info = 'Отказ. Больше не пишем.';
    var infoEl = $('[data-js=info]', card); infoEl.textContent = info; infoEl.hidden = !info;
    show(card, 'first', x.s === 'new');
    show(card, 'remind', isDue(x));
    var rb = $$('[data-step=remind] [data-ch]', card);
    rb.forEach(function (b) { b.hidden = rb.length > 1 && !!x.ch && b.getAttribute('data-ch') !== x.ch; });
    show(card, 'kp', x.s === 'replied');
    var nb = $('[data-act=next]', card), nx = NEXT[x.s];
    if (nb) {
      nb.hidden = !nx;
      if (nx) nb.textContent = nx[1];
      nb.classList.toggle('is-hot', x.s === 'new' && !!x.lc);
    }
    var sel = $('[data-js=select]', card); if (sel) sel.value = x.s;
  }

  function render() {
    var counts = {all: 0, 'new': 0, sent: 0, due: 0}, visible = 0;
    $$('.card').forEach(function (card) {
      var x = get(card.getAttribute('data-id'));
      paint(card);
      counts.all++;
      if (x.s === 'new') counts['new']++; else counts.sent++;
      if (isDue(x)) counts.due++;
      var on = matches(x); card.hidden = !on; if (on) visible++;
    });
    $$('[data-filter]').forEach(function (b) {
      var k = b.getAttribute('data-filter');
      b.setAttribute('aria-pressed', String(k === filter));
      $('[data-count]', b).textContent = counts[k];
    });
    var empty = $('[data-js=empty]'); empty.hidden = visible > 0; empty.textContent = EMPTY[filter];
    var n = sentToday();
    $('[data-js=today]').textContent = n;
    $('[data-js=total]').textContent = counts.sent;
    $('[data-js=limit]').hidden = n < LIMIT;
  }

  function toast(msg, undo, long) {
    var t = $('[data-js=toast]'), u = $('[data-js=undo]', t);
    $('[data-js=toast-text]', t).textContent = msg;
    u.hidden = !undo;
    u.onclick = undo ? function () { undo(); t.hidden = true; } : null;
    t.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { t.hidden = true; }, long ? 10000 : 5000);
  }

  function change(id, fn, say) {
    var prev = state[id] ? clone(state[id]) : null, x = clone(get(id));
    fn(x); state[id] = x; save(); render();
    toast(say(x), function () { if (prev) state[id] = prev; else delete state[id]; save(); render(); });
  }
  function setStatus(id, x, s) {
    x.s = s;
    if (s === 'new') { delete x.d; delete x.ch; delete x.r; delete x.k; }
    if (s === 'sent' && !x.d) { x.d = today(); x.ch = x.lc || D.items[id].def; }
    if (s === 'kp' && !x.k) x.k = today();
  }
  function who(id) { return D.items[id].name || 'Контакт ' + D.items[id].n; }
  function said(id) {
    return function (x) {
      var m = who(id) + ': ' + NAMES[x.s].toLowerCase() + '.';
      if (x.s === 'sent' && x.d === today()) {
        var n = sentToday();
        m += ' Сегодня ' + n + ' из ' + LIMIT + '.';
        if (n >= LIMIT) m += ' На сегодня хватит.';
      }
      return m;
    };
  }

  function copy(text, done) {
    function legacy() {
      var ta = document.createElement('textarea'), ok = false;
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
      document.body.appendChild(ta);
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacy()); });
    } else done(legacy());
  }

  function exportCsv() {
    function cell(v) { v = v == null ? '' : String(v); return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var lines = [D.columns.map(cell).join(',')];
    D.order.forEach(function (id) {
      var it = D.items[id], x = get(id), row = it.row.slice(), notes = [];
      row[9] = NAMES[x.s].toLowerCase();
      if (x.s !== 'new' && x.d) { row[10] = x.d; row[11] = plus(x.d, AFTER); }
      else if (x.s !== 'new') { row[10] = ''; row[11] = ''; }
      if (x.ch) notes.push('канал: ' + CH[x.ch]);
      if (x.r) notes.push('напомнили ' + x.r);
      if (x.k) notes.push('КП ' + x.k);
      if (notes.length) row[12] = (row[12] ? row[12] + '; ' : '') + notes.join('; ');
      lines.push(row.map(cell).join(','));
    });
    var blob = new Blob(['﻿' + lines.join('\r\n')], {type: 'text/csv;charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'outreach-' + today() + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 1500);
    toast('Таблица со статусами скачана. Её можно загрузить в Google Таблицы.');
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-copy],[data-filter]') : null;
    if (!el) return;
    if (el.hasAttribute('data-filter')) {
      filter = el.getAttribute('data-filter');
      try { window.localStorage.setItem(KEY + ':filter', filter); } catch (err) {}
      render();
      return;
    }
    var card = el.closest('.card'), id = card ? card.getAttribute('data-id') : null;
    var kind = el.getAttribute('data-copy');
    if (kind && id) {
      var isLink = el.tagName === 'A';
      copy(D.items[id].t[kind], function (ok) {
        if (ok) toast(isLink ? 'Текст скопирован — вставьте его в чат' : 'Текст скопирован');
        else {
          var det = $('details', card); if (det) det.open = true;
          toast('Не получилось скопировать. Текст открыт в карточке, блок «Тексты и статус» — выделите и скопируйте вручную.', null, true);
        }
      });
    }
    var act = el.getAttribute('data-act');
    if (act === 'open' && id) {
      var x = get(id); x.lc = el.getAttribute('data-ch'); state[id] = x; save(); paint(card);
      if (sentToday() >= LIMIT) toast('Сегодня уже ' + sentToday() + ' новых сообщений. Остальным лучше написать завтра.', null, true);
    } else if (act === 'next' && id) {
      var nx = NEXT[get(id).s];
      if (nx) change(id, function (x) { setStatus(id, x, nx[0]); }, said(id));
    } else if (act === 'reminded' && id) {
      change(id, function (x) { x.r = today(); }, function () { return who(id) + ': напоминание отмечено. Больше не пишем.'; });
    } else if (act === 'export') exportCsv();
  });

  document.addEventListener('change', function (e) {
    var sel = e.target;
    if (!sel.matches || !sel.matches('[data-js=select]')) return;
    var id = sel.closest('.card').getAttribute('data-id');
    change(id, function (x) { setStatus(id, x, sel.value); }, said(id));
  });

  $$('[data-js=status-wrap],[data-js=tools]').forEach(function (el) { el.hidden = false; });
  $('[data-js=nostore]').hidden = canStore;
  render();
})();
"""


def esc(s):
    return html.escape(str(s or ""), quote=True)


def card_html(c):
    parts = []
    a = parts.append
    title = c["name"] or (("@" + c["ig"]) if c["ig"] else c["phone_show"]) or f"Контакт {c['n']}"
    a(f'<article class="card" id="c{c["n"]}" data-id="{esc(c["id"])}" data-status="new">')
    a(f'<div class="card__top"><span class="card__n">{c["n"]}</span><h2 class="card__name">{esc(title)}</h2>'
      f'<span class="tag" data-js="status">Новый</span></div>')
    meta = []
    if c["city"]:
        meta.append(esc(c["city"]))
    if c["ig"]:
        meta.append(f'<a href="{esc(c["ig_profile"])}" target="_blank" rel="noopener">@{esc(c["ig"])}</a>')
    elif c["ig_show"]:
        meta.append("Instagram: " + esc(c["ig_show"]))
    if c["phone"]:
        meta.append(f'<a href="tel:+{esc(c["phone"])}">{esc(c["phone_show"])}</a>')
    elif c["phone_show"]:
        meta.append("тел.: " + esc(c["phone_show"]))
    if c["name"] and c["salut"] and c["salut"] != c["name"]:
        meta.append("обращение: " + esc(c["salut"]))
    if meta:
        a(f'<p class="card__meta">{" · ".join(meta)}</p>')
    if c["detail"]:
        a(f'<p class="card__detail">Деталь: {esc(c["detail"])}</p>')
    if c["note"]:
        a(f'<p class="card__meta">Заметка: {esc(c["note"])}</p>')
    if c["warn"]:
        a(f'<p class="card__note">{esc(c["warn"])}</p>')
    a('<p class="card__info" data-js="info" hidden></p>')

    has_wa, has_ig = bool(c["phone"]), bool(c["ig"])
    ig_cls = "btn" if has_wa else "btn btn--dark"
    if has_wa or has_ig:
        a('<div class="step" data-step="first"><div class="row">')
        if has_wa:
            a(f'<a class="btn btn--dark" href="{esc(c["wa_link"])}" target="_blank" rel="noopener" data-act="open" data-ch="wa">WhatsApp</a>')
        if has_ig:
            a(f'<a class="{ig_cls}" href="{esc(c["ig_link"])}" target="_blank" rel="noopener" data-act="open" data-ch="ig" data-copy="ig">Instagram</a>')
        a('</div></div>')

        a('<div class="step" data-step="remind" hidden><div class="row">')
        if has_wa:
            a(f'<a class="btn btn--dark" href="{esc(c["wa_rem"])}" target="_blank" rel="noopener" data-ch="wa">Напомнить в WhatsApp</a>')
        if has_ig:
            a(f'<a class="{ig_cls}" href="{esc(c["ig_link"])}" target="_blank" rel="noopener" data-copy="rem" data-ch="ig">Напомнить в Instagram</a>')
        a('</div><button class="btn btn--wide" type="button" data-act="reminded">Отметить: напомнил</button></div>')

        a('<div class="step" data-step="kp" hidden>')
        if has_wa:
            a('<p class="hint">В WhatsApp после текста прикрепите PDF с КП.</p>')
        a('<div class="row">')
        if has_wa:
            a(f'<a class="btn btn--dark" href="{esc(c["wa_kp"])}" target="_blank" rel="noopener">КП в WhatsApp</a>')
        if has_ig:
            a(f'<a class="{ig_cls}" href="{esc(c["ig_link"])}" target="_blank" rel="noopener" data-copy="kpig">Ответ в Instagram</a>')
        a(f'</div><a class="link" href="{esc(PDF_URL)}" target="_blank" rel="noopener">Открыть PDF с КП</a></div>')

        a('<button class="btn btn--wide" type="button" data-act="next" hidden>Отметить: отправлено</button>')

    a('<details class="texts"><summary>Тексты и статус</summary>')
    blocks = []
    if has_ig:
        blocks.append(("Instagram — первое", c["ig_text"], "ig"))
    if has_wa:
        blocks.append(("WhatsApp — первое", c["wa_text"], "wa"))
    if has_wa or has_ig:
        blocks.append(("Напоминание", c["rem_text"], "rem"))
    if has_wa:
        blocks.append(("Ответ с КП — WhatsApp", c["kp_wa"], "kpwa"))
    if has_ig:
        blocks.append(("Ответ с КП — Instagram", c["kp_ig"], "kpig"))
    for label, text, kind in blocks:
        a(f'<h3>{esc(label)}</h3><p class="text">{esc(text)}</p>'
          f'<button class="btn btn--small" type="button" data-copy="{kind}">Копировать</button>')
    options = "".join(f'<option value="{v}">{t}</option>' for v, t in (
        ("new", "Новый"), ("sent", "Отправлено"), ("replied", "Ответил"), ("kp", "КП отправлено"),
        ("meet", "Встреча"), ("order", "Заказ"), ("refused", "Отказ")))
    a(f'<label class="status" data-js="status-wrap" hidden>Статус <select data-js="select">{options}</select></label>')
    a('</details>')
    a('</article>')
    return "".join(parts)


def write_html(path, items, key, title, list_name, per_day, made):
    data = {
        "key": key, "limit": per_day, "after": REMIND_AFTER_DAYS, "columns": CSV_COLUMNS,
        "order": [c["id"] for c in items],
        "items": {c["id"]: {
            "n": c["n"], "name": c["name"] or (("@" + c["ig"]) if c["ig"] else c["phone_show"]),
            "def": "wa" if c["phone"] else "ig", "alt": c["alt"], "row": csv_row(c),
            "t": {"ig": c["ig_text"], "wa": c["wa_text"], "rem": c["rem_text"], "kpwa": c["kp_wa"], "kpig": c["kp_ig"]},
        } for c in items},
    }
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    cards = "\n".join(card_html(c) for c in items)
    page = f"""<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>{esc(title)}</title>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <p class="caps">RICCA DESIGNS · дизайнерам</p>
  <h1>{esc(title)}</h1>
  <p class="sub">{len(items)} контактов · {esc(list_name)} · {esc(made)}</p>
  <div class="meter"><span>Сегодня отправлено</span><b><span data-js="today">0</span> из {per_day}</b><span>всего: <span data-js="total">0</span> из {len(items)}</span></div>
  <p class="warn" data-js="limit" hidden>Сегодня уже {per_day} новых сообщений. Остальным лучше написать завтра — так WhatsApp и Instagram не примут рассылку за спам.</p>
  <ol class="how">
    <li>Нажмите WhatsApp или Instagram — откроется чат.</li>
    <li>Проверьте текст и нажмите «Отправить».</li>
    <li>Вернитесь сюда и нажмите «Отметить: отправлено».</li>
  </ol>
  <p class="how-note">В WhatsApp текст уже стоит в чате. В Instagram кнопка копирует текст — в чате нажмите «Вставить». Одному человеку пишем в одно место.</p>
  <noscript><p class="card__note">Отметки и фильтры работают только с включённым JavaScript. Ссылки на чаты работают и так.</p></noscript>
  <p class="card__note" data-js="nostore" hidden>Этот браузер не сохраняет отметки. Откройте пульт в Safari или Chrome, иначе после закрытия они пропадут.</p>
  <nav class="filters" aria-label="Фильтр">
    <button class="chip" type="button" data-filter="all" aria-pressed="true">Все <span data-count>{len(items)}</span></button>
    <button class="chip" type="button" data-filter="new" aria-pressed="false">Не отправлено <span data-count>{len(items)}</span></button>
    <button class="chip" type="button" data-filter="sent" aria-pressed="false">Отправлено <span data-count>0</span></button>
    <button class="chip" type="button" data-filter="due" aria-pressed="false">Напомнить <span data-count>0</span></button>
  </nav>
</header>
<main>
<p class="empty" data-js="empty" hidden></p>
{cards}
</main>
<footer class="foot">
  <div data-js="tools" hidden><button class="btn btn--wide" type="button" data-act="export">Скачать таблицу со статусами</button></div>
  <p>Отметки хранятся только в этом браузере на этом телефоне. Чтобы перенести их в Google Таблицы, скачайте таблицу.</p>
  <p>Процент в переписке не называем: «процент от заказа, условия обсуждаем лично».</p>
</footer>
</div>
<div class="toast" data-js="toast" role="status" aria-live="polite" hidden><p data-js="toast-text"></p><button type="button" data-js="undo" hidden>Отменить</button></div>
<script type="application/json" id="outreach-data">{payload}</script>
<script>{JS}</script>
</body>
</html>
"""
    Path(path).write_text(page, encoding="utf-8")


# ════════════════════════════════════════════════════════════════════════════

def main(argv=None):
    ap = argparse.ArgumentParser(description="Рассылка дизайнерам в одно касание: CSV для таблицы и HTML-пульт.")
    ap.add_argument("list", help="файл со списком (CSV, TSV или текст) или «-» для ввода из stdin")
    ap.add_argument("--out", default="outreach-out", help="папка для outreach.csv и outreach.html")
    ap.add_argument("--start", help="первый день рассылки, ГГГГ-ММ-ДД (по умолчанию сегодня)")
    ap.add_argument("--per-day", type=int, default=DEFAULT_PER_DAY, help="новых сообщений в день (по умолчанию 25)")
    ap.add_argument("--key", help="ключ для отметок в пульте (по умолчанию — имя файла списка)")
    ap.add_argument("--title", default="Рассылка дизайнерам", help="заголовок пульта")
    ap.add_argument("--sep", default=",", help="разделитель в outreach.csv (для Excel на русском можно «;»)")
    args = ap.parse_args(argv)

    if not (1 <= args.per_day <= 100):
        ap.error("--per-day: от 1 до 100")
    start = dt.date.fromisoformat(args.start) if args.start else dt.date.today()
    list_name = "stdin" if args.list == "-" else os.path.basename(args.list)
    key = args.key or list_name

    text = read_text(args.list)
    table = detect_table(text)
    rows = parse_table(text, *table) if table else parse_lines(text)
    if not rows:
        print("В списке не нашлось ни одного контакта.", file=sys.stderr)
        return 1
    contacts, skipped = build_contacts(rows)
    items = finish(contacts, start, args.per_day)

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    write_csv(out / "outreach.csv", items, args.sep)
    write_html(out / "outreach.html", items, key, args.title, list_name, args.per_day,
               "сделан " + dt.date.today().strftime("%d.%m.%Y"))

    wa = sum(1 for c in items if c["phone"])
    ig_only = sum(1 for c in items if c["ig"] and not c["phone"])
    none = sum(1 for c in items if not c["phone"] and not c["ig"])
    plans = sorted({c["plan"] for c in items if c["plan"]})
    print(f"Готово: {len(items)} контактов ({'таблица' if table else 'текст'}).")
    print(f"  с телефоном (WhatsApp): {wa}; только Instagram: {ig_only}; без контакта: {none}")
    if plans:
        print(f"  план: по {args.per_day} в день, {plans[0]} … {plans[-1]}; напоминания через {REMIND_AFTER_DAYS} дня")
    for line, who in skipped:
        print(f"  повтор в строке {line} — объединён с «{who}»")
    problems = [c for c in items if c["warn"]]
    if problems:
        print("  проверить:")
        for c in problems:
            print(f"    {c['n']}. {c['name'] or c['ig'] or c['phone_show']} — {c['warn']}")
    print("  обращение и деталь (проверьте, что в сообщение не попало лишнее):")
    for c in items:
        print(f"    {c['n']}. {c['name'] or c['ig'] or c['phone_show']} → «{c['salut'] or '—'}»; "
              f"деталь: {c['detail'] or '— (вариант Б)'}")
    drift = check_texts()
    if drift:
        print("  ВНИМАНИЕ: тексты разошлись с ДИЗАЙНЕРАМ.md: " + ", ".join(drift)
              + ". Обновите шаблоны в начале outreach.py.")
    print(f"  {out / 'outreach.csv'}")
    print(f"  {out / 'outreach.html'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
