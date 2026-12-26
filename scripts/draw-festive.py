# Draws the homepage decorations: pine garland, ornaments and sleigh for Christmas, light strings for New Year.
# The gold balloon numbers and hanging stars (gold-*.webp, hang-gold.webp) come from Ajay's own AJAYNXT website.
# Run: pip install cairocffi pillow && python3 scripts/draw-festive.py
import math, random, io
import cairocffi as cairo
from PIL import Image
OUT = 'public/images/festival/'; S = 2  # drawn at twice the size for sharp screens
TAU = math.tau

def canvas(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, round(w * S), round(h * S)); c = cairo.Context(s); c.scale(S, S); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); return s, c
def save(s, name, q=82):
    b = io.BytesIO(); s.write_to_png(b); im = Image.open(b).convert('RGBA'); im.save(OUT + name + '.webp', quality=q, alpha_quality=88, method=6)
def rgb(h, a=1): return (int(h[1:3], 16) / 255, int(h[3:5], 16) / 255, int(h[5:7], 16) / 255, a)
def ink(c, h, a=1): c.set_source_rgba(*rgb(h, a))

# Pine: needles in five passes, dark at the back and pale at the front, then a little snow.
PASSES = [('#06180f', 1.15, 1.9, .8), ('#0f3322', 1.08, 1.6, 1), ('#1d5236', 1, 1.35, 1), ('#35744a', .9, 1.1, .8), ('#6fa36a', .78, .85, .34)]
def pine(c, r, twigs, wrap=0, snow=.11, need=19):
    """twigs: lists of (x, y, thickness 0-1). Needles point forward along the twig."""
    for col, reach, width, share in PASSES:
        for t in twigs:
            for i in range(len(t) - 1):
                (x0, y0, k0), (x1, y1, k1) = t[i], t[i + 1]; d = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0)
                for _ in range(max(1, int(d * 1.15 * share))):
                    f = r.random(); k = k0 + (k1 - k0) * f; x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
                    b = a + r.choice((-1, 1)) * math.radians(r.triangular(12, 82, 46)); n = need * reach * k * r.uniform(.6, 1.1)
                    ex, ey = x + math.cos(b) * n, y + math.sin(b) * n + n * .1; mx, my = x + math.cos(b) * n * .55, y + math.sin(b) * n * .5
                    for o in ((-wrap, 0, wrap) if wrap else (0,)):
                        c.move_to(x + o, y); c.curve_to(mx + o, my, mx + o, my, ex + o, ey)
                    c.set_line_width(width * (.7 + .3 * k)); ink(c, col, r.uniform(.8, 1)); c.stroke()
    for t in twigs:
        for i in range(len(t) - 1):
            (x0, y0, k0), (x1, y1, _) = t[i], t[i + 1]
            for _ in range(int(math.hypot(x1 - x0, y1 - y0) * snow * 2)):
                f = r.random(); x, y = x0 + (x1 - x0) * f + r.uniform(-7, 7) * k0, y0 + (y1 - y0) * f - r.uniform(1, 9) * k0
                for o in ((-wrap, 0, wrap) if wrap else (0,)):
                    c.arc(x + o, y, r.uniform(.5, 1.5), 0, TAU); ink(c, '#f4fafc', r.uniform(.45, .9)); c.fill()

def light(c, x, y, warm=True, size=1):
    core, glow = ('#fff6dc', '#ffc45e') if warm else ('#ffe9cf', '#ff8a3c')
    g = cairo.RadialGradient(x, y, 0, x, y, 17 * size); g.add_color_stop_rgba(0, *rgb(glow, .85)); g.add_color_stop_rgba(.25, *rgb(glow, .38)); g.add_color_stop_rgba(1, *rgb(glow, 0)); c.set_source(g); c.arc(x, y, 17 * size, 0, TAU); c.fill()
    g = cairo.RadialGradient(x, y, 0, x, y, 3.4 * size); g.add_color_stop_rgba(0, *rgb('#ffffff')); g.add_color_stop_rgba(.55, *rgb(core)); g.add_color_stop_rgba(1, *rgb(glow, .9)); c.set_source(g); c.arc(x, y, 3.2 * size, 0, TAU); c.fill()

