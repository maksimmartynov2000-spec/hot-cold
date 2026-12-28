# Боссы-люди и сказочные: граф, директор цирка, Водяной, Кощей, Нептун, король гномов, они, архимаг
from foes.props import *

PAL = dict(gold='#f5b92e', ruby='#e02440', emer='#1fae62', saph='#3b7bea', ink='#1c1a1e', tooth='#fffaf0', blush='#ee7a5e', nose='#c0705a')
# base — одежда (туловище и руки до кистей), light — кожа, belly — волосы и борода
def done(s, **c): return s.save(dict(PAL, **dict(dict(lid=c['light'], brow=c['belly'], pink=c['light'], dark=c['light'], skin=c['light']), **c)))
def folk(n, acc, eye=(.180, 1.375, .114), SK=(V(0, 1.38, 0), V(.440, .440, .420)), JAW=(V(0, 1.18, .04), V(.390, .250, .370)), ears='round', nose=(1.250, .078), box=((-.62, .84, -.50), (.62, 1.90, .52)), **k):
    pt = {'round': lambda q: ell(q, V(.445, 1.330, .02), V(.075, .115, .070)), 'elf': lambda q: chain(q * V(1, 1, 1.5), [V(.40, 1.34, 0), V(.56, 1.46, -.02), V(.72, 1.66, -.06)], [.115, .080, .012], .04), None: None}[ears]
    def head(p): d = smin(ell(p, *SK), ell(p, *JAW), .15); return smin(d, pt(mirror(p)), .04) if pt else d
    s = beast(n, ['skin', *acc], head, eye, 0, lambda v: (-.3, .3, -.3, -.3), **dict(dict(hf=0., bf=0., bm=no, arms=(.390, .845, 0), glove=.42, pads=False, k=.92, box=box, mouth=[1.075, .30, 1.13, .95, 0], cheek=[.28, 1.20, .09, .07], cheekUp=[.25, 1.14, .13, .09]), **k))
    if nose:
        y, r = nose; z = s.on(0, y)[2]; s.shape(lambda p: smin(smin(ell(p, V(0, y, z + r * .30), V(r, r * 1.02, r * 1.05)), ell(mirror(p), V(r * .78, y - r * .22, z - r * .05), V(r * .56, r * .52, r * .55)), .04), cap(p, V(0, y + r * .3, z), V(0, y + r * 1.9, z - r * .5), r * .68, r * .42), .05), (-r * 2.3, y - r * 1.8, z - r * 1.9), (r * 2.3, y + r * 2.7, z + r * 1.8), max(r * .17, .011), 'skin', s.head, .15)
    return s
lk = lambda p, a=.013: a * np.sin(np.arctan2(p[..., 0], .55 + 0 * p[..., 2]) * 23 + 2.2 * np.sin(p[..., 1] * 7)) + a * .45 * np.sin(p[..., 0] * 61 + p[..., 1] * 11)
def wool(s, f, lo, hi, fur=.85, h=.021, m=(-.3, -.3, .3), bone=None): return s.skin(f, lo, hi, h, s.head if bone is None else bone, lambda v: (m[0], m[2], m[1], -.3), fur, 0)
def browfur(s, y=1.545, w=.055, l=.335, fur=.7, down=0.):
    for k in (-1, 1): b = s.bone('brow' + ('L' if k < 0 else 'R'), s.head, (k * .2, y, .40), rz=('browT', -k), ty=('brow', .05)); wool(s, lambda p: chain(p * V(k, 1, 1), [V(.065, y - .015 - down, .415), V(.20, y + .030, .398), V(l, y - .005, .300)], [w * .78, w, w * .32], .03), (min(k * .0, k * (l + .10)), y - .13, .18), (max(k * .0, k * (l + .10)), y + .13, .54), fur, .016, bone=b)
def beard(s, long=.27, w=.44, fur=.85, face=1.44, tip=.03, wave=0.):
    f = lambda p: smax(smin(smin(ell(p, V(0, 1.06, .16), V(w, .240, .330)), ell(p, V(0, .84, .30), V(w * .75, .310, .240)), .12), chain(p, [V(0, .72, .38), V(wave, .50, .42), V(-wave, long, .42)], [w * .54, w * .36, tip], .08), .10) + lk(p), -ell(p, V(0, face, .12), V(.360, .270, .60)), .05)
    return wool(s, f, (-w - .14, long - .12, -.24), (w + .14, 1.36, .76), fur)
