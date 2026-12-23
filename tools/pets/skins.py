# Эмоции в облике: радость, грусть, холод, жара и сон у каждого облика каждого
# питомца. Рисовать 240 картинок не нужно: по паре «обычный в покое → облик в
# покое» (одна поза) учимся, какой цвет во что перешёл, и так же перекрашиваем
# картинки эмоций. Новый облик: положить icons/pets/<питомец>_<облик>.webp в позе
# покоя, дописать его в SKINS и запустить
#   python3 tools/pets/skins.py [питомец_облик …]     (нужны numpy, Pillow, scipy)
# Получатся icons/pets/<питомец>_<облик>_<эмоция>.webp
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIR = os.environ.get('PETS_IN', os.path.join(ROOT, 'icons/pets')) + '/'
OUT = os.environ.get('PETS_OUT', os.path.join(ROOT, 'icons/pets')) + '/'
EXT = os.environ.get('PETS_EXT', '.webp')
EMO = ['happy', 'sad', 'cold', 'hot', 'sleepy']
SKINS = {'badger': 'honey midnight snow autumn mint star', 'owl': 'snowy night ruby ash moon star', 'toucan': 'sunset lime arctic neon cherry star',
         'cham': 'lava ocean lemon berry midnight star', 'crab': 'blue sand neon sunny deep star', 'penguin': 'emperor night snowy rose sunny star',
         'dragon': 'emerald frost gold amethyst obsidian star', 'shrimp': 'neon gold mint lilac crimson star'}
YY, XX = np.mgrid[0:480, 0:480].astype(np.float32)

M = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]], np.float32)
WP = np.array([.9505, 1, 1.089], np.float32)
def to_lab(rgb):
    c = rgb.astype(np.float32) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ M.T / WP
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def to_rgb(L):
    fy = (L[..., 0] + 16) / 116
    f = np.stack([fy + L[..., 1] / 500, fy, fy - L[..., 2] / 200], -1)
    x = np.where(f > .2069, f ** 3, (f - 16 / 116) / 7.787) * WP
    c = np.clip(x @ np.linalg.inv(M).T, 0, 1)
    return np.where(c > .0031308, 1.055 * c ** (1 / 2.4) - .055, 12.92 * c) * 255
def load(name): return np.asarray(Image.open(DIR + name + EXT).convert('RGBA')).astype(np.float32)

# ---------- что в любом облике остаётся прежним ----------
def line(pts):
    xs, ys = zip(*pts)
    return np.interp(XX[0], xs, ys)[None, :]
# Фуражка пингвина: тёмно-синий козырёк того же цвета, что и спина, — отличить их
# можно только по месту. Линия — нижний край козырька
CAP = {'idle': [(135, 186), (160, 187), (200, 173), (240, 168), (280, 173), (322, 187), (345, 186)],
       'sad': [(120, 188), (158, 188), (220, 187), (290, 197), (350, 202)],
       'hot': [(135, 176), (156, 175), (200, 161), (240, 156), (280, 161), (324, 175), (345, 176)],
       'sleepy': [(98, 186), (122, 189), (170, 180), (225, 178), (285, 183), (322, 182)]}
CAP['happy'] = CAP['idle']; CAP['cold'] = CAP['sad']
# Монокль филина: кольцо (центр, радиус) и коробка, в которой висит цепочка
MONO = {'idle': (301, 190, 42, (336, 182, 362, 314)), 'happy': (305, 179, 41, (318, 172, 362, 286)), 'sad': (306, 192, 42, (342, 184, 366, 306)),
        'cold': (300, 192, 42, (338, 184, 362, 272)), 'hot': (286, 183, 41, (322, 172, 346, 284)), 'sleepy': (296, 189, 42, (326, 180, 352, 292))}
def keep_mask(kind, state, lab):
    k = np.zeros((480, 480), np.float32)
    if kind == 'penguin':
        k = (YY < line(CAP[state])).astype(np.float32)
    elif kind == 'owl':
        cx, cy, r, (x0, y0, x1, y1) = MONO[state]
        d = np.hypot(XX - cx, YY - cy)
        ch = np.hypot(lab[..., 1], lab[..., 2])
        gold = (ch > 44) & (lab[..., 0] > 48) & (lab[..., 2] > 1.9 * lab[..., 1])
        ring = (np.abs(d - r + 1) < 6)
        box = (XX > x0) & (XX < x1) & (YY > y0) & (YY < y1)
        k = (ring | nd.binary_dilation(gold & box, iterations=1)).astype(np.float32)
    return nd.gaussian_filter(k, .7)

