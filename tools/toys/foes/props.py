# Вещи и узоры, которые нужны нескольким соперникам: короны, мантии, звёзды, усы, пятна и полосы на шерсти
from foes.beast import *

no = lambda v: (-.3,) * 4
def ab(v): return np.abs(v[:, 0]), v[:, 1], v[:, 2]
def bell(v, w=.33, h=.40, y=.52): return np.where(v[:, 2] < .02, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, y), (w, h)) * .30)
def earplate(s, f, lo, hi, col='ear'):
    for k in (-1, 1): F = V(k, 1, 1); a, b = V(*lo) * F, V(*hi) * F; s.shape(lambda p: f(p * F), np.minimum(a, b), np.maximum(a, b), .018, col, s.head, .05)
def frame(n):
    m = flat(V(*n)); u = flat(np.cross(V(0, 1, 0), m)); return u, np.cross(m, u), m

# --- узоры: больше нуля — внутри пятна
def dots(q, y, P): return np.max([r - np.sqrt((q - a) ** 2 + (y - b) ** 2) for a, b, r in P], 0) * 2.
def strokes(q, y, L):
    """Мазки (x0, y0, x1, y1, толщина): к концу сходят на нет"""
    o = []
    for x0, y0, x1, y1, w in L:
        dx, dy = x1 - x0, y1 - y0; t = np.clip(((q - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); o.append(w * (1 - .75 * t) - np.sqrt((q - x0 - t * dx) ** 2 + (y - y0 - t * dy) ** 2))
    return np.max(o, 0) * 2.
def spread(N, C, R, seed=1, ok=None):
    """Точки ровной россыпью по эллипсоиду; ok — где им можно быть"""
    i = np.arange(N) + .5; y = 1 - 2 * i / N; a = np.pi * (1 + 5 ** .5) * i; r = np.sqrt(1 - y * y); P = V(*C) + np.stack([r * np.cos(a), y, r * np.sin(a)], -1) * V(*R) + np.random.default_rng(seed).normal(0, .012, (N, 3)); return P if ok is None else P[ok(P)]
def rosettes(v, P, r, w, seed=1, solid=.35):
    """Леопардовые розетки: разорванные кольца, часть — сплошные пятна"""
    g = np.random.default_rng(seed); o = np.full(len(v), -1.)
    for c in P:
        q = v - c; d = np.sqrt((q * q).sum(1)); k = r * g.uniform(.75, 1.2)
        if g.random() < solid: o = np.maximum(o, k * .62 - d); continue
        a = np.arctan2(q[:, 1], q[:, 0] + q[:, 2]); o = np.maximum(o, np.minimum(w - np.abs(d - k), .012 + .9 * w * np.sin(a * 3 + g.uniform(0, 6)) + w * .55))
    return o * 2.

# --- вещи
def star(s, c, r, n, col, bone, th=.22, gloss=.6, k=5, inner=.46):
    c = V(*c); M = np.stack(frame(n), 1); g = np.pi / k; A, B = V(r, 0), V(r * inner * np.cos(g), r * inner * np.sin(g)); e = flat(V(B[1] - A[1], A[0] - B[0]))
    def f(p): q = (p - c) @ M; h = np.sqrt(q[..., 0] ** 2 + q[..., 1] ** 2); a = np.abs((np.arctan2(q[..., 0], q[..., 1]) + g) % (2 * g) - g); return smax((h * np.cos(a) - A[0]) * e[0] + h * np.sin(a) * e[1], np.abs(q[..., 2]) - r * th * (1.15 - .75 * h / r), r * .08)
    s.shape(f, c - r * 1.15, c + r * 1.15, max(r * .10, .007), col, bone, gloss)
def gem(s, c, r, n, col, bone, gloss=1.): u, w, m = frame(n); v, nn, t, d = sphere(V(0, 0, 0), np.full(3, r), 16, 12); L = np.stack([u, w * 1.15, m * .6]); s.put((v @ L + V(*c), flat_rows(nn @ np.stack([u, w / 1.15, m / .6])), t), col, bone, gloss)
def flat_rows(n): return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
def crown(s, c, r, h, tilt=(0, 0, 0), col='gold', gems=('ruby',), n=5, flare=.20, deep=.92, low=.42, ball=.034, bone=None, gloss=.75):
    """Корона: c — середина нижнего края, r — радиус, h — высота зубцов"""
    b = s.head if bone is None else bone; c = V(*c); R = lambda y: r * (1 + flare * y / h); back = lambda p: rot(p + 0., V(0, 0, 0), tilt)
    def f(p):
        q = back(p - c); x, y, z = q[..., 0], q[..., 1], q[..., 2] / deep; k = (np.arctan2(x, z) * n / (2 * np.pi)) % 1; top = h * (low + (1 - low) * (np.abs(k - .5) * 2) ** 1.25)
        return smax(smax(np.abs(np.sqrt(x * x + z * z) - R(y)) - .021, (y - top) * .75, .015), -y, .015)
    e = r * (1 + flare) + .08; s.shape(f, c - V(e, .10 + abs(tilt[0]) * .006 + abs(tilt[2]) * .006, e), c + V(e, h * 1.15 + .08, e), .0165, col, b, gloss)
    fwd = lambda v: rot(V(*v)[None], V(0, 0, 0), [-tilt[0], 0, 0])[0] if not (tilt[1] or tilt[2]) else np.linalg.lstsq(np.stack([back(x[None])[0] for x in np.eye(3)], 1), V(*v), rcond=None)[0]
    a = np.linspace(0, 2 * np.pi, 48, endpoint=False); s.put(tube(np.stack([c + fwd((np.sin(t) * r, .012, np.cos(t) * r * deep)) for t in a]), .029, 10, True), col, b, gloss)
    for i in range(n):
        t = 2 * np.pi * i / n; d = V(np.sin(t), 0, np.cos(t) * deep); p = c + fwd(d * R(h) + V(0, h * 1.02, 0)); s.put(sphere(p, np.full(3, ball), 14, 10), col, b, gloss)
        if np.cos(t) > -.2 and gems: gem(s, c + fwd(d * (R(h * .26) + .022) + V(0, h * .27, 0)), .040 if i == 0 else .028, fwd(d), gems[i % len(gems)], b)
def icecrown(s, c, r, h, tilt=0., cols=('ice', 'ice2'), bone=None):
    """Ледяная корона: гранёные сосульки веером"""
    b = s.head if bone is None else bone; c = V(*c)
    for i, (a, l, w) in enumerate(((0, 1.25, .105), (-34, 1., .088), (34, 1., .088), (-68, .78, .075), (68, .78, .075), (-104, .6, .062), (104, .6, .062))):
        t = np.radians(a); p = c + V(np.sin(t) * r, 0, np.cos(t) * r * .92); d = flat(V(np.sin(t) * .30, 1, np.cos(t) * .18 + tilt)); crystal(s, p - d * .05, d, l * h, w, cols[i % 2], b)
    a = np.linspace(0, 2 * np.pi, 40, endpoint=False); s.put(tube(np.stack([c + V(np.sin(t) * r, .0, np.cos(t) * r * .92) for t in a]), .034, 10, True), cols[1], b, .9)
def crystal(s, p, d, l, w, col, bone, n=6, gloss=1., shoulder=.68):
    """Гранёный кристалл: плоские грани, у каждой своя нормаль"""
    d = flat(V(*d)); u = flat(np.cross(d, V(.3, .2, 1))); q = np.cross(d, u); p = V(*p); a = np.arange(n + 1) * 2 * np.pi / n; ring = lambda k, r: p + d * l * k + (np.cos(a)[:, None] * u + np.sin(a)[:, None] * q) * r; A, B, T = ring(0, w * .72), ring(shoulder, w), p + d * l
    v, nn, t = [], [], []
    for i in range(n):
        for F in ((A[i], A[i + 1], B[i + 1]), (A[i], B[i + 1], B[i]), (B[i], B[i + 1], T)):
            m = np.cross(F[1] - F[0], F[2] - F[0]); m = m / max(np.linalg.norm(m), 1e-9); k = 1 if m @ (sum(F) / 3 - p - d * l * .5) > 0 else -1; j = len(v); v += list(F); nn += [m * k] * 3; t.append((j, j + 1, j + 2) if k > 0 else (j, j + 2, j + 1))
    s.put((np.array(v), np.array(nn), np.array(t)), col, bone, gloss)
def whiskers(s, x, y, col='whisk', l=.34, n=3, r=.0075):
    for k in (-1, 1):
        for i in range(n): b = s.on(x, y - i * .035); e = b + V(l * (1 - .06 * i), .05 - i * .055, -.10); m = (b + e) / 2 + V(0, .03, .03); F = V(k, 1, 1); s.put(tube(curve([b * F, m * F, e * F], 9), np.linspace(r, r * .35, 9), 6), col, s.head, .1)
def lashes(s, r, col=None, a=(24, 42, 60), l=.075):
    for k in (-1, 1):
        E = s.E * V(k, 1, 1)
        for i in a: t = np.radians(i); o = E + V(k * np.cos(t) * r * .86, np.sin(t) * r * .86, r * .52); s.T.add(*tube([o, o + V(k * np.cos(t) * l * .55, np.sin(t) * l * .5 + .012, .020), o + V(k * np.cos(t) * l, np.sin(t) * l * .9 + .036, .018)], [.012, .009, .002], 7), 4, (s.head, s.head, 1.))
def fangs(s, x, y, l=.075, col='tooth', down=True, w=.026, z0=.0):
    for k in (-1, 1): z = s.on(x, y)[2] + z0; e = -1 if down else 1; s.put(tube([(k * x, y - e * .02, z - .03), (k * x, y + e * l * .4, z + .012), (k * x * .97, y + e * l, z + .006)], [w, w * .82, w * .1], 10), col, s.head, .7)
def cape(s, col, bone=None, gap=.03, w=1., top=1.08, gloss=-.12, open_=.50, lining=None, low=.02):
    """Плащ: ткань на плечах, спереди разошлась"""
    def f(p):
        y = p[..., 1]; g = .02 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 13) * step(.95, .5, y); W = (np.interp(y, [.0, .30, .62, .86, 1.0, 1.10], [.86, .800, .700, .590, .430, .330]) + g) * w; D = np.interp(y, [.0, .5, .86, 1.10], [.62, .54, .44, .33]) * (.4 + .6 * w); d = np.abs((np.sqrt((p[..., 0] / W) ** 2 + (p[..., 2] / D) ** 2) - 1) * np.minimum(W, D)) - .024
        return smax(smax(d, np.where(p[..., 2] > 0, gap + open_ * np.maximum(.98 - y, 0) ** .8 - np.abs(p[..., 0]), -.5), .03), y - top, .03)
    s.shape(f, (-.92 * w, low, -.72 * w), (.92 * w, top + .06, .68 * w), .021, col, s.chest if bone is None else bone, gloss)
def ermine(s, y=.93, rx=.47, rz=.43, r=.135, spots=True, clasp='gold', gemcol=None, seed=3):
    """Горностаевый воротник: белый мех с чёрными хвостиками; белый — цвет belly, хвостики — dark"""
    drape = lambda p: .10 * step(.15, .5, p[..., 2]) - .05 * np.abs(p[..., 0]); f = lambda p: np.sqrt(((np.sqrt((p[..., 0] / rx) ** 2 + (p[..., 2] / rz) ** 2) - 1) * min(rx, rz)) ** 2 + ((p[..., 1] - y + drape(p)) * .82) ** 2) - r - .018 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 9)
    P = [V(np.sin(a) * (rx + r * .95 * np.cos(b)), y + r * 1.15 * np.sin(b) - (.10 if np.cos(a) > .4 else .03), np.cos(a) * (rz + r * .95 * np.cos(b))) for i, a in enumerate(np.linspace(-2.2, 2.2, 13)) for b in ((-.35 if i % 2 else .55),)]
    dk = lambda v: np.max([.030 - np.sqrt((((v - c) * V(1, .62, 1)) ** 2).sum(1)) for c in P], 0) * 14 if spots else np.full(len(v), -.3)
    s.skin(f, (-rx - r - .08, y - r - .22, -rz - r - .08), (rx + r + .08, y + r + .12, rz + r + .08), .022, s.chest, lambda v: (dk(v), np.where(dk(v) > 0, -.3, .3), -.3, -.3), .75, 0)
    if clasp: c = V(0, y - .13, rz + r + .03); gem(s, c, .070, (0, .1, 1), clasp, s.chest, .9); gem(s, c + V(0, .005, .034), .036, (0, .1, 1), gemcol or clasp, s.chest)
