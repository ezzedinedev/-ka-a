"""Generate the splash SVG (TypeScript string) from the KAIA logo master.

Usage: python -I make_splash_svg.py <kaia-logo.svg> <out.ts>
Nothing is redrawn: every official shape is kept as is. Added only:
- a mask whose stroke follows the house's centre line, so the house is revealed as one gesture;
- a thin pencil line on that same centre line, and the pen point where the gesture starts;
- data-sp hooks and per-element --i indexes for the CSS timeline; a clip at the ground line
  so the letters rise from it.
Ids get the "sp-" prefix so the splash never collides with another logo on the page.
"""
import sys, re, math

src, out = sys.argv[1], sys.argv[2]
svg = open(src, encoding='utf-8').read()

VIEW = (173, 200, 1293, 1102)                 # same frame as kaia-logo-recadre.svg
# centre line of the house stroke (source px): base end -> base corner -> wall -> apex -> roof end
HOUSE_LINE = 'M380 1261.5H213.5V656.5L638 232L1080 674'
CONVERGE = (640, 620)                          # where the pediment rays meet

# prefix ids and their references
svg = re.sub(r'id="([^"]+)"', r'id="sp-\1"', svg)
svg = re.sub(r'url\(#([^)]+)\)', r'url(#sp-\1)', svg)

defs_extra = (
    '<mask id="sp-m-maison" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1600">'
    f'<path data-sp="masque" d="{HOUSE_LINE}" pathLength="1" fill="none" stroke="#fff" '
    'stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/></mask>'
    '<clipPath id="sp-c-sol" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="1600" height="1271"/></clipPath>'
)
svg = svg.replace('</defs>', defs_extra + '</defs>')

# construction lines: <line> -> <path pathLength=1>, drawn from the convergence point outward
order = []
def line_to_path(m):
    attrs = dict(re.findall(r'(\S+?)="([^"]*)"', m.group(0)))
    x1, y1, x2, y2 = (float(attrs[k]) for k in ('x1', 'y1', 'x2', 'y2'))
    if math.dist((x1, y1), CONVERGE) > math.dist((x2, y2), CONVERGE):
        x1, y1, x2, y2 = x2, y2, x1, y1
    near = math.dist((x1, y1), CONVERGE)
    order.append(near)
    return (f'<path id="{attrs["id"]}" data-sp="trait" d="M{x1:g} {y1:g}L{x2:g} {y2:g}" pathLength="1" '
            f'stroke="{attrs["stroke"]}" stroke-width="{attrs["stroke-width"]}" fill="none" style="--i:{{I}}"/>')
paths = []
def collect(m):
    p = line_to_path(m)
    paths.append(p)
    return f'@@{len(paths) - 1}@@'
svg = re.sub(r'<line [^>]+/>', collect, svg)
rank = {i: r for r, i in enumerate(sorted(range(len(order)), key=lambda k: order[k]))}
for i, p in enumerate(paths):
    svg = svg.replace(f'@@{i}@@', p.replace('{I}', str(rank[i])))

# stem, leaves, bird, letters, house
svg = svg.replace('<rect id="sp-tige-du-i"', '<rect data-sp="tige" id="sp-tige-du-i"')
svg = svg.replace('<path id="sp-feuille-1"', '<path data-sp="feuille" style="--i:0" id="sp-feuille-1"')
svg = svg.replace('<path id="sp-feuille-2"', '<path data-sp="feuille" style="--i:1" id="sp-feuille-2"')
svg = svg.replace('<path id="sp-maison"', '<path data-sp="maison" mask="url(#sp-m-maison)" id="sp-maison"')
for i, name in enumerate(['lettre-k', 'lettre-a-1', 'lettre-i', 'lettre-a-2']):
    svg = svg.replace(f'<path id="sp-{name}"', f'<path data-sp="lettre" style="--i:{i}" id="sp-{name}"')
# group the bird pieces and the letters
svg = re.sub(r'(<path id="sp-oiseau"[^>]*/>\s*<path id="sp-oiseau-2"[^>]*/>\s*<path id="sp-oiseau-3"[^>]*/>)',
             r'<g data-sp="oiseau">\1</g>', svg)
svg = re.sub(r'(<path data-sp="lettre" style="--i:0".*?<path data-sp="lettre" style="--i:3"[^>]*/>)',
             r'<g clip-path="url(#sp-c-sol)">\1</g>', svg, flags=re.S)
# pencil line and pen point, drawn above the pediment lines, under the blue shapes
pencil = (f'<path data-sp="crayon" d="{HOUSE_LINE}" pathLength="1" fill="none" stroke="#0F33A5" '
          'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
          # the pen point is a zero-length dash with a round cap: moving the dash offset moves the dot along the line
          f'<path data-sp="pointe" d="{HOUSE_LINE}" pathLength="1" fill="none" stroke="#0F33A5" '
          'stroke-width="15" stroke-linecap="round" stroke-dasharray="0 2"/>')
svg = svg.replace('<g id="sp-formes-bleues"', pencil + '<g id="sp-formes-bleues"')

# frame, a11y, no fixed size
svg = svg.split('?>', 1)[-1].strip()
svg = re.sub(r'<svg [^>]+>', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, VIEW))}" '
             'focusable="false" aria-hidden="true">', svg, count=1)
svg = re.sub(r'<title>[^<]*</title>', '', svg)
svg = re.sub(r'>\s+<', '><', svg)

for k in ('data-sp="masque"', 'data-sp="maison"', 'data-sp="oiseau"', 'clip-path="url(#sp-c-sol)"', 'data-sp="tige"'):
    assert k in svg, k
assert svg.count('data-sp="lettre"') == 4 and svg.count('data-sp="feuille"') == 2

vx, vy, vw, vh = VIEW
def pct(x, y):
    return round((x - vx) / vw * 100, 3), round((y - vy) / vh * 100, 3)
# inside of the house (the window), in % of the frame; zoom origin = its centre
window = [pct(638, 256), pct(1046, 664), pct(1046, 1245), pct(230, 1245), pct(230, 664)]
origin = pct(638, 760)

ts = ('// Généré par marque/outils/make_splash_svg.py à partir de marque/kaia-logo.svg. Ne pas modifier à la main.\n'
      f'export const SPLASH_LOGO_SVG = {svg!r};\n\n'
      '/** Intérieur de la maison (la fenêtre), en % du cadre du logo. */\n'
      f'export const HOUSE_WINDOW = {[list(p) for p in window]} as const;\n\n'
      '/** Centre du zoom, en % du cadre du logo. */\n'
      f'export const HOUSE_ORIGIN = {list(origin)} as const;\n\n'
      f'/** Proportions du cadre du logo (largeur / hauteur). */\nexport const LOGO_RATIO = {vw} / {vh};\n')
open(out, 'w', encoding='utf-8').write(ts)
print('bytes', len(svg), '| traits', len(paths))
