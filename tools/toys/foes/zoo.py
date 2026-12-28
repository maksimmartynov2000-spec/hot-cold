# Конструктор соперников: семейства (звери, копытные, птицы, рыбы, ящеры, насекомые, люди) и узоры.
# Соперник — несколько строк: заготовка, уши, цвета, пятна, вещи из wear.py, поза. Поза и кадр едут вместе с моделью.
#   Узоры D (тёмное), L (светлое) на голове и BD, BL на туловище — списки пятен, x всегда «в обе стороны»:
#   (x, y, rx, ry) — овал; ('s', x0, y0, x1, y1, w) — мазок; ('d', x, y, r) — точка; ('c', y, k) — всё выше линии y + k·x; ('u', y, k) — всё ниже;
#   ('b', z) — затылок; ('ear',) — уши целиком; ('back',) — уши сзади; ('tip', y) — кончики ушей; ('m', w, y0, y1) — полоса посередине; функция от точек
from foes.props import *
from kit import sheet as _sheet

PAL = dict(steel='#aab4c4', gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', tooth='#fffaf0', tongue='#e2445c', blush='#ff8f78', nose='#2a1c18', whisk='#fffdf6')
class Acc(list):
    """Палитра вещей: цвет появляется в ней сам, когда понадобился; в шейдере мест — 14"""
    def index(s, c):
        if c not in s: s.append(c)
        if len(s) > 14: raise SystemExit('цветов у вещей больше 14: ' + ' '.join(s))
        return list.index(s, c)
def shade_(c, k):
    """Цвет темнее (k < 0) или светлее"""
    r = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; return '#' + ''.join('%02x' % int(round(x * (1 + k) if k < 0 else x + (255 - x) * k)) for x in r)

# --- поза: слова через пробел
FACE = dict(smile=dict(mouth=1, cheek=.5, lid=.90, brow=.3), grin=dict(open=.45, mouth=1, cheek=.6, lid=.92, brow=.4), laugh=dict(open=.75, mouth=1, cheek=.7, lid=.90, brow=.6), sly=dict(mouth=1, cheek=.4, lid=.72, brow=.1, browT=-13), proud=dict(mouth=.9, cheek=.4, lid=.80, brow=.1, browT=-10), calm=dict(mouth=.7, cheek=.4, lid=.86, brow=.2),
            sleepy=dict(mouth=.7, cheek=.5, lid=.42, brow=.2), dream=dict(mouth=.9, cheek=.6, lid=0, brow=.3), shy=dict(mouth=.8, cheek=.4, blush=1.0, lid=.94, brow=.7, browT=12), grump=dict(mouth=-.35, cheek=.1, lid=.74, lidT=.14, brow=-.5, browT=-16), wow=dict(open=.5, mouth=.4, cheek=.3, lid=1, brow=.95, pupil=.5), fierce=dict(open=.4, mouth=1, cheek=.5, lid=.82, brow=-.2, browT=-18), sad=dict(mouth=-.4, lid=.8, lidT=-.15, brow=.4, browT=18),
            tl=dict(hdZ=5), tr=dict(hdZ=-5), ql=dict(hdY=-10), qr=dict(hdY=10), hl=dict(hdY=-26), hr=dict(hdY=26), gl=dict(gx=-.4), gr=dict(gx=.4), up_=dict(hdX=-6), blush=dict(blush=.95), yl=dict(yaw=-24, gx=.35), yr=dict(yaw=24, gx=-.35), yl3=dict(yaw=-38, gx=.5), yr3=dict(yaw=38, gx=-.5))
def hand(S, x, y, z, palm=None, elbow=None): o = {S + 'X': x, S + 'Y': y, S + 'Z': z}; o.update({S + 'P' + a: v for a, v in zip('XYZ', palm)} if palm else {}); o.update({S + 'E' + a: v for a, v in zip('XYZ', elbow)} if elbow else {}); return o
HANDS = dict(down=lambda S: hand(S, .60, .34, .22), two=lambda S: hand(S, .17, .67, .58), hug=lambda S: hand(S, .13, .60, .62), grip=lambda S: hand(S, .62, .78, .46), low=lambda S: hand(S, .62, .56, .44), wave=lambda S: hand(S, .64, .98, .40, (0, .3, 1), (.2, -.4, .9)), up=lambda S: hand(S, .78, 1.22, .32, (0, .2, 1), (.4, -.6, .6)), chest=lambda S: hand(S, .22, .72, .52), hip=lambda S: hand(S, .52, .46, .30), wide=lambda S: hand(S, .84, .82, .30, (0, .3, 1)))
def pose(words, **o):
    """«grin tl L:grip R:down»: лицо, наклоны, лапы; L — левая на картинке. Без L: и R: слово из HANDS — обеим"""
    p = dict(HANDS['down']('L'), **HANDS['down']('R'))
    for w in words.split():
        if w[:2] in ('L:', 'R:'): p.update(HANDS[w[2:]](w[0]))
        elif w in HANDS: [p.update(HANDS[w](S)) for S in 'LR']
        else: p.update(FACE[w])
    p.update(o); return p

# --- узоры
def paint(E, v, ear=None, front=.03, top=1.45):
    q, y, z = ab(v); o = np.full(len(v), -.3); e = None if ear is None else (ear(mirror(v)) < .018) & (y > top); sp = o.copy()
    for a in E or ():
        if callable(a): d = a(v)
        elif a[0] == 's': d = np.where(z > front, strokes(q, y, [a[1:]]), -.3)
        elif a[0] == 'd': d = np.where(z > front, dots(q, y, [a[1:]]), -.3)
        elif a[0] == 'c': d = (y - a[1] - (a[2] if len(a) > 2 else 0) * q) * .9
        elif a[0] == 'u': d = (a[1] + (a[2] if len(a) > 2 else 0) * q - y) * .9
        elif a[0] == 'b': d = (a[1] - z) * .9
        elif a[0] == 'm': d = np.where(z > front - 9 * (len(a) > 4), np.minimum(a[1] - q, np.minimum(y - a[2], a[3] - y)) * 1.4, -.3)
        elif a[0] in ('ear', 'back', 'tip'):
            if e is not None: sp = np.where(e, np.maximum(sp, .3 if a[0] == 'ear' else (-.02 - z) * 3 if a[0] == 'back' else (y - a[1]) * 1.2), sp)
            continue
        else: d = np.where(z > front, disc2(q, y, a[:2], a[2:4]) * min(a[2:4]) * 1.3, -.3)
        o = smax(o, np.clip(d, -.3, .3), .02)
    return o if e is None else np.where(e, sp, o)
def spots(n, r, C=(0, 1.42, -.03), R=(.50, .44, .44), seed=3, ok=None, var=.4, sq=(1, 1, 1)):
    """Россыпь пятен по голове или туловищу"""
    P = spread(n, C, R, seed, ok); g = np.random.default_rng(seed).uniform(1 - var, 1 + var, len(P)) * r; return lambda v: np.max([k - np.sqrt((((v - c) * V(*sq)) ** 2).sum(1)) for c, k in zip(P, g)], 0) * 5.
behind = lambda P: ~((P[:, 2] > .0) & (np.abs(P[:, 0]) < .42) & (P[:, 1] < 1.60) & (P[:, 1] > .95))
BODYC = dict(C=(0, .62, .0), R=(.50, .52, .43))
def stripes(k=26, amp=.6, w=.0, y0=-9, y1=9, side=0.): return lambda v: np.where((v[:, 1] > y0) & (v[:, 1] < y1) & (np.abs(v[:, 0]) > side), (np.sin(v[:, 1] * k + amp * np.sin(np.abs(v[:, 0]) * 7)) - w) * .10, -.3)

# --- форма
def span(f, lo=(-1.7, -.12, -1.3), hi=(1.7, 2.7, 1.3), h=.075):
    """Границы формы: чтобы сетка ничего не обрезала и не считала пустоту"""
    ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]; D = f(np.stack(np.meshgrid(*ax, indexing='ij'), -1)); I = np.argwhere(D < h * .95)
    if not len(I): raise SystemExit('пустая форма')
    return V(*lo) + I.min(0) * h - h * .8, V(*lo) + I.max(0) * h + h * .8
def E6(a): return V(*a[:3]), V(*a[3:6])