def feather(s, c, d, up, l, w, col, bone, tip=None, bend=.25):
    c, d, up = V(*c), flat(V(*d)), flat(V(*up)); s.put(leaf(c, d, up, l, w, bend, 13), col, bone, .15, tip or col, lambda v: ((v - c) @ d - l * .72) * 2.); s.put(tube([c, c + d * l * .5 + up * bend * l * .5 * .5 * 1.05, c + d * l * .92 + up * bend * l * .16], [.012, .009, .004], 6), col, bone, .1)
def nemes(s):
    """Немес: полосатый платок с крыльями по бокам и двумя концами на груди, змейка на лбу, ожерелье"""
    def f(p):
        q = mirror(p); y = p[..., 1]; dome = ell(p, V(0, 1.44, -.10), V(.625, .530, .520)); wing = ell(q, V(.500, 1.22, -.10), V(.285, .470, .260)); d = smin(dome, wing, .10); lap = np.maximum(chain(q, [V(.545, 1.10, .10), V(.430, .84, .34), V(.360, .50, .420)], [.135, .125, .120], .05), np.abs(p[..., 2] - np.interp(y, [.45, .85, 1.15], [.44, .33, .08])) - .055)
        face = ell(p, V(0, 1.27, .42), V(.505, .400, .62)); return smin(smax(d, -face, .04), lap, .05)
    st = lambda v: np.where(v[:, 1] > 1.52, np.sin(np.arctan2(v[:, 0], v[:, 1] - 1.05) * 27), np.sin(v[:, 1] * 52 + np.abs(v[:, 0]) * 8)) * .2
    s.shape(f, (-.86, .36, -.68), (.86, 2.04, .60), .0225, 'gold', s.head, .25, 'blue', st)
    a = np.linspace(-1.28, 1.28, 30); s.put(tube(np.stack([np.sin(a) * .560, 1.635 + .025 * np.cos(a), np.cos(a) * .500 - .06], -1), .040, 12), 'gold', s.head, .8)
    s.put(tube(curve([(0, 1.62, .46), (0, 1.74, .50), (0, 1.84, .47), (0, 1.90, .52), (0, 1.885, .585)], 16), np.array([.034] * 10 + [.05, .056, .05, .042, .034, .02]), 12), 'gold', s.head, .8); gem(s, (0, 1.80, .510), .040, (0, 0, 1), 'turq', s.head)
    for k in (-1, 1): gem(s, (k * .022, 1.905, .575), .012, (k * .4, .3, 1), 'ruby', s.head)
    for i, (y, r, c) in enumerate(((.955, .395, 'gold'), (.895, .435, 'turq'), (.835, .470, 'gold'), (.775, .498, 'blue'), (.715, .520, 'gold'))): s.put(oring((0, y, .015), r, r * .90, .040), c, s.chest, .6)
