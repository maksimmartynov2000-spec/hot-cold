# Боссы-кошки: фосса, сфинкс, тигр, лев, леопард, снежный барс, пантера, ягуар
from foes.props import *

SK, JAW = (V(0, 1.40, 0), V(.520, .440, .440)), (V(0, 1.20, .06), V(.525, .250, .410))
def cathead(ear, sk=SK, jaw=JAW, muz=1., extra=None):
    PF, CH, BR = (V(.098, 1.128, .405), V(.150, .115, .150) * muz), (V(0, 1.035, .345), V(.130, .080, .130)), (V(0, 1.260, .350), V(.120, .130, .170))
    def head(p):
        q = mirror(p); d = smin(smin(ell(p, *sk), ell(p, *jaw), .15), ell(p, *BR), .10); d = smin(smin(d, ell(q, *PF), .06), ell(p, *CH), .07); d = smin(d, ear(q), .045) if ear else d; return extra(p, d) if extra else d
    return head
front = lambda P: ~((P[:, 2] > .0) & (np.abs(P[:, 0]) < .40) & (P[:, 1] < 1.56) & (P[:, 1] > .95))            # узор не заходит на глаза и щёки
muzzle = lambda q, y: smax(disc2(q, y, (.10, 1.105), (.215, .135)), disc2(q, y, (0, 1.02), (.21, .10)), .1) * .25
over = lambda q, y: disc2(q, y, (.222, 1.485), (.118, .098)) * .13
def pelt(ear, dark, light=None, back=True):
    """Маски головы: dark(v) — узор; светлые — мордочка, подбородок, над глазами; back — затылок ушей тёмный"""
    def hm(v):
        q, y, z = ab(v); e = (ear(mirror(v)) < .02) & (y > 1.62); l = np.where(z > .02, np.maximum(muzzle(q, y), over(q, y)), -.3); l = l if light is None else np.where(z > .02, light(q, y), -.3); d = dark(v); d = np.where((l > 0) & (z > .1), np.minimum(d, dots(q, y, [(.13, 1.135, .013), (.17, 1.10, .013), (.20, 1.145, .012)])), d)
        return np.where(e, np.where((z < .0) & back, .2, -.3), d), np.where(e, -.3, l), -.3, -.3
    return hm
