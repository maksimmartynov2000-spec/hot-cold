# Модели для игры: python3 tools/toys/game.py [питомцы…]  (без имён собирает всех, с именами — только их)
# Собирает по две на питомца — подробную (меню, бой, свой экран) и лёгкую (мелкие карточки,
# первый показ), сжимает в icons/pets/*.bin и ставит в js/petlive.js и sw.js их отметку TOY_V:
# по ней телефон понимает, что модели новые
import sys, os, json, struct, hashlib, re, subprocess
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); root = os.path.join(here, '..', '..')
from pack import pack
from build import PETS

if __name__ == '__main__':
    jobs = [(p, l) for p in PETS for l in ('1', '1.75')]
    todo = [j for j in jobs if j[0] in (sys.argv[1:] or PETS)]
    for i in range(0, len(todo), 4):
        run = [subprocess.Popen([sys.executable, os.path.join(here, 'build.py'), p], env=dict(os.environ, TOY_LOD=l), stdout=subprocess.DEVNULL) for p, l in todo[i:i + 4]]
        assert not any(r.wait() for r in run)
    h = hashlib.sha256(); total = 0
    for p, l in jobs:
        n = p + ('' if l == '1' else '-s'); m, z = pack(n); j = json.dumps(m, ensure_ascii=False, separators=(',', ':')).encode(); b = struct.pack('<I', len(j)) + j + z
        open(os.path.join(root, 'icons', 'pets', n + '.bin'), 'wb').write(b); h.update(b); total += len(b)
    for f in ('js/petlive.js', 'sw.js'):
        f = os.path.join(root, f); s = open(f, encoding='utf8').read(); s, k = re.subn(r"TOY_V = '[0-9a-f]*'", "TOY_V = '" + h.hexdigest()[:8] + "'", s); assert k == 1
        open(f, 'w', encoding='utf8').write(s)
    print('моделей', len(jobs), 'всего', total // 1024, 'КБ', h.hexdigest()[:8])