# Уши: (форма, вкладыш). Числа — центр, полуоси, наклон
def ears(kind, x=None, y=None, k=1., tilt=None, w=1.):
    if kind is None: return None, None
    if kind in ('round', 'small', 'mouse', 'bat', 'side', 'long', 'oval'):
        c, r, t, inn = dict(round=((.425, 1.765, -.05), (.170, .165, .085), (0, 12, -24), .64), small=((.405, 1.735, -.05), (.115, .110, .065), (0, 12, -26), .60), oval=((.400, 1.790, -.05), (.150, .205, .078), (-4, 14, -18), .62), mouse=((.480, 1.800, -.08), (.265, .265, .080), (0, 12, -26), .74), bat=((.420, 1.900, -.06), (.215, .360, .085), (-4, 14, -20), .72), side=((.545, 1.560, -.08), (.215, .110, .070), (6, -8, 18), .64), long=((.262, 1.950, -.06), (.128, .355, .070), (-6, 10, -17), .66))[kind]
        c = V(x or c[0], y or c[1], c[2]); r = V(r[0] * k * w, r[1] * k, r[2] * (.6 + .4 * k)); return flatear(c, r, t if tilt is None else tilt, inn)
    if kind == 'point':
        c = V(x or .390, y or 1.780, -.04); t = tilt or (-4, 14, -18); S = V(1, 1, 1.6); f = lambda q: smax(chain(rot(q, c, t) * S, [c * S + V(-.01, -.13, 0) * k, c * S + V(0, .06, 0) * k, c * S + V(.010, .27, 0) * k], [.190 * k * w, .125 * k * w, .020], .06), -ell(rot(q, c, t), c + V(-.004, -.03 * k, .100), V(.100 * w, .185, .068) * k), .03); return f, lambda q: ell(rot(q, c, t), c + V(0, -.03 * k, .036), V(.102 * w, .185, .035) * k)
    if kind == 'flop':
        P = [V(.34, 1.74, -.03), V(.53, 1.70, .02), V(.62, 1.50, .07), V(.60, 1.28 - .10 * (k - 1) * 3, .10)]; R = [.095, .125 * w, .150 * w, .110 * w]; S = V(1, 1, 1.75); return (lambda q: chain(q * S, [p * S for p in P], R, .06) * .8), None
    if kind == 'semi':       # стоячее ухо с загнутым кончиком
        c = V(x or .400, y or 1.760, -.04); S = V(1, 1, 1.6); P = [c + V(-.02, -.12, 0), c + V(.03, .08, .0), c + V(.10, .19, .06), c + V(.17, .10, .15)]; return (lambda q: chain(q * S, [p * S for p in P], [.170 * k, .130 * k, .095 * k, .035], .05) * .8), None
    raise KeyError(kind)

# Заготовки голов: череп, челюсть, добавки (x, y, z, rx, ry, rz, слияние), глаз, нос, рот, щёки, брови
KIND = dict(
    cat=dict(sk=(0, 1.40, 0, .520, .440, .440), jaw=(0, 1.20, .06, .525, .250, .410), add=[(.098, 1.128, .405, .150, .115, .150, .06), (0, 1.035, .345, .130, .080, .130, .07), (0, 1.260, .350, .120, .130, .170, .10)], eye=(.215, 1.365, .132), nose=(1.222, (.066, .046, .044)), mouth=[1.052, .34, 1.17, .95, 1], cheek=[.38, 1.13, .10, .07], cheekUp=[.31, 1.07, .16, .10], muz=[(.10, 1.105, .215, .135), (0, 1.02, .21, .10)]),
    dog=dict(sk=(0, 1.40, 0, .500, .440, .440), jaw=(0, 1.20, .05, .455, .250, .400), add=[(0, 1.165, .400, .215, .150, .245, .11), (0, 1.055, .330, .185, .090, .175, .08)], eye=(.210, 1.385, .124), nose=(1.250, (.092, .066, .060)), mouth=[1.072, .34, 1.22, 1.0, 1], cheek=[.38, 1.13, .10, .07], cheekUp=[.31, 1.07, .16, .10], muz=[(0, 1.15, .235, .165), (0, 1.03, .20, .10)]),
    fox=dict(sk=(0, 1.38, 0, .510, .430, .430), jaw=(0, 1.19, .05, .450, .230, .385), add=[(0, 1.150, .410, .165, .120, .245, .11), (0, 1.060, .310, .160, .085, .170, .08), (.420, 1.150, .00, .200, .130, .150, .12)], eye=(.213, 1.370, .132), nose=(1.212, (.070, .052, .050)), mouth=[1.075, .34, 1.18, .92, 1], cheek=[.40, 1.12, .10, .07], cheekUp=[.32, 1.07, .16, .10], muz=[(.24, 1.12, .24, .16), (0, 1.08, .20, .14)]),
    lemur=dict(sk=(0, 1.39, 0, .490, .430, .420), jaw=(0, 1.19, .05, .420, .240, .370), add=[(0, 1.160, .365, .150, .115, .200, .10), (0, 1.070, .300, .140, .080, .150, .07)], eye=(.205, 1.370, .138), nose=(1.212, (.056, .044, .044)), mouth=[1.080, .32, 1.17, .85, 1], cheek=[.34, 1.12, .10, .07], cheekUp=[.29, 1.07, .15, .10], muz=[(0, 1.12, .20, .15)]),
    bear=dict(sk=(0, 1.40, -.01, .570, .470, .470), jaw=(0, 1.20, .04, .580, .280, .430), add=[(0, 1.160, .390, .235, .165, .205, .10), (0, 1.055, .330, .190, .100, .170, .08)], eye=(.222, 1.375, .118), nose=(1.255, (.096, .068, .058)), mouth=[1.085, .34, 1.235, 1.0, 1], cheek=[.42, 1.16, .11, .08], cheekUp=[.34, 1.09, .17, .10], muz=[(0, 1.135, .28, .195)], torso=((V(0, .465, .02), V(.560, .470, .440)), (V(0, .790, 0), V(.470, .33, .34)))),
    rod=dict(sk=(0, 1.39, 0, .480, .435, .425), jaw=(0, 1.19, .05, .490, .245, .395), add=[(0, 1.180, .370, .190, .130, .190, .10), (.255, 1.150, .220, .200, .160, .210, .09)], eye=(.215, 1.390, .128), nose=(1.250, (.054, .042, .040)), mouth=[1.120, .34, 1.22, .88, 1], cheek=[.38, 1.15, .12, .08], cheekUp=[.33, 1.10, .17, .11], muz=[(.12, 1.14, .24, .16), (0, 1.09, .22, .13)]),
    seal=dict(sk=(0, 1.40, 0, .520, .455, .450), jaw=(0, 1.20, .05, .520, .270, .420), add=[(.115, 1.160, .400, .175, .135, .165, .06), (0, 1.050, .350, .150, .090, .140, .07)], eye=(.225, 1.390, .136), nose=(1.262, (.080, .056, .050)), mouth=[1.078, .34, 1.20, .95, 1], cheek=[.40, 1.17, .10, .07], cheekUp=[.34, 1.10, .16, .10], muz=[(.12, 1.150, .20, .15)]),
    pig=dict(sk=(0, 1.40, 0, .520, .450, .440), jaw=(0, 1.19, .05, .530, .270, .420), add=[(0, 1.205, .420, .195, .150, .150, .06), (0, 1.055, .330, .200, .100, .170, .08)], eye=(.225, 1.395, .118), nose=None, mouth=[1.045, .34, 1.10, 1.05, 0], cheek=[.40, 1.16, .11, .08], cheekUp=[.33, 1.09, .16, .10], muz=[(0, 1.20, .20, .15)]),
    prim=dict(sk=(0, 1.40, 0, .480, .440, .420), jaw=(0, 1.19, .05, .430, .250, .370), add=[(0, 1.130, .280, .300, .180, .235, .09)], eye=(.180, 1.375, .118), nose=(1.225, (.050, .034, .034)), mouth=[1.080, .32, 1.14, 1.25, 0], cheek=[.32, 1.17, .10, .07], cheekUp=[.28, 1.11, .15, .09], muz=[(0, 1.12, .33, .19)]),
    shrew=dict(sk=(0, 1.39, .0, .490, .430, .430), jaw=(0, 1.19, .05, .470, .240, .380), add=[(0, 1.180, .380, .185, .135, .220, .12), (0, 1.215, .590, .090, .078, .150, .09)], eye=(.205, 1.385, .120), nose=(1.225, (.060, .050, .048)), mouth=[1.090, .34, 1.17, .85, 1], cheek=[.36, 1.14, .10, .07], cheekUp=[.30, 1.09, .16, .10], muz=[(0, 1.13, .26, .16)]),
    hoof=dict(sk=(0, 1.42, -.01, .455, .410, .410), jaw=(0, 1.22, .06, .395, .250, .360), add=[(0, 1.085, .300, .262, .185, .255, .13)], eye=(.215, 1.405, .122), nose=None, mouth=[.990, .34, 1.065, 1.0, 0], cheek=[.34, 1.24, .10, .07], cheekUp=[.28, 1.15, .15, .09], muz=[(0, 1.080, .300, .185)], nos=(.100, 1.135, .036)),
    egg=dict(sk=(0, 1.36, 0, .520, .480, .450), jaw=(0, 1.16, .03, .500, .280, .410), add=[], eye=(.200, 1.360, .126), nose=None, mouth=[1.120, .28, 1.17, 1.05, 0], cheek=[.34, 1.17, .10, .07], cheekUp=[.30, 1.11, .15, .09], muz=[]))

