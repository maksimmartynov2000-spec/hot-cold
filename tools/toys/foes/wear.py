# Гардероб соперников: шляпы, очки, шарфы, вещи в лапах. Каждая функция возвращает «надеть»: g(s) — на модель из zoo.py.
# Шляпа сама находит место: s.SK — череп (центр, полуоси), hat() ставит край радиуса r туда, где череп как раз такой ширины.
# Вещь в лапе: k = -1 — левая на картинке, 1 — правая; поза — «L:grip» или «R:grip», двумя лапами — «two»
from foes.zoo import *
from foes.folk import wool

def perch(s, r, sink=.02): C, R = s.SK; return V(C[0], C[1] + R[1] * np.sqrt(max(1 - (r / R[0]) ** 2, 0)) - sink, C[2])
def rev(q, P, th, deep=.92):
    """Тело вращения по ломаной (r, y)"""
    r = np.sqrt(q[..., 0] ** 2 + (q[..., 2] / deep) ** 2); y = q[..., 1]; d = np.full(r.shape, 9.)
    for (a, b), (c, e) in zip(P, P[1:]): x, w = c - a, e - b; t = np.clip(((r - a) * x + (y - b) * w) / max(x * x + w * w, 1e-9), 0, 1); d = smin(d, np.hypot(r - a - t * x, y - b - t * w), .02)
    return d - th
def turned(s, f, c, tilt, r, y0, y1, col, h=.019, gloss=.08, col2=None, mix=None, bone=None):
    """Форма f в своих осях: наклон и место; mix — второй цвет, тоже в своих осях"""
    c = V(*c); e = max(r, abs(y0), abs(y1)) * 1.0; a = np.abs(np.sin(np.radians(V(*tilt)))).max(); lo, hi = V(-r - a * e * .6, y0 - a * r * 1.1, -r - a * e * .6) - .05, V(r + a * e * .6, y1 + a * r * 1.1, r + a * e * .6) + .05
    s.shape(lambda p: f(rot(p, c, tilt) - c), c + lo, c + hi, h, col, s.head if bone is None else bone, gloss, col2, (lambda v: mix(rot(v, c, tilt) - c)) if mix else None)
def hat(P, col, r, band=None, bcol=None, tilt=(-6, 0, -7), th=.024, sink=.03, deep=.92, gloss=.06, k=1., c=None, h=.019, mix=None, warp=None):
    """Шляпа вращения: P — профиль от макушки к краю, r — радиус тульи у края; band — (y0, y1) лента"""
    def g(s):
        q0 = perch(s, r * k, sink) if c is None else V(*c); Q = [(a * k, b * k) for a, b in P]; w = warp or (lambda q: q); m = mix or ((lambda q: np.minimum(q[:, 1] / k - band[0], band[1] - q[:, 1] / k) * 1.6 - np.where(np.hypot(q[:, 0], q[:, 2]) > (r + .07) * k, .3, 0)) if band else None)
        turned(s, lambda q: rev(w(q), Q, th, deep), q0, tilt, max(a for a, _ in Q) + .06, min(b for _, b in Q), max(b for _, b in Q) + .03, col, h, gloss, bcol, m)
    return g
def straw(col='#f0c45a', band='#d8402a', k=1., w=.70, **o): return hat([(0, .25), (.20, .235), (.300, .12), (.325, .0), (w * .8, -.035), (w, -.07)], col, .325, (.01, .09), band, k=k, gloss=-.25, **o)
def safari(col='#d9bd84', band='#8a5a2c', k=1., **o): return hat([(0, .27), (.17, .25), (.300, .13), (.340, .0), (.50, -.06), (.60, -.13)], col, .340, (.01, .08), band, k=k, gloss=.04, **o)
def wizard(col='#4a3fb0', band='#f5b92e', stars='#ffe27a', k=1., bend=.34, brim=.60, **o):
    w = lambda q: np.stack([q[..., 0] - bend * k * np.maximum(q[..., 1] / k - .30, 0) ** 1.5, q[..., 1], q[..., 2]], -1); P = [(.0, .80), (.02, .78), (.10, .50), (.22, .22), (.330, .0), (brim, -.05)]; g0 = np.random.default_rng(4); A = [(a, y) for a, y in zip(np.linspace(-1.2, 1.3, 7), (.14, .34, .20, .46, .16, .36, .22))]
    def mix(q): y = q[:, 1] / k; t = np.arctan2(q[:, 0] - bend * k * np.maximum(y - .30, 0) ** 1.5, q[:, 2]); r = np.interp(y, [0, .22, .5, .8], [.33, .22, .10, .01]); return np.max([.034 - np.hypot((t - a) * r, y - b) for a, b in A], 0) * 3
    a, b = hat(P, col, .330, None, stars, mix=mix, k=k, warp=w, tilt=o.pop('tilt', (-8, 0, -6)), **o), None
    def g(s):
        a(s)
        if band: c = perch(s, .330 * k, .03); T = np.linspace(0, 2 * np.pi, 48, endpoint=False); s.put(tube(rot(c + np.stack([np.sin(T) * .335 * k, T * 0 + .045 * k, np.cos(T) * .310 * k], -1), c, (8, 0, 6)), .034 * k, 10, True), band, s.head, .5)
    return g
def cap_(top='#f7f8fc', band='#28407c', peak='#1c1a1e', badge='#f5b92e', k=1., tilt=(-9, 0, -4), high=.0):
    """Фуражка: капитан, почтальон, полицейский, машинист"""
    def g(s):
        q0 = perch(s, .30 * k, .03); f = lambda q: smin(smax(ell(q, V(0, .165 + high, -.03), V(.425, .135, .400)), .075 - q[..., 1], .03), cyl(q, (0, .055, 0), .305, .285, .075, .02), .03)
        turned(s, lambda q: f(q / k) * k, q0, tilt, .46 * k, -.03 * k, (.30 + high) * k, top, .018, .12, band, lambda q: (.105 - q[:, 1] / k) * 1.6)
        turned(s, lambda q: smax(np.abs(ell(q / k, V(0, .01, .29), V(.270, .070, .220))) - .013, .235 - q[..., 2] / k, .012) * k, q0, tilt, .54 * k, -.09 * k, .10 * k, peak, .014, .85)
        if badge: star(s, rot((q0 + V(0, .115, .335) * k)[None], q0, [-a for a in tilt])[0], .070 * k, (0, .1, 1), badge, s.head, .24, .9)
    return g
def beanie(col='#d8263a', rim=None, pom=None, stripe=None, y=.42, deep=True, k=1.):
    """Вязаная шапка по форме головы; y — доля высоты черепа, где отворот"""
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * y; w = np.sqrt(1 - y * y); kn = lambda p: .010 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 34)
        s.shape(lambda p: smax(ell(p, C, R * V(1, 1.06, 1) + .035) - kn(p) * .5, Y - p[..., 1], .02), C - R - .12, C + R * V(1, 1.06, 1) + .12, .019, col, s.head, -.2, stripe or col, (lambda v: np.sin(v[:, 1] * 38) * .2) if stripe else None)
        s.shape(lambda p: np.sqrt(((np.sqrt((p[..., 0] / (R[0] * w + .030)) ** 2 + ((p[..., 2] - C[2]) / (R[2] * w + .030)) ** 2) - 1) * (R[2] * w)) ** 2 + ((p[..., 1] - Y - .02) * .62) ** 2) - .052 - kn(p), V(-R[0] - .16, Y - .13, C[2] - R[2] - .16), V(R[0] + .16, Y + .17, C[2] + R[2] + .16), .018, rim or col, s.head, -.2)
        if pom: c = V(0, C[1] + R[1] * 1.06 + .115, C[2]); s.skin(lambda p: ell(p, c, V(.120, .115, .120)), c - .2, c + .2, .02, s.head, lambda v: (-.3, .3, -.3, -.3), 1., 0) if pom == 'fur' else s.put(sphere(c, V(.120, .115, .120), 20, 14), pom, s.head, -.3)
    return g
