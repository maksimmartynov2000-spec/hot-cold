# Собирает разметку заставки (6 сцен) и скрипт выбора сцены/языка и вставляет в index.html
import json, math, os, random, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
f = lambda x: ('%.1f' % x).rstrip('0').rstrip('.')

def defs():
    return ('<defs>'
      '<linearGradient id="splCold" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a8fc4"/><stop offset="1" stop-color="#6fd8ff"/></linearGradient>'
      '<linearGradient id="splHot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b5c"/><stop offset=".6" stop-color="#ff7a45"/><stop offset="1" stop-color="#ffd166"/></linearGradient>'
      '<radialGradient id="splGlowHot"><stop offset="0" stop-color="#ffb347" stop-opacity=".8"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="splGlowCold"><stop offset="0" stop-color="#9be7ff" stop-opacity=".7"/><stop offset="1" stop-color="#4cc9f0" stop-opacity="0"/></radialGradient>'
      '<linearGradient id="splFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d00"/><stop offset=".5" stop-color="#ff9a2e"/><stop offset="1" stop-color="#fff1a0"/></linearGradient>'
      '<linearGradient id="splIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bff0ff"/><stop offset="1" stop-color="#4cc9f0"/></linearGradient>'
      '<radialGradient id="splMeet"><stop offset="0" stop-color="#fff8e0"/><stop offset=".45" stop-color="#ffd166"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="splLava" cy=".2"><stop offset="0" stop-color="#ffd166"/><stop offset=".35" stop-color="#ff7a45"/><stop offset=".8" stop-color="#c81d3a" stop-opacity=".7"/><stop offset="1" stop-color="#5a0f2a" stop-opacity="0"/></radialGradient>'
      '</defs>')

def flake(x, y, r, sw='#e6f6ff', w=2):
    s = ''
    for a in (0, 60, 120):
        dx, dy = r * math.cos(math.radians(a)), r * math.sin(math.radians(a))
        s += '<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (f(x - dx), f(y - dy), f(x + dx), f(y + dy))
    return '<g stroke="%s" stroke-width="%s" stroke-linecap="round">%s</g>' % (sw, w, s)

def flame(x, base, h, w):
    return 'M %s %s C %s %s %s %s %s %s C %s %s %s %s %s %s Z' % (f(x - w), f(base), f(x - w * 1.2), f(base - h * .5), f(x - w * .2), f(base - h * .75), f(x), f(base - h),
                                                                  f(x + w * .3), f(base - h * .7), f(x + w * 1.2), f(base - h * .45), f(x + w), f(base))

# ---------- 1. Термометр ----------
s1 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs()
s1 += '<circle class="s1-glow" cx="200" cy="210" r="70" fill="url(#splGlowHot)"/>'
s1 += ''.join('<line class="s1-tick" style="--d:%ss" x1="160" y1="%d" x2="%d" y2="%d" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/>' % (f(.2 + i * .08), y, 174 if i % 2 else 168, y) for i, y in enumerate(range(50, 181, 13)))
s1 += '<rect x="182" y="18" width="36" height="180" rx="18" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.4)" stroke-width="3"/>'
s1 += '<rect class="s1-merc" x="191" y="34" width="18" height="176" rx="9" fill="url(#splCold)"/>'
s1 += '<g class="s1-hot"><rect class="s1-merc" x="191" y="34" width="18" height="176" rx="9" fill="url(#splHot)"/></g>'
s1 += '<circle cx="200" cy="212" r="32" fill="url(#splCold)" stroke="rgba(255,255,255,.4)" stroke-width="3"/>'
s1 += '<circle class="s1-bulbhot" cx="200" cy="212" r="30" fill="url(#splHot)"/>'
s1 += '<ellipse cx="190" cy="202" rx="8" ry="5" fill="#fff" opacity=".45"/>'
s1 += ''.join('<circle class="s1-bub" style="--d:%ss" cx="%s" cy="200" r="%s" fill="#fff8e0"/>' % (f(5.6 + i * .45), f(195 + (i % 3) * 5), f(2.4 + (i % 2))) for i in range(6))
s1 += '<g class="s1-snow">' + flake(110, 176, 22, '#bff0ff', 3) + '<circle cx="110" cy="176" r="4" fill="#bff0ff"/></g>'
s1 += '<g class="s1-fire"><g class="s1-flame"><path d="%s" fill="url(#splFlame)"/><path d="%s" fill="#fff1a0" opacity=".85"/></g></g>' % (flame(292, 96, 62, 22), flame(292, 96, 30, 10))
s1 += ''.join('<circle class="s1-spark" style="--d:%ss" cx="%s" cy="20" r="2.6" fill="#ffd166"/>' % (f(6 + i * .4), f(188 + i * 6)) for i in range(5))
s1 += '</svg>'

