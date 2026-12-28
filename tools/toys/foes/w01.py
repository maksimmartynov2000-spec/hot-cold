# Мир 1, «Волшебный лес». Барсук (5) и филин (9) — питомцы, их портреты снимаются с игровых моделей
from foes.props import *

def hedgehog():
    SK, JAW, MUZ, TIP = (V(0, 1.38, .02), V(.530, .455, .440)), (V(0, 1.20, .08), V(.520, .270, .400)), (V(0, 1.170, .40), V(.215, .150, .215)), (V(0, 1.215, .60), V(.100, .085, .150))
    ear, inn = flatear((.470, 1.600, .13), (.112, .120, .060), (-6, 18, -40))
    def head(p): q = mirror(p); return smin(smin(smin(smin(ell(p, *SK), ell(p, *JAW), .16), ell(p, *MUZ), .12), ell(p, *TIP), .08), ear(q), .04)
    hm = lambda v: (np.where(v[:, 2] < -.02, .3, -.3), smax(disc2(np.abs(v[:, 0]), v[:, 1], (.0, 1.17), (.36, .20)), disc2(np.abs(v[:, 0]), v[:, 1], (.21, 1.36), (.20, .21)), .10) * .25, -.3, -.3)
    s = beast(1, ['quill', 'tip', 'ear', 'apple', 'stem', 'leaf'], head, (.205, 1.375, .138), 0, hm, .34, bm=lambda v: (np.where(v[:, 2] < -.05, .3, -.3), bell(v, .36, .44), -.3, -.3), bf=.42, brow=(.215, 1.600, .070, .024), nose=(1.232, (.074, .060, .056)), mouth=[1.098, .34, 1.20, .92, 1], cheek=[.36, 1.165, .12, .08], cheekUp=[.32, 1.10, .16, .10], k=.92)
    earplate(s, inn, (.28, 1.50, .06), (.62, 1.86, .28))
    # Иголки: на затылке, макушке и спине; к лицу редеют и ложатся, край — мысиком на лбу
    rng = np.random.default_rng(5)
    for C, R, N, B in (((0, 1.41, -.10), (.590, .500, .440), 460, s.head), ((0, .70, -.14), (.560, .640, .420), 250, s.chest)):
        i = np.arange(N) + .5; y = 1 - 2 * i / N; th = np.pi * (1 + 5 ** .5) * i; r = np.sqrt(1 - y * y); D = np.stack([r * np.cos(th), y, r * np.sin(th)], -1); lim = .10 + 1.50 * np.clip(D[:, 1] - .40, 0, 1) + .55 * np.clip(.24 - np.abs(D[:, 0]), 0, 1) * (D[:, 1] > .4) - .10 * np.clip(-D[:, 1], 0, 1) if B == s.head else np.full(N, .06)
        for d in D[D[:, 2] < lim]:
            a = V(*C) + d * V(*R) * .90; e = flat(d * V(1, 1, .75) + V(0, .12, -.22) + rng.normal(0, .07, 3)); l = .275 + rng.uniform(-.03, .05); t = np.linspace(0, 1, 6)
            s.put(tube(a + e * (t * l)[:, None] + V(0, -.05, 0) * (t ** 2)[:, None], .046 * np.array([1, .98, .84, .60, .32, .04]), 7), 'quill', B, .25, 'tip', lambda v, a=a, e=e, l=l: ((v - a) @ e - l * .60) * 1.0)
    # Яблоко с листком
    A = V(0, .680, .590); s.shape(lambda p: smax(smin(ell(p, A + V(-.055, 0, 0), V(.150, .165, .165)), ell(p, A + V(.055, 0, 0), V(.150, .165, .165)), .05), -ell(p, A + V(0, .195, 0), V(.075, .070, .075)), .05), A - .26, A + .26, .017, 'apple', s.chest, .8)
    s.put(tube(curve([A + V(0, .10, 0), A + V(.01, .18, 0), A + V(.035, .24, .01)], 7), .015, 8), 'stem', s.chest, .2); s.put(leaf(A + V(.02, .185, .01), (1, .42, .25), (-.3, .8, .6), .19, .055), 'leaf', s.chest, .4)
    return s.save(dict(base='#e9c69a', dark='#5b3a25', light='#f8e3c3', belly='#f6dfba', pink='#d9977c', iris='#6b3a17', nose='#2a1c18', brow='#6d4526', lid='#f0d2a8', blush='#ef8f7a', quill='#6a4327', tip='#c79a6a', ear='#e6a58c', apple='#d9261c', stem='#5a3a1c', leaf='#7fd03a'))

