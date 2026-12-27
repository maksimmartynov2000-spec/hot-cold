// Сама игра без сети: пояса «горячо/холодно», настройка, одиночная игра, дуэль,
// бонусы, прямая, разбор партии, бот, лиги (что показывать), звук.
// Все файлы — обычные скрипты с общими именами: функция из одного видна в другом.
// Порядок подключения важен только для кода, который выполняется при загрузке.

// Восемь цветов шкалы — фиксированы, не зависят от диапазона (это исходная,
// одобренная палитра). Меняются только числовые границы каждого пояса.
const TIER_COLORS = [
  { color: "#93C5FD", bg: "rgba(147, 197, 253, 0.15)" }, // очень холодно
  { color: "#38BDF8", bg: "rgba(56, 189, 248, 0.15)" },  // холодно
  { color: "#2DD4BF", bg: "rgba(45, 212, 191, 0.15)" },  // прохладно
  { color: "#FBBF24", bg: "rgba(251, 191, 36, 0.15)" },  // тепло
  { color: "#FB923C", bg: "rgba(251, 146, 60, 0.15)" },  // жарко
  { color: "#F87171", bg: "rgba(248, 113, 113, 0.15)" }, // очень горячо
  { color: "#FF5733", bg: "rgba(255, 87, 51, 0.18)" },   // очень-очень горячо
  { color: "#FF4500", bg: "rgba(255, 69, 0, 0.2)" },     // лава
];
const BULLSEYE_TIER = { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.15)" };

// Верхние границы 8 поясов (от самого холодного к самому горячему) для
// каждого диапазона. 1000 — эталон, остальные — та же логарифмическая форма,
// пересчитанная под свой диапазон (см. ответ в чате).
const RANGE_TIER_UPPER = {
  10:      [9, 7, 6, 5, 4, 3, 2, 1],
  100:     [100, 60, 30, 15, 8, 4, 2, 1],
  1000:    [1000, 500, 200, 100, 50, 20, 10, 3],
};
// Между десяткой и сотней (и дальше) шаг был слишком большим: двадцать и
// двести дают промежуточную ступень, которой не хватало младшим
const RANGE_PRESETS = [10, 20, 100, 200, 1000, 2000];

// Горячий конец шкалы не растёт вместе с диапазоном: жарко/горячо/очень горячо/лава
// всегда означают одни и те же расстояния. Именно по горячим поясам игрок и вычисляет
// число в конце — если бы они росли пропорционально, «лава» на диапазоне в 10 000
// значила бы «где-то в пределах 40», и добить раунд стало бы невозможно.
// Значения взяты из ручной таблицы для 1000 — то есть шкала ведёт себя так же, как там.
const HOT_TIER_UPPER = [50, 20, 10, 3];

// Границы поясов округляем: «51–100» читается и запоминается легче, чем «51–106»,
// а ученику ещё и считать по ним. Шаг растёт вместе с величиной, чтобы округление
// не перекосило сам пояс: у сотни это десятки, у тысячи — полсотни
function tierStep(v) {
  return v < 12 ? 1 : v < 30 ? 5 : v < 100 ? 10 : v < 300 ? 25 : v < 1000 ? 50 : v < 3000 ? 100 : 500;
}

// Верхнюю границу самого холодного пояса округляем вверх: она должна накрывать
// и наибольшее возможное расстояние, иначе подпись начнёт врать
function roundTier(v, up) {
  const step = tierStep(v);
  return Math.max(1, (up ? Math.ceil(v / step) : Math.round(v / step)) * step);
}

// Для произвольного диапазона (Испытание) готовой таблицы поясов нет — считаем её.
function generateTierUpper(rangeMax) {
  const maxDistance = Math.max(1, rangeMax - 1);

  // Тесный диапазон: горячие пояса в него просто не помещаются, раскладываем
  // логарифмически по всей ширине. Для 10 это даёт ровно ручную таблицу.
  if (maxDistance <= HOT_TIER_UPPER[0]) {
    const U = [];
    for (let i = 0; i < 8; i++) {
      U.push(Math.max(roundTier(maxDistance * Math.pow(0.45, i), i === 0), 8 - i));
    }
    for (let i = 1; i < 8; i++) {
      if (U[i] >= U[i - 1]) U[i] = Math.max(1, U[i - 1] - 1);
    }
    return U;
  }

  // Широкий диапазон: холодные четыре пояса растягиваются от края диапазона
  // до начала горячей зоны, горячие четыре — фиксированы.
  const ratio = Math.pow(HOT_TIER_UPPER[0] / maxDistance, 1 / 4);
  const U = [];
  for (let i = 0; i < 4; i++) U.push(roundTier(maxDistance * Math.pow(ratio, i), i === 0));
  HOT_TIER_UPPER.forEach(v => U.push(v));
  for (let i = 1; i < 8; i++) {
    if (U[i] >= U[i - 1]) U[i] = Math.max(1, U[i - 1] - 1);
  }
  return U;
}

function buildFeedbackMeta(rangeMax) {
  const U = RANGE_TIER_UPPER[rangeMax] || generateTierUpper(rangeMax);
  const meta = [];
  for (let i = 0; i < 8; i++) {
    const max = U[i];
    const min = (i === 7) ? 1 : U[i + 1] + 1;
    meta.push({
      min, max, labelIndex: i,
      color: TIER_COLORS[i].color, bg: TIER_COLORS[i].bg,
      rangeSign: (min === max) ? String(min) : (min + '–' + max)
    });
  }
  meta.push({ min: 0, max: 0, labelIndex: 8, rangeSign: "0",
              color: BULLSEYE_TIER.color, bg: BULLSEYE_TIER.bg });
  return meta;
}

function minAttempts(rangeMax) {
  return Math.max(1, Math.ceil(Math.log2(rangeMax)));
}

// Русский требует трёх форм («1 очко», «2 очка», «5 очков»), остальным хватает двух,
// китайскому — одной. Форму выбираем по числу, иначе на экране появляется «133 очков»
function plural(n, forms) {
  // Во французском единственное число берут и ноль, и единица, в остальных — только единица
  const one = (currentLang === 'fr') ? Math.abs(n) < 2 : Math.abs(n) === 1;
  if (currentLang === 'zh') return forms[0];
  if (currentLang !== 'ru') return forms[one ? 0 : 1];
  const rest100 = Math.abs(n) % 100, rest10 = rest100 % 10;
  if (rest100 > 10 && rest100 < 20) return forms[2];
  if (rest10 === 1) return forms[0];
  if (rest10 > 1 && rest10 < 5) return forms[1];
  return forms[2];
}

function withPlural(n, forms) { return formatNum(n) + ' ' + plural(n, forms); }

// Число по-местному. Испанцы: 3600, но 36 000 — пробел, а не точка: у школьника
// 36.000 спорит с десятичной дробью. По-китайски разрядов тройками нет
function formatNum(n) {
  try {
    if (currentLang === 'zh') return n.toLocaleString('zh', { useGrouping: false });
    const s = n.toLocaleString(langInfo(currentLang).html);
    return currentLang === 'es' ? s.replace(/\./g, '\u00a0') : s;
  } catch (e) { return String(n); }
}

let RANGE_MAX = 1000;
// Нижняя граница. В обычной игре это 1, в «морозе и жаре» — зеркало верхней.
// Дальше всё считается от пары границ, поэтому минус не плодит отдельных веток
let RANGE_MIN = 1;
let MAX_GUESSES = 10;
let FEEDBACK_META = buildFeedbackMeta(RANGE_MAX);

// «Мороз и жара»: число берётся из −N…+N. Половину берём от выбранного
// диапазона, чтобы чисел осталось столько же и игра не стала длиннее
let frostMode = localStorage.getItem('hc_frost') === '1';

// Градусник и числовая прямая показываются по умолчанию; кому тесно на экране —
// может убрать любую из них, и выбор запомнится
// Пояс расстояний рядом с подсказкой. Включён по умолчанию и снимается кнопкой
// прямо во время игры — как градусник и прямая. Тайны в нём нет: те же числа
// написаны в шкале расстояний внизу экрана, она открыта во всех режимах
let distanceHint = localStorage.getItem('hc_hint') !== '0';

let showThermo = localStorage.getItem('hc_show_thermo') !== '0';
let showLine = localStorage.getItem('hc_show_line') !== '0';

function toggleVizPanel(e) {
  if (e) e.stopPropagation();
  const p = document.getElementById('vizPanel');
  if (p.classList.contains('hidden')) openVizPanel(); else closeVizPanel();
}
function openVizPanel() {
  renderVizToggles();
  document.getElementById('vizPanel').classList.remove('hidden');
  document.getElementById('vizBtn').classList.add('on');
}
function closeVizPanel() {
  const p = document.getElementById('vizPanel');
  if (!p) return;
  p.classList.add('hidden');
  document.getElementById('vizBtn').classList.remove('on');
}
// Нажатие мимо меню закрывает его
document.addEventListener('click', () => closeVizPanel());