def cat(n, acc, hm, ear, inn, colors, eye=(.215, 1.355, .132), h=.0215, nose=(1.222, (.080, .054, .048)), brow=(.225, 1.565, .072, .020), **k):
    head = k.pop('head', None) or cathead(ear)
    k = dict(dict(mouth=[1.052, .34, 1.17, .95, 1], cheek=[.38, 1.13, .10, .07], cheekUp=[.31, 1.07, .16, .10], hf=lambda v: .55 - .25 * step(.1, .42, v[:, 2]), bm=lambda v: (-.3, bell(v, .30, .46, .60), -.3, -.3), pads=False), **k)
    s = beast(n, ['ear', 'whisk', *acc], head, eye, colors, hm, h=h, nose=nose, brow=brow, **k)
    if inn: earplate(s, inn, (.18, 1.52, -.16), (.70, 2.08, .18))
    s.finish = lambda: s.save(dict(dict(ear='#e9a79a', whisk='#fffdf6', gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', lid=colors['base'], blush='#ff9a7a', pink='#e59a90', belly=colors['light'], tooth='#fffaf0'), **colors))
    return s
E1 = flatear((.410, 1.770, -.05), (.170, .165, .085), (0, 12, -22), .64)
E2 = flatear((.400, 1.800, -.05), (.165, .215, .080), (-4, 14, -16), .62)

def fossa():
    ear, inn = flatear((.375, 1.790, -.04), (.165, .175, .080), (0, 10, -14), .66)
    TP = curve([(-.15, .15, -.30), (-.55, .20, -.36), (-.86, .52, -.36), (-.92, .98, -.36), (-.72, 1.36, -.36), (-.78, 1.70, -.34), (-1.02, 1.74, -.32)], 18); TR = np.linspace(.135, .105, 18); tail = lambda p: chain(p, TP, TR, .05)
    hm = pelt(ear, lambda v: np.full(len(v), -.3), lambda q, y: smax(smax(disc2(q, y, (.09, 1.10), (.18, .12)), disc2(q, y, (0, 1.02), (.24, .11)), .1), disc2(q, y, (.34, 1.05), (.13, .08)), .1) * .22, False)
    head = cathead(ear, (V(0, 1.40, 0), V(.455, .420, .430)), (V(0, 1.20, .07), V(.430, .235, .400)), .92)
    s = cat(60, ['gold', 'ruby', 'emer'], hm, ear, inn, dict(base='#a24a1f', dark='#6b2c12', light='#f0b878', belly='#eaa862', iris='#7a4413', nose='#2a1a18', brow='#6b2c12', ear='#e8a07a'), eye=(.196, 1.365, .134), head=head, brow=(.205, 1.580, .066, .021), extra=lambda p, d: np.minimum(d, tail(p)), bbox=((-1.24, -.02, -.60), (.62, 1.92, .62)), arms=(.345, .835, 0), k=.90, bm=lambda v: (-.3, np.where(tail(v) < .03, -.3, bell(v, .28, .50, .62)), -.3, -.3), bf=.55, glove=.50)
    whiskers(s, .17, 1.13, l=.30); crown(s, (0, 1.775, .02), .20, .235, (6, 0, -6), gems=('ruby', 'emer'), ball=.028); return s.finish()

def sphinx():
    hm = lambda v: (lambda q, y, z: (np.where(z > .05, strokes(q, y, [(.0, 1.74, .0, 1.56, .026), (.085, 1.72, .060, 1.57, .022), (.52, 1.30, .38, 1.27, .020), (.52, 1.21, .39, 1.21, .018)]), -.3), np.where(z > .02, np.maximum(muzzle(q, y), over(q, y)), -.3), -.3, -.3))(*ab(v))
    s = cat(80, ['gold', 'blue', 'saph', 'turq', 'ruby'], hm, None, None, dict(base='#dca667', dark='#a5682c', light='#fbe6c2', iris='#1aa6c4', nose='#c9706a', brow='#8a5220', blue='#1f5fae', turq='#27b8b0', gold='#f6bd33'), head=cathead(None), arms=(.360, .800, 0), bf=.35, glove=None)
    # Немес: полосатый платок с крыльями по бокам и двумя концами на груди
    def f(p):
        q = mirror(p); y = p[..., 1]; dome = ell(p, V(0, 1.44, -.10), V(.625, .530, .520)); wing = ell(q, V(.500, 1.22, -.10), V(.285, .470, .260)); d = smin(dome, wing, .10); lap = np.maximum(chain(q, [V(.545, 1.10, .10), V(.430, .84, .34), V(.360, .50, .420)], [.135, .125, .120], .05), np.abs(p[..., 2] - np.interp(y, [.45, .85, 1.15], [.44, .33, .08])) - .055)
        face = ell(p, V(0, 1.27, .42), V(.505, .400, .62)); return smin(smax(d, -face, .04), lap, .05)
    st = lambda v: np.where(v[:, 1] > 1.52, np.sin(np.arctan2(v[:, 0], v[:, 1] - 1.05) * 27), np.sin(v[:, 1] * 52 + np.abs(v[:, 0]) * 8)) * .2
    s.shape(f, (-.86, .36, -.68), (.86, 2.04, .60), .0225, 'gold', s.head, .25, 'blue', st)
    a = np.linspace(-1.28, 1.28, 30); s.put(tube(np.stack([np.sin(a) * .560, 1.635 + .025 * np.cos(a), np.cos(a) * .500 - .06], -1), .040, 12), 'gold', s.head, .8)
    s.put(tube(curve([(0, 1.62, .46), (0, 1.74, .50), (0, 1.84, .47), (0, 1.90, .52), (0, 1.885, .585)], 16), np.array([.034] * 10 + [.05, .056, .05, .042, .034, .02]), 12), 'gold', s.head, .8); gem(s, (0, 1.80, .510), .040, (0, 0, 1), 'turq', s.head)
    for k in (-1, 1): gem(s, (k * .022, 1.905, .575), .012, (k * .4, .3, 1), 'ruby', s.head)
    for i, (y, r, c) in enumerate(((.955, .395, 'gold'), (.895, .435, 'turq'), (.835, .470, 'gold'), (.775, .498, 'blue'), (.715, .520, 'gold'))): s.put(oring((0, y, .015), r, r * .90, .040), c, s.chest, .6)
    return s.finish()

def tiger():
    ear, inn = E1; L = [(0, 1.80, 0, 1.60, .032), (.105, 1.78, .070, 1.62, .026), (.60, 1.46, .43, 1.40, .034), (.62, 1.33, .43, 1.31, .032), (.60, 1.20, .41, 1.215, .030), (.55, 1.07, .37, 1.12, .026)]
    light = lambda q, y: np.maximum(smax(muzzle(q, y), disc2(q, y, (.36, 1.09), (.19, .15)) * .2, .03), over(q, y)); hm = pelt(ear, lambda v: np.where(v[:, 2] > -.05, strokes(np.abs(v[:, 0]), v[:, 1], L), np.sin(v[:, 1] * 26 + np.abs(v[:, 0]) * 6) * .12 - .02), light)
    s = cat(130, ['hat', 'gold', 'red', 'cream', 'coat', 'plume', 'plume2', 'ink'], hm, ear, inn, dict(base='#ee7d1b', dark='#2b1a16', light='#fff1dc', iris='#a5650f', nose='#d9736a', brow='#2b1a16', hat='#3b2622', red='#cf2430', cream='#fbf1de', coat='#54301f', plume='#ffb02e', plume2='#ff7a1f', ink='#241614'), bf=.6, arms=(.400, .840, 0), glove=None)
    whiskers(s, .19, 1.12)
    s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.40, -.01), V(.550, .475, .475))) - .030, np.abs(p[..., 1] - 1.635 + .10 * np.abs(p[..., 0])) - .070, .02), (-.64, 1.44, -.56), (.64, 1.76, .56), .020, 'red', s.head, -.1)      # платок под шляпой
    # Треуголка: тулья и поднятые поля
    top = lambda x: 1.745 + .335 * np.exp(-(x / .30) ** 2) + .115 * step(.36, .74, np.abs(x)); bot = lambda x: 1.655 + .10 * (np.abs(x) / .7) ** 2; zz = lambda x: .455 - .62 * x * x
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; lean = (y - 1.66) * .22; fl = smax(smax(np.abs(z - zz(x) - lean) * .80 - .030, (y - top(x)) * .7, .03), smax((bot(x) - y) * .9, np.abs(x) - .78, .03), .03); bk = smax(np.abs(z + .40 - .45 * x * x + lean) * .8 - .030, smax((y - 1.93) * .8, smax((bot(x) - y) * .9, np.abs(x) - .70, .03), .03), .03)
        dome = smax(ell(p, V(0, 1.70, .0), V(.450, .300, .400)), 1.655 - y, .03); fl2 = smax(np.abs(y - bot(x) - .02) - .030, (np.sqrt((x / .78) ** 2 + (z / .50) ** 2) - 1) * .5, .03); return smin(smin(smin(dome, fl2, .05), fl, .04), bk, .04)
    s.shape(f, (-.88, 1.58, -.62), (.88, 2.18, .68), .021, 'hat', s.head, .06)
    x = np.linspace(-.76, .76, 44); s.put(tube(np.stack([x, top(x), zz(x) + (top(x) - 1.66) * .22 + .004], -1), .024, 10), 'gold', s.head, .8)
    c = V(0, 1.850, .520); s.shape(lambda p: smin(ell(p, c, V(.082, .076, .050)), ell(p, c + V(0, -.072, .004), V(.050, .038, .040)), .02), c - .13, c + .13, .009, 'cream', s.head, .2)
    for k in (-1, 1): gem(s, c + V(k * .032, -.004, .046), .021, (k * .2, 0, 1), 'ink', s.head, .1); s.put(tube([c + V(-k * .13, -.125, .0), c + V(k * .13, -.045, .006)], [.017, .017], 8), 'cream', s.head, .2)
    for i, (d, l) in enumerate((((.75, .75, .1), .52), ((.95, .42, .1), .48), ((.45, 1., .05), .44))): feather(s, (.56, 1.80, .20), d, (0, 0, 1), l, .10, 'plume2' if i % 2 else 'plume', s.head, 'plume' if i % 2 else 'plume2', .10)
    cape(s, 'coat', gap=.10, open_=.36, top=1.06, gloss=.05, w=.92)
    for k in (-1, 1):
        s.put(leaf((k * .16, 1.02, .36), (k * .62, -.62, .30), (k * .3, .2, 1), .50, .17, .05), 'coat', s.chest, .05); s.put(tube(curve([(k * .13, 1.02, .375), (k * .30, .97, .43), (k * .53, .70, .515), (k * .36, .60, .56), (k * .20, .80, .50)], 18), .016, 8), 'gold', s.chest, .8)
        for y in (.52, .36): gem(s, (k * .36, y, .565), .036, (k * .3, 0, 1), 'gold', s.chest, .8)
    return s.finish()

