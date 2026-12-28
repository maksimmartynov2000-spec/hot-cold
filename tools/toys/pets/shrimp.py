from kit import *

def make(snap=False):
    """snap — «Креветка Щелчок», соперник 176: без маски и трубки, с гребнем и одной громадной клешнёй. Она только для портрета"""
    s = Rig('snap' if snap else 'shrimp', ['mask', 'glass', 'snork', 'dots', 'nose'], waist=(.52, .42, -.05), neck=(.10, 1.08, 0), ball=[0, 1.34, .08, .42], dx=-.17, mid=.75, mouth=[1.215, .24, 1.33, .86, 0], jaw=[.95, .070], twist=.35, spots=dict(tube=[.455, 1.95, .11]), cheek=[.275, 1.255, .085, .060], cheekUp=[.26, 1.20, .12, .08], eye=[.80, .36, -.2], skin=[.30, 20], blush=2.8)
    SK, CH = (V(0, 1.37, .08), V(.415, .345, .365)), (V(0, 1.245, .10), V(.385, .235, .345)); head = lambda p: smin(ell(p, *SK), ell(p, *CH), .12); E = seat(head, .178, 1.392, .117)
    # Панцирь — дуга из члеников, каждый чуть заходит на следующий; внутри дуги светлое брюшко
    C = curve([(.08, 1.30, -.10), (.36, 1.20, -.17), (.55, .94, -.17), (.54, .62, -.10), (.38, .34, .0), (.15, .16, .08), (-.02, .07, .12)], 34); R = np.interp(np.linspace(0, 1, 34), [0, .2, .45, .7, .88, 1], [.315, .325, .305, .245, .165, .115])
    def near_t(p):
        d = np.stack([((p - c) ** 2).sum(-1) for c in C], -1); i = np.clip(np.argmin(d, -1), 0, 32); best, bt = np.full(p.shape[:-1], 9.), np.zeros(p.shape[:-1])
        for j in (np.maximum(i - 1, 0), i):
            a, b = C[j], C[j + 1]; ab = b - a; t = np.clip(((p - a) * ab).sum(-1) / (ab * ab).sum(-1), 0, 1); u = (j + t) / 33; e = np.sqrt(((p - a - t[..., None] * ab) ** 2).sum(-1)); o = e < best; best, bt = np.where(o, e, best), np.where(o, u, bt)
        return best, bt
    groove = lambda p: (.5 - np.arctan2(p[..., 1] - .70, p[..., 0] - .10) / np.pi * 2.75) % 1
    def shell(p): f = groove(p); g = np.sqrt((p[..., 0] - .10) ** 2 + (p[..., 1] - .70) ** 2); return (chain(p, C, R, .03) + .036 * step(.18, .42, g) * np.maximum(f ** 2.2, 1 - step(.0, .20, f)) - .010) * .85
    BP = curve([(.08, 1.05, .10), (.20, .78, .12), (.19, .46, .12), (.05, .20, .13)], 9); BR = np.interp(np.linspace(0, 1, 9), [0, .4, .75, 1], [.250, .275, .225, .125]); belly = lambda p: chain(p, BP, BR, .02) - .013 * np.abs(np.sin(p[..., 1] * 18.5 + .6)) ** .7
    FAN = [((-.02, .08, .12), (-.33, .235, .10), .088), ((-.04, .06, .15), (-.45, .055, .17), .100), ((-.02, .04, .17), (-.33, -.055, .27), .088)]
    def fan(p):
        d = 9.
        for a, b, r in FAN: a, b = V(*a), V(*b); x = (b - a) / np.linalg.norm(b - a); m = (a + b) / 2; q = p - m; al = (q @ x); L = np.linalg.norm(b - a) / 2 + .09; pr = q - al[..., None] * x; w = r * 1.35 * (.75 + .35 * np.clip(al / L, -1, 1)); up = pr @ (V(.10, .42, .90) / np.linalg.norm(V(.10, .42, .90))); sd = np.sqrt(np.maximum((pr ** 2).sum(-1) - up ** 2, 0)); d = np.minimum(d, (np.sqrt((al / L) ** 2 + (sd / w) ** 2 + (up / .042) ** 2 + 1e-9) - 1) * .042)
        return d
    body = lambda p: smax(smin(smin(shell(p), belly(p), .03), fan(p), .035), -p[..., 1] - .12, .02); both = lambda p: np.minimum(head(p), body(p))
    TL = s.bone('tail', s.hips, (.10, .10, .10), ry=[('tail', .8), ('tip', .3)], rz=('tip', -.5), rx=('lL', .5))
    s.skin(head, (-.52, .92, -.38), (.52, 1.80, .56), .024, s.head, lambda v: (-.2,) * 4, 0, 1, both)
    def bw(v):
        t = near_t(v)[1]; t = np.where(belly(v) < shell(v), np.interp(v[:, 1], [.18, .5, .78, 1.05], [.88, .66, .40, .18]), t); f = fan(v) < .02; t = np.where(f, 1.1, t)
        b0 = np.where(t < .16, s.head, np.where(t < .74, s.chest, s.hips)); b1 = np.where(t < .16, s.chest, np.where(t < .74, s.hips, TL)); w = np.where(t < .16, 1 - step(-.02, .16, t) * .9, np.where(t < .74, 1 - step(.44, .74, t), 1 - step(.80, .96, t))); return b0, b1, w
    s.skin(body, (-.74, -.15, -.62), (1.16, 1.74, .56), .026, bw, lambda v: (np.where((fan(v) < .02) | (belly(v) < shell(v)), -.2, -.15 + .20 * (1 - step(.0, .11, np.minimum(groove(v), 1 - groove(v))))), np.where(fan(v) < .02, -.2, (shell(v) - belly(v)) * .8), -.2, -.2), 0, 0, both)
    # Четыре тонкие лапки с клешнями-варежками
    L1, L2 = .215, .20; AX = V(.62, -.785, 0); r = (.055, .062, .090, .062)
    for ch, y, x, off in (('', .925, .205, (0, 0, 0)), ('2', .690, .215, (-.02, -.235, .02))): [s.arm(n + ch, k, (x, y, .16), AX, L1, L2, r, cx=.14, tip=.15, off=(k * .14 + off[0], off[1], off[2])) for k, n in ((-1, 'L'), (1, 'R'))]
    X = L1 + L2
    def arm(p):
        d = chain(p, [V(-.05, 0, 0), V(L1, 0, 0), V(X, 0, 0)], [.056, .050, .042], .03); h = ell(p, V(X + .045, 0, 0), V(.082, .068, .055)); h = smin(h, cap(p, V(X + .07, -.025, 0), V(X + .150, -.035, .01), .046, .034), .02); return smin(d, smin(h, cap(p, V(X + .04, .035, 0), V(X + .115, .078, .01), .040, .030), .018), .035)
    def claw(p):                                            # громадная клешня: ладонь и два пальца, верхний отведён — вот-вот щёлкнет
        d = smin(chain(p, [V(-.05, 0, 0), V(L1, 0, 0), V(X, 0, 0)], [.062, .066, .080], .03), ell(p, V(X + .21, .015, 0), V(.275, .225, .155)), .06)
        d = smin(d, chain(p, [V(X + .32, -.105, 0), V(X + .54, -.145, .005), V(X + .72, -.045, .01)], [.130, .102, .036], .04), .04)
        return smin(d, chain(p, [V(X + .20, .150, 0), V(X + .36, .330, .005), V(X + .57, .350, .01), V(X + .715, .225, .015)], [.125, .130, .094, .032], .04), .03)
    for i in range(4):
        if snap and i == 1: s.limb(claw, (-.13, -.32, -.20), (X + .82, .54, .20), .022, i, lambda v: (-.2,) * 4, 0)
        else: s.limb(arm, (-.13, -.12, -.10), (X + .22, .16, .10), .018, i, lambda v: (-.2,) * 4, 0)
    for k in (-1, 1): s.eye(E * V(k, 1, 1), .117, s.head, k, yaw=k * 8); s.brow(k, (.190, 1.560, .375), .055, .017, .03, .018)
    # Усы: две длинные дуги, качаются на двух костях
    for i, (P, g) in enumerate(((((-.22, 1.44, .36), (-.52, 1.56, .34), (-.66, 1.78, .22), (-.48, 1.97, .08), (-.02, 2.02, .0), (.36, 1.97, -.04)), 1.), (((-.27, 1.36, .35), (-.62, 1.46, .32), (-.82, 1.72, .18), (-.68, 1.99, .02), (-.20, 2.12, -.06), (.20, 2.09, -.10)), .8))):
        c = curve(P, 40); a1 = s.bone('ant' + str(i), s.head, P[0], rz=('antA', g), rx=('antB', .3 * g)); a2 = s.bone('antt' + str(i), a1, c[18], rz=[('antB', g), ('antA', .4 * g)]); n = 9; w = np.repeat(1 - step(.32, .60, np.linspace(0, 1, 40)), n + 1); v, nn, t = tube(c, np.linspace(.024, .009, 40), n); s.T.add(v, nn, t, 16 * 4, (a1, a2, w), None, np.full((len(v), 4), -.9))
    if snap:                                                # вместо маски — гребешок
        for A, B, r in (((0, 1.62, .30), (0, 1.84, .42), .062), ((0, 1.68, .14), (0, 1.90, .19), .064), ((0, 1.68, -.03), (0, 1.86, -.06), .058), ((0, 1.62, -.18), (0, 1.76, -.26), .050)): s.put(tube([V(*A) + (V(*B) - V(*A)) * t for t in np.linspace(0, 1, 7)], r * np.array([1, .98, .86, .68, .46, .24, .03]), 12), 'dots', s.head, .3)
    else:
        # Маска для ныряния на лбу и трубка
        M, TI = V(0, 1.665, .285), (34, 0, 0); box = lambda p, c, b, r: np.sqrt((np.maximum(np.abs(p - c) - V(*b) + r, 0) ** 2).sum(-1)) + np.minimum((np.abs(p - c) - V(*b) + r).max(-1), 0) - r; loc = lambda p: rot(p, M, (-TI[0], 0, 0))
        nose = lambda q: ell(q, M + V(0, -.15, 0), V(.075, .075, .20)); fr = lambda p: smax(smax(box(loc(p), M, (.290, .160, .080), .078), -nose(loc(p)), .03), -box(loc(p), M + V(0, .012, .06), (.235, .105, .075), .05), .02)
        s.shape(fr, (-.38, 1.44, .05), (.38, 1.92, .54), .020, 'mask', s.head, .5); s.shape(lambda p: smax(box(loc(p), M + V(0, .012, .012), (.250, .118, .030), .03), -nose(loc(p)), .02), (-.32, 1.48, .08), (.32, 1.88, .50), .022, 'glass', s.head, 1.)
        a = np.linspace(.75, 2 * np.pi - .75, 30); s.put(tube(np.stack([np.sin(a) * .400, 1.560 + .07 * np.cos(a), .06 + np.cos(a) * .315], -1), .034, 10), 'mask', s.head, .3)
        P = curve([(.30, 1.255, .300), (.375, 1.275, .270), (.405, 1.40, .235), (.415, 1.62, .180), (.455, 1.93, .110)], 24); s.put(tube(P, .040, 12), 'snork', s.head, .5); s.put(tube(P[-5:] , .046, 12), 'mask', s.head, .4); s.put(sphere(P[-1] + V(0, .002, 0), V(.034, .014, .034), 12, 8), 'nose', s.head, .1); s.put(sphere(P[0], V(.045, .042, .042), 12, 8), 'snork', s.head, .5); s.put(tube(P[11:14], .055, 12), 'dots', s.head, .4)
    s.drops(((-.34, 1.62, .30), (.30, 1.50, .38), (-.36, 1.46, .34), (.225, 1.285, .425)))
    s.hard(s.head, *SK); s.hard(s.head, *CH); s.hard(s.chest, V(.17, .80, .10), V(.270, .34, .265)); [s.hard(s.chest if j < 20 else s.hips, C[j], np.full(3, R[j] * 1.02)) for j in (5, 9, 13, 17, 21, 25, 29)]; s.hard(s.chest, V(.18, .50, .12), V(.245, .26, .235))
    s.sdf = dict(head=head, body=body)
    if snap: return s.save(dict(base='#e0412f', dark='#b3261c', light='#f79c78', belly='#ffc79a', pink='#f08a70', iris='#4a2a14', nose='#3a1f1c', brow='#7f1a12', lid='#e85a46', blush='#c4202a', mask='#2fbfa8', glass='#a9d8d8', snork='#3cc9b2', dots='#a81f18'), dict(freckled=dict(spots=1)))
    return s.save(dict(base='#ea735a', dark='#cf4f3a', light='#f9b48e', belly='#f9bd90', pink='#f3a288', iris='#6b3a1c', nose='#3a1f1c', brow='#a5402c', lid='#f08e78', blush='#d2303a', mask='#2fbfa8', glass='#a9d8d8', snork='#3cc9b2', dots='#2b7fa0'), dict(
        neon=dict(dark='#1560c8', blush='#7a5cf0', base='#1f7df0', belly='#2ee6f2', lid='#3a92f7', brow='#0f3f96'), gold=dict(dark='#cf7f12', base='#efa02a', belly='#f28a35', lid='#f4b34a', brow='#94570a'), mint=dict(dark='#79b892', base='#9fd4b2', belly='#ece2b8', lid='#b2dfc2', brow='#4f8a68', blush='#e79a9a'),
        lilac=dict(dark='#a878bb', blush='#e0709a', base='#c79ad6', belly='#f2b0c4', lid='#d3addf', brow='#7a4f8c'), crimson=dict(dark='#971521', base='#c4222f', belly='#f0705c', lid='#d23a45', brow='#5f0a12', blush='#7f0a14'), star=dict(dark='#6a56c0', base='#33276b', belly='#b9cdf5', lid='#4a3a86', brow='#150d35', blush='#7a4f9c')))