def squirrel():
    SK, JAW, MUZ, CHK = (V(0, 1.41, 0), V(.480, .450, .440)), (V(0, 1.19, .06), V(.500, .235, .400)), (V(0, 1.180, .38), V(.205, .140, .200)), (V(.330, 1.165, .22), V(.265, .190, .240))
    ear, inn = flatear((.300, 1.880, -.02), (.125, .235, .070), (-4, 8, -14), .56); tuft = lambda q: chain(q, [V(.345, 2.02, -.02), V(.375, 2.16, -.03), V(.365, 2.30, -.02)], [.060, .036, .008], .03)
    def head(p): q = mirror(p); return smin(smin(smin(smin(ell(p, *SK), ell(p, *JAW), .14), ell(q, *CHK), .09), ell(p, *MUZ), .10), np.minimum(ear(q), tuft(q)), .05)
    TP = curve([(-.10, .20, -.30), (-.42, .30, -.40), (-.66, .62, -.42), (-.70, 1.05, -.42), (-.62, 1.42, -.42), (-.78, 1.70, -.40), (-.96, 1.58, -.36)], 16); TD = curve(TP, 90); TR = np.interp(np.linspace(0, 1, 16), [0, .2, .5, .8, 1], [.12, .20, .27, .235, .13]); tail = lambda p: chain(p, TP, TR, .05)
    def hm(v): q, y, z = ab(v); a = smax(disc2(q, y, (.30, 1.150), (.330, .205)), disc2(q, y, (0, 1.130), (.24, .16)), .1); b = disc2(q, y, (.225, 1.415), (.205, .235)); return np.where(tuft(mirror(v)) < .02, (y - 2.02) * 1.2, -.3), np.where(z < -.04, -.3, smax(a, b, .06) * .25), -.3, -.3
    s = beast(2, ['ear', 'nut', 'cup', 'tooth', 'stem'], head, (.215, 1.400, .140), 0, hm, .55, box=((-.80, .84, -.60), (.80, 2.36, .70)), extra=lambda p, d: np.minimum(d, tail(p)), bbox=((-1.32, .0, -.76), (.62, 2.02, .62)), bf=lambda v: np.where(tail(v) < .03, 1., .62), bm=lambda v: (-.3, np.where(tail(v) < .03, -.3, bell(v, .30, .42)), -.3, np.where(tail(v) < .03, (.085 - np.sqrt(((v[:, None, :2] - TD[None, :, :2]) ** 2).sum(-1)).min(-1)) * .8, -.3)),
              brow=(.225, 1.655, .072, .022), nose=(1.262, (.062, .046, .044)), mouth=[1.140, .34, 1.235, .95, 1], cheek=[.40, 1.17, .13, .09], cheekUp=[.34, 1.12, .18, .12], glove=.42, k=.90)
    earplate(s, inn, (.14, 1.62, -.10), (.50, 2.12, .20)); z = s.on(.03, 1.085)[2]
    for k in (-1, 1): s.shape(lambda p: smax(ell(p, V(k * .034, 1.082, z + .006), V(.033, .056, .024)), p[..., 1] - 1.128, .01), (k * .034 - .06, 1.0, z - .06), (k * .034 + .06, 1.16, z + .06), .009, 'tooth', s.head, .6)
    A = V(0, .660, .580); s.shape(lambda p: smin(ell(p, A, V(.160, .180, .160)), cap(p, A - V(0, .12, 0), A - V(0, .235, 0), .05, .012), .06), A - .28, A + .24, .018, 'nut', s.chest, .75)
    s.shape(lambda p: smax(ell(p, A + V(0, .075, 0), V(.195, .145, .195)), A[1] + .050 - p[..., 1], .02), A - .1, A + .27, .017, 'cup', s.chest, -.3); s.put(tube(curve([A + V(0, .20, 0), A + V(.01, .26, 0), A + V(.04, .31, .01)], 6), .020, 8), 'stem', s.chest, .1)
    return s.save(dict(base='#c8641f', dark='#7a3410', light='#f9dcae', belly='#fbe4bd', pink='#c98058', iris='#7a4413', nose='#a5483e', brow='#7a3410', lid='#d8762c', blush='#ff8f6a', ear='#eba98a', nut='#c98a3a', cup='#7a4f28', tooth='#fffaf0', stem='#5a3a1c'))

