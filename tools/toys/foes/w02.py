# Мир 2, «Джунгли»: лягушка, ленивец, мартышка, змей, зебра, жираф, слон (тукан и хамелеон — питомцы, босс 20 — в beasts.py)
from foes.props import *
from foes.beasts import ungulate, horn
from foes.scaly import snake, fork, nostrils

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', tooth='#fffaf0', tongue='#e2445c', blush='#ff8f78', nose='#2a1c18')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))
RAIN = dict(r1='#f0433e', r2='#ff9a2a', r3='#ffd83a', r4='#45bf5a', r5='#3f9ae8', r6='#8f5fe0')
def bands(s, f, lo, hi, h, cols, param, bone, gloss=-.12):
    """Одна форма в полосках разных цветов: param даёт номер полоски"""
    v, t = mesh(f, V(*lo), V(*hi), h); n = grad(f, v); ao = shade(f, v, n); k = np.floor(param(v[t].mean(1))).astype(int) % len(cols)
    for i, c in enumerate(cols):
        q = t[k == i]
        if len(q): u, j = np.unique(q, return_inverse=True); s.put((v[u], n[u], j.reshape(-1, 3)), c, bone, gloss, ao=ao[u])

def frog():
    SK, JAW = (V(0, 1.34, -.03), V(.520, .340, .420)), (V(0, 1.18, .06), V(.560, .240, .420)); bump = lambda q: ell(q, V(.340, 1.560, .10), V(.200, .195, .190)); head = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .14), bump(mirror(p)), .07)
    hm = lambda v: (-.3, np.where(v[:, 2] < -.05, -.3, (1.150 + .07 * step(.1, .5, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = beast(12, ['leaf', 'leaf2', 'vein', 'ink', 'stem'], head, (.345, 1.560, .150), 0, hm, hf=0., bf=0., pads=False, skin=[.42, 28], pattern=0, box=((-.72, .84, -.58), (.72, 1.86, .62)), h=.022, arms=(.360, .800, .06), k=.86, L=(.27, .27), glove=.42, bm=lambda v: (-.3, bell(v, .32, .44, .54), -.3, -.3), torso=((V(0, .42, .02), V(.480, .420, .420)), (V(0, .74, 0), V(.380, .32, .33))), brow=None, mouth=[1.150, .26, 1.22, 2.05, 0], cheek=[.46, 1.20, .09, .06], cheekUp=[.43, 1.15, .13, .08], eyaw=10); nostrils(s, .065, 1.375, .018)
    # Шляпа — лист кувшинки: волнистый край, прожилки, хвостик
    c = V(0, 1.785, -.03); lean = (-13, 0, -6); th = lambda q: np.arctan2(q[..., 0], q[..., 2]); rad = lambda q: np.sqrt((q[..., 0] / .66) ** 2 + (q[..., 2] / .54) ** 2); y0 = lambda q: .235 * np.exp(-(rad(q) / .52) ** 2) - .115 * rad(q) ** 2 + .035 * rad(q) ** 3 * np.sin(th(q) * 5 + .6)
    def f(p): q = rot(p, c, lean) - c; return smax((np.abs(q[..., 1] - y0(q)) - .024) * .80, (rad(q) - 1 - .05 * np.sin(th(q) * 5 + .6)) * .6, .03)
    s.shape(f, (-.86, 1.46, -.76), (.86, 2.20, .72), .019, 'leaf', s.head, .25, 'vein', lambda v: (lambda q: np.where(rad(q) > .10, .016 - np.abs(np.sin(th(q) * 4.5)) * rad(q) * .15, -.1) * 1.5)(rot(v, c, lean) - c))
    s.put(tube(curve([(0.03, 2.000, -.05), (.06, 2.10, -.04), (.15, 2.18, .0)], 10), np.linspace(.034, .022, 10), 9), 'stem', s.head, .2); return done(s, base='#2f9fe6', dark='#ff8a2a', light='#d9f3ff', iris='#ff7a1a', brow='#1f6fb0', lid='#4fb2ee', leaf='#57b52e', vein='#a6e06a', leaf2='#3f9a24', stem='#3f8a24', blush='#ff9ab0')

def sloth():
    SK, JAW, MUZ = (V(0, 1.38, 0), V(.500, .420, .430)), (V(0, 1.20, .05), V(.480, .260, .390)), (V(0, 1.150, .33), V(.200, .135, .190)); head = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .15), ell(p, *MUZ), .10)
    face = lambda q, y: smax(disc2(q, y, (.0, 1.300), (.440, .330)), disc2(q, y, (.215, 1.340), (.245, .235)), .06) * .3; patch = lambda q, y: strokes(q, y, [(.170, 1.345, .400, 1.215, .115)])
    hm = lambda v: (lambda q, y, z: (np.where((z > .02) & (face(q, y) > .01), patch(q, y), -.3), np.where(z < .02, -.3, face(q, y)), -.3, -.3))(*ab(v))
    s = beast(14, ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'wood', 'cut', 'leaf', 'leaf2', 'claw', 'pom'], head, (.195, 1.340, .098), 0, hm, lambda v: .95 - .65 * step(.0, .06, np.where(v[:, 2] > .02, face(np.abs(v[:, 0]), v[:, 1]), -.3)), bf=1., arms=(.400, .840, 0), k=1.0, pads=False, bm=no, brow=(.190, 1.500, .062, .020), nose=(1.225, (.080, .056, .050)), mouth=[1.095, .30, 1.15, 1.35, 0], cheek=[.33, 1.14, .10, .07], cheekUp=[.29, 1.09, .14, .09])
    # Радужный колпак с помпоном
    P = curve([(0, 1.60, -.03), (.02, 1.84, -.05), (.16, 2.04, -.03), (.42, 2.08, .04), (.64, 1.90, .12), (.72, 1.64, .18)], 16); R = np.interp(np.linspace(0, 1, 16), [0, .3, .6, 1], [.470, .345, .200, .060]); hat = lambda p: smax(chain(p, P, R, .05), 1.560 + .06 * p[..., 2] - p[..., 1] - .6 * step(.40, .56, p[..., 0]), .03); Q = curve(P, 90); u = np.linspace(0, 1, 90)
    par = lambda c: u[np.sqrt(((c[:, None] - Q[None]) ** 2).sum(-1)).argmin(1)] * 11 + .0; bands(s, hat, (-.62, 1.46, -.62), (.94, 2.46, .56), .022, ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], par, s.head)
    s.shape(lambda p: np.sqrt(((np.sqrt((p[..., 0] / .490) ** 2 + ((p[..., 2] + .02) / .455) ** 2) - 1) * .455) ** 2 + ((p[..., 1] - 1.600 - .06 * p[..., 2])) ** 2) - .066, (-.62, 1.46, -.60), (.62, 1.74, .56), .020, 'r5', s.head, -.12)
    E = P[-1] + V(.01, -.10, .01); s.skin(lambda p: ell(p, E, V(.115, .115, .115)), E - .17, E + .17, .018, s.head, lambda v: (-.3, .3, -.3, -.3), 1., 0)
    # Ветка, за которую он держится
    W = curve([(-.60, -.10, .30), (-.63, .50, .36), (-.60, 1.05, .38), (-.66, 1.55, .34), (-.62, 1.98, .30)], 40); s.put(tube(W, .100 + .010 * np.sin(np.linspace(0, 30, 40)), 16), 'wood', s.chest, .05); s.put(sphere(W[-1], V(.092, .022, .092), 16, 8), 'cut', s.chest, .1); s.put(tube(curve([W[30], W[30] + V(-.16, .14, .02), W[30] + V(-.24, .32, .02)], 10), np.linspace(.050, .026, 10), 9), 'wood', s.chest, .05)
    for c, d, l, k in ((W[30] + V(-.24, .32, .02), (-.5, 1, .2), .26, 'leaf'), (W[30] + V(-.20, .24, .03), (-1, .25, .3), .24, 'leaf2'), (W[38] + V(.07, -.05, .06), (.9, .7, .3), .24, 'leaf'), (W[27] + V(.08, .0, .06), (1, .35, .5), .20, 'leaf2'), (W[34] + V(-.08, .06, .04), (-1, .7, .2), .22, 'leaf')): s.put(leaf(c, d, (0, .2, 1), l, .080, .2), k, s.chest, .3)
    return done(s, base='#96735a', dark='#5a4031', light='#f3e0c4', iris='#5a3417', brow='#6d5040', lid='#7a5c48', nose='#3a2620', wood='#8a5a32', cut='#e0b880', leaf='#6cc23a', leaf2='#3f9a30', claw='#e8dcc4', pom='#ffffff', belly='#fff6e8', **RAIN)

