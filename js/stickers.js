// ================= НАКЛЕЙКИ С ПИТОМЦАМИ =================
// Набор — восемь картинок с одним питомцем (icons/stickers/<питомец>-<эмоция>.webp,
// рисует tools/toys/stickers.js). Продаются в магазине, сам питомец не нужен.
// Отправить можно другу: в партии и в переписке. Код сообщения — st-<питомец>-<эмоция>,
// база проверяет, что набор свой (sticker_pack, миграция 070).
// Как двигается каждая эмоция — .stk-… в shop.css.
const STICKER_MOODS = ['hi', 'win', 'love', 'wow', 'think', 'hot', 'cold', 'sad'];
// st-owl-win → { pet: 'owl', mood: 'win' }; не наклейка — null
function stickerOf(code) {
  const m = /^st-([a-z]+)-([a-z]+)$/.exec(code || '');
  return m && PETS.indexOf(m[1]) >= 0 && STICKER_MOODS.indexOf(m[2]) >= 0 ? { pet: m[1], mood: m[2] } : null;
}
// Наклейка словами: «Сова: ура!» — для чтения вслух
function stickerName(code) {
  const s = stickerOf(code);
  return s ? petName(s.pet) + colon() + t().stickers[s.mood] : '';
}
function stickerHtml(code, still) {
  const s = stickerOf(code);
  if (!s) return '';
  return '<img class="stk' + (still ? '' : ' stk-' + s.mood) + '" src="icons/stickers/' + s.pet + '-' + s.mood + '.webp" alt="' + escapeHtml(stickerName(code)) + '" draggable="false" loading="lazy">';
}
// Купленные наборы: сначала питомец, который сейчас с игроком
function myStickerPacks() {
  const mine = shopOwnedCodes('sticker'), p = typeof myPet === 'function' ? myPet() : null;
  return mine.sort((a, b) => (b === p) - (a === p));
}
let stickerPack = null;   // какой набор открыт
// Наклейки в чате: наборы — вкладками, под ними восемь картинок открытого набора.
// Нет ни одного — одна кнопка в магазин. pick(code) отправляет
function renderStickerTray(el, pick, toShop) {
  const packs = myStickerPacks();
  if (packs.indexOf(stickerPack) < 0) stickerPack = packs[0] || null;
  if (!stickerPack) {
    el.className = 'stk-tray none';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stk-shop';
    b.innerHTML = ['penguin-hi', 'dragon-win', 'owl-love'].map(x => '<img src="icons/stickers/' + x + '.webp" alt="" draggable="false">').join('') + '<span>' + escapeHtml(t().stickers.get) + '</span>';
    b.onclick = toShop;
    el.replaceChildren(b);
    return;
  }
  el.className = 'stk-tray';
  const tabs = document.createElement('div');
  tabs.className = 'stk-tabs';
  packs.forEach(k => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stk-tab' + (k === stickerPack ? ' sel' : '');
    b.dataset.pack = k;
    b.setAttribute('aria-label', petName(k));
    b.setAttribute('aria-pressed', k === stickerPack ? 'true' : 'false');
    b.innerHTML = '<img src="icons/stickers/' + k + '-hi.webp" alt="" draggable="false">';
    b.onclick = () => { stickerPack = k; renderStickerTray(el, pick, toShop); };
    tabs.appendChild(b);
  });
  const grid = document.createElement('div');
  grid.className = 'stk-grid';
  STICKER_MOODS.forEach(m => {
    const code = 'st-' + stickerPack + '-' + m, b = document.createElement('button');
    b.type = 'button';
    b.className = 'stk-btn';
    b.dataset.code = code;
    b.innerHTML = stickerHtml(code, true);
    b.onclick = () => pick(code);
    grid.appendChild(b);
  });
  el.replaceChildren(...(packs.length > 1 ? [tabs, grid] : [grid]));
}
