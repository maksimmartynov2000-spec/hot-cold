# Проверка файла текстов партии: python3 -I tools/adventure/check.py <партия> <язык>
import re, sys, json, os
b, lang = int(sys.argv[1]), sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
def load(f):
    g = {}; exec(open(os.path.join(here, f), encoding='utf-8').read(), g); return g
S = load('spec%d.py' % b)['S']
T = load('t%d_%s.py' % (b, lang))
TELL = {'tellDir', 'tellParity', 'tellHalf', 'tellDiv3', 'tellDiv5', 'tellTens', 'tellUnits'}
bad = []
for i, (s, h) in enumerate(zip(S, T['H'])):
    keys = ['n', 'a1t', 'a1d', 'a2t', 'a2d', 'hi', 'a1', 'a2', 'luck', 'worry', 'win', 'lose'] if s.get('boss') else ['n', 't', 'd', 'hi', 'rule', 'luck', 'worry', 'win', 'lose']
    if sorted(h) != sorted(keys): bad.append((i, 'keys', sorted(h)))
    ons = [('a1', s['a1']), ('a2', s['a2'])] if s.get('boss') else ([('rule', s['on'])] if s.get('on') else [])
    for kind, on in ons:
        if ('{k}' in h.get(kind, '')) != (on[1] in TELL): bad.append((i, kind, on[1], h.get(kind)))
# Чужие буквы, кавычки другого языка, непарные ¡ ¿
ALIEN = {'es': r'[а-яёА-ЯЁ\u4e00-\u9fff“”„]', 'zh': r'[а-яёА-ЯЁ«»„]|[A-Za-z]{2,}|[\u4e00-\u9fff][,.!?:;]', 'en': r'[а-яёА-ЯЁ\u4e00-\u9fff«»„]',
         'fr': r'[а-яёА-ЯЁ\u4e00-\u9fff“”„]', 'de': r'[а-яёА-ЯЁ\u4e00-\u9fff«»”]', 'ru': r'[\u4e00-\u9fff“”]|[A-Za-z]{2,}'}
for i, h in enumerate(T['H']):
    for k, v in h.items():
        x = v.replace('{k}', '')
        if re.search(ALIEN[lang], x): bad.append((i, k, 'чужие буквы или знаки', v))
        if lang == 'es' and (v.count('¡') != v.count('!') or v.count('¿') != v.count('?')): bad.append((i, k, '¡! ¿?', v))
# Прозвища: не повторяются среди всех героев этого языка (вместе с прошлыми партиями и первыми 50)
names = [h['n'] for h in T['H']]
prev = []
for pb in range(1, b):
    prev += [h['n'] for h in load('t%d_%s.py' % (pb, lang))['H']]
root = os.path.join(here, '..', '..')
f50 = os.path.join(root, 'js/i18n-%s.js' % lang)
first = []
if os.path.exists(f50):
    src = open(f50, encoding='utf-8').read(); j = src.index('adv: {')
    first = json.JSONDecoder().raw_decode(src[j + 5:])[0]['names']
allnames = first + prev + names
# Прозвище: по-английски — до «the», по-китайски имя цельное, в остальных — после названия зверя
nick = (lambda n: (re.match(r'^(.*?) the ', n) or [None, ''])[1]) if lang == 'en' else (lambda n: '') if lang == 'zh' else (lambda n: ' '.join(n.split(' ')[1:]))
seen = {}
for k, n in enumerate(allnames):
    x = nick(n).lower()
    if x: seen.setdefault(x, []).append(n)
dups = [v for v in seen.values() if len(v) > 1 and any(n in names for n in v)]
print(lang, 'героев', len(T['H']), 'миров', len(T['WORLDS']), 'ошибок', len(bad), 'повторов имён', len(set(allnames)) != len(allnames))
for x in bad[:40]: print('  ', x)
print('  прозвища-повторы:', dups)
