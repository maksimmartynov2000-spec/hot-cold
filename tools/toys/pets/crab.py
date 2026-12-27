from kit import *

def make():
    s = Rig('crab', ['cap', 'band', 'claw', 'nose'], waist=(0, .50, 0), neck=(0, .56, 0), ball=[0, .70, 0, .40], turn=.45, zoom=.93, mouth=[.835, .20, .99, 1.12, 0], jaw=[1.1, .05], cheek=[.360, .800, .115, .078], cheekUp=[.34, .79, .14, .09], eye=[.80, .34, -.25], skin=[.26, 22], blush=3.2, mid=.45)
    SH = (V(0, .66, 0), V(.700, .435, .475)); TOP = (V(0, .73, -.02), V(.630, .390, .43)); head = lambda p: smin(ell(p, *SH), ell(p, *TOP), .10)
    ST, EY = V(.205, 1.00, .03), V(.275, 1.375, .045)
    # Ножки: по три с каждой стороны, тонкие, коленом вверх
    LG = [((.40, .42, .10), (.56, .30, .24), (.56, .06, .30), (.50, -.10, .32)), ((.50, .44, .0), (.72, .32, .04), (.75, .08, .07), (.70, -.10, .08)), ((.46, .44, -.16), (.74, .36, -.22), (.84, .12, -.26), (.82, -.10, -.28))]
    leg = lambda q, P: smax(chain(q, [V(*x) for x in P], [.080, .066, .046, .018], .025), -q[..., 1] - .12, .01)
    def body(p): q = mirror(p); return np.min([leg(q, P) for P in LG], 0)
    both = lambda p: np.minimum(head(p), body(p)); LB = {}
    for k, n in ((-1, 'L'), (1, 'R')):
        for i, P in enumerate(LG): LB[(k, i)] = s.bone('leg' + n + str(i), s.hips, V(*P[0]) * V(k, 1, 1), rz=[('lgA' if (i + (k > 0)) % 2 else 'lgB', k * 1.), ('l' + n, k * .5)], rx=('lgB' if (i + (k > 0)) % 2 else 'lgA', .5))
    EL, ER = (s.bone('ear' + n, s.head, ST * V(k, 1, 1), rz=('e' + n, k * .30), ry=('gx', 7), rx=('gy', -6)) for k, n in ((-1, 'L'), (1, 'R'))); HAT = s.bone('hat', EL, (-.275, 1.50, .02), ty=('hat', .1), rz=[('hatR', 1), ('one', 9)], rx=('one', -4))
    def hm(v): y, z = v[:, 1], v[:, 2]; return -.2, np.where(z < .0, -.3, disc2(np.abs(v[:, 0]), y, (0, .335), (.385, .300)) * .30), -.2, -.2
    s.skin(head, (-.76, .16, -.56), (.76, 1.20, .56), .027, s.head, hm, 0, 1, both)
    for k in (-1, 1):
        F = V(k, 1, 1)
        for i, P in enumerate(LG): A = np.array(P); lo, hi = np.minimum(A.min(0) - .12, A.max(0)), A.max(0) + .12; lo[1] = -.15; s.skin(lambda p: leg(p * F, P), np.minimum(lo * F, hi * F), np.maximum(lo * F, hi * F), .024, LB[(k, i)], lambda v: (-.2,) * 4, 0, 4, both)
    # Глаза на стебельках: красное «веко»-чашка вокруг глаза
    stalk = lambda q: smin(cap(q, ST, V(.262, 1.22, .03), .092, .070), ell(q, EY, V(.204, .208, .186)), .07)
    for k, b in ((-1, EL), (1, ER)): F = V(k, 1, 1); s.skin(lambda p: stalk(p * F), V(k * .28 - .24, .90, -.18), V(k * .28 + .24, 1.62, .30), .023, b, lambda v: (-.2,) * 4, 0, 4); s.eye((EY + V(0, .004, .082)) * F, .170, b, k, yaw=k * 3)
    # Клешни: рука, широкая кисть с неподвижным пальцем и вторым — на своей кости
    L1, L2 = .25, .22; r = (.080, .085, .270, .14); AX = V(.94, -.342, 0); AL = [s.arm(n, k, (.610, .68, .13), AX, L1, L2, r, parent=s.head, tip=.52) for k, n in ((-1, 'L'), (1, 'R'))]; X = L1 + L2
    def arm(p): return smin(smin(ell(p, V(.02, 0, 0), V(.13, .098, .098)), ell(p, V(L1 * .62, 0, 0), V(.120, .108, .108)), .025), ell(p, V(L1 + .115, 0, 0), V(.115, .098, .098)), .022)
    def claw(p):
        d = ell(p, V(X + .190, -.02, 0), V(.285, .285, .205)); d = smin(d, chain(p, [V(X + .22, -.15, 0), V(X + .41, -.195, .0), V(X + .555, -.10, 0), V(X + .615, .035, 0)], [.185, .150, .092, .022], .05), .07); d = smin(d, chain(p, [V(X + .40, -.070, 0), V(X + .49, -.055, 0)], [.040, .032], .02), .02); return smin(d, ell(p, V(X - .02, 0, 0), V(.075, .075, .075)), .03)
    for i in (0, 1): s.limb(lambda p: np.minimum(arm(p), claw(p)), (-.14, -.42, -.24), (1.26, .30, .24), .026, i, lambda v: ((v[:, 0] - X - .50) * .6, -.2, -.2, -.2), 0)
    finger = lambda p: chain(p * V(1, 1, 1.05), [V(X + .19, .150, 0), V(X + .36, .235, 0), V(X + .51, .205, 0), V(X + .600, .105, 0)], [.125, .098, .062, .018], .04)
    LA = np.cross(Z, AX)
    for (k, n), b in zip(((-1, 'L'), (1, 'R')), AL):
        F = V(k, 1, 1); W = lambda x: (x[:, :1] * AX + x[:, 1:2] * LA + x[:, 2:] * Z); SHp = V(.610, .68, .13); cb = s.bone('claw' + n, b + 3, (SHp + AX * (X + .17) + LA * .12) * F, rz=('cl' + n, k))
        v, t = mesh(finger, V(X - .02, -.02, -.16), V(X + .80, .42, .16), .024); nn = grad(finger, v); s.T.add((SHp + W(v)) * F, W(nn) * F, t if k > 0 else t[:, ::-1], 16 * 4, (cb, cb, 1.), None, np.tile([-.9, -.9, -.9, -.9], (len(v), 1)))
    # Веснушки: светлые пятнышки на панцире и клешнях, цвет — от брюшка, поэтому подходят любому облику
    def blob(c, n, r): n = n / np.linalg.norm(n); v, _, t = sphere(V(0, 0, 0), V(1, 1, 1), 14, 10)[:3]; return c + r * (v - (v @ n)[:, None] * n * .72), np.tile(n, (len(v), 1)) * .8 + v * .2, t
    for x, y, r in ((.44, .945, .040), (.33, 1.015, .030), (.535, .865, .026)):
        for k in (-1, 1): c = seat(head, x, y, 1e-3); s.T.add(*blob(c * V(k, 1, 1), grad(head, c[None])[0] * V(k, 1, 1), r), 16 * 4, (s.head, s.head, 1.), None, np.tile([-.9, -.9, -.9, .9], (11 * 15, 1)))
    for (k, n), b in zip(((-1, 'L'), (1, 'R')), AL):
        for a, l, r in ((.10, .13, .046), (.20, .175, .034), (.03, .05, .028)):
            z0, z1 = -.4, 0.
            for _ in range(30): zm = (z0 + z1) / 2; z0, z1 = (z0, zm) if claw(V(X + a, l, zm)[None])[0] < 0 else (zm, z1)
            c = V(X + a, l, z1); g = grad(claw, c[None])[0]; W1 = lambda q: q[0] * AX + q[1] * LA + q[2] * Z; s.T.add(*blob((V(.610, .68, .13) + W1(c)) * V(k, 1, 1), W1(g) * V(k, 1, 1), r), 16 * 4, (b + 3, b + 3, 1.), None, np.tile([-.9, -.9, -.9, .9], (11 * 15, 1)))
    # Бескозырка на левом глазу
    c0 = V(-.275, 1.56, .02); s.shape(lambda p: smin(ell(p, c0 + V(0, .115, 0), V(.150, .110, .150)), smax(cyl(p, c0 + V(0, .055, 0), .215, .215, .062, .03), -cyl(p, c0 + V(0, .10, 0), .165, .165, .05, .01), .02), .03), c0 - V(.26, .06, .26), c0 + V(.26, .30, .26), .020, 'cap', HAT, .12)
    s.shape(lambda p: cyl(p, c0 + V(0, -.018, 0), .176, .176, .034, .012), c0 - V(.22, .08, .22), c0 + V(.22, .06, .22), .020, 'band', HAT, .3)
    s.drops(((-.50, 1.02, .24), (.50, 1.02, .24), (.05, 1.14, .30), (.30, 1.225, .235)))
    s.hard(s.head, *SH); s.hard(s.head, *TOP); s.hard(s.head, EY, V(.21, .21, .21), True); s.hard(s.head, V(.24, 1.14, .03), V(.08, .16, .08), True)
    s.sdf = dict(head=head, body=body)
    return s.save(dict(base='#d84e27', dark='#c23a18', light='#f7bd84', belly='#f7bd84', pink='#f08a70', iris='#6b3a1c', nose='#1d1a20', blush='#dc2f2c', lid='#de5c33', cap='#f5f6fb', band='#26325f', claw='#d84e27'), dict(
        blue=dict(blush='#d678b4', base='#2584d6', dark='#7cc6d0', light='#a5dbdc', lid='#3f9ae4'), sand=dict(blush='#e07a62', base='#cf9f6c', dark='#b98553', light='#ecd2a4', lid='#dbb184', iris='#4a4a56'), neon=dict(blush='#ff6ac0', base='#9a2fe0', dark='#f0318f', light='#d98fe8', lid='#ad4bec', iris='#5a3f86'),
        sunny=dict(blush='#ea5a2a', base='#eda21c', dark='#dd8a10', light='#ef7a2a', lid='#f3b441', iris='#a8521a'), deep=dict(blush='#b0688a', base='#1f4d63', dark='#183c4f', light='#5f9fa6', lid='#2b6178', iris='#1f7f96'), star=dict(blush='#a05ad0', base='#33225f', dark='#4a3590', light='#4a3a86', lid='#4a3a86')))
