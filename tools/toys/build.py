# Собирает модели питомцев: python3 tools/toys/build.py badger owl …  (без имён — всех), число — соперник Приключения. --solid — ещё и поле для check.js
import sys, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

PETS = ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp']
def foe(n):
    """Соперник Приключения по номеру — из словаря FOES одного из файлов foes/"""
    for f in sorted(os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foes'))):
        F = getattr(importlib.import_module('foes.' + f[:-3]), 'FOES', {}) if f.endswith('.py') and f[0] != '_' else {}
        if n in F: return F[n]()
    raise SystemExit('нет соперника %d в foes/' % n)

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    for name in [a for a in sys.argv[1:] if not a.startswith('--')] or PETS:
        # Число — соперник Приключения: 7 — лис из foes/w01.py, модель foe-7
        f = foe(int(name)) if name.isdigit() else importlib.import_module('pets.' + name).make()
        if '--solid' in sys.argv:                           # поле расстояний: насколько глубоко лапа зашла в голову и туловище
            lo, hi, n = V(-1.2, -.3, -1.0), V(1.2, 2.2, 1.0), (97, 101, 81); P = np.stack(np.meshgrid(*[np.linspace(lo[i], hi[i], n[i]) for i in range(3)], indexing='ij'), -1)
            with open(os.path.join(here, name + '.solid.bin'), 'wb') as o:
                for k in ('head', 'body'): o.write(np.concatenate([f[k](P[i:i + 8]) for i in range(0, n[0], 8)]).astype('<f4').tobytes())