# Хвосты: точки и толщина; справа от туловища. Число — доля, с которой начинается кончик
TAIL = dict(plume=([(.10, .25, -.30), (.45, .24, -.36), (.74, .44, -.34), (.86, .76, -.32), (.92, 1.06, -.32)], [.11, .20, .240, .16, .03], .62), curl=([(.10, .20, -.30), (.42, .30, -.40), (.68, .62, -.42), (.74, 1.05, -.42), (.68, 1.42, -.42), (.84, 1.70, -.40), (1.0, 1.56, -.36)], [.12, .20, .27, .255, .22, .19, .11], .70), thin=([(.10, .22, -.28), (.50, .24, -.34), (.82, .42, -.32), (.88, .78, -.28), (.76, 1.02, -.26), (.90, 1.24, -.24)], [.060, .052, .044, .036, .028, .012], .80), rope=([(.12, .20, -.30), (.52, .22, -.36), (.84, .50, -.36), (.90, .94, -.36), (.76, 1.34, -.34), (.92, 1.62, -.32)], [.120, .118, .115, .110, .105, .090], .72), stub=([(.20, .34, -.34), (.52, .40, -.40), (.68, .52, -.40)], [.16, .17, .13], .5), flag=([(.12, .30, -.30), (.52, .40, -.36), (.72, .74, -.36), (.66, 1.04, -.34), (.50, 1.10, -.32)], [.11, .15, .17, .14, .05], .66))
def _tail(t, side=1, k=1.):
    P, R, k0 = TAIL[t] if isinstance(t, str) else t; n = 18; C = curve([(x * side, y, z) for x, y, z in P], n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), np.array(R) * k); D = curve(C, 80); return (lambda p: chain(p, C, r, .04)), (lambda v: np.sqrt(((v[:, None] - D[None]) ** 2).sum(-1)).argmin(1) / 79), k0

def finish(s, shot, gear, colors, **c):
    """Вещи, палитра, кадр. shot: p — поза, low — где кончается бюст, x и k — поправки сдвига и крупности, full — показать целиком"""
    for g in gear: g(s)
    shot.update(getattr(s, 'more', {})); s.meta['shot'] = shot; pal = dict(PAL, **c); base = colors['base']; pal.update(dict(lid=base, brow=shade_(colors.get('dark', base), -.25), dark=shade_(base, -.35), light=shade_(base, .6), belly=colors.get('light', shade_(base, .6)), pink='#d98f80', iris='#6b3f1a', ear='#eaa79a'), **colors); pal.update({a: a for a in s.acc if a[0] == '#'}); return s.save(pal, {'lava': dict(cracks=1), 'speck': dict(spots=1)} if shot.get('look') else None)

def head_(K, ear, tufts=(), extra=None, wide=1.):
    SK, JAW = E6(K['sk']), E6(K['jaw']); SK, JAW = (SK[0], SK[1] * V(wide, 1, 1)), (JAW[0], JAW[1] * V(wide, 1, 1)); A = [(V(*a[:3]), V(*a[3:6]), a[6]) for a in K['add']]; T = [(V(*a[:3]), V(*a[3:6]), a[6], a[7]) for a in tufts]
    def f(p):
        q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .16)
        for c, r, k in A: d = smin(d, ell(q, c, r), k)
        for a, b, r0, r1 in T: d = smin(d, cap(p, a, b, r0, r1), .05)
        if extra: d = extra(p, d)
        return smin(d, ear(q), .045) if ear else d
    return f, SK, (lambda p: np.min([cap(p, a, b, r0, r1) for a, b, r0, r1 in T], 0)) if T else None
TUFT = [(-.05, 1.74, .10, -.15, 1.92, .20, .085, .016), (.01, 1.76, .10, .02, 1.96, .22, .085, .016), (.06, 1.74, .10, .17, 1.90, .20, .080, .016)]
FRINGE = [(-.10, 1.80, .10, -.24, 1.62, .36, .100, .024), (.0, 1.82, .10, -.05, 1.60, .42, .105, .026), (.10, 1.80, .10, .16, 1.61, .39, .100, .024)]

def mam(n, kind, ear, col, D=(), L='muz', BD=(), BL='bib', gear=(), shot='smile', tail=None, tufts=(), tuftdark=False, tside=1, taild=(), taill=(), tk=1., whisk=False, wide=1., hf=None, bf=None, eye=None, extra=None, body=None, low=.44, sx=0, sk=1., p=None, acc=(), full=False, arms=(.375, .845, 0), box=None, inner=True, lash=0, **k):
    """Зверь: kind — из KIND, ear — слово или (слово, правки), taild и taill — участки хвоста (от, до) тёмные и светлые"""
    K = dict(KIND[kind]); f, inn = ears(ear) if not isinstance(ear, tuple) else ears(ear[0], **ear[1]); head, SK, tf = head_(K, f, tufts, extra, wide); base = head
    lo, hi = span(head); L = K['muz'] if L == 'muz' else list(L); tl = _tail(tail, tside, tk) if tail else None
    def hm(v):
        d, l = paint(D, v, f), paint(L, v, f)
        if tf is not None: t = tf(v) < .02; d = np.where(t, .3 if tuftdark else -.3, d); l = np.where(t, -.3, l)
        return d, l, -.3, -.3
    BL = [(0, .52, .33, .42)] if BL == 'bib' else list(BL or ())
    def bm(v):
        d, l = paint(BD, v, front=.0), paint(BL, v, front=.02); w = np.full(len(v), -.3)
        if tl:
            on = tl[0](v) < .03; u = tl[1](v); R = lambda Q: np.max([np.minimum(u - a, b - u) for a, b in Q], 0) * 2.5 if len(Q) else np.full(len(v), -.3)
            d = np.where(on, R(taild) if not callable(taild) else taild(v), d); l = np.where(on, R(taill), l)
        return d, l, -.3, w
    ex = (lambda p, d: np.minimum(smin(d, body(p), .08) if body else d, tl[0](p)) if tl else smin(d, body(p), .08)) if tl or body else None; tor = k.pop('torso', K.get('torso')) or ((V(0, .465, .02), V(.505, .435, .425)), (V(0, .775, 0), V(.415, .31, .32)))
    g0 = lambda p: (lambda d: ex(p, d) if ex else d)(blend(.20, ell(p, *tor[0]), ell(p, *tor[1]), cap(p, V(0, .85, 0), V(0, 1.03, -.01), .25, .24))); blo, bhi = span(g0)
    hf0 = hf if hf is not None else .62; hfn = hf0 if callable(hf0) else (lambda v: hf0 * (1 - .5 * step(.12, .42, v[:, 2])) * (1 - .55 * (np.zeros(len(v)) if f is None else step(.05, -.02, f(mirror(v))))))
    s = beast(n, ['ear', 'whisk', *acc], head, eye or K['eye'], 0, hm, hfn, box=(lo, hi), torso=tor, bm=bm, bf=(lambda v: np.where(tl[0](v) < .03, 1., .7 if bf is None else bf)) if tl and tail not in ('thin',) else (.7 if bf is None else bf), bbox=(blo, bhi), extra=ex, arms=arms, **dict(dict(nose=K['nose'], mouth=K['mouth'], cheek=K['cheek'], cheekUp=K['cheekUp'], brow=((eye or K['eye'])[0] + .010, (eye or K['eye'])[1] + .205, .072, .021), pads=False), **k))
    s.acc = Acc(s.acc); s.SK = SK; s.eyeR = (eye or K['eye'])[2]; s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d); s.K = K
    if inn and inner: a, b = span(inn, lo=(.05, 1.2, -.6), hi=(1.3, 2.7, .6), h=.05); earplate(s, inn, a, b)
    if 'nos' in K:
        x, y, r = K['nos']
        for m in (-1, 1): z = s.on(x, y)[2]; c = V(m * x, y, z + .002); s.put(move(sphere(c, V(r, r * .72, r * .45), 16, 10), c, (0, m * 24, m * 28)), 'nos', s.head, .15)
    if kind == 'pig':
        for m in (-1, 1): z = s.on(.070, 1.215)[2]; s.put(sphere((m * .070, 1.215, z), V(.030, .046, .016), 16, 10), 'nos', s.head, .15)
    if whisk: whiskers(s, .17, K['nose'][0] - .09 if K['nose'] else 1.13, l=.30)
    if lash: lashes(s, (eye or K['eye'])[2], l=lash)
    return finish(s, dict(p=pose(shot, **(p or {})), low=low, x=sx, k=sk, full=full), gear, dict(dict(nos='#5a2f2a'), **col))

