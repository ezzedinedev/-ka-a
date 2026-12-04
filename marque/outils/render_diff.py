"""Render an SVG at 1600x1600 in headless Chromium and compare it to the source JPEG.

Usage: python -I render_diff.py <svg> <source.jpg> <outdir> [ground]
Prints the mean difference, the share of pixels off by more than 24 and 48 levels,
and writes render.png and diff.png (differences x4, darker = further off).
"""
import sys, os, subprocess, pathlib
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'pylib'))
import numpy as np
import cv2

svg, src, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
ground = sys.argv[4] if len(sys.argv) > 4 else '#ffffff'
outdir = os.path.abspath(outdir); os.makedirs(outdir, exist_ok=True)
chrome = os.path.join(os.environ['LOCALAPPDATA'], 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe')
html = os.path.join(outdir, 'render.html')
body = open(svg, encoding='utf-8').read().split('?>', 1)[-1]
open(html, 'w', encoding='utf-8').write(
    f'<!doctype html><html><body style="margin:0;background:{ground};width:1600px;height:1600px;overflow:hidden">{body}</body></html>')
png = os.path.join(outdir, 'render.png')
subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                f'--user-data-dir={os.path.join(outdir, "profile")}', '--window-size=1600,1600',
                f'--screenshot={png}', pathlib.Path(html).resolve().as_uri()], check=True, capture_output=True, timeout=120)
a = cv2.imread(png).astype(np.float32)[:1600, :1600]
if ground.lower() != '#ffffff':
    print('rendered on', ground, '->', png)
    sys.exit(0)
b = cv2.imread(src).astype(np.float32)
diff = np.abs(a - b).max(axis=2)
print(f'mean {diff.mean():.2f}  >24: {(diff > 24).mean() * 100:.3f}%  >48: {(diff > 48).mean() * 100:.3f}%')
cv2.imwrite(os.path.join(outdir, 'diff.png'), np.clip(255 - diff * 4, 0, 255).astype(np.uint8))
# where are the big misses
ys, xs = np.where(diff > 48)
if len(xs):
    H = np.histogram2d(ys, xs, bins=[8, 8], range=[[0, 1600], [0, 1600]])[0]
    print('cells (row,col of 200px) with >48 misses:', [(int(i), int(j), int(H[i, j])) for i in range(8) for j in range(8) if H[i, j] > 50])
e = cv2.Canny(cv2.cvtColor(b.astype(np.uint8), cv2.COLOR_BGR2GRAY), 40, 120)
far = ~(cv2.dilate(e, np.ones((5, 5))) > 0)
print(f'away from edges (2px): >24 {(diff[far] > 24).mean() * 100:.4f}%  >48 {(diff[far] > 48).mean() * 100:.4f}%')
