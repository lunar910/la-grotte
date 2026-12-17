"""Page d'essai hors ligne avec les polices et crédits du dépôt. Usage : python tools/preview.py"""
from base64 import b64encode
from pathlib import Path
import re
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build


def main():
    def font(m):
        data = (build.SRC / m[1]).read_bytes()
        return 'url(data:font/ttf;base64,' + b64encode(data).decode('ascii') + ')'
    css = re.sub(r'url\((fonts/[^)]+\.ttf)\)', font, build.read('fonts.css'))
    for license in sorted((build.SRC / 'fonts').glob('OFL*.txt')):
        css += '\n/*\n' + license.read_text(encoding='utf-8') + '\n*/\n'
    head = ('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
            'script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data: blob:; '
            'media-src data: blob:; form-action \'none\'; base-uri \'none\'">\n'
            '<script>window.GROTTE_STANDALONE = true; window.GROTTE_PREVIEW = true; '
            'window.GROTTE_EXAMPLE = location.search === "?exemple=1";</script>\n')
    html = build.page("La Grotte · Push / Pull +", head, css, '')
    assert html.count('/*EXEMPLE*/') == 1
    html = html.replace('/*EXEMPLE*/', Path(__file__).with_name('exemple.js').read_text(encoding="utf-8"))
    dest = build.ROOT / 'dist' / 'La-Grotte-Essai.html'
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(html, encoding='utf-8')
    print(dest.name, dest.stat().st_size)


if __name__ == '__main__':
    main()
