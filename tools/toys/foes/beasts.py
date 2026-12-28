# Боссы-звери: горилла, йети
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

BM = dict(nose=(1.255, (.100, .070, .060)), mouth=[1.085, .34, 1.235, 1.0, 1], cheek=[.42, 1.16, .11, .08], cheekUp=[.34, 1.09, .17, .10], torso=((V(0, .465, .02), V(.560, .470, .440)), (V(0, .790, 0), V(.470, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))

def ungulate(n, acc, SK, JAW, MZ, ear, hm, eye, nostril, nosecol, extra=None, body=None, **k):
    """Копытные: длинная морда вниз, широкий нос с ноздрями"""
    def head(p): q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .16); d = smin(d, ell(p, *MZ), .13); d = smin(d, ear(q), .05); return extra(p, d) if extra else d
    s = beast(n, ['ear', 'nos', *acc], head, eye, 0, hm, extra=body, **k); nx, ny, nr = nostril
    for m in (-1, 1): z = s.on(nx, ny)[2]; c = V(m * nx, ny, z + .002); s.put(move(sphere(c, V(nr, nr * .72, nr * .45), 16, 10), c, (0, m * 24, m * 28)), 'nos', s.head, .15)
    return s
def horn(s, P, r, col, col2=None, k0=.62, gloss=.5):
    for k in (-1, 1): Q = curve(P, 24); L = np.linspace(0, 1, 24); s.put(tube(Q * V(k, 1, 1), np.interp(L, [0, .5, 1], [r, r * .72, r * .10]), 16), col, s.head, gloss, col2 or col, lambda v: (np.sqrt(((v[:, None] - (Q * V(k, 1, 1))[None]) ** 2).sum(-1)).argmin(1) / 23 - k0) * 1.2)

FOES = {20: gorilla, 70: yeti}