function renderVizToggles() {
  const L = t();
  document.getElementById('tVizThermo').textContent = L.vizThermo;
  document.getElementById('tVizLine').textContent = L.vizLine;
  document.getElementById('tVizHint').textContent = L.hintLabel;
  document.getElementById('tVizSound').textContent = L.run.sound;
  document.getElementById('tVizKnown').textContent = L.train.knownToggle;
  // «Где может быть число» — только в тренировке
  document.getElementById('toggleKnownBtn').classList.toggle('hidden', mode !== 'solo');
  // Питомец в партии — у кого он есть
  const petBtn = document.getElementById('togglePetBtn');
  const hasPet = typeof myPet === 'function' && !!myPet();
  petBtn.classList.toggle('hidden', !hasPet);
  if (hasPet) {
    document.getElementById('tVizPet').textContent = L.pets.vizPet;
    petBtn.classList.toggle('on', petInGame());
    petBtn.setAttribute('aria-pressed', petInGame() ? 'true' : 'false');
  }
  if (typeof renderMusicToggles === 'function') renderMusicToggles();
  const snd = document.getElementById('vizSound');
  snd.classList.toggle('on', soundOn);
  snd.querySelector('.vr-ic').textContent = soundOn ? '🔊' : '🔇';
  [['toggleThermoBtn', showThermo, L.vizThermo], ['toggleLineBtn', showLine, L.vizLine],
   ['toggleHintBtn', distanceHint, L.hintLabel], ['toggleKnownBtn', knownOn, L.train.knownToggle]]
    .forEach(([id, on, title]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('on', on);
      el.title = title;
      el.setAttribute('aria-label', title);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
}

function toggleThermo() {
  showThermo = !showThermo;
  try { localStorage.setItem('hc_show_thermo', showThermo ? '1' : '0'); } catch (e) {}
  renderAll();
}

function toggleLine() {
  showLine = !showLine;
  try { localStorage.setItem('hc_show_line', showLine ? '1' : '0'); } catch (e) {}
  renderAll();
}

function toggleHint() {
  distanceHint = !distanceHint;
  try { localStorage.setItem('hc_hint', distanceHint ? '1' : '0'); } catch (e) {}
  renderAll();
}

// Значок без подписи понятен, только когда уже знаешь, что он делает. Поэтому
// первое нажатие на каждый объясняет себя парой слов: что скрылось или
// появилось. Дальше не мешаем — запомнено, что человек уже видел
const TIP_MS = 3500;
let tipTimer = null;
function firstTimeTip(key, btnId, icon, on) {
  try {
    if (localStorage.getItem('hc_tip_' + key) === '1') return;
    localStorage.setItem('hc_tip_' + key, '1');
  } catch (e) {}
  const tip = document.getElementById('barTip');
  tip.textContent = icon + ' ' + t().tips[key][on ? 1 : 0];
  tip.classList.remove('hidden');
  // Стрелка — под той кнопкой, что нажали
  const b = document.getElementById(btnId).getBoundingClientRect();
  const t0 = tip.getBoundingClientRect();
  tip.style.setProperty('--arrow-right', Math.max(8, Math.round(t0.right - (b.left + b.width / 2) - 6)) + 'px');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(hideBarTip, TIP_MS);
}
function hideBarTip() {
  clearTimeout(tipTimer);
  tipTimer = null;
  document.getElementById('barTip').classList.add('hidden');
}

function rangeCount() { return RANGE_MAX - RANGE_MIN + 1; }

// Сколько последних ходов видно тому, кто сейчас смотрит на экран. Ловушка
// «короткая память» режет это вдвое — и в списке, и на прямой, иначе прямая
// показывала бы то, что из истории убрали
function historyVisible() {
  // Туман в Испытании — видно только два последних хода
  if (mode === 'run' && RUN && RUN.mod === 'fog' && !gameOver) return 2;
  return (mode === 'duel' && !D.roundOver && D.shortMemory[viewerSeat()])
    ? HISTORY_SHORT : HISTORY_VISIBLE;
}
function maxDistance() { return RANGE_MAX - RANGE_MIN; }

// Сколько чисел получится из выбранного размера диапазона
function countFor(size) { return frostMode ? Math.floor(size / 2) * 2 + 1 : size; }

function applyBounds(size) {
  if (frostMode) {
    const half = Math.floor(size / 2);
    RANGE_MIN = -half; RANGE_MAX = half;
  } else {
    RANGE_MIN = 1; RANGE_MAX = size;
  }
  // Пояса зависят от расстояния между догадкой и ответом, а не от границ:
  // равносильный обычный диапазон — это «максимальное расстояние плюс один»
  FEEDBACK_META = buildFeedbackMeta(maxDistance() + 1);
}

// Вызов онлайн выбирает мороз своей галочкой, а не общей настройкой, поэтому
// подпись умеет принимать его отдельно
function boundsLabel(size, frost) {
  const half = Math.floor(size / 2);
  const cold = (frost === undefined) ? frostMode : frost;
  // Минус берём обычный, с клавиатуры: ребёнок увидит ровно то, что ему набирать
  return cold ? (formatNum(-half) + '…+' + formatNum(half))
              : ('1–' + formatNum(size));
}

function renderFrostToggles() {
  ['frostSetup', 'frostRun'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.checked = frostMode;
  });
}

function setFrostMode(on) {
  frostMode = !!on;
  try { localStorage.setItem('hc_frost', frostMode ? '1' : '0'); } catch (e) {}
  buildRangeOptions();
  renderFrostToggles();
  renderTrainPanel();
}
const P_COLORS = ["#6366f1", "#fbbf24"];

// Сколько последних ходов остаётся на виду — и в истории, и на прямой.
// Остальное игрок помнит сам: в этом и смысл
const HISTORY_VISIBLE = 4;
const HISTORY_SHORT = 2;

let currentLang = LANG_START;   // js/lang.js

// ---------- общее состояние ----------
let mode = null;          // 'solo' | 'duel'
let screen = 'mode';      // 'mode' | 'setup' | 'game'
let secret = 0;
let history = [];
let gameOver = false;
let gameOverType = null;
let movesUsed = 0;
let lastWinIsRecord = false;
// Последняя догадка после исчерпанных попыток в историю не идёт, но в
// разборе партии она — такой же ход
let finalGuessValue = null;

// Игра с ботом без интернета: та же дуэль, второй игрок — бот
let vsBot = null;        // { bot } — с кем играем, или null
let botTimer = null;
let BOT_SPEED = 1;       // множитель «раздумий»; тесты ставят 0

// ---------- состояние дуэли ----------
const D = {
  names: ["", ""],
  winsNeeded: 3,
  handicap: 0,      // 0 нет, 1/2 — 2 жетона игроку 1/2
  wins: [0, 0],
  tokens: [0, 0],
  cur: 0,
  starter: 0,
  round: 1,
  armed: false,
  roundOver: false,
  matchOver: false,
  roundWinner: null,

  // Бонусы раунда и наложенные ими помехи. Всё живёт только внутри раунда
  bonuses: [],              // { value, type, taken }
  fog: [false, false],        // не видит ЧУЖИЕ ходы до конца раунда
  blind: [false, false],      // не видит СВОИ ходы до конца раунда
  fogFrom: [0, 0],            // с какого хода (номер в истории) они закрыты:
  blindFrom: [0, 0],          // всегда 0 — закрыто всё в раунде
  autoLava: [false, false],   // следующий ход за него сделает случай
  skip: [false, false],       // пропускает свой следующий ход
  shortMemory: [false, false],// видит вдвое меньше ходов до конца раунда
  nearBonus: false,         // последний ход прошёл рядом с бонусом
  lastBonus: null,          // что сработало, для строки под подсказкой
  lastBonusBy: 0            // кто его взял — чтобы назвать игроков поимённо
};

// Бонус срабатывает только при точном попадании, а за несколько клеток до него
// загорается сигнал. Радиус считается от длины прямой и числа бонусов так,
// чтобы все зоны «рядом» вместе накрывали не больше трети прямой: k бонусов
// по 2r клеток — это 2rk, и r = 3n / 20k даёт ровно 30 %. Прежняя ступенька
// (1, 3, 5) числа бонусов не знала и на −10…10 зажигала сигнал на 57 %
// прямой — писк металлоискателя на половине пляжа ничего не говорит.
// На больших полях бонусов 3 % клеток, и формула сама сходится к пяти
function bonusNearRadius() {
  const n = rangeCount();
  return Math.max(1, Math.floor(3 * n / (20 * autoBonusCountFor(n))));
}

// Полезные бонусы и ловушки. Ловушка бьёт по тому, кто на неё наступил, —
// из-за этого сигнал «рядом» перестаёт быть приманкой и становится выбором
// «Бросок в лаву» убран: ход случайным числом злил больше, чем радовал.
// Игра по-прежнему умеет его показать — на случай партии, где его взяли раньше
// «С другом» на одном телефоне: к прежним трём — четыре из Приключения
// (рентген, половина, щит, заморозка), как и в онлайне. «Спешки» здесь нет:
// у хода нет часов
// Новые полезные: делится ли на 3 и на 5, компас («больше или меньше этого
// числа»), воришка (чужой «⚡ +1 ход» — себе) и зеркало (следующая помеха
// уходит сопернику)
const BONUS_GOOD = ['extra', 'fog', 'blind', 'xray', 'half', 'shield', 'freeze',
                    'div3', 'div5', 'compass', 'thief', 'mirror'];
const BONUS_TRAP = ['skip', 'gift', 'memory'];
const BONUS_TYPES = BONUS_GOOD.concat(BONUS_TRAP);
const BONUS_TRAP_SHARE = 1 / 3;
// Бонусы мира в Приключении. Рентген — чётное ли загаданное, половина — в
// какой половине прямой, щит — отбивает следующую ловушку или помеху,
// заморозка — соперник пропускает ход. Лава вернулась в Огненные горы
const BONUS_ADV = ['xray', 'half', 'shield', 'freeze', 'lava', 'div3', 'div5', 'compass', 'thief', 'mirror'];
// Цифры загаданного — только в бою с боссом: каждая сужает выбор в 10 раз,
// в обычном бою победу решал бы тот, кто первым на неё наступил
const BONUS_BOSS = ['tens', 'units'];
// Полезные бонусы онлайн-партии: к прежним — четыре из Приключения (миграция
// 057) и пять новых (060). Копия online_bonus_good() из базы, сверяется тестом
const BONUS_ONLINE = ['extra', 'fog', 'blind', 'rush', 'xray', 'half', 'shield', 'freeze',
                      'div3', 'div5', 'compass', 'thief', 'mirror'];
// Набор бонусов на партию: null — обычный. Приключение подставляет свой:
// { good: [...], trap: [...], count }
let bonusSet = null;

let bonusMode = localStorage.getItem('hc_bonus') === '1';
let bonusCountChoice = parseInt(localStorage.getItem('hc_bonus_n')) || 0;  // 0 — «как обычно»

function setBonusMode(on) {
  bonusMode = !!on;
  try { localStorage.setItem('hc_bonus', bonusMode ? '1' : '0'); } catch (e) {}
  renderBonusSetup();
}

function setBonusCount(v) {
  bonusCountChoice = parseInt(v) || 0;
  try { localStorage.setItem('hc_bonus_n', String(bonusCountChoice)); } catch (e) {}
}

// Сколько бонусов ставить, если игрок не выбирал сам. Растёт медленнее
// диапазона: на тысяче их должно быть заметно больше, чем на сотне, но не в
// сто раз. На тесных диапазонах удваивать нельзя — зона «рядом» накроет
// половину прямой, и сигнал перестанет что-либо значить
// Третье слагаемое — три процента клеток: на маленьких диапазонах оно меньше
// остальных и ничего не меняет, на больших снимает прежний потолок в двенадцать
function autoBonusCountFor(n) {
  const base = Math.max(1, Math.ceil(Math.sqrt(n) / 4));
  const roomy = Math.max(1, Math.floor(n * 0.086));
  return Math.max(base, Math.min(base * 2, roomy), Math.floor(n * 0.03));
}

// Больше, чем чисел без загаданного, на доску не поместится при всём желании
function bonusCount() {
  const n = rangeCount();
  return Math.max(1, Math.min(bonusCountChoice || autoBonusCountFor(n), n - 1));
}

// Бонусы ложатся куда угодно — на любое число, кроме загаданного и кроме
// уже занятого другим бонусом. Ловушек примерно треть: они должны попадаться,
// но не решать, кто выиграл раунд
function placeBonuses() {
  D.bonuses = [];
  if (!bonusMode) return;
  const set = bonusSet || { good: BONUS_GOOD, trap: BONUS_TRAP };
  const count = Math.max(1, Math.min(set.count || bonusCount(), rangeCount() - 1));
  const traps = set.trap.length ? Math.round(count * BONUS_TRAP_SHARE) : 0;
  // Первые в наборе (бонус мира в Приключении, у босса — ещё цифра) ложатся
  // всегда, остальные — вперемешку. first: true — один, число — сколько
  const lead = set.first === true ? 1 : (set.first || 0);
  const good = set.good.slice(0, lead).concat(set.good.slice(lead).sort(() => Math.random() - 0.5));
  const trap = set.trap.slice().sort(() => Math.random() - 0.5);
  const pool = [];
  for (let i = 0; i < count - traps; i++) pool.push(good[i % good.length]);
  for (let i = 0; i < traps; i++) pool.push(trap[i % trap.length]);
  pool.sort(() => Math.random() - 0.5);
  // Места — из перемешанного списка свободных чисел, а не случайными попытками:
  // попытки кончались раньше, и на «−1000…1000» из 2000 бонусов вставало
  // меньше половины. Перемешиваем только нужное начало списка
  const free = [];
  for (let v = RANGE_MIN; v < RANGE_MIN + rangeCount(); v++) if (v !== secret) free.push(v);
  for (let i = 0; i < count && i < free.length; i++) {
    const j = i + Math.floor(Math.random() * (free.length - i));
    [free[i], free[j]] = [free[j], free[i]];
    D.bonuses.push({ value: free[i], type: pool[i], taken: false });
  }
}

function t() { return i18n[currentLang]; }

// ================= ЯЗЫК =================
// Тексты языка могут ещё не приехать: ждём их, прежний язык на экране. Нет ни
// сети, ни копии — остаёмся на нём и говорим об этом
function changeLanguage() {
  const sel = document.getElementById('langSwitcher'), want = sel.value;
  const ready = () => i18n[want] && (ADV_PACKS[want] || ADV_TOTAL <= 50);
  setNote('langNote', ready() || want === currentLang ? '' : '⏳');
  if (ready()) return useLanguage(want);
  return Promise.all([langLoad(want), advLoadPack(want)]).then(() => {
    if (sel.value !== want) return;           // пока ждали, выбрали другой
    setNote('langNote', '');
    if (ready()) return useLanguage(want);
    sel.value = currentLang;
    setNote('langNote', t().run.langFail, true);
  });
}
function useLanguage(id) {
  const was = t();
  currentLang = id;
  // Партия уже идёт — соперник и «Игрок 1» тоже зовутся по-новому, имена людей не трогаем
  D.names = D.names.map(n => { const k = ['you', 'defP1', 'defP2'].find(k => was[k] === n); return k ? t()[k] : n; });
  if (vsBot) D.names[1] = vsBot.adv ? advName(vsBot.adv.n) : botName(vsBot.bot);
  localStorage.setItem('hc_lang', currentLang);
  langMark(currentLang);
  applyTranslations();
  // Тексты миров 6+ — своим файлом на язык: на карте — дождаться и перерисовать
  if (typeof advLoadPack === 'function') advLoadPack().then(() => { if (screen === 'adventure') renderAdventure(); });
  // Язык меняют в окне профиля — оно должно сразу заговорить по-новому
  if (!document.getElementById('logoutModal').classList.contains('hidden')) fillProfile();
  updateAccountChip();
  // Карточка питомца в меню: свой заголовок у неё только при рисовании
  if (typeof renderPetCard === 'function') renderPetCard();
}

// Фора — только лишний жетон. «Всегда ходит первым» убрано: первый ход
// и так переходит от раунда к раунду. В подписи — имена, если их ввели
function buildHandicapOptions() {
  const sel = document.getElementById('handicap');
  const prev = sel.value || "0";
  const L = t();
  const who = i => (document.getElementById(i ? 'nameP2' : 'nameP1').value || '').trim() ||
                   (i ? L.defP2 : L.defP1);
  const opts = [
    L.hcNone,
    who(0) + " — " + L.hcTokens,
    who(1) + " — " + L.hcTokens
  ];
  sel.innerHTML = '';
  opts.forEach((txt, i) => {
    const o = document.createElement('option');
    o.value = i; o.textContent = txt;
    sel.appendChild(o);
  });
  sel.value = prev;
}

function applyTranslations() {
  const L = t();

  document.getElementById('docTitle').textContent = L.docTitle;
  document.title = L.docTitle;
  document.getElementById('tTitle').textContent = L.title;
  // В строке статуса «Меню» — значком: словом оно не помещалось в одну
  // строку с попытками и тремя переключателями, и строка ломалась надвое
  const menuBtn = document.getElementById('tMenu');
  menuBtn.textContent = '☰';
  menuBtn.title = L.menu;
  menuBtn.setAttribute('aria-label', L.menu);
  // Итог Испытания на доске: ставить на паузу нечего — обычное «Меню»
  const runPause = mode === 'run' && !(RUN && RUN.over);
  menuBtn.classList.toggle('icon', !runPause);
  document.getElementById('tFinalWarning').textContent = L.finalWarning;
  document.getElementById('tFinalSubmit').textContent = L.finalSubmit;
  document.getElementById('tSubmitGuess').textContent = L.submitGuess;
  document.getElementById('tHistoryTitle').textContent = L.historyTitle;

  document.getElementById('tModeSolo').textContent = L.modeSolo;
  // На плитке меню — коротко: «Игра с другом» в три слова не влезало в треть ширины
  document.getElementById('tModeDuel').textContent = L.tileDuel;
  document.getElementById('tModeBot').textContent = L.tileBot;
  document.getElementById('tNavPlay').textContent = L.navPlay;
  document.getElementById('tNavFriends').textContent = L.navFriends;
  document.getElementById('tNavShop').textContent = L.navShop;
  document.getElementById('tSoundLabel').textContent = L.run.sound;
  if (typeof renderMusicToggles === 'function') renderMusicToggles();
  document.getElementById('tLblBot').textContent = L.lblBot;
  // У каждого экрана своё название — с тем же значком, что в меню
  setTitle('tSetupScreen',
    mode === 'duel' ? '🤝 ' + L.modeDuel : '🎯 ' + L.modeSolo);

  document.getElementById('tLblP1').textContent = L.lblP1;
  document.getElementById('tLblP2').textContent = L.lblP2;
  document.getElementById('tLblWins').textContent = L.lblWins;
  document.getElementById('tLblHandicap').textContent = L.lblHandicap;
  document.getElementById('tBack').textContent = L.back;
  document.getElementById('tStartMatch').textContent = L.startMatch;

  // Подпись над полем уже «Игрок 1» — в самом поле подсказка, что туда писать
  document.getElementById('nameP1').placeholder = L.run.name;
  document.getElementById('nameP2').placeholder = L.run.name;
  document.getElementById('guessInput').placeholder =
    L.placeholderTpl.replace('{a}', formatNum(RANGE_MIN)).replace('{b}', formatNum(RANGE_MAX));
  document.getElementById('finalInput').placeholder = L.finalInput;
  renderVizToggles();
  document.getElementById('tFrostSetup').textContent = L.frostLabel;
  document.getElementById('tBonusSetup').textContent = L.bonusLabel;
  document.getElementById('tFrostHint').textContent = L.frostHint;
  document.getElementById('tFrostRunHint').textContent = L.frostHint;
  document.getElementById('tBonusHint').textContent = L.bonusHint;
  document.getElementById('bonusSetup').checked = bonusMode;
  document.getElementById('tLblBonusCount').textContent = L.lblBonusCount;
  document.getElementById('tBonusGuide').title = L.bgLink;
  buildBonusCountOptions();
  renderBonusSetup();
  document.getElementById('tFrostRun').textContent = L.frostLabel;
  renderFrostToggles();

  document.getElementById('tModeRun').textContent = L.run.mode;
  setTitle('tRunScreen', '🏆 ' + L.run.mode);
  renderTutorialMenu();
  renderQuestCard();
  // Значок — как у «🎮 Игры»: разделы экрана подписаны одинаково
  document.getElementById('tLblFindFriend').textContent = '🔍 ' + L.online.find;
  document.getElementById('tFindBtn').textContent = L.online.findBtn;
  document.getElementById('tFriendsTitle').textContent = L.online.friends;
  document.getElementById('tGamesTitle').textContent = L.online.games;
  document.getElementById('tFriendsBack').textContent = L.online.back;
  setTitle('tFriendsScreen', L.online.menuFriends);
  document.getElementById('tInviteBtn').textContent = L.inv.invBtn;
  document.getElementById('tDeleteAccount').textContent = L.online.deleteAccount;
  document.getElementById('tChatInvite').textContent = L.online.chatInvite;
  document.getElementById('chatText').placeholder = L.online.chatPh;
  document.getElementById('tChatSend').title = L.online.chatSendLabel;
  document.getElementById('tChatSend').setAttribute('aria-label', L.online.chatSendLabel);
  document.getElementById('tChatFriendly').textContent = L.online.chatFriendly;
  document.getElementById('tChatBack').textContent = L.online.chatBack;
  document.getElementById('tChRange').textContent = L.online.chRange;
  document.getElementById('tChFrost').textContent = L.frostLabel;
  document.getElementById('tChWins').textContent = L.online.chWins;
  document.getElementById('tChSend').textContent = L.online.chSend;
  document.getElementById('tChBonuses').textContent = L.online.chBonuses;
  document.getElementById('tChBonusCount').textContent = L.online.chBonusCount;
  document.getElementById('tChCancel').textContent = L.online.chCancel;
  document.getElementById('friendSearch').placeholder = L.online.searchPh;
  document.getElementById('tRunChoiceLogin').textContent = L.run.choiceLogin;
  document.getElementById('tAuthChoiceWhy').textContent = L.run.choiceWhy;
  renderAuthChoiceTitle();
  document.getElementById('tRunChoiceLoginSub').textContent = L.run.choiceLoginSub;
  document.getElementById('tRunChoiceRegister').textContent = L.run.choiceRegister;
  document.getElementById('tRunChoiceRegisterSub').textContent = L.run.choiceRegisterSub;
  document.getElementById('tRunChoiceBack').textContent = L.run.back;
  document.getElementById('tRunAuthBack').textContent = L.run.back;
  document.getElementById('tRunName').textContent = L.run.name;
  document.getElementById('tRunHint').textContent = L.run.hint;
  document.getElementById('runHint').placeholder = L.run.hintPh;
  document.getElementById('tRunForgot').textContent = L.run.forgot;
  document.getElementById('tRunPin').textContent = runAuthMode === 'register' ? L.run.pin : L.run.pinLogin;
  document.getElementById('runUsername').placeholder = L.run.namePh;
  document.getElementById('tRunStart').textContent = L.run.start;
  document.getElementById('tRunToMenu').textContent = L.run.toMenu;
  if (runPause) {
    document.getElementById('tMenu').textContent = L.run.pause;
    document.getElementById('tMenu').title = L.run.pause;
    document.getElementById('tMenu').setAttribute('aria-label', L.run.pause);
  }
  document.getElementById('tPauseTitle').textContent = L.run.pauseTitle;
  document.getElementById('tPauseResume').textContent = L.run.resume;
  document.getElementById('tPauseExit').textContent = L.run.exitKeep;
  document.getElementById('tPauseGiveUp').textContent = L.run.surrender;
  document.getElementById('tUnfinished').textContent = L.run.unfinished;
  document.getElementById('tUnfinishedResume').textContent = L.run.resume;
  document.getElementById('tUnfinishedFinish').textContent = L.run.surrender;
  renderSoundBtn();
  if (screen === 'auth') {
    document.getElementById('runAuthTitle').textContent =
      runAuthMode === 'register' ? L.run.registerTitle : L.run.loginTitle;
    document.getElementById('runAuthSubmitBtn').textContent =
      runAuthMode === 'register' ? L.run.registerBtn : L.run.loginBtn;
  }

  document.getElementById('tLblRange').textContent = L.lblRange;
  document.getElementById('tLblAttempts').textContent = L.lblAttempts;

  buildHandicapOptions();
  buildRangeOptions();
  buildLegend();
  renderAll();
}

// ================= НАВИГАЦИЯ =================
function showScreen(name) {
  const from = screen;
  screen = name;
  document.getElementById('screenMode').classList.toggle('hidden', name !== 'mode');
  document.getElementById('screenSetup').classList.toggle('hidden', name !== 'setup');
  document.getElementById('screenGame').classList.toggle('hidden', name !== 'game');
  document.getElementById('screenAuthChoice').classList.toggle('hidden', name !== 'authChoice');
  document.getElementById('screenAuth').classList.toggle('hidden', name !== 'auth');
  document.getElementById('screenRunHub').classList.toggle('hidden', name !== 'runHub');
  document.getElementById('screenFriends').classList.toggle('hidden', name !== 'friends');
  document.getElementById('screenChat').classList.toggle('hidden', name !== 'chat');
  document.getElementById('screenAdventure').classList.toggle('hidden', name !== 'adventure');
  if (name !== 'chat') stopChatPoll();
  if (name !== 'friends') stopFriendsPoll();
  // Ход бота планируется при отрисовке доски, но партия рисуется раньше, чем
  // открывается экран. Если первым ходит соперник, его ход так и не
  // назначался — бот молчал, пока игрок что-нибудь не нажмёт. Доска открыта —
  // спросить бота ещё раз
  if (name === 'game') botTick();
  document.getElementById('card').classList.toggle('wide', name === 'game' && mode === 'duel');
  document.getElementById('card').classList.toggle('solo-game', name === 'game' && mode !== 'duel');
  document.querySelector('.header').classList.toggle('compact', name === 'game');
  // Экран — классом на body: по нему стили прячут шапку, нижнее меню и
  // прижимают поле ввода к низу
  document.body.className = document.body.className.replace(/\bon-\S+/g, '').trim();
  document.body.classList.add('on-' + name);
  if (typeof musicFor === 'function') musicFor(name);
  if (name === 'authChoice' && typeof renderAuthChoiceTitle === 'function') renderAuthChoiceTitle();
  document.getElementById('navPlay').classList.toggle('on', name === 'mode');
  document.getElementById('friendsBtn').classList.toggle('on', name === 'friends' || name === 'chat');
  updateAccountChip();
  // Вернулся в меню — задания могли продвинуться: партия или Испытание
  if (name === 'mode') {
    renderModeInfo(); loadProgress(); loadOnlineInfo();
    // Кошелёк — заранее: после партии всплывашка «+15 🪙» считает разницу с ним
    if (typeof loadWallet === 'function') loadWallet();
    // Питомец: опыт за только что сыгранную партию, вещи, товары дня
    if (typeof loadLook === 'function') loadLook();
  }
  // Питомец на доске появляется вместе с ней и уходит с неё
  if (typeof gamePetEnter === 'function') { if (name === 'game') gamePetEnter(); else gamePetSync(); }
  if (name === 'game' && typeof renderStage === 'function') renderStage();
  // Вход в бой и на карту — занавес цвета мира раскрывается кругом
  if (from !== name && typeof Fx !== 'undefined' && (name === 'game' || (name === 'adventure' && from === 'mode')))
    Fx.iris(name === 'game' && typeof stageSceneKey === 'function' ? sceneOf(stageSceneKey()).sky[0] : '#1c3a4a');
  // Ушёл с доски — праздник звёзд и салют закрываются: они про только что сыгранную партию
  if (name !== 'game') {
    closeVizPanel();
    document.querySelectorAll('.confetti').forEach(el => el.remove());
    if (typeof Fx !== 'undefined') Fx.close();
  }
}

function quitToMenu() {
  // Из партии Приключения — обратно на карту, а не в главное меню
  const toMap = !!adv && screen === 'game';
  endAdventureMode();
  endDrill();
  setGuessNote('');
  endLessonMode();
  liftCurtain();
  curtainPrevCur = null;
  hideBarTip();
  // Вспышка бонуса или правила соперника не доигрывает поверх меню и нового боя
  clearTimeout(bonusFxTimer);
  bonusFxUntil = 0;
  const flash = document.getElementById('bonusFlash');
  if (flash) flash.classList.remove('show');
  stopBot();
  vsBot = null;
  mode = null;
  D.matchOver = false;
  // Итог прошлой партии забыт: иначе перерисовка в меню приняла бы его за
  // свежую победу и снова запустила салют
  gameOver = false;
  gameOverType = null;
  applyTranslations();
  showScreen('mode');
  if (toMap) openAdventure();
}

// Выход с игрового экрана: в Испытании это отказ от текущей игры —
// возвращаемся в хаб режима, а не в главное меню
function leaveGame() {
  if (online) return backToOnline();
  if (mode === 'run') { if (RUN && RUN.over) runToHub(); else openPause(); return; }
  if (hasProgress()) return openQuit();
  quitToMenu();
}

// Есть ли что терять: начатая и не законченная партия. Пустую или уже
// сыгранную закрываем без вопроса — спрашивать там не о чем
function hasProgress() {
  if (mode === 'solo') {
    return history.length > 0 && (!gameOver || gameOverType === 'lose_waiting');
  }
  if (mode === 'duel') {
    return !D.matchOver && (history.length > 0 || D.round > 1 || D.wins[0] + D.wins[1] > 0);
  }
  return false;
}

function openQuit() {
  const L = t();
  document.getElementById('tQuitAsk').textContent = L.quitAsk;
  document.getElementById('tQuitStay').textContent = L.quitStay;
  document.getElementById('tQuitGo').textContent = L.quitGo;
  document.getElementById('quitModal').classList.remove('hidden');
}

function closeQuit() {
  document.getElementById('quitModal').classList.add('hidden');
}

// ================= ОБЩАЯ НАСТРОЙКА (диапазон/попытки/дуэль) =================
// Игра с ботом — та же дуэль: вместо второго имени и форы выбирается бот
let setupBot = false;
function openSetup(m, bot) {
  endLessonMode();
  endAdventureMode();
  endDrill();
  mode = m;
  setupBot = !!bot && m === 'duel';
  const L = t();
  document.getElementById('duelOnlyFields').classList.toggle('hidden', m !== 'duel');
  document.getElementById('attemptsField').classList.toggle('hidden', m !== 'solo');
  document.getElementById('botPickField').classList.toggle('hidden', !setupBot);
  document.getElementById('namesPair').classList.toggle('hidden', setupBot);
  document.getElementById('handicapField').classList.toggle('hidden', setupBot);
  document.getElementById('tStartMatch').textContent = (m === 'duel') ? L.startMatch : L.startGame;
  setTitle('tSetupScreen',
    setupBot ? '🤖 ' + L.modeBot : m === 'duel' ? '🤝 ' + L.modeDuel : '🎯 ' + L.modeSolo);
  buildRangeOptions();
  if (m === 'duel') buildHandicapOptions();
  if (setupBot) renderBotPick();
  renderBonusSetup();
  refreshChips();
  renderTrainPanel();
  showScreen('setup');
}

// Выбор из короткого списка — кнопками в ряд, а не системным колесом iPhone:
// всё видно сразу, нажал — выбрал. Сам <select> остаётся (его читает и
// пишет остальной код), просто спрятан: кнопки рисуются по его вариантам и
// перерисовываются, когда варианты или значение меняются
const CHIP_SELECTS = ['rangeMax', 'attemptsCount', 'winsNeeded', 'handicap', 'chRange', 'chWins'];
function renderChips(sel) {
  const box = sel.nextElementSibling;
  if (!box || !box.classList.contains('chips')) return;
  box.replaceChildren(...[...sel.options].map(o => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (o.value === sel.value ? ' on' : '');
    b.dataset.value = o.value;
    b.textContent = o.textContent;
    b.onclick = () => {
      if (sel.value === o.value) return;
      sel.value = o.value;
      sel.dispatchEvent(new Event('change'));
      renderChips(sel);
    };
    return b;
  }));
}
function initChips() {
  CHIP_SELECTS.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel || sel.classList.contains('chipped')) return;
    sel.classList.add('chipped');
    const box = document.createElement('div');
    box.className = 'chips chips-' + id;
    sel.after(box);
    sel.addEventListener('change', () => renderChips(sel));
    // Варианты пересобираются (сменился диапазон, имена для форы) — и кнопки за ними
    new MutationObserver(() => renderChips(sel)).observe(sel, { childList: true });
    renderChips(sel);
  });
}
function refreshChips() {
  CHIP_SELECTS.forEach(id => { const sel = document.getElementById(id); if (sel) renderChips(sel); });
}

// Заголовок экрана — значок рисунком, как на главном, а не эмодзи
const TITLE_ART = { '🎯': 'm-solo', '🤝': 'm-duel', '🤖': 'm-adventure', '🏆': 'm-run', '👥': 'm-friends' };
function setTitle(id, text) {
  const el = document.getElementById(id);
  const sp = text.indexOf(' ');
  const em = sp > 0 ? text.slice(0, sp) : '';
  el.innerHTML = TITLE_ART[em] ? artSpan('icons/' + TITLE_ART[em] + '.webp', em) + escapeHtml(text.slice(sp))
                               : escapeHtml(text);
}

function buildRangeOptions() {
  const sel = document.getElementById('rangeMax');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = '';
  RANGE_PRESETS.forEach(n => {
    const o = document.createElement('option');
    o.value = n;
    o.textContent = boundsLabel(n);
    sel.appendChild(o);
  });
  const saved = savedSetup('hc_range');
  sel.value = RANGE_PRESETS.includes(parseInt(prev)) ? prev
    : RANGE_PRESETS.includes(parseInt(saved)) ? saved : DEFAULT_RANGE;
  buildAttemptsOptions();
  buildBonusCountOptions();
}

function onRangeChange() {
  buildAttemptsOptions();
  buildBonusCountOptions();
  saveSetupChoice();
  renderTrainPanel();
}

// Диапазон и попытки запоминаются: ребёнок выбрал удобное — в следующий раз
// не надо искать заново. Новичку — 1–100: 1–1000 для младших тяжеловато
const DEFAULT_RANGE = '100';
function saveSetupChoice() {
  try {
    localStorage.setItem('hc_range', document.getElementById('rangeMax').value);
    localStorage.setItem('hc_attempts', document.getElementById('attemptsCount').value);
  } catch (e) {}
}

function savedSetup(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

// Лесенкой, а не полем ввода: настройку открывают дети и родители, вызывать
// тут клавиатуру незачем — а тем более давать ввести семьсот бонусов на
// диапазоне из десяти чисел
function buildBonusCountOptions() {
  const sel = document.getElementById('bonusCount');
  if (!sel) return;
  const rangeSel = document.getElementById('rangeMax');
  const n = countFor(parseInt(rangeSel && rangeSel.value) || 1000);
  const auto = autoBonusCountFor(n);
  const values = [...new Set([1, 2, 3, 6, 12, 25, 50, 100, auto, n - 1])]
    .filter(v => v >= 1 && v <= n - 1)
    .sort((a, b) => a - b);
  sel.innerHTML = '';
  values.forEach(v => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = (v === auto) ? t().bonusAuto.replace('{n}', v) : String(v);
    sel.appendChild(o);
  });
  sel.value = String(Math.max(1, Math.min(bonusCountChoice || auto, n - 1)));
}

function renderBonusSetup() {
  const f = document.getElementById('bonusCountField');
  if (f) f.classList.toggle('hidden', !bonusMode);
}

function buildAttemptsOptions() {
  const rangeSel = document.getElementById('rangeMax');
  const rangeMax = parseInt(rangeSel && rangeSel.value) || 1000;
  const min = minAttempts(countFor(rangeMax));
  const sel = document.getElementById('attemptsCount');
  const prev = sel.value;
  const options = [min, min + 1, min + 2, min + 3, min + 5, min + 8, min + 12];
  sel.innerHTML = '';
  options.forEach(v => {
    const o = document.createElement('option');
    o.value = v; o.textContent = v;
    sel.appendChild(o);
  });
  const saved = savedSetup('hc_attempts');
  sel.value = options.includes(parseInt(prev)) ? prev
    : options.includes(parseInt(saved)) ? saved : String(min);
}

function applyRangeToInputs() {
  const signed = RANGE_MIN < 0;
  [['guessInput', 'guessSign'], ['finalInput', 'finalSign']].forEach(([id, signId]) => {
    const el = document.getElementById(id);
    el.setAttribute('aria-valuemin', RANGE_MIN);
    el.setAttribute('aria-valuemax', RANGE_MAX);
    // Кнопка минуса нужна только там, где отрицательные числа вообще бывают
    document.getElementById(signId).classList.toggle('hidden', !signed);
    renderSignBtn(id, signId);
  });
}

// В поле пускаем только цифры и один минус в начале: клавиатура на компьютере
// и автозамена на телефоне иначе занесут туда что угодно
function filterNumberInput(el) {
  const cleaned = el.value.replace(/[^0-9-]/g, '').replace(/(?!^)-/g, '');
  if (cleaned !== el.value) el.value = cleaned;
}

function renderSignBtn(id, signId) {
  const el = document.getElementById(id);
  const btn = document.getElementById(signId);
  if (el && btn) btn.classList.toggle('on', String(el.value).trim().charAt(0) === '-');
}

// Переставляет знак у набранного числа. Пустое поле просто запоминает минус,
// чтобы можно было нажать его до цифр — как на бумаге
function flipSign(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const v = String(el.value).trim();
  el.value = v.charAt(0) === '-' ? v.slice(1) : '-' + v;
  renderSignBtn(id, id === 'guessInput' ? 'guessSign' : 'finalSign');
  el.focus();
  renderPick();
}

function startFromSetup() {
  applyBounds(parseInt(document.getElementById('rangeMax').value) || 1000);
  if (mode === 'solo') {
    MAX_GUESSES = parseInt(document.getElementById('attemptsCount').value) || minAttempts(rangeCount());
  }
  applyRangeToInputs();
  if (mode === 'duel') startMatch(); else startSolo();
}

// ================= ОДИНОЧНАЯ ИГРА =================
function startSolo() {
  resetSolo();
  applyTranslations();
  showScreen('game');
}

function resetSolo() {
  secret = RANGE_MIN + Math.floor(Math.random() * rangeCount());
  history = [];
  setGuessNote('');
  gameOver = false;
  gameOverType = null;
  movesUsed = 0;
  lastWinIsRecord = false;
  finalGuessValue = null;
  document.getElementById('finalInput').value = '';
  document.getElementById('guessInput').value = '';
  renderAll();
}

// Строка под полем ввода. Число вне диапазона — красным и поле вздрагивает;
// повтор — жёлтым, ход при этом засчитан
function setGuessNote(text, bad) {
  const el = document.getElementById('guessNote');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
  el.classList.toggle('bad', !!bad);
}

// Что ввели в поле: число в диапазоне или null. Пустое поле — молча null:
// нажали «Проверить», ничего не набрав, — объяснять нечего
function readGuess() {
  const input = document.getElementById('guessInput');
  const raw = input.value.trim();
  if (!raw || raw === '-') return null;
  const guess = parseInt(raw);
  if (isNaN(guess) || guess < RANGE_MIN || guess > RANGE_MAX) {
    setGuessNote(t().outOfRange.replace('{a}', formatNum(RANGE_MIN)).replace('{b}', formatNum(RANGE_MAX)), true);
    input.classList.remove('shake');
    void input.offsetWidth;
    input.classList.add('shake');
    // Следующая цифра начнёт число заново: свои кнопки — typeKey в stage.js,
    // обычная клавиатура — потому что неверное число выделено
    input.dataset.redo = '1';
    if (document.activeElement === input) input.select();
    return null;
  }
  setGuessNote('');
  return guess;
}

