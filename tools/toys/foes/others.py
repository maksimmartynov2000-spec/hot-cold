# Боссы, непохожие ни на кого: кракен, пришелец
from foes.props import *

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', blush='#ff8fa8', nose='#2a1c18')
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['base'], brow=c['dark'], pink='#d98f80', belly=c['light']), **c)))
SM = dict(hf=0., bf=0., pads=False, skin=[.36, 26])

def kraken():
    head = lambda p: smin(smin(ell(p, V(0, 1.56, -.02), V(.400, .520, .380)), ell(p, V(0, 1.18, .02), V(.470, .300, .410)), .16), smax(ell(mirror(p), V(.400, 1.800, -.08), V(.260, .200, .075)), -9. + 0 * p[..., 0], .01), .07)
    # Щупальца: крайние подняты и закручены
    T = [([(.20, .84, .10), (.52, .80, .16), (.84, .92, .14), (1.00, 1.20, .10), (.88, 1.42, .08), (.70, 1.36, .10), (.72, 1.20, .12), (.82, 1.20, .13)], .150), ([(.18, .74, .22), (.40, .58, .42), (.70, .58, .48), (.90, .76, .42), (.84, .96, .38), (.68, .94, .38), (.70, .82, .40)], .140), ([(.10, .66, .28), (.14, .38, .52), (.34, .16, .66), (.60, .10, .66), (.66, .28, .64), (.54, .32, .63)], .135)]; TT = []
    for P, r in T:
        for k in (-1, 1): Q = curve([V(k * (1 if i else 1), 1, 1) * V(*q) for i, q in enumerate(P)], 22); TT.append((Q, np.interp(np.linspace(0, 1, 22), [0, .5, 1], [r, r * .66, r * .22])))
    def ex(p, d):
        for Q, R in TT: d = smin(d, chain(p, Q, R, .01), .05)
        return d
    P = spread(70, (0, 1.56, -.02), (.40, .52, .38), 4, lambda P: (P[:, 1] > 1.55)); hm = lambda v: (np.max([.030 * (1 + .5 * np.sin(i * 7)) - np.sqrt(((v - c) ** 2).sum(1)) for i, c in enumerate(P)], 0) * 1.5, -.3, -.3, np.where((v[:, 2] > .05) & (v[:, 1] < 1.25), .02, -.3) * 0 - .3)
    s = beast(30, ['hat', 'gold', 'cream', 'ink', 'red', 'suck'], head, (.200, 1.260, .130), 0, hm, box=((-.74, .80, -.52), (.74, 2.14, .54)), torso=((V(0, .56, .04), V(.360, .300, .320)), (V(0, .80, .02), V(.360, .28, .32))), extra=ex, bbox=((-1.20, -.06, -.40), (1.20, 1.56, .86)), bm=lambda v: (-.3, -.3, -.3, -.3), arms=None, brow=(.205, 1.455, .080, .024), mouth=[1.060, .28, 1.12, .95, 0], cheek=[.34, 1.10, .10, .07], cheekUp=[.31, 1.05, .14, .09], **SM)
    for Q, R in TT:      # присоски по внутренней стороне завитка
        c = Q[-5:].mean(0)
        for i in range(6, 21, 2): d = c - Q[i]; d = flat(d * V(1, 1, 0) + V(0, 0, .75 * np.linalg.norm(d))); q = Q[i] + d * R[i] * .92; u, w, m = frame(d); rr = R[i] * .42; a = np.linspace(0, 2 * np.pi, 14, endpoint=False); s.put(tube(q + (np.sin(a)[:, None] * u + np.cos(a)[:, None] * w) * rr * .75, rr * .38, 7, True), 'suck', s.chest, .3)
    s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.56, -.02), V(.425, .545, .405))) - .024, np.abs(p[..., 1] - 1.915) - .055, .02), (-.52, 1.80, -.50), (.52, 2.02, .48), .018, 'red', s.head, -.1); tricorn(s, .74, (0, 1.945, .0))
    return done(s, base='#8a4fd0', dark='#6a34ac', light='#c79bf0', iris='#3f6fe8', brow='#4a2288', lid='#9c64de', hat='#33254f', cream='#fbf1de', red='#cf2430', suck='#f0b6dc')