def royal(s, cloak='red', gemcol='ruby', gap=.05): cape(s, cloak, gap=gap, top=1.0, open_=.42, w=.96); ermine(s, gemcol=gemcol)

def lion():
    ear, inn = flatear((.415, 1.745, .02), (.150, .150, .080), (0, 12, -22), .64); hm = pelt(ear, lambda v: np.full(len(v), -.3), lambda q, y: np.maximum(smax(muzzle(q, y), disc2(q, y, (.0, 1.02), (.30, .11)) * .2, .04), over(q, y)), False)
    s = cat(150, ['gold', 'ruby', 'saph', 'red'], hm, ear, inn, dict(base='#e9a03a', dark='#8a3f12', light='#ffe9c4', belly='#ffffff', iris='#8a4f10', nose='#5a2c1e', brow='#7a3a10', red='#c81f33', ear='#f0b890', lid='#efae4e'), arms=None, bm=no, bf=.8)
    g = np.random.default_rng(4); tuft = [(a, r, l) for a, r, l in zip(np.linspace(0, 2 * np.pi, 19, endpoint=False), g.uniform(.0, .05, 19), g.uniform(.10, .19, 19))]
    def mane(p):
        a = np.arctan2(p[..., 0], p[..., 1] - 1.30); d = ell(p, V(0, 1.30, -.13), V(.760, .770, .400)) - .055 * np.abs(np.sin(a * 9.5 + .5 * np.sin(p[..., 2] * 9))) ** .8; return smin(d, smax(ell(p, V(0, 1.33, .04), V(.665, .640, .330)) - .045 * np.abs(np.sin(a * 7.5 + 1.)), -ell(p, V(0, 1.31, .42), V(.440, .420, .55)), .06), .05)
    s.skin(mane, (-.96, .40, -.66), (.96, 2.24, .52), .027, s.head, lambda v: (.03 * np.sin(np.arctan2(v[:, 0], v[:, 1] - 1.3) * 19) + .16 * step(.05, -.35, v[:, 2]) + .10 * step(.62, .80, np.sqrt(v[:, 0] ** 2 + (v[:, 1] - 1.3) ** 2)) + .02, -.3, -.3, -.3), 1., 0)
    whiskers(s, .19, 1.12); royal(s); crown(s, (0, 1.850, .06), .300, .320, (8, 0, 0), gems=('ruby', 'saph')); return s.finish()

