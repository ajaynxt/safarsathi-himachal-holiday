# Draws the land for the 3D trip map: all of India, and a sharper Himalayan part. No borders are drawn.
# Base: Natural Earth shaded relief (public domain), from the Python package basemap-data.
# Fine ridges in the Himalayan part are drawn by this script, so the map is an illustration and not for navigation.
# Run: pip install basemap-data numpy scipy pillow && python3 scripts/draw-relief.py
import numpy as np, os, sys
from PIL import Image; Image.MAX_IMAGE_PIXELS = None
from scipy.ndimage import gaussian_filter as blur, zoom
SRC = sys.argv[1] if len(sys.argv) > 1 else None
if not SRC:
    from mpl_toolkits import basemap_data; SRC = os.path.join(os.path.dirname(basemap_data.__file__), 'shadedrelief.jpg')
OUT = 'public/images/map/'; full = Image.open(SRC); K = full.size[0] / 360
def crop(w, e, s, n, px): return np.asarray(full.crop((round((w + 180) * K), round((90 - n) * K), round((e + 180) * K), round((90 - s) * K))).resize((round((e - w) * px), round((n - s) * px)), Image.LANCZOS)).astype(float) / 255
step = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def parts(im, soft):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; sea = step(blur(b - r, .8), .055, .11) * step(blur(b - g, .8), .0, .045)
    m = blur(im, (soft, soft, 0)); mr, mg, mb = m[..., 0], m[..., 1], m[..., 2]
    snow = step(np.minimum(mb, mr), .70, .86) * (1 - blur(sea, soft)); warm = step(mr - mb, .045, .17) * step(mr, .6, .82)
    return sea, np.clip(np.maximum(snow, warm * .42), 0, 1)
hexs = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
RAMP = [(0, '#2c6b4d'), (.12, '#3f7d52'), (.28, '#6f8c56'), (.45, '#a88f60'), (.62, '#a6978a'), (.78, '#dfe6e6'), (1, '#ffffff')]
def tint(h): at = [a for a, _ in RAMP]; c = np.array([hexs(x) for _, x in RAMP]); return np.stack([np.interp(h, at, c[:, i]) for i in range(3)], -1)
def shade(h, px, k): gy, gx = np.gradient(h); n = np.sqrt((gx * k) ** 2 + (gy * k) ** 2 + 1); return np.clip((-gx * k * -.55 - gy * k * -.55 + .72) / n, 0, 1.4)
def out(rgb, name, q=80): Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(OUT + name, quality=q, method=6)
SEA_FAR, SEA_NEAR = hexs('#06302b'), hexs('#1c6a62')
# How high the ground is: it climbs north of the line where the plains meet the hills, with a few well known valleys cut in.
FRONT = [(69.5, 34.6), (71.8, 34.0), (73.6, 33.1), (74.9, 32.55), (75.8, 32.15), (76.4, 31.55), (76.95, 30.85), (77.7, 30.35), (78.3, 29.9), (79.5, 29.2), (80.6, 28.8), (82.5, 27.9), (85, 27.1), (88.5, 26.75), (92, 26.9), (95.2, 27.7), (96.5, 28)]
VALLEYS = [(74.75, 34.05, .55, .28, .30, -40), (76.35, 32.02, .55, .16, .16, -30), (77.12, 31.95, .13, .42, .16, 0), (77.6, 34.12, .8, .14, .20, -35), (78.0, 32.25, .75, .12, .17, -38), (78.15, 30.35, .35, .12, .10, -35)]
def climb(w, e, s, n, px, cuts=1):
    wid, hgt = round((e - w) * px), round((n - s) * px); lo, la = np.meshgrid(np.linspace(w, e, wid), np.linspace(n, s, hgt)); d = np.full(lo.shape, 1e9); side = np.zeros_like(lo)
    for (x0, y0), (x1, y1) in zip(FRONT, FRONT[1:]):
        k = np.cos(np.radians((y0 + y1) / 2)); ax, ay, bx, by = x0 * k, y0, x1 * k, y1; px_, py_ = lo * k, la; vx, vy = bx - ax, by - ay
        t = np.clip(((px_ - ax) * vx + (py_ - ay) * vy) / (vx * vx + vy * vy), 0, 1); q = np.hypot(px_ - ax - t * vx, py_ - ay - t * vy); near = q < d; d = np.where(near, q, d); side = np.where(near, np.sign(vx * (py_ - ay) - vy * (px_ - ax)), side)
    h = np.interp(d * side, [-.05, 0, .3, .7, 1.15, 1.7, 2.6], [0, .02, .26, .42, .66, .84, .86])
    for x, y, a, b, cut, turn in VALLEYS: c, q = np.cos(np.radians(turn)), np.sin(np.radians(turn)); u, v = (lo - x) * c + (la - y) * q, -(lo - x) * q + (la - y) * c; h = h - cut * cuts * np.exp(-(u / a) ** 2 - (v / b) ** 2)
    return np.clip(h, 0, 1)