def birdy(n, col, beak_, D=(), L=(), BD=(), BL='bib', gear=(), shot='smile', crest=(), wing='fold', wcol=None, neck=0., tail=None, low=.44, sx=0, sk=1., p=None, eye=(.195, 1.385, .122), sk0=(0, 1.40, 0, .470, .430, .420), jaw=(0, 1.19, .05, .440, .245, .380), hf=.5, bf=.6, pattern=1, add=(), full=False, brow=None, feet=False, torso=None, wl=.92, lash=0, **k):
    """Птица. neck — длина шеи (0 — нет); wing: fold — сложены, spread — веером, up — подняты; wcol — цвета крыла от плеча; crest — [(x, y, z, dx, dy, dz, длина, ширина, цвет)]"""
    U = V(0, neck, 0); SK, JAW = (V(*sk0[:3]) + U, V(*sk0[3:])), (V(*jaw[:3]) + U, V(*jaw[3:])); A = [(V(*a[:3]) + U, V(*a[3:6]), a[6]) for a in add]
    nk = (lambda p: chain(p, [V(0, 1.22 + neck, -.02), V(0, 1.16 + neck * .45, -.10), V(0, 1.0, -.06), V(0, .80, .0)], [.24 - .06 * min(neck, 1), .185 - .03 * min(neck, 1), .200, .300], .06)) if neck else None
    def head(p):
        d = smin(ell(p, *SK), ell(p, *JAW), .15)
        for c, r, m in A: d = smin(d, ell(mirror(p), c, r), m)
        return smin(d, nk(p), .10) if neck else d
    tor = torso or ((V(0, .455, .02), V(.500, .440, .420)), (V(0, .770, 0), V(.420, .31, .33))); up = lambda E: [((lambda v, a=a: a(v - U)) if callable(a) else a) for a in E or ()]
    hm = lambda v: (paint(D, v - U), paint(L, v - U), -.3, -.3); BL = [(0, .52, .33, .44)] if BL == 'bib' else list(BL or ()); bm = lambda v: (paint(BD, v, front=0.), paint(BL, v, front=.02), -.3, -.3)
    ex, ey, er = eye; eye = (ex, ey + neck, er); m0 = BEAK[beak_ if isinstance(beak_, str) else beak_[0]]; g0 = lambda p: blend(.20, ell(p, *tor[0]), ell(p, *tor[1]), cap(p, V(0, .85, 0), V(0, 1.03, -.01), .25, .24))
    s = beast(n, ['ink'], head, eye, 0, hm, hf, box=span(head), torso=tor, bm=bm, bf=bf, bbox=span(g0), arms=None, pattern=pattern, mouth=[.9, .9, .2, .1, 0], cheek=[.32, 1.18 + neck, .10, .07], cheekUp=[.28, 1.13 + neck, .14, .09], brow=(ex + .015, ey + neck + .19, .076, .022) if brow is None else brow or None, neck=(0, 1.02 + neck, -.02), **k)
    s.acc = Acc(s.acc); s.SK = SK; s.U = U; s.eyeR = er; s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d); m0(s, U, *([] if isinstance(beak_, str) else beak_[1:]))
    W = wcol or [col.get('dark', shade_(col['base'], -.35)), col['base'], shade_(col['base'], .2)]
    if wing == 'fold':
        for m in (-1, 1):
            for i in range(5): s.put(leaf((m * (.40 + .028 * i), .90 - .10 * i, .20 - .02 * i), (m * .50, -1, .05), (m * .5, .1, 1), .46 * wl, .108, .05, 11, 1.4), W[i % len(W)], s.chest, .12)
    elif wing == 'spread': featherwing(s, (.30, .80), W, [shade_(W[0], -.32)] * len(W), l=1.00 * wl, a0=22, a1=112, w=.130, n=8, z=-.34)
    elif wing == 'up': featherwing(s, (.30, .78), W, [shade_(W[0], -.32)] * len(W), l=1.02 * wl, a0=-2, a1=72, w=.125, n=8, z=-.34)
    for x, y, z, dx, dy, dz, l, w, c in crest: s.put(leaf((x, y + neck, z), (dx, dy, dz), (0, .15, 1), l, w, .12, 11, 1.2), c, s.head, .15)
    if tail: tail(s)
    if lash: lashes(s, er, l=lash)
    return finish(s, dict(p=pose(shot, **(p or {})), low=low, x=sx, k=sk, full=full), gear, col)
def fan(cols, n=9, l=1.0, w=.13, a=100, c=(0, .55, -.36), eyes=None, tip=None, z=0., y=.0):
    """Хвост веером за спиной; eyes — глазки на перьях (цвет, цвет)"""
    def f(s):
        for i, t in enumerate(np.radians(np.linspace(-a, a, n))):
            d = V(np.sin(t), np.cos(t) + y, -.12); q = l * (1 - .06 * (i % 2)); s.put(leaf(c, d, (0, 0, 1), q, w, .02, 15, 2.1), cols[i % len(cols)], s.chest, .2, tip or cols[i % len(cols)], lambda v, q=q: (np.sqrt(((v - V(*c)) ** 2).sum(1)) - q * .84) * 1.6)
            if eyes: e = V(*c) + flat(d) * q * .84 + V(0, 0, .035); s.put(sphere(e, V(.075, .075, .018), 18, 10), eyes[0], s.chest, .5); s.put(sphere(e + V(0, 0, .014), V(.042, .042, .016), 16, 9), eyes[1], s.chest, .7)
    return f

# Клювы: каждая функция рисует клюв и улыбку. c — цвет, t — кончик
def _smirk(s, U, y, z, w):
    for k in (-1, 1): s.put(tube(curve([(k * w * .55, y + U[1], z), (k * w, y + .012 + U[1], z - .045), (k * w * 1.35, y + .045 + U[1], z - .10)], 9), np.linspace(.010, .004, 9), 7), 'ink', s.head, .1)
def _bk(P, R, k0=.7, sx=.9, low=None, sm=None):
    def f(s, U, c='#f7a52a', t=None):
        beak(s, [V(*q) + U for q in P], R, c, t or shade_(c, -.25), k0, sx, .5, None, None if low is None else (low[0] + U[1], low[1], low[2]))
        if sm: _smirk(s, U, *sm)
    return f
BEAK = dict(seed=_bk([(0, 1.285, .34), (0, 1.262, .46), (0, 1.232, .555)], [.110, .078, .014], .8, .95, (1.205, .40, (.075, .045, .10)), (1.222, .43, .095)), hook=_bk([(0, 1.305, .33), (0, 1.285, .49), (0, 1.195, .575), (0, 1.085, .555)], [.125, .108, .064, .012], .45, .88, (1.165, .41, (.090, .050, .13)), (1.200, .45, .120)),
            parrot=_bk([(0, 1.355, .34), (0, 1.325, .52), (0, 1.200, .610), (0, 1.055, .575)], [.150, .142, .096, .014], .62, .88, (1.115, .43, (.095, .070, .12)), (1.165, .45, .125)), long=_bk([(0, 1.295, .32), (0, 1.262, .60), (0, 1.215, .92), (0, 1.185, 1.10)], [.105, .072, .045, .012], .85, .9, (1.215, .46, (.055, .035, .18)), (1.230, .42, .090)),
            duck=_bk([(0, 1.275, .30), (0, 1.235, .48), (0, 1.195, .61)], [.115, .100, .078], .95, .72, (1.175, .42, (.115, .050, .17)), (1.195, .47, .125)), curve=_bk([(0, 1.295, .32), (0, 1.265, .58), (0, 1.150, .84), (0, .970, 1.00)], [.100, .066, .045, .012], .85, .9, None, (1.235, .42, .085)),
            needle=_bk([(0, 1.280, .34), (0, 1.262, .62), (0, 1.245, 1.02)], [.060, .032, .009], .9, 1., None, (1.235, .41, .085)), wide=_bk([(0, 1.295, .31), (0, 1.262, .46), (0, 1.215, .555)], [.130, .112, .030], .9, .68, (1.190, .40, (.125, .055, .13)), (1.212, .43, .135)), tiny=_bk([(0, 1.260, .37), (0, 1.235, .455), (0, 1.190, .480)], [.060, .046, .010], .9, 1., None, (1.180, .42, .075)))

