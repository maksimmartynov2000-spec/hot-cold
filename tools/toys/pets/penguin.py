from kit import *

def make():
    s = Rig('penguin', ['beak', 'tongue', 'foot', 'cap', 'band', 'metal', 'nose'], waist=(0, .50, 0), neck=(0, .96, -.02), ball=[0, 1.24, 0, .50], cheek=[.250, 1.105, .075, .052], cheekUp=[.26, 1.05, .15, .10], eye=[.80, .40, -.2], blush=2.2)
    SK, JAW = (V(0, 1.24, 0), V(.480, .450, .44)), (V(0, 1.02, .03), V(.445, .27, .40)); BEL, CHS = (V(0, .43, .01), V(.565, .51, .485)), (V(0, .78, 0), V(.500, .38, .43))
    head = lambda p: smin(ell(p, *SK), ell(p, *JAW), .12); E = seat(head, .200, 1.272, .130)
    TA, TB = V(0, .12, -.36), V(0, .02, -.66)
    body = lambda p: smin(blend(.18, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .8, 0), V(0, 1.0, 0), .42, .42)), cap(p, TA, TB, .13, .045), .10); both = lambda p: np.minimum(head(p), body(p))
    LL, LR = (s.bone('leg' + n, s.hips, (k * .22, .06, 0), rx=('l' + n, 1)) for k, n in ((-1, 'L'), (1, 'R'))); TL = s.bone('tail', s.hips, TA, ry=('tail', 1)); HAT = s.bone('hat', s.head, (0, 1.52, -.05), ty=[('one', .035), ('hat', .1)], rz=[('hatR', 1), ('one', -4)], rx=('one', -3)); JB = s.bone('jaw', s.head, (0, 1.125, .36), rx=('open', 40))
    # Лицо: два белых круга, между ними тёмный клин до клюва; внизу белое сходится к шее
    def hm(v):
        q, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; a = disc2(q, y, (.180, 1.300), (.195, .240)); b = disc2(q, y, (.12, 1.09), (.240, .190)); c = disc2(q, y, (0, .90), (.20, .18)); return -.2, np.where(z < 0, -.3, smax(smax(a, b, .10), c, .10) * .22), -.2, -.2
    s.skin(head, (-.62, .70, -.60), (.62, 1.80, .60), .026, (s.head, s.head, 1.), hm, lambda v: (.30 - .18 * step(.1, .35, v[:, 2])) * step(.0, .05, ell(mirror(v), E, np.full(3, .132))), 1, both)
    bell = lambda v: np.where(v[:, 2] < 0, -.3, smax(disc2(np.abs(v[:, 0]), v[:, 1], (0, .45), (.415, .46)), disc2(np.abs(v[:, 0]), v[:, 1], (0, .90), (.27, .28)), .24) * .30)
    s.skin(body, (-.66, -.16, -.80), (.66, 1.40, .60), .028, lambda v: near({s.hips: ell(v, V(0, .36, 0), V(.50, .34, .44)), s.chest: ell(v, V(0, .82, 0), V(.42, .30, .36)), TL: cap(v, TA, TB, .13, .045)}, .05), lambda v: (-.2, bell(v), -.2, -.2), lambda v: .38 - .20 * step(0, .1, bell(v)), 0, both)
    # Ласты: плоские, к кончику уже
    L1, L2 = .23, .22; r = (.105, .105, .098, .055); s.arm('L', -1, (.455, .85, .02), (.70, -.714, 0), L1, L2, r, tw=[.45, .65, .85]); s.arm('R', 1, (.455, .85, .02), (.70, -.714, 0), L1, L2, r, tw=[.45, .65, .85])
    def fl(p):
        a = np.clip((p[..., 0] + .10) / .74, 0, 1); w = .175 * np.sqrt(np.maximum(1 - (2 * np.clip(a, 0, 1) ** .85 - 1) ** 2 * .93, .01)) * (1.08 - .42 * a); th = .110 - .070 * a; l = p[..., 1] - .03 * (a - .5) ** 2 * 4 + .02
        q = np.stack([np.where(a >= 1, p[..., 0] - .64, np.where(a <= 0, p[..., 0] + .10, 0)), l * .06 / w, p[..., 2] * .06 / th], -1); return (np.sqrt((q * q).sum(-1)) - .06) * .85
    for i in (0, 1): s.limb(fl, (-.16, -.24, -.16), (.74, .24, .16), .026, i, lambda v: (-.2, -.2, -.2, -.2), lambda v: .36 - .12 * step(.3, .7, v[:, 0]))
    for k, b in ((-1, LL), (1, LR)):
        birdfoot(s, k, .235, b, None, .10, .12, size=1.12); s.eye(E * V(k, 1, 1), .130, s.head, k, yaw=k * 8); s.brow(k, (.205, 1.450, .415), .058, .021, .03, .020)
    # Клюв: верх и подвижный низ
    bk = lambda p, r0, z1: cap(p * V(.76, 1, 1), V(0, 1.135, .40), V(0, 1.110, z1), r0, .018); up = lambda p: smax(bk(p, .118, .650), 1.128 - p[..., 1] - .10 * np.maximum(p[..., 2] - .45, 0), .02) * .9; lo = lambda p: smax(bk(p, .100, .590), p[..., 1] - 1.128 + .10 * np.maximum(p[..., 2] - .45, 0), .02) * .9
    s.shape(up, (-.22, 1.0, .2), (.22, 1.32, .74), .016, 'beak', s.head, .45); s.shape(lo, (-.22, .98, .2), (.22, 1.2, .70), .016, 'beak', JB, .4, 'tongue', lambda v: np.where(v[:, 1] > 1.121, .25 * (1 - np.sqrt((v[:, 0] / .080) ** 2 + ((v[:, 2] - .43) / .115) ** 2)), -.2))
    s.put(sphere(V(0, 1.105, .36), V(.092, .058, .085), 20, 14), 'tongue', JB, .1)
    # Фуражка капитана
    cr = lambda p: smin(ell(p, V(0, 1.765, -.04), V(.565, .205, .53)), cyl(p, (0, 1.60, -.02), .47, .445, .10, .04), .10); s.shape(cr, (-.7, 1.46, -.66), (.7, 2.06, .62), .036, 'cap', HAT, .16)
    s.shape(lambda p: cyl(p, (0, 1.535, -.02), .478, .452, .088, .02), (-.6, 1.40, -.56), (.6, 1.66, .52), .034, 'band', HAT, .25)
    def visor(p): q = rot(p, V(0, 1.47, .38), (27, 0, 0)); d = np.abs(ell(q, V(0, 1.40, .18), V(.50, .135, .47))) - .014; return smax(smax(d, 1.455 - q[..., 1], .015), .20 - q[..., 2] + 0 * d, .02)
    s.shape(visor, (-.6, 1.28, .1), (.6, 1.66, .84), .018, 'band', HAT, .9)
    a = np.linspace(-1.36, 1.36, 34); s.put(tube(np.stack([np.sin(a) * .497, 1.500 + .045 * np.cos(a), np.cos(a) * .475 - .012], -1), .022, 10), 'metal', HAT, .9); [s.put(sphere(V(k * .490, 1.507, .085), V(.034, .034, .034), 14, 10), 'metal', HAT, .9) for k in (-1, 1)]
    C = V(0, 1.690, .490); T = (-16, 0, 0); P = lambda pts: rot(np.array(pts, float) + C, C, T); s.put(move(sphere(C, V(.108, .108, .030), 28, 16), C, T), 'band', HAT, .3); s.put(move(s.ring(C + V(0, 0, .012), .104, .011, 0, 40), C, T), 'metal', HAT, .9)
    z = .038; s.put(tube(P([(0, .030, z), (0, -.055, z)]), .010, 8), 'metal', HAT, .9); s.put(tube(P([(-.028, .012, z), (.028, .012, z)]), .009, 8), 'metal', HAT, .9); a = np.linspace(-1.25, 1.25, 11); s.put(tube(P(np.stack([np.sin(a) * .052, -.012 - np.cos(a) * .048, z + a * 0], -1)), .010, 8), 'metal', HAT, .9); s.put(move(s.ring(C + V(0, .046, z), .015, .007, 0, 16), C, T), 'metal', HAT, .9)
    s.drops(((-.43, 1.42, .28), (.46, 1.34, .26), (.36, 1.20, .40), (.30, 1.20, .43)))
    s.hard(s.hips, *BEL); s.hard(s.chest, *CHS); s.hard(s.head, *SK); s.hard(s.head, *JAW); s.hard(s.head, V(0, 1.15, .46), V(.13, .09, .19)); s.hard(s.head, V(0, 1.74, -.03), V(.60, .17, .56)); s.hard(s.head, V(0, 1.48, .55), V(.42, .06, .26))
    s.sdf = dict(head=head, body=body)
    W = dict(cap='#f4f5fb', band='#232c55', metal='#d99b2e'); return s.save(dict(base='#2a3670', dark='#1d2450', light='#f6f8ff', belly='#f3f6ff', pink='#e79a9a', blush='#f29a92', iris='#2f78c4', nose='#1d1a20', brow='#1b2045', lid='#e9ecfa', beak='#f58a1c', tongue='#b8323a', foot='#ee7f1a', **W), dict(
        emperor=dict(base='#46586f', dark='#27333f', light='#f8e6c0', belly='#f8f3e6', brow='#26313d', lid='#f1dcb0'), night=dict(base='#24243f', dark='#151530', light='#e6e2fb', belly='#ece9fd', lid='#d8d3f3', brow='#12122a'), snowy=dict(base='#c4dcea', dark='#9fc0d3', light='#eef8ff', belly='#e8f4fb', lid='#dceef8', brow='#5b7f99', iris='#4d93c9'),
        rose=dict(base='#e08a9c', dark='#b75f74', light='#fdeae2', belly='#fdf1e6', lid='#f8dcd6', brow='#8c3e52'), sunny=dict(base='#dc961f', dark='#a8690f', light='#fbdf9a', belly='#fbe3a6', lid='#f6d484', brow='#6f4307'), star=dict(base='#2b1c56', dark='#1c123c', light='#b9d6fb', belly='#a8cdf6', lid='#9fbfe8', brow='#150d30')))
