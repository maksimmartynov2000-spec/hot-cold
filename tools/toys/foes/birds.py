# Боссы-птицы: гусь, громовая птица, Ра, сипуха, беркут
from foes.props import *
MUTE = [.9, .9, .2, .1, 0]                                                  # у клювастых рот не рисуется

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#201a20', blush='#ff9a7a', nose='#2a1c18')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))
def smirk(s, y, z, w=.10, col='ink'):
    for k in (-1, 1): s.put(tube(curve([(k * w * .55, y, z), (k * w, y + .012, z - .045), (k * w * 1.35, y + .045, z - .10)], 9), np.linspace(.010, .004, 9), 7), col, s.head, .1)

def goose():
    neck = lambda p: chain(p, [V(0, 1.52, -.02), V(0, 1.26, -.08), V(0, 1.00, -.03), V(0, .78, .0)], [.270, .175, .190, .320], .06); head = lambda p: smin(ell(p, V(0, 1.56, .02), V(.370, .330, .350)), neck(p), .10)
    s = beast(90, ['bk', 'bk2', 'gold', 'ruby', 'emer', 'sash', 'sash2', 'rib', 'fringe', 'ink', 'w1', 'w2'], head, (.165, 1.600, .110), 0, no, .5, box=((-.50, .62, -.50), (.50, 2.0, .50)), torso=((V(0, .40, .0), V(.600, .420, .480)), (V(0, .74, 0), V(.460, .30, .36))), bbox=((-.70, -.06, -.60), (.70, 1.20, .60)), bm=no, bf=.7, arms=None, mouth=MUTE, cheek=[.27, 1.47, .08, .06], cheekUp=[.24, 1.44, .10, .07], brow=(.170, 1.755, .080, .024))
    beak(s, [(0, 1.500, .28), (0, 1.480, .46), (0, 1.440, .585)], [.130, .112, .058], 'bk', 'bk2', .80, .80, .5, None, (1.415, .37, (.105, .055, .17))); smirk(s, 1.440, .47, .115); [s.put(sphere((k * .050, 1.555, .46), V(.016, .010, .016), 10, 7), 'ink', s.head, .1) for k in (-1, 1)]
    for k in (-1, 1):
        for i in range(5): s.put(leaf((k * (.40 + .035 * i), .74 - .06 * i, .16 - .05 * i), (k * .62, -1, -.05), (k * .5, .1, 1), .52, .120, .05, 11, 1.5), 'w1' if i % 2 else 'w2', s.chest, .1)
    # Мундир: лента через плечо, эполеты с бахромой, ордена
    g = s.sdf['body']; f0 = lambda p: np.minimum(g(p), neck(p)); at = lambda x, y, d=.0: seat(f0, x, y, 1e-3) + V(0, 0, d)
    for o, c in ((-.066, 'gold'), (-.036, 'sash'), (0, 'sash'), (.036, 'sash'), (.066, 'gold')): s.put(tube(curve([at(x + o * .6, y + o * .8, .050) for x, y in ((-.34, .92), (-.20, .80), (0, .64), (.22, .46), (.38, .28))], 26), .030 if c == 'sash' else .017, 10), c, s.chest, .1 if c == 'sash' else .8)
    for k in (-1, 1):
        c = V(k * .385, .840, .03); s.shape(lambda p: smax(ell(p, c, V(.200, .085, .200)), c[1] - .025 - p[..., 1], .02), c - .26, c + .26, .018, 'gold', s.chest, .7)
        for i, a in enumerate(np.linspace(-.5, 2.6, 13)): d = V(k * np.sin(a), 0, np.cos(a)); q = c + d * .180 + V(0, -.02, 0); s.put(tube([q, q + d * .018 + V(0, -.06, 0), q + d * .012 + V(0, -.125, 0)], [.021, .020, .015], 8), 'fringe', s.chest, .5)
    for x, y, c, h in ((.15, .845, 'rib', 'gold'), (.285, .800, 'ruby', 'gold')): q = at(x, y, .045); s.shape(lambda p: smax(smax(np.abs(p[..., 0] - q[0]) - .040, np.abs(p[..., 1] - q[1]) - .055, .01), np.abs(p[..., 2] - q[2]) - .018, .01), q - .09, q + .09, .011, c, s.chest, .1); star(s, q + V(0, -.105, .02), .062, (.1, 0, 1), h, s.chest, .24, .9)
    crown(s, (0, 1.850, .0), .190, .215, (6, 0, -5), gems=('ruby', 'emer'), ball=.026); return done(s, base='#fdfdfb', dark='#c9cbd2', light='#ffffff', iris='#3f8fd8', brow='#8d8a90', lid='#f3f1ec', bk='#f5901e', bk2='#f8b65a', sash='#1f8a4c', sash2='#176b3a', rib='#3b63d8', fringe='#e09a1e', gold='#f7c238', w1='#ffffff', w2='#e6e9ef')

