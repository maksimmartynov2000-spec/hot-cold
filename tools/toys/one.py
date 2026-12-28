# Одна страница со всеми питомцами внутри: python3 tools/toys/one.py выход.html [питомцы…]
import sys, os, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pack import pack
d = os.path.dirname(os.path.abspath(__file__)); R = lambda f: open(os.path.join(d, f), encoding='utf8').read(); D = {}
for p in sys.argv[2:] or ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp']: m, z = pack(p); D[p] = dict(meta=m, zip=base64.b64encode(z).decode())
h = R('view.html').replace('<script src="../../js/toy.js"></script>', '<script>' + R('../../js/toy.js') + '</script>').replace('/*DATA*/', 'window.TOY_DATA=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')))
open(sys.argv[1], 'w', encoding='utf8').write(h); print(len(h) // 1024, 'КБ')