def leopard(n=160):
    ear, inn = E1; P = spread(150, (0, 1.36, -.01), (.525, .475, .445), 2, front); T = [(.115, 1.675, .027), (.045, 1.745, .026), (.20, 1.715, .028), (0, 1.655, .022), (.10, 1.590, .020), (.035, 1.555, .015), (.425, 1.475, .026), (.395, 1.555, .024), (.465, 1.395, .026), (.405, 1.375, .021), (.455, 1.305, .025), (.390, 1.285, .020), (.475, 1.215, .023), (.405, 1.200, .020), (.435, 1.120, .020), (.300, 1.625, .024), (.36, 1.105, .015), (.09, 1.455, .012), (.075, 1.395, .011)]
    hm = pelt(ear, lambda v: np.maximum(np.where((v[:, 2] < .10) | (v[:, 1] > 1.66), rosettes(v, P, .055, .017), -.3), np.where(v[:, 2] > .05, dots(np.abs(v[:, 0]), v[:, 1], T), -.3)), lambda q, y: np.maximum(smax(muzzle(q, y), disc2(q, y, (.30, 1.06), (.16, .10)) * .2, .04), over(q, y)))
    if n == 160:
        s = cat(160, ['gold', 'ruby', 'emer', 'red'], hm, ear, inn, dict(base='#f0a637', dark='#3a2014', light='#fff0d2', belly='#ffffff', iris='#a8700f', nose='#b8584c', brow='#4a2814', red='#c81f4a', lid='#f5b659', blush='#ff8f86'), arms=None, bm=no, bf=.8); lashes(s, .132, l=.095)
        whiskers(s, .19, 1.12); royal(s, gemcol='emer'); crown(s, (0, 1.800, .04), .270, .290, (7, 0, 0), gems=('emer', 'ruby')); return s.finish()
    spot = spread(60, (0, .60, 0), (.50, .56, .42), 5)
    s = cat(430, ['gold', 'emer', 'f1', 'f2', 'f3', 'f4', 'f5', 'jade'], hm, ear, inn, dict(base='#f2a22c', dark='#33201a', light='#fff0d2', iris='#b07a10', nose='#b8584c', brow='#33201a', f1='#e5333a', f2='#1f9fd8', f3='#2fb457', f4='#ffb21f', f5='#7a3fc4', jade='#19a874'), arms=None, bm=lambda v: (rosettes(v, spot, .060, .020) * 6, bell(v, .26, .46, .58), -.3, -.3))
    whiskers(s, .19, 1.12); a = np.linspace(-1.35, 1.35, 30); s.put(tube(np.stack([np.sin(a) * .515, 1.665 + .055 * np.cos(a), np.cos(a) * .430 - .01], -1), .050, 12), 'gold', s.head, .8)
    for i, a in enumerate(np.linspace(-1.5, 1.5, 11)): d = (np.sin(a) * 1.0, np.cos(a) * .95 + .10, -.10); c = V(np.sin(a) * .46, 1.70 + .10 * np.cos(a), .14 * np.cos(a) - .05); k = ['f1', 'f2', 'f3', 'f4', 'f5']; feather(s, c, d, (0, 0, 1), .56 + .16 * np.cos(a * 1.1) - (.06 if i % 2 else 0), .088, k[i % 5], s.head, k[(i + 3) % 5], -.05)
    for i, a in enumerate(np.linspace(-1.1, 1.1, 9)): gem(s, (np.sin(a) * .565, 1.665 + .055 * np.cos(a), np.cos(a) * .475 - .01), .046 if i == 4 else .026, (np.sin(a), 0, np.cos(a)), 'jade' if i % 2 == 0 else 'f1', s.head)
    for i, a in enumerate(np.linspace(-2.0, 2.0, 19)): s.put(sphere((np.sin(a) * .43, .90 - .13 * max(np.cos(a), 0) ** 2, np.cos(a) * .42 + .02), np.full(3, .052 if i != 9 else .085), 16, 12), 'jade' if i % 2 else 'emer', s.chest, .9)
    for k in (-1, 1):
        for j, c in enumerate(('f3', 'f1', 'f4')): feather(s, (k * (.52 + j * .02), 1.38 - j * .02, .02 + j * .05), (k * (.30 - .16 * j), -1, .05), (0, 0, 1), .46 - .04 * j, .062, c, s.head, None, .05)
    return s.finish()