def raccoon():
    SK, JAW, MUZ, CHN = (V(0, 1.40, 0), V(.540, .450, .455)), (V(0, 1.21, .05), V(.560, .255, .420)), (V(0, 1.160, .40), V(.210, .145, .230)), (V(0, 1.055, .32), V(.19, .10, .18))
    ear, inn = flatear((.420, 1.775, -.04), (.170, .185, .085), (0, 12, -26), .64)
    def head(p): q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .16); d = smin(d, cap(q, V(.44, 1.20, .04), V(.735, 1.120, .0), .14, .020), .10); d = smin(d, cap(q, V(.42, 1.12, .04), V(.640, .985, .0), .12, .020), .09); return smin(smin(smin(d, ell(p, *MUZ), .12), ell(p, *CHN), .08), ear(q), .045)
    def hm(v):
        q, y, z = ab(v); a = np.radians(24); u, w = (q - .285) * np.cos(a) - (y - 1.325) * np.sin(a), (q - .285) * np.sin(a) + (y - 1.325) * np.cos(a); m = 1 - np.sqrt((u / .285) ** 2 + (w / .180) ** 2); st = (.050 + .05 * step(1.45, 1.75, y) - q) * step(1.24, 1.30, y) * 4
        front = z > -.06; dark = np.where(front, smax(m * .22, np.where(y > 1.25, st * .22, -.3), .02), -.3); br = 1 - np.sqrt((u / .400) ** 2 + ((w - .03) / .300) ** 2); low = disc2(q, y, (0, 1.10), (.42, .20)); e = ear(mirror(v)) < .02
        return np.where(e & (z < .0), .2, dark), np.where(e, np.where(y > 1.80, .2, -.3), np.where(front, smax(br, low, .05) * .25, -.3)), -.3, -.3
    s = beast(3, ['ear', 'red', 'white'], head, (.222, 1.355, .138), 0, hm, lambda v: .62 - .34 * step(.1, .42, v[:, 2]), brow=(.250, 1.600, .078, .022), nose=(1.245, (.092, .066, .060)), mouth=[1.085, .34, 1.225, 1.0, 1], cheek=[.40, 1.12, .10, .07], cheekUp=[.33, 1.07, .17, .10], glove=.40, bm=lambda v: (-.3, bell(v, .34, .40, .50), -.3, -.3), k=.95)
    earplate(s, inn, (.22, 1.56, -.10), (.64, 1.98, .16))
    # Полосатый шарф: два витка и хвост с бахромой
    def ringf(y, a, b, r, tilt=0.): return lambda p: np.sqrt(((np.sqrt((p[..., 0] / a) ** 2 + (p[..., 2] / b) ** 2) - 1) * min(a, b)) ** 2 + ((p[..., 1] - y - tilt * p[..., 0]) * .80) ** 2) - r
    r1, r2 = ringf(.945, .425, .385, .105, .06), ringf(.865, .455, .420, .100, -.05); st = lambda v: np.sin(np.arctan2(v[:, 0], v[:, 2]) * 9 + .6) * .2
    s.shape(lambda p: smin(r1(p), r2(p), .02), (-.62, .70, -.58), (.62, 1.12, .60), .018, 'red', s.chest, -.3, 'white', st)
    H = [V(.17, .86, .47), V(.235, .66, .535), V(.255, .42, .545), V(.250, .24, .53)]; hang = lambda p: chain(p * V(1, 1, 1), H, [.085, .10, .105, .100], .04); s.shape(lambda p: smax(hang(p), np.abs(p[..., 2] - .50 - .05 * step(.9, .5, p[..., 1])) - .060, .04), (.02, .16, .36), (.42, .98, .66), .016, 'red', s.chest, -.3, 'white', lambda v: np.sin(v[:, 1] * 33) * .2)
    s.shape(lambda p: ell(p, V(.155, .895, .490), V(.115, .100, .095)), (.0, .76, .36), (.30, 1.02, .62), .017, 'red', s.chest, -.3)
    for i in range(6): s.put(tube([(.165 + i * .034, .20, .53), (.163 + i * .035, .13, .535), (.160 + i * .037, .07, .53)], [.017, .015, .010], 7), 'white', s.chest, -.1)
    return s.save(dict(base='#938a88', dark='#2d282d', light='#f1ebe6', belly='#d9d1cb', pink='#8a7f80', iris='#6b3f1a', nose='#1d1a20', brow='#5a5356', lid='#423b40', blush='#e08a80', ear='#6a5f62', red='#cf2b2b', white='#f8efe6'))

def hare():
    SK, JAW, MUZ, CHK = (V(0, 1.36, 0), V(.455, .430, .420)), (V(0, 1.18, .05), V(.455, .225, .380)), (V(0, 1.150, .36), V(.180, .125, .190)), (V(.200, 1.130, .30), V(.200, .140, .190))
    c, dg = V(.262, 1.930, -.06), (-6, 10, -17); r = V(.128, .355, .070); ci = c + V(0, .0, .055); ear = lambda q: smax(ell(rot(q, c, dg), c, r), -ell(rot(q, ci, dg), ci, V(.080, .290, .048)), .03); inn = lambda q: ell(rot(q, c, dg), c + V(0, -.01, .008), V(.082, .295, .026))
    lock = lambda p: np.minimum(cap(p, V(0, 1.72, .14), V(-.05, 1.90, .20), .075, .014), cap(p, V(.03, 1.72, .12), V(.12, 1.87, .16), .070, .014))
    def head(p): q = mirror(p); return smin(smin(smin(smin(smin(ell(p, *SK), ell(p, *JAW), .14), ell(q, *CHK), .08), ell(p, *MUZ), .08), lock(p), .05), ear(q), .05)
    def hm(v): q, y, z = ab(v); bl = (.045 + .10 * step(1.40, 1.12, y) - q - .3 * step(1.70, 1.80, y)) * .9; a = smax(disc2(q, y, (.16, 1.105), (.350, .185)), disc2(q, y, (.225, 1.360), (.180, .200)), .05) * .25; return np.where(ear(mirror(v)) < .02, (y - 2.12) * .6, -.3), np.where((z < .02) | (y > 1.78), -.3, smax(a, bl, .03)), -.3, -.3
    s = beast(4, ['ear', 'carrot', 'line', 'leaf', 'leaf2', 'tooth'], head, (.205, 1.375, .134), 0, hm, .50, box=((-.76, .84, -.60), (.76, 2.52, .68)), torso=((V(0, .465, .02), V(.455, .415, .400)), (V(0, .765, 0), V(.375, .30, .30))), arms=(.340, .835, 0), bm=lambda v: (-.3, bell(v, .30, .46, .58), -.3, -.3), bf=.62, brow=(.215, 1.600, .066, .022), nose=(1.222, (.056, .040, .040)), mouth=[1.115, .32, 1.19, .92, 1], cheek=[.34, 1.13, .11, .08], cheekUp=[.29, 1.09, .16, .10], k=.90, pads=False, glove=.44)
    earplate(s, inn, (.10, 1.58, -.12), (.52, 2.46, .10)); z = s.on(.03, 1.06)[2]
    for k in (-1, 1): s.shape(lambda p: smax(ell(p, V(k * .032, 1.060, z + .004), V(.031, .056, .022)), p[..., 1] - 1.100, .01), (k * .032 - .06, .98, z - .06), (k * .032 + .06, 1.14, z + .06), .009, 'tooth', s.head, .6)
    # Морковка наискось: остриём влево вниз, ботва вправо вверх
    A, B = V(-.30, .44, .55), V(.29, .88, .57); d = flat(B - A); s.shape(lambda p: smin(chain(p, [A, A * .5 + B * .5, B], [.022, .098, .135], .03), 9. + 0 * p[..., 0], .01), A - .16, B + .20, .017, 'carrot', s.chest, .5, 'line', lambda v: np.sin(((v - A) @ d) * 46 + 1.2 * np.sin(v[:, 0] * 9)) * .12 - .108)
    for i, (x, y, z, l) in enumerate(((.75, 1., .1, .34), (1., .62, .15, .36), (1.1, .25, .1, .32), (.35, 1.1, .05, .28), (.95, .8, -.3, .30))): s.put(leaf(B + d * .10, (x, y, z), (-.3, .3, 1), l, .075, .15), 'leaf2' if i % 2 else 'leaf', s.chest, .3); s.put(tube([B + d * .06, B + d * .12 + flat(V(x, y, z)) * l * .5], [.026, .010], 8), 'leaf', s.chest, .3)
    return s.save(dict(base='#b98c62', dark='#6b472c', light='#fdf1e0', belly='#fbeedb', pink='#e59a92', iris='#7a4716', nose='#d9737a', brow='#7a5433', lid='#c99d74', blush='#ff9a94', ear='#f0a9a4', carrot='#f07a1a', line='#c9560c', leaf='#6cc22e', leaf2='#95de4c', tooth='#fffaf0'))

