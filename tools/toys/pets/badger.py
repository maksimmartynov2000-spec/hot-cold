from kit import *

def make():
    s = Rig('badger', ['nose'], mouth=[1.092, .34, 1.24, 1, 1], cheek=[.395, 1.150, .120, .080], cheekUp=[.33, 1.09, .17, .10]); E = [V(.212, 1.375, .392), .143]; EC = V(.425, 1.715, -.05); ED = V(.435, 1.71, .055)
    ear = lambda q: smax(ell(rot(q, EC, (0, 14, -26)), EC, V(.178, .178, .095)), -ell(rot(q, ED, (0, 14, -26)), ED, V(.115, .118, .078)), .045)
    def tufts(p): return np.minimum(np.minimum(cap(p, V(.0, 1.81, .06), V(-.055, 1.995, .15), .095, .016), cap(p, V(.055, 1.81, .04), V(.165, 1.955, .11), .080, .016)), cap(p, V(-.055, 1.81, .04), V(-.195, 1.915, .09), .075, .016))
    # Поверхности, сквозь которые лапе нельзя: центр, полуоси. Из них же собраны голова и туловище
    DOME, FACE, MUZ, CHIN = (V(0, 1.40, -.01), V(.575, .485, .505)), (V(0, 1.215, .06), V(.595, .285, .455)), (V(0, 1.155, .43), V(.245, .155, .205)), (V(0, 1.045, .33), V(.21, .105, .19))
    BEL, CHS, LEG = (V(0, .465, .02), V(.505, .435, .425)), (V(0, .775, 0), V(.415, .31, .32)), (V(.225, .10, .03), V(.20, .28, .19))
    def head(p):
        q = mirror(p); d = smin(ell(q, *DOME), ell(q, *FACE), .16)
        d = smin(d, cap(q, V(.47, 1.215, .06), V(.735, 1.185, .03), .13, .022), .10); d = smin(d, cap(q, V(.45, 1.13, .06), V(.665, 1.045, .04), .13, .022), .09)
        d = smin(d, ell(q, *MUZ), .12); d = smin(d, ell(q, *CHIN), .09)
        d = smin(d, tufts(p), .05); d = smax(d, -ell(q, E[0], np.full(3, .147)), .03); return smin(d, ear(q), .045)
    L1, L2 = .30, .31; AX = V(.766, -.643, 0); AL = s.arm('L', -1, (.375, .845, 0), AX, L1, L2, (.155, .150, .120, .055)); AR = s.arm('R', 1, (.375, .845, 0), AX, L1, L2, (.155, .150, .120, .055))
    def arm(p):                                             # s — от плеча к пальцам, l — к большому пальцу, z — к ладони
        d = cap(p, V(0, 0, 0), V(L1, 0, 0), .168, .148); d = smin(d, cap(p, V(L1, 0, 0), V(L1 + .22, 0, 0), .148, .118), .05); h = ell(p, V(L1 + L2 - .005, 0, .004), V(.135, .128, .100))
        for a, b in ((V(.70, .062, .01), V(.755, .076, .018)), (V(.71, -.008, .01), V(.775, -.012, .02)), (V(.70, -.076, .01), V(.75, -.092, .018))): h = smin(h, cap(p, a, b, .052, .046), .026)
        return smin(d, smin(h, cap(p, V(.60, .10, .02), V(.665, .150, .035), .052, .044), .035), .06)
    LL, LR = (s.bone('leg' + n, s.hips, (k * .2, .28, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R')))
    TL = s.bone('tail', s.hips, (.05, .24, -.26), rz=('tail', 1), ry=('tail', .6)); TP = s.bone('tip', TL, (.36, .13, -.44), rz=('tip', 1), ry=('tip', .5)); EL, ER = (s.bone('ear' + n, s.head, (k * .38, 1.62, -.05), rz=('e' + n, k), rx=('e' + n, -.25)) for k, n in ((-1, 'L'), (1, 'R')))
    def leg(q):                                             # пол — на высоте −0,12
        d = cap(q, V(.215, .24, 0), V(.235, .03, .02), .20, .165); f = ell(q, V(.245, -.03, .10), V(.168, .105, .215))
        for x, z in ((-.095, .275), (0, .305), (.095, .275)): f = smin(f, ell(q, V(.25 + x, -.055, z), V(.056, .062, .070)), .018)
        return smax(smin(d, f, .08), -q[..., 1] - .12, .03)
    t1, t2 = (lambda p: cap(p, V(.05, .24, -.28), V(.36, .13, -.44), .10, .105)), (lambda p: cap(p, V(.36, .13, -.44), V(.66, .27, -.44), .105, .022))
    torso = lambda q: blend(.20, ell(q, *BEL), ell(q, *CHS), cap(q, V(0, .85, 0), V(0, 1.03, -.01), .25, .24))
    def body(p): q = mirror(p); return smin(smin(torso(q), leg(q), .09), smin(t1(p), t2(p), .07), .07)
    both = lambda p: np.minimum(head(p), body(p))
    # ---- голова: светлые клин и низ морды, остальное угольное; уши светлые с тёмной серединой
    def hmask(v):
        q = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; eq = mirror(v); isear = step(.05, -.02, ear(eq)); istuft = step(.05, .0, tufts(v))
        wedge = .088 + .135 * step(1.40, 1.92, y) + .10 * step(1.38, 1.26, y) * step(-.1, .1, z) - .10 * step(.1, -.45, z); low = 1.262 + .018 * step(.16, .30, q) + .075 * step(.34, .66, q)
        light = smax(-smax(y - low, -(z + .30 - .95 * (y - 1.05)) * .7, .12), -(q - wedge) * .95, .04); light = np.where(istuft > .5, .2, light); light = np.where(isear > .5, .2, light)
        inn = np.where(ear(eq) < .03, .012 - ell(rot(eq, ED, (0, 14, -26)), ED, V(.115, .118, .078)), -.2); return inn, light, -.2, -.2
    def hfur(v):
        q = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; eq = mirror(v); isear = step(.05, -.02, ear(eq)); inn = hmask(v)[0]
        f = .72 - .5 * step(.25, .5, z) * step(1.34, 1.2, y) * step(.42, .2, q) - .22 * step(.1, .4, z); f = f * (1 - .45 * isear) + .30 * step(.5, .68, q) * step(1.30, 1.15, y); f *= step(.02, .07, ell(eq, E[0], np.full(3, .147))) * (1 - .7 * step(.05, .0, tufts(v))) * (1 - .8 * step(-.02, .02, inn))
        return f * (1 - .6 * step(.10, .02, np.abs(np.sqrt((q - .225) ** 2 + (y - 1.375) ** 2) - .17)) * step(.3, .4, z))      # под оправой мех короче, иначе он лезет поверх очков
    def hw(v): return np.full(len(v), s.head), np.where(v[:, 0] > 0, ER, EL), 1 - step(.10, -.03, ear(mirror(v))) * step(1.58, 1.68, v[:, 1])
    s.skin(head, (-.86, .86, -.62), (.86, 2.06, .82), .026, hw, hmask, hfur, 1, both)
    # ---- туловище: серый живот, на груди светлый воротник зубцами
    bell = lambda v: np.where(v[:, 2] < .02, -.2, (1 - np.sqrt((v[:, 0] / .365) ** 2 + ((v[:, 1] - .545) / .40) ** 2)) * .32)
    def bmask(v): b = bell(v); return (.05 - v[:, 1]) * 1.1, b, -.2, np.minimum(b, (v[:, 1] - .66 - .62 * np.abs(v[:, 0]) - .035 * np.abs(((v[:, 0] * 8.5 + 100) % 1) * 2 - 1)) * .9)
    def bw(v): l, r = halves(v, leg(mirror(v))); return near({s.hips: ell(v, V(0, .43, 0), V(.45, .36, .36)), s.chest: ell(v, V(0, .84, 0), V(.36, .27, .26)), LL: l, LR: r, TL: t1(v), TP: t2(v)}, .045)
    s.skin(body, (-1.02, -.18, -.72), (1.02, 1.30, .56), .028, bw, bmask, lambda v: np.where(t2(v) < .05, 1., .92 - .5 * step(.10, -.02, v[:, 1]) - .22 * step(0, .08, bell(v))), 0, both)
    # ---- лапы
    ds = lambda v, c, r: r - np.sqrt(((v - V(*c)) ** 2).sum(-1)); pad = lambda v: np.maximum(ds(v, (.60, .0, .105), .062), np.max([ds(v, (.752, .076, .062), .032), ds(v, (.772, -.012, .064), .033), ds(v, (.748, -.092, .062), .032)], 0))
    for i in (0, 1): s.limb(arm, (-.22, -.24, -.22), (.86, .26, .22), .023, i, lambda v: (v[:, 0] - .47, -.2, pad(v), -.2), lambda v: (.92 - .55 * step(.42, .60, v[:, 0])) * (1 - .9 * step(-.02, .01, pad(v))))
    # ---- нос, глаза, брови, очки, коготки
    v, n, t, d = sphere(V(0, 1.232, .640), V(.112, .078, .068)); v[:, 0] *= 1 + 1.1 * (v[:, 1] - 1.232); s.T.add(v, n, t, 1, (s.head, s.head, 1.)); H1 = (s.head, s.head, 1.)
    for k, side in ((-1, LL), (1, LR)):
        for x, z in ((-.095, .335), (0, .365), (.095, .335)): v, n, t, d = sphere(V(k * (.25 + x), -.072, z), V(.021, .024, .034), 12, 8); s.T.add(v, n, t, 1, (side, side, 1.))
        s.eye(E[0] * V(k, 1, 1), E[1], s.head, k); s.brow(k, (.245, 1.617, .447), .088, .031); C = V(k * .228, 1.375, .566); s.T.add(*s.ring(C, .180, .0165, k * 14), 2, H1)
        s.T.add(*tube([(k * .400, 1.392, .528), (k * .450, 1.396, .47), (k * .505, 1.402, .38), (k * .550, 1.408, .27), (k * .57, 1.41, .16)], .0135, 10), 2, H1); s.lens(C, .168, k * 14, s.head, k)
    x = np.linspace(-1, 1, 9); s.T.add(*tube(np.stack([x * .056, 1.405 + .022 * (1 - x * x), .606 + .008 * (1 - x * x)], -1), .0145, 10), 2, H1); s.drops(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .575)))
    s.hard(s.hips, *BEL); s.hard(s.hips, *LEG, True); s.hard(s.chest, *CHS); [s.hard(s.head, *x) for x in (DOME, FACE, MUZ, CHIN)]; s.hard(s.head, V(.60, 1.14, .05), V(.13, .11, .09), True); s.hard(s.head, V(.228, 1.375, .55), V(.19, .19, .05), True)
    s.sdf = dict(head=head, body=body)
    return s.save(dict(base='#625c67', dark='#3d3842', light='#efe6e2', belly='#a89e9d', pink='#b98488', iris='#7a4217', nose='#1d1a20', metal='#c08a35', brow='#231f26'), dict(
        honey=dict(base='#c98f45', dark='#8a5526', light='#fff0cf', belly='#f3d8a0', pink='#d99a7c', brow='#5a3414', nose='#3a2216'), midnight=dict(base='#3b4a68', dark='#1f2a44', light='#f0f2f8', belly='#b9bfcd', iris='#274a86', brow='#131b2e'),
        snow=dict(base='#e9ebf6', dark='#c3c7da', light='#ffffff', belly='#fbfcff', pink='#e2b3bb', iris='#6f8fc4', nose='#9d9fb2', brow='#8d90a6'), autumn=dict(base='#c4571f', dark='#6b2a12', light='#ffeeda', belly='#f4cfa0', iris='#7a3412', brow='#3a160a'),
        mint=dict(base='#63c793', dark='#0f7d63', light='#f3fff8', belly='#bdf3d3', pink='#7fbfa2', iris='#0e7a5c', nose='#0a5545', brow='#0b4c3e'), star=dict(base='#3b2c6b', dark='#251a4b', light='#7a5fc4', belly='#4f3f8f', pink='#8a68c9', nose='#151030', brow='#17102f')))