// Это число в раунде уже называли (кто угодно): ответ будет тот же
function noteIfRepeat(guess, before) {
  if (before.some(h => h.guess === guess)) setGuessNote(t().repeatGuess.replace('{n}', formatNum(guess)));
}

function handleGuess() {
  if (online) return onlineGuess();
  if (mode === 'duel') return duelGuess();
  if (mode === 'run') return runGuess();
  if (gameOver) return;
  const input = document.getElementById('guessInput');
  const guess = readGuess();
  if (guess === null) return;
  noteIfRepeat(guess, history);

  const distance = Math.abs(guess - secret);
  const meta = getFeedback(distance);
  history.push({ guess, distance, meta, p: null });
  input.value = '';

  soundForGuess(meta);
  if (distance === 0) {
    gameOver = true;
    gameOverType = 'win';
    movesUsed = history.length;
    lastWinIsRecord = maybeSaveRecord(RANGE_MAX, history.length);
    trainLogAdd(true, movesUsed);
    localGameDone('solo');
  } else if (history.length >= MAX_GUESSES) {
    gameOver = true;
    gameOverType = 'lose_waiting';
  }
  renderAll();
}

function submitFinal() {
  const input = document.getElementById('finalInput');
  const g = parseInt(input.value);
  if (isNaN(g)) return;
  const win = (g === secret);
  finalGuessValue = g;
  gameOverType = win ? 'win' : 'lose';
  // Последняя догадка в историю не идёт, но ходом она была — считаем её
  movesUsed = history.length + 1;
  lastWinIsRecord = win ? maybeSaveRecord(RANGE_MAX, history.length + 1) : false;
  trainLogAdd(win, movesUsed);
  localGameDone('solo');
  renderAll();
}

// ================= РЕКОРДЫ (только одиночная игра) =================
function recordKey(rangeMax) { return 'hc_record_' + (frostMode ? 's' : '') + rangeMax; }

function getRecord(rangeMax) {
  try {
    const v = localStorage.getItem(recordKey(rangeMax));
    return v ? parseInt(v) : null;
  } catch (e) { return null; }
}

function maybeSaveRecord(rangeMax, guesses) {
  try {
    const cur = getRecord(rangeMax);
    if (cur === null || guesses < cur) {
      localStorage.setItem(recordKey(rangeMax), String(guesses));
      return true;
    }
  } catch (e) {}
  return false;
}

// ================= ДУЭЛЬ =================
function startMatch() {
  const L = t();
  mode = 'duel';
  stopBot();
  vsBot = setupBot ? { bot: BOTS.find(b => b.key === botChoice()) || BOTS[1] } : null;
  D.names[0] = vsBot ? (myName() || L.you)
                     : (document.getElementById('nameP1').value || '').trim() || L.defP1;
  D.names[1] = vsBot ? botName(vsBot.bot)
                     : (document.getElementById('nameP2').value || '').trim() || L.defP2;
  D.winsNeeded = parseInt(document.getElementById('winsNeeded').value);
  D.handicap = vsBot ? 0 : parseInt(document.getElementById('handicap').value);
  D.wins = [0, 0];
  D.round = 1;
  D.matchOver = false;
  D.starter = 0;
  startRound();
  applyTranslations();
  showScreen('game');
  if (vsBot) setTimeout(() => botSay(vsBot && vsBot.bot.greet), 600);
}

function startRound() {
  secret = RANGE_MIN + Math.floor(Math.random() * rangeCount());
  history = [];
  setGuessNote('');
  // В Приключении «⚡ +1 ход» раздаёт сложность: легко 2/0, нормально 1/1, трудно 0/2
  D.tokens = (vsBot && vsBot.adv) ? advTokens(vsBot.adv, vsBot.diff) : [1, 1];
  if (D.handicap === 1) D.tokens[0] = 2;
  if (D.handicap === 2) D.tokens[1] = 2;
  // Был ли у игрока «+1 ход» в этом раунде: «использован» — только у того,
  // у кого он был, а на «Трудно» у игрока его нет с начала. Пересчитывается
  // ещё раз после правила соперника (Король Горилла забирает «+1 ход»)
  D.tokenSeen = D.tokens.map(k => k > 0);
  D.cur = D.starter;
  D.armed = false;
  D.roundOver = false;
  D.roundWinner = null;
  D.fog = [false, false];
  D.blind = [false, false];
  D.fogFrom = [0, 0];
  D.blindFrom = [0, 0];
  D.autoLava = [false, false];
  D.skip = [false, false];
  D.shortMemory = [false, false];
  D.know = [{}, {}];
  D.shield = [false, false];
  D.mirror = [false, false];
  D.frozen = [false, false];
  D.nearBonus = false;
  D.lastBonus = null;
  D.extraTurn = false;
  D.armedExtra = 0;
  D.lavaNext = false;
  placeBonuses();
  // Приключение: правило соперника на этот раунд (кто ходит первым, что знает…)
  if (vsBot && vsBot.adv && typeof advRoundStart === 'function') advRoundStart();
  D.tokenSeen = D.tokens.map(k => k > 0);
  document.getElementById('guessInput').value = '';
  renderAll();
}

function nextRound() {
  if (online) return onlineNextRound();
  D.round++;
  D.starter = 1 - D.starter;
  startRound();
}

function newMatch() {
  D.wins = [0, 0];
  D.round = 1;
  D.matchOver = false;
  D.starter = 0;
  startRound();
}

function useToken(p) {
  if (mode !== 'duel' || D.roundOver || D.matchOver) return;
  if (p !== D.cur) return;
  if (online) { if (p === online.seat) onlineToken(); return; }
  if (vsBot && p === 1) return;
  if (D.armed) {
    D.armed = false;
    D.tokens[p]++;
    renderAll();
    return;
  }
  if (D.tokens[p] <= 0) return;
  // Жетон — в любой момент, и первым ходом раунда тоже
  D.tokens[p]--;
  D.armed = true;
  // Приключение: соперник может ответить на взвод (Змей Бантик, Кракен Пират)
  if (vsBot && vsBot.adv && typeof advArm === 'function' && advArm(p)) D.armed = false;
  renderAll();
}

function duelGuess() {
  if (D.roundOver || D.matchOver) return;
  if (vsBot && D.cur === 1) return;
  const input = document.getElementById('guessInput');
  const guess = readGuess();
  if (guess === null) return;
  noteIfRepeat(guess, history);
  input.value = '';
  duelPlay(guess);
}

function duelPlay(guess, forced) {
  const distance = Math.abs(guess - secret);
  const meta = getFeedback(distance);
  // Для разбора: ход сделан сам (бросок в лаву) или игрок видел не все
  // ходы (туман, слепота, короткая память) — такие ходы не оцениваются
  const limited = !!(D.fog[D.cur] || D.blind[D.cur] || D.shortMemory[D.cur]);
  const move = { guess, distance, meta, p: D.cur, forced: !!forced, limited };
  history.push(move);

  const hit = D.bonuses.find(b => !b.taken && b.value === guess);
  const radius = bonusNearRadius();
  D.nearBonus = !hit && D.bonuses.some(b => !b.taken && Math.abs(b.value - guess) <= radius);
  // Помеха, которая ослепила бы игрока полностью, на месте превращается в
  // запас ходов — и ровно это игрок и увидит в строке под подсказкой
  let type = hit ? hit.type : null;
  if (type && bonusBlocked(type, 1 - D.cur)) type = 'extra';
  // Зеркало отражает ловушку в соперника, щит просто отбивает: она снята с
  // прямой, но на наступившего не сработала. Зеркало — первым: оно сильнее,
  // а щит останется на следующий раз
  let reflected = null;
  if (hit) D.shieldedText = null;
  if (type && BONUS_TRAP.indexOf(type) >= 0 && D.mirror && D.mirror[D.cur]) {
    D.mirror[D.cur] = false;
    D.shieldedTrap = type;
    reflected = type;
    type = 'mirrorUsed';
  } else if (type && BONUS_TRAP.indexOf(type) >= 0 && D.shield && D.shield[D.cur]) {
    D.shield[D.cur] = false;
    if (hit) hit.taken = true;
    D.shieldedTrap = type;
    type = 'shieldUsed';
  }
  D.lastBonus = type;
  D.lastBonusBy = D.cur;
  if (hit && reflected) {
    hit.taken = true;
    applyBonus(reflected, 1 - D.cur, guess);
  } else if (hit && type !== 'shieldUsed') {
    hit.taken = true;
    applyBonus(type, D.cur, guess);
  }

  const usedDouble = D.armed;
  D.armed = false;

  if (distance === 0) {
    D.roundOver = true;
    D.roundWinner = D.cur;
    D.wins[D.cur]++;
    if (D.wins[D.cur] >= D.winsNeeded) D.matchOver = true;
    // Партия кончилась — в базу (миграция 062). Победу в Приключении
    // присылает adventure_result, урок с ботом — как Тренировка
    if (D.matchOver && !(vsBot && vsBot.adv && D.cur === 0)) localGameDone(vsBot ? (vsBot.adv ? 'adv' : 'solo') : 'duel');
    if (vsBot && vsBot.adv) advRoundEndLine();
    else if (vsBot) botSay(D.matchOver ? 'gg' : (D.cur === 0 && Math.random() < 0.5 ? vsBot.bot.react : null));
  }
  // Приключение: правило соперника после хода (может спрятать ход, отнять
  // «+1 ход», дать лишний ход…). Загаданное оно не трогает
  if (vsBot && vsBot.adv && typeof advAfterMove === 'function') advAfterMove(move);
  // У каждого пояса свой звук: закрытый от человека ход бота звучать не
  // должен, иначе туман слышно. Проверяем после бонуса и конца раунда —
  // от них зависит, закрыт ли ход
  if (!(vsBot && hiddenRow(move.p, move))) soundForGuess(meta);
  if (distance !== 0 && !usedDouble && !D.extraTurn) D.cur = 1 - D.cur;
  D.extraTurn = false;
  // «+1 ход» Лиса Огонька — три хода подряд: после второго взводится ещё раз
  if (usedDouble && distance !== 0 && D.armedExtra > 0) { D.armedExtra--; D.armed = true; }
  // Звездопад (фея мира 5): следующий ход — чей бы он ни был — делается сам
  if (D.lavaNext) { D.lavaNext = false; if (!D.roundOver) D.autoLava[D.cur] = true; }
  renderAll();
}

// Туман закрывает чужие ходы, слепой — свои. Вместе они не оставляют игроку
// ничего: до конца раунда он не видит ни одной подсказки и просто перебирает
// числа. Второй такой бонус на того же игрока не ложится
function bonusBlocked(type, victim) {
  if (type === 'fog') return D.blind[victim];
  if (type === 'blind') return D.fog[victim];
  return false;
}

// Полезные бонусы бьют по сопернику, ловушки — по тому, кто наступил.
// guess — число, на котором лежал бонус (компасу нужно, от чего мерить)
function applyBonus(type, by, guess) {
  const rival = 1 - by;
  if (rival === 1 && vsBot && vsBot.adv && typeof advImmune === 'function' &&
      (type === 'fog' || type === 'blind' || type === 'freeze' || type === 'lava') && advImmune(type)) return;
  if (type === 'extra') D.tokens[by] += 2;
  // Отметка — номер следующего хода: этот ход уже в истории и остаётся виден
  // Туман закрывает все ходы соперника в раунде, слепота — все свои, и прежние
  // тоже: видеть под туманом хоть один чужой ход выглядело ошибкой (как в базе, 044)
  if (type === 'fog' && !D.fog[rival]) { D.fog[rival] = true; D.fogFrom[rival] = 0; }
  if (type === 'blind' && !D.blind[rival]) { D.blind[rival] = true; D.blindFrom[rival] = 0; }
  if (type === 'lava') D.autoLava[rival] = true;
  if (type === 'skip') D.skip[by] = true;
  if (type === 'gift') D.tokens[rival] += 1;
  if (type === 'memory') D.shortMemory[by] = true;
  // Знание — тому, кто наступил: чётность и половина прямой
  if (type === 'xray') D.know[by].parity = Math.abs(secret) % 2;
  if (type === 'half') D.know[by].half = secret <= halfMark() ? 'low' : 'high';
  if (type === 'shield') D.shield[by] = true;
  // Заморозка — пропуск следующего хода у соперника
  if (type === 'freeze') { D.skip[rival] = true; D.frozen[rival] = true; }
  // Делимость и цифры загаданного — по модулю: у −45 те же цифры, что у 45
  const a = Math.abs(secret);
  if (type === 'div3') D.know[by].div3 = a % 3 === 0;
  if (type === 'div5') D.know[by].div5 = a % 5 === 0;
  if (type === 'tens') D.know[by].tens = Math.floor(a / 10) % 10;
  if (type === 'units') D.know[by].units = a % 10;
  // Компас: загаданное больше числа, на котором лежал бонус, или меньше
  if (type === 'compass' && typeof guess === 'number' && guess !== secret) {
    const k = D.know[by];
    if (secret > guess) k.gt = k.gt === undefined ? guess : Math.max(k.gt, guess);
    else k.lt = k.lt === undefined ? guess : Math.min(k.lt, guess);
  }
  // Воришка: «⚡ +1 ход» соперника — себе, а если у того пусто — из запаса
  if (type === 'thief') {
    if (D.tokens[rival] > 0) D.tokens[rival]--;
    D.tokens[by]++;
  }
  if (type === 'mirror') D.mirror[by] = true;
}

// Подходит ли число v ко всему, что известно из бонусов и правил: чётность,
// половина, больше/меньше, делимость на 3 и 5, цифры. Общая проверка для бота
// и для «среднего игрока» в симуляции баланса
function knowAllows(k, v) {
  if (!k) return true;
  const a = Math.abs(v);
  if (k.parity !== undefined && a % 2 !== k.parity) return false;
  if (k.half === 'low' && v > halfMark()) return false;
  if (k.half === 'high' && v <= halfMark()) return false;
  if (k.gt !== undefined && v <= k.gt) return false;
  if (k.lt !== undefined && v >= k.lt) return false;
  if (k.div3 !== undefined && (a % 3 === 0) !== k.div3) return false;
  if (k.div5 !== undefined && (a % 5 === 0) !== k.div5) return false;
  if (k.tens !== undefined && Math.floor(a / 10) % 10 !== k.tens) return false;
  if (k.units !== undefined && a % 10 !== k.units) return false;
  return true;
}
function knowAny(k) {
  return !!k && Object.keys(k).some(key => k[key] !== undefined && k[key] !== null);
}

// Граница половин: «не больше» неё — нижняя половина
function halfMark() {
  return Math.floor((RANGE_MIN + RANGE_MAX) / 2);
}

// Что игрок знает о загаданном из бонусов — коротким текстом
function knowText(p) {
  const k = D.know && D.know[p];
  if (!k) return [];
  const B = t().bonusKnow;
  const out = [];
  if (k.parity !== undefined) out.push(k.parity === 0 ? B.even : B.odd);
  if (k.half) out.push((k.half === 'low' ? B.low : B.high).replace('{m}', formatNum(halfMark())));
  if (k.gt !== undefined) out.push(B.gt.replace('{n}', formatNum(k.gt)));
  if (k.lt !== undefined) out.push(B.lt.replace('{n}', formatNum(k.lt)));
  if (k.div3 !== undefined) out.push(k.div3 ? B.div3 : B.notDiv3);
  if (k.div5 !== undefined) out.push(k.div5 ? B.div5 : B.notDiv5);
  if (k.tens !== undefined) out.push(B.tens.replace('{d}', k.tens));
  if (k.units !== undefined) out.push(B.units.replace('{d}', k.units));
  return out;
}

// Ход отнят бонусом: игрок не вводит число, а нажимает кнопку. Раньше ход за
// него делался сам через секунду — экран менялся, и в моменте никто не
// понимал, что произошло и кто это сделал
function forcedTurn() {
  if (mode !== 'duel' || D.roundOver || D.matchOver) return null;
  // Онлайн: решает сервер, и только для того, чей сейчас ход
  if (online) return (D.cur === online.seat) ? online.forced : null;
  // Отнятый ход бота бот делает сам — кнопку человеку не показываем
  if (vsBot && D.cur === 1) return null;
  return localForced();
}

function localForced() {
  if (mode !== 'duel' || D.roundOver || D.matchOver) return null;
  if (D.skip[D.cur]) return 'skip';
  if (D.autoLava[D.cur]) return 'lava';
  return null;
}

// Случайное число в поясе «лава или очень горячо», но не само загаданное.
// Только «лава» была слишком точной подсказкой тому, кто ходит следующим
function lavaThrow() {
  const hot = FEEDBACK_META[6];
  const options = [];
  for (let d = 1; d <= hot.max; d++) {
    [secret - d, secret + d].forEach(v => {
      if (v >= RANGE_MIN && v <= RANGE_MAX && v !== secret) options.push(v);
    });
  }
  return options.length ? options[Math.floor(Math.random() * options.length)] : null;
}

async function onlineForcedTurn() {
  try {
    await friendRpc('do_forced_turn', { p_match_id: online.id });
    await refreshMatch();
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
    await refreshMatch(true);
  }
}

function doForcedTurn(byBot) {
  const kind = byBot ? localForced() : forcedTurn();
  if (!kind) return;
  if (online) return onlineForcedTurn();
  if (kind === 'skip') {
    D.skip[D.cur] = false;
    if (D.frozen) D.frozen[D.cur] = false;
    // Взведённый жетон работает и здесь: пропуск идёт первым ходом, а второй
    // игрок делает сам. Ради этого жетон и взводят
    if (D.armed) { D.armed = false; renderAll(); return; }
    D.cur = 1 - D.cur;
    renderAll();
    return;
  }
  D.autoLava[D.cur] = false;
  const value = lavaThrow();
  if (value === null) {
    if (D.armed) { D.armed = false; renderAll(); return; }
    D.cur = 1 - D.cur;
    renderAll();
    return;
  }
  // Бросок идёт обычным ходом, поэтому жетон сработает внутри duelPlay
  duelPlay(value, true);
}

// ================= РЕНДЕР =================
// Помехи из бонусов прячут чужие или свои ходы от того, чей сейчас ход.
// Когда раунд окончен, прячется всё равно нечего — показываем как есть
function hiddenRow(ownerP, h) {
  // В онлайне сервер уже решил, что показывать: закрытый ход приезжает без
  // числа, и гадать на месте нечего
  if (online) return !!(h && h.masked);
  if (mode !== 'duel' || D.roundOver || D.matchOver) return false;
  if (ownerP === null || ownerP === undefined) return false;
  // Приключение: ход спрятан правилом соперника (плащ, маскировка, чернила…)
  if (vsBot && vsBot.adv && h && h.ruleHidden) return true;
  // Прячутся ходы, сделанные после того, как помеха легла. С ботом в экран
  // смотрит только человек — помеха на нём действует весь раунд, на любом
  // ходу. Вдвоём за одним телефоном — пока ходит тот, на ком помеха: в
  // чужой ход экран смотрит второй
  const viewer = viewerSeat();
  const at = history.indexOf(h);
  const mine = ownerP === viewer;
  if (D.fog[viewer] && !mine && at >= D.fogFrom[viewer]) return true;
  if (D.blind[viewer] && mine && at >= D.blindFrom[viewer]) return true;
  return false;
}

// Кто сейчас смотрит в экран: в онлайне — хозяин телефона, с ботом —
// человек, вдвоём за одним телефоном — тот, чей ход
function viewerSeat() {
  if (online) return online.seat;
  if (vsBot) return 0;
  return D.cur;
}

// Подсказка и градусник показывают положение дел прямо сейчас — то есть
// последний сделанный ход. Если он от игрока закрыт, показывать нечего:
// откатываться на ход раньше нельзя, старая подсказка прочитается как свежая
function currentMove() {
  const last = history[history.length - 1];
  if (!last || last.timeout) return null;
  return hiddenRow(last.p, last) ? null : last;
}

// Попал или нет — видно по поясу, а не по расстоянию. В онлайне расстояния
// нет вовсе: сервер его не отдаёт, потому что догадка вместе с расстоянием
// выдаёт ответ с точностью до двух вариантов
function isHit(h) { return !!(h && h.meta && h.meta.labelIndex === 8); }

function getFeedback(distance) {
  return FEEDBACK_META.find(f => distance >= f.min && distance <= f.max) || FEEDBACK_META[0];
}
// «Теплее / холоднее» в Испытании — не пояс, а сравнение с прошлым ходом
function getFbText(meta) { return meta.custom ? t().trial.rel[meta.custom] : t().labels[meta.labelIndex]; }
function getFbHtml(meta) {
  return meta.custom ? meta.icon + ' ' + escapeHtml(getFbText(meta)) : tierLabelHtml(meta.labelIndex, getFbText(meta));
}

function renderAll() {
  if (screen !== 'game' && mode === null) return;
  const duel = mode === 'duel';
  const board = document.getElementById('board');
  board.classList.toggle('duel', duel);
  board.classList.toggle('solo', !duel);
  board.classList.toggle('over', roundOver());
  document.getElementById('pcard0').classList.toggle('hidden', !duel);
  document.getElementById('pcard1').classList.toggle('hidden', !duel);
  document.getElementById('historyList').classList.toggle('tall', duel);

  renderFeedback();
  renderVizToggles();
  renderThermo();
  renderNumberLine();
  renderKnownLine();
  renderDrillCoach();
  renderStatus();
  renderResult();
  renderRunStage();
  renderScaleStrip();
  renderHistory();
  renderBonusLine();
  renderForcedTurn();
  renderClock();
  renderSayPad();
  renderSayBubble();
  if (duel) renderPlayers();
  checkCurtain();
  // Сначала итог урока: он отмечает урок пройденным, и подсказка гаснет
  renderLessonResult();
  renderCoach();
  checkBonusFx();
  checkBonusCard();
  botTick();
  if (typeof gamePetOnMove === 'function') gamePetOnMove(currentMove());
  if (typeof renderStage === 'function') renderStage();
}

function renderBonusLine() {
  const box = document.getElementById('bonusLine');
  if (!box) return;
  const L = t();
  // Если панель отнятого хода уже сказала то же самое, строка не нужна:
  // два одинаковых сообщения подряд занимают пол-экрана телефона
  const show = mode === 'duel' && bonusMode && !D.roundOver &&
               (D.lastBonus || D.nearBonus) &&
               !(D.lastBonus && forcedTurn() === D.lastBonus);
  box.classList.toggle('hidden', !show);
  if (!show) return;
  const by = D.lastBonusBy, rival = 1 - by;
  const desc = (L.bonusDesc[D.lastBonus] || '')
    .replace('{a}', escapeHtml(D.names[by]))
    .replace('{b}', escapeHtml(D.names[rival]))
    .replace('{t}', escapeHtml(D.shieldedText || L.bonusNames[D.shieldedTrap] || ''));
  // Рядом может лежать и ловушка, поэтому значок нейтральный: сигнал больше
  // не «иди сюда», а «здесь что-то есть — решай сам»
  box.innerHTML = D.lastBonus
    ? '<span class="b-name">' + bonusArtHtml(bonusIconKind(D.lastBonus), BONUS_ICON[bonusIconKind(D.lastBonus)] || '🎁') +
        ' ' + L.bonusNames[D.lastBonus] + '</span>' +
      '<span class="b-desc">' + desc + '</span>'
    : '<span class="b-name">❓ ' + L.bonusNear + '</span>';
}

// Часы идут на месте: сервер присылает остаток раз в две секунды, а между
// посылками секунды отсчитывает браузер — иначе цифра прыгала бы через одну
let clockTimer = null;

function renderClock() {
  const box = document.getElementById('turnClock');
  if (!box) return;
  const show = online && !D.roundOver && !D.matchOver && online.deadlineAt && !onlineHold();
  box.classList.toggle('hidden', !show);
  if (!show) return;
  const left = Math.max(0, Math.ceil((online.deadlineAt - Date.now()) / 1000));
  const mine = D.cur === online.seat;
  const L = t().online;
  box.textContent = (mine ? L.clockMine : L.clockTheirs).replace('{n}', left);
  box.classList.toggle('low', left <= 10 && left > 0);
  box.classList.toggle('out', left === 0);
}