def thunder():
    SK, JAW = (V(0, 1.42, 0), V(.430, .410, .400)), (V(0, 1.22, .05), V(.400, .230, .360)); head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .15)
    def hm(v): q, y, z = ab(v); return np.where(z < .05, -.3, strokes(q, y, [(.09, 1.50, .40, 1.62, .040)])), np.where(z < -.02, -.3, smax(disc2(q, y, (.12, 1.13), (.27, .17)), disc2(q, y, (.20, 1.38), (.17, .17)), .06) * .25 + .012 * np.sin(q * 50)), -.3, -.3
    s = beast(100, ['bk', 'bk2', 'gold', 'ruby', 'w1', 'w2', 'w3', 'tip', 'bolt', 'ink'], head, (.190, 1.405, .118), 0, hm, .5, torso=((V(0, .42, .02), V(.420, .420, .380)), (V(0, .76, 0), V(.360, .30, .31))), bbox=((-.55, -.06, -.50), (.55, 1.36, .56)), bm=lambda v: (-.3, bell(v, .32, .46, .58) + .010 * np.sin(v[:, 0] * 50), -.3, -.3), bf=.6, arms=None, pattern=1, mouth=MUTE, cheek=[.32, 1.20, .09, .06], cheekUp=[.28, 1.16, .12, .08], brow=(.215, 1.585, .105, .034))
    beak(s, [(0, 1.300, .30), (0, 1.270, .45), (0, 1.185, .520), (0, 1.115, .505)], [.115, .095, .055, .012], 'bk', 'bk2', .72, .9, .55, None, (1.175, .36, (.080, .048, .12))); smirk(s, 1.205, .40, .11)
    featherwing(s, (.30, .82), ('w1', 'w2', 'w3'), ('tip', 'w1', 'w2'), l=1.16, a0=8, a1=96, w=.150, n=8, z=-.42)
    for x, y, d, l, c in ((0, 1.74, (0, 1, -.3), .32, 'w2'), (-.12, 1.72, (-.5, 1, -.3), .28, 'w1'), (.12, 1.72, (.5, 1, -.3), .28, 'w1'), (-.40, 1.34, (-1, .1, -.2), .24, 'w1'), (.40, 1.34, (1, .1, -.2), .24, 'w1'), (-.38, 1.20, (-1, -.35, -.2), .22, 'w2'), (.38, 1.20, (1, -.35, -.2), .22, 'w2')): s.put(leaf((x, y, -.06), d, (0, 0, 1), l, .085, .1), c, s.head, .15)
    Z8 = np.array([(.10, 1.), (-.42, -.10), (-.04, -.06), (-.20, -1.), (.44, .22), (.06, .16), (.36, .92)])
    def bolt(c, r, a):
        c = V(*c); t = np.radians(a); n = len(Z8)
        def f(p):
            q = (p - c) / r; x, y = q[..., 0] * np.cos(t) + q[..., 1] * np.sin(t), -q[..., 0] * np.sin(t) + q[..., 1] * np.cos(t); d = np.full(x.shape, 9.); ins = np.zeros(x.shape, bool)
            for i in range(n): A, B = Z8[i], Z8[(i + 1) % n]; e = B - A; w = np.stack([x - A[0], y - A[1]], -1); h = np.clip((w @ e) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(w[..., 0] - h * e[0], w[..., 1] - h * e[1])); cr = (A[1] > y) != (B[1] > y); ins ^= cr & (x < (B[0] - A[0]) * (y - A[1]) / (B[1] - A[1] + 1e-12) + A[0])
            return smax(np.where(ins, -d, d) * r, np.abs(p[..., 2] - c[2]) - .030, .015)
        s.shape(f, c - V(r * 1.1, r * 1.1, .06), c + V(r * 1.1, r * 1.1, .06), .012, 'bolt', s.chest, .5)
    for c, r, a in (((-.52, 1.92, .10), .200, 14), ((.56, 1.88, .10), .185, -16), ((-.86, .82, .06), .150, 20), ((.88, .86, .06), .150, -20)): bolt(c, r, a)
    crown(s, (0, 1.790, .04), .165, .190, (6, 0, 0), gems=('ruby',), ball=.024); return done(s, base='#3f6fc4', dark='#1f3c80', light='#eaf3ff', iris='#f0a81a', brow='#1a2f66', lid='#5a88d6', bk='#f7b52a', bk2='#c97a12', w1='#2f5cb4', w2='#4f86dc', w3='#86b4f2', tip='#1c3676', bolt='#ffd83a')

