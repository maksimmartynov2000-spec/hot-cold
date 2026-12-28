# Заготовка соперника-зверя: голова, туловище до пояса, две лапы, глаза, брови, нос. Нужна только для портрета,
# поэтому ног нет, а хвост — у кого он виден. Сами звери — в w01.py и дальше, по файлу на мир
from kit import *

def paw(L1, L2, k=1., claw=.0):
    """Лапа с тремя пальцами и большим: s — от плеча к пальцам, l — к большому пальцу, z — к ладони"""
    X = L1 + L2; r = lambda *a: [x * k for x in a]
    def arm(p):
        a, b = r(.165, .145); c, e = r(.145, .112); d = smin(cap(p, V(0, 0, 0), V(L1, 0, 0), a, b), cap(p, V(L1, 0, 0), V(X - .09, 0, 0), c, e), .05); h = ell(p, V(X - .005, 0, .004), V(.135, .128, .100) * k)
        for q, w in ((V(.09, .062, .01), V(.145, .076, .018)), (V(.10, -.008, .01), V(.165, -.012, .02)), (V(.09, -.076, .01), V(.14, -.092, .018))): h = smin(h, cap(p, V(X, 0, 0) + q * k, V(X, 0, 0) + w * k, .052 * k, .046 * k), .026)
        return smin(d, smin(h, cap(p, V(X, 0, 0) + V(-.01, .10, .02) * k, V(X, 0, 0) + V(.055, .150, .035) * k, .052 * k, .044 * k), .035), .06)
    return arm

def flatear(c, r, deg, inner=.62, dz=.05):
    """Ухо-чашечка: c — центр, r — полуоси, deg — наклоны. Возвращает форму и вкладыш другого цвета"""
    c, r = V(*c), V(*r); ci = c + V(-.004, -.01, dz); ri = V(r[0] * inner, r[1] * inner, r[2] * .62)
    f = lambda q: smax(ell(rot(q, c, deg), c, r), -ell(rot(q, ci, deg), ci, ri * 1.12), .03)
    return f, lambda q: ell(rot(q, c, deg), c + V(0, -.006, dz * .10), V(r[0] * inner * 1.08, r[1] * inner * 1.08, r[2] * .34))

def beast(n, acc, head, eye, colors, hm=None, hf=.6, box=((-.86, .84, -.62), (.86, 2.1, .84)), torso=None, bm=None, bf=.8, bbox=((-.62, .0, -.56), (.62, 1.36, .62)), arms=(.375, .845, 0), L=(.30, .31), k=1., glove=None, pads=True,
          brow=None, nose=None, h=.026, extra=None, sink=.36, hard=(), eyaw=6, spots=None, **meta):
    """head — форма головы; eye — (x, y, r); hm — маски головы (тёмное, светлое); bm — туловища (тёмное, живот, розовое, светлое); hf, bf — длина меха; spots — светлые пятна на лапах: (s, l, z, радиус)"""
    s = Rig('foe-' + str(n), list(acc), **meta); no = lambda v: (-.3,) * 4; x, y, r = eye; E = seat(head, x, y, r, sink)
    BEL, CHS = torso or ((V(0, .465, .02), V(.505, .435, .425)), (V(0, .775, 0), V(.415, .31, .32))); body0 = lambda p: blend(.20, ell(p, *BEL), ell(p, *CHS), cap(p, V(0, .85, 0), V(0, 1.03, -.01), .25, .24)); body = (lambda p: extra(p, body0(p))) if extra else body0
    both = lambda p: np.minimum(head(p), body(p)); fur = hf if callable(hf) else lambda v: np.full(len(v), hf)
    s.skin(head, *box, h, s.head, hm or no, lambda v: fur(v) * step(.02, .07, ell(mirror(v), E, np.full(3, r + .004))), 1, both)
    s.skin(body, *bbox, .028, lambda v: near({s.hips: ell(v, V(0, .43, 0), V(.45, .36, .36)), s.chest: ell(v, V(0, .84, 0), V(.36, .27, .26))}, .045), bm or no, bf, 0, both)
    if arms:
        L1, L2 = L; X = L1 + L2; [s.arm(m, q, arms, V(.766, -.643, 0), L1, L2, [a * k for a in (.155, .150, .120, .055)]) for q, m in ((-1, 'L'), (1, 'R'))]; ds = lambda v, c, q: q * k - np.sqrt(((v - (V(X, 0, 0) + V(*c) * k)) ** 2).sum(-1))
        pad = lambda v: np.maximum(ds(v, (-.01, .0, .105), .062), np.max([ds(v, (.142, .076, .062), .032), ds(v, (.162, -.012, .064), .033), ds(v, (.138, -.092, .062), .032)], 0)) if pads else np.full(len(v), -.3)
        for i in (0, 1): s.limb(paw(L1, L2, k), (-.22, -.26, -.22), (X + .28, .28, .22), .023, i, lambda v: (-.3 if glove is None else (v[:, 0] - glove) * 3, -.3, pad(v), -.3 if spots is None else np.max([q - np.sqrt(((v - V(a, b, c)) ** 2).sum(-1)) for a, b, c, q in spots], 0) * 1.4), lambda v: (bf if not callable(bf) else .8) * (1 - .55 * step(X - .2, X, v[:, 0])) * (1 - .9 * step(-.02, .01, pad(v))))
    for q in (-1, 1):
        s.eye(E * V(q, 1, 1), r, s.head, q, yaw=q * eyaw)
        if brow: bx, by, bw, bt = brow; bz = seat(head, bx, by, 1e-3)[2] + .012; s.brow(q, (bx, by, bz), bw, bt)
    if nose: ny, nr = nose; nz = seat(head, 0, ny, 1e-3)[2]; v, nn, t, d = sphere(V(0, ny, nz + nr[2] * .15), V(*nr)); v[:, 0] *= 1 + 1.1 * (v[:, 1] - ny); s.T.add(v, nn, t, 1, (s.head, s.head, 1.))
    s.drops(((-.40, 1.70, .34), (.47, 1.62, .30), (.30, 1.80, .28), (-.27, 1.235, .575)))
    s.hard(s.hips, *BEL); s.hard(s.chest, *CHS); [s.hard(b if b is not None else s.head, *a) for b, *a in hard]; s.sdf = dict(head=head, body=body); s.E = E; s.colors = colors; s.on = lambda x, y: seat(head, x, y, 1e-3)
    return s

def leaf(c, d, up, l, w, bend=.25, n=9, e=1.):
    """Лист: от точки c в сторону d, лицом к up; e больше 1 — шире к кончику, как перо"""
    c, d, up = V(*c), flat(V(*d)), flat(V(*up)); sd = np.cross(d, up); t = np.linspace(0, 1, n); rows = []
    for u in np.linspace(1, -1, 7): rows.append([c + d * a * l + sd * u * w * np.sin(np.pi * min((a * .92 + .06) ** e, 1)) ** .8 + up * (bend * l * a * (1 - a) * 2 - .10 * w * (1 - abs(u))) for a in t])
    return sheet(rows)