// Раз в четверть секунды: текст ожидания и отсчёты. Отсчёт 3-2-1 кончился —
// перерисовываем всё: появляется поле ввода и часы хода
let lastHold = null;
function renderFlowTick() {
  const hold = onlineHold();
  if (hold !== lastHold) { lastHold = hold; renderAll(); return; }
  if (hold) document.getElementById('turnBanner').innerHTML = holdText();
  const line = document.getElementById('rNext');
  if (line) line.innerHTML = nextLineText();
}

// Строка под итогом раунда: сколько до следующего и готов ли соперник
function nextLineText() {
  if (!online || !online.nextAt) return '';
  const L = t().online;
  const other = 1 - online.seat;
  let text = L.nextIn.replace('{n}', secsTo(online.nextAt));
  if (online.ready[other]) {
    text += ' · ' + L.oppReady.replace('{name}', escapeHtml(D.names[other]));
  }
  return text;
}

function startClock() {
  stopClock();
  clockTimer = setInterval(() => {
    if (online && screen === 'game') { renderClock(); renderSayBubble(); renderFlowTick(); } else stopClock();
  }, 250);
}

function stopClock() {
  if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
}

function renderForcedTurn() {
  const box = document.getElementById('forcedTurn');
  if (!box) return;
  const kind = forcedTurn();
  box.classList.toggle('hidden', !kind);
  if (!kind) return;
  const L = t();
  // Заморозка — тот же пропуск хода, но слова свои: ловушки тут не было
  const tk = kind === 'skip' && D.frozen && D.frozen[D.cur] ? 'freeze' : kind;
  document.getElementById('forcedText').textContent =
    L.forced[tk].replace('{a}', D.names[D.cur]);
  document.getElementById('forcedBtn').textContent = L.forcedBtn[tk];
  const canArm = !D.armed && D.tokens[D.cur] > 0 &&
                 (!online || D.cur === online.seat);
  const hint = document.getElementById('forcedHint');
  hint.textContent = canArm ? L.forcedHint[tk] : '';
  hint.classList.toggle('hidden', !canArm);
}

// Испытание между раундами: висит карточка «раунд пройден», ходить нельзя
function runStaged() {
  return mode === 'run' && !!RUN && (!!RUN.stage || !!RUN.over);
}

function renderFeedback() {
  const panel = document.getElementById('feedbackPanel');
  const last = currentMove();
  const hide = !last || runStaged() || (mode === 'duel' ? D.roundOver : gameOverType === 'win' || gameOverType === 'lose');
  if (hide) { panel.classList.add('hidden'); return; }
  // Заливка цветом пояса, слово — белым: на пёстром фоне мира прозрачная
  // карточка с цветным словом терялась
  panel.style.background = 'linear-gradient(135deg, ' + fbFill(last.meta.color, 0) + ', ' + fbFill(last.meta.color, 0.16) + ')';
  panel.classList.remove('hidden');
  const label = document.getElementById('feedbackLabel');
  label.innerHTML = getFbHtml(last.meta);
  // Длинная подпись («Очень горячо», «Sehr heiß») — шрифтом поменьше и в одну
  // строку: перенос делал карточку выше, и всё, что ниже, прыгало на ходе
  label.classList.toggle('long', label.textContent.trim().length > 9);
  // Пояс — помощь для тренировки: там учатся. В игре с другом и в Испытании его
  // нет, иначе это преимущество, а не учёба
  const band = document.getElementById('feedbackBand');
  const showBand = distanceHint && !isHit(last) && !last.meta.custom;
  band.classList.toggle('hidden', !showBand);
  band.textContent = showBand ? t().fbBand.replace('{r}', last.meta.rangeSign) : '';
  panel.classList.toggle('with-band', showBand);
}
// Цвет пояса, притемнённый ровно настолько, чтобы белое слово на нём читалось
const fbFills = {};
function fbFill(hex, more) {
  const key = hex + more;
  if (fbFills[key]) return fbFills[key];
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  let k = 1;
  const at = m => rgb.map(v => Math.round(v * m));
  const contrast = c => 1.05 / (0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]) + 0.05);
  while (k > 0.3 && contrast(at(k)) < 3.6) k -= 0.03;
  return (fbFills[key] = 'rgb(' + at(k * (1 - more)).join(',') + ')');
}

function renderThermo() {
  const wrap = document.getElementById('thermoWrap');
  // На итогах градусник только повторяет карточку («в точку!»), а ответ и
  // так отмечен на прямой — убираем его, чтобы итог и история попыток
  // поместились на экран
  const lastMv = currentMove();
  const hide = !showThermo || roundOver() || !!(lastMv && lastMv.meta.custom);
  wrap.classList.toggle('hidden', hide);
  // Градусник слева от слова — карточка в две колонки; без него слово по центру
  document.getElementById('feedbackPanel').classList.toggle('with-thermo', !hide);
  if (hide) return;

  const fill = document.getElementById('thermoFill');
  const bulb = document.getElementById('thermoBulb');
  const last = currentMove();

  let pct, color;
  if (!last) {
    pct = 8;
    color = TIER_COLORS[0].color;
  } else if (isHit(last)) {
    pct = 100;
    color = BULLSEYE_TIER.color;
  } else {
    pct = Math.round(((last.meta.labelIndex + 1) / 9) * 100);
    color = last.meta.color;
  }

  fill.style.height = pct + '%';
  fill.style.background = color;
  bulb.style.background = color;
  bulb.style.boxShadow = '0 0 18px 2px ' + color + '59';

  if (isHit(last)) {
    bulb.classList.remove('pulse');
    void bulb.offsetWidth; // перезапуск анимации при повторной победе
    bulb.classList.add('pulse');
  } else {
    bulb.classList.remove('pulse');
  }
}

// ================= ЧИСЛОВАЯ ПРЯМАЯ =================
// Игрок знает не точное расстояние, а пояс: «очень горячо» — это 4–10.
// Значит из догадки g следует, что ответ лежит в [g−max; g−min] или [g+min; g+max].
// Эти два участка и закрашиваем: ученик видит, что ответ бывает по обе стороны,
// и что минус — не край мира, а такая же сторона прямой.
const NL = { left: 6, right: 94, axisY: 29, baseY: 54 };

function nlPos(v) {
  const span = Math.max(1, RANGE_MAX - RANGE_MIN);
  const k = (Math.min(RANGE_MAX, Math.max(RANGE_MIN, v)) - RANGE_MIN) / span;
  return NL.left + (NL.right - NL.left) * k;
}

// Шаг делений выбираем круглый и такой, чтобы их поместилось не больше нужного
function nlStep(span, maxCount) {
  return [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000]
    .find(v => span / v <= maxCount) || span;
}

// Серые деления и подписи берут цвет темы: в атрибутах SVG переменные CSS
// не работают, поэтому такой цвет дублируем в style — он главнее атрибута
function nlThemed(prop, color) {
  return color.indexOf('var(') >= 0 ? ' style="' + prop + ':' + color + '"' : '';
}

function nlText(x, y, anchor, size, fill, weight, str) {
  return '<text x="' + x + '%" y="' + y + '" text-anchor="' + anchor + '" font-size="' + size +
         '" font-weight="' + weight + '" fill="' + fill + '"' + nlThemed('fill', fill) + '>' + str + '</text>';
}

// Игрок с выключенной анимацией в системе не должен ничего ловить глазами
function nlCalm() {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  catch (e) { return false; }
}

// Движение точки описываем в самом SVG: разметку прямой мы каждый раз
// собираем заново, и CSS-переход на новом элементе просто не с чего начинать
// begin="indefinite" — обязательное: отсчёт SMIL идёт от загрузки страницы,
// и «begin=0s» на только что вставленном элементе означает «уже давно кончилось».
// Запускаем вручную сразу после вставки разметки, см. nlPlay()
// Длительность живёт в CSS, рядом с переходом градусника: одно значение на
// оба движения, иначе они разъедутся при первой же правке
let moveDurCache = null;
function moveDur() {
  if (moveDurCache === null) {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--move-dur');
    moveDurCache = parseFloat(v) || 0.9;
  }
  return moveDurCache;
}

function nlSlide(attr, from, to) {
  return '<animate attributeName="' + attr + '" from="' + from + '%" to="' + to +
         '%" dur="' + moveDur() + 's" begin="indefinite" fill="freeze" ' +
         // та же кривая, что у перехода градусника (cubic-bezier(.4,0,.2,1)):
         // одинаковой длительности мало, с разной плавностью они всё равно
         // приходят в разное время
         'calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1" />';
}

function nlFade() {
  return '<animate attributeName="opacity" from="0" to="1" dur="' + moveDur() +
         's" begin="indefinite" fill="freeze" />';
}

function nlPlay(svg) {
  svg.querySelectorAll('animate').forEach(a => {
    try { a.beginElement(); } catch (e) {}
  });
}

// Где стояла точка в прошлый раз и от какого хода. Ключ нужен, чтобы прямая
// не дёргалась на перерисовках без хода — от поворота экрана или кнопки
let nlAnim = { key: null, x: null };
// Что нарисовано сейчас — без движений. Онлайн один ход приносит две-три
// перерисовки подряд (ответ на ход и сигналы Realtime); если прямая от них не
// меняется, её не трогаем — иначе начатое движение обрывалось и точка
// прыгала в конец
let nlDrawn = null;

function nlTick(v, y1, y2, stroke, width) {
  return '<line x1="' + nlPos(v) + '%" y1="' + y1 + '" x2="' + nlPos(v) + '%" y2="' + y2 +
         '" stroke="' + stroke + '"' + nlThemed('stroke', stroke) + ' stroke-width="' + width + '" />';
}

// Партия (или раунд в дуэли) кончилась. Вопрос один и тот же в четырёх местах,
// поэтому и ответ на него один
function roundOver() {
  return (mode === 'duel') ? D.roundOver
                           : (gameOverType === 'win' || gameOverType === 'lose');
}

function renderNumberLine() {
  const box = document.getElementById('numLine');
  const svg = document.getElementById('numLineSvg');
  if (!box || !svg) return;
  box.classList.toggle('hidden', !showLine);
  if (!showLine) return;

  const span = Math.max(1, RANGE_MAX - RANGE_MIN);
  // Закрытые ходы на прямой не отмечаем, а залитой точкой обозначаем только
  // настоящий последний ход — если он виден
  const visible = history.slice(-historyVisible())
    .filter(h => !hiddenRow(h.p, h) && !h.timeout);
  const last = currentMove();
  const rings = last ? visible.filter(h => h !== last) : visible;
  let out = '';

  // Сама прямая
  out += '<line x1="' + NL.left + '%" y1="' + NL.axisY + '" x2="' + NL.right + '%" y2="' + NL.axisY +
         '" class="nl-bar" stroke="#3f3482" stroke-width="16" stroke-linecap="round" />';

  // «Легко» в Приключении: где может быть число по последней подсказке
  const hz = typeof hintZones === 'function' ? hintZones() : null;
  if (hz) {
    hz.zones.forEach(([a, b]) => {
      const x1 = nlPos(a), x2 = nlPos(b);
      out += '<rect class="nl-zone" x="' + (x1 - 0.7) + '%" y="' + (NL.axisY - 8) + '" width="' + (x2 - x1 + 1.4) +
             '%" height="16" rx="5" fill="' + hz.color + '" opacity="0.75" />';
    });
  }

  // Подписей помещается столько, сколько позволяет ширина: считаем её по самому
  // длинному числу на прямой, иначе на узком телефоне они наедут друг на друга.
  // На телефоне шрифт крупнее: читать эти числа должен второклассник с рук
  const w = svg.clientWidth || 320;
  const fs = w < 520 ? 13 : 12;
  const labelPx = Math.max(formatNum(RANGE_MIN).length, formatNum(RANGE_MAX).length) * fs * 0.62 + 9;
  // Считаем по той длине, что прямая занимает на самом деле, а не по всей ширине
  const labelRoom = w * (NL.right - NL.left) / 100;
  const labelStep = nlStep(span, Math.max(2, Math.floor(labelRoom / labelPx)));
  const tickStep = nlStep(span, 20);

  for (let v = Math.ceil(RANGE_MIN / tickStep) * tickStep; v <= RANGE_MAX; v += tickStep) {
    if (v === 0 && RANGE_MIN < 0) continue;       // ноль рисуется отдельно и ярче
    out += nlTick(v, NL.axisY + 9, NL.axisY + 12, 'rgb(var(--ink) / 0.22)', 1.5);
  }

  for (let v = Math.ceil(RANGE_MIN / labelStep) * labelStep; v <= RANGE_MAX; v += labelStep) {
    if (v === 0 && RANGE_MIN < 0) continue;
    const p = nlPos(v);
    // Пропускаем только те, что правда налезли бы на подписи границ: по
    // настоящей ширине обеих подписей (а не самой длинной), с зазором 6 px.
    // Так «5» рядом с «1» на прямой 1–50 остаётся
    const txt = n => formatNum(n).length * fs * 0.62;
    const roomPx = (a, b) => (txt(a) + txt(b)) / 2 + 6;
    if (Math.abs(p - NL.left) * w / 100 < roomPx(v, RANGE_MIN) || Math.abs(p - NL.right) * w / 100 < roomPx(v, RANGE_MAX)) continue;
    out += nlTick(v, NL.axisY + 9, NL.axisY + 14, 'rgb(var(--ink) / 0.35)', 1.5);
    out += nlText(p, NL.baseY, 'middle', fs, 'rgb(var(--ink) / 0.72)', 800, formatNum(v));
  }

  // Ноль отмечаем отдельно — ради него всё и затевалось
  if (RANGE_MIN < 0 && RANGE_MAX > 0) {
    out += nlTick(0, NL.axisY - 8, NL.axisY + 14, 'rgb(var(--ink) / 0.55)', 1.5);
    out += nlText(nlPos(0), NL.baseY, 'middle', fs, 'rgb(var(--ink) / 0.75)', 700, '0');
  }

  // Границы диапазона. Их подписи тоже по центру деления, как у остальных:
  // так соседнее число не приходится выбрасывать из-за мнимого наложения
  [RANGE_MIN, RANGE_MAX].forEach(v => {
    out += nlText(nlPos(v), NL.baseY, 'middle', fs, 'rgb(var(--ink) / 0.72)', 800, formatNum(v));
  });

  // Раунд кончился — число больше не тайна. Словами его и так называют, но на
  // прямой видно то, чего в словах нет: насколько мимо прошли догадки и с
  // какой стороны. Ради этого прямая и нужна
  const revealed = roundOver();

  // Прошлые догадки — кружками поменьше, текущая — крупным. После раскрытия
  // залитая точка снимается: ярким на прямой остаётся только ответ
  (revealed ? visible : rings).forEach(h => {
    // Прошлые — цветом своего ответа: видно, где было теплее
    out += '<circle class="nl-past" cx="' + nlPos(h.guess) + '%" cy="' + NL.axisY + '" r="5" fill="' +
           (isHit(h) ? BULLSEYE_TIER.color : h.meta.color) + '" stroke="#fff" stroke-width="1.5" />';
  });

  // Новый ход или нет — видно по ключу. Двигаем точку только на новом ходе:
  // так глаз сам замечает, в какую сторону игрок сдвинулся и насколько
  const animKey = history.length + '|' + (last ? last.guess : '-') + '|' + revealed +
                  '|' + RANGE_MIN + '|' + RANGE_MAX;
  const fresh = animKey !== nlAnim.key && !nlCalm();
  let dotX = null;

  if (last && !revealed) {
    const color = isHit(last) ? BULLSEYE_TIER.color : last.meta.color;
    const p = nlPos(last.guess);
    dotX = p;
    // Ехать есть откуда только со второго хода: первому не от чего отталкиваться
    const from = (fresh && nlAnim.x !== null) ? nlAnim.x : null;
    const move = (from === null) ? '' : nlSlide('cx', from, p);
    out += '<circle cx="' + p + '%" cy="' + NL.axisY + '" r="8" class="nl-last" fill="' + color + '" stroke="#fff" stroke-width="2.5">' + (move || (fresh ? nlFade() : '')) + '</circle>';
    // у самого края подпись разворачиваем внутрь, иначе она уезжает за карточку
    const anchor = p < 12 ? 'start' : (p > 88 ? 'end' : 'middle');
    const label = nlText(p, 15, anchor, fs + 5, '#fff', 900, formatNum(last.guess)).replace('<text', '<text class="nl-last-label"');
    // Подпись едет вместе со своей точкой, иначе число отрывается от неё
    out += (from === null) ? label
                           : label.replace('</text>', nlSlide('x', from, p) + '</text>');
  }

  // Тренировка: где ещё может быть число — подсвеченные отрезки на прямой
  const known = knownCandidates();
  if (known && !revealed) {
    knownRuns(known).forEach(([a, b]) => {
      const x1 = nlPos(a), x2 = nlPos(b);
      out += '<rect class="nl-known" x="' + (x1 - 0.6) + '%" y="' + (NL.axisY - 5) + '" width="' + Math.max(1.2, x2 - x1 + 1.2) +
             '%" height="10" rx="5" />';
    });
  }

  // Бонусы на прямой: взятые — значком на своём числе, «рядом что-то есть» —
  // мерцающий участок вокруг хода
  if (mode === 'duel' && bonusMode && !revealed) {
    if (D.nearBonus && last) {
      const r = bonusNearRadius();
      const x1 = nlPos(Math.max(RANGE_MIN, last.guess - r)), x2 = nlPos(Math.min(RANGE_MAX, last.guess + r));
      out += '<rect class="nl-near" x="' + x1 + '%" y="' + (NL.axisY - 6) + '" width="' + Math.max(1, x2 - x1) +
             '%" height="12" rx="6" />';
    }
    // Метка — только у хода, который игрок сейчас видит: под туманом,
    // слепотой или короткой памятью она выдала бы закрытый ход. У последнего
    // хода метки нет — о нём говорит строка бонуса, а над точкой подпись числа
    const seen = new Set(visible.filter(h => h !== last).map(h => h.guess));
    (D.bonuses || []).filter(b => b.taken && seen.has(b.value)).forEach(b => {
      const x = nlPos(b.value);
      out += BONUS_ART.indexOf(b.type) >= 0
        ? '<svg class="nl-bonus" x="' + x + '%" y="' + (NL.axisY - 19) + '" overflow="visible">' +
          '<image href="icons/b-' + b.type + '.webp" x="-7" y="0" width="14" height="14" /></svg>'
        : '<text class="nl-bonus" x="' + x + '%" y="' + (NL.axisY - 8) + '" text-anchor="middle" font-size="11">' +
          (BONUS_ICON[b.type] || '🎁') + '</text>';
    });
  }

  if (revealed) {
    const p = nlPos(secret);
    const color = BULLSEYE_TIER.color;
    out += nlTick(secret, NL.axisY - 12, NL.axisY + 12, color, 2);
    out += '<circle cx="' + p + '%" cy="' + NL.axisY + '" r="8" class="nl-secret" fill="' + color +
           '" stroke="#fff" stroke-width="2.5">' + (fresh ? nlFade() : '') + '</circle>';
    const anchor = p < 12 ? 'start' : (p > 88 ? 'end' : 'middle');
    out += nlText(p, 14, anchor, fs + 5, color, 900, formatNum(secret));
  }

  if (animKey !== nlAnim.key) nlAnim = { key: animKey, x: dotX };

  const still = out.replace(/<animate [^>]*\/>/g, '');
  if (!fresh && still === nlDrawn && svg.firstChild) return;
  nlDrawn = still;
  svg.innerHTML = out;
  nlPlay(svg);
}

// ---------- что известно (тренировка) ----------
// Числа, которые ещё сходятся со всеми подсказками. Только в тренировке: в
// игре против соперника это было бы подсказкой за него
let knownOn = false;
try { knownOn = localStorage.getItem('hc_known') === '1'; } catch (e) {}
function toggleKnown() {
  knownOn = !knownOn;
  try { localStorage.setItem('hc_known', knownOn ? '1' : '0'); } catch (e) {}
  renderAll();
}
function knownCandidates() {
  if (mode !== 'solo' || (!knownOn && !(drill && drill.known)) || !history.length) return null;
  const bands = reviewBands(FEEDBACK_META);
  const cand = new Uint8Array(RANGE_MAX - RANGE_MIN + 1).fill(1);
  history.forEach(h => narrow(cand, RANGE_MIN, bands, h.guess, h.meta.labelIndex));
  return cand;
}
function knownRuns(cand) {
  const runs = [];
  let a = null;
  for (let i = 0; i <= cand.length; i++) {
    if (i < cand.length && cand[i]) { if (a === null) a = i; }
    else if (a !== null) { runs.push([a + RANGE_MIN, i - 1 + RANGE_MIN]); a = null; }
  }
  return runs;
}
function renderKnownLine() {
  const el = document.getElementById('knownLine');
  if (!el) return;
  const cand = knownCandidates();
  const show = !!cand && !gameOver;
  el.classList.toggle('hidden', !show);
  if (!show) return;
  const n = cand.reduce((a, c) => a + c, 0);
  const runs = knownRuns(cand);
  const T = t().train;
  const parts = runs.slice(0, 3).map(([a, b]) => a === b ? formatNum(a) : formatNum(a) + '…' + formatNum(b));
  el.innerHTML = '🔍 ' + escapeHtml(T.left.replace('{n}', withPlural(n, T.numForms))) +
    (n > 1 ? colon() + '<b>' + escapeHtml(parts.join(T.or)) + (runs.length > 3 ? '…' : '') + '</b>' : '');
}

// Партия с человеком ещё не началась: ждём соперника или идёт отсчёт 3-2-1.
// Отменённая — тоже не игра: соперник так и не пришёл
function onlineHold() {
  if (!online) return null;
  if (online.status === 'expired') return 'gone';
  if (online.lobby) return 'lobby';
  if (online.startsAt && online.startsAt > Date.now()) return 'count';
  return null;
}

function secsTo(at) { return Math.max(0, Math.ceil((at - Date.now()) / 1000)); }