def monkey():
    SK, JAW, MUZ = (V(0, 1.40, 0), V(.480, .440, .420)), (V(0, 1.19, .05), V(.430, .250, .370)), (V(0, 1.130, .28), V(.300, .180, .235)); ear, inn = flatear((.590, 1.320, -.02), (.175, .195, .075), (0, 20, -4), .66)
    tuft = lambda p: np.min([cap(p, V(x * .3, 1.76, .02), V(x, y, z), .090, .016) for x, y, z in ((-.15, 1.98, .06), (.0, 2.04, .05), (.15, 1.97, .06), (.26, 1.87, .06))], 0)
    def head(p): d = smin(smin(ell(p, *SK), ell(p, *JAW), .15), ell(p, *MUZ), .09); return smin(smin(d, tuft(p), .05), ear(mirror(p)), .03)
    face = lambda q, y: smin(smax(smax(disc2(q, y, (.180, 1.390), (.245, .230)), disc2(q, y, (0, 1.130), (.385, .240)), .08), disc2(q, y, (0, 1.28), (.28, .2)), .1), 9 + 0 * q, .01) * .3
    hm = lambda v: (lambda q, y, z: (-.3, np.where(ear(mirror(v)) < .012, .3 * (z > -.06) - .15, np.where(z < .04, -.3, face(q, y))), -.3, -.3))(*ab(v))
    TP = curve([(.10, .22, -.28), (.50, .26, -.34), (.84, .50, -.32), (.92, .86, -.28), (.72, 1.02, -.26), (.60, .86, -.26), (.72, .74, -.25)], 24); TR = np.linspace(.105, .055, 24); tail = lambda p: chain(p, TP, TR, .02)
    s = beast(15, ['ear', 'ban', 'ban2', 'tip', 'ink'], head, (.180, 1.375, .118), 0, hm, lambda v: .75 * step(.05, -.10, np.where(v[:, 2] > .04, face(np.abs(v[:, 0]), v[:, 1]), -.3)) * step(.0, .04, ear(mirror(v))), bf=.75, bm=lambda v: (-.3, np.where(tail(v) < .02, -.3, bell(v, .28, .42, .56)), -.3, -.3), extra=lambda p, d: np.minimum(d, tail(p)), bbox=((-.62, .0, -.56), (1.10, 1.36, .62)), arms=(.370, .845, 0), glove=.47, brow=(.185, 1.580, .070, .022), nose=(1.225, (.050, .034, .034)), mouth=[1.080, .32, 1.14, 1.25, 0], cheek=[.32, 1.17, .10, .07], cheekUp=[.28, 1.11, .15, .09])
    earplate(s, inn, (.40, 1.12, -.12), (.80, 1.54, .12))
    B = curve([(-.42, 1.26, .56), (-.60, 1.08, .60), (-.62, .82, .62), (-.48, .58, .62), (-.24, .44, .60)], 30); L = np.linspace(0, 1, 30); s.put(tube(B, np.interp(L, [0, .12, .5, .88, 1], [.030, .085, .118, .085, .034]), 12), 'ban', s.chest, .35, 'ban2', lambda v: .010 - np.abs(np.sin((np.arctan2(v[:, 0] + .5, v[:, 2] - .6)) * 2.5)) * .05); s.put(tube([B[0] - V(-.0, .015, 0), B[0] + V(.055, .075, -.01)], [.036, .030], 9), 'tip', s.chest, .2); s.put(sphere(B[-1], np.full(3, .036), 12, 8), 'tip', s.chest, .2)
    return done(s, base='#8a5230', dark='#5c3319', light='#ffd9b8', iris='#a3651c', brow='#5c3319', lid='#f0c4a0', nose='#6a3d24', ear='#ffb9a4', ban='#ffd83a', ban2='#f0b81f', tip='#6a4a1e')