def moust(s, y=1.150, l=.37, r=.085, up=-.075, fur=.8, z=.485):
    return wool(s, lambda p: chain(mirror(p), [V(.0, y + .012, z), V(.13, y, z + .005), V(.26, y + up * .85, z - .055), V(l, y + up, z - .155)], [r * .82, r, r * .73, r * .16], .04) + lk(p) * .4, (-l - .10, y - .22, z - .30), (l + .10, y + .18, z + .18), fur, .019)
def hair(s, L=.86, r=.13, fur=.8, x=.455): return wool(s, lambda p: chain(mirror(p), [V(x - .055, 1.54, -.02), V(x, 1.28, -.06), V(x + .015, 1.02, -.02), V(x + .065, L, .04)], [r * .80, r * 1.08, r, r * .25], .06) + lk(p) * .6, (-x - .26, L - .12, -.28), (x + .26, 1.72, .26), fur)
def staff(s, x, z, y1, col, r=.046, y0=.0): s.put(tube(curve([(x + .04, y0, z), (x + .01, .45, z + .01), (x, y1, z)], 14), np.linspace(r * .9, r, 14), 12), col, s.chest, .3)

def dracula():
    s = folk(140, ['hairb', 'capeb', 'red', 'vest', 'shirt', 'ruby', 'gold', 'tooth', 'lip'], ears='elf', nose=(1.240, .058), eye=(.180, 1.370, .112), brow=(.190, 1.560, .100, .030), box=((-.90, .84, -.50), (.90, 1.90, .52)), arms=None, mouth=[1.080, .30, 1.13, 1.15, 0])
    s.shape(lambda p: smax(ell(p, V(0, 1.43, -.05), V(.485, .460, .460)), -np.minimum(ell(mirror(p), V(.215, 1.340, .42), V(.260, .305, .60)), 9), .025), (-.60, 1.0, -.62), (.60, 1.98, .50), .019, 'hairb', s.head, .55)      # зализанные волосы мыском
    fangs(s, .080, 1.078, .062, w=.020)
    for k in (-1, 1):      # высокий ворот: снаружи чёрный, внутри алый
        o = [(k * .20, .84, .40), (k * .46, .98, .20), (k * .64, 1.24, .02), (k * .70, 1.52, -.12)]; i = [(k * .30, .80, .10), (k * .42, .92, -.16), (k * .46, 1.04, -.32), (k * .30, 1.10, -.44)]; A, B = curve(o, 16), curve(i, 16)
        rows = [A * (1 - u) + B * u + V(k * .05, -.03, 0) * np.sin(np.pi * u) for u in np.linspace(0, 1, 8)]; s.put(sheet(rows if k > 0 else rows[::-1]), 'red', s.chest, .15); s.put(tube(A, .022, 9), 'capeb', s.chest, .3)
        rows = [r + V(k * .022, -.012, -.030) for r in rows]; s.put(sheet(rows[::-1] if k > 0 else rows), 'capeb', s.chest, .2)
    cape(s, 'capeb', gap=.17, open_=.42, top=.98, gloss=.12); g = s.sdf['body']; at = lambda x, y, d: seat(g, x, y, 1e-3) + V(0, 0, d)
    s.shape(lambda p: smax(g(p) - .030, np.abs(p[..., 0]) - .30, .02), (-.36, .0, .0), (.36, 1.04, .56), .021, 'vest', s.chest, .2); s.shape(lambda p: smax(g(p) - .045, np.maximum(np.abs(p[..., 0]) - .44 * (p[..., 1] - .56), .56 - p[..., 1]), .015), (-.28, .52, .10), (.28, 1.06, .58), .016, 'shirt', s.chest, .1)
    for k in (-1, 1): s.put(leaf(at(k * .02, .955, .07), (k * 1, -.55, .15), (0, .2, 1), .21, .075, .05), 'shirt', s.chest, .1)
    gem(s, at(0, .895, .085), .058, (0, .1, 1), 'gold', s.chest); gem(s, at(0, .895, .115), .036, (0, .1, 1), 'ruby', s.chest); [gem(s, at(0, y, .055), .024, (0, 0, 1), 'gold', s.chest) for y in (.48, .34)]
    return done(s, base='#3a2650', light='#c9bde6', belly='#1d1a26', iris='#c3202f', brow='#1d1a26', hairb='#1f1b2a', capeb='#231d33', red='#c81e38', vest='#5b2a78', shirt='#fbf8ff', blush='#d98ac0', lid='#b3a5d6', nose='#1d1a26', lip='#8a2840')

