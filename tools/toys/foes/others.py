# Боссы, непохожие ни на кого: кракен, пришелец, пчела, рыба глубин, хрусталь, робот, луна
from foes.props import *

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', blush='#ff8fa8', nose='#2a1c18')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))
SM = dict(hf=0., bf=0., pads=False, skin=[.36, 26])

def kraken():
    head = lambda p: smin(smin(ell(p, V(0, 1.56, -.02), V(.400, .520, .380)), ell(p, V(0, 1.18, .02), V(.470, .300, .410)), .16), smax(ell(mirror(p), V(.400, 1.800, -.08), V(.260, .200, .075)), -9. + 0 * p[..., 0], .01), .07)
    # Щупальца: крайние подняты и закручены
    T = [([(.20, .84, .10), (.52, .80, .16), (.84, .92, .14), (1.00, 1.20, .10), (.88, 1.42, .08), (.70, 1.36, .10), (.72, 1.20, .12), (.82, 1.20, .13)], .150), ([(.18, .74, .22), (.40, .58, .42), (.70, .58, .48), (.90, .76, .42), (.84, .96, .38), (.68, .94, .38), (.70, .82, .40)], .140), ([(.10, .66, .28), (.14, .38, .52), (.34, .16, .66), (.60, .10, .66), (.66, .28, .64), (.54, .32, .63)], .135)]; TT = []
    for P, r in T:
        for k in (-1, 1): Q = curve([V(k * (1 if i else 1), 1, 1) * V(*q) for i, q in enumerate(P)], 22); TT.append((Q, np.interp(np.linspace(0, 1, 22), [0, .5, 1], [r, r * .66, r * .22])))
    def ex(p, d):
        for Q, R in TT: d = smin(d, chain(p, Q, R, .01), .05)
        return d
    P = spread(70, (0, 1.56, -.02), (.40, .52, .38), 4, lambda P: (P[:, 1] > 1.55)); hm = lambda v: (np.max([.030 * (1 + .5 * np.sin(i * 7)) - np.sqrt(((v - c) ** 2).sum(1)) for i, c in enumerate(P)], 0) * 1.5, -.3, -.3, np.where((v[:, 2] > .05) & (v[:, 1] < 1.25), .02, -.3) * 0 - .3)
    s = beast(30, ['hat', 'gold', 'cream', 'ink', 'red', 'suck'], head, (.200, 1.260, .130), 0, hm, box=((-.74, .80, -.52), (.74, 2.14, .54)), torso=((V(0, .56, .04), V(.360, .300, .320)), (V(0, .80, .02), V(.360, .28, .32))), extra=ex, bbox=((-1.20, -.06, -.40), (1.20, 1.56, .86)), bm=lambda v: (-.3, -.3, -.3, -.3), arms=None, brow=(.205, 1.455, .080, .024), mouth=[1.060, .28, 1.12, .95, 0], cheek=[.34, 1.10, .10, .07], cheekUp=[.31, 1.05, .14, .09], **SM)
    for Q, R in TT:      # присоски по внутренней стороне завитка
        c = Q[-5:].mean(0)
        for i in range(6, 21, 2): d = c - Q[i]; d = flat(d * V(1, 1, 0) + V(0, 0, .75 * np.linalg.norm(d))); q = Q[i] + d * R[i] * .92; u, w, m = frame(d); rr = R[i] * .42; a = np.linspace(0, 2 * np.pi, 14, endpoint=False); s.put(tube(q + (np.sin(a)[:, None] * u + np.cos(a)[:, None] * w) * rr * .75, rr * .38, 7, True), 'suck', s.chest, .3)
    s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.56, -.02), V(.425, .545, .405))) - .024, np.abs(p[..., 1] - 1.915) - .055, .02), (-.52, 1.80, -.50), (.52, 2.02, .48), .018, 'red', s.head, -.1); tricorn(s, .74, (0, 1.945, .0))
    return done(s, base='#8a4fd0', dark='#6a34ac', light='#c79bf0', iris='#3f6fe8', brow='#4a2288', lid='#9c64de', hat='#33254f', cream='#fbf1de', red='#cf2430', suck='#f0b6dc')

