# Боссы-кошки: фосса, сфинкс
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
    nemes(s)
    return s.finish()

FOES = {60: fossa, 80: sphinx}
