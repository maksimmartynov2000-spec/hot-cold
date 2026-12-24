// ================= СЦЕНА ПАРТИИ И КНОПКИ С ЦИФРАМИ =================
// Доска — это сцена: фон мира, слева свой питомец, справа соперник, между ними
// ответ. Под сценой — прямая, по которой можно нажимать, и свои кнопки с
// цифрами: системная клавиатура телефона закрывала треть экрана, и подсказка с
// прямой прыгали. Правил здесь нет — только показ и ввод числа.

// ---------- высота экрана ----------
// 100vh на iPhone считает и то, что под адресной строкой, а на iPad вся игра
// увеличена (zoom) — поэтому высоту экрана меряем сами
function cssZoom() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }
function fitApp() {
  const z = cssZoom(), st = document.documentElement.style;
  st.setProperty('--app-h', Math.floor(window.innerHeight / z) + 'px');
  st.setProperty('--app-w', Math.ceil(document.documentElement.clientWidth / z) + 'px');
}
window.addEventListener('resize', () => { fitApp(); if (screen === 'mode' && typeof renderHero === 'function') renderHero(); });
fitApp();

// ---------- фон ----------
// В Приключении — мир соперника. В Испытании фон теплеет с каждым раундом:
// мороз, луг, пустыня, вулкан. С другом — свой пейзаж у каждой партии
const RUN_SCENES = ['cold', 'mild', 'warm', 'hot'];
const ONLINE_SCENES = ['castle', 'garden', 'lemurs', 'bamboo', 'sky', 'peaks', 'autumn', 'rainbow', 'savanna', 'sea'];
function runSceneKey(round) { return RUN_SCENES[Math.min(3, Math.floor((Math.max(1, round) - 1) / 3))]; }
function stageSceneKey() {
  if (mode === 'run') return runSceneKey(typeof RUN !== 'undefined' && RUN ? RUN.round : 1);
  if (vsBot && vsBot.adv) return ADV_WORLDS[vsBot.adv.w].key;
  if (online) return ONLINE_SCENES[Math.abs(parseInt(online.id, 10) || 0) % ONLINE_SCENES.length];
  if (mode === 'duel') return vsBot ? 'forest' : 'lemurs';
  return RANGE_MIN < 0 ? 'cold' : 'mild';
}
let stageScene = '';
function renderScene() {
  const key = stageSceneKey(), bg = document.getElementById('stageBg');
  if (key === stageScene) return;
  stageScene = key;
  bg.style.backgroundImage = sceneUrl(key, 'stage');
  bg.style.backgroundColor = sceneOf(key).sky[1];
  bg.innerHTML = nlCalm() ? '' : sceneAirHtml(sceneOf(key).air, 12);
  const box = document.getElementById('screenGame');
  box.dataset.scene = key;
}

