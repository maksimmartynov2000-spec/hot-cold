# Боссы-звери: горилла, йети, панда, Большая Медведица, мамонт, минотавр, лось, гризли, бизон
from foes.props import *

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#241a18', tooth='#fffaf0', blush='#ff8f6a')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))

def gorilla():
    SK, JAW, RID, MUZ, LIP = (V(0, 1.46, -.05), V(.500, .490, .440)), (V(0, 1.16, .06), V(.520, .280, .400)), (V(0, 1.485, .30), V(.400, .095, .150)), (V(0, 1.130, .30), V(.355, .215, .290)), (V(0, 1.045, .36), V(.270, .120, .230))
    ear, inn = flatear((.560, 1.350, -.02), (.090, .125, .070), (0, 20, 0), .60)
    def head(p): q = mirror(p); d = smin(smin(ell(p, *SK), ell(p, *JAW), .16), ell(p, V(0, 1.80, -.10), V(.26, .20, .30)), .14); d = smin(smin(smin(d, ell(p, *RID), .08), ell(p, *MUZ), .10), ell(p, *LIP), .06); return smin(d, ear(q), .03)
    face = lambda v: (lambda q, y, z: np.where(z < .10, -.3, smax(smax(disc2(q, y, (.185, 1.400), (.255, .180)), disc2(q, y, (0, 1.110), (.400, .270)), .1), disc2(q, y, (0, 1.30), (.24, .2)), .1) * .25))(*ab(v))
    hm = lambda v: (np.where(ear(mirror(v)) < .012, -.3, -.3), np.where(ear(mirror(v)) < .012, .3, face(v)), -.3, -.3)
    s = beast(20, ['ear', 'gold', 'ruby', 'emer', 'red', 'ink'], head, (.180, 1.365, .110), 0, hm, lambda v: .62 * step(.05, -.10, face(v)), bm=lambda v: (-.3, bell(v, .34, .40, .62), -.3, -.3), bf=lambda v: .7 * step(.03, -.05, bell(v, .34, .40, .62)), arms=(.470, .850, 0), k=1.10, glove=.46, pads=False, torso=((V(0, .465, .02), V(.560, .450, .430)), (V(0, .800, 0), V(.520, .33, .36))), bbox=((-.72, .0, -.56), (.72, 1.36, .62)), brow=(.195, 1.560, .100, .032), mouth=[1.035, .34, 1.12, 1.30, 0], cheek=[.34, 1.17, .10, .08], cheekUp=[.28, 1.10, .16, .10], h=.024)
    earplate(s, inn, (.44, 1.20, -.12), (.70, 1.50, .12)); z = s.on(.07, 1.215)[2]
    s.shape(lambda p: smin(ell(mirror(p), V(.085, 1.210, z - .030), V(.085, .062, .070)), ell(p, V(0, 1.245, z - .02), V(.070, .055, .070)), .04), (-.22, 1.10, z - .14), (.22, 1.34, z + .10), .012, 'ear', s.head, .25)
    for k in (-1, 1): s.put(move(sphere((k * .080, 1.196, z + .030), V(.034, .022, .016), 14, 10), (k * .080, 1.196, z + .030), (0, 0, k * -18)), 'ink', s.head, .2)
    cape(s, 'red', gap=.22, open_=.55, top=1.05, w=1.06, gloss=-.1)
    for k in (-1, 1): gem(s, (k * .285, .905, .440), .070, (k * .3, .1, 1), 'gold', s.chest, .9)
    s.put(tube(curve([(-.26, .90, .46), (-.12, .80, .53), (0, .775, .55), (.12, .80, .53), (.26, .90, .46)], 20), .022, 10), 'gold', s.chest, .8)
    crown(s, (0, 1.905, -.03), .270, .300, (8, 0, 0), gems=('ruby', 'emer')); return done(s, base='#3d3946', dark='#25222c', light='#8d8694', belly='#746e7c', iris='#b4631c', nose='#2a2630', ear='#7f7887', brow='#1f1c25', lid='#6f6978', red='#cf2036')