function holdText() {
  const L = t().online;
  const other = escapeHtml(D.names[1 - online.seat]);
  const hold = onlineHold();
  if (hold === 'gone') return L.lobbyGone.replace('{name}', other);
  if (hold === 'count') return L.startsIn.replace('{n}', secsTo(online.startsAt));
  let text = L.waitFor.replace('{name}', other);
  if (online.lobbyEndsAt) {
    const left = secsTo(online.lobbyEndsAt);
    text += ' · ' + L.lobbyCancel.replace('{t}', Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'));
  }
  return text;
}

function renderStatus() {
  const L = t();
  const duel = mode === 'duel';
  const attempts = document.getElementById('attemptsLabel');
  const banner = document.getElementById('turnBanner');
  const confirmed = document.getElementById('tConfirmed');

  // «Число загадано ✓» ничего не сообщало: число загадано всегда. Место
  // остаётся пустым, если сказать нечего, — и строка не переносится
  if (duel) {
    // В Приключении — где идёт бой
    confirmed.textContent = vsBot && vsBot.adv ? advWorldName(vsBot.adv.w) : '';
    attempts.textContent = L.roundLabel.replace('{n}', D.round);
    attempts.className = 'attempts';
    const hold = onlineHold();
    if (hold) {
      banner.classList.remove('hidden');
      banner.innerHTML = holdText();
      banner.classList.toggle('count', hold === 'count');
      banner.style.borderColor = 'rgb(var(--ink) / 0.25)';
      banner.style.background = 'rgb(var(--ink) / 0.06)';
      banner.style.color = '';
    } else if (D.roundOver || !D.armed) { banner.classList.add('hidden'); }
    else {
      // Чей ход, видно по ярлыку на плашке игрока. Полоса остаётся только
      // для жетона: что ход будет двойным, иначе нигде не написано
      banner.classList.remove('count');
      banner.classList.remove('hidden');
      banner.textContent = L.tokenArmed;
      banner.style.borderColor = P_COLORS[D.cur];
      banner.style.background = 'rgb(var(--ink) / 0.06)';
      banner.style.color = P_COLORS[D.cur];
    }
    renderTurnTags();
    document.getElementById('attBar').classList.add('hidden');
    document.getElementById('finalBox').classList.add('hidden');
    document.getElementById('guessSection').classList.toggle('hidden',
      D.roundOver || !!forcedTurn() || (online && (D.cur !== online.seat || !!onlineHold())));
  } else {
    banner.classList.add('hidden');
    renderTurnTags();
    // Партия кончилась — «осталось попыток» уже ничего не значит и читается
    // как ошибка. На этом месте полезно то, что игрок и так хочет знать:
    // за сколько ходов вышло
    const over = roundOver();
    const left = MAX_GUESSES - history.length;
    attempts.textContent = over ? withPlural(movesUsed, L.moveForms)
                                : L.attemptsLeft.replace('{n}', left).replace('{m}', MAX_GUESSES);
    attempts.className = 'attempts' + (!over && left <= 3 ? ' low' : '');
    const bar = document.getElementById('attBar');
    bar.classList.toggle('hidden', over || mode === 'run');
    bar.classList.toggle('low', left <= 3);
    document.getElementById('attFill').style.width = Math.round(100 * left / MAX_GUESSES) + '%';
    document.getElementById('finalBox').classList.toggle('hidden', mode === 'run' || gameOverType !== 'lose_waiting');
    document.getElementById('guessSection').classList.toggle('hidden', gameOver || runStaged());

    if (mode === 'run') {
      const best = runBest();
      confirmed.innerHTML = L.run.round.replace('{n}', '<strong>' + RUN.round + '</strong>') + '&nbsp;&nbsp;' +
                            L.run.score + '<strong>' + RUN.totalScore + '</strong>' +
                            (best ? '&nbsp;&nbsp;<span class="own-best">' + L.run.best +
                                    formatNum(best) + '</span>' : '');
    } else {
      const rec = getRecord(RANGE_MAX);
      // Партия кончилась — рекорд рядом с числом ходов, отдельная строка не нужна
      if (over) {
        confirmed.innerHTML = '';
        if (rec !== null) attempts.textContent += ' · ' + L.recordShort.replace('{n}', rec);
      } else {
        confirmed.innerHTML = (rec === null) ? '' : (L.recordLabel + '<strong>' + rec + '</strong>');
      }
    }
  }
}

// Ярлык над плашкой того, кто ходит. «Ходит: Максим», когда Максим — это
// вы, читается странно: свой ход — «Ваш ход»
function renderTurnTags() {
  const L = t();
  const show = mode === 'duel' && !D.roundOver && !onlineHold();
  const mineNow = online ? D.cur === online.seat : (vsBot && D.cur === 0);
  for (let p = 0; p < 2; p++) {
    const tag = document.getElementById('pturn' + p);
    const on = show && D.cur === p;
    tag.classList.toggle('hidden', !on);
    tag.textContent = on ? (mineNow ? L.yourTurnNow : L.turnTag) : '';
    tag.style.background = P_COLORS[p];
    document.getElementById('pcard' + p).style.setProperty('--pc', P_COLORS[p]);
  }
}

function renderResult() {
  const box = document.getElementById('resultBox');
  const L = t();
  box.innerHTML = '';

  // В Испытании итогов внутри раунда нет: победа сразу ведёт
  // в следующий раунд, проигрыш — на экран с результатом всей игры
  if (mode === 'run') { box.classList.add('hidden'); return; }

  if (mode === 'duel') {
    if (!D.roundOver) { box.classList.add('hidden'); return; }
    const w = D.roundWinner;
    // Своя победа — «Вы выиграли», а не своё же имя в третьем лице
    const meWon = online ? w === online.seat : (vsBot && w === 0);
    // Проиграл сам — спокойный экран: зелёная рамка с кубком была похожа на победу
    const meLost = (!!online || !!vsBot) && !meWon;
    box.className = 'result-box ' + (meLost ? 'result-lose' : D.matchOver ? 'result-win' : 'result-round');

    const title = document.createElement('div');
    title.className = 'r-title';
    title.style.color = D.matchOver && !meLost ? P_COLORS[w] : '';
    const icon = document.createElement('span');
    icon.className = 'r-icon';
    icon.textContent = meLost ? '🎯' : D.matchOver ? '🏆' : '🎯';
    if (!meLost) title.appendChild(icon);
    title.appendChild(document.createTextNode(meWon ? (D.matchOver ? L.youWinMatch : L.youWinRound)
      : D.names[w] + (D.matchOver ? L.matchWin : L.roundWin)));

    // Сетка из трёх колонок: имя стоит ровно над своим счётом
    const score = document.createElement('div');
    score.className = 'r-score';
    score.innerHTML =
      '<div class="rs-name" style="color:' + P_COLORS[0] + '">' + escapeHtml(D.names[0]) + '</div>' +
      '<div></div>' +
      '<div class="rs-name" style="color:' + P_COLORS[1] + '">' + escapeHtml(D.names[1]) + '</div>' +
      '<div class="rs-num" style="color:' + P_COLORS[0] + '">' + D.wins[0] + '</div>' +
      '<div class="r-vs">:</div>' +
      '<div class="rs-num" style="color:' + P_COLORS[1] + '">' + D.wins[1] + '</div>';

    const secretLine = document.createElement('div');
    secretLine.className = 'r-secret';
    secretLine.textContent = L.secretWas + secret;

    // «До числа оставалось 4»: проигрыш — это почти получилось, а не «не смог»
    let closeLine = null;
    const near = meLost ? closestOwn() : null;
    if (near && near.d > 0 && !(online && online.forfeitBy !== null && online.forfeitBy !== undefined)) {
      closeLine = document.createElement('div');
      closeLine.className = 'r-close';
      closeLine.innerHTML = escapeHtml(L.stage.closest).replace('{g}', '<b>' + formatNum(near.guess) + '</b>').replace('{d}', '<b>' + formatNum(near.d) + '</b>');
    }

    // Точность обоих — и нажатие открывает разбор раунда
    // Онлайн разбор — после всей партии: ходы всех раундов база отдаёт
    // только когда партия закончена
    if (online && D.matchOver) loadOnlineReview();
    const drv = currentReview();
    let reviewBtn = null;
    if (drv) {
      reviewBtn = document.createElement('button');
      reviewBtn.className = 'r-review';
      reviewBtn.id = 'reviewBtn';
      // Точность — только у того, у кого она есть: «Максим —» читается как ошибка
      const parts = [0, 1].filter(i => drv.accuracy[i] !== null)
        .map(i => D.names[i] + ' ' + drv.accuracy[i] + '%');
      reviewBtn.textContent = '📊 ' + (parts.length ? parts.join(' · ') + ' · ' + L.review.open
        : (online ? L.review.title : L.review.titleRound));
      reviewBtn.onclick = openReview;
    }

    // Партия с другом кончается двумя способами, и второй надо назвать
    // словами: иначе победа «из ничего» выглядит ошибкой
    let forfeitLine = null;
    if (online && online.forfeitBy !== null && online.forfeitBy !== undefined) {
      forfeitLine = document.createElement('div');
      forfeitLine.className = 'r-forfeit';
      forfeitLine.textContent = online.forfeitBy === online.seat
        ? L.online.rkLeftYou
        : L.online.rkLeftThem.replace('{name}', D.names[online.forfeitBy]);
    }

    const actions = document.createElement('div');
    actions.className = 'r-actions';
    if (D.matchOver && vsBot && vsBot.adv) {
      // Приключение: дальше по карте, ещё раз или на карту
      actions.innerHTML = advActionsHtml();
    } else if (D.matchOver) {
      // Онлайн-матч переиграть на месте нельзя: новый — это новый вызов
      // Реванш зовёт того же соперника на тех же условиях. Пока приглашение
      // не отправлено — кнопка; после — строка о том, что оно ушло
      actions.innerHTML = online
        ? ((online.rematchSent || online.rematchDeclined ? '' :
            '<button class="btn" onclick="offerRematch()">' +
              (online.rematchOffer ? L.online.rematchAccept : L.online.rematch) + '</button>') +
           '<button class="btn-ghost" onclick="backToOnline()">' + L.toMenu + '</button>')
        : '<button class="btn" onclick="newMatch()">' + L.newMatch + '</button>' +
          '<button class="btn-ghost" onclick="quitToMenu()">' + L.toMenu + '</button>';
    } else if (online) {
      // С человеком: «Готов». Раунд начнётся, когда готовы оба или выйдет время
      const mine = online.ready[online.seat];
      actions.innerHTML = mine
        ? '<button class="btn" disabled>' + L.online.readyWait.replace('{name}', escapeHtml(D.names[1 - online.seat])) + '</button>'
        : '<button class="btn" onclick="nextRound()">' + L.online.readyBtn + '</button>';
    } else {
      actions.innerHTML = '<button class="btn" onclick="nextRound()">' + L.nextRound + '</button>';
    }
    let nextLine = null;
    if (online && !D.matchOver && online.nextAt) {
      nextLine = document.createElement('div');
      nextLine.className = 'r-next';
      nextLine.id = 'rNext';
      nextLine.innerHTML = nextLineText();
    }
    // Причина стоит сразу под заголовком: иначе «выигрывает игру» рядом со
    // счётом 0:0 читается как ошибка, а не как сдача соперника
    let sentLine = null;
    const rematchText = !online ? ''
      : online.rematchDeclined ? L.online.rematchNo
      : online.rematchSent ? L.online.rematchSent.replace('{name}', online.rematchSent)
      : online.rematchOffer ? L.online.rematchAsk.replace('{name}', D.names[1 - online.seat]) : '';
    if (rematchText) {
      sentLine = document.createElement('div');
      sentLine.className = 'r-forfeit' + (online.rematchOffer ? ' r-offer' : '');
      sentLine.textContent = rematchText;
    }

    const meGotStars = D.matchOver && meWon && vsBot && vsBot.adv ? advStarsBig() : null;
    if (meGotStars) box.appendChild(meGotStars);
    box.appendChild(title);
    if (closeLine) box.appendChild(closeLine);
    const advLine = (D.matchOver && vsBot && vsBot.adv) ? advResultLine() : null;
    if (advLine) box.appendChild(advLine);
    if (forfeitLine) box.appendChild(forfeitLine);
    box.appendChild(score);
    box.appendChild(secretLine);
    if (reviewBtn) box.appendChild(reviewBtn);
    if (sentLine) box.appendChild(sentLine);
    box.appendChild(actions);
    if (nextLine) box.appendChild(nextLine);
    box.classList.remove('hidden');
    duelCelebrate();
    return;
  }

  if (gameOverType === 'win' || gameOverType === 'lose') {
    box.className = 'result-box ' + (gameOverType === 'win' ? 'result-win' : 'result-lose');
    const title = document.createElement('div');
    title.className = 'r-title';
    title.textContent = gameOverType === 'win' ? L.resultWin : (L.resultLose + secret);
    box.appendChild(title);
    const near = gameOverType === 'lose' ? closestOwn() : null;
    if (near && near.d > 0) {
      const c = document.createElement('div');
      c.className = 'r-close';
      c.innerHTML = escapeHtml(L.stage.closest).replace('{g}', '<b>' + formatNum(near.guess) + '</b>').replace('{d}', '<b>' + formatNum(near.d) + '</b>');
      box.appendChild(c);
    }

    if (gameOverType === 'win' && lastWinIsRecord) {
      const rec = document.createElement('div');
      rec.className = 'r-newrec r-pop';
      rec.textContent = L.newRecord;
      box.appendChild(rec);
    }
    // Салют один раз на партию: ключ — сама история ходов этой партии.
    // Только на доске: перерисовки в меню и настройках салют не запускают
    if (gameOverType === 'win' && screen === 'game') {
      celebrate(history, lastWinIsRecord ? ['🏆', '⭐', '✨', '🎉'] : ['🎉', '✨', '⭐'], lastWinIsRecord);
    } else if (gameOverType === 'lose' && screen === 'game' && typeof gamePetOutcome === 'function') {
      gamePetOutcome(history, false);
    }

    // Точность партии сразу в итогах; нажатие открывает разбор ходов
    const rv = mode === 'solo' ? currentReview() : null;
    if (rv) {
      const btn = document.createElement('button');
      btn.className = 'r-review';
      btn.id = 'reviewBtn';
      btn.textContent = '📊 ' + L.review.accuracy + ' ' + rv.accuracy + '% · ' + L.review.open;
      btn.onclick = openReview;
      box.appendChild(btn);
    }

    const actions = document.createElement('div');
    actions.className = 'r-actions';
    actions.innerHTML = '<button class="btn" onclick="resetSolo()">' + L.newGame + '</button>' +
                        '<button class="btn-ghost" onclick="quitToMenu()">' + L.toMenu + '</button>';
    box.appendChild(actions);

    box.classList.remove('hidden');
  } else {
    box.classList.add('hidden');
  }
}

function renderPlayers() {
  const L = t();
  for (let p = 0; p < 2; p++) {
    const card = document.getElementById('pcard' + p);
    card.style.borderColor = P_COLORS[p];
    card.classList.toggle('active', D.cur === p && !D.roundOver);

    const nameEl = document.getElementById('pname' + p);
    // У бота вместо точки — его зверь: в имени эмодзи зверя больше нет
    const bot = (vsBot && p === 1) ? vsBot.bot : null;
    const mark = bot && iconArt(bot.icon, 0)
      ? '<span class="p-bot" style="background:' + bot.color + '">' + iconArt(bot.icon, 0) + '</span>'
      : '<span class="p-dot" style="background:' + P_COLORS[p] + ';color:' + P_COLORS[p] + '"></span>';
    // Онлайн — титул под именем: свой и соперника (миграция 053)
    let title = '';
    if (online && online.rawNames && typeof onlineInfo !== 'undefined') {
      const raw = online.rawNames[p];
      const code = raw === myName() ? (onlineInfo && onlineInfo.title) : (avatarCache[raw] || {}).title;
      if (code && t().pass.titles[code]) title = '<small class="p-title">' + escapeHtml(t().pass.titles[code]) + '</small>';
    }
    // Имя — своим блоком: длинное («Черепаха Путешественница») сокращается
    // многоточием и не сплющивает портрет рядом
    card.classList.toggle('has-title', !!title);
    nameEl.innerHTML = mark + '<span class="p-nm">' + escapeHtml(D.names[p]) + '</span>' + title;

    // Счёт побед — числом «1/3» с кубком: кружочки ○○○ читались как непонятный узор
    const pipsEl = document.getElementById('ppips' + p);
    pipsEl.textContent = '🏆 ' + D.wins[p] + '/' + D.winsNeeded;
    pipsEl.style.color = P_COLORS[p];
    pipsEl.dataset.tk = D.tokens[p] > 0 && !D.roundOver ? '⚡' + D.tokens[p] : '';

    const btn = document.getElementById('ptoken' + p);
    const isArmedByMe = D.armed && D.cur === p;
    const canArm = !D.armed && D.tokens[p] > 0;
    // Пока ждём соперника и идёт отсчёт, партии ещё нет — и жетона тоже
    const canUse = !D.roundOver && !D.matchOver && D.cur === p && (isArmedByMe || canArm) && !onlineHold();
    btn.disabled = !canUse;
    btn.classList.toggle('armed', isArmedByMe);
    const count = D.tokens[p] > 1 ? ' ×' + D.tokens[p] : '';
    // На кнопке — коротко: длинная подпись переносилась на две строки и
    // наезжала на счёт и значки помех. Полностью сказано в полосе над доской
    if (D.tokenSeen && D.tokens[p] > 0) D.tokenSeen[p] = true;
    const never = !online && D.tokenSeen && !D.tokenSeen[p];
    btn.textContent = (D.armed && D.cur === p) ? L.tokenOn
                      : (D.tokens[p] === 0 ? (never ? L.tokenNone : L.tokenSpent) : L.tokenBtn + count);

    // Что на игроке висит — значками, с полными названиями по наведению
    const flags = [[D.fog[p], bonusArtHtml('fog', '🙈'), L.bonusNames.fog],
                   [D.blind[p], bonusArtHtml('blind', '🌫️'), L.bonusNames.blind],
                   [D.autoLava[p], '💫', L.bonusNames.lava],
                   [D.skip[p] && !(D.frozen && D.frozen[p]), bonusArtHtml('skip', '⏭'), L.bonusNames.skip],
                   [D.frozen && D.frozen[p], '🧊', L.bonusNames.freeze],
                   [D.shortMemory[p], bonusArtHtml('memory', '🧠'), L.bonusNames.memory],
                   [D.shield && D.shield[p], '🛡️', L.bonusNames.shield],
                   [D.mirror && D.mirror[p], '🪞', L.bonusNames.mirror]].filter(f => f[0]);
    // Знание из бонусов: своё — словами, чужое — только значком. В онлайне
    // сервер присылает только своё (миграция 057)
    const know = knowText(p);
    const mineView = p === viewerSeat();
    const knowHtml = know.length
      ? (mineView ? know.map(k => '<span class="k-chip">' + escapeHtml(k) + '</span>').join('')
                  : '<span class="k-chip">🩻 ?</span>')
      : '';
    const eff = document.getElementById('peff' + p);
    eff.innerHTML = flags.map(f => f[1]).join('') + knowHtml;
    eff.title = flags.map(f => f[2]).concat(mineView ? know : []).join(', ');
  }
}

function renderHistory() {
  const section = document.getElementById('historySection');
  const list = document.getElementById('historyList');
  if (history.length === 0) { section.classList.add('hidden'); list.innerHTML = ''; return; }
  section.classList.remove('hidden');
  // Список собирается заново во временном блоке и меняется, только если
  // что-то правда изменилось. В игре с другом всё перерисовывается на каждом
  // опросе (раз в 2 с), и последний ход каждый раз заново «выпрыгивал»
  const out = document.createElement('div');

  // Оценки ходов — только в разборе после партии: во время игры они отвлекают
  // от главного — горячо или холодно

  // Видны только последние ходы: остальное игрок держит в голове. Номера
  // остаются настоящими, поэтому пропуск виден и без пояснений
  history.slice(-historyVisible()).reverse().forEach((h, i) => {
    const realIndex = history.length - i;
    const item = document.createElement('div');
    item.className = 'history-item';
    const masked = hiddenRow(h.p, h);
    const accent = masked ? 'rgb(var(--ink) / 0.2)'
                          : ((h.p === null || h.p === undefined) ? h.meta.color : P_COLORS[h.p]);
    item.style.borderTopColor = accent;
    const who = (h.p === null || h.p === undefined)
      ? ''
      : '<span class="h-who" style="color:' + P_COLORS[h.p] + '">' + escapeHtml(D.names[h.p]) + '</span>';
    item.innerHTML = h.timeout
      ? '<span class="h-num">#' + realIndex + '</span>' + who +
        '<span class="h-guess h-masked">—</span>' +
        '<span class="h-label h-masked">\u23f1\ufe0f ' + t().online.timedOut + '</span>'
      : masked
      ? '<span class="h-num">#' + realIndex + '</span>' + who +
        '<span class="h-guess h-masked">•••</span><span class="h-label h-masked">🙈</span>'
      : '<span class="h-num">#' + realIndex + '</span>' + who +
        '<span class="h-guess">' + h.guess + '</span>' +
        '<span class="h-label" style="color:' + h.meta.color + '">' + getFbHtml(h.meta) + '</span>';
    out.appendChild(item);
  });
  if (out.innerHTML !== list.innerHTML) list.replaceChildren(...out.childNodes);
}

// ================= РАЗБОР ПАРТИИ =================
// Как на chess.com: после партии каждый ход получает оценку, и видно, какой
// ход был лучшим. Считается точно, перебором: диапазоны не больше 2001
// числа, и для каждого возможного хода считаем, сколько информации он даёт.
//
// После каждого ответа («горячо», «холодно»…) часть чисел становится
// невозможной. Ход тем лучше, чем ровнее он делит оставшиеся числа по
// поясам: тогда любой ответ отсекает много. Мера — энтропия в битах
// (ожидаемое число «да/нет», которое даёт ход). Оценка — доля от лучшего
// возможного хода в этой же позиции
const GRADES = ['brilliant', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder'];
const GRADE_ICON = { brilliant: '!!', best: '★', excellent: '👍', good: '✓',
                     inaccuracy: '?!', mistake: '?', blunder: '??', hit: '🎯', forced: '🌋', limited: '🙈' };
const GRADE_COLOR = { brilliant: '#1baca6', best: '#81b64c', excellent: '#81b64c', good: '#95b776',
                      inaccuracy: '#f7c631', mistake: '#ffa459', blunder: '#fa412d', hit: '#4ade80',
                      forced: 'rgb(var(--ink) / 0.25)', limited: 'rgb(var(--ink) / 0.25)' };
// Пороги доли от лучшего хода. Блестящий — лучший ход (кроме первого),
// который не совпадает с «очевидной серединой»: его нашёл тот, кто понимает
// пояса, а не просто делит отрезок пополам
const GRADE_LIMITS = [['excellent', 0.9], ['good', 0.75], ['inaccuracy', 0.5], ['mistake', 0.2]];
const BEST_EPS = 1e-6;

// Пояса расстояний: от «очень холодно» (0) до «лава» (7); «в точку» — 8.
// У самого холодного пояса верхней границы нет: в «морозе и жаре»
// расстояние бывает больше диапазона
function reviewBands(meta) {
  return meta.filter(m => m.labelIndex < 8)
    .map(m => ({ lo: m.min, hi: m.labelIndex === 0 ? Infinity : m.max, idx: m.labelIndex }));
}

function bandOf(d, bands) {
  if (d === 0) return 8;
  const b = bands.find(x => d >= x.lo && d <= x.hi);
  return b ? b.idx : 0;
}

// Информационная сторона позиции: сколько бит даёт каждый возможный ход.
// Общая для тренировки, дуэли и (позже) бота
function infoScan(cand, min, max, bands) {
  const N = max - min + 1;
  const P = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) P[i + 1] = P[i] + cand[i];
  const total = P[N];
  const count = (a, b) => {
    const ia = Math.max(a, min) - min, ib = Math.min(b, max) - min;
    return ia > ib ? 0 : P[ib + 1] - P[ia];
  };
  const H = x => {
    let h = 0;
    const add = c => { if (c > 0) { const p = c / total; h -= p * Math.log2(p); } };
    add(x >= min && x <= max ? cand[x - min] : 0);
    for (const b of bands) add(count(x - b.hi, x - b.lo) + count(x + b.lo, x + b.hi));
    return h;
  };
  let hBest = -1;
  const hs = new Float64Array(N);
  for (let x = min; x <= max; x++) {
    const h = H(x);
    hs[x - min] = h;
    if (h > hBest) hBest = h;
  }
  // Лучших ходов бывает несколько. Сначала — те, что могут сразу попасть
  // в загаданное (когда осталось одно число, информации не даёт ни один
  // ход, и лучший — само это число), потом — ближайший к сделанному
  const pickBest = g => {
    let best = null;
    for (let x = min; x <= max; x++) {
      if (hs[x - min] < hBest - BEST_EPS) continue;
      if (best === null) { best = x; continue; }
      const cx = cand[x - min], cb = cand[best - min];
      if (cx !== cb ? cx > cb : Math.abs(x - g) < Math.abs(best - g)) best = x;
    }
    return best;
  };
  return { total, H, hBest, pickBest };
}

// Оценка по доле от лучшего; «блестяще» — лучший ход (не первый), который не
// совпадает с очевидной серединой
function gradeOf(r, isFirst, total, midRatio, isMid) {
  if (r >= 1 - BEST_EPS) {
    return (!isFirst && total >= 6 && midRatio < 0.97 && !isMid) ? 'brilliant' : 'best';
  }
  for (const [name, lim] of GRADE_LIMITS) { if (r >= lim) return name; }
  return 'blunder';
}

// Процент качества хода. 100% — только у лучшего: «Отлично 100%» рядом
// с «Лучший 100%» сбивало бы с толку, поэтому не лучший ход — не выше 99%
function movePct(r) {
  return Math.min(99, Math.round(r * 100));
}

function hullMid(cand, min) {
  return Math.round((cand.indexOf(1) + cand.lastIndexOf(1)) / 2) + min;
}

function narrow(cand, min, bands, g, labelIndex) {
  for (let i = 0; i < cand.length; i++) {
    if (cand[i] && bandOf(Math.abs(g - (i + min)), bands) !== labelIndex) cand[i] = 0;
  }
}

// moves — [{ guess, labelIndex }] по порядку; final — последняя догадка или null
function analyseGame(moves, min, max, meta, final) {
  const N = max - min + 1;
  const bands = reviewBands(meta);
  const cand = new Uint8Array(N).fill(1);
  const out = [];
  const steps = moves.map(m => ({ guess: m.guess, labelIndex: m.labelIndex, final: false }));
  if (final !== null && final !== undefined) steps.push({ guess: final, labelIndex: null, final: true });

  for (const step of steps) {
    const g = step.guess;
    const inCand = g >= min && g <= max && cand[g - min] === 1;
    if (!cand.includes(1)) break;
    let res;
    if (step.final) {
      // Последняя догадка без подсказки: лучший ход — любое из возможных чисел
      const firstCand = cand.indexOf(1) + min;
      res = { guess: g, final: true, grade: inCand ? 'best' : 'blunder', score: inCand ? 100 : 0,
              best: inCand ? g : firstCand };
    } else {
      const scan = infoScan(cand, min, max, bands);
      const best = scan.pickBest(g);
      const r = scan.hBest > 0 ? scan.H(g) / scan.hBest : 0;
      let grade;
      if (step.labelIndex === 8) grade = 'hit';
      else if (scan.total === 1) grade = 'blunder';     // ответ был уже известен
      else {
        const mid = hullMid(cand, min);
        // Первый ход — как дебют в шахматах: лучший первый ход один и тот же
        // для диапазона, его можно просто запомнить. «Блестяще» за него не даём
        grade = gradeOf(r, out.length === 0, scan.total, scan.H(mid) / scan.hBest, g === mid);
      }
      const score = (grade === 'hit' || grade === 'brilliant' || grade === 'best') ? 100 : movePct(r);
      res = { guess: g, final: false, grade, score, best, ratio: r, before: scan.total };
      // Ответ отсекает всё, что с ним не сходится
      narrow(cand, min, bands, g, step.labelIndex);
      res.after = cand.reduce((a, c) => a + c, 0);
    }
    out.push(res);
  }
  const accuracy = out.length ? Math.round(out.reduce((a, m) => a + m.score, 0) / out.length) : 0;
  return { moves: out, accuracy };
}

// ---------- Дуэль ----------
// Оба видят все ходы, поэтому ход, дающий много информации, помогает и
// сопернику. Пока чисел много, угадать сразу почти нельзя, и мера та же, что
// в тренировке, — информация. Когда их осталось DUEL_EXACT и меньше,
// считаем точно: вероятность угадать первым, если дальше оба играют лучше
// всех. Иногда выгоднее рискнуть и назвать число, иногда — не дать
// сопернику подсказку
const DUEL_EXACT = 10;

// Все разные разбиения набора чисел, которые может дать какой-нибудь ход.
// Разбиение меняется, только когда |g − s| переходит границу пояса, поэтому
// достаточно проверить ходы у этих границ
function duelSplits(S, min, max, bands) {
  const edges = [0];
  bands.forEach(b => { edges.push(b.lo); if (b.hi !== Infinity) edges.push(b.hi + 1); });
  const pts = new Set([min, max]);
  S.forEach(s => edges.forEach(e => [s - e, s + e].forEach(v => [v - 1, v, v + 1].forEach(x => {
    if (x >= min && x <= max) pts.add(x);
  }))));
  const seen = new Map();
  for (const g of pts) {
    const sp = splitOf(S, g, bands);
    // «Пас» — ход, который ничего не отсекает и не может попасть: соперник
    // получает ту же позицию. В поиске лучшего хода его нет, иначе два
    // идеальных игрока пасовали бы бесконечно
    if (sp.parts.length === 1 && !sp.parts[0].hit) continue;
    const key = S.map(s => bandOf(Math.abs(g - s), bands)).join(',');
    if (!seen.has(key)) seen.set(key, Object.assign(sp, { g }));
  }
  return [...seen.values()];
}

function splitOf(S, g, bands) {
  const parts = {};
  S.forEach(s => { const k = bandOf(Math.abs(g - s), bands); (parts[k] || (parts[k] = [])).push(s); });
  return { parts: Object.keys(parts).map(k => ({ hit: k === '8', set: parts[k] })) };
}

// Вероятность угадать первым тому, кто ходит сейчас; memo — общий на партию
function duelWin(S, min, max, bands, memo) {
  const key = S.join(',');
  if (memo.has(key)) return memo.get(key);
  let best = 0;
  for (const sp of duelSplits(S, min, max, bands)) {
    const v = duelMoveValue(sp, S.length, false, min, max, bands, memo);
    if (v > best) best = v;
  }
  memo.set(key, best);
  return best;
}

// Ценность хода: попал — выиграл; иначе ходит соперник (или снова я, если
// у меня следующий ход — жетон или пропуск у соперника)
function duelMoveValue(sp, n, sameNext, min, max, bands, memo) {
  let v = 0;
  for (const part of sp.parts) {
    const p = part.set.length / n;
    if (part.hit) { v += p; continue; }
    // Пас: позиция та же, её ценность — уже посчитанная (или считаемая) для S
    const w = duelWin(part.set, min, max, bands, memo);
    v += p * (sameNext ? w : 1 - w);
  }
  return v;
}

// moves — [{ guess, labelIndex, p, forced, limited }] раунда по порядку
function analyseDuel(moves, min, max, meta) {
  const N = max - min + 1;
  const bands = reviewBands(meta);
  const cand = new Uint8Array(N).fill(1);
  const memo = new Map();
  const out = [];
  moves.forEach((m, k) => {
    const g = m.guess;
    const next = moves[k + 1];
    const sameNext = !!next && next.p === m.p;
    let res;
    if (m.forced || m.limited) {
      res = { guess: g, p: m.p, grade: m.forced ? 'forced' : 'limited', score: null, best: null };
    } else if (m.labelIndex === 8) {
      res = { guess: g, p: m.p, grade: 'hit', score: 100, best: g };
    } else {
      const S = [];
      for (let i = 0; i < N; i++) if (cand[i]) S.push(i + min);
      let r, best, midRatio, isMid;
      const mid = hullMid(cand, min);
      if (S.length > DUEL_EXACT) {
        const scan = infoScan(cand, min, max, bands);
        best = scan.pickBest(g);
        r = scan.hBest > 0 ? scan.H(g) / scan.hBest : 0;
        midRatio = scan.hBest > 0 ? scan.H(mid) / scan.hBest : 1;
      } else {
        const splits = duelSplits(S, min, max, bands);
        const valOf = x => duelMoveValue(splitOf(S, x, bands), S.length, sameNext, min, max, bands, memo);
        let vBest = -1;
        splits.forEach(sp => { sp.v = duelMoveValue(sp, S.length, sameNext, min, max, bands, memo); if (sp.v > vBest) vBest = sp.v; });
        // Лучший ход для показа: с лучшей ценностью, попадающий, ближайший.
        // Ценности разбиений уже запомнены, так что перебор всех ходов дешёвый
        best = null;
        for (let x = min; x <= max; x++) {
          if (valOf(x) < vBest - BEST_EPS) continue;
          if (best === null) { best = x; continue; }
          const cx = cand[x - min], cb = cand[best - min];
          if (cx !== cb ? cx > cb : Math.abs(x - g) < Math.abs(best - g)) best = x;
        }
        // Пас бывает выгоднее хода, который дарит сопернику подсказку, —
        // тогда доля больше единицы, и это честно «лучший»
        r = vBest > 0 ? Math.min(1, valOf(g) / vBest) : 0;
        midRatio = vBest > 0 ? valOf(mid) / vBest : 1;
      }
      isMid = g === mid;
      const grade = S.length === 1 ? 'blunder' : gradeOf(r, k === 0, S.length, midRatio, isMid);
      const score = (grade === 'brilliant' || grade === 'best') ? 100 : movePct(r);
      res = { guess: g, p: m.p, grade, score, best, ratio: r };
    }
    narrow(cand, min, bands, g, m.labelIndex);
    out.push(res);
  });
  const acc = p => {
    const own = out.filter(x => x.p === p && x.score !== null);
    return own.length ? Math.round(own.reduce((a, x) => a + x.score, 0) / own.length) : null;
  };
  return { moves: out, accuracy: [acc(0), acc(1)] };
}

// Разбор текущей партии тренировки или раунда игры с другом — только когда
// он закончился. Онлайн — позже
let reviewCache = null;
// ---------- Разбор онлайн-партии ----------
// Ходы всех раундов приходят с сервера после конца партии. Каждый раунд
// разбирается дуэльным движком отдельно, точность — по всем ходам партии
let onlineReview = null;   // { id, data } — data: null, пока не пришло или не вышло

async function loadOnlineReview() {
  if (!online || (onlineReview && onlineReview.id === online.id)) return;
  const id = online.id;
  onlineReview = { id, data: null };
  let res;
  try {
    res = await friendRpc('match_review', { p_match_id: id });
  } catch (e) {
    return;   // старая база без разбора — кнопки просто нет
  }
  if (!online || online.id !== id || !res || !Array.isArray(res.moves)) return;
  onlineReview = { id, data: analyseOnlineMatch(res.moves) };
  renderAll();
}

// Салют в дуэли: с другом на одном телефоне — любому выигранному раунду,
// с ботом и с другом по сети — только своему. Партия — побольше, с фанфарами
function duelCelebrate() {
  if (!D.roundOver) return;
  const mine = online ? online.seat : (vsBot ? 0 : D.roundWinner);
  const key = online ? 'o:' + online.id + ':' + D.round + (D.matchOver ? ':m' : '') : history;
  if (D.roundWinner !== mine) {
    if (typeof gamePetOutcome === 'function') gamePetOutcome(key, false);
    return;
  }
  celebrate(key, ['🎉', '✨', '⭐'], D.matchOver);
}

function analyseOnlineMatch(list) {
  const rounds = [...new Set(list.map(m => m.round))].sort((a, b) => a - b);
  const moves = [];
  const info = [];
  rounds.forEach(r => {
    // Пропуск по времени — не ход: оценивать нечего, но очередь он передал,
    // и это движок видит по тому, кто ходит следующим
    const played = list.filter(m => m.round === r && !m.timeout && m.guess !== null && m.guess !== undefined);
    const hit = played.find(m => m.tier === 8);
    info.push({ round: r, winner: hit ? hit.seat : null });
    if (!played.length) return;
    const rv = analyseDuel(played.map(m => ({ guess: m.guess, labelIndex: m.tier, p: m.seat,
                                              forced: !!m.forced, limited: !!m.limited })),
                           RANGE_MIN, RANGE_MAX, FEEDBACK_META);
    rv.moves.forEach(x => moves.push(Object.assign(x, { round: r })));
  });
  const acc = p => {
    const own = moves.filter(x => x.p === p && x.score !== null);
    return own.length ? Math.round(own.reduce((a, x) => a + x.score, 0) / own.length) : null;
  };
  return { duel: true, match: true, moves, rounds: info, accuracy: [acc(0), acc(1)] };
}

// Разбор — только когда партия (или раунд дуэли) кончилась: во время игры
// оценок нет, чтобы не отвлекать от «горячо / холодно»
function currentReview() {
  if (online) {
    return (D.matchOver && onlineReview && onlineReview.id === online.id) ? onlineReview.data : null;
  }
  if (mode === 'duel' && !online && D.roundOver) {
    const key = 'duel:' + D.round + ':' + history.length + ':' + secret;
    if (reviewCache && reviewCache.key === key) return reviewCache.data;
    const data = analyseDuel(history.map(h => ({ guess: h.guess, labelIndex: h.meta.labelIndex, p: h.p,
                                                 forced: !!h.forced, limited: !!h.limited })),
                             RANGE_MIN, RANGE_MAX, FEEDBACK_META);
    data.duel = true;
    reviewCache = { key, data };
    return data;
  }
  if (mode !== 'solo' || online) return null;
  if (!(gameOverType === 'win' || gameOverType === 'lose')) return null;
  const key = history.length + ':' + finalGuessValue + ':' + secret;
  if (reviewCache && reviewCache.key === key) return reviewCache.data;
  const data = analyseGame(history.map(h => ({ guess: h.guess, labelIndex: h.meta.labelIndex })),
                           RANGE_MIN, RANGE_MAX, FEEDBACK_META, finalGuessValue);
  if (finalGuessValue !== null && finalGuessValue === secret && data.moves.length) {
    data.moves[data.moves.length - 1].grade = 'hit';
  }
  // Сколько ходов хватило бы, если каждый раз ходить лучшим ходом
  data.strong = bestPathLength(secret, RANGE_MIN, RANGE_MAX);
  reviewCache = { key, data };
  return data;
}

function gradeBadge(grade) {
  const b = document.createElement('span');
  b.className = 'gr-badge gr-' + grade;
  b.style.background = GRADE_COLOR[grade];
  b.textContent = GRADE_ICON[grade];
  return b;
}

// «👍 Отлично 92%». У хода без оценки (лава, туман) процента нет
function gradeLine(m, cls) {
  const box = document.createElement('span');
  box.className = cls;
  box.dataset.grade = m.grade;
  const name = document.createElement('span');
  name.className = 'g-name';
  name.style.color = GRADE_COLOR[m.grade];
  name.textContent = t().review.grades[m.grade];
  box.append(gradeBadge(m.grade), name);
  if (m.grade !== 'hit' && m.score !== null && m.score !== undefined) {
    const pct = document.createElement('span');
    pct.className = 'g-pct';
    pct.textContent = m.score + '%';
    box.appendChild(pct);
  }
  return box;
}

function openReview() {
  const rv = currentReview();
  if (!rv) return;
  const L = t();
  document.getElementById('tReviewTitle').textContent = (rv.duel && !rv.match) ? L.review.titleRound : L.review.title;
  const accBox = document.getElementById('rvAcc');
  accBox.innerHTML = '';
  if (rv.duel) {
    // У каждого своя точность — цветом игрока
    [0, 1].forEach(p => {
      const el = document.createElement('span');
      el.className = 'rv-acc-player';
      el.style.color = P_COLORS[p];
      const name = document.createElement('small');
      name.textContent = D.names[p];
      el.append(name, document.createTextNode(rv.accuracy[p] === null ? '—' : rv.accuracy[p] + '%'));
      accBox.appendChild(el);
    });
  } else {
    accBox.textContent = rv.accuracy + '%';
  }
  document.getElementById('tRvAcc').textContent = L.review.accuracy;
  const strong = document.getElementById('rvStrong');
  strong.classList.toggle('hidden', rv.duel || !rv.strong);
  if (!rv.duel && rv.strong) strong.textContent = t().train.strong.replace('{n}', withPlural(rv.strong, t().train.moveForms));
  document.getElementById('tReviewClose').textContent = L.run.done;
  // Сводка: сколько ходов какого класса — только те, что были
  const sum = document.getElementById('rvSum');
  sum.innerHTML = '';
  ['hit', ...GRADES, 'forced', 'limited'].forEach(gr => {
    const n = rv.moves.filter(m => m.grade === gr).length;
    if (!n) return;
    const chip = document.createElement('span');
    chip.className = 'rv-chip';
    chip.dataset.grade = gr;
    chip.appendChild(gradeBadge(gr));
    chip.appendChild(document.createTextNode(' ' + n));
    chip.title = L.review.grades[gr];
    sum.appendChild(chip);
  });
  const list = document.getElementById('rvList');
  list.innerHTML = '';
  let lastRound = null;
  let inRound = 0;
  rv.moves.forEach((m, i) => {
    // Партия онлайн — несколько раундов: перед каждым подпись и кто выиграл
    if (rv.match && m.round !== lastRound) {
      lastRound = m.round;
      inRound = 0;
      const head = document.createElement('div');
      head.className = 'rv-round';
      head.dataset.round = m.round;
      const r = rv.rounds.find(x => x.round === m.round);
      head.textContent = L.review.round.replace('{n}', m.round) +
        (r && r.winner !== null ? ' · 🎯 ' + D.names[r.winner] : '');
      list.appendChild(head);
    }
    inRound++;
    const row = document.createElement('div');
    row.className = 'rv-row';
    row.dataset.grade = m.grade;
    const num = document.createElement('span');
    num.className = 'rv-num';
    num.textContent = '#' + (rv.match ? inRound : i + 1);
    if (rv.duel) {
      row.style.borderLeft = '3px solid ' + P_COLORS[m.p];
      row.dataset.p = m.p;
    }
    const guess = document.createElement('span');
    guess.className = 'rv-guess';
    guess.textContent = m.guess;
    row.append(num, guess, gradeLine(m, 'rv-grade'));
    // Тренировка: сколько чисел было и сколько осталось после хода. Каким
    // был лучший ход, разбор не говорит: это оценка, а не готовый ответ
    // У угадывающего хода «было 1 → осталось 1» ничего не говорит
    if (!rv.duel && !m.final && m.before && m.grade !== 'hit') {
      const info = document.createElement('span');
      info.className = 'rv-left';
      info.textContent = t().train.leftShort.replace('{a}', formatNum(m.before)).replace('{b}', formatNum(m.after));
      row.appendChild(info);
    }
    if (m.final) {
      const note = document.createElement('span');
      note.className = 'rv-final';
      note.textContent = L.review.finalGuess;
      row.appendChild(note);
    }
    list.appendChild(row);
  });
  document.getElementById('reviewModal').classList.remove('hidden');
}

function closeReview() {
  document.getElementById('reviewModal').classList.add('hidden');
}

// Удалённый аккаунт хранится под служебным именем с решёткой: показывать
// его как есть незачем, но и терять из истории тоже нельзя
function playerName(name) {
  const n = String(name == null ? '' : name);
  const bot = botOf(n);
  if (bot) return botName(bot);
  return n.charAt(0) === '#' ? t().online.deletedPlayer : n;
}

// ================= БОТЫ =================
// Пять персонажей от слабого к сильному: уроки обучения и старые записи
// партий. level — сила в игре без интернета. Бот всегда подписан 🤖:
// выдавать его за человека нельзя
const BOTS = [
  { id: '@bot:turtle', key: 'turtle', icon: '🐢', color: '#34d399', level: 0.1, think: [2, 4], greet: 'hi', react: 'wow' },
  { id: '@bot:panda', key: 'panda', icon: '🐼', color: '#e2e8f0', level: 0.3, think: [1.5, 3.5], greet: 'hi', react: 'nice' },
  { id: '@bot:dolphin', key: 'dolphin', icon: '🐬', color: '#60a5fa', level: 0.5, think: [1.5, 3], greet: 'luck', react: 'nice' },
  { id: '@bot:fox', key: 'fox', icon: '🦊', color: '#fb923c', level: 0.7, think: [1, 2.5], greet: 'luck', react: 'almost' },
  { id: '@bot:owl', key: 'owl', icon: '🦉', color: '#a78bfa', level: 0.9, think: [1.5, 3], greet: 'luck', react: 'wow' }
];

function botOf(name) {
  const n = String(name == null ? '' : name).toLowerCase();
  return BOTS.find(b => b.id === n) || null;
}

// Имя бота текстом — без эмодзи зверя: зверь нарисован в кружке рядом,
// а 🤖 говорит, что это бот
function botName(bot) {
  return t().bots[bot.key] + ' 🤖';
}

// ================= НАГРАДЫ ЛИГ =================
// Рейтинга больше нет (миграция 062): награды лиг, полученные раньше,
// лежат в коллекции и надеваются, как награды пути
// Копия — в базе (league_rewards), сверяется тестом
const LEAGUE_REWARDS = [
  { league: 1, kind: 'icon', value: '🦅' }, { league: 1, kind: 'icon', value: '🐺' }, { league: 1, kind: 'color', value: '#94a3b8' },
  { league: 2, kind: 'icon', value: '🦚' }, { league: 2, kind: 'icon', value: '🐉' }, { league: 2, kind: 'color', value: '#eab308' },
  { league: 3, kind: 'icon', value: '🦩' }, { league: 3, kind: 'icon', value: '🐳' }, { league: 3, kind: 'color', value: '#14b8a6' },
  { league: 4, kind: 'icon', value: '🦖' }, { league: 4, kind: 'icon', value: '🦜' }, { league: 4, kind: 'color', value: '#0ea5e9' },
  { league: 5, kind: 'icon', value: '👑' }, { league: 5, kind: 'icon', value: '🌟' }, { league: 5, kind: 'color', value: '#d946ef' }
];

// Двоеточие между подписью и значением: у французов перед ним пробел, у китайцев оно своё
function colon() { return currentLang === 'zh' ? '：' : currentLang === 'fr' ? '\u00a0: ' : ': '; }
// Между предложениями пробел, а по-китайски его нет
function sentenceGap() { return currentLang === 'zh' ? '' : ' '; }

// Месяц сезона пути словами: «ноябрь»
function seasonMonth(season) {
  try {
    return new Intl.DateTimeFormat(langInfo(currentLang).html, { month: 'long', timeZone: 'UTC' })
      .format(new Date(season + '-15T00:00:00Z'));
  } catch (e) { return season; }
}

// «Декабрь 2026» в заголовке сезона. У испанцев между ними «de», у китайцев год впереди
function seasonTitle(season) {
  if (!/^(es|zh)$/.test(currentLang)) return seasonMonth(season) + ' ' + String(season).slice(0, 4);
  try {
    return new Intl.DateTimeFormat(langInfo(currentLang).html, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(season + '-15T00:00:00Z'));
  } catch (e) { return season; }
}

// ---------- задания дня и достижения ----------
// Иконки за серию дней. Копия — в базе (quest_rewards), сверяется тестом
const QUEST_ICONS = [{ days: 3, icon: '🔥' }, { days: 7, icon: '🚀' }, { days: 14, icon: '🌋' }, { days: 30, icon: '🌈' }];

// Сундук дня, серия дней и задания дня спрятаны (решение от 05.11.2026, могут
// вернуться). База их по-прежнему считает — игра не показывает. Пока спрятаны,
// награды, которые давали только они, видны лишь у тех, у кого они уже есть.
// Вернуть всё — true
let DAILY_EXTRAS = false;
// Достижения — лестницами, как в Hearthstone: 1 → 5 → 10 → … → 1000
// побед. stat — счётчик из my_progress.stats, по нему видно, сколько до
// следующей ступени. Порядок и коды — как в базе (achievement_codes), сверяется тестом
const ACH_LADDERS = [
  { key: 'wins', icon: '🏆', stat: 'wins',
    tiers: [[1, 'first_win'], [5, 'wins_5'], [10, 'wins_10'], [25, 'wins_25'], [50, 'wins_50'], [100, 'wins_100'],
            [250, 'wins_250'], [500, 'wins_500'], [1000, 'wins_1000']] },
  { key: 'games', icon: '🎮', stat: 'games',
    tiers: [[10, 'games_10'], [50, 'games_50'], [200, 'games_200'], [500, 'games_500'], [1000, 'games_1000']] },
  { key: 'streak', icon: '⚡', stat: 'winStreak',
    tiers: [[3, 'streak_3'], [5, 'streak_5'], [10, 'streak_10'], [15, 'streak_15'], [20, 'streak_20']] },
  { key: 'firstTry', icon: '🎯', stat: 'firstTry', tiers: [[1, 'first_try_1'], [3, 'first_try_3'], [10, 'first_try_10']] },
  { key: 'modes', icon: '🧩', stat: 'modes', tiers: [[2, 'modes_2'], [3, 'modes_3'], [4, 'modes_4']] },
  { key: 'league', icon: '🛡️', stat: 'peak',
    tiers: [[1, 'league_silver'], [2, 'league_gold'], [3, 'league_platinum'], [4, 'league_diamond'], [5, 'legend']] },
  { key: 'quests', icon: '📅', stat: 'questBest',
    tiers: [[3, 'quests_3'], [7, 'quests_7'], [14, 'quests_14'], [30, 'quests_30'], [60, 'quests_60'], [100, 'quests_100']] },
  { key: 'run', icon: '🧗', stat: 'runBest',
    tiers: [[5, 'run_5'], [10, 'run_10'], [15, 'run_15'], [20, 'run_20'], [25, 'run_25'], [30, 'run_30']] },
  { key: 'friends', icon: '🤝', stat: 'friends', tiers: [[1, 'friends_1'], [3, 'friends_3'], [10, 'friends_10'], [20, 'friends_20']] },
  { key: 'rivals', icon: '⚔️', stat: 'rivals', tiers: [[1, 'rivals_1'], [3, 'rivals_3'], [10, 'rivals_10']] },
  { key: 'tutorial', icon: '🎓', stat: 'tutorial', tiers: [[1, 'tutorial']] },
  { key: 'advStars', icon: '⭐', stat: 'advStars',
    tiers: [[10, 'adv_stars_10'], [30, 'adv_stars_30'], [60, 'adv_stars_60'], [100, 'adv_stars_100'], [150, 'adv_stars_150'],
            [300, 'adv_stars_300'], [600, 'adv_stars_600'], [1000, 'adv_stars_1000'], [1500, 'adv_stars_1500']] },
  { key: 'advWorlds', icon: '🗺️', stat: 'advWorlds',
    tiers: [[1, 'adv_worlds_1'], [3, 'adv_worlds_3'], [5, 'adv_worlds_5'], [10, 'adv_worlds_10'], [25, 'adv_worlds_25'], [50, 'adv_worlds_50']] },
  { key: 'advGold', icon: '🎨', stat: 'advGold',
    tiers: [[1, 'adv_gold_1'], [3, 'adv_gold_3'], [5, 'adv_gold_5'], [10, 'adv_gold_10'], [25, 'adv_gold_25'], [50, 'adv_gold_50']] }
];
const ACHIEVEMENTS = ACH_LADDERS.reduce((all, l) => all.concat(l.tiers.map(([n, code]) => ({ code, ladder: l, n }))), []);

// Название ступени: «10 побед», «Золото», «Первая победа»
function achTierName(ladder, n) {
  const T = t().prog.lad[ladder.key];
  if (ladder.key === 'league') return t().leagues[n];
  if (ladder.key === 'tutorial') return T.done;
  if (ladder.key === 'wins' && n === 1) return T.first;
  return withPlural(n, T.forms);
}

// Медаль ступени: 1 — бронза, 2 — серебро и т. д.; 0 — ещё не открыто
function achMedal(ladder, tier, big) {
  const m = document.createElement('div');
  m.className = 'ach-medal t' + tier + (big ? ' big' : '');
  const i = document.createElement('span');
  i.className = 'am-icon';
  i.textContent = ladder.icon;
  m.appendChild(i);
  if (tier > 0 && ladder.tiers.length > 1) {
    const b = document.createElement('span');
    b.className = 'am-tier';
    b.textContent = String(tier);
    m.appendChild(b);
  }
  return m;
}

// Что сервер знает о заданиях и достижениях. null — не знаем: нет входа,
// нет сети или миграция не применена. Тогда карточки нет вовсе
let progressInfo = null;

async function loadProgress() {
  if (!runAuth() || !sb) {
    progressInfo = null;
    renderQuestCard();
    return null;
  }
  let tz = null;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) {}
  try {
    const p = await friendRpc('my_progress', { p_tz: tz });
    progressInfo = (p && typeof p === 'object' && Array.isArray(p.quests)) ? p : null;
  } catch (e) {
    progressInfo = null;
  }
  renderQuestCard();
  if (progressInfo) noticeNewAchievements(progressInfo.achievements);
  return progressInfo;
}