def sheet(rows):
    """Как в kit.py, но нормали смотрят на зрителя: вещи шейдер с изнанки не переворачивает, и они выходили тёмными"""
    v, n, q = _sheet(rows); return v, n * (1 if (n @ V(0, .3, 1)).mean() >= 0 else -1), q
def web(s, c, u, v, a0, a1, l, col, col2=None, bone=None, rays=7, bend=.0, wave=.022, gloss=.35, notch=.07, m=34, belly=0.):
    """Плавник: веер из точки c в плоскости (u, v), углы от u к v; l — длина или функция доли; лучи — рёбрами и вторым цветом"""
    c, u, v = V(*c), flat(V(*u)), V(*v); v = flat(v - u * (v @ u)); w = np.cross(u, v); L = l if callable(l) else (lambda t: l * (.80 + .20 * np.sin(np.pi * t))); T = np.linspace(0, 1, m); R = np.linspace(.07, 1, 12); ph = T * rays * np.pi; rows = []
    for r in R: rows.append([c + (u * np.cos(a) + v * np.sin(a)) * r * L(t) * (1 - notch * r * r * (1 - abs(np.sin(p)))) + w * (wave * r * (abs(np.sin(p)) - .5) + bend * r * r + belly * np.sin(np.pi * r)) for t, p, a in zip(T, ph, np.radians(a0 + (a1 - a0) * T))])
    b = s.head if bone is None else bone; th = np.tile(np.abs(np.sin(ph)), len(R)); rr = np.repeat(R, m); piece = sheet(rows); s.put(piece, col, b, gloss, col2 or shade_(col, -.22), lambda q: (.30 - th) * .5 + (rr - .90) * 1.0 * (col2 is not None) - .06)
def fishy(n, col, D=(), L=(), gear=(), shot='smile yl', R=(.560, .540, .760), C=(0, 1.02, -.10), eye=(.255, 1.150, .135), mouth=None, fin=None, dorsal=True, tailf=True, side=True, tl=.62, add=(), hf=0., skin=(.55, 34), dors=None, sx=0, sk=1., p=None, brow=True, lash=0, extra=None, h=.026, tz=None, wide=1., nob=False, low=None, front=.03, tw=None, **k):
    """Рыба или кит: туловище — яйцо вдоль z, лицо впереди; root yaw показывает хвост. fin — цвета плавников"""
    C, R = V(*C), V(*R); A = [(V(*a[:3]), V(*a[3:6]), a[6]) for a in add]
    def head(p):
        q = mirror(p); d = ell(p, C, R); d = smin(d, chain(p, [C + V(0, .02, -R[2] * .5), C + V(0, .06, -R[2] * 1.22)], [min(R[0], R[1]) * .62, .085], .05), .16)
        for c, r, m in A: d = smin(d, ell(q, c, r), m)
        return extra(p, d) if extra else d
    my = C[1] - .16; hm = lambda v: (paint(D, v, front=front), paint(L, v, front=front), -.3, -.3)
    s = beast(n, ['ink'], head, eye, 0, hm, hf, box=span(head), torso=((C + V(0, 0, -.1), V(.2, .2, .2)), (C, V(.2, .2, .2))), bbox=(C - .4, C + .4), arms=None, bm=no, bf=0., pads=False, skin=list(skin), mouth=mouth or [my, .26, my + .06, 1.15, 0], cheek=[eye[0] + .13, my + .10, .10, .07], cheekUp=[eye[0] + .08, my + .04, .14, .09], brow=(eye[0] + .01, eye[1] + .205, .072, .021) if brow else None, h=h, neck=tuple(C), waist=tuple(C), mid=float(C[1]), **k)
    s.acc = Acc(s.acc); s.SK = (C, R); s.eyeR = eye[2]; s.at = lambda x, y, d=.0: seat(head, x, y, 1e-3) + V(0, 0, d); F = fin or [col.get('dark', shade_(col['base'], -.3)), col['base']]; z1 = C[2] - R[2] * 1.18 if tz is None else tz
    c1, c2 = F[0], F[1] if len(F) > 1 else None; y1 = C[1] + .06
    if tailf:
        for m in (-1, 1): web(s, (0, y1, z1 + .06), (0, 0, -1), (0, 1, 0), m * 4, m * 66, lambda t: tl * (.66 + .46 * t), c1, c2, rays=4, bend=0.)
    if dorsal: z0, z2, h0, sl = dors or (.26, -.52, .34, .20); _sail(s, head, C[2] + z0, C[2] + z2, h0, sl, c1, c2)
    if side:
        for m in (-1, 1): web(s, (m * R[0] * .90, C[1] - .16, C[2] + .20), (m * .92, .05, -.42), (0, 1, 0), 30, -62, .46, c1, c2, rays=5, bend=m * -.04)
    if lash: lashes(s, eye[2], l=lash)
    return finish(s, dict(p=pose(shot, **(p or {})), full=low is None, low=low or 0, x=sx, k=sk), gear, col)
def _sail(s, f, z0, z1, h, sl, c1, c2, n=36, rays=9, bone=None, x=0.):
    """Спинной плавник вдоль спины от z0 к z1: высота h, наклон назад sl"""
    Z_ = np.linspace(z0, z1, n); t = np.linspace(0, 1, n); H = h * np.sin(np.pi * np.clip(t * .86 + .09, 0, 1)) ** .7; ph = t * rays * np.pi; B = np.array([[x, _top(f, z, x) - .04, z] for z in Z_]); R = np.linspace(0, 1, 9); rows = [[b + V(.020 * r * (abs(np.sin(p)) - .5), k * r * (1 - .10 * r * (1 - abs(np.sin(p)))), -sl * r) for b, k, p in zip(B, H, ph)] for r in R]; th = np.tile(np.abs(np.sin(ph)), 9); rr = np.repeat(R, n)
    s.put(sheet(rows), c1, s.head if bone is None else bone, .35, c2 or shade_(c1, -.22), lambda q: (.30 - th) * .5 + (rr - .90) * (c2 is not None) - .06)
def _top(f, z, x=0., y0=0., y1=2.6):
    a, b = 1.0, y1
    for _ in range(36): m = (a + b) / 2; a, b = (m, b) if f(V(x, m, z)[None])[0] < 0 else (a, m)
    return a

