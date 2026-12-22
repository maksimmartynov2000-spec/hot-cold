// Рисунки иконок. Все иконки кружка — и обычные звери, и награды (за лиги,
// серию заданий, обучение) — объёмные картинки в одном стиле (папка icons/):
// так они одинаковые на любом телефоне, а не разные эмодзи у Apple и Android.
// Наградные фоны кружка — металл и камень.
//
// В базе иконка по-прежнему записана своим эмодзи (🦊, 👑, …), фон — цветом
// (#eab308, …): меняется только то, как их рисует игра.

// Наградные фоны: металл и камень вместо плоского цвета. Ключ — цвет из базы.
// Сверху — блик: металл без отражения выглядит пластиком
const SHEEN = 'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.75) 0, rgba(255,255,255,0) 38%), ';
const REWARD_BG = {
  '#94a3b8': SHEEN + 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 25%, #64748b 50%, #e2e8f0 72%, #475569 100%)',   // Серебро
  '#eab308': SHEEN + 'linear-gradient(135deg, #fff7c2 0%, #facc15 25%, #b45309 50%, #fde047 72%, #92400e 100%)',   // Золото
  '#14b8a6': SHEEN + 'linear-gradient(135deg, #f0fdfa 0%, #5eead4 25%, #0f766e 50%, #99f6e4 72%, #115e59 100%)',   // Платина
  '#0ea5e9': SHEEN + 'conic-gradient(from 200deg, #e0f2fe, #38bdf8, #0369a1, #bae6fd, #0ea5e9, #e0f2fe)',          // Алмаз
  '#d946ef': SHEEN + 'conic-gradient(from 160deg, #fae8ff, #d946ef, #6d28d9, #f0abfc, #22d3ee, #fae8ff)'           // Легенда
};
// Градиенты из обычного набора: в базе они записаны словом
const AVATAR_GRAD = {
  'grad-sunset': 'linear-gradient(135deg, #ffd166 0%, #ff8a3d 45%, #ff4d6d 100%)',
  'grad-ocean': 'linear-gradient(135deg, #a5f3fc 0%, #42c8ff 40%, #4f46e5 100%)',
  'grad-candy': 'linear-gradient(135deg, #fbcfe8 0%, #f472b6 45%, #a78bfa 100%)',
  'grad-forest': 'linear-gradient(135deg, #d9f99d 0%, #4ade80 45%, #0f766e 100%)',
  // С сезонного пути и из сундука
  'grad-aurora': 'linear-gradient(135deg, #a7f3d0 0%, #22d3ee 35%, #a78bfa 70%, #f0abfc 100%)',
  'grad-lava': 'linear-gradient(135deg, #fde68a 0%, #fb923c 35%, #ef4444 70%, #7f1d1d 100%)',
  'grad-night': 'linear-gradient(135deg, #c7d2fe 0%, #6366f1 35%, #1e1b4b 75%, #0f172a 100%)',
  // Из магазина (миграция 061): пять за монеты и три редких за кристаллы — переливаются
  'grad-mint': 'linear-gradient(135deg, #d1fae5 0%, #6ee7b7 45%, #10b981 100%)',
  'grad-peach': 'linear-gradient(135deg, #ffedd5 0%, #fdba74 45%, #fb7185 100%)',
  'grad-sky': 'linear-gradient(135deg, #e0f2fe 0%, #7dd3fc 45%, #3b82f6 100%)',
  'grad-violet': 'linear-gradient(135deg, #f3e8ff 0%, #c4b5fd 45%, #8b5cf6 100%)',
  'grad-sand': 'linear-gradient(135deg, #fef9c3 0%, #fcd34d 45%, #d97706 100%)',
  // Галактика: звёзды разбросаны по диагонали — перелив сдвигает фон по ней,
  // и несколько звёзд видно всегда
  'grad-galaxy': [
    'radial-gradient(circle at 14% 22%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 30% 12%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 26% 40%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 42% 30%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 40% 56%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 55% 44%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 60% 68%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 72% 54%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 76% 82%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 88% 70%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 20% 70%, #fff 0 1.4%, transparent 2.4%)',
    'radial-gradient(circle at 80% 26%, #fff 0 1.4%, transparent 2.4%)',
    'linear-gradient(135deg, #312e81 0%, #7c3aed 40%, #db2777 70%, #0f172a 100%)'].join(', '),
  'grad-rainbow': 'linear-gradient(135deg, #ff6b6b 0%, #ffd166 25%, #6ee7b7 50%, #60a5fa 75%, #c084fc 100%)',
  'grad-sun': 'radial-gradient(circle at 50% 42%, #fffbe6 0%, #fde047 30%, #f59e0b 62%, #ea580c 100%)'
};
// С каким фоном кружок ещё и переливается
const SHINY_BG = ['#0ea5e9', '#d946ef', 'grad-galaxy', 'grad-rainbow', 'grad-sun'];