# ---------- 2. Числовая прямая ----------
X = lambda n: 40 + (n - 1) * 320 / 99
s2 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs()
# Где ещё может быть число после каждой догадки (число — 33): 1–100, 1–49, 26–49, 26–36, 32–34
for i, (lo, hi) in enumerate([(1, 100), (1, 49), (26, 49), (26, 36), (32, 34)]):
    s2 += '<rect class="s2-range r%d" x="%s" y="158" width="%s" height="24" rx="12" fill="rgba(255,209,102,.18)" stroke="rgba(255,209,102,.4)" stroke-width="1.5"/>' % (
        i, f(X(lo) - 6), f(X(hi) - X(lo) + 12))
s2 += '<line class="s2-line" x1="40" y1="170" x2="360" y2="170" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/>'
s2 += ''.join('<line class="s2-tick" x1="%s" y1="%d" x2="%s" y2="%d" stroke="rgba(255,255,255,.45)" stroke-width="2"/>' % (f(X(n)), 162 if n in (1, 50, 100) else 165, f(X(n)), 178 if n in (1, 50, 100) else 175) for n in [1] + list(range(10, 101, 10)))
s2 += ''.join('<text class="s2-num" x="%s" y="202" text-anchor="middle" font-size="15" font-weight="800" fill="rgba(255,255,255,.6)">%d</text>' % (f(X(n)), n) for n in (1, 50, 100))
labs = [(50, .9, 2.25, '#6fd8ff'), (25, 2.3, 3.5, '#7de2d1'), (37, 3.5, 4.6, '#ffd166'), (31, 4.6, 5.65, '#ff9a3c')]
s2 += ''.join('<text class="s2-lab" style="--d:%ss;--o:%ss" x="%s" y="138" text-anchor="middle" font-size="20" font-weight="900" fill="%s">%d</text>' % (f(d), f(o), f(X(n)), c, n) for n, d, o, c in labs)
s2 += '<g class="s2-dot"><circle cx="40" cy="170" r="11" fill="#140f33" stroke="#fff" stroke-width="2.5"/>'
cols = ['#4cc9f0', '#2ec4b6', '#ffd166', '#ff9a3c', '#ff3b5c']
s2 += ''.join('<circle class="s2-c c%d" cx="40" cy="170" r="7" fill="%s"/>' % (i, c) for i, c in enumerate(cols)) + '</g>'
s2 += ''.join('<circle class="s2-hit" style="--d:%ss" cx="%s" cy="170" r="14" fill="none" stroke="#ff7a45" stroke-width="3"/>' % (d, f(X(33))) for d in ('5.8', '6.6'))
s2 += '<g class="s2-found"><text x="%s" y="132" text-anchor="middle" font-size="44" font-weight="900" fill="url(#splHot)">33</text></g>' % f(X(33))
s2 += '</svg>'

# ---------- 3. Иней и пламя ----------
s3 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs()
s3 += '<ellipse cx="90" cy="140" rx="120" ry="110" fill="url(#splGlowCold)" opacity=".6"/><ellipse cx="310" cy="160" rx="120" ry="110" fill="url(#splGlowHot)" opacity=".6"/>'
rnd = random.Random(7)
ice = [(0, 40, 120, 14), (0, 80, 150, 18), (0, 125, 175, 22), (0, 170, 150, 18), (0, 212, 118, 15), (0, 245, 90, 12), (0, 20, 80, 10)]
for i, (x, y, l, w) in enumerate(ice):
    s3 += '<polygon class="s3-ice" style="--d:%ss" points="%s,%s %s,%s %s,%s" fill="url(#splIce)" opacity=".92"/>' % (f(.3 + i * .35), x, y - w, f(x + l), y, x, y + w)
    s3 += '<polygon class="s3-ice" style="--d:%ss" points="%s,%s %s,%s %s,%s" fill="#ffffff" opacity=".55"/>' % (f(.45 + i * .35), f(x + l * .35), y - w * .3, f(x + l * .8), f(y - w * 1.6), f(x + l * .5), y)