def liz(n, kind, col, D=(), L='lip', BD=(), BL='bib', gear=(), shot='smile', horn_=(), spine=None, low=.44, sx=0, sk=1., p=None, arms=(.375, .820, 0), tail=None, tside=1, taild=(), tk=1., eye=None, body=None, add=(), extra=None, claws=False, teeth_=None, lash=0, hf=0., bf=0., tufts=(), full=False, torso=None, brow=True, ears_=None, **k):
    """Ящер, лягушка, динозавр, дракон: гладкая кожа. spine — (точки, длина, ширина, цвет[, кончик]); L='lip' — светлая нижняя губа"""
    K = dict(LIZ[kind]); SK, MZ, JAW = E6(K['sk']), E6(K['mz']), E6(K['jaw']); ex, ey, er = eye or K['eye']; A = [(V(*a[:3]), V(*a[3:6]), a[6]) for a in [*K.get('add', ()), *add]]; f, inn = ears(ears_) if isinstance(ears_, str) or ears_ is None else ears(ears_[0], **ears_[1]); T = [(V(*a[:3]), V(*a[3:6]), a[6], a[7]) for a in tufts]
    def head(p):
        q = mirror(p); d = smin(smin(ell(p, *SK), ell(p, *JAW), .12), ell(p, *MZ), .13)
        for c, r, m in A: d = smin(d, ell(q, c, r), m)
        for a, b, r0, r1 in T: d = smin(d, cap(p, a, b, r0, r1), .05)
        if extra: d = extra(p, d)
        return smin(d, f(q), .045) if f else d
    my, mw = K['mouth'][0], K['mouth'][3]; lip = lambda v: np.where(v[:, 2] < -.05, -.3, (my + .012 + .055 * step(.05, .42, np.abs(v[:, 0])) - v[:, 1]) * .9); LL = [lip] if L == 'lip' else [lip, *L[1:]] if len(L) and L[0] == 'lip' else L
    tl = _tail(tail, tside, tk) if tail else None; tor = torso or K.get('torso') or ((V(0, .455, .02), V(.480, .440, .420)), (V(0, .790, 0), V(.400, .33, .34))); g0 = lambda p: blend(.20, ell(p, *tor[0]), ell(p, *tor[1]), cap(p, V(0, .85, 0), V(0, 1.03, -.01), .25, .24)); xt = (lambda p, d: np.minimum(smin(d, body(p), .08) if body else d, tl[0](p)) if tl else smin(d, body(p), .08)) if tl or body else None
    BL = [(0, .52, .31, .44)] if BL == 'bib' else list(BL or ())
    def bm(v):
        d, l = paint(BD, v, front=-.02), paint(BL, v, front=.02)
        if tl: on = tl[0](v) < .02; u = tl[1](v); d = np.where(on, np.max([np.minimum(u - a, b - u) for a, b in taild], 0) * 2.5 if len(taild) else -.3, d); l = np.where(on, -.3, l)
        return d, l, -.3, -.3
    s = beast(n, ['ink', 'tooth', 'claw'], head, (ex, ey, er), 0, lambda v: (paint(D, v, f), paint(LL, v, f), -.3, -.3), hf=hf, bf=bf, box=span(head), bbox=span(lambda p: xt(p, g0(p)) if xt else g0(p)), torso=tor, bm=bm, extra=xt, arms=arms, brow=(ex + .008, ey + er * 1.55, .076, .022) if brow else None, **dict(dict(pads=False, h=.022, pattern=K.get('pattern', 2), skin=[.34, 24], mouth=K['mouth'], cheek=K['cheek'], cheekUp=K['cheekUp'], k=.94), **k))
    s.acc = Acc(s.acc); s.SK = SK; s.eyeR = er; s.U = V(0, 0, 0); s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d)
    if inn: a, b = span(inn, lo=(.05, 1.2, -.6), hi=(1.3, 2.7, .6), h=.05); earplate(s, inn, a, b)
    if K.get('nos'):
        x, y, r = K['nos']
        for m in (-1, 1): z = s.on(x, y)[2]; c = V(m * x, y, z + .002); s.put(move(sphere(c, V(r, r * .72, r * .5), 12, 8), c, (0, m * 24, m * 28)), 'ink', s.head, .1)
    if teeth_: teeth(s, my + .008, teeth_, .052, .023)
    for sp in ([] if spine is None else spine if isinstance(spine, list) else [spine]): spines(s, sp[0], sp[1], sp[2], sp[3], s.head, 8, sp[4] if len(sp) > 4 else None)
    for P, r, c, c2 in horn_:
        for m in (-1, 1): Q = curve(P, 24) * V(m, 1, 1); u = np.linspace(0, 1, 24); s.put(tube(Q, np.interp(u, [0, .5, 1], [r, r * .68, r * .08]) * (1 + .05 * np.sin(u * 46)), 16), c, s.head, .5, c2, lambda v, Q=Q: (np.sqrt(((v[:, None] - Q[None]) ** 2).sum(-1)).argmin(1) / 23 - .62) * 1.2)
    if lash: lashes(s, er, l=lash)
    return finish(s, dict(p=pose(shot, **(p or {})), low=low, x=sx, k=sk, full=full), gear, dict(dict(claw='#f3e6c8'), **col))
RIDGE = [(0, 1.84, -.06), (0, 1.74, -.34), (0, 1.40, -.50)]
LIZ = dict(
    gecko=dict(sk=(0, 1.40, -.03, .500, .360, .430), mz=(0, 1.215, .22, .420, .195, .350), jaw=(0, 1.17, .02, .470, .235, .400), add=[(.300, 1.560, .14, .185, .180, .180, .07)], eye=(.300, 1.560, .146), mouth=[1.115, .26, 1.18, 1.95, 0], cheek=[.42, 1.21, .09, .06], cheekUp=[.38, 1.16, .13, .08], nos=(.070, 1.320, .018), pattern=0),
    frog=dict(sk=(0, 1.34, -.03, .520, .340, .420), mz=(0, 1.20, .10, .500, .210, .390), jaw=(0, 1.18, .06, .560, .240, .420), add=[(.340, 1.560, .10, .200, .195, .190, .07)], eye=(.345, 1.560, .150), mouth=[1.150, .26, 1.22, 2.05, 0], cheek=[.46, 1.20, .09, .06], cheekUp=[.43, 1.15, .13, .08], nos=(.065, 1.375, .018), pattern=0),
    newt=dict(sk=(0, 1.38, -.02, .560, .380, .420), mz=(0, 1.20, .12, .480, .200, .380), jaw=(0, 1.16, .03, .530, .230, .400), eye=(.300, 1.375, .118), mouth=[1.130, .26, 1.19, 1.75, 0], cheek=[.40, 1.20, .10, .06], cheekUp=[.36, 1.15, .14, .08], nos=(.060, 1.300, .014), pattern=0),
    dino=dict(sk=(0, 1.44, -.04, .455, .400, .430), mz=(0, 1.215, .22, .370, .220, .370), jaw=(0, 1.16, .0, .400, .230, .380), eye=(.215, 1.470, .128), mouth=[1.110, .28, 1.18, 1.45, 0], cheek=[.35, 1.24, .09, .06], cheekUp=[.32, 1.18, .13, .08], nos=(.095, 1.330, .024)),
    long=dict(sk=(0, 1.43, -.06, .440, .370, .420), mz=(0, 1.190, .33, .300, .165, .430), jaw=(0, 1.17, .02, .380, .215, .390), eye=(.225, 1.475, .122), mouth=[1.105, .34, 1.14, 1.25, 0], cheek=[.34, 1.23, .09, .06], cheekUp=[.30, 1.17, .13, .08], nos=(.085, 1.290, .022)),
    drag=dict(sk=(0, 1.42, -.02, .475, .430, .430), mz=(0, 1.190, .19, .330, .200, .395), jaw=(0, 1.15, .0, .330, .200, .340), add=[(.120, 1.290, .52, .082, .066, .072, .06)], eye=(.205, 1.435, .136), mouth=[1.122, .28, 1.20, 1.35, 0], cheek=[.35, 1.24, .10, .065], cheekUp=[.32, 1.18, .14, .09], nos=(.110, 1.315, .022)),
    snake=dict(sk=(0, 1.42, -.02, .450, .360, .420), mz=(0, 1.215, .25, .355, .205, .350), jaw=(0, 1.18, .0, .430, .235, .390), add=[(.235, 1.500, .20, .165, .160, .170, .08)], eye=(.235, 1.480, .136), mouth=[1.115, .26, 1.18, 1.60, 0], cheek=[.38, 1.22, .10, .06], cheekUp=[.35, 1.17, .14, .08], nos=(.080, 1.300, .020), pattern=0),
    turt=dict(sk=(0, 1.42, 0, .430, .370, .400), mz=(0, 1.235, .19, .360, .205, .310), jaw=(0, 1.21, .0, .400, .230, .360), eye=(.215, 1.420, .128), mouth=[1.150, .25, 1.21, 1.40, 0], cheek=[.34, 1.25, .09, .06], cheekUp=[.31, 1.19, .13, .08], nos=(.045, 1.325, .015), pattern=0))
def turtle(n, col, shell=('#3f9a5a', '#2a6b3c', '#8fd07a'), shellc=((0, .86, -.42), (.92, .78, .46)), star_=None, ground=False, **k):
    """Черепаха: панцирь за спиной, щитки со швами, светлый край"""
    C, R = V(*shellc[0]), V(*shellc[1]); CT = [V(0, 0, 1.)] + [flat(V(np.sin(a) * r, np.cos(a) * r, h)) for r, h, m, o in ((.55, .84, 5, .0), (.93, .36, 9, .35)) for a in np.arange(m) * 2 * np.pi / m + o]
    def seam(v):
        d = flat_rows((v - C) / R); q = np.stack([np.sqrt(((d - c) ** 2).sum(1)) for c in CT], -1); o = np.sort(q, -1); b = .045 - (o[:, 1] - o[:, 0])
        if star_: i = q.argmin(1); w = d - np.array(CT)[i]; a = np.arctan2(w[:, 0], w[:, 1]); return np.maximum(.020 - np.abs(np.sin(a * 3.5)) * o[:, 0] * .55, -.2)
        return b
    def g(s): s.shape(lambda p: smax(ell(p, C, R), .10 - p[..., 1], .06), C - R - .06, C + R + .06, .026, shell[0], s.hips, .35, shell[1], seam); a = np.linspace(-.35, np.pi + .35, 44); s.put(tube(np.stack([np.cos(a) * R[0], C[1] + np.sin(a) * R[1], a * 0 + C[2] + .02], -1), .060, 12), shell[2], s.hips, .3)
    return liz(n, 'turt', col, gear=[g, *k.pop('gear', ())], **k)