def bowsnake():
    SK, MZ, JAW = (V(0, 1.42, -.02), V(.450, .360, .420)), (V(0, 1.215, .25), V(.355, .205, .350)), (V(0, 1.18, .0), V(.430, .235, .390)); hd = lambda p: smin(smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13), ell(mirror(p), V(.235, 1.500, .20), V(.165, .160, .170)), .08)
    P = spread(64, (0, 1.40, -.04), (.47, .42, .44), 5, lambda P: (P[:, 2] < .12) | (P[:, 1] > 1.56)); CP = [V(np.cos(a) * .60, .60 + .04 * np.sin(i * 2.), np.sin(a) * .60) for i, a in enumerate(np.linspace(.1, 3.04, 8))]
    sp = lambda v, c: np.max([(.085 if i % 2 else .060) - np.sqrt((((v - q) * V(1, 1.25, 1)) ** 2).sum(1)) for i, q in enumerate(CP)], 0) if c else np.max([.052 - np.sqrt((np.abs(v[:, 0]) - x) ** 2 + (v[:, 1] - y) ** 2) for x, y in ((.25, .86), (.27, .68))], 0)
    hm = lambda v: (np.max([.060 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2., np.where(v[:, 2] < -.1, -.3, (1.120 + .05 * step(.1, .4, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = snake(16, ['bow', 'bow2', 'dot'], 0, sp, eye=(.235, 1.480, .136), head=hd, hm=hm, mouth=[1.115, .26, 1.18, 1.65, 0], cheek=[.38, 1.22, .10, .06], cheekUp=[.35, 1.17, .14, .08], brow=(.240, 1.695, .070, .020)); nostrils(s, .080, 1.300, .020); fork(s, 1.112, l=.20, x=.0)
    K = V(0, .850, .345)      # бантик в горошек
    for k in (-1, 1):
        c = K + V(k * .185, .010, .0); f = lambda p: smax(ell(rot(p, K, (0, 0, k * 6)), c, V(.200, .150, .085)), -ell(p, c + V(k * .17, 0, .03), V(.05, .05, .05)) - 9., .01); s.shape(f, c - .26, c + .26, .016, 'bow', s.chest, .15)
        for x, y in ((.10, .055), (.215, .085), (.165, -.035), (.275, .0), (.235, -.085), (.32, .08), (.095, -.075)): q = seat(lambda p: f(p), k * x, K[1] + y, 1e-3); m = grad(f, q[None])[0]; u, w, m = frame(m); v, nn, t, d = sphere(V(0, 0, 0), V(1, 1, 1), 12, 8); s.put((v @ np.stack([u * .024, w * .024, m * .006]) + q, flat_rows(nn @ np.stack([u, w, m * 4])), t), 'dot', s.chest, .1)
    s.put(sphere(K + V(0, 0, .055), V(.070, .075, .055), 18, 12), 'bow2', s.chest, .2); return done(s, base='#6cbf2e', dark='#3c8420', light='#f2efac', belly='#f2efac', iris='#e8b81a', brow='#3c8420', lid='#7fcd42', bow='#e8283c', bow2='#c4182e', dot='#ffffff')

def zebra():
    ear, inn = flatear((.330, 1.830, -.06), (.100, .205, .070), (0, 14, -14), .62); MZ = (V(0, 1.055, .30), V(.265, .205, .265))
    mane = lambda p: np.min([ell(p, V(0, 1.86 + .06 * np.sin(i * 2.1), .20 - .13 * i), V(.085, .150, .085)) for i in range(6)], 0); locks = lambda p: np.minimum(cap(p, V(-.01, 1.86, .24), V(-.10, 1.66, .43), .085, .022), cap(p, V(.03, 1.86, .24), V(.07, 1.64, .43), .080, .022))
    def hm(v): q, y, z = ab(v); mz = disc2(q, y, (0, 1.045), (.290, .185)) * .25; m = np.minimum(mane(v), locks(v)) < .02; st = np.sin(np.where(y > 1.54, q * 34 + 1.2, (y * 40 + q * 20 - 14 * q * q))) * .3 - .03; ring_ = disc2(q, y, (.215, 1.400), (.165, .155)) * .3; e = ear(mirror(v)) < .012; return np.where(m, np.sin(z * 24 + 2) * .3 + .1, np.where(e, np.where(z > -.06, -.3, (y - 1.92) * .8), np.where((z > .05) & (ring_ > 0), -.3, np.where((z > .05) & (mz > 0), mz, st * (1 - .9 * step(.12, .02, q) * (y < 1.5)))))), -.3, -.3, -.3
    s = ungulate(17, ['band', 'pad', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'mic'], (V(0, 1.42, -.01), V(.450, .420, .420)), (V(0, 1.21, .06), V(.390, .270, .370)), MZ, ear, hm, (.205, 1.400, .120), (.095, 1.125, .034), 0, lambda p, d: smin(smin(d, mane(p), .03), locks(p), .03), hf=lambda v: np.where(np.minimum(mane(v), locks(v)) < .03, .9, .35), bf=.4, bm=lambda v: (np.sin(v[:, 1] * 38 + 5 * np.abs(v[:, 0])) * 1.2 - .1, -.3, -.3, -.3), arms=(.380, .845, 0), glove=.50, pads=False, brow=(.215, 1.580, .070, .022), mouth=[.970, .32, 1.05, 1.15, 0], cheek=[.35, 1.22, .10, .08], cheekUp=[.28, 1.13, .15, .10], h=.0225, box=((-.72, .80, -.62), (.72, 2.16, .74)))
    earplate(s, inn, (.18, 1.62, -.16), (.50, 2.06, .10))
    a = np.linspace(-1.42, 1.42, 40); s.put(tube(np.stack([np.sin(a) * .560, 1.38 + np.cos(a) * .600, a * 0 - .02], -1), .044, 12), 'band', s.head, .5)      # наушники
    for k in (-1, 1):
        C = V(k * .530, 1.36, .02); th = np.radians(38); M = np.array([[k * np.cos(th), 0, np.sin(th)], [0, 1, 0], [-np.sin(th), 0, k * np.cos(th)]]); tl = lambda q: (q[0] @ M + C, q[1] @ M, q[2] if k > 0 else q[2])      # чашка развёрнута к зрителю
        s.put(tl(sphere((-.040, 0, 0), V(.085, .205, .195), 24, 16)), 'pad', s.head, -.1); s.put(tl(sphere((.035, 0, 0), V(.055, .200, .200), 26, 16)), 'band', s.head, .5)
        for i, r in enumerate((.180, .152, .124, .096, .068, .040)): t = np.linspace(0, 2 * np.pi, 40, endpoint=False); s.put(tl(tube(np.stack([t * 0 + .062 + .009 * i, np.sin(t) * r, np.cos(t) * r], -1), .022, 10, True)), 'r' + str(i + 1), s.head, .5)
        s.put(tl(sphere((.112, 0, 0), V(.022, .032, .032), 14, 10)), 'band', s.head, .5)
    return done(s, base='#fdfbf8', dark='#2c2a33', light='#ffffff', iris='#7a4a22', nose='#2c2a33', ear='#f3b9b4', nos='#15131a', band='#f04fa8', pad='#3a3550', mic='#2c2a33', lid='#e6e2ea', **RAIN)

def giraffe():
    ear, inn = flatear((.600, 1.520, -.06), (.215, .098, .070), (4, -10, 14), .64); MZ = (V(0, 1.080, .32), V(.265, .185, .255)); oss = lambda q: smin(cap(q, V(.150, 1.76, -.04), V(.185, 2.02, -.05), .056, .046), ell(q, V(.190, 2.060, -.05), V(.076, .072, .076)), .02); tuft = lambda p: np.min([cap(p, V(x * .3, 1.76, .06), V(x, y, z), .085, .018) for x, y, z in ((-.12, 1.90, .20), (.02, 1.93, .22), (.14, 1.88, .20))], 0); NK = [V(0, 1.16, -.10), V(0, .80, -.10), V(0, .30, -.04)]; neck = lambda p: chain(p, NK, [.270, .285, .360], .06)
    g = np.random.default_rng(5); SP = spread(70, (0, .74, -.08), (.31, .62, .31), 5); HP = spread(60, (0, 1.42, -.02), (.46, .42, .42), 8, lambda P: (P[:, 2] < .10) | ((P[:, 1] > 1.62) & (np.abs(P[:, 0]) > .10)))
    def cells(v, P, r): d = np.sort(np.sqrt(((v[:, None] - P[None]) ** 2).sum(-1)), 1); return np.minimum((d[:, 1] - d[:, 0]) - .030, r - d[:, 0]) * 1.4
    def hm(v): q, y, z = ab(v); mz = np.where(z < .05, -.3, disc2(q, y, (0, 1.075), (.300, .175)) * .25); o = oss(mirror(v)) < .015; e = ear(mirror(v)) < .012; return np.where(o, (y - 1.985) * 2., np.where(tuft(v) < .02, .3, np.where(e, -.3, cells(v, HP, .070)))), np.where(e | o, -.3, mz), -.3, -.3
    s = ungulate(18, ['band', 'band2', 'dot'], (V(0, 1.43, -.01), V(.440, .400, .410)), (V(0, 1.23, .06), V(.370, .255, .360)), MZ, ear, hm, (.210, 1.415, .122), (.090, 1.165, .030), 0, lambda p, d: smin(smin(d, oss(mirror(p)), .04), tuft(p), .04), lambda p, d: smin(d, neck(p), .08), hf=lambda v: np.where(tuft(v) < .03, .8, .30), bf=.30, bm=lambda v: (cells(v, SP, .110) * 5, -.3, -.3, -.3), torso=((V(0, .20, -.02), V(.440, .30, .36)), (V(0, .50, -.05), V(.300, .30, .29))), bbox=((-.62, -.14, -.56), (.62, 1.44, .56)), arms=None, brow=(.215, 1.610, .068, .020), mouth=[1.000, .32, 1.06, 1.15, 0], cheek=[.34, 1.24, .10, .07], cheekUp=[.28, 1.16, .15, .09], h=.0225, box=((-.92, .84, -.56), (.92, 2.20, .72)))
    earplate(s, inn, (.36, 1.38, -.18), (.86, 1.70, .12)); lashes(s, .122, l=.085)
    # Платочек на шее: валик, узел сбоку, уголок в горошек
    ro = lambda p: np.sqrt(((np.sqrt((p[..., 0] / .325) ** 2 + ((p[..., 2] + .06) / .325) ** 2) - 1) * .325) ** 2 + ((p[..., 1] - .690 + .16 * p[..., 2]) * .8) ** 2) - .062 - .010 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 14); s.shape(ro, (-.46, .50, -.50), (.46, .86, .40), .018, 'band', s.chest, -.05)
    tri = lambda p: smax(np.abs(p[..., 2] - .300 + .55 * p[..., 0] ** 2 + .10 * (.62 - p[..., 1])) - .022, np.maximum(np.abs(p[..., 0]) * .82 - (p[..., 1] - .24) * .68, p[..., 1] - .66), .02)
    s.shape(tri, (-.46, .20, .10), (.46, .72, .42), .016, 'band', s.chest, -.05, 'dot', lambda v: np.max([.024 - np.sqrt((v[:, 0] - x) ** 2 + (v[:, 1] - y) ** 2) for x, y in ((0, .36), (-.10, .48), (.11, .47), (0, .57), (-.22, .59), (.22, .58))], 0) * 2)
    K = V(.300, .690, .170); s.shape(lambda p: smin(ell(p, K, V(.075, .070, .070)), np.minimum(cap(p, K, K + V(.17, .09, .02), .035, .060), cap(p, K, K + V(.16, -.10, .03), .035, .055)), .03), K - .28, K + .30, .015, 'band', s.chest, -.05)
    return done(s, base='#ffc552', dark='#a5601f', light='#fff0cf', iris='#7a4416', nose='#6a3d1c', ear='#ffd9b0', nos='#7a4a28', brow='#7a4416', lid='#f0b244', band='#f0672a', band2='#d94f18', dot='#fff3e0', blush='#ff9a6a')

def elephant():
    ear, inn = flatear((.700, 1.380, -.10), (.370, .410, .075), (4, 22, -6), .76)
    tuft = lambda p: np.min([cap(p, V(x * .3, 1.86, .06), V(x, y, z), .050, .012) for x, y, z in ((-.12, 2.05, .10), (.0, 2.10, .08), (.12, 2.04, .10))], 0)
    TK = curve([(0, 1.300, .34), (.04, 1.160, .52), (.20, 1.030, .66), (.44, 1.010, .70), (.64, 1.130, .66), (.70, 1.330, .62), (.64, 1.500, .62)], 24); TR = np.interp(np.linspace(0, 1, 24), [0, .3, .7, 1], [.165, .135, .105, .085]) * (1 + .035 * np.sin(np.arange(24) * 2.6)); trunk = lambda p: chain(p, TK, TR, .03); idx = lambda v: np.sqrt(((v[:, None] - TK[None]) ** 2).sum(-1)).argmin(1)
    hd = lambda p: smin(smin(smin(ell(p, V(0, 1.44, -.03), V(.500, .440, .430)), ell(p, V(0, 1.18, .05), V(.460, .260, .380)), .16), tuft(p), .04), ear(mirror(p)), .05); head = lambda p: smin(hd(p), trunk(p), .08)
    hm = lambda v: (-.3, -.3, -.3, -.3)
    s = beast(19, ['ear', 'pet1', 'pet2', 'mid', 'stem', 'leaf', 'ink', 'nail'], head, (.225, 1.405, .118), 0, hm, 0., bf=0., skin=[.14, 14], pattern=0, box=((-1.14, .80, -.56), (1.14, 2.18, .90)), arms=(.430, .830, 0), k=1.10, pads=False, h=.024, bm=lambda v: (-.3, bell(v, .32, .42, .56), -.3, -.3), torso=((V(0, .45, .02), V(.560, .460, .450)), (V(0, .790, 0), V(.460, .33, .35))), bbox=((-.68, -.04, -.58), (.68, 1.36, .64)), brow=(.230, 1.590, .074, .024), mouth=[1.035, .24, 1.09, 1.25, 0], cheek=[.38, 1.21, .11, .08], cheekUp=[.33, 1.15, .15, .10])
    earplate(s, inn, (.30, .92, -.34), (1.12, 1.84, .14))
    # Цветок в хоботе
    b = TK[-1]; c = b + V(-.06, .34, .06); s.put(tube(curve([b + V(0, -.05, 0), b + V(.02, .12, .02), c], 12), .020, 9), 'stem', s.head, .2); s.put(leaf(b + V(.01, .12, .02), (.9, .7, .2), (0, .2, 1), .18, .055, .2), 'leaf', s.head, .3); n = flat(V(-.15, .10, 1)); u, w, m = frame(n)
    for i in range(6): a = i * np.pi / 3 + .2; d = u * np.sin(a) + w * np.cos(a); s.put(sphere(V(0, 0, 0), V(1, 1, 1), 18, 12) and (lambda q: (q[0] @ np.stack([np.cross(m, d) * .072, d * .098, m * .028]) + c + d * .115, flat_rows(q[1] @ np.stack([np.cross(m, d) / .072, d / .098, m / .028])), q[2]))(sphere(V(0, 0, 0), V(1, 1, 1), 18, 12)), 'pet1' if i % 2 else 'pet2', s.head, .3)
    s.put(sphere(c + m * .020, np.full(3, .058), 18, 12), 'mid', s.head, .3); return done(s, base='#9aa6bd', dark='#6d7892', light='#c9d1de', ear='#f6aab8', belly='#b9c3d4', iris='#3f8fe0', brow='#5d6880', lid='#aab5ca', pet1='#ff6fa8', pet2='#ff8fbf', mid='#ffd23a', stem='#4a9a34', leaf='#5fb83e', nail='#f3efe8', blush='#ff8fa8')

FOES = {12: frog, 14: sloth, 15: monkey, 16: bowsnake, 17: zebra, 18: giraffe, 19: elephant}
