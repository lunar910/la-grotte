#!/usr/bin/env python3
"""Fabrique les 3 versions de La Grotte à partir de src/.

  apk/assets/index.html  la page de l'appli Android (polices locales, lecteur de codes-barres)
  dist/index.html        la page Claude « Grotte Muscu » (polices Google, sans lecteur de codes-barres)
  web/                   la version web à mettre en ligne (iPhone, ordinateur) : fichiers séparés, hors ligne

app.js reçoit le programme, le guide, le bilan mensuel, la montre, le carnet, les sauvegardes, les muscles et l’alimentation.
muscles.js reçoit les images 3D (src/m3d.js) entre /*M3D*/ et /*M3D-FIN*/.
Usage : python3 build.py   (sans « | head » : le script s'arrêterait avant la fin)
"""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'


def read(name):
    return (SRC / name).read_text(encoding='utf-8')


def one_nl(text):
    return text.rstrip('\n') + '\n'


def app_js():
    """app.js complet : zoom sur le muscle (avec ses images 3D) et compteur de bouffe collés dedans."""
    mus = read('muscles.js').rstrip('\n')
    slot = re.search(r'/\*M3D\*/.*?/\*M3D-FIN\*/', mus, re.S)
    assert slot and mus.count('/*M3D*/') == 1, 'emplacement /*M3D*/ introuvable dans muscles.js'
    mus = mus[:slot.start()] + read('m3d.js').strip() + mus[slot.end():]
    app = read('app.js')
    for mark, text in (('/*PROGRAMME*/', read('programme.js').rstrip('\n')),
                       ('/*GUIDE*/', read('guide.js').rstrip('\n')),
                       ('/*MOIS*/', read('mois.js').rstrip('\n')),
                       ('/*MONTRE*/', read('montre.js').rstrip('\n')),
                       ('/*CARNET*/', read('carnet.js').rstrip('\n')),
                       ('/*BACKUP*/', read('backup.js').rstrip('\n')),
                       ('/*MUSCLES*/', mus), ('/*FOOD*/', read('food.js').rstrip('\n'))):
        assert app.count(mark) == 1, mark
        app = app.replace(mark, text)
    return one_nl(app)


def page(title, head, fonts, scan):
    out = read('template.html')
    parts = {'@@TITLE@@': title, '@@HEAD@@': head, '@@FONTS@@': fonts, '@@CSS@@': read('style.css'),
             '@@SCAN@@': scan, '@@SCENES@@': one_nl(read('scenes.js')), '@@APP@@': app_js()}
    for k, v in parts.items():
        assert out.count(k) == 1, k
        out = out.replace(k, v)
    return out


GOOGLE_FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
                '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
                '<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&display=swap" rel="stylesheet">\n')

PWA_HEAD = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
            '<meta name="apple-mobile-web-app-title" content="La Grotte">\n'
            '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
            '<link rel="icon" type="image/png" href="icon-192.png">\n'
            '<link rel="stylesheet" href="style.css">\n')

SW_REGISTER = ('<script>\n'
               'if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });\n'
               '</script>\n')


def copy_fonts(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for f in sorted((SRC / 'fonts').iterdir()):
        shutil.copyfile(f, dest / f.name)


def main():
    scan = '<script>\n' + one_nl(read('vendor/grotte-scan.min.js')) + '</script>\n'

    # Android : la page est dans les assets de l'APK
    apk = ROOT / 'apk' / 'assets'
    apk.mkdir(parents=True, exist_ok=True)
    (apk / 'index.html').write_text(page('La Grotte', '', read('fonts.css'), scan), encoding='utf-8')
    copy_fonts(apk / 'fonts')

    # Page Claude
    (ROOT / 'dist').mkdir(exist_ok=True)
    (ROOT / 'dist' / 'index.html').write_text(page('Grotte Muscu', GOOGLE_FONTS, '', ''), encoding='utf-8')

    # Version web : mêmes codes, en fichiers séparés, plus le service worker pour marcher sans réseau
    web = ROOT / 'web'
    if web.exists():
        shutil.rmtree(web)
    web.mkdir()
    html = page('La Grotte', PWA_HEAD, '', '')
    html = re.sub(r'<style>\n.*?\n</style>\n', '', html, count=1, flags=re.S)
    scripts = html[html.index('<script>\n'):html.rindex('</body>')]
    html = html.replace(scripts, '<script>window.GROTTE_STANDALONE = true;</script>\n'
                                 '<script src="scenes.js"></script>\n<script src="app.js"></script>\n' + SW_REGISTER)
    (web / 'index.html').write_text(html, encoding='utf-8')
    (web / 'style.css').write_text(read('fonts.css') + read('style.css'), encoding='utf-8')
    (web / 'scenes.js').write_text(one_nl(read('scenes.js')), encoding='utf-8')
    (web / 'app.js').write_text(app_js(), encoding='utf-8')
    for f in sorted((SRC / 'web').iterdir()):
        shutil.copyfile(f, web / f.name)
    copy_fonts(web / 'fonts')

    for p in (apk / 'index.html', ROOT / 'dist' / 'index.html', web / 'index.html', web / 'app.js'):
        print(f'{p.relative_to(ROOT)}  {p.stat().st_size:,} octets')


if __name__ == '__main__':
    main()
