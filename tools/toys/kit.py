# Общие детали питомцев: кости, лапы, глаза, шляпы. Сама лепка — в sdf.py, питомцы — в build.py
from sdf import *

SLOT = dict(rx=0, ry=1, rz=2, tx=3, ty=4, tz=5, sc=6)                  # sc — прибавка к размеру: ('one', -1) прячет
Z = V(0, 0, 1)
def flat(v): return v / np.linalg.norm(v)

class Rig:
    """Питомец: кости с приводами (какой канал позы на что крутит), куски сетки, твёрдые части, цвета"""
    def __init__(s, name, accents=(), **meta):
        s.T = Toy(); s.name = name; s.bones, s.parent, s.pivot, s.drive, s.arms, s.solid = [], [], [], [], [], []; s.acc = list(accents); s.meta = meta; s.sdf = {}
        s.hips = s.bone('hips', None, (0, 0, 0)); s.chest = s.bone('chest', s.hips, meta.pop('waist', (0, .60, 0))); s.head = s.bone('head', s.chest, meta.pop('neck', (0, 1.02, -.02)))
    def bone(s, name, parent, pivot, **drive):
        s.bones.append(name); s.parent.append(-1 if parent is None else parent); s.pivot.append([round(float(x), 4) for x in pivot]); s.drive.append([[SLOT[k], ch, g] for k, l in drive.items() for ch, g in (l if isinstance(l, list) else [l])]); return len(s.bones) - 1
    def arm(s, ch, k, shoulder, axis, l1, l2, r, parent=None, off=None, cx=0, **more):
        """Лапа из четырёх костей: плечо, локоть, предплечье, кисть. k — сторона, ch — чьи каналы позы, off — сдвиг цели (вторая пара)"""
        parent = s.chest if parent is None else parent; S, a = V(*shoulder), flat(V(*axis)); f = V(k, 1, 1); b = len(s.bones)
        C = V(cx, 0, 0); s.bone('arm' + ch, parent, S * f + C); s.bone('elb' + ch, b, (S + a * l1) * f + C); s.bone('fore' + ch, b + 1, (S + a * l1) * f + C); s.bone('hand' + ch, b + 2, (S + a * (l1 + l2)) * f + C)
        s.arms.append(dict(b=b, k=k, ch=ch, up=parent, l1=l1, l2=l2, axis=[round(float(x), 5) for x in a], r=list(r), off=list(off or (0, 0, 0)), **more)); return b
    # --- куски
    def skin(s, f, lo, hi, h, weights, masks, fur=0., zone=0, ao=None, warp=None):
        v, t = mesh(f, V(*lo), V(*hi), h); n = grad(f, v); c = np.zeros(len(v)); m = np.stack([np.broadcast_to(x, c.shape) for x in masks(v)], -1) / .22
        s.T.add(v, n, t, 16 * zone, weights(v) if callable(weights) else weights if isinstance(weights, tuple) else (weights, weights, 1.), shade(ao or f, v, n), m, np.clip(np.broadcast_to(fur(v) if callable(fur) else fur, c.shape), 0, 1)); return v
    def limb(s, f, lo, hi, h, arm, masks, fur, palm=1, solid=None):
        """Лапа по форме f в своих осях: s — от плеча к пальцам, l — к большому пальцу, z — к ладони. solid=(цвет, цвет2, блеск, маска) — не шерсть, а краска"""
        A = s.arms[arm]; L1, L2, k = A['l1'], A['l2'], A['k']; v, t = mesh(f, V(*lo), V(*hi), h); n = grad(f, v); a = v[:, 0]; ao = shade(f, v, n); q = min(.10, L1 * .34)
        b0, b1, w = np.zeros(len(v), int), np.zeros(len(v), int), np.ones(len(v))
        for x0, x1, j, p in ((-9, L1 - q, 0, (0, 0)), (L1 - q, L1, 1, (0, 1)), (L1, L1 + q, 1, (1, 2)), (L1 + q, L1 + L2 - q * 1.3, 0, (2, 2)), (L1 + L2 - q * 1.3, L1 + L2 - q * .2, 1, (2, 3)), (L1 + L2 - q * .2, 9, 0, (3, 3))):
            o = (a >= x0) & (a < x1); b0[o], b1[o] = p
            if j: w[o] = 1 - step(x0, x1, a)[o]
        ax = V(*A['axis']); la = np.cross(Z, ax); fl = V(k, 1, 1); W = lambda x: x[:, :1] * ax + x[:, 1:2] * la + x[:, 2:] * Z; S = V(*s.pivot[A['b']]) * fl; b = A['b']
        c = np.zeros(len(v)); mm = masks(v); fu = np.clip(np.broadcast_to(fur(v) if callable(fur) else fur, c.shape), 0, 1)
        zone = (2 if k < 0 else 3) if arm < 2 else 4; m = np.stack([np.broadcast_to(x, c.shape) for x in mm], -1) / .22
        s.T.add((S + W(v)) * fl, W(n) * fl, t if k > 0 else t[:, ::-1], 16 * zone, (b0 + b, b1 + b, w), ao, m, fu)
    def put(s, piece, col, bone, gloss=.3, col2=None, mix=None, k=None, ao=None):
        """Готовый кусок (шар, трубка, сетка) одного цвета из палитры; mix — где второй цвет"""
        v, n, t = piece[:3]; c = len(v); i, j = s.acc.index(col), s.acc.index(col2 or col)
        m = np.stack([np.full(c, i / 127), np.full(c, gloss), np.full(c, -1.) if mix is None else np.clip(mix(v) / .22, -1, 1), np.full(c, j / 127)], -1)
        if k == -1: v, n, t = v * V(-1, 1, 1), n * V(-1, 1, 1), t[:, ::-1]
        s.T.add(v, n, t, 7, bone if isinstance(bone, tuple) else (bone, bone, 1.), ao, m)
    def shape(s, f, lo, hi, h, col, bone, gloss=.3, col2=None, mix=None, k=None, ao=None):
        v, t = mesh(f, V(*lo), V(*hi), h); n = grad(f, v); A = shade(ao or f, v, n); s.put((v, n, t), col, bone(v) if callable(bone) else bone, gloss, col2, mix, k, A)
    def eye(s, c, r, bone, side, yaw=0, pitch=0):
        v, n, t, d = sphere(V(0, 0, 0), np.full(3, r), 40, 30); O = V(0, 0, 0); v, n = rot(v, O, (-pitch, -yaw, 0)) + V(*c), rot(n, O, (-pitch, -yaw, 0)); s.T.add(v, n, t, 3, (bone, bone, 1.), masks=np.concatenate([d, np.full((len(d), 1), side * .5)], -1))
    def brow(s, k, c, w, th, yaw=.035, bend=.034, bone=None):
        b = bone if bone is not None else s.bone('brow' + ('L' if k < 0 else 'R'), s.head, (k * c[0], c[1], c[2]), rz=('browT', -k), ty=('brow', .05)); x = np.linspace(-1, 1, 11)
        pts = np.stack([k * (c[0] + x * w), c[1] - bend * x * x, c[2] - yaw * x - .03 * x * x], -1); v, n, t = tube(pts, th * np.sqrt(np.maximum(1 - (x * .985) ** 2, .02)) + .003, 12); s.T.add(v, n, t, 4, (b, s.head, 1.)); return b
    def drops(s, pts, bone=None):
        """Капли пота и слеза (последняя)"""
        for i, (x, y, z) in enumerate(pts):
            v, n, t, d = sphere(V(0, 0, 0), V(.040, .052, .036), 14, 10); top = np.maximum(d[:, 1], 0); v[:, 0] *= 1 - .75 * top ** 1.5; v[:, 2] *= 1 - .75 * top ** 1.5; v[:, 1] += .035 * top ** 2; b = s.head if bone is None else bone
            s.T.add(v + V(x, y, z), n, t, 6, (b, b, 1.), masks=np.tile([i / 4, float(i == len(pts) - 1), 0, 0], (len(v), 1)))
    def lens(s, C, r, yaw, bone, k, bulge=.03):
        rr = np.linspace(0, r, 5); a = np.linspace(0, 2 * np.pi, 37); ya = np.radians(yaw); L = np.stack([C + np.stack([np.cos(a) * q * np.cos(ya), np.sin(a) * q, -np.cos(a) * q * np.sin(ya) + bulge * (1 - (q / r) ** 2)], -1) for q in rr]).reshape(-1, 3)
        uv = np.stack([np.stack([np.cos(a) * q, np.sin(a) * q, a * 0, a * 0 + k * .5], -1) for q in np.linspace(0, 1, 5)]).reshape(-1, 4); s.T.add(L, np.tile(V(np.sin(ya), 0, np.cos(ya)), (len(L), 1)), grid(36, 4, True), 5, (bone, bone, 1.), masks=uv)
    def ring(s, C, r, th, yaw, n=56):
        a = np.linspace(0, 2 * np.pi, n, endpoint=False); ya = np.radians(yaw); return tube(C + np.stack([np.cos(a) * r * np.cos(ya), np.sin(a) * r, -np.cos(a) * r * np.sin(ya)], -1), th, 12, True)
    def hard(s, bone, c, r, two=False):
        for k in ((1, -1) if two else (1,)): s.solid.append([bone, *[round(float(x), 4) for x in V(*c) * V(k, 1, 1)], *[round(float(x), 4) for x in r]])
    def save(s, colors, looks=None, **face):
        s.T.save(s.name + ('-s' if LOD > 1 else ''), dict(floor=-.12, bones=s.bones, parent=s.parent, pivot=s.pivot, drive=s.drive, arms=s.arms, solid=s.solid, accents=s.acc, colors=colors, looks=looks or {}, **face, **s.meta)); return s.sdf

