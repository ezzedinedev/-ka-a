"""Refine hand-placed seeds of the KAIA logo's green construction lines and measure their fade.

Usage: python -I refine_lines.py <logo.jpg> <out.json>
For each seed: shift it perpendicular to the strongest green, walk each end to where the green
stops, then sample the stroke's opacity (against white) at 11 points along it.
"""
import sys, os, json, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'pylib'))
import numpy as np
import cv2

src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src).astype(np.float32)
H, W = img.shape[:2]

# seeds read off a 1:1 crop (source px); name, p1, p2
SEEDS = [
    ('rayon-centre',        (643, 295), (645, 552)),
    ('rayon-gauche',        (533, 383), (532, 548)),
    ('rayon-droit',         (757, 405), (759, 550)),
    ('diag-gauche-haut',    (448, 468), (568, 585)),
    ('diag-droite-haut',    (832, 478), (722, 588)),
    ('diag-gauche-bas',     (370, 545), (485, 662)),
    ('diag-droite-bas',     (908, 555), (805, 662)),
    ('petit-gauche',        (292, 625), (330, 662)),
    ('petit-droit',         (988, 633), (965, 662)),
    ('horizontale-gauche',  (250, 664), (533, 663)),
    ('horizontale-droite',  (755, 662), (1020, 662)),
    ('ligne-basse-gauche',  (238, 775), (492, 775)),
    ('ligne-basse-droite',  (795, 771), (1042, 771)),
    ('triangle-gauche',     (640, 683), (552, 890)),
    ('triangle-droit',      (640, 683), (730, 890)),
    ('ligne-sol-gauche',    (265, 883), (420, 883)),
    ('ligne-sol-droite',    (840, 883), (990, 883)),
]

def px(x, y):
    xi, yi = int(round(x)), int(round(y))
    if 0 <= xi < W and 0 <= yi < H:
        return img[yi, xi]
    return np.array([255., 255., 255.])

def greenness(c):  # BGR
    return max(0.0, c[1] - (c[0] + c[2]) / 2)

def along(p1, p2, n):
    for k in range(n):
        t = k / (n - 1)
        yield p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t

def score(p1, p2):
    return sum(greenness(px(x, y)) for x, y in along(p1, p2, 40))

res = []
for name, p1, p2 in SEEDS:
    p1, p2 = list(map(float, p1)), list(map(float, p2))
    # local search: move each end independently within +-6 px
    for _ in range(3):
        for end in (0, 1):
            best = None
            for dx in range(-6, 7):
                for dy in range(-6, 7):
                    q1 = [p1[0] + dx, p1[1] + dy] if end == 0 else p1
                    q2 = [p2[0] + dx, p2[1] + dy] if end == 1 else p2
                    s = score(q1, q2)
                    if best is None or s > best[0]:
                        best = (s, q1, q2)
            _, p1, p2 = best
    L = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    ux, uy = (p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L
    def walk(x, y, sx, sy, lim=60):
        for _ in range(lim):
            if greenness(px(x + sx, y + sy)) < 2.0:
                break
            x += sx; y += sy
        return x, y
    def trim(x, y, sx, sy, lim=60):  # move inward while no green under the end
        for _ in range(lim):
            if greenness(px(x, y)) >= 2.0:
                break
            x += sx; y += sy
        return x, y
    p1 = list(trim(*p1, ux, uy)); p1 = list(walk(*p1, -ux, -uy))
    p2 = list(trim(*p2, -ux, -uy)); p2 = list(walk(*p2, ux, uy))
    L = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    nx, ny = -uy, ux
    # profile across the middle for width
    prof = np.array([greenness(px((p1[0] + p2[0]) / 2 + nx * o, (p1[1] + p2[1]) / 2 + ny * o))
                     for o in np.arange(-5, 5.01, 0.25)])
    width = float((prof > prof.max() / 2).sum() * 0.25) if prof.max() > 0 else 0.0
    samples = []
    for k in range(11):
        t = L * k / 10
        cx, cy = p1[0] + ux * t, p1[1] + uy * t
        cols = [px(cx + nx * o, cy + ny * o) for o in np.arange(-2.5, 2.51, 0.5)]
        darkest = min(cols, key=lambda c: c.sum())
        samples.append([round(float(v), 1) for v in darkest[::-1]])  # RGB
    res.append({'name': name, 'p1': [round(p1[0], 1), round(p1[1], 1)],
                'p2': [round(p2[0], 1), round(p2[1], 1)], 'len': round(L, 1),
                'width': round(width, 2), 'peak': round(float(prof.max()), 1),
                'samples_rgb': samples})
    print(f"{name:20s} {res[-1]['p1']} -> {res[-1]['p2']} len {L:6.1f} w {width:.2f} peak {prof.max():5.1f}",
          ' '.join(str(int(s[0])) for s in samples))

json.dump(res, open(out, 'w'), indent=1)