for i, (x, h, w) in enumerate([(392, 150, 26), (360, 200, 30), (326, 170, 26), (296, 210, 30), (268, 150, 24), (244, 110, 20)]):
    s3 += '<path class="s3-fire" style="--d:%ss" d="%s" fill="url(#splFlame)" opacity=".95"/>' % (f(.4 + i * .35), flame(x, 262, h, w))
    s3 += '<path class="s3-fire" style="--d:%ss" d="%s" fill="#fff1a0" opacity=".7"/>' % (f(.55 + i * .35), flame(x, 262, h * .5, w * .45))
s3 += ''.join('<g class="s3-flake" style="--d:%ss">%s</g>' % (f(1 + i * .5), flake(30 + i * 34, 20 + (i % 3) * 18, 5 + (i % 2) * 2, '#ffffff', 1.6)) for i in range(5))
s3 += ''.join('<circle class="s3-ember" style="--d:%ss" cx="%s" cy="%s" r="%s" fill="%s"/>' % (f(1.2 + i * .37), f(250 + i * 17), f(180 - (i % 3) * 20), f(2 + (i % 3) * .8), ['#ffd166', '#ff9a3c', '#fff1a0'][i % 3]) for i in range(8))
s3 += ''.join('<circle class="s3-steam" style="--d:%ss" cx="%s" cy="120" r="%s" fill="rgba(255,255,255,.55)"/>' % (f(4.6 + i * .5), f(188 + i * 8), 9 + i % 2 * 3) for i in range(4))
s3 += '<circle class="s3-meet" cx="200" cy="140" r="34" fill="url(#splMeet)"/>'
s3 += '<g class="s3-orbit">' + flake(200, 92, 9, '#bff0ff', 2.4) + '<path d="%s" fill="url(#splFlame)"/></g>' % flame(200, 200, 22, 9)
s3 += '</svg>'

# ---------- 4. Питомцы ----------
pets = [('badger', 2, .4), ('penguin', 34.5, 1.7), ('dragon', 67, 3.0)]
s4 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs() + '<ellipse class="s4-floor" cx="200" cy="246" rx="190" ry="22" fill="url(#splGlowCold)" opacity=".6"/></svg>'
for k, left, d in pets:
    s4 += '<div class="s4-pet" style="left:%s%%;--d:%ss"><img class="idle" alt="" src="icons/pets/%s_idle.webp"><img class="happy" alt="" src="icons/pets/%s_happy.webp"></div>' % (left, d, k, k)
    for j, (dx, dy) in enumerate([(4, 18), (26, 8), (14, 0)]):
        s4 += '<span class="s4-star" style="left:%s%%;top:%s%%;--d:%ss">✨</span>' % (f(left + dx), dy + 10, f(d + .8 + j * .15))

# ---------- 5. Карта Приключения ----------
s5 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs()
zones = [(180, 80, '#2bd18f', .2), (100, 80, '#a3e635', 1.3), (36, 64, '#42c8ff', 2.4)]
for y, h, c, d in zones:
    s5 += '<rect class="s5-zone" style="--d:%ss" x="20" y="%d" width="360" height="%d" rx="22" fill="%s" opacity=".14"/>' % (f(d), y, h, c)
s5 += '<g class="s5-rays">' + ''.join('<polygon points="200,44 %s,%s %s,%s" fill="rgba(255,209,102,.22)"/>' % (
    f(200 + 52 * math.cos(math.radians(a - 7))), f(44 + 52 * math.sin(math.radians(a - 7))), f(200 + 52 * math.cos(math.radians(a + 7))), f(44 + 52 * math.sin(math.radians(a + 7)))) for a in range(0, 360, 30)) + '</g>'
