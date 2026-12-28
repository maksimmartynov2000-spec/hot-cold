# Боссы-птицы: гусь, громовая птица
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

FOES = {90: goose, 100: thunder}