def ra():
    SK, JAW = (V(0, 1.40, 0), V(.480, .430, .430)), (V(0, 1.18, .06), V(.440, .240, .380)); head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .15)
    def hm(v): q, y, z = ab(v); mark = np.maximum(strokes(q, y, [(.245, 1.26, .275, 1.04, .046), (.33, 1.33, .47, 1.24, .040), (.10, 1.36, .02, 1.30, .030)]), disc2(q, y, (.215, 1.375), (.170, .150)) * .2); cap_ = (y - 1.575 - .05 * np.cos(q * 9)) * .9; return np.where(z < .02, -.3, np.maximum(mark, cap_)), -.3, -.3, -.3
    s = beast(320, ['gold', 'blue', 'saph', 'turq', 'ruby', 'bk', 'bk2', 'sun', 'horn', 'ink'], head, (.205, 1.375, .120), 0, hm, .3, bm=no, bf=.3, arms=None, mouth=MUTE, cheek=[.38, 1.16, .08, .06], cheekUp=[.32, 1.12, .12, .08], brow=(.225, 1.555, .100, .026))
    beak(s, [(0, 1.300, .34), (0, 1.270, .50), (0, 1.180, .575), (0, 1.095, .560)], [.125, .100, .058, .012], 'bk', 'bk2', .60, .9, .55, None, (1.160, .42, (.085, .050, .12))); smirk(s, 1.195, .46, .12); nemes(s)
    c = V(0, 2.205, .10); s.put(sphere(c, V(.250, .250, .110), 36, 24), 'sun', s.head, .6); [s.put(tube(curve([(k * .06, 1.940, .10), (k * .235, 1.985, .10), (k * .345, 2.150, .10), (k * .330, 2.360, .10)], 18), np.interp(np.linspace(0, 1, 18), [0, .5, 1], [.060, .050, .012]), 12), 'gold', s.head, .85) for k in (-1, 1)]
    return done(s, base='#fbf6ec', dark='#22304f', light='#ffffff', iris='#e08a12', brow='#22304f', lid='#d9e2ee', blue='#1f5fae', turq='#27b8b0', gold='#f6bd33', bk='#8fa3b8', bk2='#2c3850', sun='#ffb01f', horn='#f0c24a')