pts = [(200, 250), (250, 236), (290, 218), (270, 196), (220, 182), (160, 170), (120, 150), (150, 128), (210, 116), (270, 102), (290, 84), (250, 72), (215, 66)]
for i, (x, y) in enumerate(pts):
    zc = '#2bd18f' if y > 180 else '#a3e635' if y > 100 else '#42c8ff'
    s5 += '<circle class="s5-step" style="--d:%ss" cx="%d" cy="%d" r="%s" fill="%s" stroke="#fff" stroke-width="2"/>' % (f(.4 + i * .3), x, y, 7 if i % 4 == 0 else 5, zc)
s5 += '</svg>'
for e, x, y, d in [('🌲', 70, 214, .6), ('🦉', 340, 226, 1.0), ('🌴', 330, 140, 1.7), ('🦜', 66, 126, 2.1), ('🐙', 80, 64, 2.9), ('🐠', 340, 60, 3.3)]:
    s5 += '<span class="s5-mark" style="left:%s%%;top:%s%%;--d:%ss">%s</span>' % (f(x / 4), f(y / 2.6), f(d), e)
s5 += '<span class="s5-chest"><i>🎁</i></span>'

# ---------- 6. Ночное небо ----------
s6 = '<svg viewBox="0 0 400 260" aria-hidden="true">' + defs()
rnd = random.Random(11)
for i in range(46):
    x, y = rnd.uniform(10, 390), rnd.uniform(6, 190)
    s6 += '<circle class="s6-star" style="--d:%ss;--t:%ss" cx="%s" cy="%s" r="%s" fill="#fff"/>' % (f(rnd.uniform(.1, 2.2)), f(rnd.uniform(1.6, 3.4)), f(x), f(y), f(rnd.uniform(.8, 2.2)))
seven = [(118, 48), (176, 48), (160, 80), (146, 112)]
three = [(214, 48), (266, 50), (246, 78), (268, 100), (216, 114)]
for pts, d0 in ((seven, 2.0), (three, 2.7)):
    s6 += '<polyline class="s6-line" style="--d:%ss" points="%s" fill="none" stroke="rgba(255,209,102,.45)" stroke-width="2" stroke-dasharray="3 5"/>' % (f(d0 + .5), ' '.join('%d,%d' % p for p in pts))
    s6 += ''.join('<circle class="s6-dig" style="--d:%ss" cx="%d" cy="%d" r="4.5" fill="#ffd166"/>' % (f(d0 + j * .12), x, y) for j, (x, y) in enumerate(pts))
s6 += '<ellipse class="s6-lava" cx="300" cy="250" rx="130" ry="30" fill="url(#splLava)"/>'
s6 += '<g class="s6-shoot"><line x1="210" y1="126" x2="300" y2="214" stroke="#fff1b0" stroke-width="3" stroke-linecap="round" opacity=".55"/><circle cx="300" cy="214" r="5" fill="#fff"/></g>'
s6 += ''.join('<circle class="s6-boom" cx="300" cy="218" r="14" fill="none" stroke="%s" stroke-width="3"/>' % c for c in ('#ffd166',))
s6 += ''.join('<circle class="s6-spark" style="--d:%ss" cx="%s" cy="232" r="%s" fill="%s"/>' % (f(5 + i * .3), f(250 + i * 14), f(2 + i % 3 * .7), ['#ffd166', '#ff7a45', '#fff1a0'][i % 3]) for i in range(8))
s6 += '</svg>'

scenes = [s1, s2, s3, s4, s5, s6]
# Свои id градиентов у каждой сцены: при одинаковых браузер берёт первый — из
# скрытой сцены — и градиент не рисуется
scenes = [sc.replace('id="spl', 'id="s%dspl' % (i + 1)).replace('url(#spl', 'url(#s%dspl' % (i + 1)) for i, sc in enumerate(scenes)]
dust_cols = ['#ffd166', '#6fd8ff', '#ff7a45']
dust = ''.join('<b style="left:%d%%;--t:%ss;--d:%ss;--x:%dpx;--c:%s"></b>' % ((i * 37 + 11) % 100, 9 + (i * 7) % 7, f((i * 1.3) % 9), ((i * 53) % 60) - 30, dust_cols[i % 3]) for i in range(14))
stage = ''.join('<div class="spl-sc" data-sc="%d">%s</div>' % (i + 1, s) for i, s in enumerate(scenes))

