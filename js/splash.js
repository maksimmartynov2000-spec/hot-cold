// ================= ЗАСТАВКА: ШЕСТЬ МУЛЬТИКОВ =================
// Полноэкранные сцены на холсте, каждая — маленькая история на 15 секунд:
//   1 — Барсук и Пингвин угадывают число снежками; 2 — Дракон вылетает из вулкана
//   и ищет число среди облаков; 3 — Краб и Креветка ныряют к сундуку; 4 — Филин и Тукан летят над
//   мирами Приключения; 5 — Хамелеон меняет цвет, подбираясь к числу; 6 — все
//   восемь питомцев у костра.
// Подписей в сцене пять, каждая — ровно про то, что сейчас на экране (по 3 с).
// Подсказки в сценах 1, 2 и 5 — настоящие, как в игре на 1–100: их сверяет тест.
// Каждый запуск — случайная сцена, но не та, что в прошлый раз; ?scene=1…6 —
// нужная, ?splash=мс — длительность. Питомцев оживляет js/petlive.js. Конец
// заставки, касание и загрузка — runSplash в js/main.js, разметка — index.html,
// стили — splash.css. Файл стартует раньше остальных скриптов и от них не зависит.
// Полоса внизу на iPhone: у игры с иконки окно страницы короче экрана ровно на строку
// состояния. Сколько не хватает — в --gap (styles.css, splash.css); в браузере там 0
function fitGap() {
  const h = document.documentElement, S = window.screen, up = innerHeight > innerWidth, a = Math.min(S.width, S.height), b = Math.max(S.width, S.height);   // просто screen — в игре имя открытого экрана
  const d = navigator.standalone === true && Math.abs(innerWidth - (up ? a : b)) < 2 ? (up ? b : a) - innerHeight : 0, gap = d > 10 && d <= 100 ? d : 0;
  h.style.setProperty('--gap', gap / (parseFloat(getComputedStyle(h).zoom) || 1) + 'px'); h.classList.toggle('gap', gap > 0);
}
fitGap(); addEventListener('resize', fitGap);
(function () {
  'use strict';
  const el = document.getElementById('splash');
  if (!el) return;
  const BANDS = {
    ru: ['Очень холодно', 'Холодно', 'Прохладно', 'Тепло', 'Жарко', 'Горячо', 'Очень горячо', 'Лава', 'В точку!'],
    en: ['Very cold', 'Cold', 'Chilly', 'Warm', 'Hot', 'Very hot', 'Burning', 'Lava', 'Bullseye!'],
    fr: ['Très froid', 'Froid', 'Frais', 'Tiède', 'Chaud', 'Très chaud', 'Brûlant', 'Lave', 'Dans le mille !'],
    de: ['Sehr kalt', 'Kalt', 'Kühl', 'Warm', 'Heiß', 'Sehr heiß', 'Glühend', 'Lava', 'Volltreffer!'],
    es: ['Muy frío', 'Frío', 'Fresco', 'Templado', 'Caliente', 'Muy caliente', 'Ardiendo', 'Lava', '¡En el blanco!'],
    zh: ['很冷', '冷', '微凉', '温暖', '热', '很热', '滚烫', '岩浆', '正中靶心！'],
  };
  BANDS['en-GB'] = BANDS.en;
  const COL = ['#93c5fd', '#38bdf8', '#2dd4bf', '#fbbf24', '#fb923c', '#f87171', '#ff5733', '#ff4500', '#4ade80'];
  const T = {
    ru: { eye: 'Игра в числа', tap: 'Коснитесь, чтобы начать', m: 'м', steps: [
      ['Угадываем число снежками', '90 — холодно, 60 — прохладно', '45 — уже жарко!', '37 — в точку!', 'Теперь ваша очередь!'],
      ['Дракон вылетает из вулкана!', '40 — холодно', '75 — уже тепло', '95 — жарко, но перелёт!', '88 — в точку!'],
      ['Ныряем за сокровищем!', 'Всё глубже и глубже', 'Смотрите, кит!', '50 метров — дно!', 'Сундук открыт!'],
      ['Волшебный лес', 'Джунгли', 'Морская глубина', 'Огненные горы', 'А всего миров — 50!'],
      ['10 — очень холодно', '45 — прохладно', '60 — тепло', '71 — лава!', '72 — в точку!'],
      ['Вечер у костра', 'Все восемь друзей в сборе', 'Искры летят к звёздам', 'Звёзды складываются в число', 'Пора играть!']] },
    en: { eye: 'A number game', tap: 'Tap to start', m: 'm', steps: [
      ['Guessing with snowballs', '90 — cold, 60 — chilly', '45 — hot already!', '37 — bullseye!', 'Now it’s your turn!'],
      ['Dragon bursts out of the volcano!', '40 — cold', '75 — warm already', '95 — hot, but too high!', '88 — bullseye!'],
      ['Diving for treasure!', 'Deeper and deeper', 'Look, a whale!', '50 meters — the bottom!', 'The chest is open!'],
      ['Magic Forest', 'Jungle', 'Deep Sea', 'Fire Mountains', '50 worlds in all!'],
      ['10 — very cold', '45 — chilly', '60 — warm', '71 — lava!', '72 — bullseye!'],
      ['An evening by the campfire', 'All eight friends are here', 'Sparks fly to the stars', 'Stars turn into a number', 'Time to play!']] },
    fr: { eye: 'Un jeu de nombres', tap: 'Touche pour commencer', m: 'm', steps: [
      ['On devine avec des boules de neige', '90 : froid, 60 : frais', '45 : déjà chaud !', '37 : dans le mille !', 'À toi de jouer !'],
      ['Le dragon jaillit du volcan !', '40 : froid', '75 : déjà tiède', '95 : chaud, mais trop haut !', '88 : dans le mille !'],
      ['On plonge vers le trésor !', 'Toujours plus profond', 'Regarde, une baleine !', '50 mètres : le fond !', 'Le coffre est ouvert !'],
      ['Forêt magique', 'Jungle', 'Fond de la mer', 'Montagnes de feu', '50 mondes en tout !'],
      ['10 : très froid', '45 : frais', '60 : tiède', '71 : lave !', '72 : dans le mille !'],
      ['Une soirée autour du feu', 'Les huit amis sont là', 'Des étincelles vers les étoiles', 'Les étoiles forment un nombre', 'C’est l’heure de jouer !']] },
    de: { eye: 'Ein Zahlenspiel', tap: 'Tippe, um zu starten', m: 'm', steps: [
      ['Zahlenraten mit Schneebällen', '90 — kalt, 60 — kühl', '45 — schon heiß!', '37 — Volltreffer!', 'Jetzt bist du dran!'],
      ['Der Drache saust aus dem Vulkan!', '40 — kalt', '75 — schon warm', '95 — heiß, aber zu hoch!', '88 — Volltreffer!'],
      ['Wir tauchen nach dem Schatz!', 'Tiefer und tiefer', 'Schau, ein Wal!', '50 Meter — der Grund!', 'Die Truhe ist offen!'],
      ['Zauberwald', 'Dschungel', 'Tiefsee', 'Feuerberge', 'Insgesamt 50 Welten!'],
      ['10 — sehr kalt', '45 — kühl', '60 — warm', '71 — Lava!', '72 — Volltreffer!'],
      ['Ein Abend am Lagerfeuer', 'Alle acht Freunde sind da', 'Funken fliegen zu den Sternen', 'Sterne bilden eine Zahl', 'Zeit zu spielen!']] },
    es: { eye: 'Un juego de números', tap: 'Toca para empezar', m: 'm', steps: [
      ['Adivinamos con bolas de nieve', '90: frío, 60: fresco', '45: ¡uy, caliente!', '37: ¡en el blanco!', '¡Ahora te toca a ti!'],
      ['¡El dragón sale del volcán!', '40: frío', '75: ya templado', '95: caliente, ¡pero se ha pasado!', '88: ¡en el blanco!'],
      ['¡Al agua, a por el tesoro!', 'Cada vez más hondo', '¡Mira, una ballena!', '50 metros: ¡el fondo!', '¡El cofre está abierto!'],
      ['Bosque mágico', 'Selva', 'Fondo del mar', 'Montañas de fuego', '¡Y hay 50 mundos!'],
      ['10: muy frío', '45: fresco', '60: templado', '71: ¡lava!', '72: ¡en el blanco!'],
      ['Una noche junto a la hoguera', 'Ya están los ocho amigos', 'Las chispas suben a las estrellas', 'Las estrellas forman un número', '¡Hora de jugar!']] },
    zh: { eye: '猜数字游戏', tap: '点一下开始', m: '米', steps: [
      ['用雪球猜数字', '猜 90，冷；猜 60，微凉', '45，已经热了！', '37，正中靶心！', '现在轮到你了！'],
      ['小龙冲出火山啦！', '40，冷', '75，已经温暖了', '95，热，可是飞过头了！', '88，正中靶心！'],
      ['潜水寻宝去！', '越潜越深', '快看，鲸鱼！', '50 米，到底啦！', '宝箱打开了！'],
      ['魔法森林', '丛林', '深海', '火焰山', '一共有 50 个世界！'],
      ['10，很冷', '45，微凉', '60，温暖', '71，岩浆！', '72，正中靶心！'],
      ['篝火旁的夜晚', '八个好朋友都到齐了', '火花飞向星空', '星星连成一个数字', '开始玩吧！']] },
  };
  T['en-GB'] = langMix(T.en, { steps: { 2: { 3: '50 metres — the bottom!' } } });
  // Что угадывают в сценах 1, 2 и 5: загаданное, ходы, секунда попадания, номер пояса подсказки
  const SNOW = { secret: 37, moves: [[90, 3.3, 1, 0], [60, 4.9, 2, 1], [45, 6.5, 4, 0], [37, 9.4, 8, 1]] };
  const FIRE = { secret: 88, moves: [[40, 3.3, 1], [75, 6.5, 3], [95, 9.5, 4], [88, 12.4, 8]] };
  const CHAM = { secret: 72, moves: [[10, 0, 0], [45, 3.1, 2], [60, 6.1, 3], [71, 9.1, 7], [72, 12.1, 8]] };

  // ---------- запуск: сцена, язык, длительность ----------
  const q = location.search, m = /[?&]splash=(\d+)/.exec(q), w = /[?&]scene=(\d+)/.exec(q), N = 6, KEY = 'hc_splash_scene';
  let upd = false;
  try { upd = sessionStorage.getItem('hc_upd') === '1'; sessionStorage.removeItem('hc_upd'); } catch (e) {}
  const forced = m || window.__splash;
  if ((navigator.webdriver && !forced) || upd) { el.remove(); window.__SPLASH = { ms: 0, skip: true, upd }; return; }
  const ms = m && +m[1] > 1 ? +m[1] : (+window.__splash > 1 ? +window.__splash : 15000);
  let k;
  if (w) k = (Math.max(1, +w[1]) - 1) % N;
  else {
    let last = -1;
    try { last = parseInt(localStorage.getItem(KEY), 10); } catch (e) {}
    if (last >= 0 && last < N) { k = Math.floor(Math.random() * (N - 1)); if (k >= last) k++; } else k = Math.floor(Math.random() * N);
  }
  try { localStorage.setItem(KEY, String(k)); } catch (e) {}
  const X = T[LANG_START];             // js/lang.js
  document.documentElement.classList.add('spl-on');
  el.setAttribute('data-sc', String(k + 1));
  el.style.setProperty('--dur', ms + 'ms'); el.style.setProperty('--step', Math.round(ms / 5) + 'ms');
  document.getElementById('splEye').textContent = X.eye; document.getElementById('splTap').textContent = X.tap;
  document.getElementById('splSteps').innerHTML = X.steps[k].map((s, i) => '<span style="animation-delay:calc(var(--step,3s)*' + i + ')">' + s + '</span>').join('');
  window.__SPLASH = { ms, scene: k + 1, facts: { SNOW, FIRE, CHAM, BANDS, COL, T } };

  // ---------- холст ----------
  const cv = document.getElementById('splCv'), c = cv.getContext('2d');
  const calm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  let W = 0, H = 0, U = 1, K = 1, port = true, hw = 195, top = -500, bot = 200, gy = 0;
  const cache = {};
  let lazy = 0, beat = 1, mean = 17;  // lazy 0…2: насколько упростить картинку, если телефон не успевает; beat — через сколько кадров рисовать питомцев
  // Единица рисунка: экран телефона стоя — 390 единиц в ширину. Начало координат —
  // земля посередине экрана: x от −hw до hw, y вверх до top, вниз до bot
  function size() {
    W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; port = H > W;
    U = port ? Math.min(W / 390, H / 720) : Math.min(W / 700, H / 400); gy = H * (port ? .69 : .64);
    hw = W / 2 / U; top = -gy / U; bot = (H - gy) / U;
    const d = window.devicePixelRatio || 1; K = Math.max(.6, Math.min(d, 2.4, Math.sqrt(2.4e6 / (W * H))) * [1, .8, .62][lazy]);
    cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    Object.keys(cache).forEach(n => delete cache[n]);
  }
  const base = g => g.setTransform(K * U, 0, 0, K * U, cv.width / 2, gy * K);
  // Неподвижное рисуем один раз; wide — во сколько раз шире экрана
  function layer(name, fn, wide) {
    if (cache[name]) return cache[name];
    const o = document.createElement('canvas'); o.width = Math.round(cv.width * (wide || 1)); o.height = cv.height;
    const g = o.getContext('2d'); g.setTransform(K * U, 0, 0, K * U, o.width / 2, gy * K); fn(g); return (cache[name] = o);
  }
  const put = (o, dx, dy) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, (cv.width - o.width) / 2 + (dx || 0) * K * U, (dy || 0) * K * U); c.restore(); };

  // ---------- мелочи ----------
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs;
  const cl = (x, a, b) => max(a === undefined ? 0 : a, min(b === undefined ? 1 : b, x)), mix = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => cl((t - a) / (b - a)), io = p => p * p * (3 - 2 * p), out = p => 1 - Math.pow(1 - p, 3);
  const back = p => { const s = 1.9; p -= 1; return p * p * ((s + 1) * p + s) + 1; };
  const rnd = i => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lin = (g, x0, y0, x1, y1, st) => { const r = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => r.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return r; };
  const rad = (g, x, y, r, st) => { const f = g.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => f.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return f; };
  const ell = (g, x, y, rx, ry, f, a) => { g.beginPath(); g.ellipse(x, y, max(.01, rx), max(.01, ry), a || 0, 0, PI * 2); g.fillStyle = f; g.fill(); };
  const rr = (g, x, y, ww, h, r) => { r = min(r, ww / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + h, r); g.arcTo(x + ww, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
  // Мягкое пятно света заданного цвета — заготовка одна на цвет
  const dots = {};
  function dot(col) {
    if (dots[col]) return dots[col];
    const o = document.createElement('canvas'); o.width = o.height = 96; const g = o.getContext('2d');
    g.fillStyle = rad(g, 48, 48, 48, [[0, col], [.25, col + 'b0'], [.6, col + '38'], [1, col + '00']]); g.fillRect(0, 0, 96, 96); return (dots[col] = o);
  }
  function glow(x, y, r, col, a, g) { g = g || c; if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, a); g.drawImage(dot(col), x - r, y - r, r * 2, r * 2); g.restore(); }
  function star(g, x, y, r, col, a, rot) {
    if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= min(1, a); g.translate(x, y); g.rotate(rot || 0); g.beginPath();
    for (let i = 0; i < 8; i++) { const R = i & 1 ? r * .3 : r; g.lineTo(cos(i * PI / 4) * R, sin(i * PI / 4) * R); } g.closePath(); g.fillStyle = col; g.fill(); g.restore();
  }
  const font = (g, px, wt) => { g.font = (wt || 900) + ' ' + px + "px Nunito, system-ui, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; };
  function sky(g, st) { g.fillStyle = lin(g, 0, top, 0, bot, st); g.fillRect(-9999, top, 19999, bot - top); }
  function stars(t, n, y1, seed) {
    for (let i = 0; i < n; i++) { const x = (rnd(i + seed) * 2 - 1) * hw, y = mix(top, y1, Math.pow(rnd(i * 3 + seed), 1.2)), a = .35 + .65 * Math.pow(.5 + .5 * sin(t * (1 + rnd(i) * 2) + i * 5), 2); c.globalAlpha = a; ell(c, x, y, .7 + rnd(i * 7) * 1.2, .7 + rnd(i * 7) * 1.2, '#fff'); }
    c.globalAlpha = 1;
  }
  // Холмы: плавная линия, dx — сдвиг рельефа
  function hill(g, y, amp, seed, fill, x0, x1, len) {
    x0 = x0 === undefined ? -hw - 20 : x0; x1 = x1 === undefined ? hw + 20 : x1; len = len || 90; g.beginPath(); g.moveTo(x0, bot + 10);
    for (let x = x0; x <= x1 + 6; x += 6) g.lineTo(x, y + amp * (sin(x / len + seed) * .6 + sin(x / len * 2.3 + seed * 2.1) * .28 + sin(x / len * .45 + seed * .7) * .5));
    g.lineTo(x1 + 6, bot + 10); g.closePath(); g.fillStyle = fill; g.fill();
  }
  const hillY = (x, y, amp, seed, len) => { len = len || 90; return y + amp * (sin(x / len + seed) * .6 + sin(x / len * 2.3 + seed * 2.1) * .28 + sin(x / len * .45 + seed * .7) * .5); };
  // Ель; snow — 0…1 снега на лапах
  function fir(g, x, y, h, a, b, snow) {
    g.fillStyle = '#4a2f27'; g.fillRect(x - h * .035, y - h * .12, h * .07, h * .14);
    for (let i = 3; i >= 0; i--) {
      const ww = h * (.14 + i * .068), t0 = y - h + i * h * .19, b0 = t0 + h * .34;
      const p = () => { g.beginPath(); g.moveTo(x, t0); g.quadraticCurveTo(x + ww * .34, t0 + h * .2, x + ww, b0); g.quadraticCurveTo(x + ww * .5, b0 + h * .035, x + ww * .3, b0 - h * .008); g.quadraticCurveTo(x, b0 + h * .055, x - ww * .3, b0 - h * .008); g.quadraticCurveTo(x - ww * .5, b0 + h * .035, x - ww, b0); g.quadraticCurveTo(x - ww * .34, t0 + h * .2, x, t0); g.closePath(); };
      p(); g.fillStyle = lin(g, x - ww, t0, x + ww, b0, [a, b]); g.fill();
      if (snow) { g.save(); p(); g.clip(); g.globalAlpha = snow; g.beginPath(); g.moveTo(x - ww, t0 - 4); g.lineTo(x + ww, t0 - 4); g.lineTo(x + ww, b0 - h * .1); g.quadraticCurveTo(x + ww * .5, b0 - h * .02, x + ww * .3, b0 - h * .09); g.quadraticCurveTo(x, b0 - h * .03, x - ww * .3, b0 - h * .1); g.quadraticCurveTo(x - ww * .6, b0 - h * .03, x - ww, b0 - h * .08); g.closePath(); g.fillStyle = lin(g, x - ww, t0, x + ww, b0, ['#ffffff', '#b9d3f5']); g.fill(); g.restore(); }
    }
  }
  function moon(g, x, y, r, col) { glow(x, y, r * 4.4, col || '#bcd2ff', .5, g); ell(g, x, y, r, r, rad(g, x - r * .3, y - r * .3, r * 1.4, ['#ffffff', '#fdf3d0', '#e9d59a'])); g.globalAlpha = .16; ell(g, x - r * .3, y - r * .1, r * .2, r * .17, '#8a7440'); ell(g, x + r * .28, y + r * .28, r * .15, r * .13, '#8a7440'); ell(g, x + r * .2, y - r * .4, r * .11, r * .1, '#8a7440'); g.globalAlpha = 1; }
  function cloud(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); [[0, 0, 26], [-28, 7, 18], [27, 7, 20], [-12, -11, 19], [14, -9, 20], [46, 12, 12], [-46, 12, 11]].forEach(p => { g.moveTo(x + (p[0] + p[2]) * s, y + p[1] * s); g.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, PI * 2); }); g.rect(x - 46 * s, y + 6 * s, 92 * s, 18 * s); g.fill(); }
  function snowfall(t, n, a) { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const z = .4 + rnd(i) * .9, sp = 26 * z, h = bot - top + 20, y = top - 10 + ((rnd(i * 5) * h + t * sp) % h), x = (rnd(i * 9) * 2 - 1) * (hw + 10) + sin(t * .8 + i) * 9 * z; c.globalAlpha = (a || .8) * (.35 + z * .4); c.beginPath(); c.arc(x, y, 1.1 + z * 1.5, 0, PI * 2); c.fill(); } c.globalAlpha = 1; }
  function confetti(t, x, y, n, sp) { if (t <= 0 || t > 3.2) return; const C = ['#ffd166', '#ff7a45', '#4cc9f0', '#8ea2ff', '#4ade80', '#ff5d8f']; for (let i = 0; i < n; i++) { const a = -PI / 2 + (rnd(i + 3) - .5) * 2.5, v = (sp || 230) * (.5 + rnd(i * 3) * .8), px = x + cos(a) * v * t * (1 - t * .12), py = y + sin(a) * v * t + 190 * t * t; c.save(); c.globalAlpha = cl(3 - t); c.translate(px, py); c.rotate(i + t * (4 + rnd(i) * 6)); c.scale(1, .3 + abs(sin(t * 7 + i)) * .7); c.fillStyle = C[i % 6]; c.fillRect(-4, -2.6, 8, 5.2); c.restore(); } }

  // Табличка с числом и подсказкой: хвостик вниз, в точку (x, y)
  function tag(x, y, num, label, col, p, small) {
    if (p <= 0) return;
    const s = back(p) * (small || 1); font(c, 13); const tw = label ? c.measureText(label).width : 0; font(c, 26); const ww = max(c.measureText(String(num)).width + 26, tw + 22), h = label ? 54 : 38;
    const cx = cl(x, -hw + ww * s / 2 + 6, hw - ww * s / 2 - 6);
    c.save(); c.translate(x, y); c.scale(s, s); const ox = (cx - x) / s;
    c.shadowColor = 'rgba(8,6,40,.45)'; c.shadowBlur = 12 * K; c.shadowOffsetY = 4 * K;
    c.beginPath(); c.moveTo(-7, -15); c.lineTo(0, -4); c.lineTo(7, -15); c.closePath(); c.fillStyle = col; c.fill();
    rr(c, ox - ww / 2, -14 - h, ww, h, 15); c.fillStyle = lin(c, 0, -14 - h, 0, -14, ['#ffffff', '#eaf0ff']); c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = 3; c.strokeStyle = col; c.stroke();
    font(c, 26); c.fillStyle = '#231a52'; c.fillText(String(num), ox, -14 - h + (label ? 20 : 20));
    if (label) { font(c, 13, 900); c.fillStyle = shade(col); c.fillText(label, ox, -14 - h + 41); }
    c.restore();
  }
  const shade = h => { const n = parseInt(h.slice(1), 16), f = v => Math.round(v * .62); return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; };
  // Объёмное число
  function big(x, y, txt, px, st, edge, a) {
    c.save(); c.globalAlpha = a === undefined ? 1 : a; c.translate(x, y); font(c, px, 1000); c.lineJoin = 'round';
    for (let i = 5; i > 0; i--) { c.strokeStyle = edge; c.lineWidth = px * .13; c.strokeText(txt, 0, i * px * .012 + px * .02); }
    c.strokeStyle = '#ffffff'; c.lineWidth = px * .075; c.strokeText(txt, 0, 0); c.fillStyle = lin(c, 0, -px * .45, 0, px * .45, st); c.fillText(txt, 0, 0); c.restore();
  }

  // ---------- питомцы ----------
  const PL = typeof PetLive !== 'undefined' ? PetLive : null, acts = {}, plain = {};
  // Модель питомца и картинка на случай, если модель не успеет или телефон её не тянет
  const need = (kind, skin, st) => { if (PL) { PL.warm(kind); PL.image(PL.file(kind, skin, st)); } }, WINGS = { owl: 1, toucan: 1, dragon: 1 };
  // id — чтобы одно и то же лицо жило своей жизнью: моргало и меняло эмоции
  function pet(id, kind, skin, st, t, x, y, ww, o) {
    o = Object.assign({ every: beat, fly: o && o.wave > 1 && WINGS[kind] ? 1 : 0 }, o); const a = o.a === undefined ? 1 : o.a; if (a <= 0 || !PL) return;
    if (o.shadow !== 0) { const s = o.shadow === undefined ? 1 : o.shadow, sy = o.ground === undefined ? y : o.ground; c.globalAlpha = .34 * s * a; ell(c, x, sy + ww * .005, ww * .3 * (.6 + .4 * s), ww * .045, '#07051f'); c.globalAlpha = 1; }
    let A = acts[id]; if (!A) { A = acts[id] = PL.actor(kind, skin, st); A.seed = rnd(id.length * 7 + id.charCodeAt(0)) * 40; }
    if (A.skin !== skin) { A.skin = skin; }
    const now = t + 100; PL.setState(A, st, now);
    c.save(); c.globalAlpha = a;
    if (!PL.draw(c, A, now, x, y, ww, o)) {            // нет WebGL: просто картинка, покачивается
      const f = PL.file(kind, skin, st), im = plain[f] || (plain[f] = PL.image(f));
      if (im && im.complete && im.naturalWidth) { c.translate(x, y); if (o.turn) c.rotate(o.turn); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); const b = sin(now * 2.2) * .012; c.scale((o.sx || 1) * (1 + b), (o.sy || 1) * (1 - b)); c.drawImage(im, -ww / 2, -ww * 465 / 480, ww, ww); }
    }
    c.restore();
  }

  // Какие картинки питомцев нужны каждой сцене — грузим только их
  const PETS = [
    [['badger', null, 'idle'], ['penguin', null, 'idle'], ['badger', null, 'happy'], ['penguin', null, 'happy'], ['badger', null, 'cold'], ['penguin', null, 'cold'], ['badger', null, 'hot']],
    [['dragon', null, 'happy'], ['dragon', null, 'cold'], ['dragon', null, 'hot'], ['penguin', null, 'happy']],
    [['crab', null, 'happy'], ['shrimp', null, 'idle'], ['shrimp', null, 'happy'], ['crab', null, 'idle']],
    [['toucan', null, 'happy'], ['owl', null, 'happy']],
    [['cham', null, 'cold'], ['cham', 'ocean', 'idle'], ['cham', 'lemon', 'idle'], ['cham', 'lava', 'idle'], ['cham', null, 'happy']],
    [['dragon', null, 'idle'], ['penguin', null, 'idle'], ['badger', null, 'idle'], ['cham', null, 'idle'], ['toucan', null, 'idle'], ['owl', null, 'idle'], ['crab', null, 'idle'], ['shrimp', null, 'idle']],
  ];
  // Рисунок-штамп: рисуется один раз, ставится сколько угодно
  function stamp(name, ww, hh, fn) {
    if (!cache[name]) { const o = document.createElement('canvas'), s = K * U; o.width = Math.ceil(ww * s); o.height = Math.ceil(hh * s); const g = o.getContext('2d'); g.scale(s, s); fn(g); o._w = ww; o._h = hh; cache[name] = o; }
    return cache[name];
  }
  // Ставит штамп основанием в точку (x, y)
  const at = (o, x, y, s, flip) => { s = s || 1; if (x + o._w * s / 2 < -hw - 5 || x - o._w * s / 2 > hw + 5) return; if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(o, -o._w * s / 2, -o._h * s, o._w * s, o._h * s); c.restore(); } else c.drawImage(o, x - o._w * s / 2, y - o._h * s, o._w * s, o._h * s); };

  // ================= 1. СНЕЖКИ =================
  function snow(t) {
    put(layer('snow', g => {
      sky(g, ['#0c0f3d', '#1d2a75', '#4159b6', '#8fb0ea', '#d5e6ff']);
      hill(g, -96, 34, 1.2, lin(g, 0, -140, 0, 0, ['#7d97dc', '#a9c2f2']), undefined, undefined, 74);
      hill(g, -62, 20, 4.1, lin(g, 0, -90, 0, 20, ['#a8c1f3', '#cfe0fd']), undefined, undefined, 110);
      for (let i = 0; i < 26; i++) { const x = -hw + (i + .5) * 2 * hw / 26 + (rnd(i) - .5) * 12, h = 44 + rnd(i * 3) * 44; fir(g, x, hillY(x, -62, 20, 4.1, 110) + 12, h, '#4d74b4', '#2c4a8d', .55); }
      hill(g, -22, 10, 2.2, lin(g, 0, -30, 0, bot, ['#f4f9ff', '#d3e3fb', '#a9c3ee']), undefined, undefined, 120);
      [[-1, 1.0, 190], [-.78, .4, 130], [.98, 1, 205], [.76, .3, 138]].forEach((p, i) => fir(g, p[0] * hw, 6 + (i & 1 ? -16 : 6), p[2] * (port ? .92 : 1.05), '#2f6a72', '#173c55', .9));
    }));
    stars(t, 46, top * .45, 3);
    // Северное сияние
    for (let j = 0; j < 3; j++) {
      const col = [['#7dffc8', 125], ['#5f8bff', 150], ['#c07bff', 100]][j], rib = stamp('au' + j, 26, 150, g => { g.globalAlpha = .95; g.fillStyle = lin(g, 0, 0, 0, 150, [[0, col[0] + '00'], [.55, col[0] + '66'], [.93, col[0]], [1, col[0] + '00']]); g.fillRect(0, 0, 26, 150); });
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let x = -hw - 12; x <= hw + 12; x += 5) { const y0 = top * (.6 - j * .1) + sin(x * .012 + t * .45 + j * 2) * 30 + sin(x * .03 - t * .3 + j) * 11, h = col[1] * (.6 + .4 * sin(x * .05 + t * .9 + j * 3)); c.globalAlpha = .085 + .05 * sin(x * .037 - t * 1.1 + j); c.drawImage(rib, x - 13, y0 - h, 26, h); }
      c.restore();
    }
    put(layer('mn', g => moon(g, port ? hw * .62 : hw * .66, top * (port ? .64 : .72), port ? 24 : 22)));
    snowfall(t, port ? 60 : 80, .9);
    const L = min(hw - 28, 300), ly = port ? min(66, bot - 180) : 48, xn = n => -L + (n - 1) / 99 * 2 * L, ps = port ? 168 : 154, px = port ? min(hw - 78, 122) : min(hw - 120, 230), py = port ? ly - 56 : 6;
    // Медальон с загаданным числом
    const M = SNOW.moves, win = M[3][1], my = port ? -268 : -118, flip = seg(t, win, win + .5), md = (port ? 47 : 40) + 5 * sin(t * 2.4) * .3 + (t > win ? 10 * back(seg(t, win + .2, win + .8)) : 0), ap = back(seg(t, .3, 1));
    if (ap > 0) {
      glow(0, my, md * 2.6, t > win ? '#ffd166' : '#6fd8ff', .55 + .1 * sin(t * 3));
      c.save(); c.translate(0, my + sin(t * 1.6) * 5); c.scale(ap * max(.03, abs(cos(flip * PI))), ap);
      ell(c, 0, 0, md, md, lin(c, 0, -md, 0, md, ['#fff3c4', '#ffc93c', '#e0891a'])); ell(c, 0, 0, md * .82, md * .82, lin(c, 0, -md, 0, md, flip > .5 ? ['#ff9a4a', '#e8412a'] : ['#5a7cf0', '#2b3aa0']));
      font(c, md * .98, 1000); c.fillStyle = '#fff'; c.fillText(flip > .5 ? String(SNOW.secret) : '?', 0, md * .05); c.restore();
    }
    // Питомцы: кто бросает — подпрыгивает, на подсказку отвечает лицом
    const st = [0, 1].map(who => { if (t >= win) return 'happy'; let s = 'idle'; M.forEach(mv => { if (mv[3] !== who) return; if (t > mv[1] - 1 && t < mv[1] - .3) s = 'happy'; else if (t > mv[1] + .1 && t < mv[1] + 1.35) s = mv[2] <= 2 ? 'cold' : 'hot'; }); return s; });
    [['badger', -px], ['penguin', px]].forEach((p, i) => {
      let y = 0, rot = 0; M.forEach(mv => { if (mv[3] === i) { const a = seg(t, mv[1] - 1.05, mv[1] - .55); y -= sin(a * PI) * 24; rot += sin(a * PI * 2) * .07 * (i ? -1 : 1); } });
      const en = seg(t, .1 + i * .15, .75 + i * .15); if (t > win + .1) y -= abs(sin((t - win) * 4.6 + i * 1.3)) * 22 * cl(16.5 - t, .45, 1);
      pet('s1' + p[0], p[0], null, st[i], t, p[1] + (1 - out(en)) * (i ? 170 : -170), py + y, ps, { ground: py, shadow: cl(1 + y / 60), rot });
    });
    // Числовая прямая изо льда
    c.save(); c.shadowColor = 'rgba(30,50,120,.45)'; c.shadowBlur = 14 * K; c.shadowOffsetY = 5 * K; rr(c, -L - 17, ly - 15, 2 * L + 34, 30, 15); c.fillStyle = lin(c, 0, ly - 15, 0, ly + 15, ['#ffffff', '#bfe6ff', '#6fb7ee']); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.restore();
    for (let n = 1; n <= 100; n = n === 1 ? 10 : n + 10) { c.fillStyle = '#2a4a94'; c.globalAlpha = .55; c.fillRect(xn(n) - .8, ly - 11, 1.6, 6); c.globalAlpha = 1; font(c, port ? 11 : 13); c.fillText(String(n), xn(n), ly + 4); }
    // Снежки, брызги, ответы
    M.forEach((mv, i) => {
      const [n, hit, band, who] = mv, x0 = (who ? 1 : -1) * (px - 34), y0 = py - ps * .5, fx = xn(n), fy = ly - 6, p = seg(t, hit - .75, hit);
      if (p > 0 && p < 1) { const x = mix(x0, fx, p), y = mix(y0, fy, p) - sin(p * PI) * (port ? 130 : 90); for (let j = 1; j < 6; j++) { const pp = max(0, p - j * .035); c.globalAlpha = .3 - j * .05; ell(c, mix(x0, fx, pp), mix(y0, fy, pp) - sin(pp * PI) * (port ? 130 : 90), 9 - j, 9 - j, '#fff'); } c.globalAlpha = 1; ell(c, x, y, 11, 11, rad(c, x - 4, y - 4, 16, ['#ffffff', '#e6f1ff', '#9dbdea'])); }
      const a = t - hit;
      if (a > 0 && a < .9) for (let j = 0; j < 22; j++) { const an = -PI * rnd(j + i * 40), v = 60 + rnd(j * 7 + i) * 130; c.globalAlpha = cl(1 - a / .9); ell(c, fx + cos(an) * v * a, fy + sin(an) * v * a + 260 * a * a, 4.5 * (1 - a) + 1, 4.5 * (1 - a) + 1, '#fff'); } c.globalAlpha = 1;
      if (a > 0) { ell(c, fx, ly - 13, 15 * min(1, a * 5), 6 * min(1, a * 5), '#fff'); const next = M[i + 1], old = next ? seg(t, next[1] - .1, next[1] + .2) : 0; const hid = M.slice(i + 1).reduce((q2, o) => abs(xn(o[0]) - fx) < 58 ? max(q2, seg(t, o[1] - .1, o[1] + .15)) : q2, 0); if (hid < 1) { c.globalAlpha = 1 - hid; tag(fx, ly - 11, n, old < .5 ? BANDS[LANG_START][band] : '', COL[band], seg(t, hit + .05, hit + .4), old > 0 ? mix(1, .6, io(old)) : 1); c.globalAlpha = 1; } }
    });
    confetti(t - win - .1, 0, my, 46, 210);
    // Последний снежок — прямо в экран
    const sp = t - 12.9, hx = 4, hy = port ? -128 : -30, x0 = px - 34, yy0 = py - ps * .5;
    if (sp > -.7 && sp < 0) { const p = 1 + sp / .7, r = 6 + p * p * 60, x = mix(x0, hx, p), y = mix(yy0, hy, p) - sin(p * PI) * 60; ell(c, x, y, r, r, rad(c, x - r * .3, y - r * .3, r * 1.5, ['#ffffff', '#eaf3ff', '#a9c5ee'])); }
    if (sp >= 0 && sp < 3.4) {
      const g0 = min(1, .55 + sp * 6), z = port ? 1 : .62; c.save(); c.globalAlpha = cl(3.4 - sp); c.translate(hx, hy + sp * sp * 6); c.scale(z, z); c.shadowColor = 'rgba(40,70,150,.45)'; c.shadowBlur = 10 * K;
      c.beginPath(); for (let j = 0; j <= 120; j++) { const an = j / 120 * PI * 2, sk = Math.pow(.5 + .5 * sin(an * 9 + 1.2), 2) * (13 + 9 * sin(an * 2 + 1)), dr = Math.pow(max(0, sin(an)), 3) * min(40, sp * 26) * Math.pow(.5 + .5 * sin(an * 18 + 1), 2), r = (52 + sk) * g0; c.lineTo(cos(an) * r, sin(an) * r * .92 + dr); } c.closePath(); c.fillStyle = rad(c, -12, -16, 86, ['#ffffff', '#f1f7ff', '#bcd4f5']); c.fill(); c.shadowColor = 'transparent';
      for (let j = 0; j < 12; j++) { const an = rnd(j) * PI * 2, r = (70 + rnd(j * 3) * 40) * g0; ell(c, cos(an) * r, sin(an) * r, 3 + rnd(j * 7) * 5, 3 + rnd(j * 7) * 5, '#f4f9ff'); } c.restore();
    }
  }

  // ================= 2. ДРАКОН ИЗ ВУЛКАНА =================
  // Высота — числа от 0 (кратер) до 100: фонарики висят ровно на своих. Дракон ищет 88:
  // 40, 75, проскочил на 95, вернулся. Мёрзнет и греется он по-настоящему — по поясам игры
  const RISE = [[-14, .75, 0]].concat(FIRE.moves), HOLD = 1.05;
  function high(t) {
    if (t <= .75) return -14;
    for (let i = 1; i < RISE.length; i++) {
      const a = i > 1 ? RISE[i - 1][1] + HOLD : .75, b = RISE[i][1]; if (t < a) return RISE[i - 1][0];
      if (t < b) { const p = (t - a) / (b - a), e = i > 1 ? io(p) : 1 - Math.pow(1 - p, 2.4); return mix(RISE[i - 1][0], RISE[i][0], e); }
    }
    return FIRE.secret;
  }
  function volc(g, z) {
    // Кратер — в начале координат; гряды на склонах, лава течёт, расширяясь
    const edge = (k2, y) => k2 * z * (64 + 30 * Math.pow(y / 60, .9) + 26 * Math.pow(y / 130, 2.1)), side = (k2, w) => { for (let y = 0; y <= 620; y += 20) g.lineTo(edge(k2, y) + (rnd(y + w) - .5) * 9, y); };
    g.beginPath(); g.moveTo(-64 * z, 0); g.quadraticCurveTo(0, 26, 64 * z, 0); side(1, 3); for (let y = 620; y >= 0; y -= 20) g.lineTo(edge(-1, y) + (rnd(y + 9) - .5) * 9, y); g.closePath(); g.fillStyle = lin(g, 0, 0, 0, 460, ['#8a3340', '#55203c', '#2a0f2c', '#170a22']); g.fill(); g.save(); g.clip();
    for (let i = 0; i < 9; i++) { const a = -1 + i * .25, b = a + .13; g.beginPath(); g.moveTo(edge(a, 0), 4); for (let y = 0; y <= 620; y += 31) g.lineTo(edge(a, y) + sin(y * .06 + i) * 7, y); for (let y = 620; y >= 0; y -= 31) g.lineTo(edge(b, y) + sin(y * .05 + i * 2) * 8, y); g.closePath(); g.fillStyle = i < 4 ? 'rgba(255,140,110,.13)' : 'rgba(18,4,26,.3)'; g.fill(); }
    g.fillStyle = lin(g, 0, 0, 0, 150, ['rgba(255,120,40,.62)', 'rgba(255,90,30,0)']); g.fillRect(-hw - 40, 0, 2 * hw + 80, 150);
    [[-.62, 7, 210, 1.5], [-.1, 10, 520, 0], [.42, 8, 330, 2.4], [.8, 5, 170, 4]].forEach(l => { const cx = y => edge(l[0], y) + sin(y * .035 + l[3]) * (4 + y * .05), ww = (y, k2) => l[1] * z * k2 * (1 + y / 190) * (1 - Math.pow(y / l[2], 5) * .75) * (1 + .22 * sin(y * .09 + l[3] * 2));
      for (let y = 10; y < l[2]; y += 34) glow(cx(y), y, 30 + y * .09, '#ff5a1a', .34, g);
      [['#c9270b', 1.5], ['#ff6a1f', 1.05], ['#ffbf3f', .55], ['#fff0a8', .2]].forEach(q2 => { g.beginPath(); g.moveTo(cx(0) - ww(0, q2[1]), -6); for (let y = 0; y <= l[2]; y += 10) g.lineTo(cx(y) + ww(y, q2[1]), y); for (let y = l[2]; y >= 0; y -= 10) g.lineTo(cx(y) - ww(y, q2[1]), y); g.closePath(); g.fillStyle = q2[0]; g.fill(); ell(g, cx(l[2]), l[2], ww(l[2], q2[1]), ww(l[2], q2[1]) * .9, q2[0]); }); });
    g.restore(); g.lineCap = 'round'; g.lineWidth = 7 * z; g.strokeStyle = '#ffb347'; g.beginPath(); g.moveTo(-64 * z, 1); g.quadraticCurveTo(0, 27, 64 * z, 1); g.stroke(); g.lineWidth = 3 * z; g.strokeStyle = '#fff3b0'; g.stroke();
  }
  // Небесный фонарик с числом
  function lamp(x, y, n, z, t) {
    const f = .85 + .15 * sin(t * 5 + n); glow(x, y, 62 * z, '#ff9a3c', .62 * f); c.save(); c.translate(x, y); c.rotate(sin(t * 1.3 + n) * .07); c.scale(z, z);
    c.beginPath(); c.moveTo(-15, 22); c.bezierCurveTo(-30, 2, -27, -29, 0, -30); c.bezierCurveTo(27, -29, 30, 2, 15, 22); c.quadraticCurveTo(0, 27, -15, 22); c.closePath(); c.fillStyle = lin(c, 0, -30, 0, 25, ['#ff9b52', '#ffc46b', '#fff0b4']); c.fill();
    c.strokeStyle = 'rgba(190,70,20,.35)'; c.lineWidth = 1.4; [-11, 11].forEach(d => { c.beginPath(); c.moveTo(d * .55, 24); c.bezierCurveTo(d * 1.5, 4, d * 1.4, -22, 0, -30); c.stroke(); }); ell(c, 0, 24, 12, 3.4, '#8f3a12'); ell(c, 0, 23.4, 8, 2, '#fff7d0');
    font(c, 21); c.fillStyle = '#7a2a0c'; c.fillText(String(n), 0, -3); c.restore();
  }
  // Пингвин на воздушном шаре машет дракону
  function balloon(x, y, z, t) {
    c.save(); c.translate(x, y); c.scale(z, z); c.rotate(sin(t * 1.1) * .045);
    const R = 66, C = ['#ff5d6c', '#fff1dc', '#38bdf8', '#fff1dc', '#ffc93c', '#fff1dc', '#ff5d6c']; c.save(); c.beginPath(); c.moveTo(-17, -66); c.bezierCurveTo(-44, -96, -R, -118, -R, -156); c.bezierCurveTo(-R, -238, R, -238, R, -156); c.bezierCurveTo(R, -118, 44, -96, 17, -66); c.closePath(); c.clip();
    C.forEach((q2, i) => { const a = (i - 3.5) / 3.5, b = (i - 2.5) / 3.5; c.beginPath(); c.moveTo(0, -222); c.bezierCurveTo(a * 1.34 * R, -226, a * 1.3 * R, -118, a * 17, -60); c.lineTo(b * 17, -60); c.bezierCurveTo(b * 1.3 * R, -118, b * 1.34 * R, -226, 0, -222); c.closePath(); c.fillStyle = q2; c.fill(); });
    c.fillStyle = rad(c, -24, -186, 116, [[0, 'rgba(255,255,255,.55)'], [.4, 'rgba(255,255,255,0)'], [1, 'rgba(40,10,80,.42)']]); c.fillRect(-90, -240, 180, 190); c.restore();
    c.strokeStyle = '#6b3f22'; c.lineWidth = 2; [-1, 1].forEach(d => { c.beginPath(); c.moveTo(d * 16, -66); c.lineTo(d * 25, -20); c.stroke(); });
    c.save(); c.beginPath(); c.rect(-70, -110, 140, 98); c.clip(); pet('s2p', 'penguin', null, 'happy', t, 0, 6, 88, { shadow: 0, wave: 1.4 }); c.restore();
    c.beginPath(); c.moveTo(-28, -20); c.lineTo(28, -20); c.lineTo(22, 14); c.quadraticCurveTo(0, 19, -22, 14); c.closePath(); c.fillStyle = lin(c, -28, 0, 28, 0, ['#c98a4a', '#e6b06a', '#8f5526']); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(90,45,14,.45)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-30, -14 + i * 8); c.lineTo(30, -14 + i * 8); c.stroke(); } for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-26 + i * 7.4, -20); c.lineTo(-21 + i * 6, 18); c.stroke(); } c.restore(); rr(c, -31, -25, 62, 9, 4.5); c.fillStyle = '#a5622c'; c.fill(); c.restore();
  }
  function rise(t) {
    const n = high(t), PX = port ? 17 : 13, vel = (high(t + .04) - high(t - .04)) / .08, hit = t - FIRE.moves[3][1], mid = mix(port ? max(-262, top + 300) : -84, port ? -92 : 6, io(seg(hit, -.7, .35)));
    // Камера чуть отстаёт: дракон уходит вперёд и возвращается к середине
    const cam = max((port ? max(-262, top + 300) : -84) / -PX + (port ? 1.6 : 1), high(t) * .5 + high(t - .16) * .3 + high(t - .34) * .2), Y = (v, par) => mid - (v - cam) * PX * (par || 1), s = cl((cam - 14) / 82), shk = t > .15 && t < 1.7 ? sin(t * 71) * 3.4 * (1 - seg(t, .9, 1.7)) : 0;
    const sk = [['#170a33', '#2a1a6a', '#07072b'], ['#5b1744', '#5b46b8', '#1a1a5e'], ['#c23c30', '#c583d6', '#5a3aa0'], ['#ff9a45', '#ffc9a6', '#d77aa8']], two = q2 => s < .5 ? rgb(q2[0], q2[1], io(s * 2)) : rgb(q2[1], q2[2], io(s * 2 - 1));
    c.save(); c.translate(shk, shk * .6); sky(c, sk.map(two)); if (s > .3) { c.globalAlpha = 1; stars(t, 90, -20, 17); }
    // Северное сияние и луна наверху
    if (s > .55) { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const y0 = Y(96 + j * 7, .5) + j * 26; c.beginPath(); for (let x = -hw - 10; x <= hw + 14; x += 12) c.lineTo(x, y0 + sin(x * .012 + t * .5 + j * 2) * 26 + sin(x * .03 - t * .4) * 8); for (let x = hw + 14; x >= -hw - 14; x -= 12) c.lineTo(x, y0 - 92 + sin(x * .012 + t * .5 + j * 2 + .5) * 34); c.closePath(); c.globalAlpha = .3 * seg(s, .55, .85); c.fillStyle = lin(c, 0, y0 - 110, 0, y0 + 24, ['rgba(60,220,190,0)', ['rgba(60,220,190,.75)', 'rgba(120,120,255,.7)', 'rgba(230,110,220,.6)'][j]].concat('rgba(60,220,190,0)')); c.fill(); } c.restore(); }
    moon(c, port ? 34 : 120, Y(99, .62), port ? 84 : 58);
    // Дальние горы, дым над кратером
    const far = Y(0, .45); if (far < bot + 160) { hill(c, far + 120, 40, 2, two(['#7a2440', '#6a4ab0', '#33307a']), undefined, undefined, 58); hill(c, far + 160, 30, 5, two(['#4c1838', '#4a3a98', '#23235f']), undefined, undefined, 84); }
    const cr = Y(0), boom = seg(t, .55, 1.1) * (1 - seg(t, 3.4, 5));
    if (cr < bot + 330) {
      for (let i = 0; i < 16; i++) { const p = (t * .16 + i / 16) % 1; const R = (40 + p * 100) * 1.25; c.globalAlpha = .75 * sin(p * PI); c.drawImage(dot(i & 1 ? '#3a1236' : '#5a2244'), (rnd(i) - .5) * 70 * (1 + p * 3) + sin(t * .7 + i) * 14 - R, cr - p * 330 - R, R * 2, R * 2); } c.globalAlpha = 1;
      glow(0, cr, 260, '#ff5a1a', .65 + .25 * boom + .08 * sin(t * 9));
      ell(c, 0, cr + 2, 70, 15, '#ff8a1e'); ell(c, 0, cr + 4, 62, 11, '#ffd24a'); ell(c, 0, cr + 5, 46, 7, '#fff3b0');
    }
    // Облака: чем выше, тем светлее; ближние проносятся быстрее
    const cloudAt = (v, x, z, par, a) => { const y = Y(v, par); if (y < top - 90 || y > bot + 90) return; const xx = x + sin(t * .4 + v) * 12; c.globalAlpha = a; cloud(c, xx, y + 5 * z, z * 1.03, two(['#5a2a4a', '#8f7fd0', '#8f84d8'])); cloud(c, xx, y, z, lin(c, 0, y - 32 * z, 0, y + 28 * z, [two(['#d98a7a', '#f6efff', '#ffffff']), two(['#8d4a5e', '#c3b2f0', '#c9bdf6'])])); c.globalAlpha = 1; };
    for (let i = 0; i < 15; i++) cloudAt(12 + i * 8.2, (i & 1 ? 1 : -1) * hw * (.62 + rnd(i) * .5), .9 + rnd(i * 3) * .7, .78, .72);
    // Клин гусей и шар с пингвином
    const gy2 = Y(57, .85); if (gy2 > top - 60 && gy2 < bot + 40) for (let i = 0; i < 7; i++) { const k2 = i - 3, x = mix(hw + 70, -hw - 110, seg(t, 4.3, 7.4)) + abs(k2) * 20, y = gy2 + k2 * 13, f = sin(t * 11 + i) * 7; c.strokeStyle = '#2a1a4e'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11, y - f); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 11, y - f); c.stroke(); }
    const by = Y(66); if (by > top - 40 && by < bot + 250) balloon((port ? hw - 74 : 190) + sin(t * .8) * 10, by + 60 + sin(t * 1.4) * 7, port ? 1.05 : .85, t);
    // Фонарики с числами: через десять, то слева, то справа
    for (let v = 10; v <= 100; v += 10) { const y = Y(v); if (y > top - 50 && y < bot + 50) lamp((v / 10 & 1 ? -1 : 1) * (port ? hw - 40 : 250) + sin(t * .9 + v) * 6, y, v, port ? 1.05 : .95, t); }
    // Вулкан и фонтан лавы — ближе всего к нам
    const x = t < .75 ? 0 : sin((t - .75) * 1.5) * (port ? 46 : 110) * cl(abs(vel) / 14 + .25) * seg(t, .9, 2), band = t < FIRE.moves[0][1] ? -1 : FIRE.moves.reduce((b, m2) => t >= m2[1] ? m2[2] : b, 0);
    const tint = band < 0 ? '#ff7a2e' : COL[band];
    if (t > 1) glow(x, mid - (n - cam) * PX, port ? 230 : 180, hit > 0 ? '#ffc93c' : tint, (.42 + .12 * sin(t * 4)) * (1 - .6 * seg(s, .6, .85)));
    // Огненный след: каждая искра осталась там, где дракон был
    if (t > .75) for (let i = 0; i < 64; i++) { const life = .62 + rnd(i) * .3, a = (t / life + i / 64 * 5.3) % 1, born = t - a * life; if (born < .75) continue; const v = abs(high(born + .03) - high(born - .03)) / .06, pw = cl(v / 26); if (pw < .06) continue; const px = (born < .75 ? 0 : sin((born - .75) * 1.5) * (port ? 46 : 110) * cl(v / 14 + .25) * seg(born, .9, 2)) + (rnd(i * 3) - .5) * (22 + 46 * a), py = Y(high(born)) + 34 + a * 46, r = (27 - 19 * a) * (.5 + pw * .5); const R = r * 1.7; c.globalAlpha = (1 - a) * .95; c.drawImage(dot(a > .45 ? '#ff3d12' : '#ff7a1e'), px - R, py - R, R * 2, R * 2); if (a < .6) { c.globalAlpha = 1 - a / .6; c.drawImage(dot('#ffd84a'), px - R * .6, py - R * .6, R * 1.2, R * 1.2); } c.globalAlpha = 1; }
    if (cr < bot + 330) {
      if (t > .55 && t < 4.6) for (let i = 0; i < 58; i++) { const t0 = .55 + rnd(i) * 2.3, a = t - t0; if (a < 0 || a > 2) continue; const an = (rnd(i * 3) - .5) * 1.25, v = 330 + rnd(i * 7) * 260, px = sin(an) * v * a, py = cr - cos(an) * v * a + 330 * a * a; if (py > cr + 40) continue; const r = 5 + rnd(i * 5) * 8; glow(px, py, r * 2.6, '#ff6a1f', .9); ell(c, px, py, r, r, i % 3 ? '#ff7a1e' : '#ffc545'); ell(c, px - r * .25, py - r * .25, r * .45, r * .45, '#fff0a8'); }
      const v = layer('volc', g => { g.setTransform(K * U, 0, 0, K * U, g.canvas.width / 2, 40 * K * U); volc(g, port ? 1.12 : 1); }); c.drawImage(v, -v.width / 2 / K / U, cr - 40, v.width / K / U, v.height / K / U);
    }
    // Дракон
    const snowy = band === 1 ? seg(t, FIRE.moves[0][1], FIRE.moves[0][1] + .4) * (1 - seg(t, 4.9, 5.7)) : 0; if (snowy > 0) { c.globalAlpha = snowy * .32; c.fillStyle = '#5aa8ff'; c.fillRect(-hw - 5, top, 2 * hw + 10, bot - top); c.globalAlpha = 1; }
    const ps = port ? 198 : 158, dy = mid - (n - cam) * PX + sin(t * 2.6) * 7 * seg(t, 2.6, 3.4), cold = band === 1 && vel < 6, st = hit > 0 ? 'happy' : cold && t > FIRE.moves[0][1] + .12 ? 'cold' : band === 4 && t > FIRE.moves[2][1] + .12 && vel > -4 ? 'hot' : 'happy';
    const loop = hit > .25 && hit < 1.15 ? io(seg(hit, .25, 1.15)) * PI * 2 : 0, lean = cl(vel / 60, -1, 1), joy = hit > 1.15 ? abs(sin((hit - 1.15) * 4.4)) * 18 : 0;
    if (t > .72) { c.save(); if (t < 1.5 && cr < bot) { c.beginPath(); c.rect(-hw - 10, top - 10, hw * 2 + 20, cr - top + 14); c.clip(); } pet('s2', 'dragon', null, st, t, x, dy + ps * .42 - joy, ps, { shadow: 0, wave: 1.5 + abs(lean) * 1.1, turn: cos((t - .75) * 1.5) * .16 * cl(abs(vel) / 14) + loop + (vel < -3 ? -.5 * cl(-vel / 6) : 0), sx: 1 - abs(lean) * .07, sy: 1 + abs(lean) * .1 }); c.restore(); }
    // Холодный пояс — метель, жаркий — марево и искры
    if (band === 1) { const a = snowy; for (let i = 0; i < 46; i++) { const p = (t * (.5 + rnd(i) * .4) + rnd(i * 3)) % 1, xx = mix(hw + 30, -hw - 30, p), y = mix(top, 40, rnd(i * 7)) + p * 150; c.globalAlpha = a * .9; star(c, xx, y, 3 + rnd(i * 5) * 5, '#ffffff', a, t * 2 + i); } c.globalAlpha = 1; }
    // Встречный ветер
    const wd = cl(abs(vel) / 22) * (t > 1.2 ? 1 : 0); if (wd > .05) { c.lineCap = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 2.2; for (let i = 0; i < 16; i++) { const p = (t * (1.5 + rnd(i) * .8) + rnd(i * 3)) % 1, xx = (rnd(i * 7) * 2 - 1) * hw, y = vel > 0 ? mix(top - 60, bot, p) : mix(bot, top - 60, p); c.globalAlpha = .34 * wd * sin(p * PI); c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y - 46 - rnd(i) * 50); c.stroke(); } c.globalAlpha = 1; }
    // Близкие облака
    [[24, -.7, 1.7], [51, .8, 1.9], [62, -.9, 1.6], [86, .9, 1.5], [83, -.86, 1.9]].forEach(q2 => cloudAt(q2[0], q2[1] * hw, q2[2], 1.35, .9));
    c.restore();
    // Числа: волна цвета подсказки и табличка у головы
    FIRE.moves.forEach((m2, i) => { const a = t - m2[1], end = i < 3 ? HOLD + .35 : 9; if (a < 0 || a > end + .3) return; const hy = Y(m2[0]); if (a < .7) { c.globalAlpha = (1 - a / .7) * .9; c.lineWidth = 9 * (1 - a / .7) + 1; c.strokeStyle = COL[m2[2]]; c.beginPath(); c.arc(x, hy, 40 + 230 * out(a / .7), 0, PI * 2); c.stroke(); c.globalAlpha = 1; } if (i < 3) tag(port ? x : x - 122, port ? dy - ps * .47 : dy + 16, m2[0], BANDS[LANG_START][m2[2]], COL[m2[2]], min(seg(a, 0, .28), 1 - seg(a, end, end + .25)), port ? 1.25 : 1.1); });
    // В точку: лучи, салют, золотое число
    if (hit > 0) {
      const hy = (port ? max(-318, top + 236) : top + 118), p = back(seg(hit, 0, .4)); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { c.save(); c.globalAlpha = .15 * cl(hit * 3); c.translate(0, hy); c.rotate(i / 16 * PI * 2 + t * .2); c.beginPath(); c.moveTo(0, 0); c.lineTo(430, -30); c.lineTo(430, 30); c.closePath(); c.fillStyle = lin(c, 0, 0, 430, 0, ['#ffe27a', 'rgba(255,180,80,0)']); c.fill(); c.restore(); } c.restore();
      [[-.6, -150, .15, '#ff5d8f'], [.62, -190, .5, '#4cc9f0'], [-.3, -300, .95, '#ffd166'], [.35, -60, 1.35, '#4ade80'], [-.7, -30, 1.7, '#c9a5ff'], [.1, -270, 2.05, '#ff7a45']].forEach((f, j) => { const a = hit - f[2]; if (a < 0 || a > 1.2) return; for (let i = 0; i < 22; i++) { const an = i / 22 * PI * 2 + j, v = (104 + (i & 1) * 34) * out(a / 1.2), xx = f[0] * hw + cos(an) * v, y = hy + 130 + f[1] + sin(an) * v + 46 * a * a; glow(xx, y, 9 * (1 - a / 1.3) + 2, f[3], 1 - a / 1.25); if (a < .7) ell(c, xx, y, 2, 2, '#fff'); } });
      glow(0, hy, 150, '#ffb02e', .75); c.save(); c.translate(0, hy + sin(t * 2.4) * 4); c.scale(p, p); big(0, 0, '88', port ? 116 : 84, ['#fff3a8', '#ffb02e', '#ff5a1f'], '#8a2a14'); c.restore(); confetti(hit, 0, hy + 40, 44, 230);
    }
  }

  // ================= 3. НЫРЯЕМ =================
  const rgb = (a, b, p) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = f(a), y = f(b); return 'rgb(' + x.map((v, i) => Math.round(mix(v, y[i], p))).join() + ')'; };
  // Рыбка смотрит вправо; z — размер, ph — взмах хвоста
  function fish(x, y, z, a, b, ph, dir) {
    c.save(); c.translate(x, y); c.scale(z * (dir || 1), z); const f = sin(ph) * .5;
    c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-24, -9 + f * 6, -31, -10 + f * 14); c.quadraticCurveTo(-26, f * 5, -31, 10 + f * 14); c.quadraticCurveTo(-24, 9 + f * 6, -15, 0); c.fillStyle = b; c.fill();
    c.beginPath(); c.moveTo(-3, -10); c.quadraticCurveTo(-4, -20, -13, -18); c.lineTo(-10, -7); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(21, 0); c.bezierCurveTo(12, -15, -8, -15, -18, 0); c.bezierCurveTo(-8, 15, 12, 15, 21, 0); c.fillStyle = lin(c, 0, -13, 0, 13, [a, b]); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-1, -16, 4.5, 32); c.fillRect(-10, -16, 3, 32); c.restore();
    ell(c, 12, -3, 3.6, 3.6, '#fff'); ell(c, 13, -3, 1.9, 1.9, '#1a1440'); c.beginPath(); c.moveTo(1, 3); c.quadraticCurveTo(-5, 10 + f * 3, -9, 6); c.quadraticCurveTo(-4, 4, 1, 3); c.fillStyle = b; c.fill(); c.restore();
  }
  function jelly(x, y, z, col, t) {
    glow(x, y, 58 * z, col, .5); c.save(); c.translate(x, y); c.scale(z, z); const p = sin(t * 2.6) * .12; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 7, 4); for (let j = 1; j <= 5; j++) c.lineTo(i * 7 * (1 - p) + sin(t * 2.4 + j * .9 + i) * 4, 4 + j * 9); c.strokeStyle = col; c.globalAlpha = .7; c.lineWidth = 2.4; c.stroke(); }
    c.globalAlpha = .92; c.beginPath(); c.moveTo(-22 * (1 + p), 6); c.bezierCurveTo(-24 * (1 + p), -26 * (1 - p), 24 * (1 + p), -26 * (1 - p), 22 * (1 + p), 6); c.quadraticCurveTo(11, 0, 0, 6); c.quadraticCurveTo(-11, 0, -22 * (1 + p), 6); c.fillStyle = lin(c, 0, -20, 0, 8, ['#ffffff', col]); c.fill(); c.globalAlpha = 1; c.restore();
  }
  function whale(x, y, z, t) {
    c.save(); c.translate(x, y); c.scale(z, z); c.rotate(sin(t * .9) * .03); const f = sin(t * 1.8) * 12;
    c.beginPath(); c.moveTo(108, 8); c.bezierCurveTo(100, -46, 20, -60, -60, -22); c.quadraticCurveTo(-100, -8, -122, -12 + f); c.quadraticCurveTo(-150, -36 + f, -166, -26 + f); c.quadraticCurveTo(-152, -8 + f, -138, 0 + f); c.quadraticCurveTo(-152, 12 + f, -160, 26 + f); c.quadraticCurveTo(-138, 24 + f, -118, 8 + f); c.quadraticCurveTo(-60, 44, 20, 46); c.quadraticCurveTo(92, 44, 108, 8); c.closePath(); c.fillStyle = lin(c, 0, -50, 0, 46, ['#6f9cf0', '#3a5fc4', '#26428f']); c.fill();
    c.save(); c.clip(); c.beginPath(); c.moveTo(120, 14); c.quadraticCurveTo(40, 22, -40, 34); c.lineTo(0, 70); c.lineTo(120, 60); c.closePath(); c.fillStyle = '#dbe9ff'; c.fill(); c.strokeStyle = 'rgba(60,95,190,.5)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(104 - i * 3, 22 + i * 6); c.quadraticCurveTo(50, 28 + i * 6, -10, 40 + i * 5); c.stroke(); } c.restore();
    ell(c, 74, 2, 5, 5.6, '#fff'); ell(c, 75.4, 2.4, 3.1, 3.6, '#12123c'); ell(c, 76.6, .8, 1.1, 1.1, '#fff'); c.beginPath(); c.moveTo(22, 26); c.quadraticCurveTo(10, 62, -20, 66 - f * .5); c.quadraticCurveTo(-14, 40, 0, 26); c.closePath(); c.fillStyle = '#3153b4'; c.fill(); c.restore();
  }
  function weed(x, y, h, col, t, i) { c.beginPath(); const sw = j => sin(t * 1.3 + i + j * .6) * j * 1.7; c.moveTo(x - 5, y); for (let j = 1; j <= 8; j++) c.lineTo(x + sw(j) - 5 * (1 - j / 9) + (j & 1 ? -4 : 1), y - h * j / 8); for (let j = 8; j >= 0; j--) c.lineTo(x + sw(j) + 5 * (1 - j / 9) + (j & 1 ? 1 : 4), y - h * j / 8); c.closePath(); c.fillStyle = col; c.fill(); }
  function coral(g, x, y, h, col) { g.strokeStyle = col; g.lineCap = 'round'; const br = (x0, y0, l, a, ww, d) => { const x1 = x0 + sin(a) * l, y1 = y0 - cos(a) * l; g.lineWidth = ww; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + sin(a * .5) * l * .5, y0 - l * .5, x1, y1); g.stroke(); if (d) { br(x1, y1, l * .7, a - .5, ww * .74, d - 1); br(x1, y1, l * .72, a + .42, ww * .74, d - 1); } }; br(x, y, h * .4, .06, h * .12, 3); }
  // Сундук: op — насколько открыт
  function chest(x, y, z, op, t) {
    c.save(); c.translate(x, y); c.scale(z, z); const wd = (a, b) => lin(c, -60, 0, 60, 0, [a, b, a]), gd = lin(c, 0, -80, 0, 0, ['#fff0a8', '#ffc53a', '#c97a12']);
    ell(c, 0, 2, 74, 10, 'rgba(0,8,40,.45)');
    const ly = -44, lh = 34, tilt = op;
    // Крышка: сзади, когда откинута
    const lid = () => { c.save(); c.translate(0, ly); const hh = lh * (1 - tilt * .1); c.translate(0, -tilt * 26); c.scale(1 + tilt * .05, 1); c.beginPath(); c.moveTo(-60, 0); c.bezierCurveTo(-60, -hh * 1.25, 60, -hh * 1.25, 60, 0); c.closePath(); c.fillStyle = tilt > .3 ? wd('#5a2c12', '#8a4a20') : wd('#8a4a20', '#c9793a'); c.fill(); c.lineWidth = 5; c.strokeStyle = gd; c.stroke(); [-34, 34].forEach(s => { c.fillStyle = gd; c.fillRect(s - 5, -hh * .86, 10, hh * .86); }); c.restore(); };
    lid();
    if (op > .05) { c.beginPath(); c.moveTo(-58, ly + 2); c.lineTo(-54, ly - 24 * op); c.lineTo(54, ly - 24 * op); c.lineTo(58, ly + 2); c.closePath(); c.fillStyle = '#3a1a0a'; c.fill();
      for (let i = 0; i < 24; i++) { const xx = -46 + (i % 8) * 13 + (i > 15 ? 6 : 0), yy = ly - 2 - Math.floor(i / 8) * 8 * op; ell(c, xx, yy, 9, 6.5, i % 3 ? '#ffc93c' : '#ffe48a'); ell(c, xx, yy, 5.4, 3.7, '#f2a51e'); }
      [['#ff5d8f', -22], ['#4cc9f0', 8], ['#6ee787', 32]].forEach(([q2, xx]) => { c.beginPath(); c.moveTo(xx, ly - 34 * op); c.lineTo(xx + 8, ly - 25 * op); c.lineTo(xx, ly - 13 * op); c.lineTo(xx - 8, ly - 25 * op); c.closePath(); c.fillStyle = q2; c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4; c.stroke(); }); }
    rr(c, -60, ly, 120, 46, 6); c.fillStyle = lin(c, 0, ly, 0, 2, ['#c9793a', '#8a4a20', '#5f2f12']); c.fill(); c.strokeStyle = 'rgba(60,26,8,.55)'; c.lineWidth = 2; [-29, -14].forEach(yy => { c.beginPath(); c.moveTo(-58, yy); c.lineTo(58, yy); c.stroke(); }); rr(c, -60, ly, 120, 46, 6); c.lineWidth = 5; c.strokeStyle = gd; c.stroke(); [-34, 34].forEach(s => { c.fillStyle = gd; c.fillRect(s - 5, ly, 10, 46); });
    rr(c, -12, ly - 6, 24, 26, 6); c.fillStyle = gd; c.fill(); ell(c, 0, ly + 5, 3.8, 3.8, '#5f2f12'); c.fillStyle = '#5f2f12'; c.fillRect(-1.6, ly + 6, 3.2, 8); c.restore();
  }
  function dive(t) {
    const D = 50 * io(seg(t, .5, 9.05)), s = D / 50, PXM = port ? 26 : 19, A = mix(top * (port ? .52 : .5), -18, s), Y = d => (d - D) * PXM + A;   // Y(d) — где на экране глубина d: вода, метки и дно — по одной линейке
    c.fillStyle = lin(c, 0, top, 0, bot, [rgb('#8df0ee', '#0a3a7c', s), rgb('#2fb4dc', '#062457', s), rgb('#127bb8', '#030f33', s)]); c.fillRect(-hw - 5, top, 2 * hw + 10, bot - top);
    // Лучи с поверхности
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = (i / 6 - .5) * hw * 2.1 + sin(t * .3 + i) * 16, a = (.17 + .05 * sin(t * .9 + i * 2)) * (1 - s * .82); c.globalAlpha = a; c.beginPath(); c.moveTo(x - 10, top - 10); c.lineTo(x + 14, top - 10); c.lineTo(x + 92, bot); c.lineTo(x - 10, bot); c.closePath(); c.fillStyle = lin(c, 0, top, 0, mix(bot, 0, s), ['#e8ffff', 'rgba(160,240,255,0)']); c.fill(); } c.restore();
    // Поверхность: небо и волна над ныряльщиками
    const ys = Y(0);
    if (ys > top - 40) { c.save(); c.beginPath(); c.moveTo(-hw - 5, top - 5); c.lineTo(hw + 5, top - 5); for (let x = hw + 5; x >= -hw - 12; x -= 8) c.lineTo(x, ys + sin(x * .035 + t * 2.2) * 5 + sin(x * .08 - t * 1.6) * 2.4); c.closePath(); c.fillStyle = lin(c, 0, top, 0, ys, ['#3f8ff0', '#9fe0ff', '#fff2cf']); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); c.clip(); glow(-hw * .5, ys - 120, 78, '#ffe9a0', .7); ell(c, -hw * .5, ys - 120, 26, 26, '#fff7d6'); cloud(c, hw * .4 + t * 6, ys - 150, .9, 'rgba(255,255,255,.95)'); cloud(c, -hw * .1 + t * 4, ys - 70, .55, 'rgba(255,255,255,.8)'); c.restore(); }
    // Кит вдали, рыбы, медузы: каждый на своей глубине
    if (t > 4.4 && t < 11) { c.globalAlpha = .8; const wz = port ? 1.05 : .95; whale(mix(-hw - 190, hw + 210, seg(t, 4.6, 10.8)), (port ? -318 : -150) - (t - 6) * 11, wz, t); c.globalAlpha = 1; }
    for (let j = 0; j < 4; j++) { const d0 = [9, 22, 31, 41][j], dir = j & 1 ? -1 : 1, col = [['#ffd166', '#f2812a'], ['#ff8fb0', '#e0416f'], ['#8df0c8', '#23a58a'], ['#b9a5ff', '#6b4fe0']][j]; for (let i = 0; i < 8; i++) { const x = ((rnd(i + j * 20) * 2 * (hw + 60) + t * (44 + j * 7 + rnd(i) * 14)) % (2 * hw + 120) - hw - 60) * dir, y = Y(d0 + (rnd(i * 3 + j) - .5) * 9) + sin(t * 1.7 + i) * 6; if (y > top - 30 && y < bot + 30) fish(x, y, .55 + rnd(i * 5 + j) * .55, col[0], col[1], t * 9 + i, dir); } }
    [[.62, 27, '#ff9de2'], [-.74, 36, '#8ad8ff'], [.78, 44, '#c9a5ff'], [-.5, 17, '#ffd1f0']].forEach((p, i) => { const y = Y(p[1]) + sin(t * 1.3 + i) * 10; if (y > top - 60 && y < bot + 60) jelly(p[0] * hw, y, .95, p[2], t + i * 2); });
    // Верёвка с метками глубины
    const rx = -hw + (port ? 34 : 60); c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, max(top - 5, ys)); c.lineTo(rx, min(bot, Y(50) + 16)); c.stroke();
    for (let d = 10; d <= 50; d += 10) { const y = Y(d); if (y < top - 30 || y > bot + 30 || y > Y(50) + 4) continue; c.save(); c.translate(rx, y); c.rotate(sin(t * 1.4 + d) * .05); rr(c, -23, -13, 46, 26, 8); c.fillStyle = lin(c, 0, -13, 0, 13, ['#e0a15a', '#9a5a26']); c.fill(); c.lineWidth = 2; c.strokeStyle = '#5f3212'; c.stroke(); font(c, 15); c.fillStyle = '#fff6df'; c.fillText(String(d), 0, 1); c.restore(); }
    // Дно
    const gb = Y(50) + 26;
    if (gb < bot + 130) {
      const bed = layer('bed', g => { g.translate(0, 0); hill(g, -46, 16, 5, '#0d3f7d', undefined, undefined, 80); hill(g, -20, 10, 2.4, '#1c5b94', undefined, undefined, 95); [[-.92, -16, 74, '#ff6f91'], [-.66, -8, 44, '#ffa94d'], [.93, -14, 88, '#c77dff'], [.68, -6, 48, '#ff7aa8']].forEach(p => coral(g, p[0] * hw, p[1] + 10, p[2], p[3])); hill(g, 2, 6, 1, lin(g, 0, -4, 0, bot, ['#f3dba0', '#c79c5c', '#5d5a78', '#1f2c5c']), undefined, undefined, 140); for (let i = 0; i < 40; i++) { g.globalAlpha = .35; ell(g, (rnd(i) * 2 - 1) * hw, 14 + rnd(i * 3) * 70, 1 + rnd(i * 5) * 2.4, 1 + rnd(i * 5) * 1.2, i & 1 ? '#fff3cf' : '#8a6a3c'); } g.globalAlpha = 1; ell(g, -hw * .52, 34, 13, 7, '#b98a58'); ell(g, hw * .4, 46, 17, 8, '#a97c50'); });
      put(bed, 0, gb);
      [[-.8, 70], [-.72, 96], [.8, 92], [.88, 66], [-.95, 54], [.58, 50]].forEach((p, i) => weed(p[0] * hw, gb + 8, p[1], i & 1 ? '#2fc98a' : '#1f9c78', t, i));
      const op = io(seg(t, 11.75, 12.45)), rat = t > 10.9 && t < 11.75 ? sin(t * 52) * 1.8 : 0, cy = gb + 14;
      if (op > 0) { for (let i = 0; i < 12; i++) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2 * op; c.translate(0, cy - 60); c.rotate(-PI / 2 + (i - 5.5) * .24 + sin(t * .5) * .1); c.beginPath(); c.moveTo(0, 0); c.lineTo(330, -20); c.lineTo(330, 20); c.closePath(); c.fillStyle = lin(c, 0, 0, 330, 0, ['#ffe27a', 'rgba(255,200,80,0)']); c.fill(); c.restore(); } glow(0, cy - 60, 190, '#ffc93c', .8 * op); }
      chest(rat, cy, port ? 1.02 : 1, op, t);
      if (t > 11.9) for (let i = 0; i < 30; i++) { const a = t - 11.95 - rnd(i) * .9; if (a < 0 || a > 2.4) continue; const an = -PI / 2 + (rnd(i * 3) - .5) * 1.5, v = 190 + rnd(i * 7) * 150, x = cos(an) * v * a * .62, y = cy - 56 + sin(an) * v * a + 170 * a * a; if (y > cy + 20) continue; c.save(); c.translate(x, y); c.scale(abs(cos(a * 7 + i)) * .85 + .15, 1); ell(c, 0, 0, 8.5, 8.5, '#e0901a'); ell(c, 0, 0, 7, 7, '#ffd24a'); ell(c, 0, 0, 4, 4, '#f5b32a'); c.restore(); }
      if (op > 0) for (let i = 0; i < 9; i++) star(c, (rnd(i) - .5) * 190, cy - 70 - rnd(i * 3) * 120, 9 * abs(sin(t * 2.4 + i * 1.7)), '#fff6c0', .9 * op, t + i);
    }
    // Ныряльщики: прыжок, погружение, дно
    const ps = port ? 158 : 146, land = seg(t, 8.6, 9.5), jump = seg(t, 0, .95), hop = t > 12.1 ? abs(sin((t - 12.1) * 4.5)) * 16 * cl(17 - t, .5, 1) : 0;
    const cx = mix(port ? -72 : -110, port ? -128 : -170, io(land)), cyy = t < .95 ? mix(ys - 130, port ? -90 : -50, jump * jump) : mix((port ? -90 : -50) + sin(t * 1.5) * 9, gb + 22 - hop, io(land)), ground = gb + 22;
    const sx = mix(port ? 74 : 110, port ? 130 : 172, io(land)), sy = t < .95 ? mix(ys - 200, port ? -140 : -90, jump * jump) : mix((port ? -140 : -90) + sin(t * 1.9 + 2) * 13, gb - 14 + sin(t * 2) * 7, io(land));
    if (t > .4 && t < 1.6 && ys > top - 30) for (let i = 0; i < 26; i++) { const a = t - .45 - (i & 1) * .12; if (a < 0) continue; const an = -PI / 2 + (rnd(i) - .5) * 1.8, v = 110 + rnd(i * 3) * 150; c.globalAlpha = cl(1.2 - a); ell(c, (i & 1 ? 74 : -72) + cos(an) * v * a, ys + sin(an) * v * a + 260 * a * a, 4, 5, '#fff'); } c.globalAlpha = 1;
    pet('s3c', 'crab', null, t < 1.1 || t > 12.05 ? 'happy' : 'idle', t, cx, cyy, ps, { ground, shadow: land > .9 ? 1 : 0, turn: t > 1 && t < 8.8 ? sin(t * 1.1) * .13 : 0 });
    pet('s3s', 'shrimp', null, t < 1.1 || t > 12.05 ? 'happy' : 'idle', t, sx, sy, ps * .98, { ground, shadow: land > .9 ? .55 : 0, flip: true, turn: t > 1 && t < 8.8 ? sin(t * 1.3 + 1) * .15 : 0 });
    for (let i = 0; i < 34; i++) { const near = i < 18, p = (t * (.32 + rnd(i) * .3) + rnd(i * 3)) % 1, x = near ? (i & 1 ? sx : cx) + (rnd(i * 5) - .5) * 60 : (rnd(i * 5) * 2 - 1) * hw, y = near ? (i & 1 ? sy : cyy) - 60 - p * 230 : mix(bot, top, p), r = 1.8 + rnd(i * 7) * 4.4; if (t < 1 || y < ys + 8) continue; c.globalAlpha = .8 * (1 - p * .6); c.lineWidth = 1.3; c.strokeStyle = '#e8fbff'; c.beginPath(); c.arc(x + sin(t * 3 + i) * 5, y, r, 0, PI * 2); c.stroke(); ell(c, x + sin(t * 3 + i) * 5 - r * .3, y - r * .3, r * .28, r * .28, '#fff'); } c.globalAlpha = 1;
    // Глубиномер
    const dy = port ? top + 156 : top * .36; const ap = cl(t * 2 - .6) * (1 - seg(t, 11.2, 11.7)); if (ap > 0) { c.save(); c.globalAlpha = ap; c.translate(hw - (port ? 72 : 100), dy); const txt = Math.round(D) + ' ' + X.m; rr(c, -62, -25, 124, 50, 25); c.fillStyle = 'rgba(4,20,60,.55)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(150,235,255,.8)'; c.stroke(); font(c, 31, 1000); c.fillStyle = '#fff'; c.fillText(txt, 0, 2); c.restore(); }
  }

  // ================= 4. ПОЛЁТ НАД МИРАМИ =================
  // Каждый мир — свои небо, даль, холмы и предметы; между мирами — облако во весь экран
  function palm(g, x, y, h, a, b) {
    g.beginPath(); g.moveTo(x - h * .05, y); g.quadraticCurveTo(x + h * .02, y - h * .45, x + h * .13, y - h * .78); g.lineTo(x + h * .18, y - h * .77); g.quadraticCurveTo(x + h * .09, y - h * .4, x + h * .06, y); g.closePath(); g.fillStyle = lin(g, x - 8, 0, x + 14, 0, ['#b07a45', '#6b4322']); g.fill();
    const tx = x + h * .155, ty = y - h * .78; [[-.46, .1], [-.4, -.1], [-.18, -.24], [.12, -.26], [.38, -.12], [.44, .08], [-.28, .2], [.3, .2]].forEach((d, i) => { const ex = tx + d[0] * h, ey = ty + d[1] * h; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + d[0] * h * .5, ty + d[1] * h - h * .14, ex, ey + h * .05); g.quadraticCurveTo(tx + d[0] * h * .45, ty + d[1] * h + h * .02, tx, ty + 3); g.closePath(); g.fillStyle = i & 1 ? a : b; g.fill(); });
    ell(g, tx - 4, ty + 5, 4.4, 4.4, '#7a4a20'); ell(g, tx + 5, ty + 6, 4.4, 4.4, '#8d5a2a');
  }
  function volcano(g, x, y, h) { const ww = h * .95; g.beginPath(); g.moveTo(x - ww, y); g.quadraticCurveTo(x - ww * .3, y - h * .5, x - h * .16, y - h); g.quadraticCurveTo(x, y - h * .95, x + h * .16, y - h); g.quadraticCurveTo(x + ww * .32, y - h * .5, x + ww, y); g.closePath(); g.fillStyle = lin(g, x - ww, 0, x + ww, 0, ['#7a2f3e', '#4a1b33', '#2a1026']); g.fill(); g.save(); g.clip(); g.strokeStyle = '#ff7a2e'; g.lineCap = 'round'; [[-.05, 9], [.07, 6], [.0, 13]].forEach((p, i) => { g.lineWidth = p[1] * h / 150; g.beginPath(); g.moveTo(x + p[0] * h, y - h); g.bezierCurveTo(x + (p[0] + .1 * (i - 1)) * h, y - h * .75, x + (p[0] - .16 + i * .15) * h, y - h * .5, x + (p[0] - .1 + i * .16) * h, y - h * (.1 + i * .1)); g.strokeStyle = i === 2 ? '#ffd166' : '#ff6a1f'; g.stroke(); }); g.restore(); ell(g, x, y - h + 1, h * .16, h * .035, '#ffd166'); }
  function flyPart(i, t, lt) {                                      // lt — секунды от середины мира
    const L0 = port ? 60 : 44, S1 = lt * 26, S2 = lt * 62, S3 = lt * 128, wrap = (x, sp, span) => ((x - sp + span * 500) % span) - span / 2;
    if (i === 0) {
      sky(c, ['#0f1246', '#2b2a80', '#5a4bb0', '#a47fd0']); stars(t, 40, -120, 9); const mx = port ? hw * .52 : hw * .7; moon(c, mx - S1 * .2, top * (port ? .6 : .66), 24);
      hill(c, -70, 26, 1 + S1 / 74, '#4a4a9e', undefined, undefined, 74); hill(c, -30, 20, 2 + S2 / 86, '#33407f', undefined, undefined, 86);
      const f = stamp('fir', 90, 124, g => fir(g, 45, 120, 116, '#2f8a72', '#12444f', .35)), f2 = stamp('fir2', 60, 84, g => fir(g, 30, 81, 78, '#3f5aa6', '#26357a', .2));
      for (let j = 0; j < 18; j++) at(f2, wrap(j * 44 + rnd(j) * 20, S2, 792), -8 + rnd(j * 3) * 16, .8 + rnd(j * 5) * .4);
      hill(c, 26, 14, 3 + S3 / 100, lin(c, 0, 10, 0, bot, ['#2c6a5e', '#173e48', '#0d2236']), undefined, undefined, 100);
      for (let j = 0; j < 12; j++) { const x = wrap(j * 92 + rnd(j) * 40, S3, 1104); at(f, x, hillY(x, 26, 14, 3 + S3 / 100, 100) + 12, .85 + rnd(j * 7) * .6, j & 1); }
      for (let j = 0; j < 8; j++) { const x = wrap(j * 138 + 50, S3, 1104), y = hillY(x, 26, 14, 3 + S3 / 100, 100) + 24; glow(x, y - 12, 26, '#6fffd2', .55 + .2 * sin(t * 3 + j)); c.fillStyle = '#eafff6'; c.fillRect(x - 2.4, y - 12, 4.8, 13); c.beginPath(); c.arc(x, y - 12, 9, PI, 0); c.closePath(); c.fillStyle = j & 1 ? '#ff6f91' : '#59e0c0'; c.fill(); }
    } else if (i === 1) {
      sky(c, ['#1aa3a8', '#5fd0a0', '#d6f08a', '#fff2b0']); glow(-hw * .45, top * .5, 84, '#ffe98a', .75); ell(c, -hw * .45, top * .5, 27, 27, '#fffbe0');
      hill(c, -84, 40, 5 + S1 / 60, '#3fae8f', undefined, undefined, 60); hill(c, -40, 26, 1 + S2 / 80, '#23906a', undefined, undefined, 80);
      // Водопад
      const wx = wrap(150, S2, 900); c.fillStyle = lin(c, wx - 20, 0, wx + 20, 0, ['#c9f7ff', '#ffffff', '#9fe6f7']); c.fillRect(wx - 19, -76, 38, 96); c.fillStyle = 'rgba(80,190,220,.55)'; for (let j = 0; j < 8; j++) c.fillRect(wx - 16 + j * 4.4, -76 + ((t * 120 + j * 31) % 84), 2, 20); c.globalAlpha = .7; for (let j = 0; j < 6; j++) ell(c, wx + (j - 2.5) * 11, 20 + sin(t * 6 + j) * 3, 11, 8, '#fff'); c.globalAlpha = 1;
      const p = stamp('palm', 170, 180, g => palm(g, 70, 178, 160, '#1fa05a', '#0f7a48')), leaf = stamp('leaf', 110, 74, g => { for (let j = 0; j < 7; j++) { const a = -PI / 2 + (j - 3) * .42; g.beginPath(); g.moveTo(55, 74); g.quadraticCurveTo(55 + cos(a - .3) * 44, 74 + sin(a - .3) * 44, 55 + cos(a) * 66, 74 + sin(a) * 66); g.quadraticCurveTo(55 + cos(a + .3) * 44, 74 + sin(a + .3) * 44, 55, 74); g.fillStyle = j & 1 ? '#2fc36a' : '#189a52'; g.fill(); } });
      for (let j = 0; j < 9; j++) at(p, wrap(j * 88 + rnd(j) * 30, S2, 792), 4 + rnd(j) * 10, .55 + rnd(j * 3) * .25, j & 1);
      hill(c, 30, 12, 2 + S3 / 90, lin(c, 0, 14, 0, bot, ['#1f8a4a', '#0f5c3c', '#073428']), undefined, undefined, 90);
      for (let j = 0; j < 8; j++) { const x = wrap(j * 138 + rnd(j) * 40, S3, 1104), y = hillY(x, 30, 12, 2 + S3 / 90, 90) + 12; at(p, x, y, .95 + rnd(j * 5) * .35, j & 1); at(leaf, x + 62, y + 6, .8 + rnd(j) * .4); }
    } else if (i === 2) {
      sky(c, ['#1e63c8', '#58b4ee', '#b9ecf7', '#ffe9c4']); glow(hw * .5, -86, 84, '#ffd98a', .7); ell(c, hw * .5, -86, 24, 24, '#fffbe6');
      const wv = (y, a, f, sp, col) => { c.beginPath(); c.moveTo(-hw - 5, bot + 5); for (let x = -hw - 5; x <= hw + 8; x += 8) c.lineTo(x, y + sin((x + sp) * f) * a + sin((x + sp) * f * 2.7 + 1) * a * .35); c.lineTo(hw + 8, bot + 5); c.closePath(); c.fillStyle = col; c.fill(); };
      cloud(c, wrap(100, S1, 700), -150, .8, 'rgba(255,255,255,.85)'); cloud(c, wrap(420, S1, 700), -110, .6, 'rgba(255,255,255,.7)');
      const is = wrap(330, S2, 900); ell(c, is, 0, 92, 24, '#f1d79a'); ell(c, is, -8, 60, 18, '#5cc06a'); at(stamp('palm', 170, 180, g => palm(g, 70, 178, 160, '#1fa05a', '#0f7a48')), is, -14, .6);
      wv(-6, 4, .03, S2 + t * 14, '#2f9fd8');
      // Дельфины выпрыгивают
      for (let j = 0; j < 3; j++) { const p = ((t * .62 + j * .37) % 1), x = wrap(j * 210 + 60, S3 * .7, 760) + p * 80, y = 26 - sin(p * PI) * 84; if (p > .96) continue; c.save(); c.translate(x, y); c.rotate(mix(-.95, .95, p)); c.beginPath(); c.moveTo(36, 2); c.quadraticCurveTo(28, -5, 20, -8); c.quadraticCurveTo(0, -17, -24, -3); c.lineTo(-38, -10); c.quadraticCurveTo(-32, 0, -38, 9); c.lineTo(-23, 3); c.quadraticCurveTo(4, 12, 24, 5); c.closePath(); c.fillStyle = lin(c, 0, -13, 0, 9, ['#4f7fd6', '#dfeeff']); c.fill(); c.beginPath(); c.moveTo(-2, -12); c.lineTo(-12, -23); c.lineTo(-13, -8); c.closePath(); c.fillStyle = '#3f69bd'; c.fill(); ell(c, 20, -2, 1.9, 1.9, '#101840'); c.restore(); }
      wv(18, 5, .026, S3 + t * 20, lin(c, 0, 12, 0, bot, ['#2b9be0', '#1463b4', '#0a2f74', '#071d4c']));
      // Под водой — рыбы и кораллы: мир называется «глубина»
      for (let j = 0; j < 9; j++) { const x = wrap(j * 96 + rnd(j) * 40, S3 * .8 + t * 16, 864), y = 62 + rnd(j * 3) * (bot - 110); fish(-x, y, .5 + rnd(j * 7) * .35, ['#ffd166', '#ff8fb0', '#8df0c8'][j % 3], ['#f2812a', '#e0416f', '#23a58a'][j % 3], t * 8 + j, -1); }
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; for (let j = 0; j < 9; j++) { const x = wrap(j * 90, S3, 810); c.beginPath(); c.arc(x, 20, 12, PI * 1.15, PI * 1.85); c.stroke(); }
    } else if (i === 3) {
      sky(c, ['#1c0a2e', '#5a1838', '#b8362f', '#ff8a3c']); hill(c, -50, 30, 3 + S1 / 66, '#7a2438', undefined, undefined, 66);
      const v = stamp('vol', 300, 160, g => volcano(g, 150, 158, 150));
      [[-120, 1], [170, .74], [420, .9]].forEach((p, j) => { const x = wrap(p[0] + 350, S2 * .8, 700), y = 6, tp = y - 150 * p[1]; if (abs(x) > hw + 160) return; for (let q2 = 0; q2 < 9; q2++) { const pp = (t * .3 + q2 / 9 + j * .3) % 1; c.globalAlpha = .4 * sin(pp * PI); ell(c, x + pp * 40 + sin(t + q2) * 6, tp - pp * 120, 13 + pp * 26, 11 + pp * 21, '#3a1830'); } c.globalAlpha = 1; at(v, x, y, p[1]); glow(x, tp, 70 * p[1], '#ff7a2e', .85); for (let q2 = 0; q2 < 16; q2++) { const a = (t * .9 + rnd(q2 + j * 20)) % 1, vx = (rnd(q2 * 3 + j) - .5) * 130, yy = tp - 170 * a + 230 * a * a; glow(x + vx * a, yy, 9 * (1 - a) + 4, q2 & 1 ? '#ffd166' : '#ff6a1f', 1 - a * .5); } });
      hill(c, 26, 13, 1 + S3 / 95, lin(c, 0, 10, 0, bot, ['#5a2238', '#34122a', '#1a0a1e']), undefined, undefined, 95);
      // Лавовая река
      for (let q2 = 0; q2 < 2; q2++) { c.beginPath(); for (let x = -hw - 5; x <= hw + 8; x += 8) c.lineTo(x, 66 + sin((x + S3) * .021) * 14 + q2 * 6); for (let x = hw + 8; x >= -hw - 8; x -= 8) c.lineTo(x, 66 + sin((x + S3) * .021) * 14 + 30 + sin((x + S3) * .04) * 6 - q2 * 7); c.closePath(); c.fillStyle = q2 ? lin(c, 0, 60, 0, 100, ['#fff0a0', '#ffb02e', '#ff6a1f']) : '#ff4a12'; c.fill(); } glow(0, 86, hw, '#ff6a1f', .3);
      for (let q2 = 0; q2 < 22; q2++) { const p = (t * .32 + rnd(q2)) % 1; glow(wrap(rnd(q2 * 3) * 900, S3 * .8, 900) + sin(t * 2 + q2) * 10, mix(100, -260, p), 5, '#ffb02e', (1 - p) * .9); }
    } else {
      sky(c, ['#0a0a34', '#241a6a', '#5a3aa8', '#f08a6a']); stars(t, 70, -20, 21);
      const p = io(seg(t, 12.1, 13.3)), y = mix(40, port ? -96 : -70, p), z = port ? 128 : 118;
      for (let j = 0; j < 16; j++) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13 * p; c.translate(0, y); c.rotate(j / 16 * PI * 2 + t * .16); c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -30); c.lineTo(420, 30); c.closePath(); c.fillStyle = lin(c, 0, 0, 420, 0, ['#ffe27a', 'rgba(255,180,80,0)']); c.fill(); c.restore(); }
      glow(0, y, 210, '#ffb02e', .85 * p); big(0, y, '50', z, ['#fff6c0', '#ffc93c', '#ff7a2e'], '#9a3412');
      [[0, 34, 1.9], [-150, 44, 1.5], [150, 40, 1.6], [-70, 74, 1.9], [90, 80, 2], [-230, 70, 1.8], [240, 74, 1.8], [-330, 50, 1.8], [340, 50, 1.8]].forEach((q2, j) => cloud(c, q2[0] + sin(t * .5 + j) * 8, q2[1], q2[2], ['#ffd9c0', '#f7c3d8', '#e3b4ea'][j % 3]));
      c.fillStyle = lin(c, 0, 90, 0, bot, ['#e3b4ea', '#9a7ad8', '#4a3a9c']); c.fillRect(-hw - 5, 100, 2 * hw + 10, bot);
    }
  }
  function fly(t) {
    const i = t >= 12 ? 4 : Math.floor(t / 3), lt = i < 4 ? t - i * 3 - 1.5 : t - 13.5; flyPart(i, t, lt);
    const ps = port ? 188 : 150, up = port ? max(-232, top + 308) : -92, en = out(seg(t, 0, .9)), dip = i === 4 ? io(seg(t, 12, 13)) : 0, spread = i === 4 ? (port ? 104 : 190) : (port ? 76 : 190);
    // Встречный ветер
    c.lineCap = 'round'; for (let j = 0; j < 9; j++) { const p = (t * (1.1 + rnd(j) * .5) + rnd(j * 3)) % 1, x = mix(hw + 60, -hw - 120, p), y = up - 120 + rnd(j * 7) * 260; c.globalAlpha = .28 * sin(p * PI); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50 + rnd(j) * 50, y); c.stroke(); } c.globalAlpha = 1;
    const y1 = up + sin(t * 2.1) * 16 + dip * (port ? 34 : 40), y2 = up + (port ? 104 : 26) + sin(t * 2.3 + 1.6) * 16 - dip * (port ? 70 : -14);
    pet('s4o', 'owl', null, 'happy', t, mix(-hw - 150, -spread * .82, en), y2, ps, { shadow: 0, wave: 2, turn: .12 + sin(t * 1.7) * .06 });
    pet('s4t', 'toucan', null, 'happy', t * 1.03, mix(-hw - 60, spread, en), y1, ps, { shadow: 0, wave: 2.1, turn: .1 + sin(t * 1.9 + 1) * .07 });
    // Облако между мирами: накрывает экран ровно на смене
    for (let b = 1; b <= 4; b++) { const p = (t - b * 3) / .62; if (abs(p) > 1.05) continue; const x = -p * (hw * 2 + 260); const cw = hw + 70; c.fillStyle = '#fff'; c.fillRect(x - cw, top - 5, cw * 2, bot - top + 10); for (let j = 0; j < 14; j++) { const r = 60 + rnd(j * 3) * 60; c.globalAlpha = .5; c.drawImage(dot('#cfdcf6'), x + (rnd(j) - .5) * cw * 1.8 - r, mix(top, bot, rnd(j * 7)) - r * .6, r * 2, r * 1.2); } c.globalAlpha = 1; for (let e = -1; e <= 1; e += 2) for (let q2 = 0; q2 < 2; q2++) for (let j = 0; j < 14; j++) { const r = 44 + rnd(j + e * 20) * 34; ell(c, x + e * (cw + sin(j * 2.1 + e) * 22 - q2 * 34), mix(top, bot, (j + .3) / 13), r, r * .92, q2 ? '#ffffff' : '#dbe6fa'); } }
  }

  // ================= 5. ХАМЕЛЕОН =================
  function cham(t) {
    put(layer('jg', g => {
      sky(g, ['#0b1f3f', '#145a5c', '#2f9a72', '#a5d877']); glow(0, -230, 260, '#e8ffb0', .5, g);
      for (let i = 0; i < 9; i++) { const x = -hw + i * hw / 4 + (rnd(i) - .5) * 30, ww = 12 + rnd(i * 3) * 14; g.beginPath(); g.moveTo(x - ww, bot); g.quadraticCurveTo(x - ww * .3, -60, x - ww * .5, top); g.lineTo(x + ww * .6, top); g.quadraticCurveTo(x + ww * .4, -60, x + ww * 1.1, bot); g.closePath(); g.fillStyle = 'rgba(16,72,72,.55)'; g.fill(); }
      const lf = (x, y, l, a, ww, a0, b0) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -ww, l * .75, -ww * .9, l, 0); g.bezierCurveTo(l * .75, ww * .9, l * .25, ww, 0, 0); g.fillStyle = lin(g, 0, -ww, 0, ww, [a0, b0]); g.fill(); g.strokeStyle = 'rgba(200,255,190,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(4, 0); g.lineTo(l * .94, 0); for (let i = 1; i < 6; i++) { const xx = l * i / 6.5; g.moveTo(xx, 0); g.lineTo(xx + l * .09, -ww * .55); g.moveTo(xx, 0); g.lineTo(xx + l * .09, ww * .55); } g.stroke(); g.restore(); };
      const z = port ? 1 : .8; for (let i = 0; i < 9; i++) { const s = i & 1 ? 1 : -1; lf(s * (hw + 14), top + 20 + i * 38 * z, (130 + rnd(i) * 50) * z, (s > 0 ? PI : 0) + s * (-.5 + i * .13), (24 + rnd(i * 3) * 12) * z, '#1f8a5c', '#0b4a44'); }
      for (let i = 0; i < 12; i++) { const s = i & 1 ? 1 : -1; lf(s * (hw * (.35 + rnd(i) * .75)), bot + 16, 120 + rnd(i * 5) * 70, -PI / 2 + s * (.2 + rnd(i * 7) * .7), 20 + rnd(i * 3) * 13, '#1c7a52', '#083a38'); }
      for (let i = 0; i < 4; i++) { const x = [-.72, -.3, .42, .8][i] * hw, h = [.5, .28, .34, .56][i] * -top; g.strokeStyle = '#1a6a48'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, top - 5); g.quadraticCurveTo(x + 16, top + h * .5, x, top + h); g.stroke(); for (let j = 1; j < 6; j++) lf(x + 8 * sin(j), top + h * j / 6, 20, j & 1 ? .6 : 2.5, 6, '#2fae6a', '#14704a'); }
    }));
    for (let i = 0; i < 20; i++) glow((rnd(i) * 2 - 1) * hw + sin(t * .7 + i * 2) * 26, mix(top * .9, 60, rnd(i * 3)) + cos(t * .9 + i) * 20, 11, '#eaff8a', .35 + .55 * Math.pow(.5 + .5 * sin(t * 2.2 + i * 1.9), 3));
    const Q = CHAM.moves, U1 = port ? 9.4 : 11, by = 34, HOP = .62; let i = 0; Q.forEach((m2, j) => { if (t >= m2[1]) i = j; });
    const nx = Q[i + 1], hp = nx ? seg(t, nx[1] - HOP, nx[1]) : 0, pos = nx ? mix(Q[i][0], nx[0], io(hp)) : Q[i][0], cam = pos * U1, jump = sin(hp * PI) * (nx && nx[0] - Q[i][0] < 5 ? 34 : 96), xn = n => n * U1 - cam;
    // Бутон над загаданным числом: распускается на 72
    const fx = xn(CHAM.secret), bl = back(seg(t, 12.1, 13)), wake = seg(t, 9.1, 10);
    if (fx < hw + 160) { glow(fx, by - 150, 130 + 60 * bl, '#ff9de2', .35 + .4 * wake + .2 * sin(t * 4)); for (let r = 0; r < 2; r++) for (let j = 0; j < 9; j++) { const n0 = 9, sp = mix(.16, r ? 1 : .86, cl(bl, 0, 1.15)), a = -PI / 2 + (j - (n0 - 1) / 2) * .72 * sp + sin(t + j) * .015, l = (r ? 104 : 142) * (.72 + .28 * cl(bl)) * (port ? 1 : .74), ww = (r ? 25 : 31) * (port ? 1 : .8); c.save(); c.translate(fx, by - (port ? 116 : 82)); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .3, -ww, l * .8, -ww * .8, l, 0); c.bezierCurveTo(l * .8, ww * .8, l * .3, ww, 0, 0); c.fillStyle = lin(c, 0, 0, l, 0, r ? ['#fff0b0', '#ff9ac6', '#ff5fa0'] : ['#ff8fc0', '#e8489a', '#b52f8f']); c.fill(); c.strokeStyle = 'rgba(255,230,245,.5)'; c.lineWidth = 1.5; c.stroke(); c.restore(); } }
    // Ветка — числовая прямая
    const y0 = x => by + sin((x + cam) * .012) * 5; c.beginPath(); for (let x = -hw - 10; x <= hw + 10; x += 10) c.lineTo(x, y0(x) - 13); for (let x = hw + 10; x >= -hw - 10; x -= 10) c.lineTo(x, y0(x) + 24 + sin((x + cam) * .05) * 2.5); c.closePath(); c.save(); c.shadowColor = 'rgba(0,20,20,.5)'; c.shadowBlur = 16 * K; c.shadowOffsetY = 8 * K; c.fillStyle = lin(c, 0, by - 16, 0, by + 28, ['#d49a5c', '#9a5f30', '#5c3418']); c.fill(); c.restore();
    c.strokeStyle = 'rgba(70,36,14,.5)'; c.lineWidth = 1.6; for (let j = 0; j < 3; j++) { c.beginPath(); for (let x = -hw - 10; x <= hw + 10; x += 14) c.lineTo(x, y0(x) + j * 7 + 3 + sin((x + cam) * .03 + j * 2) * 2); c.stroke(); }
    for (let n = 0; n <= 100; n += 5) { const v = n || 1, x = xn(v); if (abs(x) > hw + 30) continue; const mj = v % 10 === 0 || v === 1; c.fillStyle = '#fff3d6'; c.fillRect(x - 1.2, y0(x) - 11, 2.4, mj ? 11 : 6); if (mj) { font(c, 16); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(60,30,10,.85)'; c.strokeText(String(v), x, y0(x) + 10); c.fillText(String(v), x, y0(x) + 10); } }
    for (let j = 0; j < 10; j++) { const x = ((j * 97 - cam) % 970 + 970) % 970 - 485; c.save(); c.translate(x, y0(x) + 22); c.rotate(.5 + sin(t * 1.3 + j) * .12); ell(c, 0, 10, 6, 13, '#2fae6a'); c.restore(); }
    // Сам герой: на каждом числе — цвет подсказки
    const look = [[null, 'cold'], ['ocean', 'idle'], ['lemon', 'idle'], ['lava', 'idle'], [null, 'happy']], band = Q[i][2], col = COL[band], ps = port ? 214 : 152, py = by - 6 - jump, since = t - Q[i][1], p = i ? io(seg(since, 0, .45)) : 1, dance = i === 4 && since > .5 ? abs(sin(since * 4.4)) * 18 * cl(17 - t, .5, 1) : 0;
    const sq = hp > 0 && hp < .16 ? sin(hp / .16 * PI) * .1 : since < .3 && i ? sin(since / .3 * PI) * .12 : 0, o = { ground: by - 6, shadow: cl(1 - (jump + dance) / 110), sx: 1 + sq, sy: 1 - sq, rot: hp > 0 ? sin(hp * PI) * .1 : 0 };
    glow(0, by - ps * .42, 150, col, .4 + .1 * sin(t * 3)); if (since < .8 && i) { c.globalAlpha = 1 - since / .8; c.lineWidth = 7 * (1 - since / .8) + 1; c.strokeStyle = col; c.beginPath(); c.arc(0, by - ps * .4, 50 + since * 210, 0, PI * 2); c.stroke(); c.globalAlpha = 1; }
    if (p < 1) pet('s5' + (i - 1), 'cham', look[i - 1][0], look[i - 1][1], t, 0, py, ps, o);
    pet('s5' + i, 'cham', look[i][0], look[i][1], t, 0, py - dance, ps, Object.assign({ a: p }, o, p < 1 ? { shadow: 0 } : {}));
    // Табличка едет вместе с ним; во время прыжка прячется
    const ta = min(seg(since, .1, .45), 1 - seg(hp, 0, .3)) * (i ? 1 : seg(t, .2, .6)); if (ta > 0) tag(0, by - ps * .84 - dance + (i === 0 ? -10 : 0), Q[i][0], BANDS[LANG_START][band], col, ta, port ? 1.12 : .95);
    // Градусник слева: столбик — на поясе подсказки
    const gx = -hw + (port ? 32 : 74), g0 = port ? -96 : -70, gh = port ? 170 : 130, lv = (i ? mix(Q[i - 1][2], band, out(seg(since, 0, .5))) : band) / 8; rr(c, gx - 11, g0 - gh, 22, gh + 12, 11); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); const fh = mix(14, gh - 10, lv); rr(c, gx - 6, g0 - fh, 12, fh + 10, 6); c.fillStyle = lin(c, 0, g0, 0, g0 - gh, ['#6fb8ff', '#2dd4bf', '#fbbf24', '#ff7a2e', '#ff3b1f']); c.fill(); ell(c, gx, g0 + 14, 18, 18, 'rgba(255,255,255,.9)'); ell(c, gx, g0 + 14, 13.5, 13.5, rad(c, gx - 4, g0 + 9, 18, ['#ffffff', col, col]));
    confetti(t - 12.2, 0, by - 170, 50, 230);
  }

  // ================= 6. КОСТЁР =================
  const DIG = { 1: [[0, .22], [.5, 0], [.5, .5], [.5, 1]], 0: [[.5, 0], [.9, .2], [1, .5], [.9, .8], [.5, 1], [.1, .8], [0, .5], [.1, .2], [.5, 0]] };
  function camp(t) {
    const fxY = port ? 34 : 26;
    put(layer('camp', g => {
      sky(g, ['#070826', '#141650', '#2c2a7c', '#5a3f8e']); hill(g, -70, 34, 2, '#1d2158', undefined, undefined, 80); hill(g, -40, 18, 5, '#181a48', undefined, undefined, 60);
      for (let i = 0; i < 24; i++) { const x = -hw + (i + .5) * hw / 12 + (rnd(i) - .5) * 14; if (abs(x) < hw * .16) continue; fir(g, x, -14 + rnd(i) * 10, 80 + rnd(i * 3) * 80 * (.6 + abs(x) / hw * .6), '#22407a', '#10204e', 0); }
      hill(g, -26, 7, 1, lin(g, 0, -30, 0, bot, ['#3d5a3c', '#22402f', '#0f2222']), undefined, undefined, 140);
      g.save(); g.translate(0, 30); g.scale(1, .34); ell(g, 0, 0, hw * 1.1, hw * 1.1, rad(g, 0, 0, hw * 1.1, ['rgba(255,170,80,.6)', 'rgba(255,130,50,.24)', 'rgba(255,120,40,0)'])); g.restore();
      [[-.55, 78], [.5, 84], [-.9, 60], [.88, 56], [.1, 120], [-.25, 112]].forEach((p, i) => { for (let j = -2; j <= 2; j++) { g.strokeStyle = i & 1 ? '#3f6a40' : '#2f5638'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(p[0] * hw + j * 3, p[1]); g.quadraticCurveTo(p[0] * hw + j * 4, p[1] - 9, p[0] * hw + j * 7, p[1] - 15); g.stroke(); } });
    }));
    stars(t, 80, -110, 31);
    // Искры, что стали звёздами: число 100
    const cw = port ? 74 : 46, ch = port ? 104 : 66, cxx = port ? 0 : -hw + 150, cy0 = top + (port ? 136 : 22), P = []; [1, 0, 0].forEach((d, di) => DIG[d].forEach((q2, j) => P.push([cxx + (di - 1) * cw * 1.28 - cw / 2 + q2[0] * cw + (di ? 0 : cw * .12), cy0 + q2[1] * ch, j > 0])));
    P.forEach((q2, i) => { const d = 6.1 + i * .115, p = io(seg(t, d, d + 1.5)); if (p <= 0) return; const x = mix((rnd(i) - .5) * 30, q2[0], p) + sin(p * PI) * (rnd(i * 5) - .5) * 90, y = mix(fxY - 60, q2[1], p); if (p < 1) { for (let j = 1; j < 5; j++) { const pp = max(0, p - j * .02); glow(mix((rnd(i) - .5) * 30, q2[0], pp) + sin(pp * PI) * (rnd(i * 5) - .5) * 90, mix(fxY - 60, q2[1], pp), 8 - j, '#ffb347', .5 - j * .08); } }
      const ln = seg(t, 9 + i * .1, 9.35 + i * .1); if (q2[2] && ln > 0) { const a = P[i - 1]; c.globalAlpha = .75; c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = '#ffe9a8'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mix(a[0], q2[0], ln), mix(a[1], q2[1], ln)); c.stroke(); c.globalAlpha = 1; }
      glow(x, y, 16 + 4 * sin(t * 3 + i), '#ffd98a', .9); star(c, x, y, 7 + 2 * sin(t * 4 + i * 2), '#fffbe6', 1, t * .4 + i); });
    if (t > 11.4) glow(cxx, cy0 + ch / 2, 200, '#ffc46a', .25 * seg(t, 11.4, 12) * (1 + .2 * sin(t * 3)));
    // Питомцы приходят по одному; к третьей секунде, когда подпись о восьми друзьях, все на месте
    const fl = .9 + .07 * sin(t * 13) + .05 * sin(t * 23 + 1), gap = port ? min(62, (hw - 30) / 2.7) : 92, bs = port ? 128 : 128, by = port ? -28 : -14;
    const all = [['toucan', -2.5, 0, 1.2], ['badger', -1.5, .3, .3], ['dragon', -.5, 0, 0], ['penguin', .5, 0, .6], ['cham', 1.5, .25, .9], ['owl', 2.5, 0, 1.6]];
    glow(0, fxY - 30, 230 + 14 * sin(t * 11), '#ff8a2e', .42 * fl);
    const one = (p, x, y, s, d, i) => { const e = seg(t, d * .9, d * .9 + .6), w2 = t > 12.2 ? abs(sin((t - 12.2) * 4.2 + i * .9)) * 13 * cl(17 - t, .5, 1) : 0, far = 1 - out(e); pet('s6' + p, p, null, 'idle', t + i * 1.7, x + (x < 0 ? -1 : 1) * far * 190, y - sin(e * PI * 3) * 9 * (e < 1 ? 1 : 0) - abs(sin(e * PI)) * 10 - w2, s, { ground: y, a: cl(e * 3), light: .8 + .24 * fl, rot: sin(t * 1.35) * .035 * (1 - far) }); };
    all.slice().sort((a, b) => abs(b[1]) - abs(a[1])).forEach((p, i) => one(p[0], p[1] * gap, by + abs(p[1]) * (port ? 7 : 5), bs, p[3], i));
    // Костёр
    c.save(); c.translate(0, fxY); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; ell(c, cos(a) * 46, 10 + sin(a) * 12, 11, 8, lin(c, 0, 0, 0, 20, ['#9a90b0', '#4a4468'])); }
    [[-.5, -30], [.5, 30], [0, 0]].forEach((l, i) => { c.save(); c.translate(l[1] * .5, 4); c.rotate(l[0] * .9 + (i === 2 ? PI / 2 : 0)); rr(c, -7, -34, 14, 62, 7); c.fillStyle = lin(c, -7, 0, 7, 0, ['#8d5a30', '#5a3218', '#3a1d0e']); c.fill(); c.restore(); }); c.restore();
    const tongue = (x, h, ww, col, ph) => { const s = sin(t * 7 + ph) * ww * .28, h2 = h * (.88 + .12 * sin(t * 11 + ph * 2)); c.beginPath(); c.moveTo(x - ww, fxY + 6); c.bezierCurveTo(x - ww * 1.15, fxY - h2 * .4, x - ww * .2 + s * .5, fxY - h2 * .55, x + s, fxY - h2); c.bezierCurveTo(x + ww * .3 + s * .4, fxY - h2 * .6, x + ww * 1.15, fxY - h2 * .38, x + ww, fxY + 6); c.quadraticCurveTo(x, fxY + 16, x - ww, fxY + 6); c.fillStyle = col; c.fill(); };
    glow(0, fxY - 34, 96, '#ff7a1f', .8 * fl); tongue(-15, 62, 17, '#ff4a12', 0); tongue(16, 68, 17, '#ff4a12', 2); tongue(0, 92, 25, '#ff6a1a', 1); tongue(-7, 58, 14, '#ff9a24', 3); tongue(9, 62, 14, '#ff9a24', 4); tongue(0, 54, 15, '#ffc93c', 5); tongue(0, 32, 10, '#fff3b0', 6);
    const fs = port ? 126 : 122; one('crab', port ? -hw + 72 : -190, fxY + (port ? 44 : 34), fs, 2.1, 7); one('shrimp', port ? hw - 68 : 190, fxY + (port ? 40 : 30), fs * .95, 2.6, 8);
    for (let i = 0; i < 34; i++) { const p = (t * (.24 + rnd(i) * .2) + rnd(i * 3)) % 1, x = (rnd(i * 7) - .5) * 40 + sin(t * 1.6 + i * 2) * 26 * p + (rnd(i) - .5) * 130 * p; glow(x, mix(fxY - 40, fxY - (port ? 420 : 250), p), 7 * (1 - p * .5), i & 1 ? '#ffb02e' : '#ff7a2e', (1 - p) * .95); }
  }

  // ---------- кадр ----------
  const scenes = [snow, rise, dive, fly, cham, camp];
  PETS[k].forEach(p => need(p[0], p[1], p[2]));
  size(); addEventListener('resize', size);
  let raf = 0, was = 0; const pace = PL ? PL.governor(2) : () => 0;
  function frame() {
    // Ушла — отдаём память холстов сразу: Safari сам делает это не скоро
    if (!el.isConnected) { removeEventListener('resize', size); Object.keys(cache).forEach(n => { cache[n].width = 0; delete cache[n]; }); cv.width = 0; return; }
    raf = requestAnimationFrame(frame);
    if (cv.width < 2) return;
    const t = (window.__SPLASH.at !== undefined ? window.__SPLASH.at : (performance.now() / ms)) * 15;
    base(c); c.globalAlpha = 1; scenes[k](t);
    // Телефон не успевает — рисуем мельче, а питомцев обновляем через кадр; если от этого
    // не легче (экономия заряда сама держит 30 кадров), возвращаем как было
    const nw = performance.now(), gap = was ? nw - was : 0; was = nw; mean += (Math.min(gap, 60) - mean) * .06;
    if (nw > 1200) { const v = pace(gap, nw); if (v !== lazy) { lazy = v; size(); } }
    // Питомцы — не реже 30 раз в секунду, иначе движение рвётся
    beat = (k === 5 || lazy) && mean < 22 ? 2 : 1;
    if (calm) { cancelAnimationFrame(raf); setTimeout(() => { if (el.isConnected) frame(); }, 400); }
  }
  // Меньше движения — стоп-кадр с развязкой
  if (calm) window.__SPLASH.at = .93;
  frame();
})();