def nightcap(col='#4a6fd8', col2='#ffffff', pom='#ffffff', side=1, rim='#ffffff', k=1.):
    def g(s):
        C, R = s.SK; u = V(0, C[1] - 1.40, C[2]); P = curve([u + V(*q) * V(side, 1, 1) for q in ((0, 1.62, .0), (.03, 1.86, -.02), (.18, 2.05, .0), (.42, 2.05, .06), (.60, 1.86, .12), (.66, 1.64, .16))], 16); L = np.interp(np.linspace(0, 1, 16), [0, .3, .6, 1], [R[0] * .82, .30, .17, .05]); f = lambda p: smax(chain(p, P, L, .05), u[1] + 1.60 - p[..., 1] - .6 * step(.36, .5, p[..., 0] * side), .03); lo, hi = span(f)
        s.shape(f, lo, hi, .021, col, s.head, -.15, col2, lambda v: np.sin(np.sqrt(((v[:, None] - P[None]) ** 2).sum(-1)).argmin(1) * 1.25) * .2); w = np.sqrt(1 - .42 ** 2)
        s.shape(lambda p: np.sqrt(((np.sqrt((p[..., 0] / (R[0] * w)) ** 2 + ((p[..., 2] - C[2]) / (R[2] * w)) ** 2) - 1) * R[2] * w) ** 2 + (p[..., 1] - u[1] - 1.60) ** 2) - .062, V(-R[0] - .12, u[1] + 1.46, C[2] - R[2] - .12), V(R[0] + .12, u[1] + 1.74, C[2] + R[2] + .12), .02, rim, s.head, -.25); s.put(sphere(P[-1] - V(0, .05, 0), np.full(3, .105), 18, 14), pom, s.head, -.3)
    return g
def turban(col='#e8792a', col2='#ffd23a', jewel='#1fae62', plume='#b04fd8', k=1.):
    def g(s):
        C, R = s.SK; c = V(0, C[1] + R[1] * .84, C[2]); s.shape(lambda p: ell(p, c + V(0, .09, 0), V(.42, .24, .39)) - .026 * np.sin((p[..., 1] - np.abs(p[..., 0]) * .55) * 34), c - V(.56, .24, .52), c + V(.56, .42, .52), .02, col, s.head, -.05, col2, lambda v: np.sin((v[:, 1] - np.abs(v[:, 0]) * .55) * 34) * .2 + .02)
        z = c + V(0, .07, .405); gem(s, z, .085, (0, .1, 1), 'gold', s.head, .9); gem(s, z + V(0, 0, .04), .055, (0, .1, 1), jewel, s.head)
        if plume: [s.put(leaf(z + V(0, .06, -.04), (x, 1, -.12), (0, .1, 1), l, .085, .15, 11, 1.3), plume, s.head, .1) for x, l in ((-.22, .34), (.22, .34), (0, .42))]
    return g
def dome_(s, col, grow, y0, cut=None, h=.019, gloss=.2, col2=None, mix=None, th=.022, sq=(1, 1, 1)):
    """Скорлупа по черепу: шлемы, косынки. cut — что вырезать"""
    C, R = s.SK; A = R * V(*sq) + grow; s.shape(lambda p: smax(smax(np.abs(ell(p, C, A)) - th, y0 - p[..., 1], .02), -cut(p), .025) if cut else smax(np.abs(ell(p, C, A)) - th, y0 - p[..., 1], .02), C - A - .06, C + A + .06, h, col, s.head, gloss, col2, mix)
def lenses(s, y, r, frame_, glass, x=None, dz=.05, gloss=1.):
    """Две линзы на лбу: лётчики, лыжники"""
    C, R = s.SK; x = x or r * 1.18
    for k in (-1, 1):
        f = lambda p: ell(p, C, R + .03); q = seat(f, x, y, 1e-3) * V(k, 1, 1) + V(0, 0, dz * .5); n = flat(((q - C) / R ** 2) * V(1, .8, 1)); u, w, m = frame(n); a = np.linspace(0, 2 * np.pi, 36, endpoint=False); s.put(tube(q + (np.sin(a)[:, None] * u + np.cos(a)[:, None] * w) * r, r * .20, 10, True), frame_, s.head, .8); gem(s, q, r, n, glass, s.head, gloss)
def aviator(col='#7a4a28', trim='#f0dcb4', glass='#7fd0f0', flaps=True):
    def g(s):
        C, R = s.SK; cut = lambda p: smin(ell(p, V(0, C[1] - R[1] * .55, C[2] + R[2] * 1.05), V(R[0] * .84, R[1] * 1.02, R[2] * 1.0)), 9 + 0 * p[..., 0], .01); dome_(s, col, .034, C[1] - R[1] * (.42 if flaps else -.2), cut, gloss=.12)
        a = np.linspace(-1.25, 1.25, 40); q = [seat(lambda p: ell(p, C, R + .03), np.sin(t) * R[0] * .86, C[1] + R[1] * (.36 + .10 * np.cos(t)), 1e-3) for t in a]; s.put(tube(np.array(q), .036, 9), trim, s.head, -.3); lenses(s, C[1] + R[1] * .64, .135, 'steel', glass)
    return g
def goggles(strap='#d8263a', frame_='#ffffff', glass='#ff9a2a', y=.60):
    """Лыжная маска на лбу: одно широкое стекло"""
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * y; b = lambda p: np.abs(ell(p, C, R + .075)); f = lambda p, k: smax(b(p) - .05, (np.sqrt((np.abs(p[..., 0]) / (.36 * k)) ** 4 + ((p[..., 1] - Y) / (.150 * k)) ** 4 + 1e-9) ** .5 - 1) * .13, .03) + (p[..., 2] < C[2]) * .3; lo, hi = V(-.46, Y - .24, C[2] + .02), V(.46, Y + .24, C[2] + R[2] + .20)
        s.shape(lambda p: f(p, 1.), lo, hi, .017, frame_, s.head, .4); s.shape(lambda p: f(p - V(0, 0, .018), .84), lo, hi, .016, glass, s.head, 1.); w = np.sqrt(1 - y * y); a = np.linspace(0, 2 * np.pi, 60, endpoint=False); s.shape(lambda p: np.sqrt(((np.sqrt((p[..., 0] / (R[0] * w + .02)) ** 2 + ((p[..., 2] - C[2]) / (R[2] * w + .02)) ** 2) - 1) * R[2] * w) ** 2 + ((p[..., 1] - Y) * .42) ** 2) - .028, V(-R[0] - .06, Y - .1, C[2] - R[2] - .06), V(R[0] + .06, Y + .1, C[2] + R[2] + .06), .019, strap, s.head, -.1)
    return g