def beak(s, P, R, col, tip=None, k0=.6, sx=.9, gloss=.5, bone=None, low=None):
    """Клюв: P — середины от головы к кончику, R — толщина; low — (y, z, полуоси) нижней половины"""
    b = s.head if bone is None else bone; P = [V(*x) for x in P]; f = lambda p: chain(p * V(sx, 1, 1), P, R, .04); L = np.array(P); Q = curve(P, 24); lo, hi = L.min(0) - max(R) * 1.25, L.max(0) + max(R) * 1.25
    s.shape(f, lo, hi, .015, col, b, gloss, tip or col, lambda v: (np.sqrt(((v[:, None] - Q[None]) ** 2).sum(-1)).argmin(1) / 23 - k0) * 1.2)
    if low: y, z, r = low; s.shape(lambda p: smax(ell(p, V(0, y, z), V(*r)), p[..., 1] - y - r[1] * .4, .012), (-r[0] - .04, y - r[1] - .04, z - r[2] - .04), (r[0] + .04, y + r[1] + .04, z + r[2] + .04), .014, col, b, gloss)
def featherwing(s, sh, col, tips, layers=3, l=.92, a0=18, a1=128, w=.105, n=9, z=-.22, bone=None, curl=.30):
    """Крыло из перьев веером: sh — плечо, углы от вертикали наружу; слой за слоем короче и светлее"""
    b = s.chest if bone is None else bone
    for k in (-1, 1):
        for j in range(layers):
            for i, a in enumerate(np.linspace(a0, a1, n - j)): t = np.radians(a); q = l * (1 - .31 * j) * (1 - curl * abs(i / (n - j - 1) - .25)); s.put(leaf(V(k * sh[0], sh[1], z + j * .15 - i * .017), (k * np.sin(t), np.cos(t), -.05), (0, 0, 1), q, w * (1 - .08 * j), .02, 13, 1.9), col[j % len(col)], b, .12, tips[j % len(tips)], lambda v, q=q: (np.sqrt(((v - V(k * sh[0], sh[1], z)) ** 2).sum(1)) - q * .80) * 1.5)