# --- камни, люди, роботы, насекомые
def stone(c, r, seed, n=20, k=.05):
    """Гранёный камень: пересечение случайных плоскостей"""
    c, r = V(*c), V(*r); g = np.random.default_rng(seed); i = np.arange(n) + .5; y = 1 - 2 * i / n; a = np.pi * (1 + 5 ** .5) * i; q = np.sqrt(1 - y * y); D = np.stack([q * np.cos(a), y, q * np.sin(a)], -1) + g.normal(0, .16, (n, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); H = 1 - g.uniform(0, .13, n); m = float(min(r))
    def f(p):
        x = ((p - c) / r) @ D.T - H; o = np.sort(x, -1)[..., -2:]; return smin(-o[..., 1], -o[..., 0], k) * -1. * m
    return f
def golem(n, col, gear=(), shot='smile', eye=(.200, 1.400, .110), seed=1, look=None, skin=(.12, 14), low=.36, big=1., p=None, **k):
    H = [stone((0, 1.40, 0), (.56, .50, .47), seed, 22), stone((0, 1.13, .08), (.52, .25, .45), seed + 1, 18), stone((0, 1.63, .22), (.50, .14, .30), seed + 2, 16)]; head = lambda p: smin(smin(H[0](p), H[1](p), .04), H[2](p), .03)
    B = [stone((0, .52, 0), (.58, .46, .46), seed + 3), stone((.46, .84, .0), (.34, .28, .34), seed + 4), stone((-.46, .84, .0), (.34, .28, .34), seed + 5), stone((.76, .44, .22), (.25, .31, .27), seed + 6), stone((-.76, .44, .22), (.25, .31, .27), seed + 7)]; bd = lambda p: np.min([b(p) for b in B], 0)
    s = beast(n, ['ink'], head, eye, 0, no, hf=0., bf=0., box=span(head), torso=((V(0, .5, 0), V(.3, .3, .3)), (V(0, .75, 0), V(.3, .25, .3))), extra=lambda p, d: np.minimum(d, bd(p)), bbox=span(bd), bm=no, arms=None, pads=False, skin=list(skin), mouth=[1.130, .28, 1.18, 1.30, 0], cheek=[.36, 1.18, .10, .07], cheekUp=[.31, 1.12, .15, .09], brow=None, h=.021, **k)
    s.acc = Acc(s.acc); s.SK = (V(0, 1.40, 0), V(.52, .47, .45)); s.eyeR = eye[2]; s.U = V(0, 0, 0); s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d); return finish(s, dict(p=pose(shot, **(p or {})), low=low, **(dict(look=look) if look else {})), gear, col)
def human(n, skin, col, hair=None, ears_='round', nose=(1.250, .060), gear=(), shot='smile', eye=(.180, 1.365, .118), low=.44, sx=0, sk=1., p=None, lash=0, wide=1., arms=(.375, .845, 0), full=False, brow=(.190, 1.560, .078, .022), **k):
    """Человек, гном, фея: col — base это одежда, skin — лицо и кисти; hair — (вид, цвет) из hairdo()"""
    from foes.folk import folk; from foes.wear import hairdo
    s = folk(n, ['ink'], eye=eye, ears=ears_, nose=None, SK=(V(0, 1.38, 0), V(.440 * wide, .440, .420)), JAW=(V(0, 1.18, .04), V(.390 * wide, .250, .370)), arms=arms, brow=brow, **k); s.acc = Acc(s.acc); s.SK = (V(0, 1.38, 0), V(.440 * wide, .440, .420)); s.eyeR = eye[2]; s.U = V(0, 0, 0); s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d)
    if nose: y, r = nose; z = s.on(0, y)[2]; s.put(sphere((0, y, z + r * .25), V(r, r * .85, r * .85), 20, 14), 'skin', s.head, .15)
    if lash: lashes(s, eye[2], l=lash)
    g = ([hairdo(*hair)] if hair else []) + list(gear); h = hair[1] if hair else shade_(skin, -.5); return finish(s, dict(p=pose(shot, **(p or {})), low=low, x=sx, k=sk, full=full), g, dict(dict(light=skin, dark=skin, pink=skin, skin=skin, brow=shade_(h, -.2), lid=shade_(skin, -.06), blush='#ff7a6a', belly=col['base'], nose=shade_(skin, -.2)), **col))
rbox = lambda p, c, r, k: (lambda q: np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - k)(np.abs(p - V(*c)) - V(*r) + k)
def bot(n, col, head='box', gear=(), shot='smile', screen=True, eye=(.190, 1.370, .120), low=.40, sk=1., sx=0, p=None, full=False, body='box', arms=(.520, .800, .02), brow=True, mouth=None, size=(.500, .400, .400), knobs='#aab4c4', panel=None, extra=None, neck_=True, **k):
    """Робот: гладкий корпус, тёмный экран с лицом; col: base — корпус, dark — экран, light — светлая вставка"""
    R = V(*size); hd = dict(box=lambda p: rbox(p, (0, 1.36, 0), R, .20), ball=lambda p: ell(p, V(0, 1.36, 0), R * V(1.04, 1.12, 1.08)), can=lambda p: cyl(p, (0, 1.36, 0), R[0], R[2], R[1], .10))[head]; h = (lambda p: extra(p, hd(p))) if extra else hd; scr = lambda v: np.where(v[:, 2] > .1, (1 - ((np.abs(v[:, 0]) / (R[0] * .83)) ** 4 + (np.abs(v[:, 1] - 1.35) / (R[1] * .78)) ** 4 + 1e-9) ** .25) * .3, -.3)
    bd = dict(box=lambda p: rbox(p, (0, .50, 0), (.470, .440, .370), .17), ball=lambda p: ell(p, V(0, .50, 0), V(.52, .46, .44)), can=lambda p: cyl(p, (0, .50, 0), .44, .40, .44, .10))[body]; b1 = lambda p: smin(bd(p), cyl(p, (0, .98, 0), .18, .18, .14, .02), .03) if neck_ else bd(p); my = 1.36 - R[1] * .56
    s = beast(n, ['ink', 'steel'], h, eye, 0, lambda v: (scr(v) if screen else -.3, -.3, -.3, -.3), box=span(h), torso=((V(0, .42, 0), V(.26, .26, .26)), (V(0, .60, 0), V(.26, .26, .26))), extra=lambda p, d: np.minimum(d, b1(p)), bbox=span(b1), bm=lambda v: (-.3, paint([(0, .56, .27, .24)], v, front=.05) if panel is None else -.3, -.3, -.3), hf=0., bf=0., arms=arms, pads=False, skin=[.85, 46], brow=(eye[0], eye[1] + .175, .070, .020) if brow else None, mouth=mouth or ([.9, .9, .2, .1, 0] if screen else [my, .22, my + .05, 1.05, 0]), cheek=[.32, my + .07, .08, .06], cheekUp=[.28, my + .02, .12, .08], **dict(dict(k=.90), **k))
    s.acc = Acc(s.acc); s.SK = (V(0, 1.36, 0), R * V(1.0, 1.02, 1.0)); s.eyeR = eye[2]; s.U = V(0, 0, 0); s.at = lambda x, y, d=.0: seat(s.sdf['body'], x, y, 1e-3) + V(0, 0, d)
    if screen:      # улыбка на экране светится цветом бровей: тёмный рот на тёмном не виден
        q = shot.split()[0]; o = q in ('grin', 'laugh', 'wow'); w = .15; c = col.get('brow', '#ffffff'); my = 1.36 - R[1] * .40; f_ = lambda x: my + (.050 if q != 'sad' else -.05) * (x / w) ** 2 * (1 if q != 'calm' else .4)
        on = lambda x, y, d=.006: seat(h, x, y, 1e-3) + V(0, 0, d)
        if o: T_ = np.linspace(-1, 1, 15); s.put(sheet([[on(x * w * .9, my + .035 + (1 - u) * 0 - u * .105 * np.sqrt(max(1 - x * x, 0)), .008) for x in T_] for u in np.linspace(0, 1, 6)]), c, s.head, .5)
        else: P = np.stack([on(x, f_(x)) for x in np.linspace(-w, w, 15)]); s.put(tube(P, .016 * np.sin(np.linspace(.5, 2.64, 15)) + .004, 8), c, s.head, .5)
    if knobs:
        for m in (-1, 1): s.shape(lambda p: cyl(p[..., [1, 0, 2]], (1.36, m * (R[0] + .03), 0), .115, .115, .060, .03), (m * (R[0] + .03) - .1, 1.20, -.16), (m * (R[0] + .03) + .1, 1.52, .16), .017, knobs, s.head, .9)
    return finish(s, dict(p=pose(shot, **(p or {})), low=low, x=sx, k=sk, full=full), gear, dict(dict(brow='#ffffff' if screen else shade_(col['base'], -.4), lid=shade_(col['base'], -.1), belly=col.get('light', shade_(col['base'], .5)), light=col['base']), **{k_: v for k_, v in col.items() if k_ != 'light'}))
