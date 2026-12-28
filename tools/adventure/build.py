# Сборка Приключения: правила (spec.py) → js/adventure.js (ADV_HEROES), тексты
# (t_<язык>.py) → js/adv-<язык>.js, сила (levels.json) → level и ADV_BRAIN_SHIFT.
# Запуск из корня репозитория: python3 -I tools/adventure/build.py .
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
root = sys.argv[1]
LANGS = ('ru', 'en', 'fr', 'de', 'es', 'zh')
def load(name):
    g = {}
    exec(open(os.path.join(here, name), encoding='utf-8').read(), g)
    return g
S = load('spec.py')['S']
assert len(S) == 50, len(S)          # миры 6–10
T = {l: load('t_%s.py' % l) for l in LANGS}
LV = json.load(open(os.path.join(here, 'levels.json')))
for i, s_ in enumerate(S):
    v = LV['level'].get(str(50 + i), 0)
    if v: s_['level'] = v
WORLDS_RU = T['ru']['WORLDS']

TELL = {'tellDir', 'tellParity', 'tellHalf'}
def acts(s):
    if s.get('boss'): return [('a1', s['a1']), ('a2', s['a2'])]
    return [('rule', s['on'])] if s.get('on') else []
# Проверки: у каждого героя все поля, {k} — ровно там, где правило что-то говорит
for lang, g in T.items():
    H = g['H']
    assert len(H) == len(S), (lang, len(H))
    names = [h['n'] for h in H]
    assert len(set(names)) == len(names), (lang, [n for n in names if names.count(n) > 1])
    for i, h in enumerate(H):
        s = S[i]
        keys = ['n', 'a1t', 'a1d', 'a2t', 'a2d', 'hi', 'a1', 'a2', 'luck', 'worry', 'win', 'lose'] if s.get('boss') \
            else ['n', 't', 'd', 'hi', 'rule', 'luck', 'worry', 'win', 'lose']
        assert sorted(h) == sorted(keys), (lang, i, sorted(h))
        assert all(isinstance(h[k], str) and h[k].strip() for k in keys), (lang, i)
        for kind, on in acts(s):
            assert ('{k}' in h[kind]) == (on[1] in TELL), (lang, i, kind, h[kind])
        for k in keys:
            if k not in ('rule', 'a1', 'a2'):
                assert '{k}' not in h[k], (lang, i, k)
            assert not re.search(r'\{(?!k\})', h[k]), (lang, i, k, h[k])

def js(v):
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return repr(v)
    if isinstance(v, str): return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    if isinstance(v, list): return '[' + ', '.join(js(x) for x in v) + ']'
    raise TypeError(v)
ORDER = ['boss', 'icon', 'on', 'a1icon', 'a1', 'a2icon', 'a2', 'pick', 'level']
lines = ['// Герои миров 6–10: правило — запись, а не функция (см. advCompile). Номер',
         '// героя n = 50 + индекс; тексты — в js/adv-<язык>.js в том же порядке',
         'const ADV_HEROES = [']
for i, s in enumerate(S):
    if i % 10 == 0:
        w = 5 + i // 10
        lines.append('  // %d · %s (%d–%d)' % (w + 1, WORLDS_RU[w - 5], 51 + i, 60 + i))
    extra = [k for k in s if k not in ORDER]
    assert not extra, extra
    lines.append('  { ' + ', '.join('%s: %s' % (k, js(s[k])) for k in ORDER if k in s) + ' },')
lines[-1] = lines[-1].rstrip(',')
lines.append('];')
block = '\n'.join(lines) + '\n'

path = os.path.join(root, 'js', 'adventure.js')
src = open(path, encoding='utf-8').read()
start = src.find('// Герои миров 6–10: правило — запись')
end = src.index('];\n', start) + 3
src = src[:start] + block + src[end:]
# Сдвиг силы миров с шестого (подобран симуляцией): ADV_BRAIN_SHIFT[5…]
m = re.search(r'const ADV_BRAIN_SHIFT = \[([^\]]*)\];', src)
head = [x.strip() for x in m.group(1).split(',')][:5]
vals = head + ['%g' % LV['shift'][str(w)] for w in range(5, 10)]
src = src[:m.start()] + 'const ADV_BRAIN_SHIFT = [' + ', '.join(vals) + '];' + src[m.end():]
open(path, 'w', encoding='utf-8').write(src)

HEAD = {
    'ru': 'Приключение: тексты соперников миров 6–{w} (герои 51–{n}) на русском.',
    'en': 'Adventure: rival texts for worlds 6–{w} (heroes 51–{n}) in English.',
    'fr': 'Aventure : textes des adversaires des mondes 6 à {w} (héros 51–{n}) en français.',
    'de': 'Abenteuer: Texte der Gegner der Welten 6–{w} (Helden 51–{n}) auf Deutsch.',
    'es': 'Aventura: textos de los rivales de los mundos 6–{w} (héroes 51–{n}) en español.',
    'zh': '冒险：第 6–{w} 个世界对手的台词（英雄 51–{n}），简体中文。',
}
NBSP = ' '
def tidy(lang, v):
    v = v.replace('⚡ +1 ', '⚡' + NBSP + '+1' + NBSP)
    if lang == 'fr':
        v = re.sub(r' ([!?:;»])', NBSP + r'\1', v)
        v = v.replace('« ', '«' + NBSP)
    return v
for lang, g in T.items():
    H = g['H']
    cast = [{k: tidy(lang, v) for k, v in h.items() if k != 'n'} for h in H]
    out = ['// ' + HEAD[lang].replace('{w}', str(5 + len(H) // 10)).replace('{n}', str(50 + len(H))),
           '// Грузится, когда нужен (advLoadPack в js/adventure.js); порядок — как в ADV_HEROES',
           'ADV_PACKS.%s = {' % lang,
           '  "worlds": ' + json.dumps(g['WORLDS'], ensure_ascii=False) + ',',
           '  "names": [']
    for i, h in enumerate(H):
        out.append('    ' + json.dumps(h['n'], ensure_ascii=False) + (',' if i < len(H) - 1 else ''))
    out.append('  ],')
    out.append('  "cast": [')
    for i, c in enumerate(cast):
        out.append('    ' + json.dumps(c, ensure_ascii=False) + (',' if i < len(cast) - 1 else ''))
    out.append('  ]')
    out.append('};')
    open(os.path.join(root, 'js', 'adv-%s.js' % lang), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('ok: правил', len(S), 'текстов', len(T['ru']['H']))