def yeti():
    SK, JAW, MUZ, RID = (V(0, 1.42, -.03), V(.560, .500, .460)), (V(0, 1.18, .04), V(.600, .320, .430)), (V(0, 1.140, .33), V(.290, .170, .200)), (V(0, 1.500, .30), V(.360, .090, .150))
    head0 = lambda p: smin(smin(smin(ell(p, *SK), ell(p, *JAW), .16), ell(p, *MUZ), .10), ell(p, *RID), .08)
    face = lambda v: (lambda q, y, z: np.where(z < .12, -.3, smax(disc2(q, y, (.170, 1.380), (.235, .180)), disc2(q, y, (0, 1.130), (.310, .185)), .1) * .25))(*ab(v))
    ear, inn = flatear((.600, 1.400, -.02), (.085, .120, .070), (0, 20, 0), .6); head = lambda p: smin(head0(p), ear(mirror(p)), .03); hm = lambda v: (-.3, np.where(ear(mirror(v)) < .012, .3, face(v)), -.3, -.3)
    s = beast(70, ['ear', 'ice', 'ice2', 'tooth', 'ink'], head, (.178, 1.375, .108), 0, hm, lambda v: 1. * step(.05, -.12, face(v)), bm=no, bf=1., arms=(.470, .850, 0), k=1.12, glove=.52, pads=False, torso=((V(0, .465, .02), V(.590, .480, .450)), (V(0, .800, 0), V(.540, .34, .37))), bbox=((-.76, -.05, -.60), (.76, 1.36, .66)), mouth=[1.075, .34, 1.17, 1.15, 0], cheek=[.32, 1.17, .10, .08], cheekUp=[.27, 1.10, .16, .10], h=.025)
    for k in (-1, 1): b = s.bone('brow' + ('L' if k < 0 else 'R'), s.head, (k * .2, 1.555, .44), rz=('browT', -k), ty=('brow', .05)); s.skin(lambda p: chain(p * V(k, 1, 1), [V(.050, 1.530, .490), V(.18, 1.570, .478), V(.335, 1.530, .380)], [.040, .062, .020], .03), (min(k * .0, k * .42), 1.42, .22), (max(k * .0, k * .42), 1.70, .60), .016, b, no, .9, 0)
    z = s.on(0, 1.225)[2]; s.shape(lambda p: ell(p, V(0, 1.215, z - .02), V(.090, .060, .070)), (-.14, 1.10, z - .14), (.14, 1.32, z + .10), .012, 'ear', s.head, .35)
    fangs(s, .115, 1.075, .085, down=False, w=.026); icecrown(s, (0, 1.850, .0), .300, .340); return done(s, base='#eaf3fc', dark='#c5d8ec', light='#6fa9dc', belly='#ffffff', iris='#2c7fd0', nose='#3f7db8', ear='#5a97cf', ice='#c9f0ff', ice2='#74c6f7', lid='#5a97cf', blush='#7f9cf0')

def bearhead(ear, wide=1.):
    SK, JAW, MUZ, CHN = (V(0, 1.40, -.01), V(.570 * wide, .470, .470)), (V(0, 1.20, .04), V(.580 * wide, .280, .430)), (V(0, 1.160, .39), V(.235, .165, .205)), (V(0, 1.055, .33), V(.19, .10, .17))
    return lambda p: smin(smin(smin(smin(ell(p, *SK), ell(p, *JAW), .16), ell(p, *MUZ), .10), ell(p, *CHN), .08), ear(mirror(p)), .045)