def barnowl():
    SK, JAW = (V(0, 1.40, -.01), V(.520, .470, .450)), (V(0, 1.18, .04), V(.470, .270, .400)); head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .16)
    heart = lambda q, y: smin(smax(disc2(q, y, (.205, 1.390), (.255, .235)), disc2(q, y, (0, 1.180), (.300, .270)), .10), (q * 1.1 + 1.72 - y) * .9 - .12 * (q > .6), .05)
    P = spread(120, (0, 1.38, -.02), (.52, .48, .45), 3)
    def hm(v): q, y, z = ab(v); h = np.where(z < .02, -.3, heart(q, y) * .3); return np.where(h > 0, -.3, np.maximum(np.where(z > .02, .016 - np.abs(h + .016), -.3), np.max([.016 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2)), h, -.3, -.3
    s = beast(420, ['bk', 'cap', 'gold', 'robe', 'viol', 'ink'], head, (.190, 1.375, .126), 0, hm, lambda v: .45, bm=lambda v: (np.max([.018 - np.sqrt((np.abs(v[:, 0]) - x) ** 2 + (v[:, 1] - y) ** 2) for x, y in ((.05, .70), (.12, .60), (.03, .52), (.15, .46), (.08, .38), (0, .80))], 0) * 12, .3, -.3, -.3), bf=.5, arms=None, mouth=MUTE, cheek=[.33, 1.16, .09, .06], cheekUp=[.28, 1.12, .12, .08], brow=(.185, 1.580, .066, .018), torso=((V(0, .46, .02), V(.500, .440, .420)), (V(0, .78, 0), V(.430, .32, .33))))
    beak(s, [(0, 1.285, .40), (0, 1.235, .470), (0, 1.150, .480)], [.058, .050, .012], 'bk', 'bk', 1., 1.); [s.put(tube(curve([(k * .035, 1.150, .445), (k * .10, 1.130, .478), (k * .17, 1.150, .455)], 9), np.linspace(.011, .004, 9), 7), 'ink', s.head, .1) for k in (-1, 1)]
    # Академическая шапочка с кисточкой, мантия
    s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.42, -.02), V(.545, .500, .480))) - .030, 1.655 - p[..., 1] - .10 * np.maximum(-p[..., 2], 0), .02), (-.62, 1.58, -.58), (.62, 1.98, .56), .020, 'cap', s.head, .06)
    c = V(0, 1.955, .0); s.shape(lambda p: (lambda q: smax(np.abs(q[..., 0]) + np.abs(q[..., 2]) * 1.02 - .800, np.abs(q[..., 1]) - .030, .02) * .72)(rot(p, c, (13, 0, -4)) - c), c - V(.88, .26, .88), c + V(.88, .26, .88), .020, 'cap', s.head, .06)
    s.put(sphere(c + V(0, .045, .0), V(.045, .030, .045), 14, 10), 'gold', s.head, .7); T = curve([c + V(0, .055, .0), c + V(-.30, .070, .22), c + V(-.520, .035, .36), c + V(-.555, -.15, .37), c + V(-.550, -.30, .36)], 22); s.put(tube(T, .015, 9), 'gold', s.head, .5); s.put(sphere(T[-1], np.full(3, .042), 14, 10), 'gold', s.head, .6)
    for i in range(9): a = i * 2 * np.pi / 9; s.put(tube([T[-1] + V(0, -.02, 0), T[-1] + V(np.sin(a) * .035, -.12, np.cos(a) * .035), T[-1] + V(np.sin(a) * .048, -.215, np.cos(a) * .048)], [.018, .016, .011], 7), 'gold', s.head, .3)
    cape(s, 'robe', gap=.06, open_=.34, top=1.05, gloss=-.08, w=.98); g = s.sdf['body']; R = lambda y: seat(lambda p: np.minimum(g(p), 9), 0, y, 1e-3)[2]
    for k in (-1, 1): s.put(tube(curve([(k * .33, 1.045, .22), (k * .26, .93, .41), (k * .14, .74, .490), (k * .012, .55, .510)], 20), .058, 12), 'viol', s.chest, .1); s.put(tube(curve([(k * .275, 1.050, .27), (k * .205, .93, .455), (k * .095, .76, .530), (k * .005, .62, .545)], 20), .015, 9), 'gold', s.chest, .7)
    return done(s, base='#c98a45', dark='#6a4220', light='#fffaf0', belly='#fff6e6', iris='#4a2a14', brow='#a8733a', lid='#f3e2c8', bk='#e8a79a', cap='#2a2f5c', robe='#2f3568', viol='#7a4fc0', gold='#f5bd33')

