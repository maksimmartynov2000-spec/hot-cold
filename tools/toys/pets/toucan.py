from kit import *

def make():
    s = Rig('toucan', ['beak', 'tip', 'tongue', 'foot', 'claw', 'straw', 'ribbon', 'nose'], waist=(0, .50, 0), neck=(0, .98, -.02), ball=[0, 1.36, 0, .46], yaw=40, dx=-.13, cheek=[9, 9, 1, 1], eye=[.80, .30, -.2], zoom=.94)
    SK, NK = (V(0, 1.40, -.02), V(.390, .385, .42)), (V(0, 1.12, .02), V(.335, .30, .33)); BEL, CHS = (V(0, .43, 0), V(.500, .455, .465)), (V(0, .78, .02), V(.435, .36, .40)); E = V(.302, 1.445, .215)
    head = lambda p: smin(ell(p, *SK), ell(p, *NK), .18)
    TA = V(0, .22, -.32)
    def tail(p):
        d = 9.
        for x, y in ((-.24, .30), (0, .38), (.24, .30)): B = V(x, y, -.86); d = np.minimum(d, chain(p, [TA + V(x * .3, 0, 0), (TA + B) / 2 + V(x * .1, 0, 0), B], [.09, .085, .045], .04))
        return d
    LEG = V(.19, .10, 0); leg = lambda q: ell(q, LEG, V(.145, .17, .15))
    body = lambda p: smin(smin(blend(.20, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .8, 0), V(0, 1.02, 0), .32, .31)), leg(mirror(p)), .08), tail(p), .07); both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .19, .14, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, TA, ry=('tail', 1), rx=('tip', -.5)); HAT = s.bone('hat', s.head, (0, 1.66, -.05), ty=('hat', .1), rz=[('hatR', 1), ('one', 11)], rx=[('hatR', -.3), ('one', -9)]); JB = s.bone('jaw', s.head, (0, 1.22, .30), rx=('open', 26)); UB = s.bone('beak', s.head, (0, 1.36, .30), rx=('open', -7))
    # Чёрная голова, вокруг глаз оранжевое кольцо (цвет dark), горло и грудь светлые
    def hm(v):
        q, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; ring = .235 - np.sqrt(((v - V(0, 0, 0)) * V(0, 1, 1) + V(1, 0, 0) * q[:, None] - (E + V(.04, -.01, .055))) ** 2 @ np.ones(3)); thr = smax(1.235 - y - .55 * np.maximum(q - .20, 0), -9 * np.ones(len(v)), .01); thr = np.minimum(thr, z - .02 - .55 * (1.23 - y))
        return np.where(q > .1, ring * .9, -.2), thr, -.2, -.2
    s.skin(head, (-.52, .78, -.56), (.52, 1.86, .52), .025, s.head, hm, lambda v: .46 * step(0., .05, ell(mirror(v), E, np.full(3, .150))) * (1 - .75 * step(-.03, .03, hm(v)[0])), 1, both)
    bell = lambda v: np.where(v[:, 2] < -.02, -.3, smin((v[:, 2] - .085 + .75 * np.maximum(1.00 - v[:, 1], 0)) * .8, disc2(np.abs(v[:, 0]), v[:, 1], (0, .96), (.410, .54)) * .30 + .010 * np.abs((v[:, 0] * 12 + 50) % 1 * 2 - 1) * step(.7, .5, v[:, 1]), .10))
    s.skin(body, (-.58, -.14, -.98), (.58, 1.36, .54), .028, lambda v: near({s.hips: ell(v, V(0, .34, 0), V(.42, .32, .40)), s.chest: ell(v, V(0, .80, 0), V(.38, .30, .34)), TL: tail(v), **dict(zip((LL, LR), halves(v, leg(mirror(v)) + .03)))}, .05), lambda v: (-.2, bell(v), -.2, -.2), lambda v: .50 - .10 * step(-.05, .06, bell(v)) - .25 * step(.10, .0, tail(v)), 0, both)
    L1, L2 = .25, .24; r = (.10, .10, .085, .05); [s.arm(n, k, (.425, .84, -.02), (.62, -.785, 0), L1, L2, r, tip=.20, tw=[.65, .82, .95], fin=[[-.1, .17], [.35, .20], [.8, .16]]) for k, n in ((-1, 'L'), (1, 'R'))]
    TIPS = [(.44, .05, .84, .10, .078), (.46, .00, .93, .00, .082), (.42, -.05, .89, -.11, .082), (.34, -.09, .79, -.20, .080), (.24, -.10, .63, -.25, .078), (.14, -.10, .44, -.24, .072), (.04, -.08, .28, -.20, .066)]; TIPS = [(a * .87, b * 1.12, c * .85, e * 1.15, t * 1.05) for a, b, c, e, t in TIPS]; wing = feathers(L1, L2, TIPS, .14, .064)
    for i in (0, 1): s.limb(wing, (-.22, -.42, -.18), (1.06, .28, .18), .023, i, lambda v: (-.2, -.2, -.2, -.2), lambda v: .26 - .22 * step(.02, .30, v[:, 0] + np.maximum(-v[:, 1] - .05, 0)))
    for k, b in ((-1, LL), (1, LR)): birdfoot(s, k, .20, b, 'claw', .06, .105); s.eye(E * V(k, 1, 1), .144, s.head, k, yaw=k * 40, pitch=0); s.brow(k, (.330, 1.665, .245), .055, .018, .055, .018)
    # Клюв: огромный, сжатый с боков, к концу загнут вниз и краснеет
    U = curve([(0, 1.385, .24), (0, 1.450, .56), (0, 1.410, .90), (0, 1.245, 1.19), (0, 1.040, 1.31)], 12); UR = np.interp(np.linspace(0, 1, 12), [0, .3, .6, .85, 1], [.210, .222, .188, .108, .024]); D = curve([(0, 1.215, .24), (0, 1.200, .56), (0, 1.165, .88), (0, 1.085, 1.13)], 9); DR = np.interp(np.linspace(0, 1, 9), [0, .4, .8, 1], [.120, .105, .068, .028])
    line = lambda p: 1.262 - .02 * p[..., 2] - .05 * np.maximum(p[..., 2] - .50, 0) ** 1.35                                    # где сходятся половинки
    sq = V(1.28, 1, 1); up = lambda p: smax(chain(p * sq, U, UR, .05), line(p) - p[..., 1] - 9 * np.maximum(p[..., 2] - 1.12, 0), .03) * .86; lo = lambda p: smax(chain(p * sq, D, DR, .05), p[..., 1] - line(p) + .004, .025) * .86
    red = lambda v: (v[:, 2] - 1.02 + .28 * (1.25 - v[:, 1])) * .9
    ub = lambda v: np.where(v[:, 2] < .335, .2, -.2)
    s.shape(up, (-.24, .90, .16), (.24, 1.72, 1.40), .023, 'beak', UB, .5, 'tip', red); s.shape(lo, (-.20, .90, .16), (.20, 1.36, 1.22), .021, 'beak', JB, .5, 'tip', lambda v: np.maximum(red(v), -.3))
    s.put(tube(curve([(0, 1.185, .36), (0, 1.180, .60), (0, 1.150, .84)], 9), np.linspace(.080, .035, 9), 12), 'tongue', JB, .2)
    for y, z, a, b in ((1.385, .355, .172, .215),): t = np.linspace(0, 2 * np.pi, 48, endpoint=False); s.put(tube(np.stack([np.sin(t) * a, y + np.cos(t) * b - .06, z - .05 * np.cos(t)], -1), .026, 10, True), 'nose', UB, .4)
    # Соломенная шляпа с лентой
    br = lambda p: (np.abs(p[..., 1] - 1.660 - .16 * (p[..., 0] ** 2) * 0 - .10 * np.maximum(np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2) - .42, 0) + .17 * (p[..., 2] ** 2)) - .020); brim = lambda p: smax(br(p), np.sqrt((p[..., 0] / .66) ** 2 + ((p[..., 2] + .02) / .66) ** 2) * .66 - .66, .03) * .9
    crown = lambda p: smax(smin(cyl(p, (0, 1.78, -.02), .400, .410, .14, .07), ell(p, V(0, 1.90, -.02), V(.365, .125, .375)), .08), -ell(p, V(0, 2.045, -.02), V(.20, .075, .30)), .08)
    s.shape(lambda p: smin(brim(p), crown(p), .03), (-.74, 1.48, -.76), (.74, 2.10, .74), .032, 'straw', HAT, -.03); s.shape(lambda p: cyl(p, (0, 1.735, -.02), .436, .446, .062, .02), (-.50, 1.62, -.52), (.50, 1.84, .48), .036, 'ribbon', HAT, .15)
    s.drops(((-.36, 1.52, .32), (.36, 1.52, .32), (-.40, 1.36, .22), (-.395, 1.275, .285)))
    s.hard(s.hips, *BEL); s.hard(s.chest, *CHS); s.hard(s.head, *SK); s.hard(s.head, *NK); s.hard(s.head, V(0, 1.30, .72), V(.17, .24, .48)); s.hard(s.head, V(0, 1.12, 1.12), V(.10, .16, .20)); s.hard(s.head, V(0, 1.665, -.02), V(.68, .06, .68))
    A = V(.62, -.785); A /= np.linalg.norm(A); s.meta['plume'] = [.425, .840, *A]
    s.sdf = dict(head=head, body=body)
    return s.save(dict(base='#2a2b38', dark='#f7961c', light='#fff6e2', belly='#fdf3dd', pink='#e79a9a', iris='#3aa0c6', nose='#17161d', brow='#17161d', lid='#f08a1c', beak='#fba71d', tip='#d8401a', tongue='#c23a3f', foot='#ee7f1a', claw='#4a2413', straw='#dcae66', ribbon='#33323c'), dict(
        sunset=dict(base='#8a2f63', beak='#f4688c', tip='#ee6a24', dark='#f58a2a'), lime=dict(base='#86b32b', beak='#f3c80f', tip='#dba506', dark='#f0c21c', lid='#d9ae14'), arctic=dict(light='#ffffff', belly='#ffffff', base='#bcd2e4', beak='#bcdcee', tip='#93c0dc', dark='#d7e6f1', lid='#cfe0ec', brow='#8fa3b5'),
        neon=dict(base='#33204f', beak='#12c98a', tip='#0a8f9c', dark='#1fc98c', lid='#19a878'), cherry=dict(base='#6d1520', beak='#d9992a', tip='#b8741a', dark='#e09c2c', lid='#c98423'), star=dict(base='#33206b', beak='#a9dcf2', tip='#84c4ea', dark='#8d6fd6', lid='#7a5fc4', light='#d9ccf8', belly='#d3c6f5')))
