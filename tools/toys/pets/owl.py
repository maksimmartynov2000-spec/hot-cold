from kit import *

def make():
    s = Rig('owl', ['beak', 'tongue', 'foot', 'claw', 'metal'], waist=(0, .55, 0), neck=(0, 1.0, -.02), ball=[0, 1.36, 0, .56], pattern=1, cheek=[.36, 1.165, .115, .075], cheekUp=[.33, 1.12, .16, .10], eye=[.86, .36, -.2], blush=1.7)
    SK, JAW = (V(0, 1.39, -.01), V(.550, .515, .475)), (V(0, 1.20, .03), V(.520, .30, .43)); BEL, CHS = (V(0, .49, .02), V(.590, .510, .50)), (V(0, .84, 0), V(.510, .36, .42))
    horn = lambda q: chain(q, [V(.34, 1.66, .05), V(.455, 1.80, .06), V(.545, 1.90, .05), V(.600, 2.02, .01)], [.15, .105, .072, .016], .05)
    def head(p): q = mirror(p); return smin(smin(ell(q, *SK), ell(q, *JAW), .16), horn(q), .14)
    E = seat(head, .222, 1.375, .168)
    TA, TB = V(0, .16, -.36), V(0, -.02, -.80)
    def tail(p):
        d = 9.
        for x, r in ((-.20, .8), (0, 1.), (.20, .8)): B = V(x * 1.35, -.02, -.60 - .18 * r); d = np.minimum(d, chain(p * V(1, 1, 1), [TA + V(x * .4, 0, 0), (TA + B) / 2 + V(0, -.02, 0), B], [.10, .105, .035], .04))
        return d
    LEG = V(.215, .10, .02); leg = lambda q: ell(q, LEG, V(.17, .20, .17))
    def body(p): q = mirror(p); return smin(smin(blend(.20, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .8, 0), V(0, 1.05, 0), .38, .38)), leg(q), .10), tail(p), .08)
    both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .215, .16, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, TA, ry=('tail', 1), rx=('tip', -.4)); EL, ER = (s.bone('ear' + n, s.head, (k * .36, 1.64, .02), rz=('e' + n, k)) for k, n in ((-1, 'L'), (1, 'R'))); JB = s.bone('jaw', s.head, (0, 1.225, .40), rx=('open', 34))
    # Лицо: два светлых диска вокруг глаз и щёки; всё остальное бурое
    def hm(v):
        q, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; a = disc2(q, y, (.225, 1.375), (.275, .275)); b = disc2(q, y, (.16, 1.17), (.390, .215)); w = .02 * np.sin(np.arctan2(y - 1.33, q - .15) * 17); hn = horn(mirror(v)) < .035
        return np.where(hn & (y > 1.80), step(1.80, 1.86, y) * .2 - .05, -.2), np.where(z < -.02, -.3, smax(a, b, .10) * .25 + w), -.2, -.2
    s.skin(head, (-.76, .84, -.60), (.76, 2.06, .66), .027, lambda v: (np.full(len(v), s.head), np.where(v[:, 0] > 0, ER, EL), 1 - step(.14, -.02, horn(mirror(v))) * step(1.60, 1.76, v[:, 1])), hm, lambda v: (.62 - .34 * step(.05, .3, v[:, 2])) * step(.0, .06, ell(mirror(v), E, np.full(3, .160))), 1, both)
    bell = lambda v: np.where(v[:, 2] < 0, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, .58), (.420, .47)) * .30 + .018 * np.abs((v[:, 0] * 11 + 50) % 1 * 2 - 1))
    s.skin(body, (-.68, -.12, -.94), (.68, 1.46, .60), .029, lambda v: near({s.hips: ell(v, V(0, .40, 0), V(.50, .34, .44)), s.chest: ell(v, V(0, .86, 0), V(.42, .30, .36)), TL: tail(v), **dict(zip((LL, LR), halves(v, leg(mirror(v)) + .03)))}, .05), lambda v: (.10 - tail(v) * 2 - .12 + step(-.5, -.7, v[:, 2]) * .15 - .06, bell(v), -.2, -.2), lambda v: .58 - .40 * step(-.05, .06, bell(v)) - .25 * step(.12, .0, tail(v)), 0, both)
    # Крылья: перья веером, у кончиков темнее
    L1, L2 = .25, .24; r = (.10, .09, .080, .062); [s.arm(n, k, (.490, .860, .02), (.66, -.751, 0), L1, L2, r, tip=.20, tw=[.65, .82, .95], fin=[[-.1, .17], [.35, .20], [.8, .16]]) for k, n in ((-1, 'L'), (1, 'R'))]
    TIPS = [(.44, .06, .86, .10, .085), (.46, .01, .95, .00, .088), (.42, -.05, .91, -.11, .088), (.34, -.09, .81, -.21, .086), (.24, -.11, .65, -.27, .084), (.14, -.11, .46, -.26, .078), (.04, -.08, .28, -.22, .070)]; TIPS = [(a * .86, b * 1.12, c * .84, e * 1.15, t * 1.06) for a, b, c, e, t in TIPS]
    wing = feathers(L1, L2, TIPS, .15, .066); tipm = lambda v: np.max([np.clip(((v[:, 0] - a) * (c - a) + (v[:, 1] - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2), 0, 1.2) for a, b, c, e, _ in TIPS], 0)
    for i in (0, 1): s.limb(wing, (-.22, -.42, -.18), (1.08, .30, .18), .023, i, lambda v: ((tipm(v) - .62) * .5 * step(.2, .45, v[:, 0] + np.maximum(-v[:, 1], 0)) - .05, -.2, -.2, -.2), lambda v: .30 - .26 * step(.02, .30, v[:, 0] + np.maximum(-v[:, 1] - .05, 0)))
    for k, b in ((-1, LL), (1, LR)): birdfoot(s, k, .225, b, 'claw', .10, .115, size=1.05); s.eye(E * V(k, 1, 1), .168, s.head, k, yaw=k * 6)
    # Брови: длинные тёмные дуги от клюва к «ушкам»
    for k, n in ((-1, 'L'), (1, 'R')):
        b = s.bone('brow' + n, s.head, (k * .22, 1.64, .44), rz=('browT', -k), ty=('brow', .05)); P = curve([(k * .062, 1.590, .474), (k * .15, 1.655, .462), (k * .28, 1.695, .408), (k * .42, 1.715, .290), (k * .540, 1.775, .140)], 22); u = np.linspace(0, 1, 22); s.T.add(*tube(P, .009 + .027 * np.sin(np.pi * np.clip(u * .92 + .10, 0, 1)) ** .8, 12), 4, (b, s.head, 1.))
    # Клюв крючком и подвижный низ
    up = lambda p: chain(p * V(.92, 1, 1), [V(0, 1.300, .44), V(0, 1.262, .560), V(0, 1.172, .592)], [.094, .076, .018], .05); lo = lambda p: smax(ell(p, V(0, 1.185, .48), V(.072, .060, .105)), p[..., 1] - 1.200, .015)
    s.shape(up, (-.16, 1.08, .3), (.16, 1.44, .70), .016, 'beak', s.head, .45); s.shape(lo, (-.14, 1.08, .3), (.14, 1.24, .64), .016, 'beak', JB, .4, 'tongue', lambda v: np.where((v[:, 1] > 1.190) & (np.abs(v[:, 0]) < .058), .1, -.1)); s.put(sphere(V(0, 1.195, .43), V(.075, .055, .08), 18, 12), 'tongue', s.head, .1)
    # Уголки улыбки: поднимаются и опускаются вместе с настроением
    for k, n in ((-1, 'L'), (1, 'R')):
        b = s.bone('smile' + n, s.head, (k * .075, 1.205, .47), rz=('mouth', 24 * k)); xs = np.linspace(.070, .185, 9); ys = 1.203 - .030 * np.sin(np.linspace(0, np.pi, 9)) * .8 + (xs - .07) * .10; zs = np.array([seat(head, x, y, 1e-3)[2] for x, y in zip(xs, ys)]) + .010
        s.T.add(*tube(np.stack([k * xs, ys, zs], -1), .0115 * np.sqrt(np.clip(1 - np.linspace(-.2, .97, 9) ** 2, .05, 1)), 9), 4, (b, b, 1.))
    # Монокль и цепочка: сверху держится за голову, внизу лежит на груди
    C = V(.232, 1.372, .560); s.put(s.ring(C, .198, .0235, 14), 'metal', s.head, .9); s.put(s.ring(C, .175, .009, 14), 'metal', s.head, .9); s.lens(C, .178, 14, s.head, 1); s.put(sphere(V(.418, 1.352, .500), V(.026, .026, .026), 12, 8), 'metal', s.head, .9)
    P = curve([(.420, 1.335, .500), (.500, 1.20, .485), (.530, 1.05, .440), (.500, .90, .405), (.440, .80, .425)], 23)
    for i, c in enumerate(P): w = 1 - i / 22; s.put(sphere(c, V(.0165, .021, .0165), 9, 6), 'metal', (s.head, s.chest, w ** 1.3), .9)
    s.drops(((-.42, 1.66, .28), (.44, 1.60, .28), (-.30, 1.84, .22), (-.30, 1.215, .50)))
    s.hard(s.hips, *BEL); s.hard(s.chest, *CHS); s.hard(s.head, *SK); s.hard(s.head, *JAW); s.hard(s.head, V(0, 1.23, .55), V(.10, .12, .12)); s.hard(s.head, V(.232, 1.372, .55), V(.21, .21, .05), True)
    A = V(.66, -.751); A /= np.linalg.norm(A); s.meta['plume'] = [.490, .860, *A]
    s.sdf = dict(head=head, body=body)
    return s.save(dict(base='#b86f30', dark='#8a4a1e', light='#fbe6bd', belly='#f5d9a3', pink='#e79a9a', iris='#e08a12', nose='#1d1a20', brow='#7a3c18', lid='#e9c890', beak='#f2a01f', tongue='#b8323a', foot='#ee7f1a', claw='#4a2413', metal='#e0a12c'), dict(
        snowy=dict(base='#eef1f6', dark='#8d97a8', light='#ffffff', belly='#f7f9fc', brow='#d3dae4', lid='#e3e8f0', foot='#cfd6df', claw='#4c4a50', spots=1, spotc='#8b929e'), night=dict(base='#26315f', dark='#141b3c', light='#7f73d0', belly='#a08be0', brow='#151d42', lid='#6d62bd', iris='#c98a4a'),
        ruby=dict(base='#b1431f', dark='#7c2712', light='#fbe0b8', belly='#f4d3a2', brow='#7a230f', iris='#a8481a'), ash=dict(base='#a9adb6', dark='#7b808b', light='#fbeed6', belly='#f3e3c8', brow='#7d828d', lid='#e2d6bf'),
        moon=dict(base='#b3a3cd', dark='#8b7bb0', light='#efe6fb', belly='#e2d8f3', brow='#8f7fb3', iris='#8fb2cf', lid='#d5c9ea'), star=dict(base='#2f2160', dark='#1f1444', light='#5a47a2', belly='#4a3b8c', brow='#1d1340', lid='#4b3b8e', foot='#c07a35')))