def cyl(p, c, rx, rz, h, r=.02):
    """Стоячий эллиптический цилиндр: полуоси, полувысота, скругление"""
    q = p - V(*c); d = (np.sqrt((q[..., 0] / rx) ** 2 + (q[..., 2] / rz) ** 2) - 1) * min(rx, rz) + r; y = np.abs(q[..., 1]) - h + r
    return np.minimum(np.maximum(d, y), 0) + np.sqrt(np.maximum(d, 0) ** 2 + np.maximum(y, 0) ** 2) - r
def disc2(q, y, c, r): return 1 - np.sqrt(((q - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2)      # плоское пятно: внутри больше нуля
def seat(f, x, y, r, sink=.36):
    """Куда посадить глаз: центр шара чуть глубже поверхности f, чтобы край глаза был чистой линией"""
    a, b = 0., 1.2
    for _ in range(40): m = (a + b) / 2; a, b = (m, b) if f(V(x, y, m)[None])[0] < 0 else (a, m)
    p = V(x, y, a); return p - grad(f, p[None])[0] * r * sink
def oring(c, rx, rz, th, n=56):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); return tube(V(*c) + np.stack([np.sin(a) * rx, a * 0, np.cos(a) * rz], -1), th, 10, True)
def move(piece, c, deg): return (rot(piece[0], V(*c), deg), rot(piece[1], V(0, 0, 0), deg), *piece[2:])
def near(ds, k):
    """Две самые близкие кости и вес первой: ds — {кость: расстояния}"""
    b = np.array(list(ds)); d = np.stack([np.broadcast_to(x, np.shape(next(iter(ds.values())))) for x in ds.values()], -1); o = np.argsort(d, -1)[:, :2]; r = np.arange(len(d)); a, c = d[r, o[:, 0]], d[r, o[:, 1]]; w, u = np.exp(-a / k), np.exp(-c / k)
    return b[o[:, 0]], b[o[:, 1]], np.nan_to_num(w / (w + u), nan=1.)
def halves(v, d, far=9.): s = v[:, 0] > 0; return np.where(~s, d, far), np.where(s, d, far)
def curve(pts, n):
    """Гладкая линия через точки (Катмулл — Ром)"""
    P = np.array(pts, float); P = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); u = np.linspace(0, len(P) - 3 - 1e-6, n); i = u.astype(int); t = (u - i)[:, None]; a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3)