# all of India
W, E, S, N, PX = 65, 99, 5, 38, 30
im = crop(W, E, S, N, PX); sea, high = parts(im, 5); lum = im.mean(-1); detail = lum - blur(lum, 9); up = climb(W, E, S, N, PX); high = np.clip(np.where(up > .02, up + detail * 1.1 * step(up, .1, .5), high * .8), 0, 1)
land = tint(np.clip(high * .92 + blur(high, 12) * .08, 0, 1)) * (1 + detail * 1.9)[..., None]; shore = blur(1 - sea, 14)[..., None]; water = SEA_FAR + (SEA_NEAR - SEA_FAR) * np.clip(shore * 2.1, 0, 1)
out(land * (1 - sea[..., None]) + water * sea[..., None], 'india.webp', 78)
hi = blur(high, 5) * (1 - sea); Image.fromarray((np.clip(zoom(hi, 180 / hi.shape[1], order=1), 0, 1) * 255).astype(np.uint8)).save(OUT + 'india-height.png', optimize=True)
# the Himalayan part, with ridges
W2, E2, S2, N2, PX2 = 72.5, 81.5, 28.5, 36, 200
im2 = crop(W2, E2, S2, N2, PX2); base = blur(climb(W2, E2, S2, N2, PX2), 14); hgt, wid = base.shape; r = np.random.default_rng(8)
def noise(cell):
    g = r.normal(size=(int(hgt / cell) + 5, int(wid / cell) + 5)); z = zoom(g, cell, order=3)[int(cell):int(cell) + hgt, int(cell):int(cell) + wid]; return z / 1.05
import ctypes, subprocess, tempfile  # rivers cut the valleys: scripts/erode.c
lib = os.path.join(tempfile.mkdtemp(), 'erode.so'); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', lib, 'scripts/erode.c', '-lm'], check=True)
open_ = blur(climb(W2, E2, S2, N2, PX2, 0), 14); land2 = open_ * 70 + noise(62) * 1.5 * step(base, 0, .3) + r.random(base.shape) * .6; uplift = np.where(base > .012, .25 + (base * .6 + open_ * .4) * (1 + .35 * np.clip(noise(185), -1, 1)), 0.); land2 = np.ascontiguousarray(land2, dtype=np.float64); uplift = np.ascontiguousarray(uplift, dtype=np.float64); dp = ctypes.POINTER(ctypes.c_double)
ctypes.CDLL(lib).erode(land2.ctypes.data_as(dp), uplift.ctypes.data_as(dp), wid, hgt, 190, ctypes.c_double(1.0), ctypes.c_double(.12), ctypes.c_double(.012))
rough = step(base, .01, .2); wide = blur(land2, 64); cut = (land2 - wide) / (np.std((land2 - wide)[base > .3]) * 2.4);
h2 = np.clip(base * .74 + np.clip(cut, -1, 1.2) * rough * (.07 + .17 * base), 0, 1)
col = tint(np.clip(h2 * 1.04 + noise(9) * .015 * rough, 0, 1)); s2 = shade(blur(h2, 1.1), PX2, 40); soft = shade(blur(h2, 8), PX2, 52); light = .52 + .42 * s2 + .22 * soft; light = light / np.median(light[base < .05]); 
cool = np.array([.80, .92, 1.08]); lit = col * light[..., None]; lit = lit * (1 + (cool - 1) * np.clip(1 - light, 0, .5)[..., None] * 1.3); out(lit, "himalaya.webp", 72)
Image.fromarray((np.clip(zoom(blur(h2, 4), 400 / wid, order=1), 0, 1) * 255).astype(np.uint8)).save(OUT + 'himalaya-height.png', optimize=True)