def ringmaster():
    s = folk(220, ['hat', 'red', 'gold', 'vest', 'shirt', 'hairb', 'nosered', 'ink'], nose=None, eye=(.170, 1.385, .104), brow=(.185, 1.555, .090, .034), arms=(.430, .850, 0), glove=.50, k=1.0, JAW=(V(0, 1.18, .04), V(.420, .260, .380)), mouth=[1.030, .30, 1.08, 1.0, 0], cheek=[.30, 1.19, .10, .08], cheekUp=[.26, 1.12, .14, .09], torso=((V(0, .465, .02), V(.560, .470, .440)), (V(0, .790, 0), V(.460, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))
    s.put(sphere((0, 1.245, .455), np.full(3, .088), 24, 16), 'nosered', s.head, .8)
    for k in (-1, 1):      # усы колечками и бакенбарды
        P = curve([(k * .015, 1.145, .475), (k * .14, 1.120, .485), (k * .29, 1.100, .430), (k * .42, 1.170, .345), (k * .43, 1.275, .325), (k * .345, 1.285, .365), (k * .345, 1.215, .375)], 30); s.put(tube(P, np.interp(np.linspace(0, 1, 30), [0, .2, .5, .8, 1], [.050, .066, .045, .026, .014]), 12), 'hairb', s.head, .35); s.put(sphere((k * .415, 1.42, .08), V(.060, .150, .110), 16, 12), 'hairb', s.head, .2)
    c = V(0, 1.70, -.02); s.shape(lambda p: (lambda q: smin(cyl(q / V(1, 1, 1) * (1 - .16 * step(.1, .62, q[..., 1:2]) * V(1, 0, 1)), (0, .29, 0), .375, .355, .30, .035), cyl(q, (0, .012, 0), .600, .540, .030, .028), .03))(rot(p, c, (4, 0, -5)) - c), (-.74, 1.58, -.68), (.74, 2.42, .68), .021, 'hat', s.head, .35)
    a = np.linspace(0, 2 * np.pi, 48, endpoint=False); B = np.linalg.inv(rot(np.eye(3), V(0, 0, 0), (4, 0, -5)))
    for y in (.085, .135): s.put(tube(np.stack([np.sin(a) * .378, a * 0 + y, np.cos(a) * .358], -1) @ B + c, .036, 10, True), 'red', s.head, .15)
    g = s.sdf['body']; at = lambda x, y, d: seat(g, x, y, 1e-3) + V(0, 0, d)
    s.shape(lambda p: smax(g(p) - .028, np.abs(p[..., 0]) - .10 - .24 * np.maximum(1.0 - p[..., 1], 0), .02), (-.42, .0, .0), (.42, 1.04, .60), .021, 'vest', s.chest, .2); s.shape(lambda p: smax(g(p) - .042, np.maximum(np.abs(p[..., 0]) - .42 * (p[..., 1] - .58), .58 - p[..., 1]), .015), (-.26, .54, .10), (.26, 1.06, .60), .016, 'shirt', s.chest, .1)
    for k in (-1, 1):
        s.put(tube(curve([at(k * .235, .99, .03), at(k * .13, .80, .045), at(k * .15, .58, .05), at(k * .24, .34, .05)], 18), .034, 10), 'gold', s.chest, .8); s.put(sphere(at(k * .062, .930, .085), V(.072, .052, .030), 14, 10), 'ink', s.chest, .3)
        c2 = V(k * .470, .935, .0); s.shape(lambda p: smax(ell(p, c2, V(.170, .070, .180)), c2[1] - .02 - p[..., 1], .02), c2 - .22, c2 + .22, .018, 'gold', s.chest, .8); [s.put(tube([c2 + V(k * np.sin(t), 0, np.cos(t)) * .155, c2 + V(k * np.sin(t), 0, np.cos(t)) * .175 + V(0, -.11, 0)], [.020, .014], 8), 'gold', s.chest, .6) for t in np.linspace(-.4, 2.5, 11)]
    gem(s, at(0, .930, .100), .030, (0, 0, 1), 'ink', s.chest, .4); [gem(s, at(0, y, .055), .026, (0, 0, 1), 'gold', s.chest) for y in (.52, .38)]
    return done(s, base='#d8232f', light='#f3b78f', belly='#4a2a18', iris='#5a3a1e', brow='#3b2114', hat='#26222e', red='#d8232f', vest='#f5bf35', shirt='#fffaf0', hairb='#3b2114', nosered='#e52a2a', lid='#e9a87e')

def vodyanoy():
    s = folk(260, ['robe', 'gold', 'emer', 'ruby', 'reed', 'reed2', 'lily', 'pad', 'mid'], nose=(1.250, .088), eye=(.180, 1.380, .116), arms=(.420, .850, 0), glove=.46, k=1.0, SK=(V(0, 1.38, 0), V(.460, .440, .420)), torso=((V(0, .465, .02), V(.560, .460, .440)), (V(0, .790, 0), V(.460, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)))
    beard(s, .22, .50, 1.); moust(s, l=.42, r=.095, fur=1.); browfur(s, w=.062, fur=1.)
    wool(s, lambda p: smax(ell(p, V(0, 1.44, -.10), V(.640, .560, .500)) - .035 * np.sin(np.arctan2(p[..., 0], p[..., 1] - 1.3) * 11) + lk(p), -ell(p, V(0, 1.31, .40), V(.410, .340, .62)), .05), (-.82, .84, -.70), (.82, 2.12, .46), 1., .024)
    for i, (x, y, d, l) in enumerate(((-.52, 1.62, (-1, .5, .1), .34), (.52, 1.62, (1, .5, .1), .34), (-.60, 1.36, (-1, -.1, .1), .32), (.60, 1.36, (1, -.1, .1), .32), (-.56, 1.12, (-1, -.6, .1), .30), (.56, 1.12, (1, -.6, .1), .30), (-.30, 1.86, (-.6, 1, .1), .30), (.30, 1.86, (.6, 1, .1), .30))): s.put(leaf((x, y, -.02), d, (0, .1, 1), l, .075, .1), 'reed' if i % 2 else 'reed2', s.head, .3)
    c = V(-.40, 1.74, .30); u, w, m = frame(V(-.35, .45, 1)); M = np.stack([u, m, w]); fl = lambda x, y, z: V(x, y, z) @ M      # кувшинка: смотрит на зрителя
    v, nn, t, d = sphere(V(0, 0, 0), V(1, 1, 1), 26, 10); s.put((v * V(.170, .022, .170) @ M + c, flat_rows(nn * V(.2, 1, .2) @ M), t), 'pad', s.head, .4)
    for ring_, r, up in ((8, .150, .30), (6, .105, .95)):
        for j in range(ring_): a = 2 * np.pi * j / ring_ + up; s.put(leaf(c + fl(0, .02, 0), fl(np.sin(a), up, np.cos(a)), fl(-np.sin(a) * up, 1, -np.cos(a) * up), r, .042, .2), 'lily', s.head, .3)
    s.put(sphere(c + fl(0, .060, 0), np.full(3, .036), 12, 8), 'mid', s.head, .3); crown(s, (.04, 1.900, .0), .220, .240, (6, 0, 0), gems=('emer', 'ruby'), ball=.029)
    cape(s, 'robe', gap=.20, open_=.30, top=1.02, gloss=-.1, w=1.02); return done(s, base='#2f7a3a', light='#f0b48e', belly='#6cab2e', iris='#3f9a3a', brow='#5a9626', robe='#1f6b45', reed='#4c9a2a', reed2='#86c63f', lily='#ffd5e8', pad='#3f8f3a', mid='#ffcf3a', lid='#e4a57c')

def koschei():
    s = folk(270, ['robe', 'coll', 'gold', 'ruby', 'red', 'saph'], ears='elf', nose=None, eye=(.170, 1.390, .104), SK=(V(0, 1.42, -.01), V(.395, .430, .400)), JAW=(V(0, 1.16, .05), V(.300, .260, .320)), brow=(.178, 1.545, .110, .032), box=((-.90, .80, -.50), (.90, 1.92, .52)), arms=None, mouth=[1.050, .30, 1.10, .90, 0], cheek=[.25, 1.16, .08, .07])
    s.shape(lambda p: smin(chain(p, [V(0, 1.42, .35), V(0, 1.31, .44), V(0, 1.225, .470)], [.036, .048, .052], .03), ell(mirror(p), V(.046, 1.222, .415), V(.036, .034, .04)), .03), (-.13, 1.12, .28), (.13, 1.50, .58), .012, 'skin', s.head, .2)
    wool(s, lambda p: chain(p, [V(0, 1.015, .31), V(0, .84, .40), V(.015, .60, .43), V(-.01, .38, .42)], [.150, .125, .080, .014], .05) + lk(p) * .7, (-.28, .30, .10), (.28, 1.20, .64), .7); moust(s, y=1.122, l=.235, r=.046, up=-.17, fur=.5, z=.385); hair(s, .92, .085, .6, .385)
    cape(s, 'robe', gap=.10, open_=.30, top=1.04, gloss=.10); g = s.sdf['body']
    for k in (-1, 1):      # острый ворот
        A = curve([(k * .16, .80, .42), (k * .44, .96, .22), (k * .66, 1.20, .02), (k * .76, 1.44, -.10)], 16); B = curve([(k * .30, .80, .10), (k * .42, .92, -.16), (k * .46, 1.02, -.32), (k * .30, 1.06, -.44)], 16); rows = [A * (1 - u) + B * u for u in np.linspace(0, 1, 8)]; s.put(sheet(rows if k > 0 else rows[::-1]), 'red', s.chest, .1); s.put(tube(A, .024, 9), 'gold', s.chest, .8); rows = [r + V(k * .022, -.012, -.030) for r in rows]; s.put(sheet(rows[::-1] if k > 0 else rows), 'robe', s.chest, .1); gem(s, (k * .245, .845, .440), .062, (k * .3, .1, 1), 'gold', s.chest); gem(s, (k * .250, .847, .470), .034, (k * .3, .1, 1), 'ruby', s.chest)
    crown(s, (0, 1.735, -.02), .330, .330, (5, 0, 0), gems=('ruby', 'saph'), n=7, ball=.030); return done(s, base='#2c2438', light='#cfc6b2', belly='#aeb0ba', iris='#4fb0e8', brow='#6f727e', lid='#b5ab96', robe='#2e263c', coll='#443858', red='#8c1c34', blush='#b58a8a')

def neptune():
    s = folk(330, ['scale', 'gold', 'c1', 'c2', 'c3', 'c4', 'shell', 'pearl', 'saph'], nose=(1.255, .078), eye=(.180, 1.385, .114), arms=(.440, .850, 0), glove=-1, k=1.02, torso=((V(0, .465, .02), V(.540, .460, .430)), (V(0, .790, 0), V(.490, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)), bm=lambda v: (-.3, -.3, -.3, -.3))
    beard(s, .30, .46, .9, wave=.05); moust(s, l=.42, r=.090, up=-.10, fur=.9); browfur(s)
    wool(s, lambda p: smin(smax(ell(p, V(0, 1.44, -.10), V(.555, .500, .470)) - .03 * np.sin(np.arctan2(p[..., 0], p[..., 1] - 1.3) * 9), -ell(p, V(0, 1.36, .40), V(.410, .400, .62)), .05), chain(mirror(p), [V(.50, 1.30, -.12), V(.62, 1.06, -.08), V(.60, .88, .04), V(.76, .78, .06)], [.150, .130, .095, .020], .05), .06) + lk(p), (-.92, .66, -.66), (.92, 2.02, .46), .9, .024)
    s.put(oring((0, 1.745, -.02), .400, .380, .050), 'gold', s.head, .85); cols = ('c1', 'c2', 'c3', 'c4')      # корона из кораллов
    for i, a in enumerate(np.linspace(-100, 100, 9)):
        t = np.radians(a); b = V(np.sin(t) * .400, 1.76, np.cos(t) * .380 - .02); d = flat(V(np.sin(t) * .45, 1, np.cos(t) * .10)); L = (.30, .22)[i % 2] * (1 + .25 * np.cos(t)); c = cols[i % 4]; s.put(tube([b, b + d * L * .5, b + d * L], [.036, .030, .024], 9), c, s.head, .25); s.put(sphere(b + d * L, np.full(3, .030), 10, 7), c, s.head, .25)
        for q, m in ((.45, 1), (.68, -1)): e = b + d * L * q; f = flat(d + V(np.cos(t), 0, -np.sin(t)) * .9 * m); s.put(tube([e, e + f * L * .34], [.025, .020], 8), c, s.head, .25); s.put(sphere(e + f * L * .34, np.full(3, .024), 9, 6), c, s.head, .25)
    for i, a in enumerate((-52, -26, 0, 26, 52)): t = np.radians(a); gem(s, (np.sin(t) * .455, 1.745, np.cos(t) * .435 - .02), .046 if a == 0 else .028, (np.sin(t), 0, np.cos(t)), 'pearl' if a else 'saph', s.head)
    X, Z0 = -.66, .44; staff(s, X, Z0, 1.40, 'gold', .040); s.put(tube(curve([(X - .20, 1.60, Z0), (X - .20, 1.44, Z0), (X, 1.38, Z0), (X + .20, 1.44, Z0), (X + .20, 1.60, Z0)], 24), .040, 12), 'gold', s.chest, .9)
    for o, h in ((-.20, 1.84), (0, 1.94), (.20, 1.84)): s.put(tube([(X + o, 1.42 if o == 0 else 1.58, Z0), (X + o, h - .16, Z0), (X + o, h - .155, Z0), (X + o, h, Z0)], [.036, .032, .068, .004], 12), 'gold', s.chest, .9)
    for k in (-1, 1): s.put(sphere((k * .50, .880, .02), V(.165, .110, .180), 18, 12), 'shell', s.chest, .6)
    return done(s, base='#f0b48e', light='#f0b48e', belly='#1fa58a', iris='#2f7fe0', brow='#178a74', lid='#e4a57c', scale='#1f8fa8', c1='#ff5f6e', c2='#4fb8f0', c3='#a56bf0', c4='#ff9f3a', shell='#b9a5f0', pearl='#fff3e8')

def dwarf():
    s = folk(350, ['mail', 'gold', 'ruby', 'saph', 'steel', 'wood', 'steel2', 'tunic'], nose=(1.245, .098), eye=(.180, 1.385, .112), arms=(.450, .840, 0), glove=.44, k=1.08, SK=(V(0, 1.38, 0), V(.470, .430, .420)), JAW=(V(0, 1.18, .04), V(.440, .250, .380)), torso=((V(0, .465, .02), V(.590, .460, .440)), (V(0, .790, 0), V(.510, .33, .35))), bbox=((-.74, -.02, -.56), (.74, 1.36, .62)))
    beard(s, .16, .50, .9, tip=.05); moust(s, l=.44, r=.100, fur=.9); browfur(s, w=.062); hair(s, .92, .125, .8, .475)
    for k in (-1, 1):      # косички с золотыми кольцами
        P = curve([(k * .24, .90, .46), (k * .27, .72, .52), (k * .27, .54, .53), (k * .26, .38, .52)], 24); L = np.linspace(0, 1, 24); wool(s, lambda p: np.min([ell(p, V(k * (.25 + .026 * (-1) ** i), .87 - .062 * i, .515), V(.074, .062, .068)) for i in range(8)], 0), (min(k * .10, k * .42), .34, .36), (max(k * .10, k * .42), .98, .66), .35, .015, bone=s.chest); [s.put(oring((k * .26, y, .52), .066, .066, .022, 24), 'gold', s.chest, .9) for y in (.60,)]
    crown(s, (0, 1.735, -.01), .350, .320, (5, 0, 0), gems=('ruby', 'saph'), n=7, ball=.032)
    for k in (-1, 1):      # два молота
        c = V(k * .82, 1.30, .36); s.put(tube([(k * .60, .50, .50), (k * .70, .90, .44), (k * .79, 1.22, .38)], .040, 12), 'wood', s.chest, .2); d = flat(V(k * .19, .72, -.12)); u = flat(np.cross(d, V(0, 0, 1))); w = np.cross(d, u); M = np.stack([u, d, w], 1)
        def f(p): q = np.abs((p - c) @ M) - V(.200, .115, .120) + .03; return np.sqrt((np.maximum(q, 0) ** 2).sum(-1)) + np.minimum(q.max(-1), 0) - .03
        s.shape(f, c - .30, c + .30, .018, 'steel', s.chest, .9, 'steel2', lambda v: np.abs((v - c) @ u) - .135)
    return done(s, base='#2f6fb5', light='#f0b08a', belly='#eef0f4', iris='#3f7fe0', brow='#d5d8e0', lid='#e2a078', mail='#8a94a6', steel='#9aa6b8', steel2='#6d788c', wood='#8a5a30', tunic='#2f6fb5', blush='#ee6a50')

def oni():
    s = folk(400, ['horn', 'tip', 'gold', 'ruby', 'drum', 'skinw', 'stud', 'wood', 'tooth', 'tiger', 'ink'], ears='elf', nose=(1.250, .096), eye=(.190, 1.385, .116), brow=(.200, 1.560, .115, .046), arms=(.450, .850, 0), glove=-1, k=1.10, SK=(V(0, 1.38, 0), V(.480, .440, .430)), JAW=(V(0, 1.17, .05), V(.460, .270, .400)), box=((-.90, .80, -.52), (.90, 1.92, .56)), mouth=[1.055, .30, 1.14, 1.45, 0], cheek=[.34, 1.20, .10, .08], cheekUp=[.30, 1.13, .15, .09], torso=((V(0, .465, .02), V(.580, .470, .450)), (V(0, .790, 0), V(.510, .34, .36))), bbox=((-.74, -.02, -.58), (.74, 1.36, .64)))
    g = np.random.default_rng(6); C = [flat(V(x, y, z)) for x, y, z in ((np.sin(a) * r, h, np.cos(a) * r * .9) for h, r, m, o in ((.95, .25, 5, 0), (.70, .62, 9, .3), (.36, .88, 12, .1), (.02, 1., 10, .4)) for a in np.arange(m) * 2 * np.pi / m + o) if z < .52 or y > .60]      # кудри
    C = [V(0, 1.47, -.05) + c * V(.480, .440, .430) for c in C]; wool(s, lambda p: np.min([np.sqrt(((p - c) ** 2).sum(-1)) - .125 for c in C], 0) + .012 * np.sin(p[..., 0] * 55) * np.sin(p[..., 1] * 55), (-.72, 1.28, -.66), (.72, 2.10, .52), .45, .022)
    for k in (-1, 1): Q = curve([(k * .25, 1.82, .16), (k * .33, 2.02, .20), (k * .30, 2.20, .24)], 18); L = np.linspace(0, 1, 18); s.put(tube(Q, np.interp(L, [0, 1], [.095, .010]) * (1 + .06 * np.sin(L * 40)), 14), 'horn', s.head, .5, 'tip', lambda v: (np.sin(v[:, 1] * 62) - .55) * .2)
    fangs(s, .150, 1.075, .085, down=False, w=.028); crown(s, (0, 1.905, .04), .165, .200, (6, 0, 0), gems=('ruby',), ball=.025)
    g = s.sdf['body']; pl = lambda p: p[..., 0] * .62 + p[..., 1] * .78; mix = lambda v: np.sin(v[:, 0] * 30 - v[:, 1] * 24 + 1.2 * np.sin(v[:, 1] * 17)) * .3 - .10
    s.shape(lambda p: smax(smax(g(p) - .035, np.abs(pl(p) - .62) - .145, .02), .05 - p[..., 1], .02), (-.70, .02, -.60), (.70, 1.20, .64), .022, 'tiger', s.chest, .05, 'ink', mix)
    c = V(.40, .56, .66); n = flat(V(.25, .25, 1)); u, w, m = frame(n); M = np.stack([u, w, m], 1); q = lambda p: (p - c) @ M      # барабан
    s.shape(lambda p: smax(np.hypot(q(p)[..., 0], q(p)[..., 1]) - .250 - .030 * (1 - (q(p)[..., 2] / .15) ** 2), np.abs(q(p)[..., 2]) - .150, .02), c - .40, c + .40, .020, 'drum', s.chest, .3, 'skinw', lambda v: np.where(np.hypot(q(v)[:, 0], q(v)[:, 1]) < .222, q(v)[:, 2] - .10, -.2))
    a = np.linspace(0, 2 * np.pi, 16, endpoint=False); [s.put(sphere(c + (u * np.sin(t) + w * np.cos(t)) * .262 + m * .118, np.full(3, .021), 9, 7), 'gold', s.chest, .9) for t in a]
    for r in (.05, .10): t = np.linspace(.3, 5.2, 24); s.put(tube(c + m * .154 + (np.sin(t)[:, None] * u + np.cos(t)[:, None] * w) * r, .010, 7), 'ink', s.chest, .1)
    s.put(tube([(-.30, .46, .66), (-.10, .74, .74)], [.024, .020], 9), 'wood', s.chest, .3); s.put(sphere((-.085, .765, .745), np.full(3, .056), 16, 12), 'skinw', s.chest, .3)
    return done(s, base='#e03a2c', light='#e03a2c', belly='#4a2818', iris='#e8a312', brow='#33190f', lid='#c92f24', horn='#f7c94a', tip='#d08a1e', drum='#c2562a', skinw='#fdf0d4', stud='#f5b92e', wood='#8a5a30', tiger='#ffb02e', blush='#ff7a4a')

def archmage():
    s = folk(480, ['hat', 'band', 'gold', 'wood', 'ice', 'ice2', 'trim'], nose=(1.250, .082), eye=(.180, 1.380, .114), arms=(.400, .845, 0), glove=.46)
    beard(s, .16, .42, .9); moust(s, l=.40, r=.084, fur=.9); browfur(s); hair(s, .84, .13)
    P = curve([(0, 1.62, -.02), (0, 1.90, -.03), (-.03, 2.14, -.04), (-.14, 2.32, -.04), (-.32, 2.36, .0), (-.45, 2.24, .03)], 14); R = np.interp(np.linspace(0, 1, 14), [0, .25, .5, .72, .9, 1], [.430, .330, .235, .150, .085, .040]); hat = lambda p: chain(p, P, R, .05)
    by = lambda x, z: 1.615 + .10 * np.cos(np.arctan2(x, z) * 2 - .3) * (x * x + z * z) + .10 * x * x
    s.shape(lambda p: smin(hat(p), smax(np.abs(p[..., 1] - by(p[..., 0], p[..., 2])) - .024, (np.sqrt((p[..., 0] / .80) ** 2 + ((p[..., 2] - .02) / .66) ** 2) - 1) * .66, .03), .06), (-.90, 1.44, -.76), (.90, 2.50, .78), .024, 'hat', s.head, -.14)
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False); x, z = .80 * np.sin(a), .66 * np.cos(a) + .02; s.put(tube(np.stack([x, by(x, z), z], -1), .022, 10, True), 'gold', s.head, .7); s.put(oring((0, 1.735, -.02), .422, .422, .045), 'band', s.head, .2)
    for x, y, r in ((0, 1.740, .085), (.17, 1.96, .062), (-.14, 1.985, .050), (.03, 2.10, .046), (-.17, 2.20, .040), (.26, 1.80, .036), (-.27, 1.82, .036)): p = seat(lambda p: np.minimum(hat(p), 9), x, y, 1e-3); q = grad(hat, p[None])[0]; star(s, p + q * (.05 if y < 1.75 else .004), r, q, 'gold', s.head, .24, .7)
    X, Z0 = -.62, .46; staff(s, X, Z0, 1.14, 'wood')
    for k in (-1, 1): s.put(tube(curve([(X, 1.10, Z0), (X + k * .11, 1.22, Z0), (X + k * .13, 1.36, Z0), (X + k * .06, 1.47, Z0)], 12), np.linspace(.044, .016, 12), 9), 'wood', s.chest, .2)
    crystal(s, (X, 1.22, Z0), (0, 1, 0), .44, .098, 'ice', s.chest); crystal(s, (X, 1.40, Z0), (0, -1, 0), .22, .098, 'ice2', s.chest, shoulder=.3)
    cape(s, 'hat', gap=.22, open_=.30, top=1.03, gloss=-.12, w=.98)
    for x, y, r in ((-.42, .74, .055), (.45, .70, .055), (.36, .90, .038), (-.33, .92, .036), (.52, .48, .045), (-.52, .46, .045)): f = lambda p: np.sqrt((p[..., 0] / np.interp(p[..., 1], [.30, .62, .86, 1.], [.79, .69, .58, .43])) ** 2 + (p[..., 2] / np.interp(p[..., 1], [.30, .62, .86, 1.], [.57, .50, .43, .37])) ** 2) - 1; c = seat(f, x, y, 1e-3); star(s, c + V(0, 0, .02), r, grad(f, c[None])[0], 'gold', s.chest, .24, .7)
    return done(s, base='#3a63d0', light='#f0b48e', belly='#f7f5f2', iris='#2f7fe0', hat='#2747b0', band='#1a2f7a', gold='#f7c238', wood='#8a5a30', ice='#9ff0ff', ice2='#5fd0f7', trim='#f7c238', lid='#e4a57c')

FOES = {140: dracula, 220: ringmaster, 260: vodyanoy, 270: koschei, 330: neptune, 350: dwarf, 400: oni, 480: archmage}