def bauble(c, x, y, r, dark, mid, pale, cap=True, band=None):
    if cap:
        ink(c, '#b98a35'); c.rectangle(x - r * .2, y - r * 1.2, r * .4, r * .28); c.fill(); ink(c, '#f3d58c'); c.rectangle(x - r * .2, y - r * 1.2, r * .13, r * .28); c.fill()
    g = cairo.RadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); [g.add_color_stop_rgba(p, *rgb(h)) for p, h in ((0, pale), (.4, mid), (.86, dark), (1, mid))]; c.set_source(g); c.arc(x, y, r, 0, TAU); c.fill()
    if band:
        c.save(); c.arc(x, y, r, 0, TAU); c.clip(); c.set_line_width(r * .09)
        for k in (-.22, .22): c.move_to(x - r, y + k * r); c.curve_to(x - r * .5, y + (k + .24) * r, x + r * .5, y + (k + .24) * r, x + r, y + k * r); ink(c, band, .9); c.stroke()
        for i in range(-3, 4): c.arc(x + i * r * .3, y + r * (.17 - abs(i) * .022), r * .055, 0, TAU); ink(c, band, .95); c.fill()
        c.restore()
    c.save(); c.translate(x - r * .38, y - r * .45); c.rotate(-.7); c.scale(1, .55); c.arc(0, 0, r * .24, 0, TAU); c.restore(); ink(c, '#ffffff', .78); c.fill()
    c.arc(x + r * .1, y + r * .1, r * .74, .35, 1.35); c.set_line_width(r * .07); ink(c, '#ffffff', .22); c.stroke()
RED, GOLD, ORANGE = ('#5b0d14', '#b3202a', '#f08a7e'), ('#8a5a13', '#dda63a', '#fff0bf'), ('#93390a', '#f07a1a', '#ffd09a')

def berries(c, r, x, y, n=6):
    for _ in range(n):
        a, d = r.uniform(0, TAU), r.uniform(1, 8); bx, by = x + math.cos(a) * d, y + math.sin(a) * d; q = r.uniform(2.6, 3.8)
        g = cairo.RadialGradient(bx - q * .3, by - q * .4, .2, bx, by, q); g.add_color_stop_rgba(0, *rgb('#ff9c86')); g.add_color_stop_rgba(.4, *rgb('#cc1f27')); g.add_color_stop_rgba(1, *rgb('#6d0c12')); c.set_source(g); c.arc(bx, by, q, 0, TAU); c.fill()
def cone(c, x, y, a, z):
    c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z)
    for row in range(6, -1, -1):  # rounded scales, the lower ones behind
        yy = -15 + row * 4.8; w = 11 * math.sin((row + 1.5) / 8.4 * math.pi) ** .7; n = 3 if row % 2 else 2
        for i in range(n):
            xx = (i - (n - 1) / 2) * w * (.72 if n == 3 else .86); q = 4.6 * (.6 + w / 26)
            g = cairo.RadialGradient(xx, yy + 1, .5, xx, yy + 1, q * 1.35); g.add_color_stop_rgba(0, *rgb('#9a6b42')); g.add_color_stop_rgba(.6, *rgb('#6b452a')); g.add_color_stop_rgba(1, *rgb('#2f1c10')); c.set_source(g)
            c.move_to(xx - q, yy - 2); c.curve_to(xx - q, yy + q * 1.1, xx + q, yy + q * 1.1, xx + q, yy - 2); c.curve_to(xx + q * .4, yy - 4, xx - q * .4, yy - 4, xx - q, yy - 2); c.fill()
            if (row + i) % 3 == 0: c.move_to(xx - q * .5, yy + 2.6); c.curve_to(xx - q * .2, yy + 3.6, xx + q * .2, yy + 3.6, xx + q * .5, yy + 2.6); c.set_line_width(.9); ink(c, '#f6fafb', .8); c.stroke()
    c.restore()

# 1. A swag that repeats along the top edge
W, H, SAG = 380, 118, 40
hang = lambda x: 16 + SAG * math.sin(math.pi * ((x % W) / W)) ** .9
def swag():
    r = random.Random(7); s, c = canvas(W, H)
    main = [(x, hang(x) + r.uniform(-1.5, 1.5), .92) for x in range(0, W + 1, 10)]; main[-1] = (W, main[0][1], .92)
    twigs = [main]
    for x in range(8, W, 17):
        y = hang(x); a = math.radians(r.choice((r.uniform(20, 70), r.uniform(110, 160), r.uniform(-40, -10)))); n = r.uniform(12, 24); twigs.append([(x, y, .8), (x + math.cos(a) * n * .5, y + math.sin(a) * n * .5, .7), (x + math.cos(a) * n, y + math.sin(a) * n, .35)])
    pine(c, r, twigs, wrap=W); [berries(c, r, x, hang(x) + 4) for x in (74, 262)]; cone(c, 168, hang(168) + 13, .25, .8); save(s, 'swag')
    for name, xs in (('swag-a', range(20, W, 76)), ('swag-b', range(58, W, 76))):
        s, c = canvas(W, H); [light(c, x, hang(x) + r.uniform(-4, 11), warm=i % 3 != 1) for i, x in enumerate(xs)]; save(s, name)