def miner(col='#8a7a72', lamp='#fff0a8', rim=None):
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * .44; dome_(s, col, .04, Y, gloss=.6); w = np.sqrt(1 - .44 ** 2); s.put(oring((0, Y, C[2]), R[0] * w + .07, R[2] * w + .07, .036), rim or col, s.head, .6); q = V(0, C[1] + R[1] * .80, C[2] + R[2] * .70); s.shape(lambda p: cyl(rot(p, q, (60, 0, 0)), q, .115, .115, .075, .03), q - .2, q + .2, .015, 'steel', s.head, .8); gem(s, q + V(0, .040, .080), .100, (0, .30, 1), lamp, s.head)
    return g
def knight(col='#b9c4d6', plume='#d8263a', slit='#5c6780'):
    """Рыцарский шлем с поднятым забралом"""
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * .30; cut = lambda p: ell(p, V(0, C[1] - .12, C[2] + R[2] * 1.02), V(R[0] * .92, R[1] * .74, R[2])); dome_(s, col, .045, C[1] - R[1] * .55, cut, gloss=.9); s.shape(lambda p: smax(np.abs(ell(p, C + V(0, .06, .02), R + .085)) - .018, np.maximum(C[1] + R[1] * .50 - p[..., 1] + .02, np.maximum(C[2] + .02 - p[..., 2], p[..., 1] - C[1] - R[1] * .96)), .02), C - R - .1, C + R + .2, .018, col, s.head, .9, slit, lambda v: .020 - np.abs(np.sin(v[:, 0] * 17)) * .06 - np.where(np.abs(v[:, 0]) > .36, .3, 0))
        for i, a in enumerate(np.linspace(-16, 80, 6)): t = np.radians(a); s.put(leaf((0, C[1] + R[1] * 1.04 - .02 * i, C[2] + .05 - .07 * i), (0, np.cos(t), -np.sin(t)), (1, 0, 0), .44, .10, .10, 11, 1.4), plume, s.head, .1); 
        s.put(sphere((0, C[1] + R[1] * 1.04 + .03, C[2] + .06), np.full(3, .060), 16, 12), 'gold', s.head, .9)
        T0 = V(0, C[1] + R[1] * 1.05 + .03, C[2] + .02)
        for d, l, w in ((.55, .62, .13), (.20, .54, .12), (-.25, .40, .10)): feather(s, T0, (d, 1, -.10), (.75, -.25, .2), l, w, plume, s.head, shade_(plume, .35), .30)
    return g
def bandana(col='#d8263a', dot='#ffffff', side=1, y=.42):
    """Косынка пирата: горошек, узел сбоку"""
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * y; P = spread(70, C, R + .05, 6); dome_(s, col, .034, Y, gloss=-.08, col2=dot, mix=lambda v: np.max([.028 - np.sqrt(((v - c) ** 2).sum(1)) for c in P], 0) * 2.5); w = np.sqrt(1 - y * y); s.put(oring((0, Y + .01, C[2]), R[0] * w + .045, R[2] * w + .045, .034), col, s.head, -.1); K = V(side * (R[0] * w + .07), Y + .02, C[2] + .05); s.put(sphere(K, V(.075, .070, .070), 14, 10), col, s.head, -.1)
        for d, l in (((side * .8, -.75, .1), .32), ((side * .35, -1, .2), .30)): s.put(leaf(K, d, (0, .2, 1), l, .075, .15, 11, 1.5), col, s.head, -.1)
    return g
def headband(col='#d8263a', y=.42, tails=0, feathers=(), side=1, gemc=None, th=.040):
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * y; w = np.sqrt(1 - y * y); s.shape(lambda p: np.sqrt(((np.sqrt((p[..., 0] / (R[0] * w + .012)) ** 2 + ((p[..., 2] - C[2]) / (R[2] * w + .012)) ** 2) - 1) * R[2] * w) ** 2 + ((p[..., 1] - Y) * .5) ** 2) - th * .8, V(-R[0] - .08, Y - .12, C[2] - R[2] - .08), V(R[0] + .08, Y + .12, C[2] + R[2] + .08), .017, col, s.head, -.05)
        if tails: K = V(side * (R[0] * w + .03), Y, C[2]); s.put(sphere(K, np.full(3, .062), 12, 9), col, s.head, -.1); [s.put(leaf(K, (side * a, b, .1), (0, .2, 1), .34, .065, .15, 11, 1.5), col, s.head, -.1) for a, b in ((.9, -.35), (.7, -.9))]
        for i, c in enumerate(feathers): x = side * (.20 + .11 * i) if len(feathers) < 4 else (i - (len(feathers) - 1) / 2) * .13; s.put(leaf((x, Y - .02, C[2] + (R[2] * w * .7 if len(feathers) >= 4 else -.10)), (x * (.9 if len(feathers) < 4 else 1.3), 1, -.15), (0, .1, 1), .50 - .10 * abs(x), .078, .08, 13, 1.7), c, s.head, .1, shade_(c, -.4), lambda v, Y=Y: (v[:, 1] - Y - .34) * 1.5)
        if gemc: q = V(0, Y, C[2] + R[2] * w + .05); gem(s, q, .062, (0, .1, 1), gemc, s.head)
    return g
def muffs(col='#8fd0ff', band='#5a8fe0'):
    def g(s):
        C, R = s.SK; a = np.linspace(-1.5, 1.5, 36); s.put(tube(np.stack([np.sin(a) * (R[0] + .06), C[1] + np.cos(a) * (R[1] + .06), a * 0 + C[2]], -1), .034, 10), band, s.head, .3)
        for k in (-1, 1): c = V(k * (R[0] + .05), C[1] + .0, C[2] + .04); [s.put(sphere(c + V(k * .01, np.sin(t) * .085, np.cos(t) * .085), np.full(3, .092), 14, 10), col, s.head, -.3) for t in np.arange(6) * np.pi / 3]; s.put(sphere(c + V(k * .04, 0, 0), np.full(3, .115), 16, 12), col, s.head, -.3)
    return g
def flower(cols=('#ff6fa8', '#ff9fc6'), mid='#ffd23a', x=.34, y=1.72, r=.11, n=6, z=.02, m=None, on='head'):
    def g(s):
        f = s.sdf['head']; U = getattr(s, 'U', V(0, 0, 0)); c = seat(f, abs(x), y + U[1], 1e-3) * V(np.sign(x) or 1, 1, 1) + V(0, 0, z) if on == 'head' else s.at(x, y, z); b = s.head if on == 'head' else s.chest; nn = m or (x * .9, .45, 1); u, w, q = frame(nn)
        for i in range(n): a = i * 2 * np.pi / n; d = u * np.sin(a) + w * np.cos(a); s.put(leaf(c + d * r * .15, d + q * .25, q, r * 1.25, r * .52, .25, 9, .9), cols[i % len(cols)], b, .15)
        s.put(sphere(c + q * r * .16, np.full(3, r * .36), 14, 10), mid, b, .2)
    return g