def berkut():
    SK, JAW = (V(0, 1.40, 0), V(.470, .430, .420)), (V(0, 1.19, .05), V(.450, .250, .380)); head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .15)
    def hm(v): q, y, z = ab(v); e = disc2(q, y, (.205, 1.385), (.185, .165)) * .2; return np.where(z < 0, -.3, np.maximum(e, strokes(q, y, [(.10, 1.52, .42, 1.58, .034)]))), np.where((z < .05), .3, np.minimum((q - .34) * .8 + .02 * np.sin(y * 38), .3)), -.3, -.3
    s = beast(440, ['bk', 'bk2', 'cere', 'hat', 'fur1', 'gold', 'ruby', 'w1', 'w2', 'w3', 'ink'], head, (.195, 1.375, .118), 0, hm, .7, bm=lambda v: (np.sin(v[:, 1] * 30 + 1.5 * np.sin(v[:, 0] * 17)) * .15 - .07, -.3, -.3, -.3), bf=.8, arms=None, mouth=MUTE, cheek=[.36, 1.17, .09, .06], cheekUp=[.31, 1.13, .12, .08], brow=(.215, 1.535, .115, .038), torso=((V(0, .46, .02), V(.540, .450, .430)), (V(0, .78, 0), V(.470, .33, .34))), bbox=((-.66, -.02, -.56), (.66, 1.36, .62)))
    beak(s, [(0, 1.305, .33), (0, 1.285, .50), (0, 1.190, .590), (0, 1.075, .572)], [.130, .112, .066, .012], 'bk', 'bk2', .42, .88, .55, None, (1.160, .41, (.092, .050, .13))); smirk(s, 1.198, .46, .125); s.put(tube(curve([(-.125, 1.285, .37), (-.06, 1.375, .42), (0, 1.395, .435), (.06, 1.375, .42), (.125, 1.285, .37)], 16), .034, 10), 'cere', s.head, .4)
    for k in (-1, 1):
        for i in range(5): s.put(leaf((k * (.42 + .03 * i), .92 - .10 * i, .20 - .02 * i), (k * .55, -1, .05), (k * .5, .1, 1), .44, .105, .05), ('w1', 'w2', 'w3')[i % 3], s.chest, .12)
    # Шапка хана: мех по краю, тулья, перо
    f = lambda p: np.sqrt(((np.sqrt((p[..., 0] / .485) ** 2 + ((p[..., 2] + .01) / .440) ** 2) - 1) * .44) ** 2 + ((p[..., 1] - 1.705) * .95) ** 2) - .115 - .014 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 13) * np.sin(p[..., 1] * 25)
    s.skin(f, (-.72, 1.52, -.66), (.72, 1.90, .66), .022, s.head, lambda v: (-.3, .3, -.3, -.3), 1., 0); s.shape(lambda p: smin(smax(ell(p, V(0, 1.72, -.01), V(.430, .330, .390)), 1.66 - p[..., 1], .03), ell(p, V(0, 2.075, -.01), V(.05, .045, .05)), .05), (-.52, 1.60, -.48), (.52, 2.20, .48), .021, 'hat', s.head, -.1, 'gold', lambda v: .018 - np.abs(np.sin(np.arctan2(v[:, 0], v[:, 2] + .01) * 3)) * .12 * np.maximum(v[:, 1] < 2.0, .2))
    gem(s, (0, 1.850, .385), .058, (0, .35, 1), 'ruby', s.head); feather(s, (.12, 1.90, .28), (.42, 1, -.05), (0, 0, 1), .50, .085, 'w3', s.head, 'w1', .05)
    return done(s, base='#7a4a22', dark='#4a2a12', light='#d99a3e', belly='#f6ead6', iris='#f2a81a', brow='#3d210e', lid='#94602f', bk='#f2b02a', bk2='#33302e', cere='#ffc93a', hat='#a62a2a', fur1='#f0dcc0', w1='#5c3516', w2='#8a5628', w3='#e0c08a')

FOES = {90: goose, 100: thunder, 320: ra, 420: barnowl, 440: berkut}
