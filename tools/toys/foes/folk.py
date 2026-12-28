# Заготовка людей и гномов: лицо, борода, волосы, шерсть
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
def beard(s, long=.27, w=.44, fur=.85, face=1.44, tip=.03, wave=0.):
    f = lambda p: smax(smin(smin(ell(p, V(0, 1.06, .16), V(w, .240, .330)), ell(p, V(0, .84, .30), V(w * .75, .310, .240)), .12), chain(p, [V(0, .72, .38), V(wave, .50, .42), V(-wave, long, .42)], [w * .54, w * .36, tip], .08), .10) + lk(p), -ell(p, V(0, face, .12), V(.360, .270, .60)), .05)
    return wool(s, f, (-w - .14, long - .12, -.24), (w + .14, 1.36, .76), fur)
def hair(s, L=.86, r=.13, fur=.8, x=.455): return wool(s, lambda p: chain(mirror(p), [V(x - .055, 1.54, -.02), V(x, 1.28, -.06), V(x + .015, 1.02, -.02), V(x + .065, L, .04)], [r * .80, r * 1.08, r, r * .25], .06) + lk(p) * .6, (-x - .26, L - .12, -.28), (x + .26, 1.72, .26), fur)
FOES = {}
