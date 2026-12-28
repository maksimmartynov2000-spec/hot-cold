# Заготовки для чешуйчатых: змея, рога, язык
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

def snake(n, acc, colors, spotm, eye=(.215, 1.415, .128), **k):
    """Змея: голова, толстая шея и кольцо хвоста перед ней"""
    NK = curve([(0, 1.22, -.04), (.02, .96, -.06), (.0, .70, -.02), (-.02, .40, .02)], 10); CP = curve([(-.10, .44, -.38), (-.62, .47, -.20), (-.70, .50, .22), (-.28, .50, .50), (.30, .50, .52), (.72, .50, .24), (.72, .52, -.22), (.56, .68, -.40), (.70, 1.02, -.42), (.92, 1.20, -.36)], 40); CR = np.interp(np.linspace(0, 1, 40), [0, .6, .8, 1], [.215, .205, .13, .02])
    coil = lambda p: chain(p, CP, CR, .02); neck = lambda p: chain(p, NK, np.linspace(.265, .330, 10), .03); near_ = lambda v: np.sqrt(((v[:, None] - CP[None]) ** 2).sum(-1)).argmin(1)
    def bm(v): c = coil(v) < .02; ng = np.where(v[:, 2] < .04, -.3, (.175 - np.abs(v[:, 0])) * .9); under = (CP[near_(v)][:, 1] - .055 - v[:, 1]) * 1.2; return np.where(c, spotm(v, True), spotm(v, False)) * 6, np.where(c, under, ng), -.3, -.3
    hm = k.pop('hm'); f = beast(n, ['ink', 'tooth', 'tongue', *acc], k.pop('head'), eye, 0, hm, torso=((V(0, .40, .0), V(.30, .30, .30)), (V(0, .70, 0), V(.28, .30, .28))), extra=lambda p, d: np.minimum(np.minimum(d, neck(p)), coil(p)), bbox=((-1.0, .02, -.72), (1.06, 1.44, .82)), bm=bm, hf=0., bf=0., arms=None, pattern=0, skin=[.34, 24], h=.022, **k); f.coil = CP; return f

def horn(s, P, r, col, col2=None, k0=.62, gloss=.6, ridge=.05):
    for k in (-1, 1): Q = curve(P, 26) * V(k, 1, 1); L = np.linspace(0, 1, 26); s.put(tube(Q, np.interp(L, [0, .5, 1], [r, r * .68, r * .08]) * (1 + ridge * np.sin(L * 48)), 16), col, s.head, gloss, col2 or col, lambda v, Q=Q: (np.sqrt(((v[:, None] - Q[None]) ** 2).sum(-1)).argmin(1) / 25 - k0) * 1.2)
def mane(s, cols, n=13, l=.40, w=.085, r=(.40, .42), z=-.16, a0=100):
    for i, a in enumerate(np.linspace(-a0, a0, n)): t = np.radians(a); s.put(leaf((np.sin(t) * r[0], 1.42 + np.cos(t) * r[1] * .82, z - .02 * (i % 2)), (np.sin(t) * 1.05, np.cos(t) + .18, -.25), (0, 0, 1), l * (1 - .12 * (i % 2)), w, .10, 11, 1.2), cols[i % len(cols)], s.head, .15)

FOES = {}