// ---------- соперник ----------
// Портрет напротив питомца: думает на своём ходе, радуется «горячо», мёрзнет
// на «холодно», прыгает от победы. На одном телефоне соперника-портрета нет —
// там двое живых
let foeKey = '', foeMove = null;
function foeFace() {
  if (vsBot) {
    const b = vsBot.bot;
    const W = vsBot.adv ? ADV_WORLDS[vsBot.adv.w] : null;
    return { html: iconArt(b.icon, 0) || escapeHtml(b.icon || '🤖'), bg: b.color || (W && W.color), name: D.names[1], boss: !!(vsBot.adv && vsBot.adv.boss) };
  }
  if (online && online.rawNames) {
    const raw = online.rawNames[1 - online.seat];
    return { avatar: raw, name: D.names[1 - online.seat] };
  }
  return null;
}
// Настроение портрета (его показывает js/petlive.js): ms — ненадолго, потом обратно
let foeBase = 'idle', foeUntil = 0, foeTimer = null;
function foeMood(state, ms) {
  const put = s => { const f = document.querySelector('#foe .foe-face'); if (f && f.dataset.state !== s) f.dataset.state = s; };
  if (ms) { foeUntil = Date.now() + ms; clearTimeout(foeTimer); foeTimer = setTimeout(() => { foeUntil = 0; put(foeBase); }, ms); put(state); return; }
  if (foeBase !== state && (state === 'happy' || state === 'sad')) { foeUntil = 0; if (state === 'happy') foeFx('won'); }
  foeBase = state;
  if (Date.now() >= foeUntil) put(state);
}
// Пар на «горячо», снежинки на «холодно», звёзды от победы — вокруг его кружка
function foeFx(kind) {
  const box = document.getElementById('foe');
  if (nlCalm() || box.classList.contains('hidden')) return;
  const old = box.querySelector('.foe-fx'); if (old) old.remove();
  const el = document.createElement('span');
  el.className = 'foe-fx ' + kind; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = Array.from({ length: 7 }, (_, i) => '<i style="--i:' + i + ';--x:' + (i * 15 - 45 + (i % 2) * 8) + '%;--d:' + (i * .13).toFixed(2) + 's"></i>').join('');
  box.appendChild(el);
  setTimeout(() => el.remove(), 2300);
}
function renderFoe() {
  const box = document.getElementById('foe'), stage = document.getElementById('stage');
  // В уроках напротив — учитель: он и говорит подсказки сверху
  const teacher = typeof lesson !== 'undefined' && lesson && mode !== 'duel';
  const f = teacher ? { html: iconArt('🦉', 0) || '🦉', bg: '#7c5cff', name: '' } : mode === 'duel' ? foeFace() : null;
  box.classList.toggle('hidden', !f);
  stage.classList.toggle('with-foe', !!f);
  stage.classList.toggle('with-pet', !document.getElementById('gamePet').classList.contains('hidden'));
  if (!f) {
    foeKey = '';
    // Ушли от соперника — его реплика не висит на чужом экране
    if (!online) document.getElementById('sayBubble').classList.add('hidden');
    return;
  }
  const seat = online ? 1 - online.seat : 1;
  const key = [f.name, f.html ? 'bot' : avatarOf(f.avatar) + colorOf(f.avatar)].join('|');
  if (key !== foeKey) {
    foeKey = key;
    foeMove = currentMove();
    box.innerHTML = '<span class="foe-face"' + (f.bg ? ' style="background:' + f.bg + '"' : '') + '>' + (f.html || '') + '</span>' +
      (f.boss ? '<span class="foe-crown" aria-hidden="true">👑</span>' : '') + '<span class="foe-name"></span>';
    box.querySelector('.foe-name').textContent = f.name;
    if (f.avatar) paintAvatar(box.querySelector('.foe-face'), f.avatar);
  }
  box.style.setProperty('--pc', P_COLORS[seat]);
  if (teacher) { box.classList.remove('think', 'won', 'lost'); foeMood('idle'); return; }
  box.classList.toggle('think', D.cur === seat && !D.roundOver && !(online && onlineHold()));
  box.classList.toggle('won', D.roundOver && D.roundWinner === seat);
  box.classList.toggle('lost', D.roundOver && D.roundWinner !== seat);
  foeMood(D.roundOver ? (D.roundWinner === seat ? 'happy' : 'sad') : box.classList.contains('think') ? 'think' : 'idle');
  // Ответ на его ход: один раз на ход
  const mv = currentMove();
  if (mv && mv !== foeMove) {
    foeMove = mv;
    if (mv.p === seat && mv.meta && !mv.meta.custom && !isHit(mv)) {
      const k = mv.meta.labelIndex, cls = k >= 5 ? 'r-hot' : k <= 1 ? 'r-cold' : '';
      box.classList.remove('r-hot', 'r-cold');
      if (cls) { void box.offsetWidth; box.classList.add(cls); foeMood(k >= 5 ? 'hot' : 'cold', 1900); foeFx(k >= 5 ? 'hot' : 'cold'); }
    }
  }
}
// Высокая сцена — фигуры крупнее, ответ над ними; низкая — всё в один ряд
if (window.ResizeObserver) {
  new ResizeObserver(es => {
    const h = Math.round(es[0].contentRect.height), stage = document.getElementById('stage');
    if (!h) return;
    stage.style.setProperty('--sh', h + 'px');
    stage.classList.toggle('tall', h >= 196);
    stage.classList.toggle('roomy', h >= 270);
  }).observe(document.getElementById('stage'));
}
function renderStage() {
  renderScene();
  renderFoe();
  renderKeypad();
  renderPick();
}

