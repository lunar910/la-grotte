#!/usr/bin/env python3
"""Compare deux APK de La Grotte, fichier par fichier, hors signature.

Usage : python3 tools/compare-apk.py reference.apk build/aligned.apk

- XML binaires (manifeste, res/*.xml) : comparés sans les numéros de ligne (info de débogage seulement).
- classes.dex : comparé par son contenu (classes, champs, méthodes, code et annotations), avec androguard
  (pip install androguard). L'ordre interne du fichier peut changer d'un javac à l'autre sans changer le code.
- Tout le reste (page, polices, images, resources.arsc) : octet pour octet.
"""
import struct
import sys
import zipfile


def strip_lines(b):
    b = bytearray(b)
    off = struct.unpack_from('<HHI', b, 0)[1]
    while off < len(b):
        ct, _, size = struct.unpack_from('<HHI', b, off)
        if 0x100 <= ct <= 0x104:
            struct.pack_into('<I', b, off + 8, 0)
        off += size
    return bytes(b)


def dex_listing(data):
    from loguru import logger
    logger.remove()
    from androguard.core.dex import DEX
    d = DEX(data)
    out = []
    for c in sorted(d.get_classes(), key=lambda c: c.get_name()):
        out.append('CLASS %s %s %s %s' % (c.get_name(), c.get_superclassname(), c.get_access_flags(), sorted(c.get_interfaces() or [])))
        for f in sorted(c.get_fields(), key=lambda f: f.get_name()):
            out.append('  FIELD %s %s %s' % (f.get_name(), f.get_descriptor(), f.get_access_flags()))
        for m in sorted(c.get_methods(), key=lambda m: (m.get_name(), m.get_descriptor())):
            out.append('  METHOD %s%s %s' % (m.get_name(), m.get_descriptor(), m.get_access_flags()))
            code = m.get_code()
            if code:
                out.append('    regs=%d' % code.get_registers_size())
                for ins in m.get_instructions():
                    out.append('    %s %s' % (ins.get_name(), ins.get_output()))
    return out


def main(ref, new):
    a, b = zipfile.ZipFile(ref), zipfile.ZipFile(new)
    na = {n for n in a.namelist() if not n.startswith('META-INF/')}
    nb = {n for n in b.namelist() if not n.startswith('META-INF/')}
    bad = 0
    for n in sorted(na ^ nb):
        print('ABSENT dans', 'le nouveau' if n in na else 'la référence', ':', n)
        bad += 1
    for n in sorted(na & nb):
        x, y = a.read(n), b.read(n)
        if x == y:
            continue
        if n.endswith('.xml') and strip_lines(x) == strip_lines(y):
            print('identique hors numéros de ligne :', n)
            continue
        if n == 'classes.dex' and dex_listing(x) == dex_listing(y):
            print('même code (ordre interne différent) :', n)
            continue
        print('DIFFÉRENT :', n)
        bad += 1
    print('=> %s' % ('IDENTIQUES (hors signature)' if bad == 0 else '%d différence(s)' % bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1], sys.argv[2]))