# ---------- перекраска по паре одной позы ----------
def span(al):
    ys, xs = np.where(al > 128); return ys.min(), ys.max(), xs.min(), xs.max()
def feat(lab, al, mask, wy):
    y0, y1, _, _ = span(al)
    return np.concatenate([lab[mask] * np.array([.7, 1.2, 1.2], np.float32), (wy * (YY[mask] - y0) / (y1 - y0))[:, None]], 1).astype(np.float32)
def align(a, b):
    """облик нарисован чуть крупнее или сдвинут — подгоняем его под обычного по контуру"""
    A = a[::4, ::4, 3] > 128; best = (0, 1, 0, 0)
    im = Image.fromarray(b.astype('uint8'), 'RGBA')
    def warp(k, dx, dy, im, res): return im.transform((480, 480), Image.AFFINE, (1 / k, 0, 240 - (240 + dx) / k, 0, 1 / k, 465 - (465 + dy) / k), res)
    al = im.getchannel('A')
    for step, sc in ((4, (.94, .97, 1, 1.03, 1.06)), (2, None)):
        _, k0, x0, y0 = best
        for k in sc or (k0 - .015, k0, k0 + .015):
            for dx in range(x0 - 2 * step, x0 + 2 * step + 1, step):
                for dy in range(y0 - 2 * step, y0 + 2 * step + 1, step):
                    c = np.asarray(warp(k, dx, dy, al, Image.NEAREST))[::4, ::4] > 128
                    v = (A & c).sum() / (A | c).sum() - .0004 * (abs(dx) + abs(dy)) - .02 * abs(k - 1)
                    if v > best[0]: best = (v, k, dx, dy)
    return np.asarray(warp(best[1], best[2], best[3], im, Image.BICUBIC)).astype(np.float32)
def by_pair(kind, skin, state, base='idle'):
    a, b, t = load(kind + '_' + base), load(kind + '_' + skin), load(kind + '_' + state)
    b = align(a, b)
    m = (a[..., 3] > 250) & (b[..., 3] > 250)
    m = nd.binary_erosion(m, iterations=2)
    # Фуражку и цепочку в обучение не берём: их цвет не меняется
    la, lb_, lt = to_lab(a[..., :3]), to_lab(b[..., :3]), to_lab(t[..., :3])
    m &= keep_mask(kind, base, la) < .02
    wy = {'penguin': 16, 'dragon': 9, 'badger': 14, 'owl': 12, 'toucan': 14}.get(kind, 9)
    F, X, Y = feat(la, a[..., 3], m, wy), la[m], lb_[m]
    i = np.random.default_rng(3).choice(len(F), min(3200, len(F)), replace=False)
    F, D = F[i], (Y - X)[i].astype(np.float32)
    tm = t[..., 3] > 0
    G, Lt = feat(lt, t[..., 3], tm, wy), lt[tm]
    # Похожие точки считаем один раз: сдвиг цвета у них общий, а сам рисунок остаётся точным
    _, first, back = np.unique(np.round(G / 1.6).astype(np.int32), axis=0, return_index=True, return_inverse=True)
    G = G[first]; F2, out = (F ** 2).sum(1), np.empty((len(G), 3), np.float32)
    for s in range(0, len(G), 6000):
        g = G[s:s + 6000]
        d = np.maximum((g ** 2).sum(1)[:, None] + F2[None] - 2 * g @ F.T, 0)
        k = np.argpartition(d, 60, 1)[:, :60]
        dk = np.take_along_axis(d, k, 1)
        w = np.exp(-(dk - dk.min(1, keepdims=True)) / (120 if kind == 'shrimp' else 55)); w /= w.sum(1, keepdims=True)
        # Цвет, какого в покое не было (румянец, иней, слеза), остаётся своим
        far = np.clip(1 - (dk.min(1) - 120) / 480, 0, 1)[:, None]
        out[s:s + 6000] = (D[k] * w[..., None]).sum(1) * far
    lab = lt.copy(); lab[tm] = Lt + out[back.ravel()]
    # Снежинки, пар и облачко «z» — не питомец: их цвет не трогаем
    lbk, n = nd.label(tm); sz = nd.sum(tm, lbk, range(1, n + 1)); part = ~np.isin(lbk, 1 + np.where(sz > 9000)[0])
    if kind == 'owl' and state == 'cold':         # посиневшее от холода лицо — тоже
        f = nd.binary_opening((lt[..., 2] < 4) & (lt[..., 0] > 50) & (YY < 290) & ~part & tm, iterations=2)
        part |= nd.binary_fill_holes(nd.binary_closing(f, iterations=6)) & tm
    if kind == 'toucan' and state == 'hot':       # румянец
        part |= nd.binary_dilation((lt[..., 1] > 10) & (lt[..., 2] < 32) & (lt[..., 0] > 62) & (YY > 180) & tm, iterations=2)
    lab = np.where(nd.gaussian_filter(part.astype(np.float32), .6)[..., None] > .5, lt, lab)
    k = keep_mask(kind, state, lt)[..., None]
    lab = lab * (1 - k) + lt * k
    t[..., :3] = np.where(tm[..., None], to_rgb(lab), t[..., :3])
    return t