function avatarBgCss(color) {
  return REWARD_BG[color] || AVATAR_GRAD[color] || color || '';
}

function isShinyBg(color) {
  return SHINY_BG.indexOf(color) >= 0;
}

// Иконки, у которых есть рисунок. Файл — icons/<код символа>.webp: 🦊 → 1f98a.webp.
// Список нужен и чтобы не просить у сервера картинку, которой нет
const ICON_ART = new Set([
  '🦦', '🐞',   // сезонный путь и сундук
  '🦊', '🐻', '🦉', '🦔', '🦝', '🦌', '🐸', '🦋', '🦁', '🐯',
  '🐵', '🐘', '🦒', '🦓', '🐼', '🐨', '🐬', '🐙', '🦈', '🐢',
  '🐧', '🦀', '🦭', '🐊', '🐶', '🐱', '🐰', '🐹', '🐥', '🦙',
  '🐝', '🐴', '🦄', '👽', '👻', '🧚', '🎃', '⛄', '🦕', '👾',
  '🦅', '🐺', '🦚', '🐉', '🦩', '🐳', '🦖', '🦜', '👑', '🌟',
  '🔥', '🚀', '🌋', '🌈', '🎓', '🧙', '🦍', '🦑', '🐲', '🛸'
]);
// Остальные картинки — по имени, а не по эмодзи: соперники Приключения
// (adv-01…), значки режимов (m-…), поясов подсказки (t-0…t-8) и бонусов (b-…).
// Портретов соперников — сколько их уже нарисовано: миры выходят партиями.
// Иконки магазина «Стихии» — shop-01…shop-20 (миграция 061)
const ADV_ART = 500;
const SHOP_ART = 20;
const NAMED_ART = ['m-solo', 'm-duel', 'm-adventure', 'm-run', 'm-play', 'm-friends', 'm-settings',
  't-0', 't-1', 't-2', 't-3', 't-4', 't-5', 't-6', 't-7', 't-8',
  'b-extra', 'b-fog', 'b-blind', 'b-rush', 'b-skip', 'b-gift', 'b-memory', 'b-token']
  .concat(Array.from({ length: ADV_ART }, (_, i) => 'adv-' + String(i + 1).padStart(2, '0')))
  .concat(Array.from({ length: SHOP_ART }, (_, i) => 'shop-' + String(i + 1).padStart(2, '0')));
