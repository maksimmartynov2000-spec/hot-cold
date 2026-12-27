from kit import *

def make():
    s = Rig('cham', ['frame', 'nose', 'tongue'], waist=(0, .56, 0), neck=(0, .95, -.02), ball=[0, 1.34, 0, .50], dx=-.10, mouth=[1.165, .10, 1.34, 1.72, 0], jaw=[1.65, .085], cheek=[.40, 1.20, .10, .065], cheekUp=[.40, 1.17, .14, .09], eye=[.74, .42], skin=[.42, 26], blush=.4)
    SK, JAW = (V(0, 1.39, -.02), V(.455, .335, .40)), (V(0, 1.185, .06), V(.485, .245, .435)); BEL, CHS = (V(0, .50, .01), V(.335, .335, .300)), (V(0, .76, 0), V(.275, .27, .235)); E = V(.262, 1.475, .272); T0 = V(.255, 1.480, .175); TR = V(.222, .222, .215)
    crest = lambda p: np.minimum(chain(p * V(1.35, 1, 1), [V(0, 1.62, .16), V(0, 1.80, .05), V(0, 2.03, -.02)], [.13, .095, .034], .06), chain(p * V(1.2, 1, 1), [V(0, 1.72, .02), V(0, 1.68, -.22), V(0, 1.45, -.40)], [.10, .08, .04], .06))
    def head(p):
        q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .14); d = smin(d, crest(p), .13); d = smin(d, ell(q, T0, TR), .05); d = smin(d, cap(q, V(.20, 1.655, .20), V(.40, 1.625, .14), .060, .045), .06); return d
    # Хвост улиткой: уходит вбок от туловища и закручивается
    a = np.linspace(0, 1, 34); th = np.pi * (-.62 + 3.75 * a); R = .275 * (1 - a) ** .85 + .022; SP = np.stack([.86 + np.cos(th) * R, .50 + np.sin(th) * R, -.30 + .05 * a], -1); TP = np.concatenate([curve([(0, .30, -.16), (.22, .15, -.27), (.52, .13, -.31), SP[0]], 9)[:-1], SP]); TR2 = np.interp(np.linspace(0, 1, len(TP)), [0, .16, .4, .75, 1], [.150, .120, .100, .066, .046])
    def tail(p):
        d = np.full(p.shape[:-1], 9.)
        for i in range(len(TP) - 1): d = np.minimum(d, cap(p, TP[i], TP[i + 1], TR2[i], TR2[i + 1]))
        return d
    def leg(q):
        d = cap(q, V(.175, .30, .0), V(.285, .14, .07), .145, .110); d = smin(d, cap(q, V(.285, .14, .07), V(.245, -.03, .0), .105, .080), .05); f = ell(q, V(.255, -.065, .06), V(.095, .060, .120))
        for x, z in ((-.080, .17), (.01, .205), (.095, .165)): f = smin(f, cap(q, V(.255, -.065, .08), V(.255 + x, -.072, z), .046, .050), .025)
        return smax(smin(d, f, .05), -q[..., 1] - .12, .02)
    def body(p): q = mirror(p); return smin(smin(blend(.18, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .8, 0), V(0, 1.02, 0), .20, .21)), leg(q), .08), tail(p), .06)
    both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .18, .30, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, (.10, .22, -.22), ry=('tail', .5), rz=('tail', .35)); TT = s.bone('tip', TL, (.62, .20, -.30), rz=[('tip', .8), ('curl', -1)]); CR = s.bone('crest', s.head, (0, 1.70, 0), rx=('eL', .35), rz=('tip', .15))
    def hm(v): y, z = v[:, 1], v[:, 2]; return -.2, np.where(z < 0, -.3, .5 * (1.10 - y - .30 * np.abs(v[:, 0]))), -.2, -.2
    s.skin(head, (-.60, .86, -.56), (.60, 2.12, .60), .025, lambda v: (np.full(len(v), s.head), np.full(len(v), CR), 1 - step(1.72, 1.92, v[:, 1])), hm, 0, 1, both)
    bell = lambda v: np.where(v[:, 2] < .0, -.3, smax(disc2(np.abs(v[:, 0]), v[:, 1], (0, .55), (.225, .32)), disc2(np.abs(v[:, 0]), v[:, 1], (0, .88), (.14, .24)), .2) * .22)
    def tw(v): d = np.stack([cap(v, TP[i], TP[i + 1], TR2[i], TR2[i + 1]) for i in range(len(TP) - 1)], -1); return np.argmin(d, -1) / len(TP)
    def bw(v):
        b0, b1, w = near({s.hips: ell(v, V(0, .44, 0), V(.32, .28, .28)), s.chest: ell(v, V(0, .84, 0), V(.27, .26, .22)), **dict(zip((LL, LR), halves(v, leg(mirror(v)) + .01)))}, .05); t = tail(v) < .012; u = tw(v); t &= u > .06; x = step(.10, .20, u); y = step(.26, .44, u); b0 = np.where(t, np.where(u < .22, s.hips, TL), b0); b1 = np.where(t, np.where(u < .22, TL, TT), b1); return b0, b1, np.where(t, np.where(u < .22, 1 - x, 1 - y), w)
    s.skin(body, (-.44, -.14, -.52), (1.26, 1.24, .42), .024, bw, lambda v: (-.2, bell(v), -.2, -.2), 0, 0, both)
    L1, L2 = .27, .28; r = (.100, .104, .085, .05); AX = (.62, -.785, 0); [s.arm(n, k, (.245, .845, .02), AX, L1, L2, r) for k, n in ((-1, 'L'), (1, 'R'))]
    def arm(p):
        d = cap(p, V(-.02, 0, 0), V(L1, 0, 0), .098, .082); d = smin(d, cap(p, V(L1, 0, 0), V(L1 + L2 - .03, 0, 0), .082, .066), .04); h = ell(p, V(.565, 0, 0), V(.080, .080, .058))
        for a, b in ((V(.66, .085, .015), 0), (V(.705, .0, .015), 0), (V(.665, -.085, .015), 0)): h = smin(h, cap(p, V(.575, a[1] * .45, 0), a, .038, .046), .025)
        return smin(d, h, .05)
    for i in (0, 1): s.limb(arm, (-.16, -.18, -.15), (.80, .18, .15), .021, i, lambda v: (-.2, -.2, -.2, -.2), 0)
    # Глаза в «башенках», круглые оранжевые очки
    for k in (-1, 1):
        s.eye(E * V(k, 1, 1), .180, s.head, k, yaw=k * 6); C = V(k * .272, 1.462, .488); s.put(s.ring(C, .232, .0285, k * 13), 'frame', s.head, .7); s.lens(C, .212, k * 13, s.head, k, .02); s.put(sphere(V(k * .505, 1.475, .418), V(.034, .040, .050), 14, 10), 'frame', s.head, .7)
        s.put(tube([(k * .505, 1.475, .39), (k * .515, 1.480, .22), (k * .480, 1.485, .02)], .018, 10), 'frame', s.head, .7)
        s.put(sphere(V(k * .062, 1.292, .478), V(.020, .015, .014), 12, 8), 'nose', s.head, .1)
    s.put(tube(curve([(-.052, 1.468, .534), (0, 1.492, .546), (.052, 1.468, .534)], 9), .022, 10), 'frame', s.head, .7)
    TB = s.bone('tongue', s.head, (0, 1.14, .3), tz=('tong', 1)); z = np.linspace(.05, .40, 16); v, n, t = tube(np.stack([z * 0, 1.135 - .01 * z, z], -1), np.r_[np.full(11, .036), .046, .064, .072, .062, .024], 12); w = np.repeat(np.clip((z - .05) / .33, 0, 1), 13); s.T.add(v, n, t, 7, (TB, s.head, w), None, np.tile([s.acc.index('tongue') / 127, .4, -1, s.acc.index('tongue') / 127], (len(v), 1)))
    s.drops(((-.40, 1.70, .22), (.42, 1.66, .22), (.20, 1.86, .18), (-.31, 1.265, .440)))
    s.hard(s.hips, *BEL); s.hard(s.chest, *CHS); s.hard(s.hips, V(.24, .14, .04), V(.15, .22, .14), True); s.hard(s.head, *SK); s.hard(s.head, *JAW); s.hard(s.head, V(.272, 1.462, .42), V(.25, .25, .10), True)
    s.sdf = dict(head=head, body=body)
    return s.save(dict(base='#55ad2b', dark='#2f7d1e', light='#a5d46a', belly='#cfe6a0', pink='#8fc65f', iris='#3f8a2c', nose='#1f4a17', brow='#2f7d1e', lid='#5cb83a', frame='#e8641b', tongue='#e0506a', blush='#d96a3a'), dict(
        lava=dict(base='#d9471a', light='#f0932b', belly='#f7bd3c', iris='#c4621a', lid='#e2602c', nose='#6b1d0a'), ocean=dict(base='#1390b8', light='#5cc6d8', belly='#a9e6df', iris='#1f7fa8', lid='#2aa6cc', nose='#084459'),
        lemon=dict(base='#e2b81a', light='#f4dc6a', belly='#f8edb8', iris='#6f8f7a', lid='#ecca3c', nose='#7a5c08'), berry=dict(base='#a8308f', light='#d977bd', belly='#f3b5d6', iris='#5f3f86', lid='#bb48a3', nose='#4d1040'),
        midnight=dict(base='#12404a', light='#3b7d80', belly='#a9c9d8', iris='#1f8a9c', lid='#1c5660', nose='#061b20', frame='#e8641b'), star=dict(base='#352766', light='#6a56b0', belly='#8a78d0', lid='#4a3a86', nose='#140d30')))