def barsnow():
    ear, inn = E1; P = spread(130, (0, 1.36, -.01), (.525, .475, .445), 7, front); T = [(.10, 1.68, .026), (0, 1.64, .021), (.20, 1.71, .027), (.10, 1.59, .017), (.43, 1.46, .025), (.40, 1.55, .023), (.465, 1.37, .025), (.41, 1.32, .019), (.455, 1.27, .023), (.41, 1.20, .019), (.45, 1.15, .020), (.31, 1.62, .022), (.05, 1.75, .023)]
    TP = curve([(.12, .15, -.32), (.52, .22, -.40), (.84, .56, -.40), (.90, 1.02, -.40), (.76, 1.42, -.40), (.92, 1.76, -.38), (1.12, 1.68, -.36)], 18); TR = np.interp(np.linspace(0, 1, 18), [0, .3, .8, 1], [.13, .160, .160, .13]); tail = lambda p: chain(p, TP, TR, .05); spot = spread(70, (0, .60, 0), (.50, .56, .42), 5)
    hm = pelt(ear, lambda v: np.maximum(np.where((v[:, 2] < .10) | (v[:, 1] > 1.66), rosettes(v, P, .060, .018), -.3), np.where(v[:, 2] > .05, dots(np.abs(v[:, 0]), v[:, 1], T), -.3)), lambda q, y: np.maximum(smax(muzzle(q, y), disc2(q, y, (.30, 1.06), (.18, .12)) * .2, .04), over(q, y)))
    TD = curve(TP, 200); arc = np.linspace(0, 1, 200); ring = lambda v: np.sin(arc[np.sqrt(((v[:, None, :2] - TD[None, :, :2]) ** 2).sum(-1)).argmin(-1)] * 40) * .2 - .04
    s = cat(280, ['ice', 'ice2'], hm, ear, inn, dict(base='#d3dbe8', dark='#4a5265', light='#ffffff', iris='#2f9fe0', nose='#d98a92', brow='#5a6377', lid='#dfe6f1', ice='#bfeaff', ice2='#7cc9f5', whisk='#ffffff', ear='#e9b9bd'), extra=lambda p, d: np.minimum(d, tail(p)), bbox=((-.62, -.02, -.66), (1.34, 2.0, .62)), hf=lambda v: .85 - .5 * step(.1, .42, v[:, 2]), bf=1., glove=None, bm=lambda v: (np.where(tail(v) < .03, ring(v), rosettes(v, spot, .058, .020) * 6), np.where(tail(v) < .03, -.3, bell(v, .30, .48, .60)), -.3, -.3))
    whiskers(s, .19, 1.12); icecrown(s, (0, 1.815, .02), .235, .30); return s.finish()

