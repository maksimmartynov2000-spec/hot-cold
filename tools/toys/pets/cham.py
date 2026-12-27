from kit import *

def make():
    s = Rig('cham', ['frame', 'nose', 'tongue', 'fan', 'fan2'], waist=(0, .56, 0), neck=(0, .95, -.02), ball=[0, 1.34, 0, .50], dx=-.10, mouth=[1.165, .10, 1.34, 1.72, 0], jaw=[1.65, .085], cheek=[.40, 1.20, .10, .065], cheekUp=[.40, 1.17, .14, .09], eye=[.74, .42], skin=[.30, 20], blush=.4)
    SK, JAW = (V(0, 1.39, -.02), V(.465, .335, .40)), (V(0, 1.185, .06), V(.515, .235, .445)); BEL, CHS = (V(0, .50, .01), V(.400, .370, .355)), (V(0, .78, 0), V(.335, .29, .285)); E = V(.262, 1.475, .272); T0 = V(.255, 1.480, .175); TR = V(.222, .222, .215)
    crest = lambda p: np.minimum(chain(p * V(1.35, 1, 1), [V(0, 1.62, .16), V(0, 1.78, .06), V(0, 1.96, -.02)], [.15, .105, .042], .08), chain(p * V(1.2, 1, 1), [V(0, 1.72, .02), V(0, 1.68, -.22), V(0, 1.45, -.40)], [.10, .08, .04], .06))
    def head(p):
        q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .14); d = smin(d, crest(p), .13); d = smin(d, ell(q, T0, TR), .05); d = smin(d, cap(q, V(.20, 1.655, .20), V(.40, 1.625, .14), .060, .045), .06); return d
    # Хвост улиткой: уходит вбок от туловища и закручивается
    a = np.linspace(0, 1, 34); th = np.pi * (-.62 + 3.75 * a); R = .275 * (1 - a) ** .85 + .022; SP = np.stack([.86 + np.cos(th) * R, .50 + np.sin(th) * R, -.30 + .05 * a], -1); TP = np.concatenate([curve([(0, .30, -.16), (.22, .15, -.27), (.52, .13, -.31), SP[0]], 9)[:-1], SP]); TR2 = np.interp(np.linspace(0, 1, len(TP)), [0, .16, .4, .75, 1], [.150, .120, .100, .066, .046])
    def tail(p):
        d = np.full(p.shape[:-1], 9.)
        for i in range(5): d = np.minimum(d, cap(p, TP[i], TP[i + 1], TR2[i], TR2[i + 1]))
        return d                                           # в общей сетке только корень хвоста, дальше — гладкая трубка
    def leg(q):
        d = cap(q, V(.195, .30, .0), V(.310, .15, .07), .175, .135); d = smin(d, cap(q, V(.310, .15, .07), V(.265, -.03, .0), .130, .100), .06); f = ell(q, V(.265, -.065, .06), V(.110, .065, .130))
        for x, z in ((-.080, .17), (.01, .205), (.095, .165)): f = smin(f, cap(q, V(.255, -.065, .08), V(.255 + x, -.072, z), .046, .050), .025)
        return smax(smin(d, f, .05), -q[..., 1] - .12, .02)
    def body(p): q = mirror(p); return smin(smin(blend(.18, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .8, 0), V(0, 1.02, 0), .25, .25)), leg(q), .08), tail(p), .06)
    both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .18, .30, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, (.10, .22, -.22), ry=('tail', .5), rz=('tail', .35)); TT = s.bone('tip', TL, (.62, .20, -.30), rz=[('tip', .8), ('curl', -1)]); CR = s.bone('crest', s.head, (0, 1.70, 0), rx=('eL', .35), rz=('tip', .15))
    def hm(v): y, z = v[:, 1], v[:, 2]; return -.2, np.where(z < 0, -.3, .5 * (1.10 - y - .30 * np.abs(v[:, 0]))), -.2, -.2
    s.skin(head, (-.60, .86, -.56), (.60, 2.12, .60), .025, lambda v: (np.full(len(v), s.head), np.full(len(v), CR), 1 - step(1.72, 1.92, v[:, 1])), hm, 0, 1, both)
    bell = lambda v: np.where(v[:, 2] < .0, -.3, smax(disc2(np.abs(v[:, 0]), v[:, 1], (0, .55), (.285, .355)), disc2(np.abs(v[:, 0]), v[:, 1], (0, .90), (.19, .26)), .2) * .22)
    def bw(v):
        b0, b1, w = near({s.hips: ell(v, V(0, .44, 0), V(.32, .28, .28)), s.chest: ell(v, V(0, .84, 0), V(.27, .26, .22)), **dict(zip((LL, LR), halves(v, leg(mirror(v)) + .01)))}, .05); x = step(.20, .50, v[:, 0]); t = (tail(v) < .03) & (v[:, 0] > .20); return np.where(t, s.hips, b0), np.where(t, TL, b1), np.where(t, 1 - x, w)
    s.skin(body, (-.44, -.14, -.52), (.80, 1.24, .42), .024, bw, lambda v: (-.2, bell(v), -.2, -.2), 0, 0, both)
    c = curve(TP[3:], 72); u = np.linspace(0, 1, 72); rr = np.interp(u, np.linspace(0, 1, len(TP) - 3), TR2[3:]) + .002; v, n, t = tube(c, np.append(rr[:-1], .030), 16); v = np.concatenate([v]); u = np.repeat(u, 17); x, y = step(.20, .50, v[:, 0]), step(.14, .46, u); o = u < .14
    s.T.add(v, n, t, 0, (np.where(o, s.hips, TL), np.where(o, TL, TT), np.where(o, 1 - x, 1 - y)), shade(lambda p: np.minimum(both(p), chain(p, TP[5:], TR2[5:], .001)), v, n, .2), np.full((len(v), 4), -.9)); s.T.add(*sphere(TP[-1], np.full(3, .047), 14, 10)[:3], 0, (TT, TT, 1.), None, np.full((15 * 11, 4), -.9))
    L1, L2 = .26, .26; r = (.110, .120, .098, .06); AX = (.62, -.785, 0); AL = [s.arm(n, k, (.300, .865, .02), AX, L1, L2, r) for k, n in ((-1, 'L'), (1, 'R'))]
    def arm(p):
        d = cap(p, V(-.02, 0, 0), V(L1, 0, 0), .120, .104); d = smin(d, cap(p, V(L1, 0, 0), V(L1 + L2 - .03, 0, 0), .104, .084), .05); h = ell(p, V(.540, 0, 0), V(.092, .092, .070))
        for a, b in ((V(.635, .090, .015), 0), (V(.680, .0, .015), 0), (V(.640, -.090, .015), 0)): h = smin(h, cap(p, V(.550, a[1] * .45, 0), a, .046, .054), .025)
        return smin(d, h, .05)
    for i in (0, 1): s.limb(arm, (-.16, -.18, -.15), (.80, .18, .15), .021, i, lambda v: (-.2, -.2, -.2, -.2), 0)
    # Веер: девять складок из кулака, пока не жарко — свёрнут в точку
    A = V(*AX); A /= np.linalg.norm(A); LA = np.cross(Z, A); O = V(.300, .865, .02) + A * (L1 + L2 + .035) + Z * .045; FB = s.bone('fan', AL[1] + 3, O, sc=[('one', -1), ('fan', 1)]); W = lambda x: O + x[:, :1] * A + x[:, 1:2] * LA + x[:, 2:] * Z
    for i in range(9):
        a0, a1 = np.radians(-68 + 136 / 9 * i), np.radians(-68 + 136 / 9 * (i + 1)); am = (a0 + a1) / 2; rows = [[V(np.cos(a) * r, np.sin(a) * r, .018 * z * r / .4) for a, z in ((a0, -1), (am, 1), (a1, -1))] for r in np.linspace(.07, .43, 5)]; v, n, t = sheet(rows); s.put((W(v), np.tile(flat(V(.15, .35, 1)), (len(v), 1)) + (W(n) - O) * .25, t), 'fan' if i % 2 else 'fan2', FB, .1)
        s.put(tube(W(np.array([[np.cos(a0) * r, np.sin(a0) * r, -.02 * r / .4] for r in np.linspace(.0, .435, 5)])), .0085, 7), 'frame', FB, .3)
    s.put(tube(W(np.array([[np.cos(a) * .43, np.sin(a) * .43, 0] for a in np.radians(np.linspace(-68, 68, 24))])), .013, 8), 'frame', FB, .3); s.put(sphere(O, V(.030, .030, .030), 12, 8), 'frame', FB, .5)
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
    return s.save(dict(base='#55ad2b', dark='#2f7d1e', light='#a5d46a', belly='#cfe6a0', pink='#8fc65f', iris='#3f8a2c', nose='#1f4a17', brow='#2f7d1e', lid='#5cb83a', frame='#e8641b', tongue='#e0506a', fan='#5fc4e8', fan2='#d8f2fb', blush='#d96a3a'), dict(
        lava=dict(base='#d9471a', light='#f0932b', belly='#f7bd3c', iris='#c4621a', lid='#e2602c', nose='#6b1d0a'), ocean=dict(base='#1390b8', light='#5cc6d8', belly='#a9e6df', iris='#1f7fa8', lid='#2aa6cc', nose='#084459'),
        lemon=dict(base='#e2b81a', light='#f4dc6a', belly='#f8edb8', iris='#6f8f7a', lid='#ecca3c', nose='#7a5c08'), berry=dict(base='#a8308f', light='#d977bd', belly='#f3b5d6', iris='#5f3f86', lid='#bb48a3', nose='#4d1040'),
        midnight=dict(base='#12404a', light='#3b7d80', belly='#a9c9d8', iris='#1f8a9c', lid='#1c5660', nose='#061b20', frame='#e8641b'), star=dict(base='#352766', light='#6a56b0', belly='#8a78d0', lid='#4a3a86', nose='#140d30')))