def ufo():
    SK, JAW = (V(0, 1.44, 0), V(.430, .420, .400)), (V(0, 1.20, .04), V(.310, .250, .320)); head = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .16), chain(mirror(p) * V(1, 1, 1.5), [V(.36, 1.36, 0), V(.52, 1.42, -.02), V(.66, 1.56, -.06)], [.100, .075, .012], .04), .04)
    s = beast(50, ['navy', 'white', 'gold', 'steel', 'steel2', 'lamp', 'ink', 'hole', 'ant'], head, (.225, 1.365, .108), 0, None, box=((-.78, .86, -.50), (.78, 1.98, .50)), arms=None, torso=((V(0, .44, .0), V(.420, .420, .360)), (V(0, .78, 0), V(.360, .30, .30))), brow=None, mouth=[1.105, .24, 1.16, .95, 0], cheek=[.28, 1.18, .08, .06], cheekUp=[.25, 1.13, .12, .08], **SM)
    c = seat(head, 0, 1.560, .120); s.eye(c, .120, s.head, 0, 0, 6)      # третий глаз
    for k in (-1, 1): P = curve([(k * .24, 1.74, .02), (k * .34, 1.92, .02), (k * .44, 2.06, .06)], 12); s.put(tube(P, .024, 9), 'ant', s.head, .3); s.put(sphere(P[-1], np.full(3, .062), 16, 12), 'ant', s.head, .6)
    # Капитанская фуражка
    cc = V(0, 1.775, .0); f = lambda p: (lambda q: smin(smax(ell(q, V(0, .125, -.03), V(.350, .125, .330)), .055 - q[..., 1], .03), cyl(q, (0, .045, 0), .250, .240, .060, .02), .03))(rot(p, cc, (-8, 0, 0)) - cc)
    s.shape(f, (-.42, 1.68, -.44), (.42, 2.10, .42), .017, 'white', s.head, .1, 'navy', lambda v: (cc[1] + .085 + .14 * v[:, 2] - v[:, 1]) * 2.); s.shape(lambda p: smax(np.abs(ell(p, V(0, 1.755, .235), V(.215, .060, .185))) - .012, .195 - p[..., 2], .01), (-.28, 1.66, .12), (.28, 1.86, .48), .013, 'ink', s.head, .8)
    star(s, (0, 1.885, .315), .062, (0, .1, 1), 'gold', s.head, .24, .9); g = s.sdf['body']; at = lambda x, y, d: seat(g, x, y, 1e-3) + V(0, 0, d)
    s.shape(lambda p: smax(g(p) - .030, p[..., 1] - 1.0, .02), (-.50, .30, -.44), (.50, 1.05, .44), .021, 'white', s.chest, .05, 'navy', lambda v: .10 - np.abs(v[:, 0]) - .0)
    for k in (-1, 1): s.put(leaf((k * .05, 1.00, .27), (k * .9, -.55, .2), (k * .2, .3, 1), .26, .085, .05), 'gold', s.chest, .5); s.put(sphere((k * .355, .92, .0), V(.120, .040, .120), 16, 10), 'gold', s.chest, .8)
    for y in (.78, .64): gem(s, at(0, y, .045), .026, (0, 0, 1), 'gold', s.chest)
    # Тарелка: пришелец по пояс в люке
    D = lambda p: np.hypot(p[..., 0], p[..., 2]); prof = lambda p: smax(smin(np.sqrt((D(p) / 1.10) ** 2 + ((p[..., 1] - .66) / .190) ** 2) * .190 - .190, np.sqrt((D(p) / .66) ** 2 + ((p[..., 1] - .77) / .165) ** 2) * .165 - .165, .04), -(np.sqrt((D(p) / .505) ** 2 + ((p[..., 1] - 1.00) / .22) ** 2) * .22 - .22), .02)
    s.shape(prof, (-1.18, .42, -1.18), (1.18, 1.0, 1.18), .032, 'steel', s.hips, .85, 'steel2', lambda v: np.where(np.hypot(v[:, 0], v[:, 2]) < .50, .3, .035 - np.abs(np.hypot(v[:, 0], v[:, 2]) - .74))); s.put(oring((0, .895, 0), .520, .520, .034), 'gold', s.hips, .9)
    for a in np.linspace(-90, 90, 9): t = np.radians(a); s.put(sphere((np.sin(t) * .900, .765, np.cos(t) * .900), V(.080, .052, .080), 16, 10), 'lamp', s.hips, 1.); 
    return done(s, base='#2fae88', dark='#1d7f66', light='#8fe6c4', iris='#4a5fe8', brow='#1d7f66', lid='#43c29b', navy='#28407c', white='#f7f8fc', steel='#9fb0c8', steel2='#5c6d8a', lamp='#ffd84a', ant='#5fe0b4', hole='#2b3550')