def bow(col='#ff5f9a', x=.0, y=None, k=1., on='head', mid=None, z=.02):
    """Бант на голове или бабочка на шее (on='neck')"""
    def g(s):
        b = s.head if on == 'head' else s.chest; C, R = s.SK; c = (seat(s.sdf['head'], abs(x), y or C[1] + R[1] * .84, 1e-3) * V(np.sign(x) or 1, 1, 1) if on == 'head' else V(x, y or .955, seat(lambda p: np.minimum(s.sdf['body'](p), s.sdf['head'](p)), x, y or .955, 1e-3)[2])) + V(0, 0, z + .03)
        for m in (-1, 1): e = c + V(m * .155 * k, .015 * k, .0); s.shape(lambda p: smax(ell(rot(p, c, (0, 0, m * 8)), c + V(m * .150 * k, 0, 0), V(.150, .115, .065) * k), -(ell(p, e + V(m * .02, 0, .07) * k, V(.075, .040, .050) * k)), .03), c - .36 * k, c + .36 * k, .015, col, b, .1)
        s.put(sphere(c + V(0, 0, .02), V(.052, .062, .052) * k, 14, 10), mid or shade_(col, -.2), b, .15)
    return g
def specs(col='#3a2a22', k=1.18, glass=None, r=.017, dz=.02):
    """Очки на глазах: оправа и дужки"""
    def g(s):
        E = s.E; er = s.eyeR * k; z = E[2] + s.eyeR * .72 + dz; C, R = s.SK
        for m in (-1, 1): s.put(s.ring(V(m * E[0], E[1], z), er, r, m * 8, 44), col, s.head, .7); a = np.linspace(0, 1, 12)[:, None]; A, B = V(m * (E[0] + er * .98), E[1] + .02, z - .02), V(m * (C[0] + R[0] + .02), E[1] + .06, C[2] + .06); s.put(tube(A * (1 - a) + B * a + V(m * .03, 0, .05) * np.sin(a * np.pi), r * .8, 8), col, s.head, .6)
        s.put(tube(curve([(-E[0] + er * .96, E[1] + .02, z + .01), (0, E[1] + .055, z + .05), (E[0] - er * .96, E[1] + .02, z + .01)], 12), r * .9, 8), col, s.head, .7)
    return g
def shades(col='#1c1a22', frame_='#1c1a22', up=True, heart=False, y=.62):
    """Тёмные очки, поднятые на лоб; heart — сердечками"""
    def g(s):
        C, R = s.SK; Y = C[1] + R[1] * y
        for k in (-1, 1):
            q = seat(lambda p: ell(p, C, R + .02), .175, Y, 1e-3) * V(k, 1, 1) + V(0, 0, .055); n = V(k * .22, .25, 1); u, w, m = frame(n); M = np.stack([u, w, m], 1)
            if heart: f2 = lambda a, b: smin((np.abs(a) + np.abs(b + .015) - .128) * .707, np.hypot(np.abs(a) - .064, b - .049) - .0905, .012)
            else: f2 = lambda a, b: (np.sqrt(np.abs(a / .140) ** 3 + np.abs((b + .01 * 0) / .105) ** 3 + 1e-9) ** .667 - 1) * .105
            f = lambda p, g0: (lambda z: smax(f2(z[..., 0], z[..., 1]) - g0, np.abs(z[..., 2]) - .022, .014))((p - q) @ M); s.shape(lambda p: f(p, .022), q - .22, q + .22, .014, frame_, s.head, .6); s.shape(lambda p: f(p - m * .012, -.004), q - .22, q + .22, .013, col, s.head, 1.)
        s.put(tube([(-.05, Y + .02, C[2] + R[2] * .80 + .07), (.05, Y + .02, C[2] + R[2] * .80 + .07)], .018, 8), frame_, s.head, .6)
    return g
def patch(col='#1c1a1e', k=1):
    """Повязка на глазу"""
    def g(s):
        C, R = s.SK; c = V(k * s.E[0], s.E[1], s.E[2]); s.shape(lambda p: smax(np.abs(ell(p, c, np.full(3, s.eyeR + .030))) - .016, c[2] + .02 - p[..., 2], .02), c - .24, c + .24, .014, col, s.head, .15); a = np.linspace(-1.5, 1.5, 30); P = [seat(lambda p: ell(p, C, R + .012), np.sin(t) * R[0] * .97, C[1] + R[1] * (.18 + .30 * np.sin(t) * -k * 1.0), 1e-3) for t in a]; s.put(tube(np.array(P), .017, 7), col, s.head, .1)
    return g
def hairdo(kind, col, col2=None, gloss=.25):
    """Причёска человека: bob, bun, pony, spiky, long, braid"""
    def g(s):
        C, R = s.SK; face = lambda p: ell(p, V(0, 1.275, .44), V(.335, .300, .52)); sh = lambda p: smax(ell(p, C + V(0, .03, -.05), R + .070) - .010 * np.sin(p[..., 0] * 48 + np.sin(p[..., 1] * 9) * 2), -face(p), .05)
        bits = dict(bob=lambda p: smin(sh(p), chain(mirror(p), [V(.40, 1.45, -.02), V(.46, 1.20, .02), V(.40, 1.02, .06)], [.10, .125, .06], .05), .06), bun=lambda p: smin(smax(sh(p), 1.18 - p[..., 1], .05), ell(p, V(0, 1.98, -.06), V(.20, .19, .19)), .04), pony=lambda p: smin(smax(sh(p), 1.18 - p[..., 1], .05), chain(p, [V(.30, 1.78, -.12), V(.60, 1.80, -.14), V(.74, 1.52, -.12), V(.66, 1.20, -.08)], [.09, .15, .14, .03], .04), .04), twin=lambda p: smin(smax(sh(p), 1.18 - p[..., 1], .05), chain(mirror(p), [V(.40, 1.56, -.06), V(.64, 1.52, -.04), V(.72, 1.26, .0), V(.66, 1.00, .04)], [.08, .13, .12, .02], .04), .04),
                    spiky=lambda p: smin(smax(sh(p), 1.30 - p[..., 1], .05), np.min([cap(p, V(x * .5, 1.72, .02), V(x, y, z), .13, .015) for x, y, z in ((-.46, 1.92, .04), (-.24, 2.06, .10), (.02, 2.10, .12), (.27, 2.03, .10), (.48, 1.88, .04))], 0), .04), long=lambda p: smin(sh(p), chain(mirror(p), [V(.40, 1.50, -.06), V(.48, 1.20, -.06), V(.50, .90, .0), V(.46, .62, .06)], [.11, .135, .125, .04], .05), .06), short=lambda p: smax(sh(p), 1.32 - p[..., 1], .05), braid=lambda p: smin(smax(sh(p), 1.16 - p[..., 1], .05), blend(.02, *[ell(p, V(.44 + .02 * (-1) ** i, 1.16 - .125 * i, .16 + .03 * i), V(.095, .085, .085) * (1 - .06 * i)) for i in range(5)]), .04))
        f = bits[kind]; lo, hi = span(f); s.shape(f, lo, hi, .02, col, s.head, gloss, col2 or col, (lambda v: np.sin(v[:, 0] * 30 + v[:, 1] * 6) * .2) if col2 else None)
    return g