def ufo():
    SK, JAW = (V(0, 1.44, 0), V(.430, .420, .400)), (V(0, 1.20, .04), V(.310, .250, .320)); head = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .16), chain(mirror(p) * V(1, 1, 1.5), [V(.36, 1.36, 0), V(.52, 1.42, -.02), V(.66, 1.56, -.06)], [.100, .075, .012], .04), .04)
    s = beast(50, ['navy', 'white', 'gold', 'steel', 'steel2', 'lamp', 'ink', 'hole', 'ant'], head, (.225, 1.365, .108), 0, None, box=((-.78, .86, -.50), (.78, 1.98, .50)), arms=None, torso=((V(0, .44, .0), V(.420, .420, .360)), (V(0, .78, 0), V(.360, .30, .30))), brow=None, mouth=[1.105, .24, 1.16, .95, 0], cheek=[.28, 1.18, .08, .06], cheekUp=[.25, 1.13, .12, .08], **SM)
    c = seat(head, 0, 1.560, .120); s.eye(c, .120, s.head, 0, 0, 6)      # третий глаз
    for k in (-1, 1): P = curve([(k * .24, 1.74, .02), (k * .34, 1.92, .02), (k * .44, 2.06, .06)], 12); s.put(tube(P, .024, 9), 'ant', s.head, .3); s.put(sphere(P[-1], np.full(3, .062), 16, 12), 'ant', s.head, .6)
    # Капитанская фуражка
    cc = V(0, 1.775, .0); f = lambda p: (lambda q: smin(smax(ell(q, V(0, .125, -.03), V(.350, .125, .330)), .055 - q[..., 1], .03), cyl(q, (0, .045, 0), .250, .240, .060, .02), .03))(rot(p, cc, (-8, 0, 0)) - cc)
    s.shape(f, (-.42, 1.68, -.44), (.42, 2.10, .42), .017, 'white', s.head, .1, 'navy', lambda v: (cc[1] + .085 + .14 * v[:, 2] - v[:, 1]) * 2.); s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.755, .235), V(.215, .060, .185))) - .012, .195 - p[..., 2], .01), (-.28, 1.66, .12), (.28, 1.86, .48), .013, 'ink', s.head, .8)
    star(s, (0, 1.885, .315), .062, (0, .1, 1), 'gold', s.head, .24, .9); g = s.sdf['body']; at = lambda x, y, d: seat(g, x, y, 1e-3) + V(0, 0, d)
    s.shape(lambda p: smax(g(p) - .030, p[..., 1] - 1.0, .02), (-.50, .30, -.44), (.50, 1.05, .44), .021, 'white', s.chest, .05, 'navy', lambda v: .10 - np.abs(v[:, 0]) - .0)
    for k in (-1, 1): s.put(leaf((k * .05, 1.00, .27), (k * .9, -.55, .2), (k * .2, .3, 1), .26, .085, .05), 'gold', s.chest, .5); s.put(sphere((k * .355, .92, .0), V(.120, .040, .120), 16, 10), 'gold', s.chest, .8)
    for y in (.78, .64): gem(s, at(0, y, .045), .026, (0, 0, 1), 'gold', s.chest)
    # Тарелка: пришелец по пояс в люке
    D = lambda p: np.hypot(p[..., 0], p[..., 2]); prof = lambda p: smax(smin(np.sqrt((D(p) / 1.10) ** 2 + ((p[..., 1] - .66) / .190) ** 2) * .190 - .190, np.sqrt((D(p) / .66) ** 2 + ((p[..., 1] - .77) / .165) ** 2) * .165 - .165, .04), -(np.sqrt((D(p) / .505) ** 2 + ((p[..., 1] - 1.00) / .22) ** 2) * .22 - .22), .02)
    s.shape(prof, (-1.18, .42, -1.18), (1.18, 1.0, 1.18), .032, 'steel', s.hips, .85, 'steel2', lambda v: np.where(np.hypot(v[:, 0], v[:, 2]) < .50, .3, .035 - np.abs(np.hypot(v[:, 0], v[:, 2]) - .74))); s.put(oring((0, .895, 0), .520, .520, .034), 'gold', s.hips, .9)
    for a in np.linspace(-90, 90, 9): t = np.radians(a); s.put(sphere((np.sin(t) * .900, .765, np.cos(t) * .900), V(.080, .052, .080), 16, 10), 'lamp', s.hips, 1.); 
    return done(s, base='#2fae88', dark='#1d7f66', light='#8fe6c4', iris='#4a5fe8', brow='#1d7f66', lid='#43c29b', navy='#28407c', white='#f7f8fc', steel='#9fb0c8', steel2='#5c6d8a', lamp='#ffd84a', ant='#5fe0b4', hole='#2b3550')

