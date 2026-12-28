from kit import *

def make(boss=False):
    """boss — «Огненный дракон», соперник 40: без лётных очков, с золотыми рогами, пламенем и клыками. Он только для портрета"""
    s = Rig('boss' if boss else 'dragon', ['horn', 'spike', 'metal', 'strap', 'glass', 'web', 'nose', 'claw'] + ['fire', 'spark'] * boss, waist=(0, .56, 0), neck=(0, .99, -.02), ball=[0, 1.36, 0, .52], pattern=2, mouth=[1.140, .26, 1.27, 1.34, 0], jaw=[1.3, .095], spots=dict(mouth=[0, 1.10, .56]), cheek=[.365, 1.20, .10, .065], cheekUp=[.36, 1.14, .14, .09], eye=[.80, .38, -.2], skin=[.26, 20], blush=1.6)
    SK, MUZ = (V(0, 1.41, -.02), V(.485, .455, .44)), (V(0, 1.185, .15), V(.340, .200, .395)); JAW = (V(0, 1.14, .0), V(.300, .18, .32)); BEL, CHS, LEG = (V(0, .48, .02), V(.505, .455, .445)), (V(0, .81, 0), V(.410, .33, .345)), (V(.255, .12, .02), V(.215, .28, .215))
    EC = V(.545, 1.505, -.05)
    def ear(q):                                             # ушко-плавник с тремя зубцами
        d = 9.
        for a, r in ((V(.720, 1.680, -.09), .026), (V(.700, 1.530, -.10), .050), (V(.620, 1.440, -.09), .050)): d = np.minimum(d, chain(q * V(1, 1, 1.25), [V(.42, 1.52, -.05), (V(.42, 1.52, -.05) + a) / 2 * V(1, 1, 1.25) + V(0, 0, .01), a * V(1, 1, 1.25)], [.095, .080, r], .04))
        return smax(d, -ell(q, V(.625, 1.525, .015), V(.115, .085, .055)), .03)
    def head(p):
        q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .10); d = smin(d, ell(p, *MUZ), .12); d = smin(d, ell(q, V(.125, 1.275, .485), V(.085, .070, .075)), .06); return smin(d, ear(q), .04)
    E = seat(head, .200, 1.430, .150)
    TP = curve([(0, .30, -.22), (.22, .14, -.42), (.55, .10, -.50), (.82, .30, -.46), (.90, .56, -.40)], 16); TR = np.interp(np.linspace(0, 1, 16), [0, .3, .7, 1], [.215, .155, .090, .055])
    tail = lambda p: chain(p, TP, TR, .02)
    def leg(q):
        d = cap(q, V(.235, .26, .02), V(.255, .04, .02), .225, .185); f = ell(q, V(.255, -.03, .09), V(.180, .100, .205))
        for x, z in ((-.095, .255), (0, .285), (.095, .255)): f = smin(f, ell(q, V(.25 + x, -.055, z), V(.056, .060, .066)), .018)
        return smax(smin(d, f, .08), -q[..., 1] - .12, .03)
    def body(p): q = mirror(p); return smin(smin(blend(.20, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .85, 0), V(0, 1.05, 0), .25, .25)), leg(q), .08), tail(p), .08)
    both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .2, .28, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, (.08, .22, -.28), ry=('tail', .8), rz=('tail', .3)); TT = s.bone('tip', TL, TP[8], rz=('tip', .8), ry=('tip', .5)); EL, ER = (s.bone('ear' + n, s.head, EC * V(k, 1, 1), rz=('e' + n, k), rx=('e' + n, -.2)) for k, n in ((-1, 'L'), (1, 'R')))
    def hm(v):
        q, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; lt = np.where(z < -.06, -.3, np.minimum(1.128 - y + .10 * step(.02, .30, q), disc2(q, y, (0, 1.10), (.335, .26)) * .25)); inn = np.where(ear(mirror(v)) < .03, .012 - ell(mirror(v), V(.625, 1.525, .015), V(.120, .088, .060)), -.2); return inn, np.where(q > .47, np.minimum(lt, .02 * (1.30 - y) - (q - .47)), lt), -.2, -.2
    s.skin(head, (-.86, .86, -.56), (.86, 1.92, .68), .026, lambda v: (np.full(len(v), s.head), np.where(v[:, 0] > 0, ER, EL), 1 - step(.46, .58, np.abs(v[:, 0])) * step(1.32, 1.38, v[:, 1])), hm, 0, 1, both)
    bell = lambda v: np.where(v[:, 2] < .02, -.3, smax(disc2(np.abs(v[:, 0]), v[:, 1], (0, .52), (.345, .42)), disc2(np.abs(v[:, 0]), v[:, 1], (0, .92), (.24, .30)), .2) * .28)
    def bw(v): l, r = halves(v, leg(mirror(v))); return near({s.hips: ell(v, V(0, .42, 0), V(.42, .34, .36)), s.chest: ell(v, V(0, .84, 0), V(.32, .27, .26)), LL: l, LR: r, TL: chain(v, TP[2:9], TR[2:9]), TT: chain(v, TP[8:], TR[8:])}, .045)
    under = lambda v: np.where(tail(v) < .02, (-(grad(tail, v)[:, 1]) - .45) * .3, -.3)
    s.skin(body, (-.56, -.16, -.76), (1.06, 1.36, .54), .028, bw, lambda v: (-.2, bell(v), -.2, np.where(v[:, 0] > .30, under(v), -.3)), 0, 0, both)
    L1, L2 = .27, .27; AX = V(.70, -.714, 0); r = (.145, .140, .125, .078); AL = [s.arm(n, k, (.365, .860, 0), AX, L1, L2, r) for k, n in ((-1, 'L'), (1, 'R'))]
    FG = ((V(.625, .062, .01), V(.668, .076, .02)), (V(.635, -.006, .01), V(.688, -.010, .02)), (V(.625, -.072, .01), V(.666, -.088, .02)), (V(.535, .10, .02), V(.580, .150, .035)))
    def arm(p):
        d = cap(p, V(0, 0, 0), V(L1, 0, 0), .160, .142); d = smin(d, cap(p, V(L1, 0, 0), V(L1 + .20, 0, 0), .142, .120), .05); h = ell(p, V(L1 + L2 - .005, 0, 0), V(.128, .124, .100))
        for a, b in FG: h = smin(h, cap(p, a, b, .052, .046), .026)
        return smin(d, h, .05)
    LA = np.cross(Z, AX)
    for i, (k, b) in enumerate(zip((-1, 1), AL)):
        s.limb(arm, (-.20, -.22, -.20), (.80, .24, .20), .024, i, lambda v: (-.2,) * 4, 0)
        for a, c in FG: x = c + (c - a) * .55 + V(0, 0, .004); q = (V(.365, .860, 0) + x[0] * AX + x[1] * LA + x[2] * Z) * V(k, 1, 1); s.put(sphere(q, V(.026, .030, .026), 10, 7), 'claw', b + 3, .5)
    H1 = s.head
    for k, side in ((-1, LL), (1, LR)):
        for x, z in ((-.095, .312), (0, .342), (.095, .312)): s.put(sphere(V(k * (.25 + x), -.072, z), V(.024, .026, .036), 12, 8), 'claw', side, .5)
        s.eye(E * V(k, 1, 1), .150, s.head, k, yaw=k * 8); s.brow(k, (.215, 1.645, .375), .072, .024, .04, .024); s.put(sphere(V(k * .115, 1.302, .548), V(.026, .018, .014), 12, 8), 'nose', H1, .1)
        hp = curve([(k * .235, 1.74, -.02), (k * .440, 1.86, .0), (k * .560, 2.03, .05), (k * .500, 2.23, .10)] if boss else [(k * .235, 1.74, -.02), (k * .300, 1.93, -.02), (k * .315, 2.06, .04)], 11); u = np.linspace(0, 1, 11); s.put(tube(hp, ((.128 if boss else .088) * (1 - u) ** .7 + .008) * (1 + .05 * np.sin(u * 34)), 14), 'horn', H1, .8 if boss else .3)
        if boss: s.put(tube(curve([(k * .150, 1.232, .500), (k * .158, 1.180, .535), (k * .150, 1.118, .545)], 7), .036 * (1 - np.linspace(0, 1, 7)) ** .6 + .003, 10), 'claw', H1, .7); continue
        # Лётные очки на лбу
        C = V(k * .180, 1.750, .325); T = (-26, k * 14, 0); O = V(0, 0, 0)
        def turn(pc): v = rot(rot(pc[0], O, (0, -k * 14, 0)), O, (24, 0, 0)) + C; n = rot(rot(pc[1], O, (0, -k * 14, 0)), O, (24, 0, 0)); return (v, n, *pc[2:])
        s.put(turn(s.ring(O, .124, .030, 0)), 'metal', H1, .9); s.put(turn(s.ring(V(0, 0, -.060), .122, .034, 0)), 'strap', H1, .2); s.put(turn(sphere(V(0, 0, -.02), V(.115, .115, .040), 26, 16)), 'glass', H1, 1.)
    if boss:                                                # пламя на лбу: большой язык и два малых, внутри жёлтое
        FL = [(curve(P, 6), np.array(r)) for P, r in (([(0, 1.80, .24), (.03, 1.96, .25), (-.035, 2.12, .23), (.05, 2.36, .19)], [.070, .112, .120, .094, .056, .010]), ([(-.09, 1.78, .24), (-.15, 1.90, .25), (-.13, 2.00, .24), (-.19, 2.14, .22)], [.040, .060, .062, .048, .028, .008]), ([(.09, 1.78, .24), (.15, 1.88, .25), (.13, 1.96, .24), (.18, 2.06, .22)], [.036, .054, .056, .043, .024, .008]))]
        def fl(p):
            d = 9.
            for P, r in FL: d = smin(np.full(p.shape[:-1], 9.) if isinstance(d, float) else d, chain(p, P, r, .04), .03)
            return d
        s.shape(fl, (-.36, 1.62, .04), (.36, 2.44, .42), .018, 'fire', H1, .5, 'spark', lambda v: np.where(v[:, 2] < .22, -.2, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.90), (.075, .20)) * .25))
    else:
        a = np.linspace(.62, 2 * np.pi - .62, 34); s.put(tube(np.stack([np.sin(a) * .478, 1.675 + .035 * np.cos(a), np.cos(a) * .395 - .01], -1), .042, 10), 'strap', H1, .15); s.put(sphere(V(0, 1.735, .385), V(.058, .032, .030), 14, 10), 'metal', H1, .9)
    # Гребень: на голове, спине и хвосте
    cone = lambda A, B, r: tube([A + (B - A) * t for t in np.linspace(0, 1, 7)], r * np.array([1, .98, .86, .68, .46, .24, .03]), 12)
    for A, B, r in (((0, 1.80, .10), (0, 2.03, .05), .070), ((0, 1.80, -.08), (0, 2.07, -.17), .080), ((0, 1.70, -.26), (0, 1.93, -.41), .075), ((0, 1.48, -.38), (0, 1.62, -.58), .066)): s.put(cone(V(*A), V(*B), r), 'spike', H1, .2)
    for A, B, r, b in (((0, .98, -.22), (0, 1.08, -.40), .060, s.chest), ((0, .78, -.27), (0, .86, -.46), .066, s.chest), ((0, .56, -.36), (0, .63, -.55), .066, s.hips)): s.put(cone(V(*A), V(*B), r), 'spike', b, .2)
    for i in (4, 6, 8, 10, 12): s.put(cone(TP[i] + V(-.02, TR[i] * .6, 0), TP[i] + V(-.05, TR[i] + .085, -.01), .050 - i * .0015), 'spike', TL if i < 8 else TT, .2)
    TE = TP[-1]; sp = lambda p: smin(smax(ell(rot(p, TE, (0, 0, -8)), TE + V(0, .10, 0), V(.125, .125, .055)), -9 + 0 * p[..., 0], .01), chain(p, [TE + V(0, .12, 0), TE + V(.02, .20, 0), TE + V(.035, .285, 0)], [.085, .055, .014], .03), .03); s.shape(sp, TE + V(-.18, -.08, -.12), TE + V(.20, .34, .12), .020, 'spike', TT, .3)
    # Крылья летучей мыши: пальцы — трубки, между ними перепонка
    for k, n in ((-1, 'L'), (1, 'R')):
        F = V(k, 1, 1); R0, W1 = V(.15, .88, -.29), V(.48, 1.30, -.38); b1 = s.bone('wing' + n, s.chest, R0 * F, rz=('wing', k), ry=('wing', -k * .5)); b2 = s.bone('wtip' + n, b1, W1 * F, rz=('wtip', k), ry=('wtip', -k * .5))
        F1 = [V(1.00, 1.16, -.44), V(1.00, .90, -.42), V(.76, .76, -.40), V(.44, .68, -.37)]; s.put(tube(curve([R0, V(.26, 1.06, -.32), W1], 9), np.linspace(.050, .040, 9), 10), 'spike', b1, .25, k=k)
        fing = [curve([W1, (W1 + e) / 2 + V(.02, .07 * (1 - j * .35), -.02), e], 9) for j, e in enumerate(F1)]
        for j, c in enumerate(fing[:3]): s.put(tube(c, np.linspace(.034, .010, 9), 8), 'spike', b2, .25, k=k)
        s.put(sphere(W1 + V(.0, .045, 0), V(.030, .065, .030), 10, 8), 'claw', b2, .4, k=k)
        for j in range(3):                                  # перепонка между пальцами, край вогнут
            A, B = fing[j], fing[j + 1]; rows = [[A[i] * (1 - t) + B[i] * t + (W1 - (A[i] + B[i]) / 2) * (.30 * 4 * t * (1 - t) * (i / 8) ** 2) + V(0, 0, -.03 * np.sin(np.pi * t) * i / 8) for t in np.linspace(0, 1, 9)] for i in range(9)]; pc = sheet(rows); w = np.ones(81) if j < 2 else np.clip(1 - np.tile(np.linspace(0, 1, 9), 9) * 1.0, 0, 1); s.put(pc, 'web', (b2, b1, w), .1, k=k)
        A = fing[3]; Bk = curve([W1, V(.24, 1.0, -.31), V(.12, .72, -.29)], 9); rows = [[A[i] * (1 - t) + Bk[i] * t + (W1 - (A[i] + Bk[i]) / 2) * (.26 * 4 * t * (1 - t) * (i / 8) ** 2) for t in np.linspace(0, 1, 7)] for i in range(9)]; s.put(sheet(rows), 'web', b1, .1, k=k)
    s.drops(((-.40, 1.66, .26), (.42, 1.60, .26), (.02, 1.86, .28), (.305, 1.275, .400)))
    s.hard(s.hips, *BEL); s.hard(s.hips, *LEG, True); s.hard(s.chest, *CHS); [s.hard(s.head, *x) for x in (SK, JAW, MUZ)]; s.hard(s.head, V(.185, 1.735, .34), V(.17, .17, .08), True)
    s.sdf = dict(head=head, body=body)
    if boss: return s.save(dict(base='#b3210f', dark='#f0a02a', light='#f7b63a', belly='#f7c04a', pink='#f0a060', blush='#ff6a2a', iris='#d9760a', nose='#4a0a04', brow='#5f0d05', lid='#c93318', horn='#e8ac34', spike='#e2571a', metal='#c08a3a', strap='#5a3a22', glass='#7fb4b8', web='#f0881c', claw='#fff0cf', fire='#ff7a12', spark='#ffd84a'))
    return s.save(dict(base='#cf4a24', dark='#f0a05a', light='#f7cf86', belly='#f8d987', pink='#f3b98a', blush='#ee6a4a', iris='#7a4a1a', nose='#5a160a', brow='#7c1d0c', lid='#dc5a34', horn='#e6c894', spike='#bf3d1c', metal='#c08a3a', strap='#5a3a22', glass='#7fb4b8', web='#f0983c', claw='#4a1c14'), dict(
        emerald=dict(base='#1f8a4c', dark='#e8b878', light='#f3cf7c', belly='#f2cf78', iris='#2f8a3c', nose='#0a3a20', brow='#0d4a28', lid='#2c9d5b', spike='#157a45', web='#dfa23c'), frost=dict(base='#bcd9ea', dark='#8fb8d2', light='#e8f5fc', belly='#dff0fa', iris='#4a8fb8', nose='#5f8ba6', brow='#5f8ba6', lid='#cde5f2', horn='#dcedf7', spike='#d3e9f6', web='#a9cde2', claw='#e8f5fc'),
        gold=dict(base='#d79a22', dark='#f3cf7c', light='#f9e2a0', belly='#fbeab4', iris='#7a4a1a', nose='#6b4408', brow='#7a4f0a', lid='#e2ab38', spike='#c8860f', web='#f0c04a', horn='#f3dcaa'), amethyst=dict(base='#8a3aa8', dark='#dfa2c6', light='#d9a8e2', belly='#cfa4e6', iris='#5a2f7a', nose='#3f1452', brow='#4a1a5f', lid='#9c4cba', spike='#74288f', web='#cf86b8'),
        obsidian=dict(base='#33343c', dark='#e8641b', light='#4a4b55', belly='#ef7420', iris='#d9651a', nose='#0f0f14', brow='#121218', lid='#44454f', spike='#26272e', web='#4a4b55', horn='#5a5a63', claw='#ef7420', cracks=1), star=dict(base='#3a2a86', dark='#8a68d0', light='#6a56b8', belly='#5d4cb0', nose='#130c33', brow='#1a1145', lid='#4a3a98', spike='#6a50c4', web='#5a46a8', horn='#8a78d0', claw='#1a1145')))