# 2. A garland that falls down the left edge. The page mirrors it for the right.
def side():
    r = random.Random(21); w, h = 112, 560; line = lambda y: 22 + 9 * math.sin(y / 62) + 5 * math.sin(y / 23 + 1); s, c = canvas(w, h)
    thick = lambda y: max(.12, 1 - (max(0, y) / 530) ** 2.4); twigs = [[(line(y), y, thick(y)) for y in range(-4, 531, 9)]]
    for y in range(0, 500, 15):
        a = math.radians(r.uniform(28, 74) if r.random() < .7 else r.uniform(100, 140)); n = r.uniform(18, 34) * thick(y); twigs.append([(line(y), y, thick(y)), (line(y) + math.cos(a) * n * .5, y + math.sin(a) * n * .5, .8 * thick(y)), (line(y) + math.cos(a) * n, y + math.sin(a) * n, .4 * thick(y))])
    pine(c, r, twigs); [berries(c, r, line(y) + 8, y, 5) for y in (150, 330)]; bauble(c, line(210) + 13, 226, 10.5, *GOLD); bauble(c, line(392) + 9, 404, 8, *RED); cone(c, line(282) + 10, 290, .3, .8); save(s, 'side')
    for name, off in (('side-a', 40), ('side-b', 76)):
        s, c = canvas(w, h); [light(c, line(y) + r.uniform(-3, 15), y, warm=i % 3 != 1, size=.95) for i, y in enumerate(range(off, 500, 72))]; save(s, name)

# 3. The full spray in the top corner
def corner():
    r = random.Random(4); w, h = 330, 250; s, c = canvas(w, h); twigs = []
    for a, n in ((4, 292), (14, 262), (25, 218), (37, 178), (50, 168), (62, 190), (74, 214), (85, 226), (31, 120), (57, 110)):
        a = math.radians(a); pts = []
        for i in range(0, 21): f = i / 20; pts.append((-6 + math.cos(a) * n * f, -6 + math.sin(a) * n * f + 26 * f * f * math.cos(a), 1.12 * (1 - f * .62)))
        twigs.append(pts)
        for f in (.25, .42, .58, .74):
            x, y, k = pts[int(f * 20)]
            for z in (-1, 1): b = a + z * math.radians(r.uniform(28, 46)); q = n * .2 * (1.25 - f); twigs.append([(x, y, k * .85), (x + math.cos(b) * q * .5, y + math.sin(b) * q * .5, k * .75), (x + math.cos(b) * q, y + math.sin(b) * q, k * .4)])
    pine(c, r, twigs, need=21, snow=.05); cone(c, 66, 74, -.75, 1.35); cone(c, 104, 50, -1.15, 1.15); berries(c, r, 128, 72, 9); berries(c, r, 48, 116, 8); bauble(c, 100, 96, 18, *RED, band='#f7dc9a'); bauble(c, 146, 44, 13, *GOLD); bauble(c, 40, 156, 14, *ORANGE); save(s, 'corner')
    for name, pts in (('corner-a', ((60, 30), (176, 62), (84, 134), (232, 50), (28, 96))), ('corner-b', ((116, 24), (26, 60), (138, 102), (56, 190), (196, 36)))):
        s, c = canvas(w, h); [light(c, x, y, warm=i % 3 != 1, size=1.1) for i, (x, y) in enumerate(pts)]; save(s, name)