def bee():
    SK, JAW = (V(0, 1.38, 0), V(.480, .430, .420)), (V(0, 1.18, .05), V(.420, .250, .370)); head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .15)
    def hm(v): q, y, z = ab(v); face = smin(smax(disc2(q, y, (.200, 1.350), (.260, .260)), disc2(q, y, (0, 1.180), (.390, .260)), .10), (z - .02) * 3, .05); return np.where(face > 0, -.3, .3), -.3, -.3, -.3
    s = beast(110, ['blk', 'wing', 'wing2', 'gold', 'ruby', 'saph', 'honey', 'wood', 'fluff'], head, (.190, 1.360, .124), 0, hm, .5, bf=.7, torso=((V(0, .42, .02), V(.480, .440, .430)), (V(0, .76, 0), V(.370, .30, .31))), bm=lambda v: (np.sin((v[:, 1] - .02) * 21) * .3, -.3, -.3, -.3), bbox=((-.60, -.06, -.52), (.60, 1.30, .56)), arms=(.330, .800, .04), k=.62, L=(.27, .27), glove=-1, pads=False, brow=(.200, 1.565, .070, .020), mouth=[1.120, .28, 1.17, 1.10, 0], cheek=[.33, 1.20, .10, .07], cheekUp=[.30, 1.15, .14, .09]); lashes(s, .124, l=.090)
    s.put(sphere((0, 1.232, s.on(0, 1.232)[2] + .012), V(.050, .036, .036), 16, 12), 'blk', s.head, .7)
    for k in (-1, 1): P = curve([(k * .20, 1.74, .06), (k * .34, 1.95, .08), (k * .52, 2.02, .16)], 14); s.put(tube(P, .026, 9), 'blk', s.head, .3); s.put(sphere(P[-1], np.full(3, .066), 16, 12), 'blk', s.head, .5)
    wool = lambda f, lo, hi: s.skin(f, lo, hi, .022, s.chest, lambda v: (-.3, .3, -.3, -.3), 1., 0)
    wool(lambda p: np.sqrt(((np.sqrt((p[..., 0] / .36) ** 2 + (p[..., 2] / .33) ** 2) - 1) * .33) ** 2 + (p[..., 1] - .93 + .22 * p[..., 2]) ** 2) - .135 - .018 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 11), (-.60, .60, -.58), (.60, 1.22, .58))
    for k in (-1, 1):      # крылья с жилками
        for d, l, w, c, o in (((.80, .80, -.25), .92, .235, 'wing', .92), ((1., .10, -.25), .70, .190, 'wing2', .84)):
            p0 = V(k * .20, o, -.30); D = flat(V(k * d[0], d[1], d[2])); s.put(leaf(p0, D, (0, 0, 1), l, w, .05, 15, 1.7), c, s.chest, .7); sd = np.cross(D, Z)
            for q in (-.42, 0, .42): s.put(tube(curve([p0 + D * l * .10, p0 + D * l * .45 + sd * w * q * 1.1 + V(0, 0, .035), p0 + D * l * .86 + sd * w * q * 1.0 + V(0, 0, .022)], 10), np.linspace(.013, .006, 10), 6), 'fluff', s.chest, .4)
    X, Z0 = -.66, .44; s.put(tube([(X + .06, .30, Z0), (X, 1.02, Z0)], .030, 10), 'wood', s.chest, .3)      # ложка для мёда
    for i, r in enumerate((.072, .104, .120, .120, .104, .070)): s.put(sphere((X - .004 * i, 1.05 + .056 * i, Z0), V(r, .037, r), 20, 10), 'honey', s.chest, .8)
    s.put(tube([(X, 1.0, Z0), (X - .024, 1.36, Z0)], .046, 10), 'honey', s.chest, .8); s.put(tube([(X + .07, 1.06, Z0 + .07), (X + .075, .93, Z0 + .08), (X + .075, .86, Z0 + .08)], [.022, .030, .012], 9), 'honey', s.chest, 1.)
    crown(s, (0, 1.790, .0), .215, .250, (6, 0, 0), gems=('ruby', 'saph'), ball=.030); return done(s, base='#ffc22e', dark='#3a2618', light='#fffaf0', iris='#a5621a', brow='#3a2618', lid='#f2ab1e', blk='#3a2618', wing='#cdefff', wing2='#a9ddf7', honey='#ffab1a', wood='#a86a30', fluff='#ffffff', blush='#ff7a3a')