def chain(p, pts, rs, k=.03):
    d = cap(p, V(*pts[0]), V(*pts[1]), rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = smin(d, cap(p, V(*pts[i]), V(*pts[i + 1]), rs[i], rs[i + 1]), k)
    return d
def sheet(rows):
    """Тонкая перепонка: сетка точек (строки × столбцы), видна с двух сторон"""
    P = np.array(rows, float); a, b = P.shape[:2]; du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); n = np.cross(du, dv); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); return P.reshape(-1, 3), n.reshape(-1, 3), grid(b - 1, a - 1)

def birdfoot(s, k, x, bone, claw=None, z0=.05, spread=.105, col='foot', size=1.):
    """Лапка птицы: три пальца вперёд, с коготками или с перепонкой"""
    F = V(k, 1, 1); c = V(x, -.055, z0); tips = [(x + dx * size, z0 + dz * size) for dx, dz in ((-spread, .19), (0, .235), (spread, .19))]
    def f(p):
        q = p * F; d = cap(q, V(x, .06, z0 - .03), V(x, -.05, z0), .062, .062)
        for a, b in tips: d = smin(d, cap(q, V(x, -.062, z0), V(a, -.070, b), .056 * size, .054 * size), .05 if claw else .10)
        return smax(smin(d, cap(q, V(x, -.06, z0), V(x, -.075, z0 - .11), .05, .035), .04), -q[..., 1] - .12, .02)
    lo, hi = V(x - .30, -.16, z0 - .24), V(x + .30, .20, z0 + .36); s.shape(f, np.minimum(lo * F, hi * F), np.maximum(lo * F, hi * F), .021, col, bone, .22)
    if claw:
        for a, b in tips: s.put(sphere(V(k * a, -.078, b + .045 * size), V(.022, .024, .042), 12, 8), claw, bone, .5)
def feathers(L1, L2, tips, w=.115, th=.052, back=()):
    """Крыло: плоская лапа, от которой веером идут перья. tips — (s, l, конец s, конец l, толщина)"""
    def f(p):
        q = p * V(1, 1, 1.); d = ell(q, V(L1 * .55, -.01, 0), V(L1 * .85, w * 1.25, th * 1.7)); d = smin(d, ell(q, V(L1 + L2 * .45, -.01, 0), V(L2 * .95, w * 1.1, th * 1.35)), .08)
        for i, (a, b, c, e, r) in enumerate(tips):
            A, B = V(a, b, 0), V(c, e, .012); ab = B - A; t = np.clip(((q - A) * ab).sum(-1) / (ab @ ab), 0, 1); g = q - A - t[..., None] * ab; R = r * np.maximum(1 - np.maximum((t - .45) / .57, 0) ** 2.2, .12) * np.minimum(1, .75 + t); g = g * V(1, 1, r / (th * .62)); d = smin(d, (np.sqrt((g * g).sum(-1)) - R) * .55, .016)
        return d
    return f