# ---------- краб: у части обликов другая поза ----------
# Краска переносится по частям тела: панцирь, брюшко, радужка — кривой «светлота
# обычного → цвет облика» по распределению светлот
EYES = {'idle': [(195, 206), (289, 205)], 'happy': [(195, 212), (288, 212)], 'sad': [(195, 192), (295, 192)], 'hot': [(193, 193), (291, 193)], 'cold': [], 'sleepy': [],
        'neon': [(195, 188), (290, 188)], 'sand': [(199, 235), (284, 235)], 'sunny': [(193, 197), (287, 197)], 'star': [(192, 224), (290, 224)], 'deep': [(194, 208), (286, 208)],
        'blue': [(195, 206), (289, 205)]}
BELLY = {'idle': (243, 408), 'happy': (244, 414), 'sad': (244, 394), 'hot': (244, 412), 'sleepy': (244, 415), 'neon': (243, 392), 'sand': (242, 422), 'sunny': (242, 418), 'star': (243, 418), 'deep': (242, 411), 'blue': (243, 408)}
DROPS = {'sad': [(302, 292, 15), (305, 214, 11)], 'hot': [(58, 243, 13), (146, 312, 13), (418, 209, 11), (424, 248, 13), (388, 265, 10), (340, 302, 13), (334, 336, 10)]}
TONGUE = {'happy': (242, 315, 25, 14), 'hot': (245, 319, 24, 11)}
def crab_parts(lab, al, name):
    L, ch, hue = lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1]))
    solid = al > 200
    eye = np.zeros_like(solid)
    for (x, y) in EYES[name]: eye |= np.hypot(XX - x, YY - y) < 26
    bx, by = BELLY[name]
    zone = (np.abs(XX - bx) < 74) & (YY > by - 70) & (YY < by + 10) & (((XX - bx) / 73) ** 2 + ((YY - by) / 68) ** 2 < 1.02)
    hat = (YY < 200) & (XX < 240) & (ch < 30)
    return L, ch, hue, solid, eye, zone, hat