def abyss():
    SK, MZ, JAW = (V(0, 1.42, -.02), V(.500, .400, .440)), (V(0, 1.215, .20), V(.430, .200, .380)), (V(0, 1.16, .0), V(.480, .240, .400)); head = lambda p: smin(smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13), ell(mirror(p), V(.300, 1.560, .28), V(.150, .140, .150)), .08)
    P = spread(120, (0, 1.42, -.02), (.50, .41, .45), 7, lambda P: P[:, 1] > 1.45); g = np.random.default_rng(4)
    hm = lambda v: (np.maximum(np.where(v[:, 1] > 1.62, np.sin(v[:, 0] * 14 + np.sin(v[:, 1] * 13) * 1.6) * np.sin(v[:, 1] * 15 + v[:, 2] * 8) * .3 - .15, -.3), -.3), np.where(v[:, 2] < -.05, -.3, (1.125 - .03 * step(.05, .40, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, np.max([.013 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 3)
    s = beast(180, ['fil', 'lamp', 'gold', 'aqua', 'fin', 'fin2', 'dot'], head, (.265, 1.470, .126), 0, hm, box=((-.66, .82, -.56), (.66, 1.96, .72)), torso=((V(0, .44, .0), V(.480, .440, .420)), (V(0, .78, 0), V(.430, .33, .36))), arms=None, bm=lambda v: (np.sin(v[:, 0] * 13 + np.sin(v[:, 1] * 12)) * np.sin(v[:, 1] * 14) * .3 - .16, bell(v, .30, .46, .56), -.3, -.3), brow=(.280, 1.665, .080, .024), mouth=[1.130, .24, 1.20, 1.85, 0], cheek=[.42, 1.25, .09, .06], cheekUp=[.38, 1.19, .13, .08], **SM)
    for k in (-1, 1): z = s.on(.085, 1.335)[2]; s.put(sphere((k * .085, 1.335, z), V(.022, .016, .012), 10, 7), 'ink' if 'ink' in s.acc else 'fin2', s.head, .1)
    lashes(s, .126, l=.080)
    # Венец из светящихся щупалец: два ряда
    for j, (n, r0, L, w) in enumerate(((13, 1.0, .46, .034), (12, .94, .62, .030))):
        for i, a in enumerate(np.linspace(-122, 122, n)):
            t = np.radians(a); b = V(np.sin(t) * .46 * r0, 1.44 + np.cos(t) * .34 * r0, -.10 - .10 * j); d = V(np.sin(t), np.cos(t) * .95 + .08, 0); l = L * g.uniform(.88, 1.08); sd = V(np.cos(t), -np.sin(t), 0) * g.uniform(-.06, .06); P1 = curve([b - d * .05, b + d * l * .5 + sd, b + d * l], 12); s.put(tube(P1, np.linspace(w * 1.25, w * .55, 12), 9), 'fil', s.head, .4); s.put(sphere(P1[-1], np.full(3, .058 - .010 * j), 14, 10), 'lamp', s.head, 1.)
    for k in (-1, 1):      # плавники веером
        for i, (d, l) in enumerate((((.85, .52, .1), .50), ((1., .14, .1), .50), ((.92, -.26, .1), .44), ((.70, -.60, .1), .36))): s.put(leaf((k * .38, .80 - .02 * i, .14), (k * d[0], d[1], d[2]), (0, 0, 1), l, .098, .08, 11, 1.5), 'fin' if i % 2 else 'fin2', s.chest, .3)
        for i in range(5): s.put(sphere(seat(s.sdf['body'], k * (.335 + .025 * np.sin(i)), .92 - .13 * i, 1e-3), np.full(3, .018 + .004 * (i % 2)), 10, 7), 'dot', s.chest, .8)
    crown(s, (0, 1.775, .06), .200, .235, (6, 0, 0), gems=('aqua',), ball=.028); return done(s, base='#7d5748', dark='#553629', light='#d9b7a0', belly='#cfa890', iris='#e8940f', brow='#452a20', lid='#8f6756', fil='#c9c4ff', lamp='#fff6b0', aqua='#4fe6e0', fin='#9a8fd8', fin2='#6f62b0', dot='#fff0b8', blush='#e88a78')

def facet(c, r, n, seed=0, flatz=None):
    """Гранёная глыба: пересечение плоскостей вокруг эллипсоида; flatz — ровная грань спереди для лица"""
    i = np.arange(n) + .5; y = 1 - 2 * i / n; a = np.pi * (1 + 5 ** .5) * i + seed; q = np.sqrt(1 - y * y); N = np.stack([q * np.cos(a), y, q * np.sin(a)], -1); c, r = V(*c), V(*r); D = np.sqrt(((N * r) ** 2).sum(1))
    if flatz: ok = ~((N[:, 2] > .55)); N, D = N[ok], D[ok]; N = np.concatenate([N, [[0, 0, 1.]]]); D = np.append(D, flatz)
    return lambda p: np.max([(p - c) @ m - d for m, d in zip(N, D)], 0)
def crystalqueen():
    hs = lambda p: smax(facet((0, 1.32, 0), (.500, .470, .430), 26, .7)(p), facet((0, 1.32, 0), (.52, .50, .40), 14, 2.1)(p), .012); head = lambda p: smax(hs(p), p[..., 2] - .375, .04)
    body = facet((0, .46, 0), (.54, .60, .42), 20, 1.9); eyes = (.185, 1.360, .118)
    s = beast(230, ['c1', 'c2', 'c3', 'gold', 'ruby', 'pearl', 'glit'], head, eyes, 0, None, box=((-.62, .80, -.52), (.62, 1.86, .52)), h=.020, torso=((V(0, .30, 0), V(.30, .30, .30)), (V(0, .60, 0), V(.30, .30, .30))), extra=lambda p, d: body(p), bbox=((-.72, -.06, -.60), (.72, 1.10, .60)), arms=None, brow=(.195, 1.560, .070, .020), mouth=[1.125, .20, 1.17, .95, 0], cheek=[.30, 1.20, .09, .06], cheekUp=[.27, 1.15, .13, .08], **dict(SM, skin=[.75, 60])); lashes(s, .118, l=.085)
    for i, (x, y, z, d, l, w) in enumerate(((-.50, .46, .20, (-.42, 1, .1), .78, .150), (.52, .44, .18, (.46, 1, .1), .72, .145), (-.66, .42, .16, (-.95, 1, .1), .60, .120), (.68, .42, .14, (.98, 1, .1), .64, .125), (-.34, .26, .48, (-.34, 1, .30), .50, .110), (.36, .24, .48, (.38, 1, .30), .46, .105), (-.66, .40, .24, (-1.3, .55, .1), .50, .092), (.68, .38, .24, (1.3, .52, .1), .48, .092), (-.12, .16, .56, (-.12, 1, .30), .40, .085), (.14, .14, .56, (.16, 1, .30), .36, .080))): crystal(s, (x, y, z), d, l, w, ('c1', 'c2', 'c3')[i % 3], s.chest)
    # Корона: золотой обруч и друза
    for i, a in enumerate((0, -30, 30, -60, 60, -92, 92)): t = np.radians(a); l = (.50, .36, .36, .28, .28, .22, .22)[i]; crystal(s, (np.sin(t) * .355, 1.715, np.cos(t) * .30 - .02), (np.sin(t) * .32, 1, np.cos(t) * .06), l, (.120, .090, .090, .075, .075, .062, .062)[i], ('c2', 'c1', 'c1', 'c3', 'c3', 'c1', 'c1')[i], s.head)
    s.put(oring((0, 1.725, -.02), .405, .350, .050), 'gold', s.head, .9); [gem(s, (np.sin(t) * .458, 1.725, np.cos(t) * .400 - .02), .042 if i == 2 else .030, (np.sin(t), 0, np.cos(t)), 'ruby' if i % 2 else 'pearl', s.head) for i, t in enumerate(np.radians((-70, -35, 0, 35, 70)))]
    for x, y, r in ((-.33, 1.52, .030), (.36, 1.14, .024), (-.26, .74, .034), (.20, .60, .024), (.05, .88, .018)): f = head if y > 1. else body; star(s, seat(f, x, y, 1e-3) + V(0, 0, .010), r * 1.5, (0, 0, 1), 'glit', s.head if y > 1. else s.chest, .2, .9, 4, .30)
    return done(s, base='#b06cf0', dark='#7a3cc4', light='#e0b8ff', iris='#8a3fe0', brow='#6a2fb0', lid='#c188f6', c1='#c58af7', c2='#9a4fe6', c3='#e2b6ff', pearl='#fff3ff', glit='#ffffff', ruby='#ff4f9a')

def robot():
    box = lambda p, c, r, k: (lambda q: np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - k)(np.abs(p - V(*c)) - V(*r) + k)
    head = lambda p: smin(box(p, (0, 1.36, 0), (.470, .390, .380), .20), cyl(p, (0, 1.36, 0), .42, .36, .40, .16), .06)
    s = beast(290, ['steel', 'steel2', 'gold', 'ruby', 'red', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'panel', 'ink'], head, (.190, 1.385, .122), 0, None, box=((-.58, .84, -.50), (.58, 1.86, .50)), torso=((V(0, .40, 0), V(.30, .30, .30)), (V(0, .60, 0), V(.30, .30, .30))), extra=lambda p, d: smin(box(p, (0, .50, 0), (.480, .460, .380), .17), cyl(p, (0, 1.0, 0), .20, .20, .12, .02), .03), bbox=((-.60, -.02, -.50), (.60, 1.18, .50)), arms=(.560, .800, .02), k=.92, brow=(.200, 1.590, .085, .026), mouth=[1.130, .24, 1.18, 1.25, 0], cheek=[.34, 1.20, .08, .06], cheekUp=[.30, 1.15, .12, .08], **dict(SM, skin=[.85, 46]))
    for k in (-1, 1):
        c = s.E * V(k, 1, 1) + V(0, 0, .045); s.put(s.ring(c, .142, .030, k * 4), 'steel', s.head, .95); s.shape(lambda p: cyl(p[..., [1, 0, 2]], (1.36, k * .500, 0), .125, .125, .060, .03), (k * .500 - .09, 1.20, -.16), (k * .500 + .09, 1.52, .16), .017, 'steel', s.head, .9); s.put(sphere((k * .575, 1.36, 0), V(.045, .070, .070), 16, 12), 'ruby', s.head, .9)
        for x, y in ((.40, 1.66), (.40, 1.06)): s.put(sphere(s.on(x, y) * V(k, 1, 1), V(.026, .026, .016), 12, 8), 'steel2', s.head, .9)
    # Пульт на груди: шесть кнопок и лампочки
    s.shape(lambda p: box(p, (0, .600, .375), (.310, .215, .040), .035), (-.36, .34, .30), (.36, .86, .46), .014, 'panel', s.chest, .3); a = [(-.31, .815), (.31, .815), (.31, .385), (-.31, .385)]
    for (x0, y0), (x1, y1) in zip(a, a[1:] + a[:1]): s.put(tube([(x0, y0, .400), (x1, y1, .400)], .024, 9), 'gold', s.chest, .9); s.put(sphere((x0, y0, .400), np.full(3, .030), 10, 7), 'gold', s.chest, .9)
    for i in range(6): s.put(sphere((-.18 + .18 * (i % 3), .690 - .175 * (i // 3), .418), V(.062, .062, .036), 18, 12), 'b' + str(i + 1), s.chest, 1.)
    cape(s, 'red', gap=.40, open_=.60, top=1.02, gloss=-.08, w=1.10); ermine(s, y=.98, rx=.50, rz=.40, r=.100, gemcol='ruby', clasp='gold', spots=False)
    crown(s, (0, 1.735, .0), .270, .285, (6, 0, 0), gems=('ruby', 'b3'), ball=.032, n=5); return done(s, base='#f2b632', dark='#2a2230', light='#ffe08a', belly='#fffaf0', iris='#2f9fe8', brow='#a8740f', lid='#dba024', gold='#ffd257', steel='#aab8cc', steel2='#7d8ba3', red='#c81e34', panel='#3a4668', b1='#ff4f4f', b2='#ffb52e', b3='#4fd06a', b4='#3fa6ff', b5='#ff7ad0', b6='#8f6bff')

def moon():
    s = Rig('foe-340', ['cap', 'gold', 'star', 'ruby', 'saph', 'ink', 'lip', 'blush'], skin=[.30, 22], mouth=[.9, .9, .2, .1, 0], cheek=[9, 9, .1, .1], cheekUp=[9, 9, .1, .1], h=.024)
    C, R = V(-.02, 1.02, 0), .86; A, Q = V(.50, 1.20, 0), .665      # полумесяц: большой шар без малого
    body = lambda p: smax(ell(p, C, V(R, R, .40)), -(np.hypot(p[..., 0] - A[0], p[..., 1] - A[1]) - Q), .10); crater = lambda v: np.max([r - np.sqrt((v[:, 0] - x) ** 2 + (v[:, 1] - y) ** 2) for x, y, r in ((.18, .34, .060), (.36, .38, .036), (-.52, .52, .070), (-.36, .36, .040), (-.76, 1.10, .045))], 0) * 2
    face = lambda p: smin(body(p), ell(p, V(-.480, 1.085, .350), V(.075, .070, .085)), .05); s.skin(face, (-.96, .08, -.48), (.96, 1.96, .52), .022, s.head, lambda v: (-.3, -.3, np.maximum(crater(v), -.3), -.3), 0., 0)
    on = lambda x, y, d=.0: seat(body, x, y, 1e-3) + V(0, 0, d)
    for x in (-.690, -.290):      # закрытые глаза с ресницами
        P = curve([on(x - .115, 1.265, .006), on(x - .06, 1.212, .012), on(x, 1.195, .014), on(x + .06, 1.212, .012), on(x + .115, 1.265, .006)], 18); s.put(tube(P, .020 * np.sin(np.linspace(.35, 2.79, 18)) + .004, 10), 'ink', s.head, .3)
        for q in (3, 6, 9, 12, 15): e = P[q - 1]; t = (q - 9) / 9; s.put(tube([e, e + V(t * .05, -.045, .020), e + V(t * .10, -.066, .022)], [.012, .009, .002], 7), 'ink', s.head, .3)
        s.put(tube(curve([on(x - .10, 1.425, .006), on(x, 1.462, .010), on(x + .10, 1.425, .006)], 10), .022 * np.sin(np.linspace(.3, 2.84, 10)), 9), 'lip', s.head, .1)
    P = curve([on(-.60, .930, .006), on(-.545, .885, .010), on(-.475, .870, .012), on(-.405, .885, .010), on(-.35, .930, .006)], 18); s.put(tube(P, .017, 9), 'ink', s.head, .2)
    for x, y in ((-.735, 1.035), (-.265, 1.010)): c = on(x, y); m = grad(body, c[None])[0]; u, w, m = frame(m); v, nn, t, d = sphere(V(0, 0, 0), V(1, 1, 1), 22, 12); s.put((v @ np.stack([u * .075, w * .052, m * .010]) + c, flat_rows(nn @ np.stack([u * .1, w * .14, m])), t), 'blush', s.head, .2)
    # Ночной колпак со звёздами и звездой на кончике, корона поверх края
    B = V(-.200, 1.640, 0); ax = flat(V(.02, 1, 0)); H = curve([(-.20, 1.66, 0), (-.16, 1.92, 0), (.02, 2.12, .0), (.32, 2.16, .04), (.60, 1.98, .10), (.72, 1.70, .14)], 14); hat = lambda p: chain(p, H, np.interp(np.linspace(0, 1, 14), [0, .3, .6, 1], [.430, .330, .190, .045]), .05)
    s.shape(hat, (-.72, 1.50, -.50), (.90, 2.52, .50), .024, 'cap', s.head, -.12); e = H[-1] + V(.02, -.17, .02); s.put(tube([H[-1], e], .012, 7), 'gold', s.head, .6); star(s, e + V(0, -.10, 0), .150, (0, .05, 1), 'star', s.head, .26, .6)
    for x, y, r in ((-.12, 2.08, .062), (.10, 2.20, .050), (.30, 2.10, .046), (-.30, 2.10, .040), (.44, 2.14, .034), (.06, 2.02, .030)): p = seat(hat, x, y, 1e-3); star(s, p, r, grad(hat, p[None])[0], 'star', s.head, .24, .6)
    crown(s, (-.21, 1.640, .0), .425, .270, (5, 0, 4), gems=('saph', 'ruby'), n=8, ball=.032, flare=.10); s.drops(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .30)))
    return done(s, base='#ffcf45', dark='#c98a1a', light='#fff0b8', pink='#eeb02e', iris='#7a4a1a', cap='#2f49a8', star='#ffd84a', lip='#c98a1a', blush='#ff9f5a')

FOES = {30: kraken, 50: ufo, 110: bee, 180: abyss, 230: crystalqueen, 290: robot, 340: moon}