def webwing(s, col, bonecol, F=None, z=-.34, sag=.16, mix=None, col2=None, r=.036, bone=None, W0=(.36, .80), EL=(.80, 1.42), tips=((1.36, 1.52), (1.42, 1.08), (1.20, .70), (.82, .44))):
    """Перепончатое крыло: плечо, сгиб и пальцы веером"""
    b = s.chest if bone is None else bone
    for k in (-1, 1):
        P = lambda q, d=0.: V(k * q[0], q[1], z - .10 * max(q[0] - .5, 0) + d); E = P(EL); T = [P(q) for q in tips] + [P((W0[0] - .02, W0[1] - .42))]; s.put(tube(curve([P(W0), (P(W0) + E) / 2 + V(k * .05, .03, 0), E], 12), np.linspace(r * 1.5, r * 1.25, 12), 10), bonecol, b, .3)
        for t in T[:-1]: s.put(tube(curve([E, (E + t) / 2 + V(k * .02, .05, .01), t], 12), np.linspace(r * 1.1, r * .30, 12), 9), bonecol, b, .3)
        A = [P(W0)] and T; root = E
        for i in range(len(T) - 1):
            rows = []
            for u in np.linspace(0, 1, 10):
                e = T[i] * (1 - u) + T[i + 1] * u; e = e + (root - e) * sag * np.sin(np.pi * u); st = root * 1. if i < len(T) - 2 else root * (1 - u) + P(W0) * u; rows.append([st + (e - st) * q + V(0, .05 * np.sin(np.pi * q) * (1 - u if i == 0 else 1) * (1 if i < len(T) - 2 else 1 - u), 0) * (1 - abs(2 * u - 1)) for q in np.linspace(.02, 1, 12)])
            s.put(sheet(rows if k < 0 else rows[::-1]), col[i % len(col)], b, .12, col2 or col[i % len(col)], mix)
        s.put(sphere(E, np.full(3, r * 1.6), 14, 10), bonecol, b, .3)
