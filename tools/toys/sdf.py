# Объёмные питомцы: форма задаётся формулой (поле расстояний), отсюда — гладкая сетка,
# нормали, затенение в складках, границы цветов и привязка к костям.
#   python3 tools/toys/build.py badger    → tools/toys/badger.bin и badger.json
import json, struct, sys, os
import numpy as np

V = lambda *a: np.array(a, dtype=np.float64)
LOD = float(os.environ.get('TOY_LOD', 1))      # крупнее клетка — легче модель: для мелких карточек и быстрого старта
few = lambda n: n if LOD == 1 else max(6, int(round(n / LOD ** .8)))

def ell(p, c, r):
    q = (p - c) / r; k0 = np.sqrt((q * q).sum(-1)); k1 = np.sqrt(((q / r) ** 2).sum(-1))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)

def rot(p, c, deg):
    """Повернуть пространство вокруг точки c: углы x, y, z в градусах"""
    q = p - c
    for ax, a in zip((0, 1, 2), deg):
        if not a: continue
        a = np.radians(-a); i, j = [(1, 2), (2, 0), (0, 1)][ax]; s, k = np.sin(a), np.cos(a)
        qi, qj = q[..., i] * k - q[..., j] * s, q[..., i] * s + q[..., j] * k; q = q.copy(); q[..., i] = qi; q[..., j] = qj
    return q + c

