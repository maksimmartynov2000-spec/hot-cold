# Корона покорителя Приключения: предмет без питомца, нужен только снимок (tools/toys/prizes.js)
from foes.props import *
PAL = dict(gold='#f7bd32', dark='#d8921c', ruby='#e8294b', emer='#1fb469', saph='#3f86f2', velvet='#7b2fd0', plinth='#4a2fa6', plate='#ffd873')
def thing(name, build, acc=PAL):
    """Предмет на пустых костях: ни головы, ни лап. ball — шар головы — далеко внизу, чтобы не бросал тень"""
    s = Rig(name, list(acc)); build(s); return s.save(dict(acc, base='#ffffff', light='#ffffff', belly='#ffffff', iris='#ffffff', nose='#222222', brow='#222222', lid='#ffffff', pink='#ffffff', blush='#ffffff', metal=acc['gold']), ball=[0, -9, 0, .01])
def build(s):
    b = s.hips
    # Бархат внутри выглядывает между зубцами
    s.shape(lambda p: smax(ell(p, V(0, .98, 0), V(.56, .40, .52)), .86 - p[..., 1], .03), (-.62, .80, -.60), (.62, 1.42, .60), .022, 'velvet', b, .08)
    crown(s, (0, .80, 0), .54, .60, (13, 0, 0), gems=(), n=7, ball=.070, flare=.16, low=.40, bone=b, gloss=.95)
    # Камни крупнее, чем у боссов: корону видно и на маленькой иконке
    for i, col in ((0, 'ruby'), (1, 'emer'), (-1, 'saph')):
        t = 2 * np.pi * i / 7; d = rot(V(np.sin(t), 0, np.cos(t) * .92)[None], V(0, 0, 0), (-13, 0, 0))[0]; c = V(0, .80, 0) + rot(V(np.sin(t) * .585, .165, np.cos(t) * .585 * .92)[None], V(0, 0, 0), (-13, 0, 0))[0]
        gem(s, c - d * .012, .088 if i == 0 else .070, d, 'plate', b, .9); gem(s, c + d * .012, .068 if i == 0 else .053, d, col, b)
def make(): return thing('crown', build)