# --- шея и туловище
def scarf(col='#cf2b2b', col2=None, tail_=True, k=1, y=.945, r=(.425, .385), n=9, side=1):
    def g(s):
        ringf = lambda y, a, b, r_, tilt: (lambda p: np.sqrt(((np.sqrt((p[..., 0] / a) ** 2 + (p[..., 2] / b) ** 2) - 1) * min(a, b)) ** 2 + ((p[..., 1] - y - tilt * p[..., 0]) * .80) ** 2) - r_); a, b = r; r1, r2 = ringf(y, a, b, .100, .06), ringf(y - .075, a + .025, b + .03, .096, -.05); mix = (lambda v: np.sin(np.arctan2(v[:, 0], v[:, 2]) * n + .6) * .2) if col2 else None; s.shape(lambda p: smin(r1(p), r2(p), .02), (-a - .20, y - .25, -b - .20), (a + .20, y + .18, b + .22), .019, col, s.chest, -.3, col2, mix)
        if tail_: H = [V(side * .17, y - .085, b + .085), V(side * .235, y - .285, b + .15), V(side * .255, y - .50, b + .155)]; s.shape(lambda p: smax(chain(p, H, [.085, .10, .100], .04), np.abs(p[..., 2] - b - .125) - .058, .04), (min(side * .02, side * .42), y - .64, b - .04), (max(side * .02, side * .42), y + .02, b + .30), .017, col, s.chest, -.3, col2, (lambda v: np.sin(v[:, 1] * 33) * .2) if col2 else None); s.put(sphere((side * .155, y - .05, b + .105), V(.115, .100, .095), 16, 12), col, s.chest, -.3)
    return g
def kerchief(col='#d8263a', dot=None, y=.95, k=1.):
    """Платок треугольником на груди"""
    def g(s):
        f = s.sdf['body']; a, b = .40 * k, .365 * k; z0 = s.at(0, y - .16)[2]; ro = lambda p: np.sqrt(((np.sqrt((p[..., 0] / a) ** 2 + (p[..., 2] / b) ** 2) - 1) * b) ** 2 + ((p[..., 1] - y) * .8) ** 2) - .062 - .008 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 14); tri = lambda p: smax(np.abs(f(p) - .035) - .020, np.maximum(np.abs(p[..., 0]) * .80 - (p[..., 1] - y + .44) * .72, p[..., 1] - y), .02) + (p[..., 2] < .05) * .3
        s.shape(lambda p: smin(ro(p), tri(p), .02), (-a - .10, y - .50, -b - .10), (a + .10, y + .10, z0 + .24), .019, col, s.chest, -.05, dot, (lambda v: np.max([.026 - np.hypot(v[:, 0] - x, v[:, 1] - y - c) for x, c in ((0, -.30), (-.11, -.19), (.11, -.19), (0, -.11), (-.23, -.09), (.23, -.09))], 0) * 2 - (v[:, 2] < .1) * .3) if dot else None)
    return g
def collar(col='#d8263a', charm='bell', ccol='#f5b92e', y=.945, r=(.395, .36), th=.045):
    def g(s):
        s.put(oring((0, y, .01), r[0], r[1], th), col, s.chest, .2); z = r[1] + th + .02
        if charm == 'bell': c = V(0, y - .10, z + .02); s.put(sphere(c, V(.088, .088, .080), 20, 14), ccol, s.chest, .95); s.put(tube([c + V(-.06, -.02, .055), c + V(.06, -.02, .055)], .012, 6), 'ink', s.chest, .1); s.put(sphere(c + V(0, -.05, .062), np.full(3, .017), 8, 6), 'ink', s.chest, .1)
        elif charm == 'star': star(s, (0, y - .10, z + .03), .10, (0, .1, 1), ccol, s.chest, .24, .9)
        elif charm == 'gem': gem(s, (0, y - .09, z + .02), .085, (0, .1, 1), 'gold', s.chest, .9); gem(s, (0, y - .09, z + .06), .056, (0, .1, 1), ccol, s.chest)
        elif charm == 'heart': c = V(0, y - .10, z + .02); [s.put(sphere(c + V(k * .036, .02, 0), V(.052, .052, .035), 14, 10), ccol, s.chest, .9) for k in (-1, 1)]; s.put(tube([c + V(0, .02, 0), c + V(0, -.075, 0)], [.066, .008], 14), ccol, s.chest, .9)
    return g
def lei(cols=('#ff6fa8', '#ffd23a', '#ffffff'), y=.90, n=11, r=.095): 
    def g(s):
        for i, a in enumerate(np.linspace(-1.7, 1.7, n)):
            m = V(np.sin(a), .1, np.cos(a) + .3); c = V(np.sin(a) * .43, y + .05 - .10 * np.cos(a), np.cos(a) * .40 + .05); u, h, q = frame(m)
            for j in range(5): t = j * 2 * np.pi / 5; d = u * np.sin(t) + h * np.cos(t); s.put(leaf(c, d + q * .3, q, r * 1.1, r * .5, .25, 8, .9), cols[i % len(cols)], s.chest, .15)
            s.put(sphere(c + q * r * .2, np.full(3, r * .28), 10, 8), 'gold', s.chest, .3)
    return g
def medal(rib=('#2f62d8', '#f8f6f2', '#d8263a'), col='gold', y=.60, st='#ffe27a', r=.120):
    def g(s):
        for k in (-1, 1):
            P = curve([s.at(k * x, yy, d) for x, yy, d in ((.32, .97, .015), (.23, .87, .04), (.11, y + .16, .045), (.02, y + .07, .045))], 14)
            for o, c in zip((-.032, 0, .032), rib): s.put(tube(P + V(o, abs(o) * .3 * np.sign(o) * k, 0), .022, 9), c, s.chest, .1)
        c = s.at(0, y - .01, .05); s.shape(lambda p: smax(np.hypot(p[..., 0] - c[0], p[..., 1] - c[1]) - r, np.abs(p[..., 2] - c[2]) - .028, .02), c - r - .04, c + r + .04, .014, col, s.chest, .85); star(s, c + V(0, 0, .030), r * .66, (0, 0, 1), st, s.chest, .2, .9)
    return g
def vest(col='#3f6fb8', trim=None, open_=.10, low=.0, top=1.02, sleeves=False, btn=None, th=.030, gloss=.04, pat=None, col2=None, slope=.22, w=.44):
    """Жилет или куртка по форме туловища; open_ — разрез спереди, 0 — без разреза"""
    def g(s):
        f = s.sdf['body']; cutf = lambda p: np.where(p[..., 2] > 0, open_ + slope * np.maximum(p[..., 1] - .62, 0) - np.abs(p[..., 0]), -.5) if open_ else np.full(p.shape[:-1], -.5); hole = lambda p: np.where(np.abs(p[..., 0]) > .2, 9., 9.)
        F = lambda p: smax(smax(smax(f(p) - th, -(f(p) - th + .055), .01), cutf(p), .02), np.maximum(p[..., 1] - top, low - p[..., 1]), .02); s.shape(F, (-.72, low - .06, -.62), (.72, top + .06, .70), .021, col, s.chest, gloss, trim or col2, (lambda v: np.where(v[:, 2] > 0, .030 - (np.abs(v[:, 0]) - open_ - slope * np.maximum(v[:, 1] - .62, 0)), -.3)) if trim and open_ else pat)
        if btn: [gem(s, s.at(0 if not open_ else open_ + .09, y, th + .012), .026, (0, 0, 1), btn, s.chest) for y in (.76, .60, .44)]
    return g
