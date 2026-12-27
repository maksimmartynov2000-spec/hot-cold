# Собирает модели питомцев: python3 tools/toys/build.py badger
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *

BONES = ['hips', 'chest', 'head', 'armL', 'elbL', 'foreL', 'handL', 'armR', 'elbR', 'foreR', 'handR', 'legL', 'legR', 'tail', 'tip', 'earL', 'earR', 'browL', 'browR']
HIPS, CHEST, HEAD, ARML, ELBL, FOREL, HANDL, ARMR, ELBR, FORER, HANDR, LEGL, LEGR, TAIL, TIP, EARL, EARR, BROWL, BROWR = range(19)

def two(ds, k):
    """Две самые близкие кости и вес первой"""
    d = np.stack(ds, -1); o = np.argsort(d, -1)[:, :2]; r = np.arange(len(d)); a, b = d[r, o[:, 0]], d[r, o[:, 1]]; w = np.exp(-a / k); u = np.exp(-b / k)
    return o[:, 0], o[:, 1], np.nan_to_num(w / (w + u), nan=1.)

def badger():
    T = Toy(); E = [V(.212, 1.375, .392), .143]; EC = V(.425, 1.715, -.05); ED = V(.435, 1.71, .055)
    ear = lambda q: smax(ell(rot(q, EC, (0, 14, -26)), EC, V(.178, .178, .095)), -ell(rot(q, ED, (0, 14, -26)), ED, V(.115, .118, .078)), .045)
    def tufts(p): return np.minimum(np.minimum(cap(p, V(.0, 1.81, .06), V(-.055, 1.995, .15), .095, .016), cap(p, V(.055, 1.81, .04), V(.165, 1.955, .11), .080, .016)), cap(p, V(-.055, 1.81, .04), V(-.195, 1.915, .09), .075, .016))
    # Поверхности, сквозь которые лапе нельзя: кость, центр, полуоси. Из них же собраны голова и туловище
    DOME, FACE, MUZ, CHIN = (V(0, 1.40, -.01), V(.575, .485, .505)), (V(0, 1.215, .06), V(.595, .285, .455)), (V(0, 1.155, .43), V(.245, .155, .205)), (V(0, 1.045, .33), V(.21, .105, .19))
    BEL, CHS, LEG = (V(0, .465, .02), V(.505, .435, .425)), (V(0, .775, 0), V(.415, .31, .32)), (V(.225, .10, .03), V(.20, .28, .19))
    def head(p):
        q = mirror(p); d = smin(ell(q, *DOME), ell(q, *FACE), .16)
        d = smin(d, cap(q, V(.47, 1.215, .06), V(.735, 1.185, .03), .13, .022), .10); d = smin(d, cap(q, V(.45, 1.13, .06), V(.665, 1.045, .04), .13, .022), .09)
        d = smin(d, ell(q, *MUZ), .12); d = smin(d, ell(q, *CHIN), .09)
        d = smin(d, tufts(p), .05); d = smax(d, -ell(q, E[0], np.full(3, .147)), .03); return smin(d, ear(q), .045)
    # Лапа строится прямой вдоль оси: s — от плеча к пальцам, l — к большому пальцу, z — к ладони
    L1, L2 = .30, .31; SH = V(.375, .845, 0); AX, LA = V(.766, -.643, 0), V(.643, .766, 0)
    def arm(p):
        d = cap(p, V(0, 0, 0), V(L1, 0, 0), .168, .148); d = smin(d, cap(p, V(L1, 0, 0), V(L1 + .22, 0, 0), .148, .118), .05); h = ell(p, V(L1 + L2 - .005, 0, .004), V(.135, .128, .100))
        for a, b in ((V(.70, .062, .01), V(.755, .076, .018)), (V(.71, -.008, .01), V(.775, -.012, .02)), (V(.70, -.076, .01), V(.75, -.092, .018))): h = smin(h, cap(p, a, b, .052, .046), .026)
        return smin(d, smin(h, cap(p, V(.60, .10, .02), V(.665, .150, .035), .052, .044), .035), .06)
    def leg(q):                                             # пол — на высоте −0,12
        d = cap(q, V(.215, .24, 0), V(.235, .03, .02), .20, .165); f = ell(q, V(.245, -.03, .10), V(.168, .105, .215))
        for x, z in ((-.095, .275), (0, .305), (.095, .275)): f = smin(f, ell(q, V(.25 + x, -.055, z), V(.056, .062, .070)), .018)
        return smax(smin(d, f, .08), -q[..., 1] - .12, .03)
    tail = lambda p: smin(cap(p, V(.05, .24, -.28), V(.36, .13, -.44), .10, .105), cap(p, V(.36, .13, -.44), V(.66, .27, -.44), .105, .022), .07)
    torso = lambda q: blend(.20, ell(q, *BEL), ell(q, *CHS), cap(q, V(0, .85, 0), V(0, 1.03, -.01), .25, .24))
    def body(p):
        q = mirror(p); d = smin(torso(q), leg(q), .09); return smin(d, tail(p), .07)
    # ---- голова: светлые клин и низ морды, остальное угольное; уши светлые с тёмной серединой
    v, t = mesh(head, V(-.86, .86, -.62), V(.86, 2.06, .82), .026); n = grad(head, v); q = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; eq = mirror(v); isear = step(.05, -.02, ear(eq)); istuft = step(.05, .0, tufts(v))
    wedge = .088 + .135 * step(1.40, 1.92, y) + .10 * step(1.38, 1.26, y) * step(-.1, .1, z) - .10 * step(.1, -.45, z); low = 1.262 + .018 * step(.16, .30, q) + .075 * step(.34, .66, q)
    dark = smax(-smax(y - low, -(z + .30 - .95 * (y - 1.05)) * .7, .12), -(q - wedge) * .95, .04) * -1
    light = np.where(istuft > .5, .2, -dark); light = np.where(isear > .5, .2, light); inner = .012 - ell(rot(eq, ED, (0, 14, -26)), ED, V(.115, .118, .078)); inn = np.where(ear(eq) < .03, inner, -.2); no = np.full(len(v), -.2)
    m = np.stack([inn, light, no, no], -1) / .22; s = v[:, 0] > 0; we = step(.10, -.03, ear(eq)) * step(1.58, 1.68, y); b = np.where(s, EARR, EARL)
    fur = .72 - .5 * step(.25, .5, z) * step(1.34, 1.2, y) * step(.42, .2, q) - .22 * step(.1, .4, z); fur = fur * (1 - .45 * isear) + .30 * step(.5, .68, q) * step(1.30, 1.15, y); fur *= step(.02, .07, ell(eq, E[0], np.full(3, .147))) * (1 - .7 * istuft) * (1 - .8 * step(-.02, .02, inn))
    fur *= 1 - .6 * step(.10, .02, np.abs(np.sqrt((q - .225) ** 2 + (y - 1.375) ** 2) - .17)) * step(.3, .4, z)      # под оправой мех короче, иначе он лезет поверх очков
    T.add(v, n, t, 0, (np.full(len(v), HEAD), b, 1 - we), shade(lambda p: np.minimum(head(p), body(p)), v, n), m, np.clip(fur, 0, 1))
    # ---- туловище: серый живот, на груди светлый воротник зубцами
    v, t = mesh(body, V(-1.02, -.18, -.72), V(1.02, 1.30, .56), .028); n = grad(body, v); eq = mirror(v); q = eq[:, 0]; y, z = v[:, 1], v[:, 2]; s = v[:, 0] > 0; no = np.full(len(v), -.2)
    far = np.full(len(v), 9.); R = lambda d, side: np.where(s == side, d, 9.); tl1, tl2 = cap(v, V(.05, .24, -.28), V(.36, .13, -.44), .10, .105), cap(v, V(.36, .13, -.44), V(.66, .27, -.44), .105, .022)
    b0, b1, w = two([ell(v, V(0, .43, 0), V(.45, .36, .36)), ell(v, V(0, .84, 0), V(.36, .27, .26))] + [far] * 9 + [R(leg(eq), False), R(leg(eq), True), tl1, tl2], .045)
    zig = lambda f: np.abs(((v[:, 0] * f + 100) % 1) * 2 - 1)
    bel = (1 - np.sqrt((v[:, 0] / .365) ** 2 + ((y - .545) / .40) ** 2)) * .32; bel = np.where(z < .02, -.2, bel); bib = np.minimum(bel, (y - .66 - .62 * np.abs(v[:, 0]) - .035 * zig(8.5)) * .9)
    limb = (.05 - y) * 1.1; m = np.stack([limb, bel, no, bib], -1) / .22
    fur = .92 - .5 * step(.10, -.02, y) - .22 * step(0, .08, bel); fur = np.where(tl2 < .05, 1., fur); T.add(v, n, t, 0, (b0, b1, w), shade(lambda p: np.minimum(head(p), body(p)), v, n), m, np.clip(fur, 0, 1))
    # ---- лапы: плечо — локоть — предплечье — кисть, у локтя своя кость, чтобы сгиб не сминался
    v, t = mesh(arm, V(-.22, -.24, -.22), V(.86, .26, .22), .023); n = grad(arm, v); a = v[:, 0]; ao = shade(arm, v, n)
    seg = [(-9, L1 - .10, 0), (L1 - .10, L1, 1), (L1, L1 + .10, 2), (L1 + .10, L1 + L2 - .13, 3), (L1 + L2 - .13, L1 + L2 - .02, 4), (L1 + L2 - .02, 9, 5)]
    b0, b1, w = np.zeros(len(v), int), np.zeros(len(v), int), np.ones(len(v))
    for lo, hi, k in seg:
        o = (a >= lo) & (a < hi); u = step(lo, hi, a)[o] if k in (1, 2, 4) else None; b0[o], b1[o] = {0: (0, 0), 1: (0, 1), 2: (1, 2), 3: (2, 2), 4: (2, 3), 5: (3, 3)}[k]
        if u is not None: w[o] = 1 - u
    ds = lambda c, r: r - np.sqrt(((v - V(*c)) ** 2).sum(-1)); pad = np.maximum(ds((.60, .0, .105), .062), np.max([ds((.752, .076, .062), .032), ds((.772, -.012, .064), .033), ds((.748, -.092, .062), .032)], 0)); no = np.full(len(v), -.2)
    hand = (a - .47) * 1.0; fur = (.92 - .55 * step(.42, .60, a)) * (1 - .9 * step(-.02, .01, pad)); m = np.stack([hand, no, pad, no], -1) / .22
    for k, first in ((-1, ARML), (1, ARMR)):
        f = V(k, 1, 1); W = lambda x: (x[:, :1] * AX + x[:, 1:2] * LA + x[:, 2:] * V(0, 0, 1)); T.add((SH + W(v)) * f, W(n) * f, t if k > 0 else t[:, ::-1], 0, (b0 + first, b1 + first, w), ao, m, np.clip(fur, 0, 1))
    # ---- нос, глаза, брови, очки, коготки
    v, n, t, d = sphere(V(0, 1.232, .640), V(.112, .078, .068)); v[:, 0] *= 1 + 1.1 * (v[:, 1] - 1.232); T.add(v, n, t, 1, (HEAD, HEAD, 1.))
    for k, side in ((-1, LEGL), (1, LEGR)):
        for x, z in ((-.095, .335), (0, .365), (.095, .335)): v, n, t, d = sphere(V(k * (.25 + x), -.072, z), V(.021, .024, .034), 12, 8); T.add(v, n, t, 1, (side, side, 1.))
        c = E[0] * V(k, 1, 1); v, n, t, d = sphere(c, np.full(3, E[1]), 40, 30); T.add(v, n, t, 3, (HEAD, HEAD, 1.), masks=np.concatenate([d, np.full((len(d), 1), k * .5)], -1))
        x = np.linspace(-1, 1, 11); pts = np.stack([k * (.245 + x * .088), 1.617 - .034 * x * x, .447 - .035 * x - .03 * x * x], -1); v, n, t = tube(pts, .031 * np.sqrt(np.maximum(1 - (x * .985) ** 2, .02)) + .003, 12)
        T.add(v, n, t, 4, (BROWL if k < 0 else BROWR, HEAD, 1.))
        a = np.linspace(0, 2 * np.pi, 56, endpoint=False); C = V(k * .228, 1.375, .566); ya = np.radians(k * 14); ring = lambda r: C + np.stack([np.cos(a) * r * np.cos(ya), np.sin(a) * r, -np.cos(a) * r * np.sin(ya)], -1)
        v, n, t = tube(ring(.180), .0165, 12, True); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
        v, n, t = tube([(k * .400, 1.392, .528), (k * .450, 1.396, .47), (k * .505, 1.402, .38), (k * .550, 1.408, .27), (k * .57, 1.41, .16)], .0135, 10); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
        rr = np.linspace(0, .168, 5); a2 = np.linspace(0, 2 * np.pi, 37); L = np.stack([(C + np.stack([np.cos(a2) * r * np.cos(ya), np.sin(a2) * r, -np.cos(a2) * r * np.sin(ya) + .03 * (1 - (r / .168) ** 2)], -1)) for r in rr]).reshape(-1, 3)
        uv = np.stack([np.stack([np.cos(a2) * r, np.sin(a2) * r, a2 * 0, a2 * 0 + k * .5], -1) for r in np.linspace(0, 1, 5)]).reshape(-1, 4); nn = np.tile(V(np.sin(ya), 0, np.cos(ya)), (len(L), 1)); T.add(L, nn, grid(36, 4, True), 5, (HEAD, HEAD, 1.), masks=uv)
    x = np.linspace(-1, 1, 9); v, n, t = tube(np.stack([x * .056, 1.405 + .022 * (1 - x * x), .606 + .008 * (1 - x * x)], -1), .0145, 10); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
    for i, (x, y, z) in enumerate(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .575))):
        v, n, t, d = sphere(V(0, 0, 0), V(.040, .052, .036), 14, 10); top = np.maximum(d[:, 1], 0); v[:, 0] *= 1 - .75 * top ** 1.5; v[:, 2] *= 1 - .75 * top ** 1.5; v[:, 1] += .035 * top ** 2
        T.add(v + V(x, y, z), n, t, 6, (HEAD, HEAD, 1.), masks=np.tile([i / 4, i // 3, 0, 0], (len(v), 1)))
    so = lambda b, c, r, two=0: [[b, *[float(x) for x in c * V(k, 1, 1)], *[float(x) for x in r]] for k in ((1, -1) if two else (1,))]; S = lambda k, *a: [round(k * a[0], 4), *a[1:]]; el = SH + AX * L1; wr = SH + AX * (L1 + L2)
    T.save('badger', dict(floor=-.12, bones=BONES, parent=[-1, 0, 1, 1, 3, 4, 5, 1, 7, 8, 9, 0, 0, 0, 13, 2, 2, 2, 2],
        pivot=[[0, 0, 0], [0, .60, 0], [0, 1.02, -.02], *[S(-1, *x) for x in (SH, el, el, wr)], *[S(1, *x) for x in (SH, el, el, wr)], [-.2, .28, 0], [.2, .28, 0], [.05, .24, -.26], [.36, .13, -.44], [-.38, 1.62, -.05], [.38, 1.62, -.05], [-.245, 1.61, .44], [.245, 1.61, .44]],
        arm=dict(l1=L1, l2=L2, axis=[float(x) for x in AX], r=[.155, .150, .120, .055]),
        solid=so(0, *BEL) + so(0, *LEG, 1) + so(1, *CHS) + so(2, *DOME) + so(2, *FACE) + so(2, *MUZ) + so(2, *CHIN) + so(2, V(.60, 1.14, .05), V(.13, .11, .09), 1) + so(2, V(.228, 1.375, .55), V(.19, .19, .05), 1),
        head=[0, 1.36, 0, .56], mouth=[0, 1.092, .4], colors=dict(base='#625c67', dark='#3d3842', light='#efe6e2', belly='#a89e9d', pink='#b98488', iris='#7a4217', nose='#1d1a20', metal='#c08a35', brow='#231f26')))
    return dict(head=head, body=body)

if __name__ == '__main__':
    for name in [a for a in sys.argv[1:] if not a.startswith('--')] or ['badger']:
        f = globals()[name]()
        if '--solid' in sys.argv:                           # поле расстояний для check.js: насколько глубоко лапа зашла в тело
            lo, hi, n = V(-1.2, -.3, -1.0), V(1.2, 2.2, 1.0), (97, 101, 81); P = np.stack(np.meshgrid(*[np.linspace(lo[i], hi[i], n[i]) for i in range(3)], indexing='ij'), -1); here = os.path.dirname(os.path.abspath(__file__))
            with open(os.path.join(here, name + '.solid.bin'), 'wb') as o:
                for k in ('head', 'body'): o.write(np.concatenate([f[k](P[i:i + 8]) for i in range(0, n[0], 8)]).astype('<f4').tobytes())