BM = dict(nose=(1.255, (.100, .070, .060)), mouth=[1.085, .34, 1.235, 1.0, 1], cheek=[.42, 1.16, .11, .08], cheekUp=[.34, 1.09, .17, .10], torso=((V(0, .465, .02), V(.560, .470, .440)), (V(0, .790, 0), V(.470, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))

def panda():
    ear, _ = flatear((.455, 1.765, -.05), (.180, .170, .095), (0, 12, -24), .1); ear = lambda q: ell(rot(q, V(.455, 1.765, -.05), (0, 12, -24)), V(.455, 1.765, -.05), V(.178, .168, .095))
    def hm(v): q, y, z = ab(v); a = np.radians(-28); u, w = (q - .235) * np.cos(a) - (y - 1.355) * np.sin(a), (q - .235) * np.sin(a) + (y - 1.355) * np.cos(a); return np.where(ear(mirror(v)) < .015, .3, np.where(z < 0, -.3, (1 - np.sqrt((u / .165) ** 2 + (w / .205) ** 2)) * .22)), -.3, -.3, -.3
    s = beast(190, ['gold', 'emer', 'robe', 'trim', 'ruby', 'jade'], bearhead(ear), (.225, 1.370, .118), 0, hm, lambda v: .75 - .4 * step(.15, .45, v[:, 2]), bm=lambda v: (.3, -.3, -.3, -.3), bf=.6, arms=None, brow=(.225, 1.625, .070, .024), **BM)
    # Халат с запахом, золотой кант, нефритовая шпилька в короне
    robe = lambda p: smax(blend(.20, ell(p, V(0, .44, .02), V(.605, .500, .485)), ell(p, V(0, .79, 0), V(.525, .355, .385))), p[..., 1] - 1.03, .03); s.shape(robe, (-.72, -.06, -.56), (.72, 1.10, .62), .022, 'robe', s.chest, .10, 'trim', lambda v: np.sin(v[:, 0] * 21 + np.sin(v[:, 1] * 17) * 1.4) * np.sin(v[:, 1] * 21) * .5 - .36)
    for x0, x1, k in ((-.36, .22, -1), (.36, -.22, 1)):
        P = [V(x, y, seat(robe, x, y, 1e-3)[2] + .004) for x, y in ((x0, .99), (x0 * .55 + x1 * .1, .82), (x1 * .15 + x0 * .15, .60), (x1 * .6, .36), (x1, .12))]; s.put(tube(curve(P, 24) + V(0, 0, .010 if k > 0 else 0), .050, 12), 'gold', s.chest, .45); s.put(tube(curve(P, 24) + V(k * .012, .02, .034 if k > 0 else .024), .022, 10), 'emer', s.chest, .4)
    crown(s, (0, 1.835, .02), .215, .250, (6, 0, 0), gems=('emer', 'ruby'), ball=.030); s.put(tube([(-.44, 1.935, .02), (.44, 1.935, .02)], .024, 12), 'jade', s.head, .8); [s.put(sphere((k * .45, 1.935, .02), np.full(3, .046), 14, 10), 'gold', s.head, .9) for k in (-1, 1)]
    return done(s, base='#fbf8f2', dark='#2a272e', light='#ffffff', iris='#6b3f1a', nose='#1f1b20', brow='#2a272e', lid='#3a363f', robe='#1f8a4c', trim='#e6b93a', jade='#2fc48d', blush='#ffb09a')

def ursa():
    ear, inn = flatear((.445, 1.775, -.05), (.170, .165, .090), (0, 12, -24), .62); hm = lambda v: (-.3, np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.135), (.265, .185)) * .25), -.3, -.3)
    s = beast(200, ['ear', 'gold', 'star', 'line', 'saph'], bearhead(ear), (.222, 1.390, .126), 0, hm, lambda v: .6 - .3 * step(.15, .45, v[:, 2]), bm=lambda v: (-.3, bell(v, .34, .44, .56), -.3, -.3), bf=.7, arms=(.430, .850, 0), k=1.05, pads=False, brow=(.230, 1.600, .076, .024), **BM)
    earplate(s, inn, (.24, 1.58, -.12), (.66, 1.96, .18)); f = s.sdf['head']; g = s.sdf['body']; at = lambda F, x, y: (lambda p: p + grad(F, p[None])[0] * .045)(seat(F, x, y, 1e-3))
    # Созвездие: ковш Большой Медведицы на груди и звёзды по шерсти
    D = [(-.34, .845), (-.20, .800), (-.085, .735), (.035, .690), (.070, .555), (.270, .575), (.300, .725)]; P = [at(g, x, y) for x, y in D]
    for i, j in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)): s.put(tube([P[i], (P[i] + P[j]) / 2 + V(0, 0, .02), P[j]], .010, 8), 'line', s.chest, .4)
    for i, p in enumerate(P): star(s, p, .054 if i in (0, 5, 6) else .046, grad(g, p[None])[0], 'star', s.chest, .3)
    for x, y, r in ((0, 1.680, .050), (.150, 1.745, .030), (-.18, 1.725, .034), (.455, 1.46, .032), (-.47, 1.34, .036), (.50, 1.24, .030), (-.43, 1.52, .024), (.36, 1.63, .026), (-.33, 1.65, .022), (-.50, 1.18, .024)): p = at(f, x, y); star(s, p, r, grad(f, p[None])[0], 'star', s.head, .3)
    crown(s, (0, 1.835, .02), .200, .230, (6, 0, 0), gems=('saph',), ball=.028); return done(s, base='#2b56c0', dark='#16286b', light='#7fb1f5', belly='#4a86e0', iris='#2f7ff0', nose='#101a45', ear='#6f9ff0', star='#fff2b0', line='#cfe4ff', brow='#16286b', blush='#8f8cff', lid='#3a68d0')