// ---------- кнопки с цифрами ----------
// Только там, где главный указатель — палец. На компьютере — обычное поле
let keysWanted = false;
try { keysWanted = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
// Куда сейчас набирают: последняя догадка, обычный ход или никуда
function activeInput() {
  const on = id => !document.getElementById(id).classList.contains('hidden');
  return on('finalBox') ? document.getElementById('finalInput') : on('guessSection') ? document.getElementById('guessInput') : null;
}
function putInput(el, v) {
  delete el.dataset.redo;
  el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function numMaxLen() { return Math.max(String(Math.abs(RANGE_MIN)).length, String(Math.abs(RANGE_MAX)).length); }
function typeKey(k) {
  const el = screen === 'game' ? activeInput() : null;
  if (!el) return false;
  // «Нужно число от 1 до 20» — и новая цифра начинает число заново: стирать
  // неверное не надо, а кнопки не молчат
  const v = el.dataset.redo && k !== 'del' ? '' : String(el.value), neg = v.charAt(0) === '-' ? '-' : '', digits = v.replace(/[^0-9]/g, '');
  if (k === 'del') putInput(el, digits ? neg + digits.slice(0, -1) : '');
  else if (/^[0-9]$/.test(k)) {
    if (digits.length >= numMaxLen()) return false;
    putInput(el, neg + (digits === '0' ? '' : digits) + k);
  } else return false;
  return true;
}
function pressKey(k, btn) {
  if (k === 'token') {
    const seat = online ? online.seat : (vsBot ? 0 : D.cur);
    useToken(seat);
  } else if (typeKey(k)) {
    if (typeof sfx === 'function') sfx('key');
  }
  if (btn) { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); }
}
function buildKeypad() {
  const box = document.getElementById('keypad');
  if (box.firstChild) return;
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'token', '0', 'del'].forEach(k => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key key-' + k;
    b.dataset.k = k;
    if (k === 'del') b.innerHTML = '<svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true"><path d="M10 3h17a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H10l-8-9Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="m15 8 8 8m0-8-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
    else if (k !== 'token') b.textContent = k;
    // Палец — по касанию: два быстрых касания разными пальцами click теряет.
    // Диктор (VoiceOver) и мышь присылают только click
    let byTouch = 0;
    b.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || b.disabled) return;
      byTouch = Date.now(); e.preventDefault(); pressKey(k, b);
    });
    b.addEventListener('click', () => { if (Date.now() - byTouch > 700) pressKey(k, b); });
    box.appendChild(b);
  });
}
function renderKeypad() {
  const box = document.getElementById('keypad');
  document.body.classList.toggle('has-keys', keysWanted);
  ['guessInput', 'finalInput'].forEach(id => document.getElementById(id).setAttribute('inputmode', keysWanted ? 'none' : 'numeric'));
  const el = activeInput(), forced = !document.getElementById('forcedTurn').classList.contains('hidden');
  const over = roundOver() || runStaged();
  const wait = document.getElementById('dockWait');
  // Ход друга: поля нет, но низ экрана не прыгает — на его месте «Ходит Аня…»
  const waiting = !over && !el && !forced && mode === 'duel';
  wait.classList.toggle('hidden', !waiting);
  if (waiting) wait.textContent = online && onlineHold() ? '' : t().stage.wait.replace('{name}', D.names[D.cur]);
  document.getElementById('gDock').classList.toggle('hidden', over);
  const show = keysWanted && !over;
  box.classList.toggle('hidden', !show);
  if (!show) return;
  buildKeypad();
  box.classList.toggle('no-token', mode !== 'duel');
  box.querySelectorAll('.key').forEach(b => { if (b.dataset.k !== 'token') b.disabled = !el; });
  if (mode === 'duel') {
    const seat = online ? online.seat : (vsBot ? 0 : D.cur), src = document.getElementById('ptoken' + seat), b = box.querySelector('.key-token');
    // Узкая кнопка (две строки по шесть) — коротко, широкая — полностью
    const full = src.textContent, short = '⚡' + (src.classList.contains('armed') ? '✓' : '+1');
    if (b.dataset.t !== full + short) {
      b.dataset.t = full + short;
      b.innerHTML = '<span class="kt-full">' + escapeHtml(full) + '</span><span class="kt-short" aria-hidden="true">' + short + '</span>';
    }
    b.disabled = src.disabled;
    b.classList.toggle('armed', src.classList.contains('armed'));
  }
}
// Обычная клавиатура (компьютер, iPad с клавиатурой): цифры — сразу в поле, по нему не надо нажимать
document.addEventListener('keydown', e => {
  if (screen !== 'game' || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  if (document.querySelector('.modal-backdrop:not(.hidden)')) return;
  if (/^[0-9]$/.test(e.key)) typeKey(e.key);
  else if (e.key === 'Backspace') { typeKey('del'); e.preventDefault(); }
  else if (e.key === '-' && RANGE_MIN < 0 && activeInput()) {
    const el = activeInput(), v = String(el.value);
    putInput(el, v.charAt(0) === '-' ? v.slice(1) : '-' + v);
  } else if (e.key === 'Enter' && !(a && a.tagName === 'BUTTON')) {
    const el = activeInput();
    if (el && el.value) { if (el.id === 'finalInput') submitFinal(); else handleGuess(); }
  }
});

// ---------- число на прямой ----------
// Набранное число сразу видно на прямой, а нажатие на прямую ставит число в
// поле: так ребёнок видит, где оно, до того как спросит
function pickValue() {
  const el = activeInput();
  if (!el || el.value === '' || el.value === '-') return null;
  const v = parseInt(el.value, 10);
  return Number.isFinite(v) && v >= RANGE_MIN && v <= RANGE_MAX ? v : null;
}
function renderPick() {
  const box = document.getElementById('nlPick');
  const v = showLine && !roundOver() ? pickValue() : null;
  box.classList.toggle('hidden', v === null);
  const line = document.getElementById('numLine');
  line.classList.toggle('picking', v !== null);
  line.classList.toggle('tappable', !!activeInput());
  renderLineTip();
  if (v === null) return;
  const p = nlPos(v);
  box.style.left = p + '%';
  box.classList.toggle('at-left', p < 12);
  box.classList.toggle('at-right', p > 88);
  box.firstElementChild.textContent = formatNum(v);
}
// Строка под прямой: на «Легко» — что значат цветные зоны, иначе, пока ни разу
// не нажимал, — что по прямой можно нажимать
let lineTapped = false;
try { lineTapped = localStorage.getItem('hc_nl_tap') === '1'; } catch (e) {}
function renderLineTip() {
  const el = document.getElementById('nlTip'), z = hintZones();
  const text = !showLine || roundOver() ? '' : z ? t().stage.zone : (!lineTapped && activeInput() ? t().stage.tap : '');
  el.classList.toggle('hidden', !text);
  el.innerHTML = (z && text ? '<i style="background:' + z.color + '"></i>' : '') + escapeHtml(text);
}
// Экран увеличен (iPad): в одних браузерах размеры блоков уже умножены на zoom,
// в других нет. Сравниваем с шириной окна — и приводим к одним единицам
function pointToNumber(clientX) {
  const svg = document.getElementById('numLineSvg'), r = svg.getBoundingClientRect();
  if (!r.width) return null;
  // Полоса прокрутки на компьютере — тоже разница в ширине, но не увеличение
  const z = cssZoom(), seen = window.innerWidth / (document.body.getBoundingClientRect().width || window.innerWidth);
  const k = Math.abs(seen - z) < Math.abs(seen - 1) ? z : 1;
  const pct = (clientX / k - r.left) / r.width * 100;
  const part = Math.min(1, Math.max(0, (pct - NL.left) / (NL.right - NL.left)));
  return Math.round(RANGE_MIN + part * (RANGE_MAX - RANGE_MIN));
}
(function wireLine() {
  const line = document.getElementById('numLine');
  let id = null;
  const put = e => {
    const el = activeInput(), v = el ? pointToNumber(e.clientX) : null;
    if (v === null || String(v) === el.value) return;
    putInput(el, String(v));
    if (!lineTapped) { lineTapped = true; try { localStorage.setItem('hc_nl_tap', '1'); } catch (x) {} renderLineTip(); }
  };
  line.addEventListener('pointerdown', e => {
    if (!activeInput() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    id = e.pointerId;
    try { line.setPointerCapture(id); } catch (x) {}
    put(e);
  });
  line.addEventListener('pointermove', e => { if (e.pointerId === id) put(e); });
  ['pointerup', 'pointercancel'].forEach(n => line.addEventListener(n, () => { id = null; }));
  ['guessInput', 'finalInput'].forEach(x => document.getElementById(x).addEventListener('input', renderPick));
})();

// ---------- зоны последней подсказки ----------
// Только в Приключении на «Легко» и только по последней подсказке: сопоставить
// её с прошлыми ребёнок должен сам — этому игра и учит
function hintZones() {
  if (!(vsBot && vsBot.adv && vsBot.diff === 'easy') || roundOver()) return null;
  const mv = currentMove();
  if (!mv || !mv.meta || mv.meta.custom || isHit(mv)) return null;
  const lo = mv.meta.min, hi = Math.min(mv.meta.max, RANGE_MAX - RANGE_MIN);
  const zones = [[mv.guess - hi, mv.guess - lo], [mv.guess + lo, mv.guess + hi]]
    .map(([a, b]) => [Math.max(a, RANGE_MIN), Math.min(b, RANGE_MAX)]).filter(([a, b]) => a <= b);
  return { zones, color: mv.meta.color };
}

// ---------- проигрыш: что было не так ----------
// Ближайший свой ход: «до числа оставалось 4»
function closestOwn() {
  let best = null;
  const seat = mode !== 'duel' ? null : online ? online.seat : 0;
  history.forEach(h => { if ((h.p === seat || (seat === null && h.p === undefined)) && !h.masked && !h.timeout && (!best || Math.abs(h.guess - secret) < Math.abs(best.guess - secret))) best = h; });
  return best ? { guess: best.guess, d: Math.abs(best.guess - secret) } : null;
}
// Один конкретный совет по ходам этого раунда. Берём самый дорогой промах:
// назвал число, которого по подсказкам уже быть не могло, или ход, который
// почти ничего не сузил. Ошибок нет — напомнить про неиспользованный «+1 ход»
function lossTip() {
  const L = t().stage.tip, min = RANGE_MIN, max = RANGE_MAX, bands = reviewBands(FEEDBACK_META);
  const cand = new Uint8Array(max - min + 1).fill(1);
  const left = () => cand.reduce((a, c) => a + c, 0);
  // «41, 47–49»: где ещё могло быть число перед ходом
  const runs = () => { const a = knownRuns(cand); return a.slice(0, 3).map(([x, y]) => x === y ? formatNum(x) : formatNum(x) + '…' + formatNum(y)).join(', ') + (a.length > 3 ? '…' : ''); };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  let worst = null;
  history.forEach((h, i) => {
    // Подсказку, которую соперник спрятал (плащ, чернила…), игрок не видел —
    // и совет на неё не опирается; сам ход разобрать можно
    if (h.timeout || !h.meta || h.meta.custom) return;
    const n = left(), i0 = h.guess - min;
    if (h.p === 0 && i > 0 && !h.forced && !h.limited && !blindSeat() && n && n < cand.length * 0.6) {
      const scan = infoScan(cand, min, max, bands), r = scan.hBest > 0 ? scan.H(h.guess) / scan.hBest : 0;
      const out = !cand[i0];
      if ((out && n <= 3) || r < 0.62) {
        const cost = (out ? 1 : 0.5) + (1 - r);
        if (!worst || cost > worst.cost) worst = { cost, out, g: h.guess, runs: runs(), one: n === 1, better: scan.pickBest(h.guess) };
      }
    }
    if (!h.ruleHidden && !h.masked) narrow(cand, min, bands, h.guess, h.meta.labelIndex);
  });
  if (worst) {
    const o = { g: formatNum(worst.g), runs: worst.runs, better: formatNum(worst.better) };
    return fill(worst.one ? L.one : worst.out ? L.out : L.weak, o);
  }
  if (D.tokens[0] > 0) return L.token;
  return L.fine;
}
// Раунд, сыгранный вслепую (туман, слепота), совету не подлежит: подсказок игрок не видел
function blindSeat() { return D.fog[0] || D.blind[0]; }

// Сколько раз подряд проиграно одному сопернику. Победа или другой соперник — с нуля
function lossStreak(n, result) {
  let s = { n: -1, k: 0 };
  try { s = JSON.parse(localStorage.getItem('hc_adv_lost')) || s; } catch (e) {}
  if (result === undefined) return s.n === n ? s.k : 0;
  s = { n: n, k: result ? 0 : (s.n === n ? s.k : 0) + 1 };
  try { localStorage.setItem('hc_adv_lost', JSON.stringify(s)); } catch (e) {}
  return s.k;
}

// ---------- монеты летят к кошельку ----------
// Из итога боя — к всплывашке «+30 🪙» сверху
function flyCoins(gems) {
  const from = document.querySelector('#resultBox .r-stars') || document.querySelector('#resultBox .r-title');
  if (screen !== 'game' || !from || nlCalm()) return;
  const k = window.innerWidth / (document.body.getBoundingClientRect().width || window.innerWidth);
  const a = from.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
  const x1 = window.innerWidth / k / 2, y1 = 34;
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('span');
    c.className = 'coin-fly';
    c.innerHTML = gems && i % 3 === 0 ? gemSvg(26) : coinSvg(26);
    c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
    document.body.appendChild(c);
    const mx = (Math.random() - 0.5) * 190, my = 20 + Math.random() * 60;
    const an = c.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 0 },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.15)', opacity: 1, offset: 0.35 },
      { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) scale(.6)', opacity: 0.9 }
    ], { duration: 900 + i * 55, delay: 500 + i * 45, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' });
    an.onfinish = () => c.remove();
    setTimeout(() => c.remove(), 2600);
  }
}
