# Боссы в чешуе: ти-рекс, крокодил, комодо, туатара, анаконда, Ёрмунганд, черепаха, драконы, хамелеон
from foes.props import *

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', tooth='#fffaf0', blush='#ff9a7a', nose='#2a1c18', claw='#f3e6c8', tongue='#e2445c')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))
def scaly(n, acc, SK, MZ, JAW, eye, hm, extra=None, bump=0., spots=(), **k):
    """Ящер: голова с мордой вперёд, гладкая кожа; bump — бугор над глазом"""
    E0 = V(eye[0], eye[1], 0)
    def head(p):
        d = smin(ell(p, *SK), ell(p, *JAW), .12); d = smin(d, ell(p, *MZ), .13); d = smin(d, ell(mirror(p), V(eye[0], eye[1] + eye[2] * .25, SK[0][2] + SK[1][2] * .52), V(eye[2] * 1.25, eye[2] * 1.2, eye[2] * 1.4)), .08) if bump else d; return extra(p, d) if extra else d
    k = dict(dict(hf=0., bf=0., pattern=2, skin=[.30, 22], pads=False, h=.022, bm=lambda v: (-.3, bell(v, .32, .46, .60), -.3, -.3), cheek=[.36, 1.18, .10, .07], cheekUp=[.32, 1.12, .15, .09]), **k); s = beast(n, ['ink', 'tooth', *acc], head, eye, 0, hm, **k); return s
def nostrils(s, x, y, r=.026, col='ink'):
    for k in (-1, 1): z = s.on(x, y)[2]; c = V(k * x, y, z + .002); s.put(move(sphere(c, V(r, r * .72, r * .5), 12, 8), c, (0, k * 24, k * 28)), col, s.head, .1)
def fork(s, y, l=.26, x=.0):
    z = s.on(x, y)[2] - .03; P = [(x, y, z), (x, y - .03, z + l * .45), (x, y - .10, z + l * .75)]; s.put(tube(curve(P, 10), np.linspace(.030, .022, 10), 8), 'tongue', s.head, .5)
    for k in (-1, 1): s.put(tube(curve([(x, y - .10, z + l * .75), (x + k * .035, y - .15, z + l * .84), (x + k * .085, y - .175, z + l * .88)], 8), np.linspace(.020, .005, 8), 7), 'tongue', s.head, .5)

