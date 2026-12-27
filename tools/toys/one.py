# Одна страница со всем внутри — показать модель: python3 tools/toys/one.py badger выход.html
import sys, os, json, base64
d = os.path.dirname(os.path.abspath(__file__)); R = lambda f, m='r': open(os.path.join(d, f), m, **({} if 'b' in m else {'encoding': 'utf8'})).read()
h = R('view.html').replace('<script src="toy.js"></script>', '<script>' + R('toy.js') + '</script>').replace('/*DATA*/', 'window.TOY_DATA=' + json.dumps({'meta': json.loads(R(sys.argv[1] + '.json')), 'bin': base64.b64encode(R(sys.argv[1] + '.bin', 'rb')).decode()}, ensure_ascii=False, separators=(',', ':')))
open(sys.argv[2], 'w', encoding='utf8').write(h); print(len(h) // 1024, 'КБ')
