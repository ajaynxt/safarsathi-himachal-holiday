# Draws the snow mountain scene used at the end of the homepage. Run: python3 scripts/draw-scene.py
import random, math
W, H = 1600, 900
out = 'public/images/scene/'
def P(pts): return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + 'Z'
def save(name, body, defs=''): open(out + name, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"><defs>{defs}</defs>{body}</svg>')
def jag(r, a, b, n, amp):
    pts = [a]
    for i in range(1, n):
        t = i / n; pts.append((a[0] + (b[0] - a[0]) * t + r.uniform(-amp, amp) * .5, a[1] + (b[1] - a[1]) * t + r.uniform(-amp, amp)))
    return pts + [b]
def peaks(r, tops, base, lit, shade, rock, amp):
    """Each peak has a sunlit left face and a blue right face, cut by smaller spurs."""
    s = ''
    valleys = [(-60, base - 40)] + [((tops[i][0] + tops[i + 1][0]) / 2 + r.uniform(-30, 30), max(tops[i][1], tops[i + 1][1]) + r.uniform(70, 130)) for i in range(len(tops) - 1)] + [(W + 60, base - 60)]
    def fall(a, foot, wob):  # a wandering line down the mountain
        n, pts, drift = 13, [a], 0
        for k in range(1, n): t = k / n; drift = drift * .55 + r.uniform(-wob, wob); pts.append((a[0] + (foot - a[0]) * t + drift, a[1] + (base - a[1]) * t))
        return pts + [(foot, base)]
    creases = [fall(v, v[0] + r.uniform(-50, 50), 16) for v in valleys]
    for i, (x, y) in enumerate(tops):
        left, right = jag(r, valleys[i], (x, y), 9, amp), jag(r, (x, y), valleys[i + 1], 9, amp)
        spine = fall((x, y), x + r.uniform(-30, 70), 24)
        s += f'<path d="{P(left + spine + creases[i][::-1])}" fill="{lit}"/><path d="{P(right[::-1] + spine + creases[i + 1][::-1])}" fill="{shade}"/>'
        for side, col, op, d in ((left, shade, .5, 1), (right, lit, .2, -1)):
            for a in side[1:-1] + spine[2:7]:
                ln = r.uniform(80, 210); w = r.uniform(14, 40); m = r.uniform(.12, .3)
                if a[1] + ln > base - 40: continue
                s += f'<path d="{P([a, (a[0] + d * w, a[1] + ln * m), (a[0] + d * w * .75, a[1] + ln * .55), (a[0] + d * w * .9, a[1] + ln), (a[0] + d * w * .2, a[1] + ln * .5)])}" fill="{col}" opacity="{op}"/>'
        for _ in range(16):
            px, py = x + r.uniform(-190, 190), r.uniform(y + (base - y) * .42, base - 60); l = r.uniform(18, 60)
            s += f'<path d="{P([(px, py), (px + 6, py + l * .4), (px + 14, py + l), (px + 2, py + l * .6)])}" fill="{rock}" opacity=".45"/>'
    return s
r = random.Random(11)
save('peaks-far.svg', peaks(r, [(130, 330), (420, 250), (700, 330), (1010, 235), (1290, 320), (1530, 270)], 760, '#b9a9c4', '#7f83b0', '#6d719c', 12))
r = random.Random(4)
save('peaks.svg', peaks(r, [(70, 400), (360, 300), (640, 410), (930, 215), (1220, 345), (1500, 290)], 860, 'url(#l)', 'url(#s)', '#43507a', 15),
     '<linearGradient id="l" x1="0" y1="200" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop stop-color="#fff0e2"/><stop offset=".35" stop-color="#f3d3cb"/><stop offset="1" stop-color="#8f93bd"/></linearGradient><linearGradient id="s" x1="0" y1="200" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop stop-color="#8c9cc9"/><stop offset="1" stop-color="#4a5a8c"/></linearGradient>')
def deodar(r, x, y, h, dark, snow):
    s = f'<path d="M{x - h * .02:.0f} {y:.0f}h{h * .04:.0f}v{-h * .2:.0f}h{-h * .04:.0f}z" fill="#1a1f2a"/>'; n = 6
    for k in range(n):
        t = k / n; w = h * .27 * (1 - t) + h * .035; top = y - h * (.3 + .7 * t) + 0; bot = top + h * .27
        s += f'<path d="M{x:.0f} {top - h * .06:.0f}L{x + w:.0f} {bot:.0f}L{x + w * .45:.0f} {bot - h * .035:.0f}L{x:.0f} {bot + h * .01:.0f}L{x - w * .5:.0f} {bot - h * .035:.0f}L{x - w:.0f} {bot:.0f}Z" fill="{dark}"/><path d="M{x:.0f} {top - h * .06:.0f}L{x - w * .86:.0f} {bot - h * .012:.0f}L{x - w * .3:.0f} {bot - h * .085:.0f}L{x + w * .12:.0f} {bot - h * .1:.0f}Z" fill="{snow}" opacity=".88"/>'
    return s
def hill(f, base): return P([(x, f(x)) for x in range(0, W + 1, 40)] + [(W, base), (0, base)])
r = random.Random(7)
f1 = lambda x: 655 + 45 * math.sin(x / 190 + 1) + 22 * math.sin(x / 71)
save('forest.svg', f'<path d="{hill(f1, H)}" fill="#2c4063"/>' + ''.join(deodar(r, x + r.uniform(-9, 9), f1(x) + r.uniform(4, 26), r.uniform(52, 96), '#1e3350', '#aebfe0') for x in range(6, W, 21)))
r = random.Random(21)
f2 = lambda x: 800 - 62 * math.sin(x / 260 + .4) - 16 * math.sin(x / 90)
def house(x, y, w, h, roof):
    s = f'<path d="M{x} {y}h{w}v{h}h{-w}z" fill="#3b3440"/><path d="M{x} {y + h * .52:.0f}h{w}v4h{-w}z" fill="#221d28"/>'
    n = max(2, w // 26)
    for i in range(n):
        for j in (0, 1):
            lit = r.random() > .22; c = r.choice(['a', 'b', 'c'])
            s += f'<path d="M{x + 8 + i * (w - 10) / n:.0f} {y + 9 + j * h * .52:.0f}h{w / n - 11:.0f}v{h * .3:.0f}h{-(w / n - 11):.0f}z" fill="{"#ffc56b" if lit else "#5a5468"}"' + (f' class="{c}"' if lit else '') + '/>'
    return s + f'<path d="M{x - 12} {y + 3}L{x + w * .24:.0f} {y - h * .55:.0f}H{x + w * .76:.0f}L{x + w + 12} {y + 3}Z" fill="{roof}"/><path d="M{x - 14} {y + 1}L{x + w * .23:.0f} {y - h * .62:.0f}H{x + w * .77:.0f}L{x + w + 14} {y + 1}q-9 5-17-2-8 6-16 0L{x + w * .72:.0f} {y - h * .3:.0f}H{x + w * .28:.0f}L{x + 18} {y}q-9 6-17 0-8 5-15 1z" fill="#eef4ff"/>'
body = f'<path d="{hill(f2, H)}" fill="url(#g)"/>'
items = []
for x, w, h, c in [(560, 84, 50, '#7c2f33'), (668, 66, 44, '#2c5b50'), (752, 104, 58, '#7c2f33'), (880, 72, 46, '#31507a'), (974, 92, 52, '#7c2f33'), (1086, 64, 42, '#2c5b50'), (610, 78, 44, '#31507a'), (716, 92, 48, '#7c2f33'), (836, 84, 46, '#2c5b50'), (946, 72, 42, '#7c2f33')]: items.append((x, w, h, c))
for k, (x, w, h, c) in enumerate(items): y = f2(x + w / 2) - h + (8 if k < 6 else 66); body += house(x, int(y), w, h, c)
for x in list(range(10, 540, 34)) + list(range(1180, W, 34)): body += deodar(r, x + r.uniform(-10, 10), f2(x) + r.uniform(14, 60), r.uniform(120, 215), '#14263a', '#dfe9fb')
for x in range(560, 1170, 62): body += deodar(r, x + r.uniform(-14, 14), f2(x) + r.uniform(96, 130), r.uniform(56, 92), '#14263a', '#dfe9fb')
save('village.svg', body + '<style>.a{animation:f 7s infinite}.b{animation:f 11s 2s infinite}@keyframes f{0%,92%,to{opacity:1}95%{opacity:.55}}@media(prefers-reduced-motion:reduce){.a,.b{animation:none}}</style>', '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cfdcf3"/><stop offset="1" stop-color="#7f93bd"/></linearGradient>')
