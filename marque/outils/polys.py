"""Rebuild the geometric blue parts of the KAIA logo (house, K, A, I, A) as clean polygons.

Usage: python -I polys.py <logodir> [epsilon_source_px]
Reads blue_mask.png (x4), writes poly_paths.json {name: path d} in source px, holes as subpaths
(fill-rule evenodd). The bird stays traced (organic curves).
"""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'pylib'))
import numpy as np
import cv2

d = sys.argv[1]
EPS = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6
UP = 4
m = cv2.imread(os.path.join(d, 'blue_mask.png'), 0) < 128
cs, hier = cv2.findContours(m.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
hier = hier[0]

def name(x0, y0, x1, y1):
    if x0 < 260 and y0 < 300: return 'maison'
    if x0 > 990 and y1 < 700: return None          # bird: keep traced
    if x0 < 420: return 'lettre-k'
    if x0 < 700: return 'lettre-a-1'
    if x0 < 1060: return 'lettre-i'
    return 'lettre-a-2'

def fmt(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return s

HOUSE = False
def poly(c):
    eps = 0.3 if HOUSE else EPS
    a = cv2.approxPolyDP(c, eps * UP, True).reshape(-1, 2) / UP
    return 'M' + ' '.join(f'{fmt(x)},{fmt(y)}' for x, y in a) + 'Z', len(a)

out, counts = {}, {}
for i, c in enumerate(cs):
    if hier[i][3] != -1:
        continue  # holes handled with their parent
    x, y, w, h = cv2.boundingRect(c)
    n = name(x / UP, y / UP, (x + w) / UP, (y + h) / UP)
    if not n:
        continue
    HOUSE = (n == 'maison')
    dstr, k = poly(c)
    j = hier[i][2]
    while j != -1:
        hd, hk = poly(cs[j]); dstr += hd; k += hk
        j = hier[j][0]
    out[n] = dstr
    counts[n] = k
json.dump(out, open(os.path.join(d, 'poly_paths.json'), 'w'), indent=1)
print('vertices:', counts)
