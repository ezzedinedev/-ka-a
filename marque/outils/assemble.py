"""Assemble the KAIA logo master SVG from the traced layers and the measured lines.

Usage: python -I assemble.py <logodir> <out.svg> [stroke_width]
Layers, in paint order: construction lines, stem, leaves, blue shapes (house, letters, bird).
Green lines and the stem use one green with an opacity gradient measured on the JPEG,
so the same file sits on any ground.
"""
import sys, os, re, json, math

d, out = sys.argv[1], sys.argv[2]
SW = float(sys.argv[3]) if len(sys.argv) > 3 else 3.4
UP = 4
GREEN = (90, 174, 62)       # darkest green of the stem top, the base of every green line
BLUE = '#0F33A5'

def scale_path(dstr, k):
    return re.sub(r'-?\d*\.?\d+(?:e-?\d+)?', lambda m: f'{float(m.group()) * k:.2f}'.rstrip('0').rstrip('.'), dstr)

def bbox(dstr):
    toks = re.findall(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?', dstr)
    i, cx, cy, sx, sy, cmd = 0, 0.0, 0.0, 0.0, 0.0, None
    xs, ys = [], []
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t; i += 1
            if cmd in 'Zz':
                cx, cy = sx, sy
            continue
        n = {'M': 2, 'm': 2, 'L': 2, 'l': 2, 'C': 6, 'c': 6}[cmd]
        v = list(map(float, toks[i:i + n])); i += n
        rel = cmd.islower()
        pts = [(v[j] + (cx if rel else 0), v[j + 1] + (cy if rel else 0)) for j in range(0, n, 2)]
        for x, y in pts:
            xs.append(x); ys.append(y)
        cx, cy = pts[-1]
        if cmd in 'Mm':
            sx, sy = cx, cy
            cmd = 'l' if cmd == 'm' else 'L'
    return min(xs), min(ys), max(xs), max(ys)

def read_paths(name):
    svg = open(os.path.join(d, f'{name}_raw.svg')).read()
    ps = []
    for m in re.finditer(r'<path d="([^"]+)"[^>]*?(?:transform="translate\(([-\d.]+),([-\d.]+)\)")?[^>]*/>', svg):
        p = m.group(1)
        if m.group(2):
            p = f'M{m.group(2)},{m.group(3)}' + p[1:] if False else p
        ps.append(scale_path(p, 1 / UP))
    return ps

def name_blue(b):
    x0, y0, x1, y1 = b
    if x0 < 260 and y0 < 300: return 'maison'
    if x0 > 990 and y1 < 700: return 'oiseau'
    if x0 < 420: return 'lettre-k'
    if x0 < 700: return 'lettre-a-1'
    if x0 < 1060: return 'lettre-i'
    return 'lettre-a-2'

blue = read_paths('blue')
leaves = read_paths('leaves')
lines = json.load(open(os.path.join(d, 'lines.json')))

def alpha(rgb):
    a = [(255 - c) / (255 - g) for c, g in zip(rgb, GREEN)]
    return max(0.0, min(1.0, sum(a) / 3))

g = []
g.append('<?xml version="1.0" encoding="UTF-8"?>')
g.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1600" width="1600" height="1600">')
g.append('  <title>KAÏA</title>')
g.append('  <defs>')
for i, l in enumerate(lines):
    s = l['samples_rgb']
    stops = [alpha(c) for c in s]
    stops[0], stops[-1] = stops[1], stops[-2]        # the sampled tips sit just past the ends
    g.append(f'    <linearGradient id="t{i}" gradientUnits="userSpaceOnUse" x1="{l["p1"][0]}" y1="{l["p1"][1]}" x2="{l["p2"][0]}" y2="{l["p2"][1]}">')
    for k, a in enumerate(stops):
        g.append(f'      <stop offset="{k / 10:.1f}" stop-color="rgb{GREEN}" stop-opacity="{a:.3f}"/>')
    g.append('    </linearGradient>')
# stem: opacity from the measured column
stem = [(895, (125, 169, 108)), (900, (94, 177, 69)), (920, (90, 174, 60)), (945, (94, 177, 71)), (970, (106, 184, 82)),
        (995, (116, 189, 97)), (1020, (132, 196, 118)), (1045, (146, 203, 134)), (1070, (162, 210, 152)),
        (1095, (178, 217, 170)), (1120, (195, 225, 189)), (1145, (208, 232, 206)), (1170, (225, 240, 221)),
        (1195, (234, 246, 232)), (1220, (247, 252, 245)), (1244, (250, 255, 250))]
y0, y1 = 894.6, 1244.6
g.append(f'    <linearGradient id="tige" gradientUnits="userSpaceOnUse" x1="0" y1="{y0}" x2="0" y2="{y1}">')
for y, c in stem:
    g.append(f'      <stop offset="{(y - y0) / (y1 - y0):.3f}" stop-color="rgb{GREEN}" stop-opacity="{alpha(c):.3f}"/>')
g.append('    </linearGradient>')
g.append('    <linearGradient id="feuilles" gradientUnits="userSpaceOnUse" x1="0" y1="812" x2="0" y2="882">')
g.append('      <stop offset="0" stop-color="#84C674"/><stop offset="1" stop-color="#63B44E"/>')
g.append('    </linearGradient>')
g.append('  </defs>')
g.append('  <g id="traits-de-construction" fill="none" stroke-linecap="butt">')
for i, l in enumerate(lines):
    if max(alpha(c) for c in l['samples_rgb']) < 0.005:
        continue
    g.append(f'    <line id="{l["name"]}" x1="{l["p1"][0]}" y1="{l["p1"][1]}" x2="{l["p2"][0]}" y2="{l["p2"][1]}" stroke="url(#t{i})" stroke-width="{SW}"/>')
g.append('  </g>')
g.append(f'  <rect id="tige-du-i" x="1054.6" y="{y0}" width="19" height="{y1 - y0:.1f}" fill="url(#tige)"/>')
g.append('  <g id="feuilles-du-trema" fill="url(#feuilles)">')
for k, p in enumerate(leaves):
    g.append(f'    <path id="feuille-{k + 1}" d="{p}"/>')
g.append('  </g>')
g.append(f'  <g id="formes-bleues" fill="{BLUE}" fill-rule="evenodd">')
polyfile = os.path.join(d, 'poly_paths.json')
polys = json.load(open(polyfile)) if os.path.exists(polyfile) else {}
named = {}
for p in blue:
    n = name_blue(bbox(p))
    named[n] = named.get(n, 0) + 1
    pid = n if named[n] == 1 else f'{n}-{named[n]}'
    if n in polys:
        p = polys[n]  # clean polygon (holes included) in place of the traced curves
    g.append(f'    <path id="{pid}" d="{p}"/>')
g.append('  </g>')
g.append('</svg>')
open(out, 'w', encoding='utf-8').write('\n'.join(g))
print('blue parts:', named, '| leaves:', len(leaves), '| lines:', len(lines), '| bytes:', os.path.getsize(out))
for p in blue:
    print(name_blue(bbox(p)), [round(v) for v in bbox(p)])