def trex():
    P = spread(90, (0, 1.42, -.04), (.50, .47, .46), 3, lambda P: (P[:, 1] > 1.5) | (P[:, 2] < 0)); lipl = lambda q: 1.110 + .05 * step(.05, .34, q)
    hm = lambda v: (np.max([.036 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2., np.where(v[:, 2] < -.05, -.3, (lipl(np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = scaly(120, ['claw', 'gold', 'ruby', 'emer', 'spk'], (V(0, 1.50, -.05), V(.440, .400, .430)), (V(0, 1.235, .26), V(.385, .245, .400)), (V(0, 1.16, .0), V(.390, .23, .38)), (.215, 1.520, .128), hm, bump=1, arms=(.330, .790, .10), L=(.20, .19), k=.72, torso=((V(0, .42, .02), V(.480, .450, .430)), (V(0, .78, 0), V(.390, .33, .34))), brow=(.225, 1.720, .078, .026), mouth=[1.120, .30, 1.20, 1.55, 0], cheek=[.35, 1.24, .09, .06], cheekUp=[.33, 1.18, .13, .08])
    nostrils(s, .105, 1.345); teeth(s, 1.128, (.05, .13, .205), .052, .023); spines(s, [(0, 1.86, -.22), (0, 1.62, -.50), (0, 1.25, -.52)], .13, .06, 'spk', s.head, 7); crown(s, (0, 1.870, -.02), .200, .230, (6, 0, 0), gems=('ruby', 'emer'), ball=.028)
    return done(s, base='#6fb52e', dark='#3f7d1e', light='#f6e6b0', belly='#f3dfa0', iris='#c97a10', brow='#3f7d1e', lid='#82c63e', spk='#f0862a')

def croc():
    hm = lambda v: (np.where((v[:, 1] > 1.30) | (v[:, 2] < -.1), np.minimum(np.sin(v[:, 0] * 25) * np.sin(v[:, 1] * 27 + v[:, 2] * 20) * .3 - .16, .2), -.3), np.where(v[:, 2] < -.05, -.3, (1.105 + .035 * np.sin(np.abs(v[:, 0]) * 24) - v[:, 1]) * .9), -.3, -.3)
    s = scaly(210, ['claw', 'gold', 'ruby', 'emer', 'spk'], (V(0, 1.42, -.08), V(.440, .310, .400)), (V(0, 1.185, .36), V(.385, .195, .470)), (V(0, 1.14, .02), V(.440, .230, .400)), (.225, 1.590, .130), hm, extra=lambda p, d: smin(d, ell(mirror(p), V(.115, 1.330, .70), V(.085, .060, .080)), .06), bump=1, arms=(.420, .830, 0), k=1.0, torso=((V(0, .44, .02), V(.560, .460, .450)), (V(0, .79, 0), V(.470, .34, .36))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)), box=((-.70, .80, -.62), (.70, 1.96, .98)), brow=(.235, 1.795, .080, .024), mouth=[1.105, .30, 1.18, 1.75, 0], cheek=[.42, 1.25, .09, .06], cheekUp=[.38, 1.19, .13, .08])
    nostrils(s, .110, 1.355, .028); teeth(s, 1.122, (.06, .155, .245, .32), .062, .026); teeth(s, 1.090, (.11, .20), .050, .022, down=False)
    for k in (-1, 1): spines(s, [(k * .30, 1.00, -.36), (k * .56, .80, -.30), (k * .60, .50, -.30)], .12, .06, 'spk', s.chest, 5, d=(k * .8, .6, -.2))
    crown(s, (0, 1.735, -.12), .215, .245, (4, 0, 0), gems=('ruby', 'emer'), ball=.029); return done(s, base='#5d9a34', dark='#3a6b20', light='#f0e4a6', belly='#ecdf9a', iris='#d9a010', brow='#3a6b20', lid='#6dac40', spk='#3a6b20')

def komodo():
    P = spread(140, (0, 1.38, -.04), (.47, .42, .46), 6); hm = lambda v: (np.max([.020 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2., np.where(v[:, 2] < -.05, -.3, (1.115 - v[:, 1]) * .9), -.3, -.3); fold = lambda p: np.sqrt((np.sqrt((p[..., 0] / .43) ** 2 + (p[..., 2] / .39) ** 2) * .4 - .4) ** 2 + ((p[..., 1] - .93 + .05 * p[..., 2]) * .55) ** 2) - .046
    s = scaly(410, ['claw', 'gold', 'ruby', 'emer', 'tongue'], (V(0, 1.44, -.06), V(.440, .370, .420)), (V(0, 1.215, .26), V(.355, .205, .400)), (V(0, 1.16, .0), V(.420, .230, .380)), (.260, 1.480, .112), hm, bump=1, arms=(.420, .830, 0), k=1.0, extra=None, torso=((V(0, .44, .02), V(.530, .450, .440)), (V(0, .79, 0), V(.440, .34, .35))), brow=(.265, 1.650, .080, .028), mouth=[1.130, .30, 1.20, 1.55, 0], cheek=[.40, 1.24, .09, .06], cheekUp=[.36, 1.18, .13, .08])
    s.shape(fold, (-.58, .80, -.52), (.58, 1.06, .54), .020, 'folds', s.chest, .2) if 'folds' in s.acc else (s.acc.append('folds'), s.shape(fold, (-.58, .80, -.52), (.58, 1.06, .54), .020, 'folds', s.chest, .2))
    nostrils(s, .125, 1.300, .026); fork(s, 1.125); teeth(s, 1.140, (.10, .18), .040, .019); crown(s, (0, 1.765, -.04), .205, .235, (6, 0, 0), gems=('emer', 'ruby'), ball=.028)
    return done(s, base='#8f8a5c', dark='#5d5836', light='#e6d9a6', belly='#dccf98', iris='#b87414', brow='#4d4828', lid='#a09a6a', folds='#a59f6e')

def tuatara():
    P = spread(170, (0, 1.38, -.02), (.50, .42, .46), 9); hm = lambda v: (np.max([.019 - np.sqrt(((v - c) ** 2).sum(1)) for c in P[::2]], 0) * 2., np.maximum(np.where(v[:, 2] < -.05, -.3, (1.105 - v[:, 1]) * .9), np.where(v[:, 1] > 1.1, np.max([.013 - np.sqrt(((v - c) ** 2).sum(1)) for c in P[1::2]], 0) * 2., -.3)), -.3, -.3)
    s = scaly(460, ['claw', 'gold', 'ruby', 'emer', 'spk', 'tip', 'iris3'], (V(0, 1.42, -.04), V(.480, .350, .420)), (V(0, 1.200, .22), V(.410, .200, .360)), (V(0, 1.15, .0), V(.450, .230, .380)), (.265, 1.455, .124), hm, bump=1, arms=(.420, .820, 0), k=1.0, torso=((V(0, .44, .02), V(.560, .460, .450)), (V(0, .79, 0), V(.480, .34, .36))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)), brow=(.270, 1.640, .084, .026), mouth=[1.120, .28, 1.19, 1.70, 0], cheek=[.42, 1.24, .09, .06], cheekUp=[.38, 1.18, .13, .08])
    nostrils(s, .105, 1.300, .024); c = V(0, 1.620, s.on(0, 1.620)[2]); s.put(oring((0, 0, 0), .058, .058, .016, 28)[0:0] or s.ring(c + V(0, 0, .012), .056, .015, 0, 28), 'gold', s.head, .9); gem(s, c + V(0, 0, .006), .048, (0, .35, 1), 'iris3', s.head); gem(s, c + V(0, .004, .030), .022, (0, .35, 1), 'ink', s.head)      # третий глаз
    spines(s, [(0, 1.70, -.28), (0, 1.52, -.48), (0, 1.20, -.50)], .22, .055, 'spk', s.head, 8, 'tip')
    for k in (-1, 1): spines(s, [(k * .44, 1.46, -.22), (k * .55, 1.18, -.26), (k * .60, .88, -.30)], .20, .055, 'spk', s.chest, 7, 'tip', d=(k, .35, -.1))
    crown(s, (0, 1.740, -.06), .205, .235, (6, 0, 0), gems=('emer', 'ruby'), ball=.028); return done(s, base='#7f8c3e', dark='#4c5620', light='#dcd49a', belly='#d6cd8e', iris='#a8641a', brow='#424a1a', lid='#909e4a', spk='#c9c07c', tip='#f3ecc6', iris3='#2fd0b0')

def snake(n, acc, colors, spotm, eye=(.215, 1.415, .128), **k):
    """Змея: голова, толстая шея и кольцо хвоста перед ней"""
    NK = curve([(0, 1.22, -.04), (.02, .96, -.06), (.0, .70, -.02), (-.02, .40, .02)], 10); CP = curve([(-.10, .44, -.38), (-.62, .47, -.20), (-.70, .50, .22), (-.28, .50, .50), (.30, .50, .52), (.72, .50, .24), (.72, .52, -.22), (.56, .68, -.40), (.70, 1.02, -.42), (.92, 1.20, -.36)], 40); CR = np.interp(np.linspace(0, 1, 40), [0, .6, .8, 1], [.215, .205, .13, .02])
    coil = lambda p: chain(p, CP, CR, .02); neck = lambda p: chain(p, NK, np.linspace(.265, .330, 10), .03); near_ = lambda v: np.sqrt(((v[:, None] - CP[None]) ** 2).sum(-1)).argmin(1)
    def bm(v): c = coil(v) < .02; ng = np.where(v[:, 2] < .04, -.3, (.175 - np.abs(v[:, 0])) * .9); under = (CP[near_(v)][:, 1] - .055 - v[:, 1]) * 1.2; return np.where(c, spotm(v, True), spotm(v, False)) * 6, np.where(c, under, ng), -.3, -.3
    hm = k.pop('hm'); f = beast(n, ['ink', 'tooth', 'tongue', *acc], k.pop('head'), eye, 0, hm, torso=((V(0, .40, .0), V(.30, .30, .30)), (V(0, .70, 0), V(.28, .30, .28))), extra=lambda p, d: np.minimum(np.minimum(d, neck(p)), coil(p)), bbox=((-1.0, .02, -.72), (1.06, 1.44, .82)), bm=bm, hf=0., bf=0., arms=None, pattern=0, skin=[.34, 24], h=.022, **k); f.coil = CP; return f

def anaconda():
    SK, MZ, JAW = (V(0, 1.42, -.02), V(.460, .350, .420)), (V(0, 1.215, .25), V(.365, .205, .360)), (V(0, 1.18, .0), V(.440, .235, .390)); hd = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13)
    P = spread(46, (0, 1.40, -.04), (.47, .40, .44), 4, lambda P: (P[:, 2] < .12) | (P[:, 1] > 1.62)); g = np.random.default_rng(8)
    CP = [V(np.cos(a) * .60 + 0, .62 + .05 * np.sin(i * 2.), np.sin(a) * .60) for i, a in enumerate(np.linspace(.15, 3.0, 9))]; Q = [(x, y) for x, y in ((-.24, .86), (.25, .78), (-.25, .62), (.26, 1.0))]
    sp = lambda v, c: np.max([(.082 if i % 2 else .055) - np.sqrt((((v - q) * V(1, 1.2, 1)) ** 2).sum(1)) for i, q in enumerate(CP)], 0) if c else np.max([.060 - np.sqrt((v[:, 0] - x) ** 2 + (v[:, 1] - y) ** 2) for x, y in Q], 0)
    hm = lambda v: (np.maximum(np.max([.058 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2., np.where(v[:, 2] > 0, strokes(np.abs(v[:, 0]), v[:, 1], [(.34, 1.40, .47, 1.27, .034)]), -.3)), np.where(v[:, 2] < -.1, -.3, (1.120 + .05 * step(.1, .4, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = snake(470, ['pet1', 'pet2', 'pet3', 'pet4', 'stam', 'leaf', 'leaf2'], 0, sp, head=hd, hm=hm, mouth=[1.115, .26, 1.18, 1.65, 0], cheek=[.38, 1.24, .10, .06], cheekUp=[.35, 1.18, .14, .08], brow=(.225, 1.615, .072, .020)); lashes(s, .128, l=.085); nostrils(s, .095, 1.300, .022)
    # Венок: гибискусы, плюмерии и листья монстеры
    for i, a in enumerate(np.linspace(-84, 84, 11)): t = np.radians(a); c = V(np.sin(t) * .42, 1.62 + .08 * np.cos(t), np.cos(t) * .30 - .06); s.put(leaf(c, (np.sin(t) * 1.1, 1.0 - .2 * abs(np.sin(t)), -.15), (0, 0, 1), .34, .105, .15), 'leaf' if i % 2 else 'leaf2', s.head, .3)
    for i, (a, r, cl, m) in enumerate(((-58, .150, 'pet1', 'pet4'), (0, .125, 'pet2', 'stam'), (56, .155, 'pet3', 'pet1'), (-28, .095, 'pet4', 'stam'), (29, .095, 'pet2', 'stam'), (-84, .085, 'pet2', 'stam'), (83, .085, 'pet4', 'pet1'))):
        t = np.radians(a); c = V(np.sin(t) * .425, 1.640 + .075 * np.cos(t), np.cos(t) * .345 + .02); nn = flat(V(np.sin(t) * .8, .45, np.cos(t))); u, w, _ = frame(nn)
        for j in range(5): g_ = 2 * np.pi * j / 5 + i; d = u * np.sin(g_) + w * np.cos(g_); s.put(leaf(c + nn * .03, d + nn * .28, nn, r, r * .52, -.12, 9, 1.4), cl, s.head, .2, m, lambda v, c=c, r=r: r * .34 - np.sqrt(((v - c - nn * .03) ** 2).sum(1)))
        s.put(tube([c + nn * .03, c + nn * (.03 + r * .55) + w * r * .12], [.016, .013], 7), 'stam', s.head, .2); s.put(sphere(c + nn * (.035 + r * .60) + w * r * .13, np.full(3, .021), 10, 7), 'stam', s.head, .2)
    return done(s, base='#7aa52c', dark='#38531a', light='#efe7a2', belly='#efe7a2', iris='#c98a12', brow='#38531a', lid='#8cb83a', pet1='#e8324a', pet2='#fff4e0', pet3='#ff9a1f', pet4='#ffcf3a', stam='#ffd84a', leaf='#2f8a34', leaf2='#53b041')

def jormun():
    SK, MZ, JAW = (V(0, 1.42, -.02), V(.450, .370, .420)), (V(0, 1.215, .27), V(.330, .210, .370)), (V(0, 1.18, .0), V(.420, .235, .390)); hd = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13)
    sp = lambda v, c: np.sin(np.arctan2(v[:, 0], v[:, 2]) * 22) * .10 * (v[:, 1] > .52) - .06 if c else np.sin(v[:, 1] * 44) * .06 * (np.abs(v[:, 0]) > .20) - .03
    hm = lambda v: (np.where(v[:, 1] > 1.35, np.sin(v[:, 0] * 30 + np.sin(v[:, 1] * 22) * .8) * np.sin(v[:, 1] * 34) * .3 - .20, -.3), np.where(v[:, 2] < -.1, -.3, (1.125 + .05 * step(.1, .4, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = snake(450, ['fin', 'fin2', 'gold'], 0, sp, head=hd, hm=hm, mouth=[1.120, .26, 1.18, 1.55, 0], cheek=[.37, 1.25, .10, .06], cheekUp=[.34, 1.19, .14, .08], brow=(.225, 1.625, .076, .024)); nostrils(s, .090, 1.310, .022)
    for k in (-1, 1):
        fan = [(k * 1., .62, -.25), (k * 1., .22, -.25), (k * .95, -.18, -.22), (k * .8, -.50, -.18)]; c = V(k * .40, 1.36, -.08)
        for i, d in enumerate(fan): s.put(leaf(c, d, (0, 0, 1), .44 - .05 * i, .100, .08, 11, 1.5), 'fin' if i % 2 else 'fin2', s.head, .3)
    for i, (y, z, l) in enumerate(((1.72, .16, .22), (1.77, .02, .30), (1.74, -.14, .34), (1.62, -.30, .32), (1.44, -.42, .28))): s.put(leaf((0, y - .03, z), (0, 1, -.35 - i * .12), (1, 0, 0), l, .09, .05, 9, 1.2), 'fin', s.head, .3); [s.put(leaf((k * .075, y - .05, z), (k * .34, 1, -.3 - i * .1), (0, .2, 1), l * .8, .075, .05, 9, 1.2), 'fin2', s.head, .3) for k in (-1, 1)]
    return done(s, base='#22a79a', dark='#13756f', light='#f0e9c4', belly='#f0e9c4', iris='#c9801a', brow='#0f5a58', lid='#33bdae', fin='#1a7fa0', fin2='#38c8d8', nose='#0f5a58')

def tortoise():
    SK, MZ, JAW = (V(0, 1.44, 0), V(.400, .350, .380)), (V(0, 1.260, .20), V(.330, .200, .300)), (V(0, 1.24, .0), V(.380, .230, .350)); neck = lambda p: chain(p, [V(0, 1.24, -.10), V(0, .96, -.12), V(0, .70, -.08)], [.250, .225, .270], .05)
    hd = lambda p: smin(smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13), neck(p), .08); wr = lambda v: np.sin(v[:, 1] * 70 + 3 * np.abs(v[:, 0])) * .1 - .070
    hm = lambda v: (np.where(v[:, 1] < 1.06, wr(v), np.where((v[:, 1] > 1.63), np.sin(v[:, 0] * 27) * np.sin(v[:, 1] * 30 + v[:, 2] * 24) * .3 - .20, -.3)), np.where((v[:, 2] < -.05) | (v[:, 1] < 1.05), -.3, (1.170 + .05 * step(.1, .4, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = beast(380, ['ink', 'shell', 'seam', 'rim', 'moss', 'moss2', 'white'], hd, (.190, 1.450, .116), 0, hm, 0., box=((-.52, .60, -.56), (.52, 1.88, .60)), torso=((V(0, .40, .06), V(.460, .360, .420)), (V(0, .62, 0), V(.380, .28, .34))), bm=lambda v: (-.3, bell(v, .32, .40, .46), -.3, -.3), bf=0., pattern=2, skin=[.18, 16], arms=(.430, .640, .10), k=1.10, pads=False, L=(.24, .22), brow=(.200, 1.640, .084, .026), mouth=[1.165, .24, 1.23, 1.45, 0], cheek=[.32, 1.29, .09, .06], cheekUp=[.29, 1.23, .13, .08], h=.022); nostrils(s, .055, 1.335, .018)
    for k in (-1, 1): s.put(tube(curve([(k * .10, 1.655, .345), (k * .21, 1.705, .315), (k * .33, 1.640, .215)], 12), .034 * np.sin(np.linspace(.35, 2.9, 12)), 10), 'white', s.head, .05)
    # Панцирь за спиной: щитки со швами, край, мох
    C, R = V(0, .74, -.46), V(1.02, .86, .52); f = lambda p: smax(ell(p, C, R), .12 - p[..., 1], .06)
    CT = [V(0, 1.0, 0)] + [V(np.sin(a), .30, 0) for a in ()] + [flat(V(np.sin(a) * r, np.cos(a) * r, h)) for r, h, m, o in ((.55, .84, 5, .0), (.93, .36, 9, .35)) for a in np.arange(m) * 2 * np.pi / m + o]; CT[0] = V(0, 0, 1.)
    def seam(v): d = flat_rows((v - C) / R); q = np.sort(np.stack([np.sqrt(((d - c) ** 2).sum(1)) for c in CT], -1), -1); return .035 - (q[:, 1] - q[:, 0])
    s.shape(f, C - R - .06, C + R + .06, .026, 'shell', s.hips, .25, 'seam', seam); a = np.linspace(-.15, np.pi + .15, 40); s.put(tube(np.stack([np.cos(a) * 1.02, .74 + np.sin(a) * .86, a * 0 - .44], -1), .062, 12), 'rim', s.hips, .2)
    g = np.random.default_rng(2)
    for i in range(46): t = g.uniform(-.95, .55); r = g.uniform(.72, 1.0); p = C + V(np.sin(t) * R[0] * r, np.cos(t) * R[1] * r, np.sqrt(max(1 - r * r, 0)) * R[2]); s.put(sphere(p, V(1, .8, .8) * g.uniform(.035, .085), 9, 7), 'moss' if i % 3 else 'moss2', s.hips, -.05)
    return done(s, base='#97a05a', dark='#646c34', light='#dfdba4', belly='#d8cf94', iris='#7a5420', brow='#5a6230', lid='#a9b26a', shell='#7d6236', seam='#4d3a1c', rim='#93763f', moss='#6fae3a', moss2='#9ccf52', white='#e9e6d4')

def dragonfoe(n, acc, colors, hm=None, horns=(), ears=True, **k):
    SK, MZ, JAW = (V(0, 1.42, -.02), V(.470, .430, .430)), (V(0, 1.190, .19), V(.330, .200, .395)), (V(0, 1.15, .0), V(.330, .20, .34)); lt = lambda v: np.where(v[:, 2] < -.06, -.3, (1.118 + .08 * step(.02, .30, np.abs(v[:, 0])) - v[:, 1]) * .9)
    def head(p): q = mirror(p); d = smin(smin(ell(p, *SK), ell(p, *JAW), .10), ell(p, *MZ), .12); return smin(d, ell(q, V(.120, 1.290, .52), V(.082, .066, .072)), .06)
    s = beast(n, ['ink', 'tooth', 'claw', *acc], head, k.pop('eye', (.200, 1.435, .136)), 0, hm or (lambda v: (-.3, lt(v), -.3, -.3)), hf=0., bf=0., pattern=2, skin=[.30, 22], pads=False, h=.022, bm=lambda v: (-.3, bell(v, .30, .46, .60), -.3, -.3), mouth=[1.128, .28, 1.24, 1.40, 0], cheek=[.35, 1.24, .10, .065], cheekUp=[.33, 1.18, .14, .09], torso=((V(0, .46, .02), V(.480, .440, .420)), (V(0, .80, 0), V(.400, .33, .34))), **dict(dict(arms=(.360, .840, 0), k=.95, brow=(.210, 1.640, .080, .026)), **k)); nostrils(s, .110, 1.315, .024)
    for P, r, c, c2 in horns: horn(s, P, r, c, c2)
    return s
def horn(s, P, r, col, col2=None, k0=.62, gloss=.6, ridge=.05):
    for k in (-1, 1): Q = curve(P, 26) * V(k, 1, 1); L = np.linspace(0, 1, 26); s.put(tube(Q, np.interp(L, [0, .5, 1], [r, r * .68, r * .08]) * (1 + ridge * np.sin(L * 48)), 16), col, s.head, gloss, col2 or col, lambda v, Q=Q: (np.sqrt(((v[:, None] - Q[None]) ** 2).sum(-1)).argmin(1) / 25 - k0) * 1.2)
def earfin(s, cols, c=(.42, 1.46, -.08), l=.36, D=((1, .55), (1, .12), (.9, -.30))):
    for k in (-1, 1):
        for i, (x, y) in enumerate(D): s.put(leaf((k * c[0], c[1], c[2] - .01 * i), (k * x, y, -.20), (0, 0, 1), l * (1 - .13 * i), .090, .08, 11, 1.4), cols[i % len(cols)], s.head, .25)
def mane(s, cols, n=13, l=.40, w=.085, r=(.40, .42), z=-.16, a0=100):
    for i, a in enumerate(np.linspace(-a0, a0, n)): t = np.radians(a); s.put(leaf((np.sin(t) * r[0], 1.42 + np.cos(t) * r[1] * .82, z - .02 * (i % 2)), (np.sin(t) * 1.05, np.cos(t) + .18, -.25), (0, 0, 1), l * (1 - .12 * (i % 2)), w, .10, 11, 1.2), cols[i % len(cols)], s.head, .15)

def dragonking():
    s = dragonfoe(170, ['gold', 'gold2', 'mane1', 'mane2', 'web', 'edge', 'ruby', 'emer'], 0, horns=[([(.22, 1.74, -.02), (.40, 1.94, .0), (.62, 2.02, .02), (.74, 2.20, .05)], .105, 'gold', 'gold2'), ([(.34, 1.62, -.10), (.58, 1.70, -.10), (.72, 1.66, -.08)], .060, 'gold', 'gold2')])
    mane(s, ('mane1', 'mane2'), 15, .46, .095, a0=128); webwing(s, ('web', 'web'), 'edge', z=-.44, W0=(.34, .78), EL=(.72, 1.30), tips=((1.24, 1.46), (1.30, 1.04), (1.10, .68), (.80, .44)))
    for k in (-1, 1):      # усы и бородка
        s.put(tube(curve([(k * .20, 1.27, .54), (k * .44, 1.20, .60), (k * .66, 1.30, .52), (k * .80, 1.16, .46), (k * .94, 1.24, .42)], 26), np.linspace(.024, .006, 26), 9), 'gold', s.head, .7); fangs(s, .150, 1.120, .070)
    for x, l in ((0, .26), (-.09, .20), (.09, .20)): s.put(leaf((x, 1.02, .34), (x * 1.5, -1, .25), (0, .2, 1), l, .060, .1), 'mane1', s.head, .15)
    crown(s, (0, 1.815, .06), .190, .225, (8, 0, 0), gems=('ruby', 'emer'), ball=.028); return done(s, base='#b51f3a', dark='#6b0f28', light='#ffd98a', belly='#ffd27a', iris='#2f8fe0', brow='#5a0c20', lid='#c93450', gold='#f7bd2e', gold2='#fff0b0', mane1='#7a1230', mane2='#a01c44', web='#e0506a', edge='#8a1530')

def rainbow():
    A, B = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], None
    s = dragonfoe(250, ['gold', 'pearl', 'edge', 'saph', 'ruby', *A], 0, horns=[([(.21, 1.75, -.02), (.32, 1.95, -.02), (.40, 2.12, .02), (.38, 2.26, .06)], .080, 'r6', 'pearl')], eye=(.200, 1.430, .144), brow=(.212, 1.650, .070, .020)); lashes(s, .144, l=.095)
    earfin(s, ('r1', 'r2', 'r3')); [s.put(leaf((0 + x, 1.80 - abs(x) * .4, .10 - i * .0), (x * 3, 1, .1), (0, 0, 1), .30 - abs(x) * .5, .075, .2, 11, 1.2), A[(i * 2) % 6], s.head, .2) for i, x in enumerate((-.16, -.08, 0, .08, .16))]
    webwing(s, ('r1', 'r3', 'r4', 'r5'), 'edge', z=-.42, sag=.18, W0=(.32, .78), EL=(.70, 1.34), tips=((1.22, 1.60), (1.36, 1.16), (1.18, .74), (.82, .46))); g = np.random.default_rng(3); f = s.sdf['head']
    for i in range(16): x, y = g.uniform(-.40, .40), g.uniform(1.50, 1.76); p = seat(f, x, y, 1e-3); n = grad(f, p[None])[0]; s.put(sphere(p + n * .004, np.full(3, g.uniform(.011, .021)), 9, 7), A[i % 6], s.head, .9)
    crown(s, (0, 1.835, .0), .170, .205, (6, 0, 0), gems=('saph', 'ruby'), ball=.026); return done(s, base='#a98cf0', dark='#7a5fd0', light='#ffe2f2', belly='#ffd9ee', iris='#7a4fe0', brow='#6a4fc0', lid='#bfa6f7', blush='#ff8fc4', edge='#8f74e0', pearl='#fff6ff', r1='#ff8ab0', r2='#ffb978', r3='#ffe27a', r4='#8fe6a0', r5='#7fd0ff', r6='#c7a0ff')

def chronos():
    s = dragonfoe(500, ['gold', 'gold2', 'web', 'edge', 'dial', 'glass', 'sand', 'saph', 'mane1'], 0, horns=[([(.20, 1.74, -.02), (.40, 1.90, -.02), (.56, 2.06, .02), (.52, 2.28, .10)], .100, 'gold', 'gold2'), ([(.36, 1.58, -.10), (.60, 1.62, -.10), (.74, 1.74, -.08)], .055, 'gold', 'gold2')], eye=(.200, 1.430, .138)); earfin(s, ('web', 'edge', 'web'), l=.40)
    webwing(s, ('web', 'web'), 'edge', z=-.44, W0=(.34, .78), EL=(.72, 1.30), tips=((1.24, 1.50), (1.34, 1.06), (1.14, .68), (.82, .42)))
    for k, (x, y, r) in ((-1, (.98, 1.08, .185)), (1, (.98, 1.08, .185)), (-1, (.86, .74, .115)), (1, (.86, .74, .115))):      # часы на крыльях
        c = V(k * x, y, -.445); s.put(sphere(c, V(r, r, .020), 26, 14), 'dial', s.chest, .3); s.put(s.ring(c + V(0, 0, .012), r, r * .12, 0, 36), 'gold', s.chest, .9)
        for t, l, w in ((-.9 * k, .52, .11), (.7 * k, .76, .08)): d = V(np.sin(t), np.cos(t), 0) * r * l; s.put(tube([c + V(0, 0, .026), c + V(0, 0, .026) + d], [r * w, r * w * .5], 8), 'edge', s.chest, .3)
        for i in range(12): a = i * np.pi / 6; s.put(sphere(c + V(np.sin(a), np.cos(a), 0) * r * .78 + V(0, 0, .020), np.full(3, r * (.075 if i % 3 == 0 else .045)), 8, 6), 'edge', s.chest, .2)
    c = V(0, .690, .600); pr = lambda y: np.interp(np.abs(y), [0, .03, .10, .17, .21], [.022, .040, .100, .118, .105])      # песочные часы в лапах
    s.shape(lambda p: smax((np.hypot(p[..., 0], p[..., 2] - c[2]) - pr(p[..., 1] - c[1])) * .75, np.abs(p[..., 1] - c[1]) - .205, .01), c - V(.16, .24, .16), c + V(.16, .24, .16), .012, 'glass', s.chest, 1., 'sand', lambda v: np.where(v[:, 1] > c[1], c[1] + .110 - v[:, 1], c[1] - .100 - v[:, 1]) * 2.)
    for e in (-1, 1): s.put(sphere(c + V(0, e * .225, 0), V(.158, .034, .158), 26, 12), 'gold', s.chest, .9)
    for a in (.8, 2.35, 3.9, 5.5): s.put(tube([c + V(np.sin(a) * .135, -.21, np.cos(a) * .135), c + V(np.sin(a) * .135, .21, np.cos(a) * .135)], .013, 8), 'gold', s.chest, .9)
    for i, (x, y, r) in enumerate(((0, 1.665, .058), (-.17, 1.725, .034), (.17, 1.725, .034))): p = seat(s.sdf['head'], x, y, 1e-3); star(s, p, r, grad(s.sdf['head'], p[None])[0], 'gold', s.head, .25, .9)
    crown(s, (0, 1.810, -.02), .170, .200, (6, 0, 0), gems=('saph',), ball=.026); return done(s, base='#4a45c8', dark='#28247f', light='#9fc4ff', belly='#8db4ff', iris='#e09a12', brow='#242070', lid='#5d58da', gold='#f7bd2e', gold2='#fff0b0', web='#7a5fe0', edge='#322c96', dial='#fdf3d6', glass='#c9efff', sand='#ffc94a', mane1='#28247f')

def chaos():
    SK, MZ, JAW = (V(0, 1.42, -.04), V(.430, .400, .420)), (V(0, 1.175, .20), V(.375, .200, .340)), (V(0, 1.16, .0), V(.400, .215, .360)); casque = lambda p: smax(chain(p * V(1.5, 1, 1), [V(0, 1.66, .10), V(0, 1.86, -.10), V(0, 2.04, -.34)], [.200, .180, .090], .06), -9 + 0 * p[..., 0], .01)
    TP = curve([(.14, .20, -.30), (.56, .22, -.36), (.90, .44, -.36), (.98, .78, -.34), (.78, .98, -.32), (.58, .84, -.31), (.66, .66, -.30), (.80, .72, -.29)], 26); TR = np.linspace(.17, .055, 26); tail = lambda p: chain(p, TP, TR, .02)
    P = spread(110, (0, 1.45, -.04), (.45, .46, .44), 5, lambda P: (P[:, 1] > 1.5) | (np.abs(P[:, 0]) > .33)); hm = lambda v: (np.max([.022 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2., np.where(v[:, 2] < -.05, -.3, (1.085 + .06 * step(.1, .4, np.abs(v[:, 0])) - v[:, 1]) * .9), -.3, -.3)
    s = scaly(490, ['strap', 'steel', 'coat', 'coat2', 'pen', 'gold'], SK, MZ, JAW, (.225, 1.450, .168), hm, extra=lambda p, d: smin(d, casque(p), .06), box=((-.66, .82, -.70), (.66, 2.20, .72)), arms=(.390, .840, 0), k=.95, eyaw=8, brow=(.235, 1.720, .100, .030), mouth=[1.110, .26, 1.20, 1.70, 0], cheek=[.38, 1.22, .09, .06], cheekUp=[.35, 1.16, .13, .08]); nostrils(s, .080, 1.310, .020)
    s.shape(tail, (.0, .02, -.60), (1.24, 1.16, -.10), .024, 'skin2', s.hips, .3) if 'skin2' in s.acc else (s.acc.append('skin2'), s.shape(tail, (.0, .02, -.60), (1.24, 1.16, -.10), .024, 'skin2', s.hips, .3))
    for k in (-1, 1): c = s.E * V(k, 1, 1) + V(k * .006, 0, .055); s.put(s.ring(c, .186, .040, k * 8), 'steel', s.head, .9); s.put(s.ring(c + V(0, 0, .022), .160, .016, k * 8), 'strap', s.head, .4)
    s.put(tube(curve([(-.05, 1.470, .455), (0, 1.485, .465), (.05, 1.470, .455)], 8), .026, 9), 'steel', s.head, .9); a = np.linspace(.95, 2 * np.pi - .95, 40); s.put(tube(np.stack([np.sin(a) * .468, a * 0 + 1.450, np.cos(a) * .455 - .04], -1), .042, 10), 'strap', s.head, .15)
    cape(s, 'coat', gap=.10, open_=.20, top=1.04, gloss=.05, w=.92, low=.0)
    for k in (-1, 1): s.put(leaf((k * .15, 1.02, .34), (k * .55, -.80, .34), (k * .3, .2, 1), .44, .150, .05), 'coat2', s.chest, .05); [s.put(sphere((k * .20, y, .52), V(.026, .026, .014), 12, 8), 'steel', s.chest, .6) for y in (.52, .36)]
    for x, c in ((.375, 'pen'), (.415, 'gold')): s.put(tube([(x, .60, .49), (x, .74, .475)], .013, 8), c, s.chest, .5)
    return done(s, base='#9a48cf', dark='#5d2390', light='#e8c4f5', belly='#dcb2ee', iris='#6fd62a', brow='#4a1a78', lid='#ab5edc', strap='#2c2f3a', steel='#aeb8c4', coat='#f7f9fc', coat2='#ffffff', pen='#2f6fe0', skin2='#9a48cf')

FOES = {120: trex, 170: dragonking, 210: croc, 250: rainbow, 380: tortoise, 410: komodo, 450: jormun, 460: tuatara, 470: anaconda, 490: chaos, 500: chronos}