function questIconDays(icon) {
  const q = QUEST_ICONS.find(x => x.icon === icon);
  return q ? q.days : 0;
}

function questIconOpen(icon) {
  return !!progressInfo && (progressInfo.bestStreak || 0) >= questIconDays(icon);
}

function timeLeftText(sec) {
  const P = t().prog;
  const h = Math.floor(sec / 3600);
  return h >= 1 ? P.hours.replace('{n}', h) : P.minutes.replace('{n}', Math.max(1, Math.ceil(sec / 60)));
}

function renderQuestCard() {
  const card = document.getElementById('questCard');
  const show = DAILY_EXTRAS && !!(progressInfo && runAuth() && progressInfo.quests.length);
  card.classList.toggle('hidden', !show);
  if (!show) return;
  const P = t().prog;
  const I = progressInfo;
  document.getElementById('qcTitle').textContent = P.title;
  const streak = document.getElementById('qcStreak');
  streak.textContent = I.streak > 0 ? P.streak.replace('{n}', I.streak) : '';
  const done = I.quests.filter(q => q.progress >= q.goal).length;
  document.getElementById('qcCount').textContent = done + '/' + I.quests.length;
  document.getElementById('qcTotal').style.width = Math.round(100 * done / I.quests.length) + '%';
  const list = document.getElementById('qcList');
  list.replaceChildren();
  I.quests.forEach(q => {
    const done = q.progress >= q.goal;
    const row = document.createElement('div');
    row.className = 'qc-row' + (done ? ' done' : '');
    row.dataset.code = q.code;
    const mark = document.createElement('span');
    mark.className = 'qc-mark';
    mark.textContent = done ? '✅' : '○';
    const text = document.createElement('span');
    text.textContent = P.q[q.code] || q.code;
    const n = document.createElement('span');
    n.className = 'qc-n';
    n.textContent = Math.min(q.progress, q.goal) + '/' + q.goal;
    row.append(mark, text, n);
    const bar = document.createElement('div');
    bar.className = 'qc-bar';
    const fill = document.createElement('span');
    fill.style.width = Math.round(100 * Math.min(1, q.progress / q.goal)) + '%';
    bar.appendChild(fill);
    list.append(row, bar);
  });
  // Внизу — что дальше: сколько ждать новых и какая иконка следующая
  const next = QUEST_ICONS.find(x => x.days > (I.bestStreak || 0));
  const parts = [escapeHtml(I.doneToday ? P.allDone : P.left.replace('{t}', timeLeftText(I.secondsLeft || 0)))];
  if (next) parts.push(escapeHtml(P.next.replace('{n}', next.days)).replace('{icon}',
    '<span class="qc-icon">' + (iconArt(next.icon, 18) || next.icon) + '</span>'));
  document.getElementById('qcFoot').innerHTML = parts.join(' · ');
}