def fawn():
    SK, JAW, MUZ = (V(0, 1.42, -.01), V(.430, .410, .410)), (V(0, 1.24, .08), V(.340, .240, .360)), (V(0, 1.150, .36), V(.195, .150, .215))
    ear, inn = flatear((.640, 1.560, -.06), (.265, .130, .075), (6, -10, 14), .70, .055)
    def head(p): q = mirror(p); return smin(smin(smin(ell(p, *SK), ell(p, *JAW), .16), ell(p, *MUZ), .11), smin(ear(q), cap(q, V(.36, 1.52, -.03), V(.48, 1.54, -.05), .075, .070), .05), .05)
    def hm(v): q, y, z = ab(v); a = smax(disc2(q, y, (0, 1.105), (.205, .150)), disc2(q, y, (.200, 1.395), (.180, .205)), .02) * .25; a = np.maximum(a, dots(q, y, [(0, 1.475, .024), (0, 1.560, .027), (.062, 1.628, .024), (.0, 1.660, .020)])); return np.where(ear(mirror(v)) < .02, np.maximum(q - .84, (z < -.075) * .2 - .1), -.3), np.where(z < .02, -.3, a), -.3, -.3
    R = V(-.50, .50, -.40); rump = lambda p: smin(ell(p, R, V(.40, .40, .44)), chain(p, [R + V(-.24, .30, -.10), R + V(-.36, .48, -.08), R + V(-.40, .62, -.02)], [.10, .105, .030], .04), .07)      # спинка с хвостиком сбоку
    back = [(-.46, .84, .036), (-.60, .79, .040), (-.34, .77, .032), (-.72, .66, .036), (-.52, .68, .042), (-.62, .55, .036), (-.80, .50, .030), (-.44, .56, .034)]
    s = beast(6, ['ear', 'horn', 'pinkf', 'bluef', 'yelf', 'mid', 'leaf', 'spot'], head, (.200, 1.400, .140), 0, hm, .40, box=((-1.00, .90, -.60), (1.00, 1.92, .68)), torso=((V(0, .440, .0), V(.430, .420, .380)), (V(0, .770, 0), V(.335, .30, .285))), arms=(.300, .835, .02), L=(.29, .29), bf=.45, glove=.53, pads=False, extra=lambda p, d: smin(d, rump(p), .10), bbox=((-1.06, .0, -.96), (.62, 1.36, .62)), spots=[(.02, .05, .13, .034), (.13, .075, .12, .032), (.07, -.045, .13, .032), (.19, -.03, .12, .028), (.27, .055, .10, .026)],
              bm=lambda v: (-.3, np.where(v[:, 0] < -.30, np.where((v[:, 1] > .82) & (v[:, 0] < -.70), (v[:, 2] - R[2] + .10) * -1., -.3), bell(v, .24, .50, .60)), -.3, np.where(v[:, 0] < -.30, dots(v[:, 0], v[:, 1], back), -.3)),
              brow=(.215, 1.618, .064, .020), nose=(1.205, (.088, .064, .056)), mouth=[1.068, .34, 1.17, .80, 1], cheek=[.30, 1.24, .10, .07], cheekUp=[.26, 1.14, .14, .09], k=.80)
    earplate(s, inn, (.36, 1.40, -.16), (.94, 1.74, .10))
    for k in (-1, 1):                                       # рожки, ресницы
        s.put(tube(curve([(k * .175, 1.76, .0), (k * .235, 1.98, -.03), (k * .33, 2.13, -.03), (k * .32, 2.33, .0)], 14), np.linspace(.062, .034, 14), 12), 'horn', s.head, .15); s.put(tube(curve([(k * .285, 2.06, -.03), (k * .41, 2.13, .0), (k * .455, 2.25, .02)], 9), np.linspace(.042, .028, 9), 10), 'horn', s.head, .15)
        for p, r in (((k * .32, 2.33, .0), .036), ((k * .455, 2.25, .02), .030)): s.put(sphere(V(*p), V(r, r, r), 12, 8), 'horn', s.head, .15)
        E = s.E * V(k, 1, 1)
        for a in (24, 42, 60): t = np.radians(a); o = E + V(k * np.cos(t) * .118, np.sin(t) * .118, .070); s.T.add(*tube([o, o + V(k * np.cos(t) * .045, np.sin(t) * .038 + .012, .020), o + V(k * np.cos(t) * .080, np.sin(t) * .070 + .036, .018)], [.012, .009, .002], 7), 4, (s.head, s.head, 1.))
    # Венок: зелень и цветы по дуге над лбом
    for i, a in enumerate(np.linspace(-76, 76, 9)):
        t = np.radians(a); c = V(np.sin(t) * .425, 1.735 - .085 * abs(np.sin(t)) ** 2, np.cos(t) * .335 + .02); nrm = flat(V(np.sin(t), .55, np.cos(t))); big = 1.25 if i == 4 else 1. if i % 2 == 0 else .82; col = ('pinkf', 'bluef', 'yelf', 'bluef', 'pinkf', 'yelf', 'bluef', 'pinkf', 'yelf')[i]
        u = flat(np.cross(V(0, 1, 0), nrm)); w = np.cross(nrm, u); c = c + nrm * .055
        for j in range(5): g = 2 * np.pi * j / 5 + i; o = c + (u * np.cos(g) + w * np.sin(g)) * .062 * big; s.shape(lambda p: np.sqrt((((p - o) @ np.stack([u, w, nrm * 2.1], 1)) ** 2).sum(-1)) - .046 * big, o - .075 * big, o + .075 * big, .014, col, s.head, .15)
        s.put(sphere(c + nrm * .018, np.full(3, .034 * big), 12, 8), 'mid', s.head, .2)
        for g in (-1, 1): s.put(leaf(c - nrm * .03, u * g + V(0, .35 * (1 if (i + g) % 2 else -1), 0), nrm, .15, .045), 'leaf', s.head, .3)
    return s.save(dict(base='#b9682d', dark='#6e3f20', light='#fae3c0', belly='#fbe6c6', pink='#e9a08c', iris='#7a4413', nose='#2a1c1a', brow='#6d3a18', lid='#c97a3c', blush='#ff9a86', ear='#f0a596', horn='#7a5536', pinkf='#f06fb0', bluef='#5b8ff0', yelf='#ffb52e', mid='#ffe27a', leaf='#7ccb3e', spot='#fff0d6'))