def cap(p, a, b, ra, rb):
    ab = b - a; t = np.clip(((p - a) * ab).sum(-1) / (ab * ab).sum(), 0, 1)
    return np.sqrt(((p - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)

def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25

def smax(a, b, k): return -smin(-a, -b, k)
def blend(k, *d):
    r = d[0]
    for x in d[1:]: r = smin(r, x, k)
    return r
def mirror(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q
def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def grad(f, p, e=2e-3):
    g = np.stack([f(p + d) - f(p - d) for d in np.eye(3) * e], -1); return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

def mesh(f, lo, hi, h):
    """Сетка «surface nets»: по точке на клетку, через которую проходит поверхность"""
    h = h * LOD; n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); D = np.concatenate([f(P[i:i + 8]) for i in range(0, n[0], 8)])
    S = D < 0; m = n - 1; cnt = np.zeros(m, int); pos = np.zeros((*m, 3))
    E = [((i, j, k), a) for a in range(3) for i in (0, 1) for j in (0, 1) for k in (0, 1) if (i, j, k)[a] == 0]
    sl = lambda c: tuple(slice(c[i], c[i] + m[i]) for i in range(3))
    for c, a in E:
        d = list(c); d[a] = 1; A, B = D[sl(c)], D[sl(d)]; x = (A < 0) != (B < 0); t = np.where(x, A / np.where(x, A - B, 1), 0)
        o = np.array(c, float) + 0; q = np.broadcast_to(o, (*m, 3)).copy(); q[..., a] += t; pos += q * x[..., None]; cnt += x
    idx = -np.ones(m, int); on = cnt > 0; idx[on] = np.arange(on.sum()); cell = np.argwhere(on)
    v = lo + h * (cell + pos[on] / cnt[on][:, None]); tri = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; s0 = [slice(None)] * 3; s1 = [slice(None)] * 3; s0[a] = slice(0, -1); s1[a] = slice(1, None)
        A, B = S[tuple(s0)], S[tuple(s1)]
        for flip, X in ((0, A & ~B), (1, ~A & B)):
            e = np.argwhere(X); e = e[(e[:, b] > 0) & (e[:, c] > 0) & (e[:, b] < m[b]) & (e[:, c] < m[c])]
            def at(db, dc): q = e.copy(); q[:, b] -= db; q[:, c] -= dc; return idx[q[:, 0], q[:, 1], q[:, 2]]
            q = [at(1, 1), at(0, 1), at(0, 0), at(1, 0)]; q = q[::-1] if flip else q
            tri += [np.stack([q[0], q[1], q[2]], -1), np.stack([q[0], q[2], q[3]], -1)]
    for _ in range(3):                                     # точно на поверхность
        d = f(v); v = v - d[:, None] * grad(f, v)
    return v, np.concatenate(tri)

def shade(f, v, n, reach=.34):
    """Затенение в складках: насколько поле «зажато» вокруг точки"""
    rng = np.random.default_rng(3); k = 40; i = np.arange(k) + .5; ph = np.arccos(1 - i / k * .95); th = np.pi * (1 + 5 ** .5) * i
    dirs = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1)
    up = np.where(np.abs(n[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); tx = np.cross(up, n); tx /= np.linalg.norm(tx, axis=-1, keepdims=True); ty = np.cross(n, tx); occ = np.zeros(len(v)); ws = 0
    for d in dirs:
        w = d[2]; ray = tx * d[0] + ty * d[1] + n * d[2]; free = np.ones(len(v))
        for r in (.03, .08, .16, reach): free = np.minimum(free, np.clip(f(v + n * .012 + ray * r) / (r * .55), 0, 1))
        occ += free * w; ws += w
    return occ / ws

# Готовые куски: шар, кольцо, трубка — нормали точные
def sphere(c, r, nu=36, nv=24):
    nu, nv = few(nu), few(nv); u = np.linspace(0, 2 * np.pi, nu + 1); w = np.linspace(0, np.pi, nv + 1); U, W = np.meshgrid(u, w); d = np.stack([np.sin(W) * np.sin(U), np.cos(W), np.sin(W) * np.cos(U)], -1).reshape(-1, 3)
    n = d / np.array(r); n /= np.linalg.norm(n, axis=-1, keepdims=True); return d * r + c, n, grid(nu, nv), d
def grid(nu, nv, flip=False):
    a = (np.arange(nv)[:, None] * (nu + 1) + np.arange(nu)).ravel(); b = a + 1; c = a + nu + 1; d = c + 1
    t = np.concatenate([np.stack([a, c, b], -1), np.stack([b, c, d], -1)]); return t[:, ::-1] if flip else t
def tube(pts, r, nu=10, closed=False):
    P = np.array(pts, float); m = len(P); T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=-1, keepdims=True)
    N = np.zeros_like(P); k = V(0, 0, 1) if abs(T[0][2]) < .9 else V(0, 1, 0); N[0] = np.cross(T[0], np.cross(k, T[0])); N[0] /= np.linalg.norm(N[0])
    for i in range(1, m): x = N[i - 1] - T[i] * (N[i - 1] @ T[i]); N[i] = x / np.linalg.norm(x)
    B = np.cross(T, N); a = np.linspace(0, 2 * np.pi, nu + 1); R = np.broadcast_to(np.asarray(r, float), (m,)); n = np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None]
    v = P[:, None] + n * R[:, None, None]
    if closed: v = np.concatenate([v, v[:1]]); n = np.concatenate([n, n[:1]]); m += 1
    return v.reshape(-1, 3), n.reshape(-1, 3), grid(nu, m - 1)[:, ::-1]

class Toy:
    """Копит куски сетки и пишет их одним файлом: 20 байт на вершину"""
    def __init__(s): s.p, s.n, s.ao, s.m, s.b, s.mat, s.t, s.c = [], [], [], [], [], [], [], 0
    def add(s, v, n, t, mat, bones, ao=None, masks=None, fur=None):
        k = len(v); b0, b1, w = (np.full(k, x) if np.isscalar(x) else x for x in bones); s.p.append(v); s.n.append(n); s.ao.append(np.ones(k) if ao is None else ao)
        s.m.append(np.zeros((k, 4)) if masks is None else np.broadcast_to(masks, (k, 4))); s.b.append(np.stack([b0, b1, w * 255, (np.zeros(k) if fur is None else fur) * 255], -1)); s.mat.append(np.full(k, mat)); s.t.append(t + s.c); s.c += k
    def save(s, name, meta):
        p, n, ao, m, b, mat, t = (np.concatenate(x) for x in (s.p, s.n, s.ao, s.m, s.b, s.mat, s.t)); k = len(p); sc = max(2.2, float(np.abs(p).max()) * 1.001)
        # Порядок треугольников — по материалу: мех рисуется отдельно, стёкла последними
        o = np.argsort(mat[t[:, 0]] % 16, kind='stable'); t = t[o]; mt = mat[t[:, 0]] % 16; ranges = {int(x): [int(np.argmax(mt == x)) * 3, int((mt == x).sum()) * 3] for x in np.unique(mt)}
        buf = np.zeros(k, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('m', 'i1', 4), ('b', 'u1', 4)]); buf['p'][:, :3] = np.round(p / sc * 32767); buf['p'][:, 3] = mat
        buf['n'][:, :3] = np.round(n * 127); buf['n'][:, 3] = np.round(ao * 127); buf['m'] = np.round(np.clip(m, -1, 1) * 127); buf['b'] = np.clip(np.round(b), 0, 255)
        here = os.path.dirname(os.path.abspath(__file__)); big = k > 65535
        with open(os.path.join(here, name + '.bin'), 'wb') as f: f.write(buf.tobytes()); f.write(t.astype('<u4' if big else '<u2').tobytes())
        meta.update(verts=k, index=int(t.size), wide=big, scale=sc, ranges=ranges); json.dump(meta, open(os.path.join(here, name + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        print(name, 'вершин', k, 'треугольников', len(t), 'байт', k * 20 + t.size * (4 if big else 2), ranges)