def curve(lab, mask, n=24):
    v = lab[mask]; v = v[np.argsort(v[:, 0])]
    q = np.linspace(0, 1, n); idx = (q * (len(v) - 1)).astype(int)
    out = [v[max(0, i - len(v) // 40): i + len(v) // 40 + 1].mean(0) for i in idx]
    return q, np.array(out)
def crab_skin_curves(skin):
    a = load('crab_' + skin); lab = to_lab(a[..., :3])
    L, ch, hue, solid, eye, zone, hat = crab_parts(lab, a[..., 3], skin)
    solid = nd.binary_erosion(solid, iterations=5)
    if skin == 'deep': body = solid & ~eye & ~zone & ~hat & (L < 42) & (YY > 150)
    elif skin == 'star': body = solid & ~eye & ~zone & ~hat & (L < 50) & (YY > 150)
    elif skin in ('neon', 'blue'): body = solid & ~eye & ~zone & ~hat & (np.abs(XX - 243) < 118) & (YY > 240) & (YY < 395) & (ch > 24)
    else: body = solid & ~eye & ~zone & ~hat & (ch > 18) & (YY > 150)
    iris = np.zeros_like(solid)
    for (x, y) in EYES[skin]: iris |= np.hypot(XX - x, YY - y) < 15
    iris &= (L > 25) & (L < 80)
    tip = solid & (YY > 420) & ((XX < 120) | (XX > 360)) & ((lab[..., 1] > 40) if skin == 'neon' else (L > 74)) if skin in ('neon', 'blue') else None
    return dict(body=curve(lab, body), belly=curve(lab, zone & solid), iris=lab[iris].mean(0) if iris.any() else None, tip=curve(lab, tip) if tip is not None else None)
def by_curve(skin, state, src=None):
    t = load(src or 'crab_' + state); lab = to_lab(t[..., :3]); al = t[..., 3]
    L, ch, hue, solid, eye, zone, hat = crab_parts(lab, al, src.split('_')[1] if src else state)
    S = crab_skin_curves(skin)
    where = src.split('_')[1] if src else state
    anyp = al > 0
    # Глаз: белок и зрачок остаются, меняется радужка; веко и ободок — панцирь
    ex = np.zeros_like(solid); white = np.zeros_like(solid)
    for (x, y) in EYES[where]:
        d = np.hypot(XX - x, YY - y); ex |= d < 18.5; white |= (d < 26.5) & (ch < 24) & (L > 40)
    if state == 'sad':                            # веко закрывает верх глаза
        lid = nd.binary_opening(ex & (ch > 48) & (hue < 62) & (L > 34), iterations=2); ex &= ~lid
    ired = ex & anyp
    body = anyp & ~hat & ~white & ~ex
    body &= (ch > 14) | (YY > 230)
    # Пар, слёзы и облачко «z» — не краб
    lbk, n = nd.label(anyp); sz = nd.sum(anyp, lbk, range(1, n + 1)); body &= np.isin(lbk, 1 + np.where(sz > 9000)[0])
    for (x, y, q) in DROPS.get(where, []):        # слёзы и капли пота остаются каплями
        body &= ~nd.binary_dilation((np.hypot(XX - x, (YY - y) * .8) < q) & (lab[..., 2] < 22) & (L > 40), iterations=1)
    if where in ('happy', 'hot', 'sad'):          # рот и язык
        mx, my = {'happy': (242, 306), 'hot': (245, 310), 'sad': (244, 288)}[where]
        body &= ~nd.binary_fill_holes(nd.binary_dilation((np.abs(XX - mx) < 40) & (np.abs(YY - my) < 24) & ((L < 28) | ((L > 45) & (hue < 28) & (np.abs(XX - mx) < 26))), iterations=1))
    if where in TONGUE:
        mx, my, rx, ry = TONGUE[where]; body &= ((XX - mx) / rx) ** 2 + ((YY - my) / ry) ** 2 > 1
    # Брюшко: не жёсткой линией, а по цвету внутри его места
    bx, by = BELLY[where]
    near = (nd.binary_dilation(zone, iterations=3) | ((np.abs(XX - bx) < 74) & (YY > by - 14) & (YY < by + 14))) & body
    if where == 'sunny': bel = near & (hue < 68) & (YY > BELLY[where][1] - 66)
    else:
        m0 = np.median(hue[nd.binary_erosion(zone, iterations=14)]); b0 = np.median(hue[body & ~near]); bel = near & (hue > (m0 + b0) / 2)
    bel = nd.binary_fill_holes(nd.binary_opening(nd.binary_closing(bel, iterations=2), iterations=2)) & body
    dn = np.maximum.accumulate(bel, 0) & (YY < by + 13) & (np.abs(XX - bx) < 68 + (YY > by - 12) * -14)
    bel = (bel | dn) & body
    zs = nd.gaussian_filter(bel.astype(np.float32), 1.1)[..., None]
    def painted(fit, C, keep, gain=1):
        q0, c0 = curve(lab, fit & solid); q1, c1 = C
        q = np.interp(L, c0[:, 0], q0)
        b0 = np.stack([np.interp(q, q0, c0[:, i]) for i in range(3)], -1); b1 = np.stack([np.interp(q, q1, c1[:, i]) for i in range(3)], -1)
        # Блики светлее самого светлого тона — остаются бликами
        over = np.clip(L - c0[-1, 0], 0, 60)[..., None]
        r = b1 * np.array([gain, 1, 1]) + (lab - b0) * np.array([.75, keep, keep]); return np.where(over > 0, b1 + np.concatenate([over * .8, over * 0, over * 0], -1), r)
    fitb = body & ~near & ~hat
    P = painted(fitb, S['body'], .3) * (1 - zs) + painted(bel, S['belly'], .2, .86 if skin == 'deep' else 1) * zs
    bs = nd.gaussian_filter(body.astype(np.float32), .6)[..., None]
    out = P * bs + lab * (1 - bs)
    out[..., 1:] = np.where(nd.binary_dilation(white, iterations=2)[..., None] & ~ex[..., None] & (L > 55)[..., None], out[..., 1:] * .3, out[..., 1:])   # белок без рыжей каймы
    if S['iris'] is not None and ired.any():
        v = lab[ired]; k = np.clip(np.hypot(v[:, 1], v[:, 2]) / 40, 0, 1)[:, None] * np.clip((v[:, :1] - 6) / 20, 0, 1)
        out[ired] = np.concatenate([v[:, :1] * .9 + (S['iris'][0] - 30) * .25, S['iris'][None, 1:] * k], 1)
    zone = bel
    if S['tip'] is not None:                      # кончики клешней другого цвета
        y0, y1, xl = {'happy': (195, 225, 118), 'hot': (240, 268, 122), 'sleepy': (245, 272, 118), 'sad': (425, 395, 122)}[state]
        g = np.clip((y1 - YY) / (y1 - y0), 0, 1) * (((XX < xl) | (XX > 480 - xl)) & body)
        q1, c1 = S['tip']; tipc = np.array([np.interp(np.clip((lab[..., 0] - 30) / 45, 0, 1), q1, c1[:, i]) for i in range(3)]).transpose(1, 2, 0)
        out = out * (1 - g[..., None]) + tipc * g[..., None]
    if state == 'hot':
        h = .08 if skin in ('blue', 'deep') else .2; out = np.where(body[..., None], out * (1 - h) + lab * h, out)
    rgb = to_rgb(out)
    if skin == 'star' and state != 'sad':        # глаза-звёзды светятся
        for (x, y) in EYES[where]:
            d = np.hypot(XX - x, YY - y); lid = (body & (d < 24)) if state == 'sad' else np.zeros_like(body)
            g = (np.clip((25.5 - d) / 1.5, 0, 1) * ~lid)[..., None]
            glow = np.array([236, 253, 255]) * np.clip(1 - d / 40, 0, 1)[..., None] + np.array([120, 178, 250]) * np.clip(d / 40, 0, 1)[..., None]
            rgb = rgb * (1 - g) + glow * g
    if skin == 'deep':                           # глубинный: голубой отсвет по краю
        d = nd.distance_transform_edt(al > 120); g = (np.exp(-np.maximum(d - 1, 0) / 3.6) * .62 * (body | zone))[..., None]
        rgb = rgb * (1 - g) + np.array([120, 236, 240]) * g
    t[..., :3] = np.where(anyp[..., None], rgb, t[..., :3])
    return t

def stars(img, kind, state, seed):
    """звёздный облик: россыпь звёздочек по тёмному телу, как в покое"""
    rng = np.random.default_rng(seed); lab = to_lab(img[..., :3])
    dark = nd.binary_erosion((img[..., 3] > 250) & (lab[..., 0] < 46) & (lab[..., 2] < -12), iterations=5)
    ys, xs = np.where(dark)
    if len(ys) < 500: return img
    acc = np.zeros((480, 480), np.float32); pts = []
    for _ in range(900):
        i = rng.integers(len(ys)); y, x = ys[i], xs[i]
        if all((x - a) ** 2 + (y - b) ** 2 > 21 ** 2 for a, b in pts): pts.append((x, y))
        if len(pts) > 46: break
    for n, (x, y) in enumerate(pts):
        r = 1.1 + 1.1 * rng.random() if n % 6 else 2.4 + rng.random() * 1.2
        dx, dy = XX - x, YY - y
        acc = np.maximum(acc, np.exp(-(dx * dx + dy * dy) / (r * r)))
        if n % 6 == 0: acc = np.maximum(acc, .8 * np.exp(-np.abs(dx) / (r * 1.6) - np.abs(dy) * 1.7) + .8 * np.exp(-np.abs(dy) / (r * 1.6) - np.abs(dx) * 1.7))
    a = np.clip(acc, 0, 1)[..., None] * .92 * (img[..., 3:] > 0)
    img[..., :3] = img[..., :3] * (1 - a) + np.array([214, 238, 255]) * a
    return img

def chilled(kind, sad, bits):
    """«холодно» из грустной позы: съёжился, посинел; bits — картинка, с которой берём снежинки и дрожь"""
    rgb = sad[..., :3]
    if kind == 'penguin':                         # слеза в мороз ни к чему
        lab = to_lab(rgb); tear = np.hypot(XX - 310, (YY - 268) / 1.35) < 11
        src = (sad[..., 3] > 250) & ~nd.binary_dilation(tear, iterations=3) & (lab[..., 0] > np.percentile(lab[230:300, 270:330, 0], 40))
        idx = nd.distance_transform_edt(~src, return_distances=False, return_indices=True)
        fill = nd.gaussian_filter(rgb[idx[0], idx[1]], (3, 3, 0)); g = nd.gaussian_filter(tear.astype(np.float32), 1.2)[..., None]
        rgb = rgb * (1 - g) + fill * g
    L = to_lab(rgb)[..., 0]; ice = (L / 100)[..., None] * np.array([176, 214, 255]) + np.array([4, 12, 20])
    if kind == 'penguin': k = ((((XX - 248) / 74) ** 2 + ((YY - 240) / 56) ** 2 < 1) & (L > 55)).astype(np.float32) * .6
    else: k = np.clip(1.05 - (YY - 120) / 330, .3, .8) * np.clip((L - 14) / 30, 0, 1) * .8 * (sad[..., 3] > 0)
    if kind in ('dragon', 'shrimp'):              # очки остаются своими
        lab = to_lab(rgb); k = k * (YY > (140 if kind == 'dragon' else 0)) if kind == 'dragon' else k * ~((lab[..., 1] < -14) & (YY < 260))
    k = nd.gaussian_filter(k, 2.2)[..., None]; out = np.dstack([rgb * (1 - k) + ice * k, sad[..., 3]])
    lb, n = nd.label(bits[..., 3] > 16); sz = nd.sum(bits[..., 3] > 16, lb, range(1, n + 1)); small = np.isin(lb, 1 + np.where(sz < 4000)[0])
    return np.where(small[..., None] & (out[..., 3:] < 8), bits, out)

def make(kind, skin, state):
    if (kind == 'crab' and state == 'cold') or (kind == 'cham' and state in ('cold', 'hot')):
        return load(kind + '_' + state)           # краб синеет, а хамелеон меняет цвет целиком — в любом облике
    if kind == 'crab': r = by_curve(skin, state)
    elif state == 'cold' and kind in ('penguin', 'dragon', 'shrimp'): r = chilled(kind, by_pair(kind, skin, 'sad'), load(kind + '_cold'))
    else: r = by_pair(kind, skin, state)
    if skin == 'star': r = stars(r, kind, state, len(kind) * 7 + EMO.index(state))
    return r
def save(arr, name): Image.fromarray(arr.clip(0, 255).astype('uint8'), 'RGBA').save(OUT + name + ('.webp' if EXT == '.webp' else EXT), **({'quality': 86, 'method': 6, 'alpha_quality': 92} if EXT == '.webp' else {}))

if __name__ == '__main__':
    want = [a.split('_') for a in sys.argv[1:]] or [(k, s) for k, ss in SKINS.items() for s in ss.split()]
    for k, s in want:
        for e in EMO: save(make(k, s, e), k + '_' + s + '_' + e)
        print(k, s, flush=True)