# 4. Four hanging ornaments in one strip: gold ball, red ball, star, bell
def ornaments():
    s, c = canvas(4 * 64, 72)
    bauble(c, 32, 40, 23, *GOLD, band='#fff6d8'); bauble(c, 96, 40, 23, *RED, band='#f7dc9a')
    x, y = 160, 38
    for i in range(10):
        a, b = -math.pi / 2 + i * math.pi / 5, -math.pi / 2 + (i + 1) * math.pi / 5; ra, rb = (28, 12) if i % 2 == 0 else (12, 28)
        c.move_to(x, y); c.line_to(x + math.cos(a) * ra, y + math.sin(a) * ra); c.line_to(x + math.cos(b) * rb, y + math.sin(b) * rb); c.close_path(); ink(c, '#ffe7a6' if i % 2 else '#c78a26'); c.fill()
    x = 224; g = cairo.LinearGradient(x - 24, 0, x + 24, 0); [g.add_color_stop_rgba(p, *rgb(h)) for p, h in ((0, '#8a5a13'), (.28, '#fff0bf'), (.5, '#e0a93c'), (1, '#7a4c0e'))]
    c.arc(x, 58, 6, 0, TAU); ink(c, '#8a5a13'); c.fill(); c.move_to(x, 13); c.curve_to(x + 17, 14, x + 15, 38, x + 25, 54); c.curve_to(x + 14, 60, x - 14, 60, x - 25, 54); c.curve_to(x - 15, 38, x - 17, 14, x, 13); c.set_source(g); c.fill(); c.move_to(x - 24, 53); c.curve_to(x - 13, 59, x + 13, 59, x + 24, 53); c.set_line_width(3); ink(c, '#fff0bf', .8); c.stroke(); bow = [(x, 14, -17, 6), (x, 14, 17, 6)]
    for bx, by, dx, dy in bow: c.move_to(bx, by); c.curve_to(bx + dx * .6, by - 10, bx + dx * 1.2, by - 6, bx + dx, by + dy); c.curve_to(bx + dx * .6, by + 6, bx, by + 2, bx, by); ink(c, '#b3202a'); c.fill()
    save(s, 'ornaments', 88)

# 5. The sleigh: eight frames of a gallop, dark against the sunset with a gold edge and star dust behind
FW, FH, N = 340, 96, 8
def limb(c, x, y, a1, l1, a2, l2, w):
    kx, ky = x + math.sin(a1) * l1, y + math.cos(a1) * l1; c.set_line_width(w); c.move_to(x, y); c.line_to(kx, ky); c.stroke(); c.set_line_width(w * .62); c.move_to(kx, ky); c.line_to(kx + math.sin(a2) * l2, ky + math.cos(a2) * l2); c.stroke()
def deer(c, x, y, z, ph, col):
    c.save(); c.translate(x, y + math.sin(ph) * 1.2); c.rotate(-.05 + .035 * math.sin(ph + .6)); c.scale(z, z); ink(c, col)
    for q, back in ((0, True), (.55, True), (2.9, False), (3.4, False)):
        t = math.sin(ph + q)
        if back: limb(c, -11, 3, -.35 + t * .75, 9, -.95 + t * .75 - max(0, t) * .25, 10, 3.4)
        else: limb(c, 11, 3, .35 + t * .8, 8.5, -.15 + t * .95, 9.5, 2.8)
    c.move_to(-16, -2); c.curve_to(-15, -8, -6, -7, 2, -7); c.curve_to(8, -7, 11, -10, 15, -17); c.curve_to(17, -20, 21, -21, 24, -18.5); c.line_to(30, -15.5); c.curve_to(31, -13.5, 29, -12.4, 26.5, -12.8); c.curve_to(22, -13, 20.5, -10, 18.5, -4); c.curve_to(17, 3, 14, 6, 8, 5.5); c.curve_to(0, 4, -6, 6, -11, 6.5); c.curve_to(-16, 6, -17, 2, -16, -2); c.fill()
    c.move_to(-15, -4); c.curve_to(-20, -8, -21, -4, -16, -1); c.fill(); c.move_to(17, -18); c.curve_to(12, -21, 11, -20, 14, -17); c.fill()
    c.set_line_width(1.25)
    for dx, bend in ((0, 0), (1.6, .8)):
        c.move_to(19 + dx, -20); c.curve_to(15 + dx, -24, 11 + dx, -28, 13 + dx + bend, -35); c.stroke()
        for px, py, qx, qy in ((15.2, -24, 20, -28.5), (12.6, -28, 8, -30), (12.6, -30.5, 17, -34)): c.move_to(px + dx, py); c.line_to(qx + dx, qy); c.stroke()
    c.restore()
def shape(c, pts, col, line=None):
    c.move_to(*pts[0])
    for q in pts[1:]: c.line_to(*q) if len(q) == 2 else c.curve_to(*q)
    c.close_path(); ink(c, col); c.fill_preserve() if line else c.fill()
    if line: c.set_line_width(.9); ink(c, line); c.stroke()