function toggleQuests() {
  document.getElementById('questCard').classList.toggle('open');
}

// Сколько ступеней лестницы открыто
// Лестницы, которые сейчас не пройти: лиги (их нет) и серия заданий (спрятаны)
function achLadderHidden(ladder) {
  return ladder.key === 'league' || (ladder.key === 'quests' && !DAILY_EXTRAS);
}

function achTier(ladder, have) {
  let tier = 0;
  ladder.tiers.forEach(([, code], i) => { if (have.has(code)) tier = i + 1; });
  return tier;
}

// Свой профиль: по строке на лестницу — медаль ступени, сколько есть и
// сколько до следующей
function fillAchLadders(box, got, stats) {
  const P = t().prog;
  const have = new Set((got || []).map(a => a.code));
  box.replaceChildren();
  // Лиги больше не получить (рейтинга нет), задания дня спрятаны (DAILY_EXTRAS):
  // их лестницы — только у того, у кого уже есть ступень
  ACH_LADDERS.filter(l => !achLadderHidden(l) || achTier(l, have) > 0).forEach(l => {
    const tier = achTier(l, have);
    const row = document.createElement('div');
    row.className = 'lad-row' + (tier === l.tiers.length ? ' done' : '');
    row.dataset.ladder = l.key;
    row.dataset.tier = tier;
    const main = document.createElement('div');
    main.className = 'lad-main';
    const title = document.createElement('div');
    title.className = 'lad-title';
    title.textContent = P.lad[l.key].title;
    if (tier > 0) {
      const cur = document.createElement('span');
      cur.className = 'lad-cur';
      cur.textContent = ' · ' + achTierName(l, l.tiers[tier - 1][0]);
      title.appendChild(cur);
    }
    main.appendChild(title);
    const next = l.tiers[tier];
    const pips = document.createElement('div');
    pips.className = 'lad-pips';
    pips.textContent = l.tiers.map((x, i) => i < tier ? '●' : '○').join(' ');
    if (next) {
      const val = stats && typeof stats[l.stat] === 'number' ? stats[l.stat] : null;
      const prev = tier ? l.tiers[tier - 1][0] : 0;
      const bar = document.createElement('div');
      bar.className = 'lad-bar';
      const fill = document.createElement('span');
      fill.style.width = val === null ? '0%'
        : Math.round(100 * Math.max(0, Math.min(1, (val - prev) / (next[0] - prev)))) + '%';
      bar.appendChild(fill);
      const nextText = document.createElement('div');
      nextText.className = 'lad-next';
      nextText.textContent = P.ladNext.replace('{name}', achTierName(l, next[0])) +
        (val !== null && l.key !== 'league' && l.key !== 'tutorial'
          ? ' · ' + formatNum(Math.min(val, next[0])) + ' / ' + formatNum(next[0]) : '');
      main.append(bar, nextText);
    } else {
      const doneText = document.createElement('div');
      doneText.className = 'lad-next';
      doneText.textContent = P.ladAll;
      main.appendChild(doneText);
    }
    main.appendChild(pips);
    row.append(achMedal(l, tier), main);
    box.appendChild(row);
  });
  return have.size;
}

// У друга — только открытое: по плитке на лестницу с его высшей ступенью
function fillAchTiles(box, got) {
  const have = new Set((got || []).map(a => a.code));
  box.replaceChildren();
  let n = 0;
  ACH_LADDERS.forEach(l => {
    const tier = achTier(l, have);
    if (!tier) return;
    n++;
    const tile = document.createElement('div');
    tile.className = 'ach-tile';
    tile.dataset.ladder = l.key;
    tile.dataset.tier = tier;
    const name = document.createElement('div');
    name.className = 'a-name';
    name.textContent = achTierName(l, l.tiers[tier - 1][0]);
    tile.append(achMedal(l, tier), name);
    box.appendChild(tile);
  });
  return n;
}

// ---------- уведомление «Новое достижение» ----------
// Медленно выезжает сверху и так же медленно уходит; несколько — по очереди.
// Какие уже показаны — помним по имени: на одном телефоне играют по очереди
let achQueue = [];
let achShowing = false;

function achSeenKey() {
  const a = runAuth();
  return a ? 'hc_ach_seen_' + a.username.toLowerCase() : null;
}

function noticeNewAchievements(got) {
  const key = achSeenKey();
  if (!key || !Array.isArray(got)) return;
  let seen = null;
  try { seen = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  const codes = got.map(a => a.code);
  try { localStorage.setItem(key, JSON.stringify(codes)); } catch (e) {}
  // Первый раз на этом телефоне — всё открытое считаем уже виденным: иначе
  // после обновления игры на человека высыпалось бы десяток уведомлений
  if (!Array.isArray(seen)) return;
  codes.filter(c => seen.indexOf(c) < 0).forEach(c => {
    const a = ACHIEVEMENTS.find(x => x.code === c);
    if (a) achQueue.push(a);
  });
  showNextAchievement();
}

function showNextAchievement() {
  // Пока идёт праздник звёзд на весь экран — ждём его конца
  if (achShowing || !achQueue.length) return;
  const a = achQueue.shift();
  const box = document.getElementById('achToast');
  const tier = a.ladder.tiers.findIndex(x => x[1] === a.code) + 1;
  document.getElementById('atHead').textContent = t().prog.toastHead;
  document.getElementById('atName').textContent = achTierName(a.ladder, a.n);
  const medal = document.getElementById('atMedal');
  medal.replaceChildren(achMedal(a.ladder, tier, true));
  box.dataset.code = a.code;
  achShowing = true;
  box.classList.remove('hidden');
  void box.offsetWidth;
  box.classList.add('show');
  soundAchievement();
  setTimeout(() => {
    box.classList.remove('show');
    setTimeout(() => {
      box.classList.add('hidden');
      achShowing = false;
      showNextAchievement();
    }, 900);
  }, 4200);
}

function soundAchievement() {
  try { playTone(660, 0.12); playTone(880, 0.16, 0.12); playTone(1175, 0.28, 0.26); } catch (e) {}
}

function fillProgressProfile() {
  const P = t().prog;
  const I = progressInfo;
  const on = !!(runAuth() && I);
  const line = document.getElementById('pfStreak');
  line.classList.toggle('hidden', !(DAILY_EXTRAS && on && (I.bestStreak || 0) > 0));
  if (on) line.textContent = P.pfStreak.replace('{n}', I.streak || 0).replace('{best}', I.bestStreak || 0);
  // Приключение: звёзды и миры — по телефону, база их только подтверждает
  const adv = document.getElementById('pfAdv');
  const advStarsN = Math.max(advStarTotal(), (I && I.stats && I.stats.advStars) || 0);
  adv.classList.toggle('hidden', !runAuth() || (advStarsN === 0 && advDone() === 0));
  adv.textContent = t().adv.pfLine.replace('{s}', advStarsN).replace('{m}', ADV_TOTAL * 3)
    .replace('{w}', Math.floor(advDone() / ADV_PER_WORLD)).replace('{t}', ADV_WORLDS.length) +
    t().adv.pfIcons.replace('{i}', advCharOpenCount()).replace('{m}', ADV_PICK_CHARS.length);
  const fold = document.getElementById('pfAchFold');
  fold.classList.toggle('hidden', !on);
  if (!on) return;
  const n = fillAchLadders(document.getElementById('pfAchGrid'), I.achievements, I.stats);
  // Лиг больше нет (миграция 062), задания спрятаны: их ступени идут в счёт, только если получены
  const have = new Set((I.achievements || []).map(a => a.code));
  const total = ACHIEVEMENTS.filter(a => !achLadderHidden(a.ladder) || have.has(a.code)).length;
  document.getElementById('tAchHead').textContent =
    P.achHead.replace('{n}', n).replace('{total}', total);
}

async function openFriendAch(name) {
  const P = t().prog;
  document.getElementById('achTitle').textContent = P.achTitle.replace('{name}', playerName(name));
  document.getElementById('achClose').textContent = P.close;
  document.getElementById('achGrid').replaceChildren();
  setNote('achNote', '');
  document.getElementById('achModal').classList.remove('hidden');
  try {
    const got = await friendRpc('friend_achievements', { p_friend: name }) || [];
    // У друга показываем только открытое: чужие замки ни о чём не говорят
    const n = fillAchTiles(document.getElementById('achGrid'), got);
    if (!n) setNote('achNote', P.achNone);
  } catch (e) {
    setNote('achNote', friendErrorText(e.message), true);
  }
  // Звёзды Приключения у друга: без миграции 050 строки просто нет
  const line = document.getElementById('achAdv');
  line.classList.add('hidden');
  try {
    const a = await friendRpc('friend_adventure', { p_friend: name });
    if (a && typeof a.total === 'number') {
      line.textContent = t().adv.pfLine.replace('{s}', a.total).replace('{m}', ADV_TOTAL * 3)
        .replace('{w}', Math.floor((a.done || 0) / ADV_PER_WORLD)).replace('{t}', ADV_WORLDS.length);
      line.classList.remove('hidden');
    }
  } catch (e) {}
}

function closeFriendAch() {
  document.getElementById('achModal').classList.add('hidden');
}

// Какого бота выбрали в прошлый раз. Сначала — 🐼: слабый, но не беспомощный
function botChoice() {
  try {
    const k = localStorage.getItem('hc_bot');
    if (BOTS.some(b => b.key === k)) return k;
  } catch (e) {}
  return 'panda';
}

function renderBotPick() {
  const box = document.getElementById('botPick');
  const L = t();
  const chosen = botChoice();
  box.replaceChildren(...BOTS.map(b => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'bot-tile' + (b.key === chosen ? ' active' : '');
    tile.dataset.bot = b.key;
    const icon = document.createElement('span');
    icon.className = 'bt-icon';
    // Тот же рисунок, что у иконок игроков, в кружке цвета бота
    const art = iconArt(b.icon, 0);
    if (art) { icon.innerHTML = art; icon.firstChild.style.background = b.color; } else icon.textContent = b.icon;
    const name = document.createElement('span');
    name.className = 'bt-name';
    name.textContent = L.bots[b.key];
    const sub = document.createElement('span');
    sub.className = 'bt-sub';
    sub.textContent = L.botsSub[b.key];
    // Сила — точками: пятый из пяти самый сильный
    const power = document.createElement('span');
    power.className = 'bt-power';
    const n = BOTS.indexOf(b) + 1;
    power.textContent = '●'.repeat(n) + '○'.repeat(BOTS.length - n);
    tile.append(icon, name, sub, power);
    tile.onclick = () => {
      try { localStorage.setItem('hc_bot', b.key); } catch (e) {}
      renderBotPick();
    };
    return tile;
  }));
}

// ---------- как бот выбирает ход ----------
// Бот видит только ответы на ходы, загаданного не знает. Под туманом не видит
// чужих ходов, под слепотой — своих, при короткой памяти — только два
// Сила L от 0 до 1: с вероятностью 0,9·(1−L)² бот рассеян и держится только
// за последний ответ и самый горячий; с вероятностью 0,05 + 0,9·L берёт
// лучший ход, иначе любой не хуже 0,85·L от лучшего. Названное число бот не
// повторяет, и ходит, пока можно, по числам, которые ещё могут быть
// загаданным: «мимо всех возможных» со стороны выглядит глупо

// Какие ходы бот видит. Номер хода — по исходному списку, до отсева, иначе
// отметка помехи съедет
function botVisible(moves, seat, flags) {
  const seen = moves.filter((m, i) => !m.timeout && typeof m.guess === 'number' &&
                                 m.labelIndex !== null && m.labelIndex !== undefined &&
                                 !(flags.fog && m.p !== seat && i >= (flags.fogFrom || 0)) &&
                                 !(flags.blind && m.p === seat && i >= (flags.blindFrom || 0)));
  return flags.shortMemory ? seen.slice(-2) : seen;
}

function botCandidates(moves, seat, flags, careless) {
  const seen = botVisible(moves, seat, flags);
  // Рассеянный помнит последний ответ и самый горячий — как ребёнок, который
  // держится за своё «Горячо». Раньше помнил только последний и мог уйти
  // от горячего ответа на другой конец прямой
  let use = seen;
  if (careless && seen.length > 1) {
    const last = seen[seen.length - 1];
    const hot = seen.reduce((a, m) => (m.labelIndex > a.labelIndex ? m : a), seen[0]);
    use = hot === last ? [last] : [hot, last];
  }
  const bands = reviewBands(FEEDBACK_META);
  const cand = new Uint8Array(RANGE_MAX - RANGE_MIN + 1).fill(1);
  // Неточный (fuzz) помнит ответ с запасом: «Тепло» может спутать с
  // соседним поясом — ходит рядом с верным местом, но не точно
  const fz = flags.fuzz || 0;
  use.forEach(m => {
    if (!fz) return narrow(cand, RANGE_MIN, bands, m.guess, m.labelIndex);
    for (let i = 0; i < cand.length; i++) {
      if (cand[i] && Math.abs(bandOf(Math.abs(m.guess - (i + RANGE_MIN)), bands) - m.labelIndex) > fz) cand[i] = 0;
    }
  });
  // Названные числа — не загаданное: их видно в списке ходов
  seen.forEach(m => { const i = m.guess - RANGE_MIN; if (i >= 0 && i < cand.length) cand[i] = 0; });
  // Знание из бонусов (рентген, половина, делимость, цифры, компас) и от
  // правил Приключения («больше/меньше» — k.gt / k.lt) бот тоже использует
  const k = flags.know;
  if (knowAny(k)) {
    for (let i = 0; i < cand.length; i++) if (cand[i] && !knowAllows(k, i + RANGE_MIN)) cand[i] = 0;
  }
  // Ответы честные, загаданное всегда среди возможных. На всякий случай
  if (!cand.includes(1)) cand.fill(1);
  return cand;
}

// Из каких чисел бот выбирает. named — уже названные: их не повторяет
function botPool(cand, best, thr, named) {
  const scan = infoScan(cand, RANGE_MIN, RANGE_MAX, reviewBands(FEEDBACK_META));
  const free = x => !(named && named.has(x));
  const hs = new Float64Array(RANGE_MAX - RANGE_MIN + 1);
  let hBest = 0;
  for (let x = RANGE_MIN; x <= RANGE_MAX; x++) {
    if (!free(x)) continue;
    const h = hs[x - RANGE_MIN] = scan.H(x);
    if (h > hBest) hBest = h;
  }
  let pool = [];
  for (let x = RANGE_MIN; x <= RANGE_MAX; x++) {
    if (!free(x)) continue;
    const h = hs[x - RANGE_MIN];
    if (best ? h >= hBest - 1e-9 : h >= thr * hBest - 1e-9) pool.push(x);
  }
  // Сначала — числа, которые ещё могут быть загаданным
  const hit = pool.filter(x => cand[x - RANGE_MIN]);
  if (hit.length) pool = hit;
  if (!pool.length) for (let x = RANGE_MIN; x <= RANGE_MAX; x++) if (cand[x - RANGE_MIN] && free(x)) pool.push(x);
  if (!pool.length) for (let x = RANGE_MIN; x <= RANGE_MAX; x++) if (free(x)) pool.push(x);
  return pool;
}

// Насколько неточно слабый бот помнит ответы: 0 — точно, 1 — путает соседние
// пояса, 2 — через один. Так слабый ошибается по-человечески — рядом, а не
// повтором и не на другом конце прямой
function botFuzz(level, rnd) {
  const s = 1 - level;
  return rnd() < s * s ? (rnd() < s * s ? 2 : 1) : 0;
}

function botPick(moves, seat, flags, level, rnd) {
  rnd = rnd || Math.random;
  const fuzz = botFuzz(level, rnd);
  if (fuzz) flags = Object.assign({}, flags, { fuzz });
  const cand = botCandidates(moves, seat, flags, rnd() < 0.9 * (1 - level) * (1 - level));
  const left = [];
  for (let i = 0; i < cand.length; i++) if (cand[i]) left.push(i + RANGE_MIN);
  if (left.length === 1) return left[0];
  const named = new Set(botVisible(moves, seat, flags).map(m => m.guess));
  const pool = botPool(cand, rnd() < 0.05 + 0.9 * level, 0.85 * level, named);
  return pool[Math.floor(rnd() * pool.length)];
}

// «⚡ +1 ход» — с толком, а не только в самом конце. Осталось два числа —
// два хода подряд выигрывают наверняка. Два «⚡» и больше — тратит раньше:
// в конце раунда они сгорают. Соперник уже «Горячо» — тоже раньше, чтобы
// успеть первым. Одно число — «⚡» не нужен, хватит одного хода
function botWantsToken(left, tokens, danger, level, rnd) {
  rnd = rnd || Math.random;
  if (left <= 1) return false;
  if (left === 2) return rnd() < 0.75 + 0.25 * level;
  const reach = 4 + (tokens >= 2 ? 6 : 0) + (danger ? 4 : 0);
  return left <= reach && rnd() < 0.35 + 0.5 * level;
}

// Ход бота в игре без интернета: после «раздумий», как у человека
function botTick() {
  if (!vsBot || online || mode !== 'duel' || screen !== 'game') return;
  if (D.roundOver || D.matchOver || D.cur !== 1 || botTimer) return;
  const [lo, hi] = vsBot.bot.think;
  // Под вспышкой бонуса бот ждёт, пока её дочитают: его ход не прячется за ней
  if (typeof bossIntroUntil !== 'undefined' && bossIntroUntil > Date.now()) return;   // спросят ещё раз, когда вступление уйдёт
  const wait = Math.max(0, bonusFxUntil - Date.now()) * Math.min(1, BOT_SPEED);
  botTimer = setTimeout(botMove, Math.max((lo + Math.random() * (hi - lo)) * 1000 * BOT_SPEED, wait ? wait + 300 : 0));
}

function stopBot() {
  if (botTimer) { clearTimeout(botTimer); botTimer = null; }
}