def panther():
    ear, inn = E2; ear, inn = flatear((.405, 1.775, -.05), (.160, .185, .080), (-2, 13, -20), .62)
    band = lambda q, y: smin(.135 - np.abs(y - 1.365 - .16 * np.maximum(q - .20, 0)) - .10 * np.maximum(.10 - q, 0) * 4, .62 - q, .02) * .9
    hm = pelt(ear, lambda v: np.where(v[:, 2] > -.12, band(np.abs(v[:, 0]), v[:, 1]), .055 - np.abs(v[:, 1] - 1.43)), lambda q, y: muzzle(q, y) * .9, False)
    s = cat(370, ['gold', 'cloak', 'lin', 'knot'], hm, ear, inn, dict(base='#454159', dark='#15131d', light='#625d7a', iris='#e8a80c', nose='#1b1822', brow='#15131d', lid='#2a2737', belly='#59546f', ear='#8a6f86', cloak='#241f33', lin='#8c1f3d', knot='#15131d', blush='#8a5a8a', whisk='#e9e6f2'), sheen=.3, hf=lambda v: .40 - .2 * step(.1, .42, v[:, 2]), bf=.4, arms=None)
    whiskers(s, .19, 1.12, l=.38)
    for d, l in (((1., .32, -.1), .34), ((1., -.18, -.1), .30)): s.put(leaf((.50, 1.425, -.10), d, (0, 0, 1), l, .080, .15), 'knot', s.head, .1)
    s.put(sphere((.525, 1.425, -.08), V(.060, .065, .060), 14, 10), 'knot', s.head, .1)
    cape(s, 'cloak', gap=.02, top=1.10, open_=.52, gloss=.08, w=.98)
    s.shape(lambda p: smax(np.sqrt(((np.sqrt((p[..., 0] / .43) ** 2 + (p[..., 2] / .40) ** 2) - 1) * .40) ** 2 + ((p[..., 1] - 1.02) * .5) ** 2) - .075, -.3 - p[..., 2], .02), (-.60, .82, -.40), (.60, 1.24, .56), .020, 'cloak', s.chest, .08)
    gem(s, (0, .860, .500), .072, (0, .1, 1), 'gold', s.chest); return s.finish()

FOES = {60: fossa, 80: sphinx, 130: tiger, 150: lion, 160: leopard, 280: barsnow, 370: panther, 430: lambda: leopard(430)}