def moon():
    s = Rig('foe-340', ['cap', 'gold', 'star', 'ruby', 'saph', 'ink', 'lip', 'blush'], skin=[.30, 22], mouth=[.9, .9, .2, .1, 0], cheek=[9, 9, .1, .1], cheekUp=[9, 9, .1, .1], h=.024)
    C, R = V(-.02, 1.02, 0), .86; A, Q = V(.50, 1.20, 0), .665      # полумесяц: большой шар без малого
    body = lambda p: smax(ell(p, C, V(R, R, .40)), -(np.hypot(p[..., 0] - A[0], p[..., 1] - A[1]) - Q), .10); crater = lambda v: np.max([r - np.sqrt((v[:, 0] - x) ** 2 + (v[:, 1] - y) ** 2) for x, y, r in ((.18, .34, .060), (.36, .38, .036), (-.52, .52, .070), (-.36, .36, .040), (-.76, 1.10, .045))], 0) * 2
    face = lambda p: smin(body(p), ell(p, V(-.480, 1.085, .350), V(.075, .070, .085)), .05); s.skin(face, (-.96, .08, -.48), (.96, 1.96, .52), .022, s.head, lambda v: (-.3, -.3, np.maximum(crater(v), -.3), -.3), 0., 0)
    on = lambda x, y, d=.0: seat(body, x, y, 1e-3) + V(0, 0, d)
    for x in (-.690, -.290):      # закрытые глаза с ресницами
        P = curve([on(x - .115, 1.265, .006), on(x - .06, 1.212, .012), on(x, 1.195, .014), on(x + .06, 1.212, .012), on(x + .115, 1.265, .006)], 18); s.put(tube(P, .020 * np.sin(np.linspace(.35, 2.79, 18)) + .004, 10), 'ink', s.head, .3)
        for q in (3, 6, 9, 12, 15): e = P[q - 1]; t = (q - 9) / 9; s.put(tube([e, e + V(t * .05, -.045, .020), e + V(t * .10, -.066, .022)], [.012, .009, .002], 7), 'ink', s.head, .3)
        s.put(tube(curve([on(x - .10, 1.425, .006), on(x, 1.462, .010), on(x + .10, 1.425, .006)], 10), .022 * np.sin(np.linspace(.3, 2.84, 10)), 9), 'lip', s.head, .1)
    P = curve([on(-.60, .930, .006), on(-.545, .885, .010), on(-.475, .870, .012), on(-.405, .885, .010), on(-.35, .930, .006)], 18); s.put(tube(P, .017, 9), 'ink', s.head, .2)
    for x, y in ((-.735, 1.035), (-.265, 1.010)): c = on(x, y); m = grad(body, c[None])[0]; u, w, m = frame(m); v, nn, t, d = sphere(V(0, 0, 0), V(1, 1, 1), 22, 12); s.put((v @ np.stack([u * .075, w * .052, m * .010]) + c, flat_rows(nn @ np.stack([u * .1, w * .14, m])), t), 'blush', s.head, .2)
    # Ночной колпак со звёздами и звездой на кончике, корона поверх края
    B = V(-.200, 1.640, 0); ax = flat(V(.02, 1, 0)); H = curve([(-.20, 1.66, 0), (-.16, 1.92, 0), (.02, 2.12, .0), (.32, 2.16, .04), (.60, 1.98, .10), (.72, 1.70, .14)], 14); hat = lambda p: chain(p, H, np.interp(np.linspace(0, 1, 14), [0, .3, .6, 1], [.430, .330, .190, .045]), .05)
    s.shape(hat, (-.72, 1.50, -.50), (.90, 2.52, .50), .024, 'cap', s.head, -.12); e = H[-1] + V(.02, -.17, .02); s.put(tube([H[-1], e], .012, 7), 'gold', s.head, .6); star(s, e + V(0, -.10, 0), .150, (0, .05, 1), 'star', s.head, .26, .6)
    for x, y, r in ((-.12, 2.08, .062), (.10, 2.20, .050), (.30, 2.10, .046), (-.30, 2.10, .040), (.44, 2.14, .034), (.06, 2.02, .030)): p = seat(hat, x, y, 1e-3); star(s, p, r, grad(hat, p[None])[0], 'star', s.head, .24, .6)
    crown(s, (-.21, 1.640, .0), .425, .270, (5, 0, 4), gems=('saph', 'ruby'), n=8, ball=.032, flare=.10); s.drops(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .30)))
    return done(s, base='#ffcf45', dark='#c98a1a', light='#fff0b8', pink='#eeb02e', iris='#7a4a1a', cap='#2f49a8', star='#ffd84a', lip='#c98a1a', blush='#ff9f5a')

FOES = {30: kraken, 50: ufo}