def shirt(col='#ffffff', col2=None, pat=None, **o): return vest(col, None, 0, pat=pat, col2=col2, **o)
def straps(col='#a8662e', pack='#c98a3e', buckle='gold'):
    """Рюкзак: лямки и мешок за спиной"""
    def g(s):
        for k in (-1, 1): P = curve([s.at(k * .30, 1.00, .0) + V(0, .04, -.10), s.at(k * .30, .90, .030), s.at(k * .30, .68, .030), s.at(k * .33, .44, .025)], 18); [s.put(tube(P + V(o, 0, 0), .026, 8), col, s.chest, .1) for o in (-.028, 0, .028)]; gem(s, s.at(k * .30, .72, .055), .040, (0, 0, 1), buckle, s.chest, .9)
        s.shape(lambda p: ell(p, V(0, .92, -.46), V(.50, .40, .24)), (-.62, .44, -.80), (.62, 1.40, -.16), .026, pack, s.chest, .05); s.put(tube([(-.44, 1.34, -.42), (.44, 1.34, -.42)], .115, 14), buckle if buckle[0] == '#' else col, s.chest, -.1); [s.put(sphere((k * .44, 1.34, -.42), V(.03, .115, .115), 14, 10), pack, s.chest, .0) for k in (-1, 1)]
    return g
def satchel(col='#9a5a2a', k=1):
    """Сумка через плечо"""
    def g(s):
        P = curve([s.at(-k * .34, .98, .02), s.at(-k * .16, .82, .03), s.at(k * .10, .62, .03), s.at(k * .32, .42, .03)], 20); [s.put(tube(P + V(o * .7, o * .7, 0), .022, 8), col, s.chest, .1) for o in (-.02, .02)]; c = V(k * .50, .40, .36); b = lambda p: (lambda q: np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - .04)(np.abs(p - c) - V(.17, .13, .06)); s.shape(b, c - .26, c + .26, .018, col, s.chest, .15, shade_(col, -.3), lambda v: (v[:, 1] - c[1] - .01) * 1.2); gem(s, c + V(0, 0, .11), .036, (0, 0, 1), 'gold', s.chest, .9)
    return g
def armor(col='#b9c4d6', trim='#f5b92e'):
    def g(s): vest(col, None, 0, th=.045, gloss=.9)(s); s.put(oring((0, .965, .0), .385, .350, .050), trim, s.chest, .9); [s.shape(lambda p: smax(ell(p, V(k * .44, .86, .02), V(.215, .155, .215)), .80 - p[..., 1], .03), (min(k * .18, k * .70), .72, -.26), (max(k * .18, k * .70), 1.08, .30), .019, col, s.chest, .9) for k in (-1, 1)]; star(s, s.at(0, .68, .06), .12, (0, 0, 1), trim, s.chest, .2, .9)
    return g

# --- в лапах
def stick(col='#8a5a32', k=-1, y0=.10, y1=1.50, r=.034, top=None, gloss=.15, x=.64, z=.50): 
    def g(s):
        s.put(tube([(k * x, y0, z), (k * x, (y0 + y1) / 2, z), (k * x, y1, z)], r, 12), col, s.chest, gloss)
        if top: top(s, V(k * x, y1, z), k)
    return g
def T_star(col='#ffd83a', r=.17): return lambda s, c, k: star(s, c + V(0, r * .7, 0), r, (0, 0, 1), col, s.chest, .24, .8)
def T_pick(col='#9aa6b8'): return lambda s, c, k: s.put(tube(curve([c + V(-.34, -.13, 0), c + V(-.18, -.01, 0), c + V(0, .03, 0), c + V(.18, -.01, 0), c + V(.34, -.13, 0)], 20), np.interp(np.linspace(0, 1, 20), [0, .3, .5, .7, 1], [.010, .042, .055, .042, .010]), 12), col, s.chest, .8)
def T_hook(line='#ffffff', bob='#e02440'):
    """Удочка: леска с поплавком"""
    def t(s, c, k): e = c + V(-k * -.10, .04, .02); q = V(k * .98, c[1] - .50, c[2]); s.put(tube(curve([c, c + V(k * .20, .16, 0), c + V(k * .34, .12, 0)], 10), np.linspace(.026, .012, 10), 8), '#8a5a32', s.chest, .2); s.put(tube([c + V(k * .34, .12, 0), V(c[0] + k * .34, c[1] - .42, c[2])], .007, 6), line, s.chest, .2); s.put(sphere((c[0] + k * .34, c[1] - .46, c[2]), V(.045, .060, .045), 14, 10), bob, s.chest, .8)
    return t
def orb(c, r, col, gloss=.7, col2=None, mix=None, bone=None): return lambda s: s.put(sphere(V(*c), np.full(3, r) if np.isscalar(r) else V(*r), 30, 22), col, s.chest if bone is None else bone, gloss, col2, (lambda v: mix(v - V(*c))) if mix else None)
def ball2(col, col2=None, mix=None, r=.18, gloss=.5, y=.68, z=.60): return orb((0, y, z), r, col, gloss, col2, mix)
def fruit(col='#ff8a2a', leafc='#5fb83e', r=.165, sq=.95, y=.68, col2=None, mix=None):
    def g(s): c = V(0, y, .60); s.put(sphere(c, V(r, r * sq, r), 28, 20), col, s.chest, .7, col2, (lambda v: mix(v - c)) if mix else None); s.put(tube([c + V(0, r * sq * .9, 0), c + V(.02, r * sq + .07, 0)], .016, 7), '#5a3a1c', s.chest, .1); s.put(leaf(c + V(.01, r * sq + .02, .01), (1, .45, .2), (-.3, .8, .6), .19, .06, .2), leafc, s.chest, .4)
    return g
def scroll(col='#fbe8bd', line='#a87a4a', y=.66, w=.27):
    def g(s):
        c = V(0, y, .60); R = [[c + V(x, h, .03 * np.cos(x * 5) + .02) for x in np.linspace(-w, w, 12)] for h in np.linspace(-.15, .15, 9)]; s.put(sheet(R[::-1]), col, s.chest, .02, line, lambda v: np.minimum(.010 - np.abs(np.sin((v[:, 1] - c[1]) * 42)) * .024, w * .75 - np.abs(v[:, 0])) * 3.); [s.put(tube([c + V(-w - .03, h, .02), c + V(w + .03, h, .02)], .042, 12), col, s.chest, .05) for h in (-.17, .17)]
    return g
def letter(col='#fff8ea', seal='#d8263a', y=.67, w=.22):
    def g(s): c = V(0, y, .60); b = lambda p: (lambda q: np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - .015)(np.abs(p - c) - V(w - .015, .135, .010)); s.shape(b, c - w - .05, c + w + .05, .015, col, s.chest, .03, shade_(col, -.35), lambda v: .009 - np.abs(np.abs(v[:, 0]) * .60 - (v[:, 1] - c[1]) - .0 + .0 * v[:, 0]) * .8 - (v[:, 1] < c[1] - .02) * .3 + (.0)); gem(s, c + V(0, -.0, .032), .046, (0, 0, 1), seal, s.chest, .6)
    return g