def fox():
    SK, JAW, MUZ, CHN = (V(0, 1.38, 0), V(.520, .430, .440)), (V(0, 1.20, .06), V(.520, .235, .400)), (V(0, 1.140, .42), V(.180, .125, .250)), (V(0, 1.050, .30), V(.18, .09, .18))
    c, dg = V(.380, 1.800, -.04), (-4, 14, -16); ear = lambda q: smax(chain(rot(q, c, dg) * V(1, 1, 1.5), [c * V(1, 1, 1.5) + V(-.01, -.14, 0), c * V(1, 1, 1.5) + V(.0, .08, 0), c * V(1, 1, 1.5) + V(.012, .33, 0)], [.205, .140, .020], .06), -ell(rot(q, c, dg), c + V(-.004, -.02, .105), V(.105, .215, .070)), .03); inn = lambda q: ell(rot(q, c, dg), c + V(0, -.02, .040), V(.108, .215, .035))
    def head(p): q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .15); d = smin(d, cap(q, V(.40, 1.18, .06), V(.780, 1.215, -.02), .15, .016), .11); d = smin(d, cap(q, V(.38, 1.09, .06), V(.640, 1.02, .0), .12, .018), .09); d = smin(d, np.minimum(cap(p, V(-.02, 1.76, .10), V(-.07, 1.93, .16), .075, .014), cap(p, V(.03, 1.76, .10), V(.09, 1.90, .15), .070, .014)), .05); return smin(smin(smin(d, ell(p, *MUZ), .12), ell(p, *CHN), .08), ear(q), .05)
    TP = curve([(-.10, .25, -.30), (-.45, .24, -.36), (-.72, .44, -.34), (-.82, .74, -.32), (-.90, 1.03, -.32)], 12); TR = np.interp(np.linspace(0, 1, 12), [0, .35, .65, .85, 1], [.11, .20, .235, .15, .03]); tail = lambda p: chain(p, TP, TR, .05)
    def hm(v): q, y, z = ab(v); low = 1.185 + .10 * step(.10, .36, q) - .02 * step(.4, .7, q) + .03 * step(.12, .0, q); a = np.where(z < -.08, -.3, (low - y) * .9 + .015 * np.sin(q * 40)); e = ear(mirror(v)) < .02; return np.where(e, np.maximum((y - 1.985) * .8, (z < -.10) * .02 - .3 * (y < 1.985)), -.3), np.where(e, -.3, a), -.3, -.3
    s = beast(7, ['ear', 'cape', 'cape2'], head, (.215, 1.365, .136), 0, hm, lambda v: .64 - .32 * step(.1, .42, v[:, 2]), box=((-.88, .88, -.60), (.88, 2.24, .76)), extra=lambda p, d: np.minimum(d, tail(p)), bbox=((-1.24, .0, -.66), (.62, 1.36, .62)), bf=lambda v: np.where(tail(v) < .03, 1., .8), glove=.47, bm=lambda v: (-.3, np.where(tail(v) < .03, (v[:, 1] - .80 + .02 * np.sin(v[:, 0] * 40)) * 1.2, bell(v, .27, .46, .66)), -.3, -.3),
              brow=(.225, 1.598, .076, .024), nose=(1.205, (.078, .058, .054)), mouth=[1.072, .34, 1.18, .95, 1], cheek=[.40, 1.12, .10, .07], cheekUp=[.32, 1.07, .16, .10])
    earplate(s, inn, (.18, 1.50, -.14), (.62, 2.10, .16))
    # Плащ: ткань на плечах, спереди разошлась, узел у горла
    def cape(p):
        y = p[..., 1]; g = .02 * np.sin(np.arctan2(p[..., 0], p[..., 2]) * 13) * step(.95, .5, y); w = np.interp(y, [.0, .30, .62, .86, 1.0, 1.10], [.86, .800, .700, .590, .430, .330]) + g; dz = np.interp(y, [.0, .5, .86, 1.10], [.62, .54, .44, .33]); d = np.abs((np.sqrt((p[..., 0] / w) ** 2 + (p[..., 2] / dz) ** 2) - 1) * np.minimum(w, dz)) - .024
        op = .03 + .50 * np.maximum(.98 - y, 0) ** .8; cut = np.where(p[..., 2] > 0, op - np.abs(p[..., 0]), -.5); return smax(smax(d, cut, .03), y - 1.08, .03)
    s.shape(cape, (-.90, .02, -.70), (.90, 1.14, .66), .021, 'cape', s.chest, -.12)
    K = V(0, 1.000, .430); s.shape(lambda p: smin(ell(p, K, V(.085, .070, .060)), smin(ell(rot(p, K, (0, 0, 28)), K + V(-.125, .0, .0), V(.110, .062, .040)), ell(rot(p, K, (0, 0, -28)), K + V(.125, .0, .0), V(.110, .062, .040)), .01), .02), K - .30, K + .30, .015, 'cape2', s.chest, .1)
    for k in (-1, 1): s.put(leaf(K + V(0, -.02, .02), (k * .5, -1, .1), (0, .1, 1), .27, .066, -.05), 'cape2', s.chest, .1)
    return s.save(dict(base='#e5681a', dark='#3b2018', light='#fff3e2', belly='#fff1de', pink='#e59a80', iris='#8a4a10', nose='#1f1719', brow='#7a2f0c', lid='#f07c2c', blush='#ff8a5a', ear='#f0b49a', cape='#3f7d22', cape2='#6fb83a'))

