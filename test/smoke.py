#!/usr/bin/env python3
"""Test rapide : les pages fabriquées par build.py s'ouvrent sans erreur JavaScript.

Usage : python3 build.py && python3 test/smoke.py   (pip install playwright && playwright install chromium)
Ce n'est PAS la suite de tests complète des versions 1.x / 2.x (perdue, voir README).
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['apk/assets/index.html', 'dist/index.html', 'web/index.html']
fails = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for rel in PAGES:
        page = b.new_page(viewport={'width': 390, 'height': 844})
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        # aucune requête vers Internet pendant le test
        page.route('http*://**', lambda r: r.abort())
        page.goto((ROOT / rel).as_uri())
        page.wait_for_timeout(1500)
        text = page.inner_text('body')
        ok = not errs and len(text.strip()) > 50
        print(('OK  ' if ok else 'ÉCHEC'), rel, '| titre :', page.title(), '|', errs[:2])
        fails += not ok
    b.close()
sys.exit(1 if fails else 0)