def antennae(col, tip=None, P=((.16, 1.76, .06), (.30, 1.98, .08), (.46, 2.06, .16)), r=.024, ball=.058):
    def g(s):
        for k in (-1, 1): Q = curve([V(k, 1, 1) * V(*q) for q in P], 14); s.put(tube(Q, np.linspace(r * 1.15, r * .8, 14), 9), col, s.head, .3); s.put(sphere(Q[-1], np.full(3, ball), 16, 12), tip or col, s.head, .5) if ball else 0
    return g
def bugwings(col='#cdefff', col2='#a9ddf7', W=(((.80, .80, -.25), .92, .235, .92), ((1., .10, -.25), .70, .190, .84)), vein='#ffffff', dots=None, tip=None):
    """Крылья насекомого: пары (направление, длина, ширина, высота корня); dots — глазки"""
    def g(s):
        for k in (-1, 1):
            for i, (d, l, w, o) in enumerate(W):
                p0 = V(k * .20, o, -.30); D = flat(V(k * d[0], d[1], d[2])); c = (col, col2)[i % 2]; s.put(leaf(p0, D, (0, 0, 1), l, w, .05, 17, 1.7), c, s.chest, .6, tip or c, lambda v, p0=p0, l=l: (np.sqrt(((v - p0) ** 2).sum(1)) - l * .80) * 1.5); sd = np.cross(D, Z)
                if vein: [s.put(tube(curve([p0 + D * l * .10, p0 + D * l * .45 + sd * w * q * 1.1 + V(0, 0, .035), p0 + D * l * .86 + sd * w * q * 1.0 + V(0, 0, .022)], 10), np.linspace(.012, .005, 10), 6), vein, s.chest, .4) for q in (-.42, 0, .42)]
                if dots: [s.put(sphere(p0 + D * l * a + sd * w * b + V(0, 0, .035), V(r_, r_, .016), 16, 9), dots[j % len(dots)], s.chest, .4) for j, (a, b, r_) in enumerate(((.66, 0, .085), (.42, .30, .055), (.42, -.30, .055)))]
    return g
def elytra(col, col2, mix=None, C=(0, .80, -.40), R=(.86, .82, .46), rim=None, gloss=.8):
    """Надкрылья жука за спиной: две половинки, узор mix(v)"""
    def g(s): c, r = V(*C), V(*R); s.shape(lambda p: smax(smax(ell(p, c, r), .10 - p[..., 1], .05), .016 - np.abs(p[..., 0]) + (p[..., 1] < C[1] + R[1] * .2) * -.05, .02), c - r - .06, c + r + .06, .026, col, s.chest, gloss, col2, mix)
    return g
def bugspots(P, C=(0, .80, -.40), R=(.86, .82, .46)):
    c, r = V(*C), V(*R); Q = [c + flat(V(x, y, z)) * r for x, y, z in P for x in (x, -x)]; return lambda v: np.max([.135 - np.sqrt(((v - q) ** 2).sum(1)) for q in Q], 0) * 2
def flame(c, h=.5, r=.15, c1='#ff7a1a', c2='#ffd83a', bone=None, lean=(.03, 0)):
    def g(s): b = s.head if bone is None else getattr(s, bone); q = V(*c); L = V(lean[0], 0, lean[1]); s.shape(lambda p: smin(chain(p, [q, q + V(0, h * .35, 0) + L, q + V(0, h, 0) - L * .8], [r, r * .72, .010], .05), chain(p, [q + V(r * .4, h * .1, 0), q + V(r * 1.0, h * .55, 0)], [r * .55, .010], .05), .05), q + V(-r * 1.8, -r * 1.3, -r * 1.5), q + V(r * 1.9, h + .06, r * 1.5), .017, c1, b, .5); s.put(tube(curve([q + V(0, 0, r * .70), q + V(.01, h * .3, r * .72) + L, q + V(0, h * .62, r * .40)], 10), np.linspace(r * .55, .006, 10), 12), c2, b, .6)
    return g
smooth_face = lambda v: np.where(v[:, 2] > -.02, smin(disc2(np.abs(v[:, 0]), v[:, 1], (.17, 1.33), (.27, .28)) * .30, (v[:, 2] - .0) * 1.2, .05), -.3)      # белые щёки тупика, пингвина

# --- осьминог и длинный клюв
def octopus(n, col, gear=(), shot='grin tl', suck='#ffd6c0', D=(), L=(), low=.12, ex=None, lash=0, p=None, mouth=None, **k):
    head = lambda p: (lambda d: ex(p, d) if ex else d)(smin(ell(p, V(0, 1.46, -.02), V(.52, .50, .47)), ell(p, V(0, 1.10, .02), V(.46, .28, .40)), .16))
    T = [([(.20, .86, .10), (.56, .78, .18), (.86, .86, .22), (.96, 1.12, .22), (.80, 1.26, .22), (.70, 1.12, .24)], .150), ([(.18, .74, .24), (.46, .48, .42), (.80, .42, .44), (1.02, .60, .38), (.92, .76, .36)], .145), ([(.10, .64, .30), (.16, .34, .52), (.38, .10, .62), (.62, .08, .60), (.64, .24, .60)], .135)]; TT = [(curve([V(m, 1, 1) * V(*q) for q in P], 20), np.interp(np.linspace(0, 1, 20), [0, .5, 1], [r, r * .66, r * .24])) for P, r in T for m in (-1, 1)]
    def arms(p, d):
        for Q, R in TT: d = smin(d, chain(p, Q, R, .01), .05)
        return d
    b0 = lambda p: arms(p, blend(.2, ell(p, V(0, .60, .04), V(.36, .32, .34)), ell(p, V(0, .82, .02), V(.36, .28, .32))))
    s = beast(n, ['ink'], head, (.205, 1.330, .130), 0, lambda v: (paint(D, v), paint(L, v), -.3, -.3), box=span(head), torso=((V(0, .60, .04), V(.36, .32, .34)), (V(0, .82, .02), V(.36, .28, .32))), extra=arms, bbox=span(b0), bm=no, arms=None, brow=(.215, 1.535, .076, .022), mouth=mouth or [1.100, .28, 1.16, 1.15, 0], cheek=[.36, 1.18, .10, .07], cheekUp=[.31, 1.12, .15, .09], hf=0., bf=0., pads=False, skin=[.5, 30], **k)
    s.acc = Acc(s.acc); s.SK = (V(0, 1.46, -.02), V(.52, .50, .47)); s.eyeR = .130; s.U = V(0, 0, 0); s.at = lambda x, y, d=0.: seat(head, x, y, 1e-3) + V(0, 0, d)
    for Q, R in TT if suck else ():
        c = Q[-5:].mean(0)
        for i in range(8, 19, 2): d = c - Q[i]; d = flat(d * V(1, 1, 0) + V(0, 0, .9 * np.linalg.norm(d))); s.put(sphere(Q[i] + d * R[i] * .86, np.full(3, R[i] * .36), 10, 8), suck, s.chest, .3)
    if lash: lashes(s, .130, l=lash)
    return finish(s, dict(p=pose(shot, **(p or {})), low=low), gear, col)
BEAK['stork'] = lambda s, U, c='#ffb06a', c2=None: (beak(s, [V(0, 1.275, .34) + U, V(0, 1.21, .74) + U, V(0, 1.13, 1.14) + U], [.105, .062, .014], c, c2, .70, .80), s.put(tube(curve([V(.082, 1.235, .44) + U, V(.055, 1.19, .74) + U, V(.016, 1.13, 1.08) + U], 10), .008, 6), shade_(c, -.4), s.head, .2))
BEAK['crane'] = lambda s, U, c='#f0432e', c2=None: (beak(s, [V(0, 1.27, .34) + U, V(0, 1.19, .84) + U, V(0, 1.05, 1.46) + U], [.082, .052, .012], c, c2, .72, .82), s.put(tube(curve([V(.070, 1.225, .44) + U, V(.046, 1.165, .84) + U, V(.014, 1.05, 1.38) + U], 10), .008, 6), shade_(c, -.4), s.head, .2))