TEXT = {
 'ru': {'eye': 'Игра в числа', 'tap': 'Коснитесь, чтобы начать', 'steps': [
   ['Меряем температуру', 'Холодно… теплее…', 'Горячо!', 'Ртуть закипает', 'Почти готово'],
   ['Загадываем число', 'Первая догадка — 50', 'Теплее… ещё теплее', 'Лава! Число найдено', 'Готовим поле'],
   ['Морозим числа', 'Разжигаем огонь', 'Холод встречает жару', 'Лёд тает', 'Всё готово'],
   ['Будим питомцев', 'Барсук протирает очки', 'Пингвин надевает фуражку', 'Дракон разминает крылья', 'Все в сборе!'],
   ['Раскладываем карту', 'Волшебный лес', 'Джунгли', 'Морская глубина', 'Сундук ждёт!'],
   ['Зажигаем звёзды', 'Считаем созвездия', 'Загадываем желание', 'Падающая звезда!', 'Прямо в лаву!']]},
 'en': {'eye': 'A number game', 'tap': 'Tap to start', 'steps': [
   ['Taking the temperature', 'Cold… warmer…', 'Hot!', 'The mercury is boiling', 'Almost ready'],
   ['Thinking of a number', 'First guess — 50', 'Warmer… even warmer', 'Lava! Number found', 'Setting up the board'],
   ['Freezing the numbers', 'Lighting the fire', 'Cold meets heat', 'The ice is melting', 'All set'],
   ['Waking the pets', 'Badger polishes his glasses', 'Penguin puts on his cap', 'Dragon stretches his wings', 'Everyone’s here!'],
   ['Unfolding the map', 'Magic Forest', 'Jungle', 'Deep Sea', 'The chest awaits!'],
   ['Lighting the stars', 'Counting constellations', 'Making a wish', 'A shooting star!', 'Right into the lava!']]},
 'fr': {'eye': 'Un jeu de nombres', 'tap': 'Touche pour commencer', 'steps': [
   ['On prend la température', 'Froid… plus chaud…', 'Chaud !', 'Le mercure bout', 'Presque prêt'],
   ['On pense à un nombre', 'Premier essai — 50', 'Plus chaud… encore plus', 'Lave ! Nombre trouvé', 'On prépare le terrain'],
   ['On gèle les nombres', 'On allume le feu', 'Le froid rencontre le chaud', 'La glace fond', 'Tout est prêt'],
   ['On réveille les compagnons', 'Le blaireau essuie ses lunettes', 'Le pingouin met sa casquette', 'Le dragon étire ses ailes', 'Tout le monde est là !'],
   ['On déplie la carte', 'Forêt magique', 'Jungle', 'Fonds marins', 'Le coffre t’attend !'],
   ['On allume les étoiles', 'On compte les constellations', 'On fait un vœu', 'Une étoile filante !', 'Droit dans la lave !']]},
 'de': {'eye': 'Ein Zahlenspiel', 'tap': 'Tippe, um zu starten', 'steps': [
   ['Wir messen die Temperatur', 'Kalt… wärmer…', 'Heiß!', 'Das Quecksilber kocht', 'Fast fertig'],
   ['Wir denken an eine Zahl', 'Erster Tipp — 50', 'Wärmer… noch wärmer', 'Lava! Zahl gefunden', 'Das Spielfeld wird vorbereitet'],
   ['Wir frieren die Zahlen ein', 'Wir zünden das Feuer an', 'Kälte trifft Hitze', 'Das Eis schmilzt', 'Alles bereit'],
   ['Wir wecken die Haustiere', 'Der Dachs putzt seine Brille', 'Der Pinguin setzt die Mütze auf', 'Der Drache streckt die Flügel', 'Alle sind da!'],
   ['Wir falten die Karte auf', 'Zauberwald', 'Dschungel', 'Tiefsee', 'Die Truhe wartet!'],
   ['Wir zünden die Sterne an', 'Wir zählen Sternbilder', 'Wir wünschen uns was', 'Eine Sternschnuppe!', 'Mitten in die Lava!']]},
}
for l, T in TEXT.items():
    assert len(T['steps']) == 6 and all(len(s) == 5 for s in T['steps']), l

