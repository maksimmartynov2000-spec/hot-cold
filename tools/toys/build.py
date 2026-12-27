# Собирает модели питомцев: python3 tools/toys/build.py badger
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *

BONES = ['hips', 'chest', 'head', 'armL', 'handL', 'armR', 'handR', 'legL', 'legR', 'tail', 'tip', 'earL', 'earR', 'browL', 'browR']
HIPS, CHEST, HEAD, ARML, HANDL, ARMR, HANDR, LEGL, LEGR, TAIL, TIP, EARL, EARR, BROWL, BROWR = range(15)

def two(ds, k):
    """Две самые близкие кости и вес первой"""
    d = np.stack(ds, -1); o = np.argsort(d, -1)[:, :2]; r = np.arange(len(d)); a, b = d[r, o[:, 0]], d[r, o[:, 1]]; w = np.exp(-a / k); u = np.exp(-b / k)
    return o[:, 0], o[:, 1], np.nan_to_num(w / (w + u), nan=1.)

def badger():
    T = Toy(); E = [V(.212, 1.365, .398), .150]
    ear = lambda q: smax(ell(rot(q, V(.41, 1.72, -.05), (0, 12, -24)), V(.41, 1.72, -.05), V(.175, .175, .095)), -ell(rot(q, V(.42, 1.715, .06), (0, 12, -24)), V(.42, 1.715, .06), V(.105, .11, .075)), .05)
    def tufts(p): return np.minimum(np.minimum(cap(p, V(.0, 1.78, .04), V(-.05, 1.96, .12), .06, .012), cap(p, V(.05, 1.78, .02), V(.12, 1.93, .08), .055, .012)), cap(p, V(-.05, 1.78, .02), V(-.15, 1.90, .06), .05, .012))
    def head(p):
        q = mirror(p); d = ell(q, V(0, 1.35, 0), V(.61, .525, .53)); d = smin(d, ell(q, V(.32, 1.20, .14), V(.285, .235, .28)), .22)
        d = smin(d, cap(q, V(.50, 1.20, .06), V(.665, 1.115, .02), .12, .035), .12); d = smin(d, ell(q, V(0, 1.135, .45), V(.225, .15, .215)), .13); d = smin(d, ell(q, V(0, 1.035, .36), V(.19, .10, .18)), .09)
        d = smin(d, tufts(p), .05); d = smax(d, -ell(q, E[0], np.full(3, .154)), .03); return smin(d, ear(q), .05)
    def arm(q):
        d = cap(q, V(.31, .85, .01), V(.575, .65, .03), .135, .122); d = smin(d, cap(q, V(.575, .65, .03), V(.80, .475, .06), .122, .115), .06); h = ell(q, V(.875, .415, .07), V(.148, .14, .128))
        for a in ((.995, .395, .10), (.965, .322, .085), (.885, .288, .08)): h = smin(h, ell(q, V(*a), np.full(3, .061)), .05)
        return smin(d, smin(h, ell(q, V(.855, .515, .165), V(.058, .064, .058)), .05), .07)
    def leg(q):                                             # пол — на высоте −0,12
        d = cap(q, V(.205, .28, 0), V(.245, .03, .03), .185, .15); f = ell(q, V(.255, -.03, .13), V(.155, .10, .215))
        for x in (-.09, 0, .09): f = smin(f, ell(q, V(.26 + x, -.045, .315 - abs(x) * .35), V(.060, .064, .066)), .035)
        return smax(smin(d, f, .08), -q[..., 1] - .12, .03)
    tail = lambda p: smin(cap(p, V(.02, .30, -.26), V(.30, .24, -.46), .11, .15), cap(p, V(.30, .24, -.46), V(.60, .42, -.46), .15, .05), .08)
    torso = lambda q: blend(.22, ell(q, V(0, .50, .02), V(.455, .435, .40)), ell(q, V(0, .80, 0), V(.345, .28, .285)), cap(q, V(0, .85, 0), V(0, 1.03, -.01), .23, .22))
    def body(p):
        q = mirror(p); d = smin(torso(q), leg(q), .09); return smin(d, tail(p), .08)
    full = lambda p: np.minimum(np.minimum(head(p), body(p)), arm(mirror(p)))
    # ---- голова: светлая морда, две тёмные полосы через глаза, серый затылок
    v, t = mesh(head, V(-.86, .86, -.62), V(.86, 2.06, .82), .026); n = grad(head, v); q = np.abs(v[:, 0]); y, z = v[:, 1], v[:, 2]; eq = mirror(v); isear = step(.05, -.02, ear(eq)); istuft = step(.05, .0, tufts(v))
    cx = .135 + (y - 1.15) * .33; w = .115 + .045 * step(1.12, 1.45, y); dark = np.minimum(w - np.abs(q - cx), (y - 1.17 - .10 * step(.42, .55, z)) * .8); dark = np.where(isear > .5, .12, dark); dark = np.where(istuft > .5, -.2, dark)
    cheek = 1.262 + .05 * step(.30, .62, q) - y; light = np.minimum(z + .16, .3); light = np.minimum(light, np.maximum(cx - w - q + .30 * step(1.30, 1.18, y), cheek)); light = np.where(isear > .5, -.2, light); rim = (y - 1.845) * .9; light = np.maximum(light, 0) * (dark < 0) + light * (dark >= 0)
    inner = .02 - ell(rot(eq, V(.42, 1.715, .06), (0, 12, -24)), V(.42, 1.715, .06), V(.105, .11, .075)); pink = np.where(isear > .5, inner, -.2); pink = np.where((z < -.02), -.2, pink)
    m = np.stack([dark, light, pink, np.where(isear > .5, rim, -.2)], -1) / .22; s = v[:, 0] > 0; we = step(.10, -.03, ear(eq)) * step(1.60, 1.70, y); b = np.where(s, EARR, EARL)
    fur = .75 - .5 * step(.25, .5, z) * step(1.32, 1.2, y) * step(.42, .2, q) - .25 * step(.1, .4, z); fur = fur * (1 - .45 * isear) + .35 * step(.5, .68, q) * step(1.25, 1.1, y); fur *= step(.02, .07, ell(eq, E[0], np.full(3, .154))) * (1 - .75 * istuft) * (1 - .8 * step(-.02, .02, np.where(isear > .5, inner, -.2)))
    T.add(v, n, t, 0, (np.full(len(v), HEAD), b, 1 - we), shade(full, v, n), m, np.clip(fur, 0, 1))
    # ---- туловище: светлый живот с зубчатым краем, тёмные ноги
    v, t = mesh(body, V(-1.02, -.18, -.72), V(1.02, 1.30, .56), .028); n = grad(body, v); eq = mirror(v); q = eq[:, 0]; y, z = v[:, 1], v[:, 2]; s = v[:, 0] > 0
    far = 9.; R = lambda d, side: np.where(s == side, d, far); tl1, tl2 = cap(v, V(.02, .30, -.26), V(.30, .24, -.46), .11, .15), cap(v, V(.30, .24, -.46), V(.60, .42, -.46), .15, .05); no = np.full(len(v), far)
    b0, b1, w = two([ell(v, V(0, .46, 0), V(.42, .38, .36)), ell(v, V(0, .84, 0), V(.31, .27, .26)), no, no, no, no, no, R(leg(eq), False), R(leg(eq), True), tl1, tl2], .045)
    bel = (1 - np.sqrt((v[:, 0] / .30) ** 2 + ((y - .545) / .345) ** 2)) * .28 + .022 * np.abs(((v[:, 0] * 9 + 100) % 1) * 2 - 1) * step(.62, .75, y) - .011; bel = np.where(z < .02, -.2, bel); limb = .135 - y + .11 * step(.10, .32, q); limb = np.where(tl1 < .03, -.2, limb)
    tipm = .20 - np.sqrt(((v - V(.62, .43, -.46)) ** 2).sum(-1)); m = np.stack([limb, np.maximum(bel, tipm), no * 0 - .2, no * 0 - .2], -1) / .22
    fur = .95 - .55 * step(.10, -.02, y) - .25 * step(0, .08, bel); fur = np.where(tl2 < .05, 1., fur); T.add(v, n, t, 0, (b0, b1, w), shade(lambda p: np.minimum(head(p), body(p)), v, n), m, np.clip(fur, 0, 1))
    # ---- лапы: отдельные детали на шарнире в плече, как у плюшевых игрушек
    v, t = mesh(arm, V(.12, .18, -.22), V(1.14, 1.06, .36), .024); n = grad(arm, v); y = v[:, 1]; ao = shade(arm, v, n)
    hand = .60 - np.sqrt(((v - V(.95, .33, .06)) ** 2).sum(-1)); pad = np.maximum(.060 - np.sqrt(((v - V(.88, .405, .20)) ** 2).sum(-1)), np.max([.032 - np.sqrt(((v - V(*a)) ** 2).sum(-1)) for a in ((1.0, .395, .158), (.975, .318, .143), (.89, .280, .138))], 0))
    along = ((v - V(.31, .85, .01)) @ V(.79, -.61, .05)); w = step(.44, .26, along); fur = (.9 - .5 * step(.24, .40, hand)) * (1 - .9 * step(-.02, .01, pad)); m = np.stack([hand, no[:len(v)] * 0 - .2 if len(v) <= len(no) else np.full(len(v), -.2), pad, np.full(len(v), -.2)], -1) / .22
    for k, a, h in ((-1, ARML, HANDL), (1, ARMR, HANDR)): f = V(k, 1, 1); T.add(v * f, n * f, t if k > 0 else t[:, ::-1], 0, (a, h, w), ao, m, np.clip(fur, 0, 1))
    # ---- нос, глаза, брови, очки
    v, n, t, d = sphere(V(0, 1.238, .652), V(.098, .068, .062)); v[:, 0] *= 1 + .9 * (v[:, 1] - 1.238); T.add(v, n, t, 1, (HEAD, HEAD, 1.))
    for k, side in ((-1, EARL), (1, EARR)):
        c = E[0] * V(k, 1, 1); v, n, t, d = sphere(c, np.full(3, E[1]), 40, 30); T.add(v, n, t, 3, (HEAD, HEAD, 1.), masks=np.concatenate([d, np.full((len(d), 1), k * .5)], -1))
        x = np.linspace(-1, 1, 9); pts = np.stack([k * (.235 + x * .085), 1.612 - .030 * x * x, .462 - .03 * x - .03 * x * x], -1); v, n, t = tube(pts, .026 * np.sqrt(np.maximum(1 - (x * .98) ** 2, .02)) + .004, 10)
        T.add(v, n, t, 4, (BROWL if k < 0 else BROWR, HEAD, 1.))
        a = np.linspace(0, 2 * np.pi, 56, endpoint=False); C = V(k * .228, 1.365, .568); ya = np.radians(k * 13); ring = lambda r: C + np.stack([np.cos(a) * r * np.cos(ya), np.sin(a) * r, -np.cos(a) * r * np.sin(ya)], -1)
        v, n, t = tube(ring(.186), .0175, 12, True); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
        s0, h0 = k * .41, .50; v, n, t = tube([(k * .400, 1.392, .535), (k * .424, 1.394, .50), (k * .440, 1.397, .43), (k * .448, 1.40, .33), (k * .45, 1.40, .22)], .015, 10); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
        rr = np.linspace(0, .172, 5); a2 = np.linspace(0, 2 * np.pi, 37); L = np.stack([(C + np.stack([np.cos(a2) * r * np.cos(ya), np.sin(a2) * r, -np.cos(a2) * r * np.sin(ya) + .03 * (1 - (r / .172) ** 2)], -1)) for r in rr]).reshape(-1, 3)
        uv = np.stack([np.stack([np.cos(a2) * r, np.sin(a2) * r, a2 * 0, a2 * 0 + k * .5], -1) for r in np.linspace(0, 1, 5)]).reshape(-1, 4); nn = np.tile(V(np.sin(ya), 0, np.cos(ya)), (len(L), 1)); T.add(L, nn, grid(36, 4, True), 5, (HEAD, HEAD, 1.), masks=uv)
    x = np.linspace(-1, 1, 9); v, n, t = tube(np.stack([x * .05, 1.40 + .022 * (1 - x * x), .612 + .006 * (1 - x * x)], -1), .016, 10); T.add(v, n, t, 2, (HEAD, HEAD, 1.))
    for i, (x, y, z) in enumerate(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .575))):
        v, n, t, d = sphere(V(0, 0, 0), V(.040, .052, .036), 14, 10); top = np.maximum(d[:, 1], 0); v[:, 0] *= 1 - .75 * top ** 1.5; v[:, 2] *= 1 - .75 * top ** 1.5; v[:, 1] += .035 * top ** 2
        T.add(v + V(x, y, z), n, t, 6, (HEAD, HEAD, 1.), masks=np.tile([i / 4, i // 3, 0, 0], (len(v), 1)))
    T.save('badger', dict(floor=-.12, bones=BONES, parent=[-1, 0, 1, 1, 3, 1, 5, 0, 0, 0, 9, 2, 2, 2, 2],
        pivot=[[0, 0, 0], [0, .60, 0], [0, 1.02, -.02], [-.31, .85, .01], [-.575, .65, .03], [.31, .85, .01], [.575, .65, .03], [-.2, .30, 0], [.2, .30, 0], [.02, .30, -.24], [.30, .24, -.46], [-.38, 1.63, -.05], [.38, 1.63, -.05], [-.235, 1.6, .45], [.235, 1.6, .45]],
        head=[0, 1.34, 0, .58], mouth=[0, 1.088, .4], colors=dict(base='#7d8298', dark='#43465c', light='#f1e2cf', pink='#f3a6a8', iris='#6f3a1a', nose='#1d1a24', metal='#c98d2c', brow='#c3c8da')))

if __name__ == '__main__':
    for name in sys.argv[1:] or ['badger']: globals()[name]()
