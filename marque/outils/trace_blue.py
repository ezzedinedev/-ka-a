"""Trace the solid shapes of the KAIA logo (blue layer and green leaves) into SVG paths.

Usage: python -I trace_blue.py <logo.jpg> <outdir>
Writes blue_mask.png, leaves_mask.png and blue.svg / leaves.svg (vtracer, binary mode),
upsampled x4 then scaled back by the viewBox so curves stay smooth.
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'pylib'))
import numpy as np
import cv2
import vtracer

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
img = cv2.imread(src).astype(np.float32)  # BGR
b, g, r = img[..., 0], img[..., 1], img[..., 2]
UP = 4

def trace(alpha, name, minspeck, blur=2.2):
    big = cv2.resize(alpha, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), blur)  # smooth JPEG stair-steps before thresholding
    mask = (big > 0.5).astype(np.uint8)
    # drop specks (JPEG dust) smaller than minspeck source px
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    keep = np.zeros_like(mask)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= minspeck * UP * UP:
            keep[lab == i] = 1
    png = os.path.join(out, f'{name}_mask.png')
    cv2.imwrite(png, (1 - keep) * 255)  # black shapes on white
    svg = os.path.join(out, f'{name}_raw.svg')
    cfg = vtracer.Config(clustering='binary', mode='spline', filter_speckle=8,
                         corner_threshold=75, length_threshold=6.0,
                         splice_threshold=45, path_precision=2)
    vtracer.convert_file(png, svg, cfg)
    print(name, 'components kept:', int(keep.max() and (cv2.connectedComponents(keep)[0] - 1)))

# blue: (15,51,165) on white. Blue pixels have b > g; coverage from the red channel drop.
blue_a = np.clip((255 - r) / 240.0, 0, 1) * (b > g + 20)
trace(blue_a, 'blue', minspeck=60)

# leaves: saturated green above the I (rows < 890); coverage from the red channel drop toward ~110
leaf_zone = np.zeros_like(r); leaf_zone[780:892, 980:1150] = 1
green_a = np.clip((255 - r) / 140.0, 0, 1) * (g > b + 8) * leaf_zone
trace(green_a, 'leaves', minspeck=60, blur=3.0)