def cup(col='#ffffff', drink='#7a4326', y=.66, steam=True):
    def g(s):
        c = V(0, y, .60); s.shape(lambda p: smax(cyl(p, c, .145, .145, .135, .03), -cyl(p, c + V(0, .05, 0), .115, .115, .13, .02), .012), c - .2, c + .2, .015, col, s.chest, .5); s.put(sphere(c + V(0, .095, 0), V(.115, .012, .115), 20, 8), drink, s.chest, .6); s.put(tube(curve([c + V(.14, .06, 0), c + V(.23, .05, 0), c + V(.22, -.07, 0), c + V(.135, -.08, 0)], 12), .022, 8), col, s.chest, .5)
        if steam: [s.put(tube(curve([c + V(x, .15, 0), c + V(x + .03, .22, 0), c + V(x - .02, .29, 0), c + V(x + .02, .36, 0)], 12), np.linspace(.014, .003, 12), 6), '#ffffff', s.chest, .1) for x in (-.04, .04)]
    return g
def pot(col='#c8743a', fill='#ffb52e', y=.62, rim=None, r=.19):
    def g(s): c = V(0, y, .62); s.shape(lambda p: smax(ell(p, c, V(r, r * .92, r)), p[..., 1] - c[1] - r * .62, .02), c - r - .05, c + r + .05, .017, col, s.chest, .5); s.put(oring(c + V(0, r * .62, 0), r * .80, r * .80, .030), rim or col, s.chest, .5); s.put(sphere(c + V(0, r * .62, 0), V(r * .78, r * .22, r * .78), 20, 10), fill, s.chest, 1.)
    return g
def binoc(col='#2f3550', glass='#7fd0f0', y=.68):
    def g(s):
        for k in (-1, 1): c = V(k * .095, y, .60); s.shape(lambda p: cyl(p[..., [0, 2, 1]] - V(c[0], c[2], c[1]), (0, 0, 0), .092, .092, .14, .03), c - .2, c + .2, .015, col, s.chest, .3); gem(s, c + V(0, 0, .135), .078, (0, 0, 1), glass, s.chest)
        s.put(tube([(-.05, y + .03, .60), (.05, y + .03, .60)], .040, 10), col, s.chest, .3)
    return g
def shield(col='#3f6fd8', rim='#d5deea', k=1, emblem='#ffd83a', r=.30, y=.60):
    def g(s): c = V(k * .56, y, .58); s.shape(lambda p: smax(np.abs(np.sqrt(((p - c + V(0, 0, .70)) ** 2).sum(-1)) - .74) - .028, np.hypot(p[..., 0] - c[0], p[..., 1] - c[1]) - r, .02), c - V(r + .06, r + .06, .16), c + V(r + .06, r + .06, .14), .017, col, s.chest, .5, rim, lambda v: (np.hypot(v[:, 0] - c[0], v[:, 1] - c[1]) - r + .055) * 2); star(s, c + V(0, 0, .085), r * .46, (0, 0, 1), emblem, s.chest, .2, .9)
    return g
def drum(col='#d8263a', skinc='#fff2d8', y=.52, r=.27):
    def g(s): c = V(0, y, .56); s.shape(lambda p: cyl(p, c, r, r, .135, .02), c - r - .04, c + r + .04, .018, col, s.chest, .3, '#ffd83a', lambda v: .022 - np.abs(np.sin(np.arctan2(v[:, 0], v[:, 2] - c[2]) * 5) * .10 - (v[:, 1] - c[1])) * .8); s.put(sphere(c + V(0, .135, 0), V(r * .97, .022, r * .97), 24, 8), skinc, s.chest, .1); [s.put(oring(c + V(0, h, 0), r, r, .024), 'gold', s.chest, .8) for h in (-.13, .13)]
    return g
def floaters(items):
    """Мелочь вокруг: [(x, y, z, r, цвет, 'star' | 'ball' | 'gem')]"""
    def g(s): [star(s, (x, y, z), r, (0, 0, 1), c, s.chest, .24, .8) if t == 'star' else crystal(s, V(x, y, z) - V(0, r, 0), (0, 1, 0), r * 2, r * .5, c, s.chest) if t == 'gem' else s.put(sphere((x, y, z), np.full(3, r), 18, 12), c, s.chest, .9) for x, y, z, r, c, t in items]
    return g
def horns(P, r, col, col2=None, k0=.62, gloss=.5, ridge=0.):
    from foes.scaly import horn
    return lambda s: horn(s, P, r, col, col2, k0, gloss, ridge)

# --- природное: иголки, рога, клешни
def quills(col, tip=None, N=(430, 230), l=.27, r=.046, seed=5, face=.10, body=True, tk=.60, stripe=None, C2=(0, .70, -.14), R2=(.56, .64, .42)):
    """Иголки по затылку и спине: к лицу редеют; stripe(x) > 0 — вторым цветом целиком"""
    def g(s):
        C, R = s.SK; rng = np.random.default_rng(seed); A = R * V(1.13, 1.13, 1.0)
        for c0, r0, n, b in ((C + V(0, .02, -.10), A, N[0], s.head), (V(*C2), V(*R2), N[1] if body else 0, s.chest)):
            if not n: continue
            i = np.arange(n) + .5; y = 1 - 2 * i / n; th = np.pi * (1 + 5 ** .5) * i; q = np.sqrt(1 - y * y); D = np.stack([q * np.cos(th), y, q * np.sin(th)], -1); lim = face + 1.50 * np.clip(D[:, 1] - .40, 0, 1) + .55 * np.clip(.24 - np.abs(D[:, 0]), 0, 1) * (D[:, 1] > .4) - .10 * np.clip(-D[:, 1], 0, 1) if b == s.head else np.full(n, .06)
            for d in D[D[:, 2] < lim]:
                a = c0 + d * r0 * .90; e = flat(d * V(1, 1, .75) + V(0, .12, -.22) + rng.normal(0, .07, 3)); L = l * rng.uniform(.88, 1.16); t = np.linspace(0, 1, 6); c, m = col, tip or col
                if stripe and stripe(d[0]) > 0: c = m
                s.put(tube(a + e * (t * L)[:, None] + V(0, -.05, 0) * (t ** 2)[:, None], r * np.array([1, .98, .84, .60, .32, .04]), 6), c, b, .25, m, lambda v, a=a, e=e, L=L: ((v - a) @ e - L * tk) * 1.0)
    return g
def antlers(col='#a8703a', P=((.20, 1.76, -.02), (.34, 2.00, -.04), (.58, 2.18, .0), (.66, 2.42, .04)), B=((.30, 1.94, -.03, .22, 2.16, .10), (.50, 2.13, -.01, .74, 2.14, .08), (.60, 2.24, .02, .48, 2.44, .08)), r=.058, tip=None):
    def g(s):
        for k in (-1, 1):
            Q = curve(P, 22) * V(k, 1, 1); s.put(tube(Q, np.linspace(r, r * .42, 22), 11), col, s.head, .15); s.put(sphere(Q[-1], np.full(3, r * .44), 10, 8), col, s.head, .15)
            for a in B: A, E = V(*a[:3]) * V(k, 1, 1), V(*a[3:]) * V(k, 1, 1); s.put(tube(curve([A, (A + E) / 2 + V(0, -.02, .01), E], 10), np.linspace(r * .80, r * .34, 10), 10), col, s.head, .15); s.put(sphere(E, np.full(3, r * .36), 10, 8), col, s.head, .15)
    return g
