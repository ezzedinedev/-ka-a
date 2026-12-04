"""Write the KAIA logo files from the master SVG: cropped master and colour proposals.

Usage: python -I make_variants.py <master.svg> <marque_dir>
Shapes never change; only fills, stroke colours and the viewBox do.
"""
import sys, os, re

master, dest = sys.argv[1], sys.argv[2]
prop = os.path.join(dest, 'propositions')
os.makedirs(prop, exist_ok=True)
src = open(master, encoding='utf-8').read()

BLUE = '#0F33A5'
GREEN = 'rgb(90, 174, 62)'
CROP = 'viewBox="173 200 1293 1102" width="1293" height="1102"'
FULL = 'viewBox="0 0 1600 1600" width="1600" height="1600"'

def write(name, text, folder=dest):
    p = os.path.join(folder, name)
    open(p, 'w', encoding='utf-8').write(text)
    print(f'{os.path.relpath(p, dest):45s} {os.path.getsize(p):7d} bytes')

def crop(t):
    return t.replace(FULL, CROP)

def recolour(t, blue=None, green=None, leaves=None, title=None):
    if blue:
        t = t.replace(f'fill="{BLUE}"', f'fill="{blue}"')
    if green:
        t = t.replace(f'stop-color="{GREEN}"', f'stop-color="{green}"')
    if leaves:
        t = re.sub(r'(<linearGradient id="feuilles"[^>]*>\s*)<stop offset="0" stop-color="[^"]+"/><stop offset="1" stop-color="[^"]+"/>',
                   lambda m: m.group(1) + f'<stop offset="0" stop-color="{leaves[0]}"/><stop offset="1" stop-color="{leaves[1]}"/>', t)
    if title:
        t = t.replace('<title>KAÏA</title>', f'<title>KAÏA — {title}</title>')
    return t

write('kaia-logo.svg', src)                       # faithful master, original 1600 canvas
write('kaia-logo-recadre.svg', crop(src))          # same, tight frame for the web

MINERAL = '#F3F1EC'
write('kaia-logo-fond-sombre.svg', crop(recolour(src, blue=MINERAL, title='proposition pour fond sombre')), prop)
write('kaia-logo-blanc.svg', crop(recolour(src, blue=MINERAL, green=MINERAL.replace('#', '#'), leaves=(MINERAL, MINERAL),
                                         title='proposition monochrome blanc').replace(f'stop-color="{GREEN}"', f'stop-color="{MINERAL}"')), prop)
write('kaia-logo-bleu.svg', crop(recolour(src, green=BLUE, leaves=(BLUE, BLUE), title='proposition monochrome bleu')), prop)