def bear():
    SK, JAW, MUZ, CHN = (V(0, 1.40, -.01), V(.570, .470, .470)), (V(0, 1.20, .04), V(.580, .280, .430)), (V(0, 1.160, .39), V(.250, .175, .210)), (V(0, 1.055, .33), V(.20, .10, .17))
    ear, inn = flatear((.445, 1.775, -.05), (.178, .172, .090), (0, 12, -24), .62)
    def head(p): q = mirror(p); d = smin(ell(p, *SK), ell(p, *JAW), .16); d = smin(d, np.minimum(cap(p, V(-.02, 1.82, .06), V(-.06, 1.94, .11), .080, .016), cap(p, V(.04, 1.82, .05), V(.10, 1.92, .10), .075, .016)), .05); return smin(smin(smin(d, ell(p, *MUZ), .10), ell(p, *CHN), .08), ear(q), .045)
    hm = lambda v: (-.3, np.where(v[:, 2] < .05, -.3, disc2(np.abs(v[:, 0]), v[:, 1], (0, 1.135), (.275, .195)) * .25), -.3, -.3)
    s = beast(8, ['ear', 'pot', 'rim', 'honey'], head, (.222, 1.390, .128), 0, hm, lambda v: .70 - .34 * step(.15, .45, v[:, 2]), torso=((V(0, .465, .02), V(.580, .470, .440)), (V(0, .790, 0), V(.480, .33, .34))), bbox=((-.68, -.02, -.56), (.68, 1.36, .62)), arms=(.430, .850, 0), bm=lambda v: (-.3, bell(v, .36, .42, .50), -.3, -.3), bf=.9, brow=(.235, 1.600, .082, .030), nose=(1.262, (.110, .076, .064)), mouth=[1.085, .34, 1.235, 1.05, 1], cheek=[.42, 1.16, .11, .08], cheekUp=[.34, 1.09, .17, .10], k=1.06)
    earplate(s, inn, (.24, 1.58, -.12), (.66, 1.96, .18))
    A = V(.130, .640, .640); prof = lambda y: np.interp(y, [-.25, -.22, -.10, .04, .15, .20], [.150, .185, .235, .235, .185, .175]); s.shape(lambda p: smax((np.sqrt((p[..., 0] - A[0]) ** 2 + (p[..., 2] - A[2]) ** 2) - prof(p[..., 1] - A[1])) * .85, np.abs(p[..., 1] - A[1] + .02) - .215, .04), A - .30, A + .30, .019, 'pot', s.chest, .55)
    s.put(oring(A + V(0, .200, 0), .188, .188, .038), 'rim', s.chest, .5)
    s.shape(lambda p: smin(smin(ell(p, A + V(0, .200, 0), V(.170, .055, .170)), chain(p, [A + V(-.05, .225, .165), A + V(-.055, .10, .245), A + V(-.055, -.03, .262)], [.052, .040, .048], .03), .04), chain(p, [A + V(.07, .225, .160), A + V(.075, .13, .235), A + V(.075, .09, .240)], [.046, .034, .040], .03), .04), A - .32, A + .32, .016, 'honey', s.chest, 1.)
    return s.save(dict(base='#8f5427', dark='#4a2814', light='#e0ae72', belly='#d9a366', pink='#d08c5e', iris='#6b3f17', nose='#241814', brow='#4a2814', lid='#a0622f', blush='#f0805a', ear='#d6955f', pot='#c4622c', rim='#8f3f1c', honey='#ffb31a'))