// Значки интерфейса (icons/ui): код первого символа эмодзи. Подставляет их
// js/icons.js, в кеш для игры без сети кладёт sw.js
const UI_ICONS = '1f30b 1f30c 1f30d 1f310 1f319 1f31f 1f320 1f321 1f32a 1f32b 1f338 1f380 1f381 1f382 1f386 1f389 1f393 1f3a8 1f3ad 1f3ae 1f3af 1f3b2 1f3b5 1f3c1 1f3c3 1f3c5 1f3c6 1f3e0 1f43e 1f440 1f441 1f446 1f44b 1f451 1f464 1f465 1f4a1 1f4a5 1f4a7 1f4aa 1f4ab 1f4ac 1f4c5 1f4c8 1f4ca 1f4cb 1f4cf 1f4d6 1f4dd 1f4e1 1f4e2 1f4e4 1f501 1f504 1f507 1f50a 1f50d 1f511 1f512 1f513 1f514 1f515 1f517 1f51f 1f522 1f525 1f52e 1f550 1f5bc 1f5d3 1f5fa 1f648 1f6a9 1f6aa 1f6ab 1f6cd 1f6e1 1f916 1f91d 1f947 1f948 1f949 1f976 1f9ca 1f9e0 1f9e9 1f9ed 1f9f2 1fa7b 1fa9e 231b 23e9 23ed 23f1 23f3 2600 2694 2699 26a0 26a1 26cf 2705 2709 2728 2744 274c 2753 2764 2b50'.split(' ');
function uiIconFile(hex) { return 'icons/ui/' + hex + '.webp'; }
function isNamedArt(code) { return NAMED_ART.indexOf(code) >= 0; }

function iconFile(code) {
  if (isNamedArt(code)) return 'icons/' + code + '.webp';
  return 'icons/' + [...code].filter(c => c !== '\ufe0f').map(c => c.codePointAt(0).toString(16)).join('-') + '.webp';
}

// Эмодзи в тексте — рисунком. Сам эмодзи остаётся внутри (невидимым): так
// текст строки прежний — его прочтёт диктор, найдёт поиск и тесты
function artSpan(file, emoji) {
  return '<span class="em-art" style="background-image:url(' + file + ')"><span>' + emoji + '</span></span>';
}
// Подпись пояса («🔥 Горячо») — с рисунком вместо эмодзи
function tierLabelHtml(idx, text) {
  const sp = text.indexOf(' ');
  if (sp < 0) return escapeHtml(text);
  return artSpan('icons/t-' + idx + '.webp', text.slice(0, sp)) + escapeHtml(text.slice(sp));
}
// Значок бонуса рисунком; у кого рисунка нет (лава, «рядом что-то есть») — эмодзи
const BONUS_ART = ['extra', 'fog', 'blind', 'rush', 'skip', 'gift', 'memory'];
function bonusArtHtml(kind, emoji) {
  return BONUS_ART.indexOf(kind) >= 0 ? artSpan('icons/b-' + kind + '.webp', emoji) : emoji;
}

// Рисунок иконки или '' — если такой иконки нет в наборе.
// size — в пикселях; 0 — по размеру кружка
function iconArt(code, size) {
  if (!ICON_ART.has(code) && !isNamedArt(code)) return '';
  const wh = size ? ' width="' + size + '" height="' + size + '"' : ' width="100%" height="100%"';
  // Название — эмодзи в <title>: его прочтёт экранный диктор, и текст кружка
  // остаётся тем же эмодзи, что и в базе
  return '<svg class="icon-art" viewBox="0 0 100 100"' + wh + ' role="img">' + (isNamedArt(code) ? '' : '<title>' + code + '</title>') +
    '<image href="' + iconFile(code) + '" width="100" height="100"/></svg>';
}

// ---------- монета и кристалл ----------
// Системный 🪙 на iPhone серый, а на части телефонов его нет вовсе — рисуем свои
function coinSvg(s) {
  return '<svg class="cg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="10.5" fill="#c77a0a"/><circle cx="12" cy="11.5" r="10.5" fill="#ffc933"/><circle cx="12" cy="11.5" r="7.6" fill="#ffb01f" stroke="#ffe58a" stroke-width="1.2"/><path d="M12 6.6l1.5 3.2 3.4.4-2.5 2.4.7 3.4-3.1-1.7-3.1 1.7.7-3.4-2.5-2.4 3.4-.4z" fill="#fff3bf"/></svg>';
}
function gemSvg(s) {
  return '<svg class="cg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l5 6-11 12L1 10z" fill="#2f9df4"/><path d="M6 4l-5 6h7zM18 4l5 6h-7z" fill="#7fd0ff"/><path d="M6 4h12l-2 6H8z" fill="#bfeaff"/><path d="M8 10h8l-4 12z" fill="#5bb8ff"/></svg>';
}