def teeth(s, y, xs, l=.055, w=.022, col='tooth', down=True, dz=.004):
    e = -1 if down else 1
    for x in xs:
        for k in ((-1, 1) if x else (1,)): z = s.on(x, y)[2] + dz; s.put(tube([(k * x, y - e * .012, z - .014), (k * x, y + e * l * .45, z + .008), (k * x, y + e * l, z + .002)], [w, w * .75, w * .08], 9), col, s.head, .7)
def spines(s, P, l, w, col, bone, n=9, tip=None, d=(0, 1, -.3), gloss=.25, taper=.35):
    """Гребень: зубцы вдоль линии P"""
    Q = curve(P, n); D = flat(V(*d))
    for i, q in enumerate(Q): g = 1 - taper * abs(2 * i / max(n - 1, 1) - .8); s.put(tube([q - D * .03, q + D * l * g * .5, q + D * l * g + V(0, 0, -.03)], [w * g, w * g * .62, w * .06], 9), col, bone, gloss, tip or col, lambda v, q=q, g=g: ((v - q) @ D - l * g * .55) * 1.5)
def tricorn(s, k0=1., c0=(0, 1.66, 0)):
    """Пиратская треуголка с черепом: k0 — размер, c0 — где стоит край"""
    O = V(0, 1.66, 0); I = lambda p: (p - V(*c0)) / k0 + O; W = lambda p: (np.asarray(p, float) - O) * k0 + V(*c0)
    # Треуголка: тулья и поднятые поля
    top = lambda x: 1.745 + .335 * np.exp(-(x / .30) ** 2) + .115 * step(.36, .74, np.abs(x)); bot = lambda x: 1.655 + .10 * (np.abs(x) / .7) ** 2; zz = lambda x: .455 - .62 * x * x
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; lean = (y - 1.66) * .22; fl = smax(smax(np.abs(z - zz(x) - lean) * .80 - .030, (y - top(x)) * .7, .03), smax((bot(x) - y) * .9, np.abs(x) - .78, .03), .03); bk = smax(np.abs(z + .40 - .45 * x * x + lean) * .8 - .030, smax((y - 1.93) * .8, smax((bot(x) - y) * .9, np.abs(x) - .70, .03), .03), .03)
        dome = smax(ell(p, V(0, 1.70, .0), V(.450, .300, .400)), 1.655 - y, .03); fl2 = smax(np.abs(y - bot(x) - .02) - .030, (np.sqrt((x / .78) ** 2 + (z / .50) ** 2) - 1) * .5, .03); return smin(smin(smin(dome, fl2, .05), fl, .04), bk, .04)
    s.shape(lambda p: f(I(p)) * k0, W((-.88, 1.58, -.62)), W((.88, 2.18, .68)), .021 * k0, 'hat', s.head, .06)
    x = np.linspace(-.76, .76, 44); s.put(tube(W(np.stack([x, top(x), zz(x) + (top(x) - 1.66) * .22 + .004], -1)), .024 * k0, 10), 'gold', s.head, .8)
    c = V(0, 1.850, .520); s.shape(lambda p: (lambda q: smin(ell(q, c, V(.082, .076, .050)), ell(q, c + V(0, -.072, .004), V(.050, .038, .040)), .02) * k0)(I(p)), W(c - .13), W(c + .13), .009 * k0, 'cream', s.head, .2)
    for k in (-1, 1): gem(s, W(c + V(k * .032, -.004, .046)), .021 * k0, (k * .2, 0, 1), 'ink', s.head, .1); s.put(tube([W(c + V(-k * .13, -.125, .0)), W(c + V(k * .13, -.045, .006))], [.017 * k0] * 2, 8), 'cream', s.head, .2)