def wizard():
    SK, JAW, NCK = (V(0, 1.38, 0), V(.440, .440, .420)), (V(0, 1.18, .04), V(.400, .250, .380)), (V(.445, 1.330, .02), V(.075, .115, .070))
    head = lambda p: smin(smin(ell(p, *SK), ell(p, *JAW), .15), ell(mirror(p), *NCK), .04)
    s = beast(10, ['skin', 'hat', 'band', 'gold', 'wood', 'orb', 'leaf', 'fall', 'cap', 'cream'], head, (.180, 1.375, .118), 0, lambda v: (-.3, .3, -.3, -.3), 0., bf=0., bm=lambda v: (-.3, -.3, -.3, -.3), arms=(.390, .845, 0), glove=.42, pads=False, mouth=[1.060, .30, 1.10, .5, 0], cheek=[.29, 1.23, .09, .07], cheekUp=[.26, 1.18, .12, .09], k=.92, box=((-.62, .88, -.50), (.62, 1.90, .50)))
    # Борода, усы и волосы — мех: светлая краска туловища
    lock = lambda p: .013 * np.sin(np.arctan2(p[..., 0], .55 + p[..., 2] * 0) * 23 + 2.2 * np.sin(p[..., 1] * 7)) + .006 * np.sin(p[..., 0] * 61 + p[..., 1] * 11)
    beard = lambda p: smax(smin(smin(ell(p, V(0, 1.06, .16), V(.440, .240, .330)), ell(p, V(0, .82, .30), V(.330, .330, .240)), .12), chain(p, [V(0, .70, .38), V(.01, .48, .42), V(.03, .27, .42)], [.240, .160, .030], .08), .10) + lock(p), -ell(p, V(0, 1.44, .12), V(.360, .270, .60)), .05)
    mou = lambda p: chain(mirror(p), [V(.0, 1.165, .485), V(.13, 1.150, .490), V(.26, 1.085, .430), V(.37, 1.075, .330)], [.070, .085, .062, .014], .04) + lock(p) * .5
    hair = lambda p: chain(mirror(p), [V(.40, 1.52, -.02), V(.455, 1.28, -.06), V(.47, 1.02, -.02), V(.52, .86, .04)], [.10, .14, .13, .03], .06) + lock(p) * .6
    both = lambda p: np.minimum(np.minimum(beard(p), mou(p)), hair(p))
    white = lambda v: (-.3, .3, -.3, -.3)
    for f, lo, hi in ((beard, (-.56, .18, -.24), (.56, 1.36, .74)), (mou, (-.44, .98, .22), (.44, 1.28, .64)), (hair, (-.68, .78, -.26), (.68, 1.68, .24))): s.skin(f, lo, hi, .021, s.head, white, .85, 0, both)
    for k in (-1, 1): b = s.bone('brow' + ('L' if k < 0 else 'R'), s.head, (k * .2, 1.545, .40), rz=('browT', -k), ty=('brow', .05)); s.skin(lambda p: chain(p * V(k, 1, 1), [V(.085, 1.530, .405), V(.20, 1.570, .390), V(.335, 1.535, .300)], [.040, .052, .018], .03), (min(k * .02, k * .42), 1.44, .20), (max(k * .02, k * .42), 1.66, .50), .016, b, white, .7, 0)
    s.shape(lambda p: smin(smin(ell(p, V(0, 1.250, .470), V(.094, .092, .102)), ell(mirror(p), V(.062, 1.235, .425), V(.045, .042, .045)), .04), cap(p, V(0, 1.28, .43), V(0, 1.40, .385), .055, .035), .05), (-.18, 1.12, .28), (.18, 1.48, .60), .014, 'skin', s.head, .15)
    # Шляпа: тулья с заломом, поля волной, лента, листья
    P = curve([(0, 1.62, -.02), (0, 1.90, -.03), (.03, 2.14, -.04), (.15, 2.32, -.04), (.34, 2.36, .0), (.46, 2.24, .03)], 14); R = np.interp(np.linspace(0, 1, 14), [0, .25, .5, .72, .9, 1], [.430, .330, .235, .150, .085, .040])
    brim = lambda p: smax(np.abs(p[..., 1] - 1.615 - .10 * np.cos(np.arctan2(p[..., 0], p[..., 2]) * 2 + .3) * (p[..., 0] ** 2 + p[..., 2] ** 2) - .10 * np.abs(p[..., 0]) ** 2) - .024, (np.sqrt((p[..., 0] / .80) ** 2 + ((p[..., 2] - .02) / .66) ** 2) - 1) * .66, .03)
    s.shape(lambda p: smin(chain(p, P, R, .05), brim(p), .06), (-.90, 1.44, -.76), (.90, 2.50, .78), .024, 'hat', s.head, -.14)
    s.put(oring((0, 1.715, -.02), .425, .425, .034), 'band', s.head, .1); s.put(oring((0, 1.765, -.02), .408, .408, .032), 'band', s.head, .1); s.put(s.ring(V(0, 1.740, .425), .066, .018, 0, 24), 'gold', s.head, .9)
    for x, y, z, d, c in ((-.33, 1.80, .27, (-.9, .8, .2), 'fall'), (-.30, 1.78, .29, (-.35, 1., .3), 'leaf'), (-.36, 1.76, .24, (-1., .1, .2), 'leaf'), (.34, 1.78, .27, (.9, .7, .2), 'leaf'), (.36, 1.76, .25, (1., .1, .2), 'fall')): s.put(leaf((x, y, z), d, (0, .1, 1), .22, .055), c, s.head, .3)
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False); x, z = .80 * np.sin(a), .66 * np.cos(a) + .02; s.put(tube(np.stack([x, 1.617 + .10 * np.cos(np.arctan2(x, z) * 2 + .3) * (x * x + z * z) + .10 * np.abs(x) ** 2, z], -1), .021, 10, True), 'gold', s.head, .7)      # золотая кромка полей
    for x, y, z, r in ((-.44, 1.74, .33, .085), (-.55, 1.71, .25, .058)):      # мухоморы на полях
        s.put(tube([(x, y - .08, z), (x + .004, y, z), (x, y + .03, z)], [r * .42, r * .34, r * .34], 12), 'cream', s.head, .1); s.shape(lambda p: smax(ell(p, V(x, y + .015, z), V(r, r * .92, r)), y - .002 - p[..., 1], .012), (x - .12, y - .04, z - .12), (x + .12, y + .12, z + .12), .010, 'cap', s.head, .6)
        for t, f in ((-.5, .75), (.35, .95), (.9, .45), (-.1, 1.35), (-1.2, .5)): d = V(np.sin(t) * np.cos(f), np.sin(f), np.cos(t) * np.cos(f)); s.put(sphere(V(x, y + .015, z) + d * V(r, r * .92, r) * .97, np.full(3, r * .17), 10, 7), 'cream', s.head, .2)
    for i, (x, y, z, r) in enumerate(((.12, 1.99, .300, .046), (-.08, 2.09, .245, .036), (.17, 2.17, .205, .032))):      # звёзды на тулье
        star(s, seat(lambda p: chain(p, P, R, .05), x - .02, y, 1e-3) + V(0, .002, .006), r * 1.5, grad(lambda p: chain(p, P, R, .05), seat(lambda p: chain(p, P, R, .05), x - .02, y, 1e-3)[None])[0], 'gold', s.head)
    # Посох с огоньком
    X = .60; Z0 = .44; s.put(tube(curve([(X + .06, .0, Z0), (X + .02, .40, Z0 + .02), (X, .80, Z0), (X + .03, 1.02, Z0)], 16), np.linspace(.046, .052, 16), 12), 'wood', s.chest, .15)
    for q in ((( X + .02, .98, Z0), (X - .12, 1.10, Z0), (X - .16, 1.26, Z0), (X - .08, 1.38, Z0)), ((X + .03, .98, Z0), (X + .16, 1.10, Z0), (X + .21, 1.24, Z0), (X + .15, 1.36, Z0))): s.put(tube(curve(q, 12), np.linspace(.050, .018, 12), 10), 'wood', s.chest, .15)
    s.put(sphere(V(X + .025, 1.225, Z0), np.full(3, .130), 28, 20), 'orb', s.chest, 1.)
    t = np.linspace(0, 1, 40); s.put(tube(np.stack([X + .02 + .066 * np.sin(t * 15), .42 + t * .66, Z0 + .01 + .066 * np.cos(t * 15)], -1), .013, 7), 'leaf', s.chest, .2)      # вьюнок
    for q, d in ((.93, (1., .5, .3)), (.80, (-1., .4, .3)), (.99, (-.6, .9, .4)), (.62, (1., .3, .3))): t = (q - .42) / .66 * 15; s.put(leaf((X + .02 + .066 * np.sin(t), q, Z0 + .01 + .066 * np.cos(t)), d, (0, .1, 1), .12, .036), 'leaf', s.chest, .3)
    s.shape(lambda p: ell(p, V(0, .47, .585), V(.085, .060, .060)), (-.12, .38, .48), (.12, .56, .68), .012, 'gold', s.chest, .8)      # зажим на бороде
    s.put(oring((0, .93, .0), .40, .34, .075), 'hat', s.chest, -.14)
    return s.save(dict(base='#4d7a26', dark='#f0b48e', light='#f0b48e', belly='#f7f5f2', pink='#f0b48e', iris='#3f8f3a', nose='#e08a6a', brow='#f7f5f2', lid='#f2bd9a', blush='#ee7a5e', skin='#ee9f7a', hat='#4f8426', band='#7a4a22', gold='#e8b83a', wood='#7a5230', orb='#ffc94a', leaf='#9ad84a', fall='#f28a34', cap='#e0322a', cream='#fff6e6'))

FOES = {1: hedgehog, 2: squirrel, 3: raccoon, 4: hare, 6: fawn, 7: fox, 8: bear, 10: wizard}