def sled(c, x, y, z, ph):
    c.save(); c.translate(x, y + math.sin(ph + 2) * .9); c.rotate(-.05); c.scale(z, z)
    for off, col in ((.9, '#7a4c0e'), (0, '#f0c25e')):
        ink(c, col); c.set_line_width(2.2); c.move_to(-34, 16 + off); c.line_to(22, 16 + off); c.curve_to(34, 16 + off, 39, 7, 32, 2); c.stroke()
        for a in (-22, -2, 14): c.set_line_width(1.8); c.move_to(a + off * .5, 16); c.line_to(a + 2 + off * .5, 7); c.stroke()
    # sack of presents
    shape(c, [(-31, -3), (-34, -22, -12, -30, -7, -10), (-5, 0)], '#6b4a2b', '#3d2814'); shape(c, [(-28, -19), (-17, -19), (-17, -29), (-28, -29)], '#1f7a4a'); shape(c, [(-23.4, -19), (-21.6, -19), (-21.6, -29), (-23.4, -29)], '#ffe2a0'); shape(c, [(-16, -18), (-8, -16), (-6, -24), (-14, -26)], '#f07a1a'); shape(c, [(-11.8, -17), (-10.2, -16.6), (-8.4, -24.6), (-10, -25)], '#fff6dc')
    shape(c, [(-31, -3), (-31, -14, -13, -19, -7, -10), (-5, 0)], '#7d5834')
    # Santa
    shape(c, [(-6, 0), (-8, -15, -2, -20, 5, -20), (13, -19, 14, -8, 13, 0)], '#c9202b', '#7d0f18'); c.set_line_width(2.6); ink(c, '#fdfbf6'); c.move_to(4.5, -18); c.curve_to(7, -12, 7, -6, 6.5, -1); c.stroke()
    c.set_line_width(2.2); ink(c, '#22160f'); c.move_to(-6.5, -6.5); c.curve_to(0, -4.8, 8, -4.8, 13.4, -6.5); c.stroke(); shape(c, [(4.8, -7.4), (8.6, -7.4), (8.6, -4), (4.8, -4)], '#ffcf5a')
    c.set_line_width(4.6); ink(c, '#a91822'); c.move_to(9.5, -14); c.line_to(17, -10.5); c.stroke(); c.set_line_width(2.4); ink(c, '#fdfbf6'); c.move_to(16.2, -12.6); c.line_to(17.6, -8.4); c.stroke(); c.arc(19.3, -9.8, 2, 0, TAU); ink(c, '#1c3f2e'); c.fill()
    c.arc(5.6, -24.5, 5.6, 0, TAU); ink(c, '#f2bf9c'); c.fill()  # face
    shape(c, [(.6, -25), (0, -17, 4, -13.4, 7.5, -13.6), (12, -14.4, 13, -20, 11, -23.4), (9.4, -20.6, 6, -20.4, 3.4, -22.4)], '#fdfbf6', '#cfd6dc')  # beard
    c.set_line_width(1.7); ink(c, '#ffffff'); c.move_to(4.6, -21.6); c.curve_to(6.4, -20, 9.4, -20.2, 11.4, -21.6); c.stroke(); c.arc(9.8, -23.2, 1.25, 0, TAU); ink(c, '#e58a76'); c.fill(); c.arc(7.4, -25.4, .8, 0, TAU); ink(c, '#22160f'); c.fill()
    w = math.sin(ph) * 1.6; shape(c, [(-.4, -27), (1.4, -37, 9, -37, 11.6, -28.2), (8, -29.6, 3, -29.2, -.4, -27)], '#c9202b', '#7d0f18'); c.set_line_width(4.4); ink(c, '#c9202b'); c.move_to(4.4, -34); c.curve_to(-1, -38, -6, -35, -8.4, -31 + w); c.stroke(); c.arc(-8.8, -29.4 + w, 2.7, 0, TAU); ink(c, '#ffffff'); c.fill(); c.set_line_width(3.3); c.move_to(-.2, -26.6); c.curve_to(3.4, -28.8, 8, -29, 11.6, -27.8); c.stroke()
    # waving hand
    v = -.5 + .38 * math.sin(ph); c.save(); c.translate(-2.5, -15); c.rotate(v); c.set_line_width(4.6); ink(c, '#c9202b'); c.move_to(0, 0); c.line_to(-8.5, -8.5); c.stroke(); c.set_line_width(3); ink(c, '#fdfbf6'); c.move_to(-9.9, -6.9); c.line_to(-7, -10.2); c.stroke(); c.arc(-10.6, -10.6, 2.5, 0, TAU); ink(c, '#1c3f2e'); c.fill(); c.restore()
    # sleigh body
    g = cairo.LinearGradient(0, -14, 0, 10); g.add_color_stop_rgba(0, *rgb('#d8322f')); g.add_color_stop_rgba(1, *rgb('#7d0f18'))
    c.move_to(-37, -16); c.curve_to(-34, -8, -30, -5, -20, -4); c.line_to(12, -4); c.curve_to(19, -5, 21, -12, 26, -14); c.curve_to(31, -14, 32, -9, 28.6, -8.4); c.curve_to(27, 2, 22, 9.5, 12, 9.5); c.line_to(-18, 9.5); c.curve_to(-32, 8, -38, -4, -37, -16); c.set_source(g); c.fill()
    c.set_line_width(1.6); ink(c, '#ffd77e'); c.move_to(-36, -14); c.curve_to(-33, -7.4, -29, -4.6, -20, -3.6); c.line_to(12, -3.6); c.curve_to(19, -4.8, 21, -11.4, 26, -13); c.stroke(); c.set_line_width(1); c.move_to(-25, 3); c.curve_to(-18, -1, -14, 7, -7, 3); c.curve_to(0, -1, 4, 7, 11, 3); c.curve_to(14, 1.4, 17, 1, 19, 1.6); c.stroke()
    c.restore()