def grizzly():
    ear, inn = flatear((.450, 1.765, -.05), (.165, .160, .090), (0, 12, -24), .62); hm = lambda v: (-.3, np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.135), (.280, .195)) * .25), -.3, -.3)
    s = beast(360, ['ear', 'gold', 'rib', 'ribw', 'medal', 'base2'], bearhead(ear), (.218, 1.385, .124), 0, hm, lambda v: .75 - .4 * step(.15, .45, v[:, 2]), bm=lambda v: (-.3, bell(v, .34, .44, .54), -.3, -.3), bf=.9, arms=(.430, .850, 0), k=1.05, brow=(.230, 1.600, .080, .028), **BM)
    earplate(s, inn, (.24, 1.58, -.12), (.66, 1.96, .18)); g = s.sdf['body']; at = lambda x, y, d=.03: seat(g, x, y, 1e-3) + V(0, 0, d)
    for k in (-1, 1):
        P = curve([at(k * .33, .98, .01), at(k * .235, .88, .045), at(k * .12, .77, .05), at(k * .02, .67, .05)], 16)
        for o, c in ((-.036, 'rib'), (0, 'ribw'), (.036, 'red2')): s.acc.append(c) if c not in s.acc else 0; s.put(tube(P + V(o, abs(o) * .3 * np.sign(o) * k, 0), .024, 10), c, s.chest, .1)
    c = at(0, .590, .055); s.shape(lambda p: smax(np.sqrt((p[..., 0] - c[0]) ** 2 + (p[..., 1] - c[1]) ** 2) - .135, np.abs(p[..., 2] - c[2]) - .030, .02), c - .18, c + .18, .014, 'medal', s.chest, .8); star(s, c + V(0, 0, .034), .085, (0, 0, 1), 'gold', s.chest, .2, .9)
    # Кубок в поднятой лапе
    X, Y, Z0 = .83, 1.17, .34; pr = lambda y: np.interp(y, [0, .035, .07, .15, .20, .30, .46, .50], [.115, .110, .040, .034, .085, .160, .180, .186]); C = V(X, Y, Z0)
    s.shape(lambda p: smax(smax(np.sqrt((p[..., 0] - X) ** 2 + (p[..., 2] - Z0) ** 2) - pr(p[..., 1] - Y), np.abs(p[..., 1] - Y - .25) - .25, .015), -ell(p, C + V(0, .54, 0), V(.150, .20, .150)), .02) * .8, C - V(.24, .04, .24), C + V(.24, .56, .24), .016, 'gold', s.chest, .95)
    for k in (-1, 1): s.put(tube(curve([C + V(k * .165, .43, 0), C + V(k * .275, .44, 0), C + V(k * .285, .32, 0), C + V(k * .15, .235, 0)], 14), .020, 9), 'gold', s.chest, .9)
    star(s, C + V(0, .335, .175), .065, (0, .1, 1), 'medal', s.chest, .2)
    return done(s, base='#94561f', dark='#4d2a12', light='#e2b074', belly='#d9a366', iris='#6b3f17', nose='#241814', ear='#d6955f', rib='#2f62d8', ribw='#f8f6f2', red2='#d8263a', medal='#ffcf3f', gold='#f2ae1c', base2='#7a4a22')