function botMove() {
  botTimer = null;
  if (!vsBot || online || mode !== 'duel' || screen !== 'game') return;
  if (D.roundOver || D.matchOver || D.cur !== 1) return;
  if (localForced()) return doForcedTurn(true);
  // Приключение: правило соперника (vsBot.adv.R) — см. adventure.js
  const rule = vsBot.adv ? vsBot.adv.R : null;
  if (rule && typeof advBotTurn === 'function') advBotTurn();
  const moves = history.map(h => ({ guess: h.guess, labelIndex: h.meta.labelIndex, p: h.p, timeout: !!h.timeout }));
  const flags = { fog: D.fog[1], blind: D.blind[1], shortMemory: D.shortMemory[1] || !!(rule && rule.forget),
                  fogFrom: D.fogFrom[1], blindFrom: D.blindFrom[1], know: D.know && D.know[1] };
  const level = vsBot.bot.level;
  // «⚡ +1 ход» — когда выгодно (botWantsToken). Опасность — последний
  // видимый ход соперника «Горячо» или ближе
  if (!D.armed && D.tokens[1] > 0 && history.length > 0 && !(rule && rule.noTokens)) {
    const left = botCandidates(moves, 1, flags, false).reduce((a, c) => a + c, 0);
    const foe = botVisible(moves, 1, flags).filter(m => m.p === 0).pop();
    if (botWantsToken(left, D.tokens[1], !!foe && foe.labelIndex >= 5, level)) {
      D.tokens[1]--;
      D.armed = true;
      if (rule && typeof advArm === 'function') advArm(1);
    }
  }
  // Шутник иногда бьёт наугад — по любому ещё возможному числу
  if (rule && rule.gamble && Math.random() < rule.gamble) {
    const cand = botCandidates(moves, 1, flags, false), left = [];
    for (let i = 0; i < cand.length; i++) if (cand[i]) left.push(i + RANGE_MIN);
    const R = advCtx();
    if (R && R.once('gamble')) R.fire('rule');
    return duelPlay(left[Math.floor(Math.random() * left.length)]);
  }
  const plan = botPick(moves, 1, flags, level);
  const own = rule && rule.pick ? advPick(botCandidates(moves, 1, flags, false), plan) : null;
  duelPlay(own !== null ? own : plan);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Шкала расстояний — полоска поясов под карточкой ответа: от холода слева к
// лаве справа, пояс последнего хода подсвечен. Нажатие раскрывает её с
// числами; раскрыта она или нет — помним. На большом экране компьютера место
// под расшифровку есть, и сначала она раскрыта
let scaleOpen = false;
try {
  const kept = localStorage.getItem('hc_scale_strip');
  scaleOpen = kept ? kept === '1' : window.matchMedia('(min-width: 1200px) and (min-height: 700px) and (pointer: fine)').matches;
} catch (e) {}

function toggleScaleStrip() {
  scaleOpen = !scaleOpen;
  try { localStorage.setItem('hc_scale_strip', scaleOpen ? '1' : '0'); } catch (e) {}
  renderScaleStrip();
}

function buildLegend() {
  const grid = document.getElementById('legendGrid');
  const bar = document.getElementById('ssBar');
  grid.innerHTML = '';
  bar.innerHTML = '';
  const labels = t().labels;
  // Подробно — от лавы к холоду: ближняя подсказка самая нужная, ей место наверху
  FEEDBACK_META.slice(0, 8).reverse().forEach(meta => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.dataset.tier = meta.labelIndex;
    item.innerHTML = '<span class="l-label" style="color:' + meta.color + '">' + tierLabelHtml(meta.labelIndex, labels[meta.labelIndex]) +
                     '</span><span class="l-range">' + meta.rangeSign + '</span>';
    grid.appendChild(item);
  });
  // Полоска — слева направо от холода к лаве, как градусник лёжа
  FEEDBACK_META.slice(0, 8).forEach(meta => {
    const seg = document.createElement('span');
    seg.className = 'ss-seg';
    seg.dataset.tier = meta.labelIndex;
    seg.style.setProperty('--c', meta.color);
    seg.innerHTML = artSpan('icons/t-' + meta.labelIndex + '.webp', labels[meta.labelIndex].split(' ')[0]);
    seg.title = labels[meta.labelIndex] + ' · ' + meta.rangeSign;
    bar.appendChild(seg);
  });
  const chev = document.createElement('span');
  chev.className = 'ss-chev';
  chev.textContent = '›';
  bar.appendChild(chev);
  renderScaleStrip();
}

function renderScaleStrip() {
  const box = document.getElementById('scaleStrip');
  if (!box) return;
  // В раунде «теплее / холоднее» поясов нет — и шкала не нужна
  box.classList.toggle('hidden', mode === 'run' && !!RUN && RUN.mod === 'warmer');
  box.classList.toggle('open', scaleOpen);
  box.setAttribute('aria-expanded', scaleOpen ? 'true' : 'false');
  const last = currentMove();
  const tier = last ? last.meta.labelIndex : null;
  box.querySelectorAll('[data-tier]').forEach(el => el.classList.toggle('on', +el.dataset.tier === tier));
}

// ================= ЗВУК И ВИБРАЦИЯ =================
// Тон синтезируется на лету: никаких файлов, ничего не грузится, работает офлайн.
// Чем ближе к числу, тем выше нота — подсказка на слух, а не только глазами.
let soundOn = localStorage.getItem('hc_sound') !== '0';
let audioCtx = null;

function renderSoundBtn() {
  const btn = document.getElementById('soundBtn');
  btn.textContent = soundOn ? '🔊' : '🔇';
  btn.setAttribute('aria-label', t().run.sound);
}

function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem('hc_sound', soundOn ? '1' : '0'); } catch (e) {}
  renderSoundBtn();
  renderVizToggles();
  if (soundOn) playTone(660, 0.12);
}

function playTone(freq, seconds, delay, type, slideTo) {
  if (!soundOn) return;
  try {
    // Контекст создаём при первом касании: iOS не даёт звучать без действия игрока
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const start = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  } catch (e) {}
}

// Звуковой движок просыпается не мгновенно — будим его первым же касанием, а не первым ходом
window.addEventListener('pointerup', () => {
  if (!soundOn || audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
}, { once: true, capture: true });

function buzz(pattern) {
  if (!soundOn) return;
  // На iPhone вибрации нет — Safari не поддерживает этот API, на Android работает
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

// Пентатоника по поясам: от «очень холодно» к «лаве» нота ползёт вверх
const TIER_NOTES = [196, 220, 262, 294, 330, 392, 440, 523];

function soundForGuess(meta) {
  if (!meta) return;
  if (meta.labelIndex === 8) {
    playTone(659, 0.12);            // попал: короткий восходящий аккорд
    playTone(880, 0.18, 0.1);
    buzz(40);
  } else {
    playTone(TIER_NOTES[meta.labelIndex] || 220, 0.14);
  }
}

// Свой звук у каждого бонуса: помощь — вверх и светло, ловушка — вниз и глухо
const BONUS_SOUNDS = {
  extra: [[523, 0.09], [659, 0.09, 0.08], [784, 0.16, 0.16]],
  fog: [[392, 0.5, 0, 'triangle', 262]],
  blind: [[330, 0.45, 0, 'triangle', 196]],
  rush: [[880, 0.06], [880, 0.06, 0.1], [880, 0.06, 0.2]],
  lava: [[220, 0.25, 0, 'sawtooth', 660], [988, 0.12, 0.25]],
  xray: [[1047, 0.08, 0, 'square'], [1319, 0.14, 0.09, 'square']],
  half: [[440, 0.12], [660, 0.18, 0.12]],
  shield: [[392, 0.12], [523, 0.12, 0.1], [784, 0.3, 0.2, 'triangle']],
  freeze: [[1568, 0.4, 0, 'triangle', 784], [2093, 0.15, 0.05]],
  skip: [[294, 0.18, 0, 'square', 147]],
  gift: [[659, 0.12], [494, 0.2, 0.12, 'triangle']],
  memory: [[392, 0.12, 0, 'triangle'], [330, 0.12, 0.12, 'triangle'], [262, 0.2, 0.24, 'triangle']],
  shieldUsed: [[784, 0.08, 0, 'square'], [1175, 0.25, 0.07, 'triangle']],
  div3: [[523, 0.08], [659, 0.08, 0.09], [523, 0.14, 0.18]],
  div5: [[587, 0.08], [880, 0.16, 0.09]],
  tens: [[440, 0.07, 0, 'square'], [880, 0.16, 0.08, 'square']],
  units: [[660, 0.07, 0, 'square'], [990, 0.16, 0.08, 'square']],
  compass: [[698, 0.1, 0, 'triangle'], [1047, 0.2, 0.1, 'triangle', 932]],
  thief: [[784, 0.06], [659, 0.06, 0.07], [988, 0.18, 0.14]],
  mirror: [[1319, 0.1, 0, 'triangle'], [1760, 0.22, 0.08, 'triangle']],
  mirrorUsed: [[1760, 0.08, 0, 'triangle'], [1319, 0.08, 0.07, 'triangle'], [2093, 0.22, 0.14, 'triangle']]
};
// Щит и зеркало в деле — значок самого щита или зеркала
function bonusIconKind(kind) {
  return kind === 'shieldUsed' || kind === 'shieldRule' ? 'shield'
    : kind === 'mirrorUsed' || kind === 'mirrorRule' ? 'mirror' : kind;
}
BONUS_SOUNDS.shieldRule = BONUS_SOUNDS.shieldUsed;
BONUS_SOUNDS.mirrorRule = BONUS_SOUNDS.mirrorUsed;
function soundForBonus(kind) {
  (BONUS_SOUNDS[kind] || []).forEach(([f, s, d, type, to]) => playTone(f, s, (d || 0) + 0.12, type, to));
  buzz(BONUS_TRAP.indexOf(kind) >= 0 ? [60, 40, 60] : 30);
}

// Вспышка бонуса: крупная карточка на секунду и эффект на весь экран —
// туман клубится, лёд трескается, щит светится. Сработавший впервые бонус
// вместо вспышки объясняет себя карточкой — её и так видно крупно
let bonusFxKey = null;
let bonusFxTimer = null;
// Вспышка бонуса и правила соперника — 3 с: за 1,7 с младшие не успевали
// дочитать. Пока она на экране, бот не ходит (botTick)
const BONUS_FX_MS = 3000;
let bonusFxUntil = 0;
function checkBonusFx() {
  if (mode !== 'duel' || screen !== 'game' || !D.lastBonus) return;
  const key = (online ? online.id : 'l') + '|' + D.round + '|' + history.length + '|' + D.lastBonus;
  if (key === bonusFxKey) return;
  // Открыли идущую партию онлайн — старый бонус не вспыхивает заново
  const stale = online && !online.fxSeen;
  if (online) online.fxSeen = true;
  bonusFxKey = key;
  if (stale) return;
  soundForBonus(D.lastBonus);
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('hc_seen_bonus')) || []; } catch (e) {}
  if (seen.indexOf(D.lastBonus) < 0 && BONUS_ICON[D.lastBonus]) return;
  showBonusFlash(D.lastBonus, D.lastBonusBy);
}
function showBonusFlash(kind, by) {
  const box = document.getElementById('bonusFlash');
  if (!box) return;
  const L = t();
  const trap = BONUS_TRAP.indexOf(kind) >= 0;
  box.className = 'bonus-flash ' + (trap ? 'trap' : 'good') + ' k-' + kind;
  document.getElementById('bfIcon').innerHTML = bonusArtHtml(bonusIconKind(kind), BONUS_ICON[bonusIconKind(kind)] || '🎁');
  document.getElementById('bfName').textContent = L.bonusNames[kind] || '';
  document.getElementById('bfWho').textContent = (L.bonusDesc[kind] || '')
    .replace('{a}', D.names[by] || '').replace('{b}', D.names[1 - by] || '')
    .replace('{t}', D.shieldedText || L.bonusNames[D.shieldedTrap] || '');
  void box.offsetWidth;
  box.classList.add('show');
  clearTimeout(bonusFxTimer);
  bonusFxUntil = Date.now() + BONUS_FX_MS;
  bonusFxTimer = setTimeout(() => box.classList.remove('show'), BONUS_FX_MS);
}

// Правило соперника в Приключении сработало — та же вспышка, что у бонуса:
// портрет соперника, название правила и его реплика
function showRuleFlash(c, title, text) {
  const box = document.getElementById('bonusFlash');
  if (!box) return;
  box.className = 'bonus-flash rule';
  const face = document.getElementById('bfIcon');
  face.innerHTML = '<span class="bf-face" style="background:' + c.world.color + '">' + iconArt(c.icon, 0) + '</span>';
  document.getElementById('bfName').textContent = title;
  document.getElementById('bfWho').textContent = text;
  void box.offsetWidth;
  box.classList.add('show');
  clearTimeout(bonusFxTimer);
  bonusFxUntil = Date.now() + BONUS_FX_MS;
  bonusFxTimer = setTimeout(() => box.classList.remove('show'), BONUS_FX_MS);
}

// Фанфары: рекорд, выигранная партия, новая лига
function soundFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => playTone(f, i === 3 ? 0.3 : 0.12, i * 0.11));
  buzz([30, 40, 30, 40, 80]);
}

// Салют: эмодзи разлетаются из центра и гаснут за секунду с небольшим.
// Один раз на событие: итог перерисовывается при каждом опросе, а салют —
// нет. Кто попросил в системе меньше движения, тому салюта нет
let celebratedFor = null;
function celebrate(key, icons, big) {
  if (key === celebratedFor) return false;
  celebratedFor = key;
  if (big) soundFanfare();
  // Победа в партии: питомец радуется, а вместо салюта — свой эффект победы из магазина
  if (screen === 'game' && typeof gamePetOutcome === 'function') {
    gamePetOutcome(key, true);
    const fx = myWinFx();
    if (fx) { playWinFx(fx, big); return true; }
  }
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  } catch (e) {}
  const layer = document.createElement('div');
  layer.className = 'confetti';
  // Салют рисует js/fx.js; эмодзи-осколки — только если его нет
  const has = typeof Fx !== 'undefined';
  if (has) {
    const at = screen === 'game' ? document.querySelector('#gamePet:not(.hidden)') || document.getElementById('resultBox') : document.querySelector('.modal-backdrop:not(.hidden) .modal-card');
    if (icons.indexOf('🪙') >= 0) Fx.got(at, ['coin', 'star', 'gem', 'coin']);
    else if (screen === 'game') Fx.win(at, big);
    else Fx.got(at, ['star', 'paper', 'spark']);
  }
  const n = has ? 0 : big ? 26 : 14;
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('span');
    bit.textContent = icons[i % icons.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * (big ? 160 : 100);
    bit.style.setProperty('--dx', Math.round(Math.cos(angle) * dist) + 'px');
    bit.style.setProperty('--dy', Math.round(Math.sin(angle) * dist - 30) + 'px');
    bit.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
    layer.appendChild(bit);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1700);
  return true;
}

function soundGameOver() {
  playTone(330, 0.18);
  playTone(196, 0.32, 0.16);
  buzz([60, 50, 120]);
}



// ================= ТРЕНИРОВКА: УРОКИ, ПРОГРЕСС, ЛУЧШИЙ ПУТЬ =================
// Сколько ходов уйдёт, если каждый раз ходить лучшим ходом (тем, что в
// среднем оставляет меньше всего вариантов). Это мерка «сильного игрока»
function bestPathLength(target, min, max) {
  const bands = reviewBands(FEEDBACK_META);
  const cand = new Uint8Array(max - min + 1).fill(1);
  let g = Math.round((min + max) / 2);
  for (let n = 1; n <= 40; n++) {
    const scan = infoScan(cand, min, max, bands);
    g = scan.pickBest(g);
    if (g === target) return n;
    narrow(cand, min, bands, g, bandOf(Math.abs(g - target), bands));
  }
  return null;
}

// В среднем у сильного игрока на этом диапазоне — по равномерной выборке
// загаданных. Считается один раз на диапазон и запоминается в телефоне:
// перебор на 1–1000 занимал четверть секунды на слабом телефоне при каждом
// первом открытии тренировки. Поменяется расчёт — сменить версию ключа
const strongCache = {};
const STRONG_KEY = 'hc_strong_v1';
function strongSaved() {
  try { const v = JSON.parse(localStorage.getItem(STRONG_KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
}
function strongAverage() {
  const key = RANGE_MIN + ':' + RANGE_MAX;
  if (key in strongCache) return strongCache[key];
  const saved = strongSaved();
  if (typeof saved[key] === 'number') return (strongCache[key] = saved[key]);
  const n = rangeCount(), samples = Math.min(n, 24);
  let sum = 0, cnt = 0;
  for (let i = 0; i < samples; i++) {
    const v = RANGE_MIN + Math.floor((i + 0.5) * n / samples);
    const k = bestPathLength(v, RANGE_MIN, RANGE_MAX);
    if (k) { sum += k; cnt++; }
  }
  strongCache[key] = cnt ? sum / cnt : null;
  if (strongCache[key] !== null) {
    saved[key] = strongCache[key];
    try { localStorage.setItem(STRONG_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  return strongCache[key];
}

// Журнал тренировок: диапазон, ходы, победа. Только в телефоне
const TRAIN_LOG = 'hc_train_log';
function trainLog() {
  try { const v = JSON.parse(localStorage.getItem(TRAIN_LOG)); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function trainKey() { return RANGE_MIN + '..' + RANGE_MAX; }
function trainLogAdd(win, moves) {
  if (mode !== 'solo') return;
  const log = trainLog();
  log.push({ r: trainKey(), m: moves, w: !!win, t: Date.now() });
  try { localStorage.setItem(TRAIN_LOG, JSON.stringify(log.slice(-300))); } catch (e) {}
  if (drill && win) drillDone(drill.key);
}

// ---------- уроки-приёмы ----------
// Каждый урок — короткая игра с объяснением, почему приём работает, и
// подсказкой учителя после каждого хода
const DRILLS = [
  { key: 'bands', range: 20, frost: false, icon: '📏' },
  { key: 'best', range: 100, frost: false, icon: '🧠' },
  { key: 'two', range: 100, frost: false, icon: '🔍', known: true },
  { key: 'minus', range: 50, frost: true, icon: '❄️' }
];
let drill = null;
function drillsDone() {
  try { const v = JSON.parse(localStorage.getItem('hc_drills')); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function drillDone(key) {
  const d = drillsDone();
  if (d.indexOf(key) >= 0) return;
  d.push(key);
  try { localStorage.setItem('hc_drills', JSON.stringify(d)); } catch (e) {}
}
function openDrill(key) {
  const d = DRILLS.find(x => x.key === key);
  if (!d) return;
  const T = t().train.drills[key];
  document.getElementById('drIcon').textContent = d.icon;
  document.getElementById('drTitle').textContent = T.title;
  document.getElementById('drWhy').textContent = T.why;
  document.getElementById('drGo').textContent = t().train.start;
  document.getElementById('drGo').onclick = () => { closeDrillCard(); startDrill(key); };
  document.getElementById('drBack').textContent = t().back;
  document.getElementById('drillCard').classList.remove('hidden');
}
function closeDrillCard() { document.getElementById('drillCard').classList.add('hidden'); }
function startDrill(key) {
  const d = DRILLS.find(x => x.key === key);
  if (!drill) drill = { prevFrost: frostMode };
  Object.assign(drill, d);
  mode = 'solo';
  frostMode = d.frost;
  applyBounds(d.range);
  // Попыток с запасом: урок про приём, а не про то, чтобы уложиться
  MAX_GUESSES = minAttempts(rangeCount()) + 4;
  applyRangeToInputs();
  startSolo();
}
function endDrill() {
  if (!drill) return;
  frostMode = drill.prevFrost;
  drill = null;
}

// Подсказка учителя после хода — по сделанным ходам, с причиной
function drillCoachText() {
  if (!drill || mode !== 'solo') return '';
  const T = t().train.drills[drill.key];
  if (gameOver) return gameOverType === 'win' ? t().train.drillWin : '';
  const last = history[history.length - 1];
  if (!last) return T.first;
  const L = t().train;
  if (drill.key === 'bands' || drill.key === 'minus') {
    const m = last.meta;
    if (m.labelIndex === 8) return '';
    const hi = m.labelIndex === 0 ? rangeCount() : m.max;
    const zones = [];
    const left = [Math.max(RANGE_MIN, last.guess - hi), last.guess - m.min];
    const right = [last.guess + m.min, Math.min(RANGE_MAX, last.guess + hi)];
    const zone = ([a, b]) => a === b ? formatNum(a) : formatNum(a) + '…' + formatNum(b);
    if (left[1] >= left[0] && left[1] >= RANGE_MIN) zones.push(zone(left));
    if (right[0] <= right[1] && right[0] <= RANGE_MAX) zones.push(zone(right));
    const dist = m.labelIndex === 0 ? L.distMore.replace('{a}', formatNum(m.min))
      : m.min === m.max ? L.distOne.replace('{a}', formatNum(m.min))
      : L.distRange.replace('{a}', formatNum(m.min)).replace('{b}', formatNum(m.max));
    return (zones.length > 1 ? L.twoPlaces : L.onePlace).replace('{d}', dist).replace('{z}', zones.join(L.or)) +
      (drill.key === 'minus' ? sentenceGap() + L.minusNote : '');
  }
  if (drill.key === 'best' || drill.key === 'two') {
    const rv = analyseGame(history.map(h => ({ guess: h.guess, labelIndex: h.meta.labelIndex })),
                           RANGE_MIN, RANGE_MAX, FEEDBACK_META, null);
    const m = rv.moves[rv.moves.length - 1];
    if (!m || m.grade === 'hit') return '';
    const left = L.leftNow.replace('{n}', withPlural(m.after, L.numForms));
    if (drill.key === 'two') return left + sentenceGap() + L.twoNote;
    return left + sentenceGap() + (['best', 'brilliant'].indexOf(m.grade) >= 0 ? L.wasBest
      : L.bestWas.replace('{n}', formatNum(m.best)));
  }
  return '';
}
function renderDrillCoach() {
  const el = document.getElementById('drillCoach');
  if (!el) return;
  const text = drillCoachText();
  el.classList.toggle('hidden', !text);
  if (!text) return;
  el.innerHTML = '<b>' + drill.icon + ' ' + escapeHtml(t().train.drills[drill.key].title) + '</b><span>' + escapeHtml(text) + '</span>';
}

// ---------- панель тренировки на экране настройки ----------
function renderTrainPanel() {
  const box = document.getElementById('trainPanel');
  if (!box) return;
  box.classList.toggle('hidden', mode !== 'solo');
  if (mode !== 'solo') return;
  const T = t().train;
  const done = drillsDone();
  document.getElementById('tTrainDrills').textContent = T.drillsHead;
  document.getElementById('trainDrills').replaceChildren(...DRILLS.map(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'drill-chip' + (done.indexOf(d.key) >= 0 ? ' done' : '');
    b.dataset.drill = d.key;
    b.innerHTML = '<span class="dc-ic">' + d.icon + '</span><span class="dc-name">' + escapeHtml(T.drills[d.key].title) +
      '</span>' + (done.indexOf(d.key) >= 0 ? '<span class="dc-ok">✓</span>' : '');
    b.onclick = () => openDrill(d.key);
    return b;
  }));
  // Прогресс на выбранном диапазоне
  const sel = document.getElementById('rangeMax');
  const max = parseInt(sel && sel.value) || RANGE_MAX;
  const prevMin = RANGE_MIN, prevMax = RANGE_MAX, prevMeta = FEEDBACK_META;
  applyBounds(max);
  const key = trainKey();
  const games = trainLog().filter(g => g.r === key);
  const wins = games.filter(g => g.w);
  const avg = wins.length ? wins.reduce((a, g) => a + g.m, 0) / wins.length : null;
  const best = wins.length ? Math.min(...wins.map(g => g.m)) : null;
  const strong = strongAverage();
  const goal = strong ? Math.ceil(strong) + 1 : null;
  const label = L_range();
  RANGE_MIN = prevMin; RANGE_MAX = prevMax; FEEDBACK_META = prevMeta;
  document.getElementById('tTrainProg').textContent = T.progHead.replace('{r}', label);
  const stats = document.getElementById('trainStats');
  const fmt = v => (Math.round(v * 10) / 10).toLocaleString(langInfo(currentLang).html);
  stats.innerHTML = games.length
    ? '<span><b>' + games.length + '</b>' + escapeHtml(T.games) + '</span>' +
      '<span><b>' + (avg === null ? '—' : fmt(avg)) + '</b>' + escapeHtml(T.avg) + '</span>' +
      '<span><b>' + (best === null ? '—' : best) + '</b>' + escapeHtml(T.best) + '</span>'
    : '<small>' + escapeHtml(T.noGames) + '</small>';
  const bars = document.getElementById('trainBars');
  const last = games.slice(-12);
  const top = Math.max(goal || 1, ...last.map(g => g.m));
  bars.innerHTML = last.map(g => '<span class="tb ' + (g.w ? (goal && g.m <= goal ? 'ok' : 'win') : 'lose') +
    '" style="height:' + Math.max(12, Math.round(100 * g.m / top)) + '%" title="' + g.m + '"></span>').join('') +
    (goal ? '<i class="tb-goal" style="bottom:' + Math.round(100 * goal / top) + '%"></i>' : '');
  bars.classList.toggle('hidden', !last.length);
  const reached = wins.filter(g => goal && g.m <= goal).length;
  document.getElementById('trainGoal').textContent = goal
    ? T.goal.replace('{n}', withPlural(goal, T.moveForms)).replace('{s}', fmt(strong)) + (reached ? ' · ' + T.goalHit.replace('{n}', reached) : '')
    : '';
}
function L_range() {
  return t().placeholderTpl.replace('{a}', formatNum(RANGE_MIN)).replace('{b}', formatNum(RANGE_MAX));
}