js = r"""(function(){var el=document.getElementById('splash');if(!el)return;var q=location.search,T=%s;
var m=/[?&]splash=(\d+)/.exec(q),upd=false;try{upd=sessionStorage.getItem('hc_upd')==='1';sessionStorage.removeItem('hc_upd');}catch(e){}
var forced=m||window.__splash;if((navigator.webdriver&&!forced)||upd){el.remove();window.__SPLASH={ms:0,skip:true,upd:upd};return;}
var ms=m&&+m[1]>1?+m[1]:(+window.__splash>1?+window.__splash:15000),N=6,K='hc_splash_scene',k,w=/[?&]scene=(\d+)/.exec(q);
if(w){k=(Math.max(1,+w[1])-1)%%N;}else{var last=-1;try{last=parseInt(localStorage.getItem(K),10);}catch(e){}
if(last>=0&&last<N){k=Math.floor(Math.random()*(N-1));if(k>=last)k++;}else k=Math.floor(Math.random()*N);}
try{localStorage.setItem(K,String(k));}catch(e){}
var L='en';try{L=localStorage.getItem('hc_lang')||'en';}catch(e){}if(!T[L])L='en';var t=T[L];
document.documentElement.classList.add('spl-on');el.setAttribute('data-sc',String(k+1));
el.style.setProperty('--dur',ms+'ms');el.style.setProperty('--step',Math.round(ms/5)+'ms');
document.getElementById('splEye').textContent=t.eye;document.getElementById('splTap').textContent=t.tap;
var st=document.getElementById('splSteps'),h='';for(var i=0;i<5;i++)h+='<span style="animation-delay:calc(var(--step,3s)*'+i+')">'+t.steps[k][i]+'</span>';st.innerHTML=h;
window.__SPLASH={ms:ms,scene:k+1};})();""" % json.dumps({l: {'eye': T['eye'], 'tap': T['tap'], 'steps': T['steps']} for l, T in TEXT.items()}, ensure_ascii=False)

html = ('<!-- Заставка при запуске (splash.css, js/main.js — runSplash): шесть сцен из мира игры, каждый\n'
 '     запуск — случайная, но не та, что в прошлый раз (?scene=1…6 — нужная). Держится 15 с и до конца\n'
 '     загрузки; после ~7 с и загрузки — «Коснитесь, чтобы начать». Разметку собирает\n'
 '     tools/splash/build.py — правьте там. Скрипт ниже выбирает сцену и язык подписей сразу,\n'
 '     до остальных скриптов. В автотестах и после перезагрузки от обновления заставки нет -->\n'
 '<div id="splash" class="splash" role="img" aria-label="Hot or Cold"><div class="spl-dust">' + dust + '</div><div class="spl-in">\n'
 '<div class="spl-eyebrow" id="splEye"></div>\n<div class="spl-stage">' + stage + '</div>\n'
 '<h1 class="spl-title">Hot or Cold</h1>\n<div class="spl-load"><div class="spl-bar"><i></i></div><div class="spl-steps" id="splSteps"></div></div>\n'
 '</div><div class="spl-tap" id="splTap"></div></div>\n<script src="js/splash.js"></script>\n')

if __name__ == '__main__':
    p = ROOT + '/index.html'; s = open(p, encoding='utf-8').read()
    a = s.index('<!-- Заставка'); b = s.index('<div class="card" id="card">')
    s = s[:a] + html + s[b:]
    open(p, 'w', encoding='utf-8').write(s)
    # Выбор сцены и языка — отдельным файлом (в index.html встроенного кода нет), подключён сразу за разметкой
    open(ROOT + '/js/splash.js', 'w', encoding='utf-8').write(
        '// Заставка: выбор сцены и языка подписей, до остальных скриптов. Собирает tools/splash/build.py — правьте там.\n' + js + '\n')
    print('ok', len(html))