def ungulate(n, acc, SK, JAW, MZ, ear, hm, eye, nostril, nosecol, extra=None, body=None, **k):
    """Копытные: длинная морда вниз, широкий нос с ноздрями"""
    def head(p): q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .16); d = smin(d, ell(p, *MZ), .13); d = smin(d, ear(q), .05); return extra(p, d) if extra else d
    s = beast(n, ['ear', 'nos', *acc], head, eye, 0, hm, extra=body, **k); nx, ny, nr = nostril
    for m in (-1, 1): z = s.on(nx, ny)[2]; c = V(m * nx, ny, z + .002); s.put(move(sphere(c, V(nr, nr * .72, nr * .45), 16, 10), c, (0, m * 24, m * 28)), 'nos', s.head, .15)
    return s
def horn(s, P, r, col, col2=None, k0=.62, gloss=.5):
    for k in (-1, 1): Q = curve(P, 24); L = np.linspace(0, 1, 24); s.put(tube(Q * V(k, 1, 1), np.interp(L, [0, .5, 1], [r, r * .72, r * .10]), 16), col, s.head, gloss, col2 or col, lambda v: (np.sqrt(((v[:, None] - (Q * V(k, 1, 1))[None]) ** 2).sum(-1)).argmin(1) / 23 - k0) * 1.2)