def sleigh():
    s, c = canvas(FW * N, FH); r = random.Random(12); dust = [(r.uniform(4, 118), r.gauss(0, 1), r.uniform(.5, 1.9), r.uniform(0, TAU)) for _ in range(95)]
    for f in range(N):
        ph = f / N * TAU; c.save(); c.translate(f * FW, 0); c.rectangle(0, 0, FW, FH); c.clip()
        for x, sp, q, p in dust:
            near = x / 118; tw = .35 + .65 * abs(math.sin(ph / 2 + p)); yy = 70 + sp * (11 - near * 6) + (1 - near) * 9; c.arc(x, yy, q * (.5 + near * .6), 0, TAU); ink(c, '#ffe2a0' if q > 1 else '#ffffff', tw * near ** .8); c.fill()
        far, near = '#6a452c', '#a06a40'
        c.set_line_width(.8); ink(c, '#e8b765', .75); c.move_to(150, 54); c.curve_to(190, 57, 250, 51, 312, 47); c.stroke()
        for i, x in enumerate((196, 243, 290)): deer(c, x + 14, 55 - i * 3.6, .98, ph + i * 1.1 + .7, far)
        for i, x in enumerate((191, 238, 285)): deer(c, x + 8, 60 - i * 3.6, 1.04, ph + i * 1.1, near)
        sled(c, 126, 65, 1.2, ph); c.restore()
    save(s, 'sleigh', 74)

# 6. New Year: two strings of lights, repeating along the top edge
def wire():
    long, short = (lambda x: 8 + 50 * math.sin(math.pi * ((x % W) / W))), (lambda x: 6 + 26 * math.sin(math.pi * (((x + W / 2) % W) / W)))
    s, c = canvas(W, H)
    for f in (short, long):
        c.move_to(0, f(0)); [c.line_to(x, f(x)) for x in range(1, W + 1)]; c.set_line_width(1.5); ink(c, '#2a1c10', .9); c.stroke(); c.move_to(0, f(0) - .5); [c.line_to(x, f(x) - .5) for x in range(1, W + 1)]; c.set_line_width(.5); ink(c, '#d9a94e', .8); c.stroke()
    spots = [(x, long(x)) for x in range(19, W, 38)] + [(x, short(x)) for x in range(0, W, 38)]
    for x, y in spots: ink(c, '#3a2816'); c.rectangle(x - 1.5, y - 1, 3, 4); c.fill(); c.arc(x, y + 5.5, 2.8, 0, TAU); ink(c, '#f4c56b', .75); c.fill()
    save(s, 'wire')
    for n, name in enumerate(('wire-a', 'wire-b')):
        s, c = canvas(W, H)
        for i, (x, y) in enumerate(spots):
            if i % 2 == n:
                for o in (-W, 0, W): light(c, x + o, y + 5.5, warm=i % 3 != 1, size=.95)
        save(s, name)

swag(); side(); corner(); ornaments(); sleigh(); wire()