def tusks(x=.12, y=1.06, l=.36, r=.045, col='tooth', up=False, out=.02, z0=.0):
    def g(s):
        for k in (-1, 1): z = s.on(x, y)[2] + z0; e = 1 if up else -1; s.put(tube(curve([(k * x, y - e * .03, z - .05), (k * (x + out * .5), y + e * l * .35, z + .055), (k * (x + out), y + e * l, z + .02)], 14), np.interp(np.linspace(0, 1, 14), [0, .5, 1], [r, r * .85, r * .15]), 12), col, s.head, .7)
    return g
def claws(col, col2=None, x=.86, y=.66, z=.34, k=1., arm=True, up=20, side=(-1, 1)):
    """Клешни на лапках-трубках"""
    def g(s):
        for m in side:
            c = V(m * x, y, z); t = (0, 0, -m * up)
            if arm: s.put(tube(curve([(m * .28, .78, .10), (m * (x * .70), y - .22, z * .7), (m * x, y - .10 * k, z)], 14), np.linspace(.085, .070, 14) * k, 11), col, s.chest, .4)
            f = lambda p: (lambda q: smin(smin(chain(q, [V(m * .10, -.02, 0), V(m * .17, .20, 0), V(m * .04, .44, 0)], [.125, .115, .030], .04), chain(q, [V(-m * .06, .0, 0), V(-m * .13, .18, 0), V(-m * .05, .34, 0)], [.105, .075, .022], .03), .05), ell(q, V(0, -.02, 0), V(.15, .13, .12)), .06))((rot(p, c, t) - c) / k) * k
            s.shape(f, c - .52 * k, c + .60 * k, .018, col, s.chest, .5, col2, (lambda v, c=c, t=t: ((rot(v, c, t) - c)[:, 1] / k - .20) * .8) if col2 else None)
    return g
def puffinbeak(s, U, c1='#ff7a1f', c2='#3a5a9a', c3='#ffd23a'):
    P = curve([V(0, 1.31, .30) + U, V(0, 1.285, .50) + U, V(0, 1.20, .64) + U, V(0, 1.09, .66) + U], 40); T = np.linspace(0, 1, 40); f = lambda p: chain(p * V(1.55, 1, 1), [P[0], P[13], P[27], P[39]], [.20, .185, .115, .015], .05) * .75
    lo, hi = V(-.22, .92 + U[1], .1), V(.22, 1.56 + U[1], .86); w = lambda v: T[np.sqrt(((v[:, None] - P[None]) ** 2).sum(-1)).argmin(1)]; s.shape(f, lo, hi, .015, c1, s.head, .5, c2, lambda v: (.30 - w(v)) * 1.4); 
    for t in (.30, .55): i = int(t * 39); a = np.linspace(0, 2 * np.pi, 30, endpoint=False); d = flat(P[min(i + 1, 39)] - P[i]); u = V(1, 0, 0); q = np.cross(d, u); r = np.interp(t, [0, .33, .69, 1], [.20, .185, .115, .015]); s.put(tube(P[i] + (np.sin(a)[:, None] * u * r / 1.52 + np.cos(a)[:, None] * q * r * 1.02), .014, 7, True), c3, s.head, .5)
    from foes.zoo import _smirk
    _smirk(s, U, 1.160, .42, .115)
BEAK['puffin'] = puffinbeak
def dune(col='#f2cf8a', col2='#e8bc6a', y=.60, r=(1.05, .34, .62), z=.12):
    """Песок, снег или вода по грудь"""
    def g(s): c = V(0, y - r[1] * .55, z); s.shape(lambda p: ell(p, c, V(*r)) + .030 * np.sin(p[..., 0] * 6 + 1) + .012 * np.sin(p[..., 0] * 17 + p[..., 1] * 30), c - V(*r) - .06, c + V(*r) + .06, .028, col, s.chest, -.08, col2, lambda v: np.sin(v[:, 1] * 34 + np.sin(v[:, 0] * 5) * 1.6) * .16 - .08)
    return g
def moon(c=(-.84, 1.70, 0), r=.20, col='#ffe27a'):
    def g(s): x, y, z = c; s.shape(lambda p: smax(smax(np.hypot(p[..., 0] - x, p[..., 1] - y) - r, r * .83 - np.hypot(p[..., 0] - x - r * .48, p[..., 1] - y - r * .22), .015), np.abs(p[..., 2] - z) - r * .25, .02), V(*c) - r * 1.2, V(*c) + r * 1.2, .014, col, s.head, .6)
    return g
def snowflake(c, r, col='#ffffff'):
    def g(s):
        q = V(*c)
        for a in np.arange(3) * np.pi / 3: d = V(np.sin(a), np.cos(a), 0); s.put(tube([q - d * r, q + d * r], r * .09, 7), col, s.head, .8); [s.put(tube([q + d * r * .60 * e, q + (d * .60 * e + V(np.sin(a + w * .9), np.cos(a + w * .9), 0) * .36 * e) * r], r * .07, 6), col, s.head, .8) for e in (-1, 1) for w in (-1, 1)]
    return g
def fishb(c=(0, 1.13, .74), l=.42, col='#a8c4e0', col2='#6f94bc', bone='head', tilt=0.):
    """Рыбка поперёк клюва"""
    def g(s): q = V(*c); b = getattr(s, bone); t = np.radians(tilt); d = V(np.cos(t), np.sin(t), 0); s.shape(lambda p: ell(rot(p, q, (0, 0, tilt)), q, V(l * .46, l * .19, l * .12)), q - l * .56, q + l * .56, .014, col, b, .9, col2, lambda v: ((v - q) @ V(-np.sin(t), np.cos(t), 0) - l * .05) * 1.4); [s.put(leaf(q - d * l * .40, -d + V(-np.sin(t), np.cos(t), 0) * k * .6, (0, 0, 1), l * .30, l * .09, .05, 8), col2, b, .4) for k in (-1, 1)]; gem(s, q + d * l * .30 + V(0, l * .05, l * .11), l * .04, (0, 0, 1), 'ink', b, .5)
    return g

def bubble(y=1.46, r=.80):
    """Стеклянный шлем: рисует portraits.js поверх снимка"""
    return lambda s: setattr(s, 'more', {**getattr(s, 'more', {}), 'dome': [y, r]})

def suit(col, trim, btn='#ffd83a'):
    """Скафандр: комбинезон, кольцо под шлем, звезда и кнопки"""
    return [vest(col, trim, 0, th=.040, gloss=.3), lambda s: s.put(oring((0, 1.0, .0), .36, .33, .062), trim, s.chest, .9), lambda s: star(s, s.at(-.20, .74, .055), .075, (-.2, 0, 1), btn, s.chest, .2, .8), lambda s: [s.put(sphere(s.at(.16 + .09 * i, .72, .045), np.full(3, .030), 12, 9), c, s.chest, 1.) for i, c in enumerate(('#ff5f5f', '#4fd06a'))]]
def cloud(c, r, col='#ffffff', bone='hips'): return lambda s: [s.put(sphere(V(*c) + V(x, y, z) * r, np.full(3, k * r), 18, 13), col, getattr(s, bone), -.1) for x, y, z, k in ((0, 0, 0, .62), (-.60, -.10, 0, .44), (.62, -.08, 0, .46), (.28, .24, .02, .46), (-.28, .22, .02, .42))]