def mino():
    ear, inn = flatear((.590, 1.470, -.05), (.200, .100, .070), (6, -8, -14), .66); MZ = (V(0, 1.085, .31), V(.310, .200, .270))
    fr = lambda p: np.minimum(np.minimum(cap(p, V(-.04, 1.80, .16), V(-.14, 1.66, .40), .110, .030), cap(p, V(.06, 1.82, .15), V(.06, 1.64, .43), .110, .028)), cap(p, V(.15, 1.79, .13), V(.25, 1.66, .34), .095, .024))
    hm = lambda v: (np.where(fr(v) < .015, .3, -.3), np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.075), (.345, .205)) * .25), -.3, -.3)
    s = ungulate(300, ['horn', 'tip', 'gold', 'ruby', 'yarn'], (V(0, 1.42, -.01), V(.500, .440, .430)), (V(0, 1.22, .06), V(.440, .260, .380)), MZ, ear, hm, (.215, 1.400, .122), (.115, 1.150, .040), 0, lambda p, d: smin(d, fr(p), .05), hf=lambda v: np.where(disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.075), (.345, .205)) > 0, .08, .62), bm=lambda v: (-.3, bell(v, .36, .42, .56), -.3, -.3), bf=.6, arms=(.430, .850, 0), k=1.04, glove=.50, pads=False, brow=(.225, 1.590, .076, .026), mouth=[.985, .34, 1.06, 1.05, 0], cheek=[.40, 1.24, .10, .08], cheekUp=[.32, 1.14, .16, .10], torso=((V(0, .465, .02), V(.560, .460, .430)), (V(0, .790, 0), V(.480, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))
    earplate(s, inn, (.36, 1.32, -.18), (.84, 1.62, .10)); horn(s, [(.30, 1.70, -.02), (.56, 1.76, .0), (.76, 1.92, .04), (.74, 2.16, .08)], .125, 'horn', 'tip')
    s.put(tube(curve([(-.052, 1.115, .575), (-.066, 1.045, .612), (0, 1.005, .628), (.066, 1.045, .612), (.052, 1.115, .575)], 20), .017, 10), 'gold', s.head, .95)      # кольцо в носу
    crown(s, (0, 1.850, .0), .190, .225, (4, 0, 0), gems=('ruby',), ball=.027); c = V(-.34, .70, .62)      # клубок Ариадны
    s.put(sphere(c, np.full(3, .185), 28, 20), 'yarn', s.chest, .1)
    for i, (d, r) in enumerate((((.2, .3, 1), .1), ((.8, .4, .6), .1), ((-.5, .7, .7), .1), ((.1, .9, .5), .1), ((-.8, -.1, .7), .1), ((.4, -.6, .9), .1))):
        u, w, m = frame(d); a = np.linspace(0, 2 * np.pi, 30, endpoint=False)
        for o in (-.052, -.018, .018, .052): h = np.sqrt(.190 ** 2 - o * o); s.put(tube(c + m * o * 0 + (np.cos(a)[:, None] * u + np.sin(a)[:, None] * m) * h + w * o, .0145, 6, True), 'yarn', s.chest, -.1)
    return done(s, base='#a5602c', dark='#54290f', light='#f0a28c', belly='#d9995c', iris='#7a4413', nose='#54290f', ear='#f0a28c', nos='#8a3f35', horn='#f0dcb4', tip='#7a5a3a', yarn='#d8263a', lid='#b36b34', blush='#ff8a6a')

def moose():
    ear, inn = flatear((.510, 1.590, -.08), (.210, .100, .070), (6, -8, 26), .64); fr = lambda p: np.minimum(cap(p, V(-.03, 1.76, .14), V(-.09, 1.62, .36), .095, .024), cap(p, V(.06, 1.77, .13), V(.08, 1.62, .36), .090, .022)); beard = lambda p: chain(p, [V(0, .98, .26), V(0, .84, .32), V(.0, .66, .36)], [.150, .110, .020], .05)
    hm = lambda v: (np.where((fr(v) < .015) | (beard(v) < .02), .3, -.3), np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.090), (.300, .185)) * .25), -.3, -.3)
    s = ungulate(310, ['horn', 'gold', 'ruby', 'emer', 'l1', 'l2', 'l3'], (V(0, 1.43, -.02), V(.415, .390, .400)), (V(0, 1.23, .07), V(.330, .260, .360)), (V(0, 1.100, .31), V(.275, .215, .280)), ear, hm, (.210, 1.420, .112), (.105, 1.140, .042), 0, lambda p, d: smin(smin(d, fr(p), .05), beard(p), .07), box=((-.86, .56, -.62), (.86, 2.0, .84)), hf=lambda v: np.where(beard(v) < .03, 1., .55), bm=lambda v: (-.3, -.3, -.3, -.3), bf=.9, arms=None, brow=(.215, 1.590, .066, .022), mouth=[.990, .34, 1.08, 1.0, 0], cheek=[.30, 1.26, .09, .07], cheekUp=[.26, 1.16, .14, .09], torso=((V(0, .465, .02), V(.560, .460, .430)), (V(0, .800, 0), V(.470, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))
    earplate(s, inn, (.30, 1.44, -.20), (.76, 1.76, .06))
    # Рога-лопаты
    TI = [(1.17, 1.93), (1.22, 2.07), (1.19, 2.22), (1.08, 2.34), (.93, 2.41), (.77, 2.40), (.63, 2.32)]
    def f(p):
        q = mirror(p) - V(0, 0, 0); q = q.copy(); q[..., 2] = (q[..., 2] + .04 - .10 * np.maximum(q[..., 0] - .5, 0)) ; d = chain(q, [V(.21, 1.72, .0), V(.42, 1.80, .0), V(.66, 1.86, .0)], [.078, .072, .090], .04); pl = ell(rot(q, V(.86, 2.06, 0), (0, 0, -32)), V(.86, 2.06, .0), V(.285, .205, .060)); d = smin(d, pl, .09)
        for x, y in TI: d = smin(d, cap(q, V(.86 + (x - .86) * .55, 2.06 + (y - 2.06) * .55, .0), V(x, y, .05), .062, .012), .055)
        return smin(d, cap(q, V(.44, 1.81, .0), V(.50, 1.94, .17), .046, .012), .04)
    s.shape(f, (-1.32, 1.60, -.22), (1.32, 2.52, .24), .021, 'horn', s.head, .12)
    for x, y, d, c, l in ((-1.06, 1.92, (-.1, -1, .2), 'l1', .21), (-.66, 1.84, (.1, -1, .3), 'l2', .21), (1.08, 1.92, (.2, -1, .2), 'l2', .21), (.68, 1.84, (-.2, -1, .3), 'l1', .20), (.90, 2.10, (.2, 1, .2), 'l3', .18), (-.92, 2.14, (-.4, .9, .2), 'l3', .18)): s.put(leaf((x, y, .10), d, (0, .1, 1), l, .075, .1), c, s.head, .25)
    crown(s, (0, 1.800, .0), .190, .225, (5, 0, 0), gems=('ruby', 'emer'), ball=.027); return done(s, base='#7a4826', dark='#43230f', light='#b98357', iris='#6b3a12', nose='#43230f', ear='#c99070', nos='#2f180b', horn='#c99a63', l1='#e8541f', l2='#ffab1f', l3='#c4252b', lid='#8a5530', blush='#e87a50')

def mammoth():
    ear = lambda q: smax(ell(rot(q, V(.62, 1.42, -.10), (4, 26, -8)), V(.62, 1.42, -.10), V(.250, .280, .060)), -ell(rot(q, V(.62, 1.42, -.04), (4, 26, -8)), V(.62, 1.42, -.035), V(.185, .210, .050)), .03)
    tuft = lambda p: blend(.05, ell(p, V(0, 1.86, .0), V(.330, .200, .320)), *[cap(p, V(x * .5, 1.90, .10), V(x, y, z), .110, .020) for x, y, z in ((-.26, 1.66, .34), (-.09, 1.61, .41), (.10, 1.62, .41), (.27, 1.68, .33), (.06, 2.12, .02), (-.14, 2.08, .02))])
    TK = curve([(0, 1.30, .36), (0, 1.10, .52), (0, .84, .60), (.0, .58, .63), (.07, .36, .70), (.22, .28, .78), (.35, .37, .80)], 18); TR = np.interp(np.linspace(0, 1, 18), [0, .3, .7, 1], [.185, .150, .115, .085]); trunk = lambda p: chain(p, TK, TR, .03)
    hd = lambda p: smin(smin(smin(ell(p, V(0, 1.46, -.03), V(.480, .460, .430)), ell(p, V(0, 1.20, .04), V(.460, .270, .380)), .16), tuft(p), .05), ear(mirror(p)), .05); head = lambda p: smin(hd(p), trunk(p), .08)
    hm = lambda v: (np.where(tuft(v) < .02, .3, np.where(trunk(v) < .012, (np.sin(np.sqrt(((v[:, None] - TK[None]) ** 2).sum(-1)).argmin(1) * 1.9 + 0) - .78) * .2, -.3)), np.where(ear(mirror(v)) < .012, np.where(v[:, 2] > -.10, .2, -.3), -.3), -.3, -.3)
    s = beast(240, ['tusk', 'tusk2', 'gold', 'ruby', 'saph', 'ink'], head, (.220, 1.400, .108), 0, hm, lambda v: np.where(trunk(v) < .02, .18, np.where(tuft(v) < .03, 1., .85)), box=((-.98, .14, -.62), (.98, 2.26, .98)), bm=no, bf=1., arms=(.470, .830, 0), k=1.12, glove=None, pads=False, brow=(.225, 1.580, .080, .028), torso=((V(0, .465, .02), V(.600, .480, .450)), (V(0, .800, 0), V(.520, .34, .37))), bbox=((-.76, -.05, -.60), (.76, 1.36, .66)), mouth=[.96, .60, .5, .1, 0], cheek=[.40, 1.24, .11, .08], cheekUp=[.34, 1.18, .14, .09], h=.027)
    horn(s, [(.235, 1.075, .33), (.36, .86, .52), (.58, .72, .66), (.80, .84, .68), (.86, 1.06, .62)], .092, 'tusk', 'tusk', gloss=.5)
    crown(s, (0, 2.000, .0), .230, .260, (6, 0, 0), gems=('ruby', 'saph'), ball=.030); return done(s, base='#8a5128', dark='#5c3015', light='#c98a66', iris='#6b3a12', nose='#3a2010', tusk='#fbf0d8', tusk2='#d9c08f', lid='#9a5f34', blush='#e8825a')

def bison():
    ear, inn = flatear((.590, 1.420, -.02), (.170, .085, .065), (6, -6, -20), .64); wool = lambda p: blend(.06, ell(p, V(0, 1.66, -.04), V(.500, .300, .430)), *[cap(p, V(x * .6, 1.74, .16), V(x, y, z), .125, .035) for x, y, z in ((-.30, 1.58, .34), (-.10, 1.54, .42), (.12, 1.54, .42), (.31, 1.59, .33))]); beard = lambda p: smin(chain(p, [V(0, 1.00, .20), V(0, .80, .30), V(.02, .56, .34)], [.230, .160, .030], .06), chain(mirror(p), [V(.34, 1.16, .04), V(.36, .94, .10), V(.30, .74, .16)], [.150, .130, .030], .05), .05)
    hm = lambda v: (np.where((wool(v) < .015) | (beard(v) < .02), .3, -.3), np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.085), (.300, .175)) * .25), -.3, -.3)
    s = ungulate(390, ['horn', 'tip', 'hat', 'band', 'gold', 'ink'], (V(0, 1.42, -.01), V(.480, .420, .420)), (V(0, 1.22, .06), V(.420, .260, .370)), (V(0, 1.090, .31), V(.275, .185, .260)), ear, hm, (.215, 1.385, .114), (.105, 1.140, .038), 0, lambda p, d: smin(smin(d, wool(p), .05), beard(p), .07), box=((-.92, .46, -.62), (.92, 2.06, .84)), hf=lambda v: np.where((wool(v) < .03) | (beard(v) < .03), 1., .45), bm=lambda v: (.3, -.3, -.3, -.3), bf=1., arms=(.460, .830, 0), k=1.10, glove=None, pads=False, mouth=[1.000, .34, 1.075, 1.05, 0], cheek=[.38, 1.24, .10, .08], cheekUp=[.30, 1.15, .15, .09], torso=((V(0, .465, .02), V(.600, .480, .450)), (V(0, .800, 0), V(.530, .35, .37))), bbox=((-.76, -.05, -.60), (.76, 1.36, .66)), brow=(.225, 1.535, .076, .024), h=.027)
    earplate(s, inn, (.40, 1.30, -.14), (.80, 1.56, .12)); horn(s, [(.42, 1.58, .0), (.70, 1.56, .02), (.90, 1.70, .05), (.88, 1.94, .08)], .105, 'horn', 'tip')
    # Ковбойская шляпа и звезда шерифа
    s.shape(lambda p: smin(smax(smin(ell(p, V(0, 1.94, -.02), V(.380, .300, .330)), ell(mirror(p), V(.15, 2.08, -.02), V(.200, .190, .240)), .06), -ell(p, V(0, 2.36, .02), V(.10, .170, .30)), .06), smax(np.abs(p[..., 1] - 1.815 - .34 * p[..., 0] ** 2 + .16 * p[..., 2] ** 2) - .028, (np.sqrt((p[..., 0] / .70) ** 2 + ((p[..., 2] - .02) / .58) ** 2) - 1) * .55, .03), .05), (-.92, 1.62, -.68), (.92, 2.36, .72), .023, 'hat', s.head, .08)
    s.put(oring((0, 1.880, -.02), .378, .332, .034), 'band', s.head, .2); star(s, (0, 1.985, .330), .125, (0, .15, 1), 'gold', s.head, .20, .9)
    c = seat(s.sdf['body'], .27, .70, 1e-3) + V(0, 0, .075); star(s, c, .155, (.25, .05, 1), 'gold', s.chest, .20, .9)
    for i in range(5): t = 2 * np.pi * i / 5; u, w, m = frame((.25, .05, 1)); s.put(sphere(c + (u * np.sin(t) + w * np.cos(t)) * .158, np.full(3, .024), 10, 8), 'gold', s.chest, .9)
    return done(s, base='#6e4122', dark='#40220f', light='#a87650', iris='#7a4413', nose='#2a160a', ear='#b98363', nos='#24120a', horn='#efe0bd', tip='#5a4632', hat='#b5732f', band='#5c2f12', lid='#7d4c2a', blush='#e07a50')

FOES = {20: gorilla, 70: yeti, 190: panda, 200: ursa, 240: mammoth, 300: mino, 310: moose, 360: grizzly, 390: bison}
