// ================= МАГАЗИН =================
// Монеты 🪙 и кристаллы 💎 копит база (миграции 061 и 062): за звёзды
// Приключения, партии с другом, Испытание и «Испытание выходных».
// Купленное ложится к наградам пути (cosmetics). Иконки, рамки, фоны и
// титулы надеваются в профиле; питомцы, их облики и ауры, градусники и эффекты
// победы (миграции 063–065), места и стили боя (070) — здесь же.
// Окно устроено так: сверху витрина (что нового или что у игрока сейчас), под ней
// крупные карточки; нажали на карточку — примерка: вещь на своём питомце, на своём
// кружке или на маленьком поле боя, до покупки.
// Без входа витрину видно, а купить нельзя; без миграции — «скоро откроется».

// Товары — копия из базы (shop_catalog, миграция 070), сверяется тестом.
// Цена — либо в монетах, либо в кристаллах; редкость: common, rare, epic, legend.
// Облик (skin) — <питомец>_<облик>; ауры лежат в разделе gear: своя аура
// питомца (PET_AURAS[code].pet) и облик продаются только тому, у кого этот
// питомец есть
const SHOP_ITEMS = [
  // Иконки «Стихии»
  { kind: 'icon', code: 'shop-01', coins: 90, rar: 'common' }, { kind: 'icon', code: 'shop-02', coins: 100, rar: 'common' },
  { kind: 'icon', code: 'shop-03', coins: 110, rar: 'common' }, { kind: 'icon', code: 'shop-04', coins: 120, rar: 'common' },
  { kind: 'icon', code: 'shop-05', coins: 160, rar: 'rare' }, { kind: 'icon', code: 'shop-06', coins: 170, rar: 'rare' },
  { kind: 'icon', code: 'shop-07', coins: 180, rar: 'rare' }, { kind: 'icon', code: 'shop-08', coins: 200, rar: 'rare' },
  { kind: 'icon', code: 'shop-09', coins: 220, rar: 'rare' }, { kind: 'icon', code: 'shop-10', coins: 260, rar: 'epic' },
  { kind: 'icon', code: 'shop-11', gems: 12, rar: 'epic' }, { kind: 'icon', code: 'shop-12', gems: 14, rar: 'epic' },
  { kind: 'icon', code: 'shop-13', gems: 14, rar: 'epic' }, { kind: 'icon', code: 'shop-14', gems: 16, rar: 'epic' },
  { kind: 'icon', code: 'shop-15', gems: 16, rar: 'epic' }, { kind: 'icon', code: 'shop-16', gems: 20, rar: 'legend' },
  { kind: 'icon', code: 'shop-17', gems: 22, rar: 'legend' }, { kind: 'icon', code: 'shop-18', gems: 22, rar: 'legend' },
  { kind: 'icon', code: 'shop-19', gems: 24, rar: 'legend' }, { kind: 'icon', code: 'shop-20', gems: 25, rar: 'legend' },
  // Рамки
  { kind: 'frame', code: 'leaf', coins: 100, rar: 'common' }, { kind: 'frame', code: 'ocean', coins: 180, rar: 'rare' },
  { kind: 'frame', code: 'coral', coins: 200, rar: 'rare' }, { kind: 'frame', code: 'ember', coins: 220, rar: 'rare' },
  { kind: 'frame', code: 'night', coins: 300, rar: 'epic' }, { kind: 'frame', code: 'galaxy', gems: 14, rar: 'epic' },
  { kind: 'frame', code: 'aurora', gems: 18, rar: 'legend' }, { kind: 'frame', code: 'prism', gems: 20, rar: 'legend' },
  // Живые рамки: вокруг кружка что-то кружит, горит или плывёт (js/deco.js)
  { kind: 'frame', code: 'sakura', coins: 250, rar: 'rare' }, { kind: 'frame', code: 'sea', coins: 300, rar: 'rare' },
  { kind: 'frame', code: 'snow', coins: 350, rar: 'epic' }, { kind: 'frame', code: 'flame', gems: 14, rar: 'epic' },
  { kind: 'frame', code: 'orbit', gems: 16, rar: 'legend' }, { kind: 'frame', code: 'storm', gems: 18, rar: 'legend' },
  // Фоны кружка
  { kind: 'color', code: 'grad-mint', coins: 80, rar: 'common' }, { kind: 'color', code: 'grad-peach', coins: 80, rar: 'common' },
  { kind: 'color', code: 'grad-sky', coins: 90, rar: 'common' }, { kind: 'color', code: 'grad-violet', coins: 140, rar: 'rare' },
  { kind: 'color', code: 'grad-sand', coins: 120, rar: 'rare' }, { kind: 'color', code: 'grad-galaxy', gems: 10, rar: 'epic' },
  { kind: 'color', code: 'grad-rainbow', gems: 14, rar: 'legend' }, { kind: 'color', code: 'grad-sun', gems: 12, rar: 'epic' },
  // Титулы
  { kind: 'title', code: 'thinker', coins: 90, rar: 'common' }, { kind: 'title', code: 'explorer', coins: 100, rar: 'common' },
  { kind: 'title', code: 'lucky', coins: 150, rar: 'rare' }, { kind: 'title', code: 'strategist', coins: 180, rar: 'rare' },
  { kind: 'title', code: 'speedy', coins: 160, rar: 'rare' }, { kind: 'title', code: 'calm', coins: 110, rar: 'common' },
  { kind: 'title', code: 'sleuth', coins: 170, rar: 'rare' }, { kind: 'title', code: 'friend', coins: 80, rar: 'common' },
  { kind: 'title', code: 'legend', gems: 15, rar: 'legend' }, { kind: 'title', code: 'genius', gems: 12, rar: 'epic' },
  // Фразы для чата в партии
  { kind: 'phrase', code: 'bingo', coins: 60, rar: 'common' }, { kind: 'phrase', code: 'respect', coins: 70, rar: 'common' },
  { kind: 'phrase', code: 'brain', coins: 80, rar: 'common' }, { kind: 'phrase', code: 'whatluck', coins: 120, rar: 'rare' },
  { kind: 'phrase', code: 'thanks', coins: 60, rar: 'common' }, { kind: 'phrase', code: 'math', coins: 100, rar: 'rare' },
  { kind: 'phrase', code: 'comeback', coins: 140, rar: 'rare' }, { kind: 'phrase', code: 'bravo', coins: 70, rar: 'common' },
  // Питомцы: все восемь покупаются
  { kind: 'pet', code: 'badger', coins: 450, rar: 'epic' }, { kind: 'pet', code: 'owl', coins: 500, rar: 'epic' },
  { kind: 'pet', code: 'toucan', coins: 450, rar: 'epic' }, { kind: 'pet', code: 'cham', coins: 550, rar: 'epic' },
  { kind: 'pet', code: 'crab', coins: 500, rar: 'epic' }, { kind: 'pet', code: 'penguin', coins: 550, rar: 'epic' },
  { kind: 'pet', code: 'dragon', coins: 600, rar: 'epic' }, { kind: 'pet', code: 'shrimp', coins: 450, rar: 'epic' },
  // Облики питомцев (кристаллы): <питомец>_<облик>; звёздный — не товар, он за 10-й уровень
  { kind: 'skin', code: 'badger_honey', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'badger_midnight', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'badger_snow', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'badger_autumn', gems: 10, rar: 'rare' },
  { kind: 'skin', code: 'badger_mint', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'owl_snowy', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'owl_night', gems: 12, rar: 'epic' }, { kind: 'skin', code: 'owl_ruby', gems: 10, rar: 'rare' },
  { kind: 'skin', code: 'owl_ash', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'owl_moon', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'toucan_sunset', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'toucan_lime', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'toucan_arctic', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'toucan_neon', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'toucan_cherry', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'cham_lava', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'cham_ocean', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'cham_lemon', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'cham_berry', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'cham_midnight', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'crab_blue', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'crab_sand', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'crab_neon', gems: 12, rar: 'epic' }, { kind: 'skin', code: 'crab_sunny', gems: 10, rar: 'rare' },
  { kind: 'skin', code: 'crab_deep', gems: 12, rar: 'epic' }, { kind: 'skin', code: 'penguin_emperor', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'penguin_night', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'penguin_snowy', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'penguin_rose', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'penguin_sunny', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'dragon_emerald', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'dragon_frost', gems: 10, rar: 'rare' },
  { kind: 'skin', code: 'dragon_gold', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'dragon_amethyst', gems: 10, rar: 'rare' },
  { kind: 'skin', code: 'dragon_obsidian', gems: 12, rar: 'epic' }, { kind: 'skin', code: 'shrimp_neon', gems: 12, rar: 'epic' },
  { kind: 'skin', code: 'shrimp_gold', gems: 10, rar: 'rare' }, { kind: 'skin', code: 'shrimp_mint', gems: 8, rar: 'rare' },
  { kind: 'skin', code: 'shrimp_lilac', gems: 8, rar: 'rare' }, { kind: 'skin', code: 'shrimp_crimson', gems: 10, rar: 'rare' },
  // Ауры: четыре общие (стихии и звёзды) и по две своих у каждого
  { kind: 'gear', code: 'aura_fire', coins: 700, rar: 'epic' }, { kind: 'gear', code: 'aura_ice', coins: 700, rar: 'epic' },
  { kind: 'gear', code: 'aura_storm', coins: 700, rar: 'epic' }, { kind: 'gear', code: 'aura_star', coins: 900, rar: 'legend' },
  { kind: 'gear', code: 'aura_leaves', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_fireflies', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_moon', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_feathers', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_tropics', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_fruit', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_rainbow', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_butterflies', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_bubbles', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_seabed', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_snow', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_fish', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_embers', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_clouds', coins: 500, rar: 'epic' },
  { kind: 'gear', code: 'aura_coral', coins: 500, rar: 'epic' }, { kind: 'gear', code: 'aura_jelly', coins: 500, rar: 'epic' },
  // Облики градусника
  { kind: 'thermo', code: 'ice', coins: 200, rar: 'rare' }, { kind: 'thermo', code: 'lava', coins: 200, rar: 'rare' },
  { kind: 'thermo', code: 'neon', coins: 350, rar: 'epic' }, { kind: 'thermo', code: 'space', gems: 15, rar: 'legend' },
  { kind: 'thermo', code: 'candy', coins: 250, rar: 'rare' }, { kind: 'thermo', code: 'ocean', coins: 300, rar: 'rare' },
  { kind: 'thermo', code: 'potion', gems: 12, rar: 'epic' }, { kind: 'thermo', code: 'rocket', gems: 14, rar: 'epic' },
  // Эффекты победы
  { kind: 'winfx', code: 'confetti', coins: 120, rar: 'common' }, { kind: 'winfx', code: 'fireworks', coins: 240, rar: 'rare' },
  { kind: 'winfx', code: 'lightning', coins: 400, rar: 'epic' }, { kind: 'winfx', code: 'meteors', gems: 18, rar: 'legend' },
  { kind: 'winfx', code: 'hearts', coins: 180, rar: 'rare' }, { kind: 'winfx', code: 'bubbles', coins: 200, rar: 'rare' },
  { kind: 'winfx', code: 'balloons', coins: 250, rar: 'rare' }, { kind: 'winfx', code: 'rocket', gems: 12, rar: 'epic' },
  { kind: 'winfx', code: 'rainbow', gems: 14, rar: 'epic' }, { kind: 'winfx', code: 'parade', gems: 18, rar: 'legend' },
  // Места, где живёт питомец на главном экране (js/places.js)
  { kind: 'place', code: 'treehouse', coins: 300, rar: 'rare' }, { kind: 'place', code: 'island', coins: 350, rar: 'rare' },
  { kind: 'place', code: 'igloo', coins: 400, rar: 'rare' }, { kind: 'place', code: 'candy', coins: 450, rar: 'epic' },
  { kind: 'place', code: 'grotto', gems: 18, rar: 'epic' }, { kind: 'place', code: 'castle', gems: 20, rar: 'epic' },
  { kind: 'place', code: 'library', gems: 22, rar: 'legend' }, { kind: 'place', code: 'space', gems: 25, rar: 'legend' },
  // Стили боя: прямая, панель и кнопки с цифрами (js/boards.js)
  { kind: 'board', code: 'wood', coins: 150, rar: 'common' }, { kind: 'board', code: 'ice', coins: 250, rar: 'rare' },
  { kind: 'board', code: 'candy', coins: 300, rar: 'rare' }, { kind: 'board', code: 'neon', gems: 14, rar: 'epic' },
  { kind: 'board', code: 'lava', gems: 16, rar: 'epic' }, { kind: 'board', code: 'space', gems: 20, rar: 'legend' },
  // Наклейки: набор из восьми картинок с одним питомцем (js/stickers.js); сам питомец не нужен
  { kind: 'sticker', code: 'badger', coins: 150, rar: 'rare' }, { kind: 'sticker', code: 'owl', coins: 150, rar: 'rare' },
  { kind: 'sticker', code: 'toucan', coins: 150, rar: 'rare' }, { kind: 'sticker', code: 'cham', coins: 150, rar: 'rare' },
  { kind: 'sticker', code: 'crab', coins: 150, rar: 'rare' }, { kind: 'sticker', code: 'penguin', coins: 150, rar: 'rare' },
  { kind: 'sticker', code: 'dragon', coins: 150, rar: 'rare' }, { kind: 'sticker', code: 'shrimp', coins: 150, rar: 'rare' }
];
// Наборы — копия из базы (shop_bundles): питомец и две его ауры или вещи одной темы.
// Цена — за то, чего у игрока ещё нет, со скидкой набора
const SHOP_BUNDLES = [
  { code: 'set_badger', currency: 'coins', pct: 20, items: ['pet:badger', 'gear:aura_leaves', 'gear:aura_fireflies'] },
  { code: 'set_owl', currency: 'coins', pct: 20, items: ['pet:owl', 'gear:aura_moon', 'gear:aura_feathers'] },
  { code: 'set_toucan', currency: 'coins', pct: 20, items: ['pet:toucan', 'gear:aura_tropics', 'gear:aura_fruit'] },
  { code: 'set_cham', currency: 'coins', pct: 20, items: ['pet:cham', 'gear:aura_rainbow', 'gear:aura_butterflies'] },
  { code: 'set_crab', currency: 'coins', pct: 20, items: ['pet:crab', 'gear:aura_bubbles', 'gear:aura_seabed'] },
  { code: 'set_penguin', currency: 'coins', pct: 20, items: ['pet:penguin', 'gear:aura_snow', 'gear:aura_fish'] },
  { code: 'set_dragon', currency: 'coins', pct: 20, items: ['pet:dragon', 'gear:aura_embers', 'gear:aura_clouds'] },
  { code: 'set_shrimp', currency: 'coins', pct: 20, items: ['pet:shrimp', 'gear:aura_coral', 'gear:aura_jelly'] },
  { code: 'set_ice', currency: 'coins', pct: 20, items: ['place:igloo', 'board:ice', 'frame:snow'] },
  { code: 'set_candy', currency: 'coins', pct: 20, items: ['place:candy', 'board:candy', 'thermo:candy'] },
  { code: 'set_sea', currency: 'coins', pct: 20, items: ['place:island', 'thermo:ocean', 'frame:sea'] },
  { code: 'set_space', currency: 'gems', pct: 20, items: ['place:space', 'board:space', 'frame:orbit'] }
];
// Разделы по порядку. Первый — «Витрина»: товары дня и наборы; внутри остальных — свои вкладки
const SHOP_SECTIONS = [['deals', '🛍️', ['deals']], ['pets', '🐾', ['pet', 'skin', 'gear']], ['places', '🏠', ['place']],
  ['me', '🎨', ['icon', 'frame', 'color', 'title']], ['game', '🎮', ['board', 'sticker', 'phrase', 'thermo', 'winfx']]];
const SHOP_KINDS = ['deals', 'pet', 'skin', 'gear', 'place', 'icon', 'frame', 'color', 'title', 'board', 'sticker', 'phrase', 'thermo', 'winfx'];
// Что пришло с большим обновлением (070): ярлычок «Новое» держится до конца января
const SHOP_NEW = { place: PLACE_CODES, board: BOARD_CODES, sticker: ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp'], frame: Object.keys(FRAME_ART), thermo: ['candy', 'ocean', 'potion', 'rocket'],
  winfx: ['hearts', 'bubbles', 'balloons', 'rocket', 'rainbow', 'parade'] };
const SHOP_NEW_TILL = Date.UTC(2027, 1, 1);
function shopIsNew(it) { return Date.now() < SHOP_NEW_TILL && (SHOP_NEW[it.kind] || []).indexOf(it.code) >= 0; }
// Места и стили боя «выбирают», остальное «надевают»
const SHOP_PICK = ['place', 'board'];
const SHOP_RARS = ['common', 'rare', 'epic', 'legend'];

let shopWallet = null;   // { coins, gems, today, cap } — как сказала база
let shopWalletAt = 0;    // когда база ответила (или не ответила) — ждёт заставка
let shopKind = 'deals';  // открытый раздел
let shopOpenItem = null; // { kind, code } или { bundle } в карточке товара
let shopState = 'ok';    // 'ok' | 'guest' | 'off' (нет сети или миграции)

function shopCodes(kind) {
  return SHOP_ITEMS.filter(i => i.kind === kind).map(i => i.code);
}
function shopItem(kind, code) {
  return SHOP_ITEMS.find(i => i.kind === kind && i.code === code) || null;
}
function isShopItem(kind, code) { return !!shopItem(kind, code); }
// Своё из магазина: купленное лежит в тех же наградах, что и с пути
function shopOwned(kind, code) {
  return typeof passOwns === 'function' && passOwns(kind, code);
}
// Купленные коды раздела — для выбора в профиле и для чата
function shopOwnedCodes(kind) {
  return shopCodes(kind).filter(c => shopOwned(kind, c));
}
// Цена словами: «150 🪙», «15 💎». Со скидкой дня — уже со скидкой
function shopPriceText(it) {
  const p = shopPrice(it);
  return p.gems ? p.gems + ' 💎' : p.coins + ' 🪙';
}
// Товары дня (миграция 063): у каждого свои три вещи со скидкой
function shopDeals() {
  return petLookDeals().filter(d => isShopItem(d.kind, d.code));
}
function petLookDeals() {
  return typeof petLook !== 'undefined' && petLook && Array.isArray(petLook.deals) ? petLook.deals : [];
}
function shopDealOf(it) {
  return shopDeals().find(d => d.kind === it.kind && d.code === it.code) || null;
}
// Цена для игрока — как считает база: скидка дня, округление до целых
function shopPrice(it) {
  const d = shopDealOf(it), pct = d ? d.pct : 0;
  const cut = v => v ? Math.max(1, Math.round(v * (100 - pct) / 100)) : 0;
  return { coins: cut(it.coins || 0), gems: cut(it.gems || 0), pct };
}
function shopFullPriceText(it) { return it.gems ? it.gems + ' 💎' : it.coins + ' 🪙'; }
// Наборы: цена за недостающее со скидкой набора. Монеты — до десятков
function shopBundle(code) { return SHOP_BUNDLES.find(b => b.code === code) || null; }
function shopBundleItems(b) {
  return b.items.map(x => { const [kind, code] = x.split(':'); return shopItem(kind, code); }).filter(Boolean);
}
function shopBundlePrice(b) {
  if (typeof petLook !== 'undefined' && petLook && petLook.bundles && typeof petLook.bundles[b.code] === 'number') return petLook.bundles[b.code];
  const sum = shopBundleItems(b).filter(i => !shopOwned(i.kind, i.code)).reduce((a, i) => a + (b.currency === 'coins' ? i.coins || 0 : i.gems || 0), 0);
  return b.currency === 'coins' ? Math.round(sum * (100 - b.pct) / 1000) * 10 : Math.round(sum * (100 - b.pct) / 100);
}
function shopBundleFull(b) {
  return shopBundleItems(b).reduce((a, i) => a + (b.currency === 'coins' ? i.coins || 0 : i.gems || 0), 0);
}
function shopBundleOwned(b) { return shopBundleItems(b).every(i => shopOwned(i.kind, i.code)); }
function shopBundlePet(b) { const x = b.items.find(i => i.startsWith('pet:')); return x ? x.slice(4) : null; }
function shopMoney(n, currency) { return n + (currency === 'gems' ? ' 💎' : ' 🪙'); }
// Через сколько сменятся товары дня: «5 ч 12 мин»
function shopDealsLeftText() {
  if (typeof petLook === 'undefined' || !petLook || typeof petLook.dealsLeft !== 'number') return '';
  const left = Math.max(0, petLook.dealsLeft - Math.round((Date.now() - petLookAt) / 1000));
  const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60);
  const S = t().shop;
  return S.dealsLeft.replace('{t}', h ? S.hm.replace('{h}', h).replace('{m}', m) : S.mins.replace('{m}', Math.max(1, m)));
}

// ---------- кошелёк ----------
async function loadWallet() {
  if (!runAuth() || typeof sb === 'undefined' || !sb) { shopWallet = null; renderShopWallet(); return null; }
  try {
    const w = await friendRpc('my_wallet', {});
    shopWallet = w && typeof w === 'object' && 'coins' in w ? w : null;
  } catch (e) {
    shopWallet = null;
  }
  shopWalletAt = Date.now();
  renderShopWallet();
  return shopWallet;
}
// После игры: что пришло в кошелёк — короткой всплывашкой «+15 🪙»
async function walletAfterGame() {
  if (!runAuth()) return;
  const before = shopWallet;
  await loadWallet();
  if (!before || !shopWallet) return;
  walletToast(shopWallet.coins - before.coins, shopWallet.gems - before.gems);
}
// Сервер сам сказал, сколько начислил (бой Приключения, Испытание)
function walletGot(coins, gems) {
  coins = Math.max(0, coins || 0);
  gems = Math.max(0, gems || 0);
  if (!coins && !gems) return;
  if (shopWallet) { shopWallet.coins += coins; shopWallet.gems += gems; renderShopWallet(); }
  walletToast(coins, gems);
  if (typeof flyCoins === 'function') flyCoins(gems > 0);
}
function walletToast(dc, dg) {
  const S = t().shop;
  const parts = [];
  if (dc > 0) parts.push(S.toastCoins.replace('{n}', dc));
  if (dg > 0) parts.push(S.toastGems.replace('{n}', dg));
  if (!parts.length) return;
  let el = document.getElementById('walletToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'walletToast';
    el.className = 'wallet-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = parts.join('  ');
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(walletToast.timer);
  walletToast.timer = setTimeout(() => el.classList.remove('show'), 2600);
}

function renderShopWallet() {
  // Те же монеты и кристаллы — вверху меню: они же открывают магазин
  const pills = document.getElementById('menuWallet');
  pills.classList.toggle('hidden', !shopWallet);
  if (shopWallet) {
    pills.innerHTML = '<span>' + coinSvg(20) + '<b>' + formatNum(shopWallet.coins) + '</b></span><span>' + gemSvg(20) + '<b>' + formatNum(shopWallet.gems) + '</b></span>';
    pills.setAttribute('aria-label', t().shop.coinsName + colon() + shopWallet.coins + ', ' + t().shop.gemsName + colon() + shopWallet.gems);
  }
  const box = document.getElementById('shopWallet');
  if (!box) return;
  const S = t().shop;
  if (!shopWallet) { box.innerHTML = ''; return; }
  box.innerHTML = '<span class="sw-chip" aria-label="' + escapeHtml(S.coinsName) + '">🪙 <b>' + shopWallet.coins + '</b></span>' +
    '<span class="sw-chip gem" aria-label="' + escapeHtml(S.gemsName) + '">💎 <b>' + shopWallet.gems + '</b></span>';
}

// ---------- витрина ----------
async function openShop(kind) {
  const m = document.getElementById('shopModal');
  m.classList.remove('hidden');
  if (kind && SHOP_KINDS.indexOf(kind) >= 0) shopKind = kind;
  shopState = runAuth() ? 'ok' : 'guest';
  renderShop();
  document.getElementById('shopScroll').scrollTop = 0;
  if (shopState !== 'ok') return;
  // Своё (купленное и награды), питомец с товарами дня и кошелёк — свежие
  const [, , w] = await Promise.all([typeof loadOnlineInfo === 'function' ? loadOnlineInfo() : null,
    typeof loadLook === 'function' ? loadLook() : null, loadWallet()]);
  shopState = w ? 'ok' : 'off';
  renderShop();
}
function closeShop() {
  document.getElementById('shopModal').classList.add('hidden');
  closeShopItem();
  // Из переписки сюда приходят за наклейками: купленный набор — сразу под рукой
  if (screen === 'chat') renderChatPad();
}

function renderShop() {
  const S = t().shop;
  document.getElementById('shopTitle').textContent = S.title;
  renderShopWallet();
  // Разделы
  const tabs = document.getElementById('shopTabs');
  const go = k => { shopKind = k; renderShop(); document.getElementById('shopScroll').scrollTop = 0; };
  const tab = (cls, on, html, kind) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls + (on ? ' sel' : '');
    b.innerHTML = html;
    b.dataset.kind = kind;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.onclick = () => go(kind);
    return b;
  };
  const sec = SHOP_SECTIONS.find(x => x[2].indexOf(shopKind) >= 0);
  document.getElementById('shopModal').dataset.sec = sec[0];
  tabs.replaceChildren(...SHOP_SECTIONS.map(x => tab('sh-tab', x === sec, '<i>' + x[1] + '</i><span>' + escapeHtml(S.sections[x[0]]) + '</span>', x === sec ? shopKind : x[2][0])));
  const subs = document.getElementById('shopSubs');
  subs.classList.toggle('hidden', sec[2].length < 2);
  subs.replaceChildren(...(sec[2].length < 2 ? [] : sec[2].map(k => tab('sh-sub', k === shopKind, escapeHtml(S.tabs[k]), k))));
  // Вкладок пять, ряд прокручивается: выбранная — на виду
  const on = subs.querySelector('.sel');
  if (on) subs.scrollLeft = on.offsetLeft - (subs.clientWidth - on.offsetWidth) / 2;
  renderShopShow(sec[0]);
  // Товары раздела; «Витрина» — товары дня и наборы
  const grid = document.getElementById('shopGrid');
  grid.className = 'sh-grid sh-' + shopKind;
  if (shopKind === 'deals') renderShopDeals(grid);
  else if (shopKind === 'skin' || shopKind === 'gear') renderShopByPet(grid, shopKind);
  else grid.replaceChildren(...SHOP_ITEMS.filter(i => i.kind === shopKind).map(shopItemButton));
  // Что сверху: вход, нет сети, или как копить
  const note = document.getElementById('shopNote');
  note.className = 'sh-note' + (shopState === 'ok' ? '' : ' warn');
  if (shopState === 'guest') note.innerHTML = '<span>' + escapeHtml(S.guest) + '</span> <button class="btn" type="button" onclick="closeShop(); openLogoutModal()">' + escapeHtml(S.login) + '</button>';
  else if (shopState === 'off') note.textContent = S.off;
  else note.textContent = shopWallet ? S.today.replace('{n}', shopWallet.today).replace('{m}', shopWallet.cap) : '';
  document.getElementById('shopEarnHead').textContent = S.earnHead;
  // Задания дня спрятаны (DAILY_EXTRAS) — и строки про них нет
  // Первая строка — серия дней (066); задание дня — после Испытания
  const earn = DAILY_EXTRAS ? S.earn.slice(0, 6).concat([S.earnQuest], S.earn.slice(6)) : S.earn;
  document.getElementById('shopEarn').innerHTML = earn.map(x => '<div class="sh-earn-row">' + escapeHtml(x) + '</div>').join('');
  document.getElementById('shopTrophy').textContent = S.trophy;
  document.getElementById('shopOk').setAttribute('aria-label', S.close);
}

// ---------- витрина сверху ----------
// Первый раздел — новинки листами: место, стиль боя, наклейки, рамка, эффект победы.
// Каждый день — другие; чего нет у игрока — вперёд. В остальных — то, что у него сейчас
function shopNews() {
  const day = Math.floor(Date.now() / 86400000);
  return ['place', 'board', 'sticker', 'frame', 'winfx'].map((kind, i) => {
    const all = SHOP_ITEMS.filter(x => x.kind === kind && (SHOP_NEW[kind] || []).indexOf(x.code) >= 0), free = all.filter(x => !shopOwned(kind, x.code));
    return (free.length ? free : all)[(day + i) % (free.length || all.length)];
  });
}
let shopShowKey = '';
function renderShopShow(sec) {
  const S = t().shop, box = document.getElementById('shopShow'), P = typeof myPet === 'function' ? myPet() : null;
  const slide = (cls, art, small, name, price, it) => {
    const b = document.createElement(it ? 'button' : 'div');
    if (it) { b.type = 'button'; b.onclick = () => openShopItem(it.kind, it.code); b.dataset.show = it.kind + ':' + it.code; }
    b.className = 'sh-slide ' + cls;
    b.innerHTML = '<span class="ss-art">' + art + '</span><span class="ss-plate"><span><small>' + escapeHtml(small) + '</small><b>' + escapeHtml(name) + '</b></span>' +
      (price ? '<em>' + escapeHtml(price) + '</em>' : '') + '</span>';
    return b;
  };
  // Перерисовываем, только когда есть что менять: иначе питомец вздрагивал бы на каждую вкладку
  const F = onlineInfo || {}, news = sec === 'deals' ? shopNews() : null;
  const key = JSON.stringify([sec, sec === 'game' && shopKind, currentLang, P, P && petOutfit(P), petLook && [petLook.place, petLook.board, petLook.thermo, petLook.winfx], (onlineInfo && onlineInfo.owned || []).length, F.frame, F.title, runAuth() && myAvatar(), shopBg(),
    news && news.map(it => it.code + shopOwned(it.kind, it.code) + shopPriceText(it))]);
  if (key === shopShowKey && box.firstChild) return;
  shopShowKey = key;
  box.className = 'sh-show ss-' + sec;
  if (news) {
    box.replaceChildren(...news.map(it => slide('s-' + it.kind, shopTryHtml(it.kind, it.code, true), (shopIsNew(it) ? S.fresh + ' · ' : '') + (S.kindNames[it.kind] || t().pass.kinds[it.kind]),
      shopName(it.kind, it.code), shopOwned(it.kind, it.code) ? S.owned : shopPriceText(it), it)));
    box.scrollLeft = 0;
  } else if (sec === 'pets' || sec === 'places') {
    const pl = myPlace(), who = P || 'badger';
    const el = slide('s-place', shopScene(pl) + '<span class="sha-pet">' + (P ? myPetHtml(P) : petHtml(who)) + '</span>', P ? S.now : S.kindNames.pet,
      sec === 'places' && pl ? shopName('place', pl) : petName(who), '');
    el.onclick = () => petReact(el, 'flip');
    box.replaceChildren(el);
  } else if (sec === 'me') {
    box.replaceChildren(slide('s-me', shopMeHtml({}), S.now, runAuth() ? myName() : S.sections.me, ''));
  } else {
    // «Игра»: то, что выбрано сейчас, а если ничего — новинка этой вкладки
    const k = shopKind, on = k === 'sticker' ? myStickerPacks()[0] : k === 'phrase' ? null : petLook && shopOwned(k, petLook[k]) ? petLook[k] : null;
    const list = SHOP_ITEMS.filter(x => x.kind === k), it = shopItem(k, on) || list.find(x => shopIsNew(x) && !shopOwned(k, x.code)) || list[0];
    box.replaceChildren(slide('s-' + k, shopTryHtml(k, it.code, true), on ? (k === 'sticker' ? S.owned : S.now) : S.kindNames[k] || t().pass.kinds[k], shopName(k, it.code), on ? '' : shopPriceText(it), it));
  }
}
// Сцена для примерки питомца: выбранное место, а без него — поляна с главного экрана
function shopScene(place, still) {
  if (place) return placeHtml(place, still);
  const key = ADV_WORLDS[Math.min(ADV_WORLDS.length - 1, Math.floor(advDone() / ADV_PER_WORLD))].key;
  return '<span class="place" style="background-image:' + sceneUrl(key, 'stage').replace(/"/g, '&quot;') + '"></span>';
}
// Свой кружок целиком: иконка, фон, рамка, имя и титул; что примеряют — вместо своего
function shopMeHtml(o) {
  const F = onlineInfo || {}, auth = runAuth(), icon = o.icon || (auth ? myAvatar() : 'shop-05'), bg = o.color || shopBg(), fr = o.frame || F.frame, ti = o.title || F.title;
  const art = icon ? iconArt(icon, 0) : '';
  return '<span class="sha-me"><span class="sha-ring' + (fr ? '' : ' plain') + '"' + (fr ? ' data-frame="' + fr + '"' : '') + '><span class="sha-face' + (art ? ' has-art' : '') + (isShinyBg(bg) ? ' shine' : '') +
    '" style="background:' + avatarBgCss(bg) + '">' + (art || escapeHtml(icon || avatarLetter(myName()))) + '</span>' + frameArtHtml(fr) + '</span>' +
    (o.phrase ? '<span class="sha-phrase">' + escapeHtml(shopName('phrase', o.phrase)) + '</span>'
      : '<span class="sm-text">' + (auth ? '<b>' + escapeHtml(myName()) + '</b>' : '') + (ti ? '<span class="sha-title">' + escapeHtml(t().pass.titles[ti] || ti) + '</span>' : '') + '</span>') + '</span>';
}
// Примерка: вещь так, как она будет выглядеть у игрока. small — на листе витрины, без движения
function shopTryHtml(kind, code, small) {
  if (kind === 'place' || kind === 'pet' || kind === 'skin' || kind === 'gear') {
    const mine = typeof myPet === 'function' ? myPet() : null;
    return shopScene(kind === 'place' ? code : myPlace()) + (kind === 'place' ? '<span class="sha-pet">' + (mine ? myPetHtml(mine) : petHtml('badger')) + '</span>' : shopArtHtml(kind, code));
  }
  if (kind === 'board') return boardMiniHtml(code, small ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0]);
  if (kind === 'sticker') return '<span class="sha-stk' + (small ? '' : ' all') + '">' + (small ? ['love', 'win', 'hi'] : STICKER_MOODS).map(m => stickerHtml('st-' + code + '-' + m)).join('') + '</span>';
  if (kind === 'winfx') return '<span class="sha-fx">' + winFxArtHtml(code) + '</span>';
  if (kind === 'thermo') return '<span class="sha-thermo">' + thermoMiniHtml(code) + '</span>';
  return shopMeHtml({ [kind]: code });
}
// Стиль боя можно попробовать пальцем: цифры набираются, точка встаёт на прямую
let shopTryNum = '';
function shopTryKey(key) {
  const art = document.getElementById('siArt'), out = art.querySelector('.bd-num'), k = key.textContent.trim();
  // У «стереть» вместо буквы рисунок (js/art.js) — узнаём её по классу
  shopTryNum = key.classList.contains('key-del') ? shopTryNum.slice(0, -1) : ((shopTryNum.length >= 2 ? '' : shopTryNum) + k).replace(/^0+/, '');
  const n = Number(shopTryNum);
  if (out) out.textContent = shopTryNum || '?';
  const dot = art.querySelector('.bd-line i:last-child');
  if (dot && n > 0) { dot.style.left = n + '%'; dot.style.background = '#a855f7'; }
  if (typeof sfx === 'function') sfx('key');
}

// Аура или облик чужого питомца: купить нельзя, пока его нет
function shopPetLocked(kind, code) {
  const who = typeof petItemFor === 'function' ? petItemFor(kind, code) : null;
  return !!who && !shopOwned('pet', who);
}
function shopItemButton(it) {
  const S = t().shop;
  const b = document.createElement('button');
  b.type = 'button';
  const own = shopOwned(it.kind, it.code), worn = shopWorn(it.kind, it.code), deal = !own && shopDealOf(it), locked = !own && shopPetLocked(it.kind, it.code);
  b.className = 'sh-item rar-' + it.rar + (it.gems ? ' rare' : '') + (own ? ' own' : '') + (worn ? ' worn' : '') + (deal ? ' deal' : '') + (locked ? ' locked' : '');
  // Самое длинное слово названия: по нему подбирается размер букв (styles.css)
  b.style.setProperty('--w', Math.max(...shopName(it.kind, it.code).split(/[\s-]+/).map(x => x.length)));
  b.dataset.kind = it.kind;
  b.dataset.code = it.code;
  b.innerHTML = (deal ? '<span class="sh-off">−' + deal.pct + '%</span>' : !own && shopIsNew(it) ? '<span class="sh-new">' + escapeHtml(S.fresh) + '</span>' : '') +
    '<span class="sh-art">' + shopArtHtml(it.kind, it.code) + '</span>' +
    '<span class="sh-name">' + escapeHtml(shopName(it.kind, it.code)) + '</span>' +
    '<span class="sh-price">' + (worn ? escapeHtml(shopWornText(it.kind)) : own ? escapeHtml(S.owned) : (locked ? '🔒 ' : '') +
      (deal ? '<s>' + escapeHtml(shopFullPriceText(it)) + '</s> ' : '') + escapeHtml(shopPriceText(it))) + '</span>';
  b.onclick = () => openShopItem(it.kind, it.code);
  return b;
}
function shopWornText(kind) { return SHOP_PICK.indexOf(kind) >= 0 ? t().shop.picked : t().shop.worn; }
function shopHead(text, sub) {
  const h = document.createElement('div');
  h.className = 'sh-head';
  h.innerHTML = '<b>' + escapeHtml(text) + '</b>' + (sub ? '<span>' + escapeHtml(sub) + '</span>' : '');
  return h;
}
// Облики и ауры — по питомцам: сначала то, что подходит всем (ауры стихий и
// звёзд), потом у каждого своё. Чужого питомца — с замком
function renderShopByPet(grid, kind) {
  const S = t().shop, parts = [];
  const items = SHOP_ITEMS.filter(i => i.kind === kind);
  const groups = [[null, items.filter(i => !petItemFor(kind, i.code))]].concat(PETS.map(k => [k, items.filter(i => petItemFor(kind, i.code) === k)]));
  groups.forEach(([k, list]) => {
    if (!list.length) return;
    parts.push(shopHead(k ? petName(k) : S.forAll, k && !shopOwned('pet', k) ? S.petLockedShort : ''));
    list.forEach(it => parts.push(shopItemButton(it)));
  });
  grid.replaceChildren(...parts);
}
// Витрина: три товара дня со скидкой и наборы
function renderShopDeals(grid) {
  const S = t().shop;
  const parts = [];
  const head = shopHead;
  // Товары дня знает только база: без входа — «после входа», без ответа
  // базы — ни слова (а не «у вас уже всё есть»)
  const deals = shopDeals(), known = typeof petLook !== 'undefined' && !!petLook;
  if (deals.length || shopState === 'guest' || known) parts.push(head(S.deals, deals.length ? shopDealsLeftText() : ''));
  // Нечётное число карточек в два столбца оставило бы дыру: первая — во всю ширину
  if (deals.length) deals.forEach((d, i) => { const b = shopItemButton(shopItem(d.kind, d.code)); if (!i && deals.length % 2) b.classList.add('wide'); parts.push(b); });
  else if (shopState === 'guest' || known) {
    const n = document.createElement('div');
    n.className = 'sh-empty';
    n.textContent = shopState === 'guest' ? S.dealsGuest : S.dealsNone;
    parts.push(n);
  }
  parts.push(head(S.bundles, S.bundlesSub));
  // Сначала наборы одной темы — они новые, потом питомцы с аурами
  SHOP_BUNDLES.slice().sort((a, b) => (shopBundlePet(a) ? 1 : 0) - (shopBundlePet(b) ? 1 : 0)).forEach(bd => {
    const b = document.createElement('button');
    b.type = 'button';
    const owned = shopBundleOwned(bd), price = shopBundlePrice(bd), full = shopBundleFull(bd);
    b.className = 'sh-bundle' + (owned ? ' own' : '') + (bd.currency === 'gems' ? ' rare' : '');
    b.dataset.bundle = bd.code;
    b.innerHTML = '<span class="sb-arts">' + shopBundleItems(bd).map(i => '<span class="sb-art k-' + i.kind + (shopOwned(i.kind, i.code) ? ' have' : '') + '">' +
      shopArtHtml(i.kind, i.code, shopBundlePet(bd)) + '</span>').join('') + '</span>' +
      '<span class="sb-text"><b>' + escapeHtml(S.bundleNames[bd.code]) + '</b><span>' + escapeHtml(owned ? S.bundleOwned :
        S.bundleHint.replace('{p}', bd.pct)) + '</span></span>' +
      '<span class="sb-price">' + (owned ? '✓' : (price < full ? '<s>' + escapeHtml(shopMoney(full, bd.currency)) + '</s>' : '') +
        '<b>' + escapeHtml(shopMoney(price, bd.currency)) + '</b>') + '</span>';
    b.onclick = () => openShopBundle(bd.code);
    parts.push(b);
  });
  grid.replaceChildren(...parts);
}

// Надето ли сейчас: иконка, фон, рамка, титул. Фраза не «надевается»
function shopWorn(kind, code) {
  if (kind === 'icon') return typeof myAvatar === 'function' && myAvatar() === code;
  if (kind === 'color') return typeof myColor === 'function' && myColor() === code;
  if (kind === 'frame' || kind === 'title') return !!onlineInfo && onlineInfo[kind] === code;
  // Питомец, аура и облик на нём, градусник и эффект победы (миграции 063–065)
  if (typeof petLook === 'undefined' || !petLook) return false;
  if (kind === 'pet') return petLook.pet === code;
  const p = typeof myPet === 'function' ? myPet() : null;
  if (kind === 'gear') return !!p && petOutfit(p).aura === code;
  if (kind === 'skin') return !!p && petItemFor('skin', code) === p && petOutfit(p).skin === shopSkinOf(code);
  if (kind === 'thermo' || kind === 'winfx' || kind === 'place' || kind === 'board') return petLook[kind] === code;
  return false;
}

// Название товара словами
function shopName(kind, code) {
  const S = t().shop, P = t().pass;
  if (kind === 'icon') return S.icons[code] || code;
  if (kind === 'color') return S.colors[code] || code;
  if (kind === 'frame') return P.frames[code] || code;
  if (kind === 'title') return P.titles[code] || code;
  if (kind === 'pet') return t().pets.names[code] || code;
  if (kind === 'skin') return petSkinName(shopSkinOf(code));
  if (kind === 'gear') return S.gear[code] || code;
  if (kind === 'thermo') return S.thermos[code] || code;
  if (kind === 'winfx') return S.winfxs[code] || code;
  if (kind === 'place') return S.places[code] || code;
  if (kind === 'board') return S.boards[code] || code;
  if (kind === 'sticker') return petName(code);
  return (t().say[code] || code);
}

// Фон своего кружка: выбранный или тот, что считается из имени. Без входа — океан
function shopBg() {
  return runAuth() && typeof colorOf === 'function' ? colorOf(myName()) : 'grad-ocean';
}

// Картинка товара: иконка на своём фоне, рамка вокруг своего кружка, кружок
// цвета, табличка титула, облачко фразы
// Облик из кода товара: badger_honey → honey
function shopSkinOf(code) { return code.slice(code.indexOf('_') + 1); }
// Аура — на питомце: на своём, если он есть, иначе на том, чья она, или на
// питомце набора
function shopAuraArt(code, petFor) {
  const a = PET_AURAS[code];
  const kind = a.pet || petFor || (typeof myPet === 'function' && myPet()) || PETS[0];
  return '<span class="sha-pet">' + petHtml(kind, { auras: [code] }) + '</span>';
}
function shopArtHtml(kind, code, petFor) {
  const bg = shopBg();
  if (kind === 'icon') {
    const art = iconArt(code, 0);
    return '<span class="sha-face' + (art ? ' has-art' : '') + (isShinyBg(bg) ? ' shine' : '') + '" style="background:' +
      avatarBgCss(bg) + '">' + (art || '🖼️') + '</span>';
  }
  if (kind === 'color') {
    return '<span class="sha-face' + (isShinyBg(code) ? ' shine' : '') + '" style="background:' + avatarBgCss(code) + '"></span>';
  }
  if (kind === 'frame') {
    const me = runAuth() && typeof myAvatar === 'function' ? myAvatar() : '';
    const art = me ? iconArt(me, 0) : '';
    const face = art || escapeHtml(me || (runAuth() ? avatarLetter(myName()) : '🙂'));
    return '<span class="sha-ring" data-frame="' + code + '"><span class="sha-face' + (art ? ' has-art' : '') +
      (isShinyBg(bg) ? ' shine' : '') + '" style="background:' + avatarBgCss(bg) + '">' + face + '</span>' + frameArtHtml(code) + '</span>';
  }
  if (kind === 'title') return '<span class="sha-title">' + escapeHtml(shopName(kind, code)) + '</span>';
  // Питомец — сам (свой — в наряде), облик — на своём питомце, аура — на том, чья она
  if (kind === 'pet') return '<span class="sha-pet">' + (shopOwned('pet', code) ? myPetHtml(code) : petHtml(code)) + '</span>';
  if (kind === 'skin') return '<span class="sha-pet">' + petHtml(petItemFor('skin', code), { skin: shopSkinOf(code) }) + '</span>';
  if (kind === 'gear') return shopAuraArt(code, petFor);
  if (kind === 'thermo') return thermoMiniHtml(code);
  if (kind === 'winfx') return '<span class="sha-fx">' + winFxArtHtml(code) + '</span>';
  // Место — со своим питомцем, стиль боя — прямая с кнопками, наклейки — три из восьми
  if (kind === 'place') {
    const p = petFor || (typeof myPet === 'function' && myPet()) || 'badger';
    return '<span class="sha-place">' + placeHtml(code, true) + '<img class="sha-mate" src="' + petImg(p, 'idle', shopOwned('pet', p) ? petSkinOn(p) : null) + '" alt="" draggable="false"></span>';
  }
  if (kind === 'board') return boardMiniHtml(code, [1, 2, 3]);
  if (kind === 'sticker') return '<span class="sha-stk">' + ['love', 'win', 'hi'].map(m => stickerHtml('st-' + code + '-' + m, true)).join('') + '</span>';
  return '<span class="sha-phrase">' + escapeHtml(shopName(kind, code)) + '</span>';
}

// ---------- карточка товара ----------
function openShopItem(kind, code) {
  shopOpenItem = { kind, code };
  renderShopItem();
  document.getElementById('shopItemModal').classList.remove('hidden');
}
function openShopBundle(code) {
  shopOpenItem = { bundle: code };
  renderShopItem();
  document.getElementById('shopItemModal').classList.remove('hidden');
}
function closeShopItem() {
  const m = document.getElementById('shopItemModal');
  if (m) m.classList.add('hidden');
  shopOpenItem = null;
}
// Что вещь даёт и где видна: питомец — характер, аура — чья, и т. п.
function shopItemAbout(kind, code) {
  const S = t().shop;
  if (kind === 'phrase') return S.phraseHint;
  if (kind === 'pet') return petHeroText(code) + ' ' + t().pets.who[code];
  if (kind === 'gear') {
    const who = petItemFor('gear', code);
    return S.gearHint + ' ' + (who ? S.gearFor.replace('{pet}', petName(who)) : S.gearAll);
  }
  if (kind === 'skin') return S.skinHint.replace('{pet}', petName(petItemFor('skin', code)));
  if (kind === 'thermo') return S.thermoHint;
  if (kind === 'winfx') return S.winfxHint;
  if (kind === 'place') return S.placeHint;
  if (kind === 'board') return S.boardHint;
  if (kind === 'sticker') return S.stickerHint;
  return '';
}
function renderShopItem() {
  if (!shopOpenItem) return;
  if (shopOpenItem.bundle) { renderShopBundle(); return; }
  const S = t().shop, P = t().pass;
  const { kind, code } = shopOpenItem;
  const it = shopItem(kind, code);
  const own = shopOwned(kind, code), worn = shopWorn(kind, code), deal = !own && shopDealOf(it);
  const card = document.querySelector('#shopItemModal .shop-item-card');
  card.className = 'modal-card shop-item-card rar-' + it.rar;
  // Примерка. Перерисовывается, только когда открыли другую вещь или она изменилась
  const stage = document.getElementById('siArt'), look = kind + ':' + code + ':' + own + currentLang + (typeof myPet === 'function' && myPet());
  stage.className = 'si-art si-' + kind;
  if (stage.dataset.look !== look || !stage.firstChild) {
    stage.dataset.look = look;
    stage.innerHTML = shopTryHtml(kind, code);
    shopTryNum = '';
    if (kind === 'board') stage.querySelector('.bd-line').insertAdjacentHTML('beforebegin', '<span class="bd-num">?</span>');
  }
  // Питомца можно потрогать: сделает сальто; кнопки — понажимать, эффект — запустить
  stage.onclick = e => {
    const key = e.target.closest('.key'), stk = e.target.closest('.stk');
    if (key) shopTryKey(key);
    else if (stk) { stk.classList.remove('hop'); void stk.offsetWidth; stk.classList.add('hop'); }
    else if (kind === 'winfx') playWinFx(code, false);
    else petReact(stage, 'flip');
  };
  document.getElementById('siKind').innerHTML = escapeHtml(P.kinds[kind] || S.kindNames[kind]) + ' · <span class="si-rar">' + escapeHtml(S.rarity[it.rar]) + '</span>';
  document.getElementById('siName').textContent = shopName(kind, code);
  const price = document.getElementById('siPrice');
  price.innerHTML = own ? escapeHtml(worn ? shopWornText(kind) : S.owned) :
    (deal ? '<s>' + escapeHtml(shopFullPriceText(it)) + '</s> ' : '') + escapeHtml(shopPriceText(it)) + (deal ? ' <span class="si-off">−' + deal.pct + '%</span>' : '');
  price.className = 'si-price' + (it.gems && !own ? ' gem' : '');
  const btn = document.getElementById('siBuy');
  const note = document.getElementById('siNote');
  note.className = 'si-note';
  note.textContent = shopItemAbout(kind, code);
  // Эффект победы — посмотреть прямо здесь
  const prev = document.getElementById('siPreview');
  prev.classList.toggle('hidden', kind !== 'winfx');
  prev.textContent = S.preview;
  prev.onclick = () => playWinFx(code, false);
  btn.disabled = false;
  btn.classList.remove('hidden');
  if (own) {
    if (kind === 'phrase' || kind === 'sticker') btn.classList.add('hidden');
    // Аура, облик, градусник, эффект победы, место и стиль боя снимаются той же кнопкой
    const pick = SHOP_PICK.indexOf(kind) >= 0, canOff = pick || kind === 'gear' || kind === 'skin' || kind === 'thermo' || kind === 'winfx';
    btn.textContent = worn ? (pick ? S.unpick : canOff ? S.unwear : kind === 'pet' ? t().pets.withYou : S.wornBtn) : kind === 'pet' ? t().pets.takeWith : pick ? S.pick : S.wear;
    btn.disabled = worn && !canOff;
    btn.onclick = () => shopWear(kind, code, worn);
    if ((kind === 'gear' || kind === 'skin') && !(typeof myPet === 'function' && myPet())) {
      btn.disabled = true;
      note.textContent = S.gearNoPet;
    }
  } else if (shopPetLocked(kind, code)) {
    // Аура или облик питомца, которого ещё нет: сначала он
    btn.textContent = S.buyFor.replace('{p}', shopPriceText(it));
    btn.disabled = true;
    note.className = 'si-note warn';
    note.textContent = S.petFirst.replace('{pet}', petName(petItemFor(kind, code)));
  } else if (shopState !== 'ok' || !shopWallet) {
    btn.textContent = shopState === 'guest' ? S.login : S.buyFor.replace('{p}', shopPriceText(it));
    btn.disabled = shopState !== 'guest';
    btn.onclick = () => { closeShop(); openLogoutModal(); };
    note.textContent = shopState === 'guest' ? S.guest : S.off;
  } else {
    const p = shopPrice(it);
    const have = it.gems ? shopWallet.gems : shopWallet.coins, need = it.gems ? p.gems : p.coins;
    btn.textContent = S.buyFor.replace('{p}', shopPriceText(it));
    if (have < need) {
      btn.disabled = true;
      note.className = 'si-note warn';
      // Сколько не хватает и за что дают: кристаллы — не за любую игру
      note.innerHTML = escapeHtml(S.notEnough.replace('{p}', (need - have) + (it.gems ? ' 💎' : ' 🪙'))) +
        '<span class="si-how">' + escapeHtml(it.gems ? S.gemsHow : DAILY_EXTRAS ? S.coinsHow : S.coinsHowNoQuests) + '</span>';
    }
    btn.onclick = () => shopBuy(kind, code);
  }
  document.getElementById('siBack').textContent = S.back;
}
// Карточка набора: три вещи, что уже есть — отмечено, цена за недостающее
function renderShopBundle() {
  const S = t().shop;
  const bd = shopBundle(shopOpenItem.bundle);
  const items = shopBundleItems(bd), owned = shopBundleOwned(bd), price = shopBundlePrice(bd), full = shopBundleFull(bd);
  const card = document.querySelector('#shopItemModal .shop-item-card');
  card.className = 'modal-card shop-item-card rar-' + (bd.currency === 'gems' ? 'legend' : 'epic');
  const art = document.getElementById('siArt');
  art.className = 'si-art si-bundle';
  art.innerHTML = items.map(i => '<span class="sb-art k-' + i.kind + (shopOwned(i.kind, i.code) ? ' have' : '') + '">' + shopArtHtml(i.kind, i.code, shopBundlePet(bd)) + '</span>').join('');
  art.onclick = null;
  art.dataset.look = '';
  document.getElementById('siKind').innerHTML = escapeHtml(S.bundle) + ' · <span class="si-rar">−' + bd.pct + '%</span>';
  document.getElementById('siName').textContent = S.bundleNames[bd.code];
  const pr = document.getElementById('siPrice');
  pr.innerHTML = owned ? escapeHtml(S.bundleOwned) : (price < full ? '<s>' + escapeHtml(shopMoney(full, bd.currency)) + '</s> ' : '') + escapeHtml(shopMoney(price, bd.currency));
  pr.className = 'si-price' + (bd.currency === 'gems' && !owned ? ' gem' : '');
  const note = document.getElementById('siNote');
  note.className = 'si-note';
  note.innerHTML = items.map(i => '<span class="si-line">' + (shopOwned(i.kind, i.code) ? '✓ ' : '• ') + escapeHtml(shopName(i.kind, i.code)) +
    ' <small>' + escapeHtml(shopOwned(i.kind, i.code) ? S.owned : shopFullPriceText(i)) + '</small></span>').join('') +
    (owned ? '' : '<span class="si-how">' + escapeHtml(S.bundleHint.replace('{p}', bd.pct)) + '</span>');
  document.getElementById('siPreview').classList.add('hidden');
  const btn = document.getElementById('siBuy');
  btn.classList.remove('hidden');
  btn.disabled = owned;
  if (owned) btn.textContent = S.bundleOwned;
  else if (shopState !== 'ok' || !shopWallet) {
    btn.textContent = shopState === 'guest' ? S.login : S.buyBundle.replace('{p}', shopMoney(price, bd.currency));
    btn.disabled = shopState !== 'guest';
    btn.onclick = () => { closeShop(); openLogoutModal(); };
  } else {
    btn.textContent = S.buyBundle.replace('{p}', shopMoney(price, bd.currency));
    const have = bd.currency === 'gems' ? shopWallet.gems : shopWallet.coins;
    if (have < price) {
      btn.disabled = true;
      note.innerHTML += '<span class="si-how warn">' + escapeHtml(S.notEnough.replace('{p}', shopMoney(price - have, bd.currency))) + '</span>';
    }
    btn.onclick = () => shopBuyBundle(bd.code);
  }
  document.getElementById('siBack').textContent = S.back;
}

function shopBuyError(e) {
  const S = t().shop;
  const who = shopOpenItem && shopOpenItem.kind && typeof petItemFor === 'function' ? petItemFor(shopOpenItem.kind, shopOpenItem.code) : null;
  const m = /not_enough/.test(e.message) ? S.notEnoughShort : /already_owned/.test(e.message) ? S.owned :
    /pet_locked/.test(e.message) && who ? S.petFirst.replace('{pet}', petName(who)) : friendErrorText(e.message);
  const note = document.getElementById('siNote');
  note.className = 'si-note warn';
  note.textContent = m;
}
// Купленное — сразу своё, не дожидаясь my_online; питомец, цены наборов и
// товары дня — свежие из базы
function shopGotItems(list) {
  if (onlineInfo) onlineInfo.owned = (onlineInfo.owned || []).concat(list.map(x => ({ kind: x[0], code: x[1] })));
}
async function shopAfterBuy() {
  if (typeof loadLook === 'function') await loadLook();
  renderShop();
  renderShopItem();
  const note = document.getElementById('siNote');
  note.className = 'si-note good';
  note.textContent = t().shop.bought;
  if (typeof sfx === 'function') sfx('buy');
  // Купленное подпрыгивает, из него летят звёзды
  const art = document.getElementById('siArt');
  art.classList.remove('got'); void art.offsetWidth; art.classList.add('got');
  if (typeof Fx !== 'undefined') Fx.got(art);
}
async function shopBuy(kind, code) {
  const btn = document.getElementById('siBuy');
  btn.disabled = true;
  let r;
  try {
    r = await friendRpc('shop_buy', { p_kind: kind, p_code: code });
  } catch (e) {
    btn.disabled = false;
    shopBuyError(e);
    return;
  }
  if (r && typeof r.coins === 'number' && shopWallet) { shopWallet.coins = r.coins; shopWallet.gems = r.gems; }
  shopGotItems([[kind, code]]);
  await shopAfterBuy();
}
async function shopBuyBundle(code) {
  const btn = document.getElementById('siBuy');
  btn.disabled = true;
  let r;
  try {
    r = await friendRpc('shop_buy_bundle', { p_code: code });
  } catch (e) {
    btn.disabled = false;
    shopBuyError(e);
    return;
  }
  if (r && typeof r.coins === 'number' && shopWallet) { shopWallet.coins = r.coins; shopWallet.gems = r.gems; }
  shopGotItems(shopBundle(code).items.map(x => x.split(':')));
  await shopAfterBuy();
}

// Надеть купленное: иконка, фон, рамка, титул — тем же путём, что и награды в
// профиле; питомец, его ауры и облики, градусник и эффект победы — своими
// запросами. Аура или облик другого своего питомца сначала зовёт его.
// Надетые аура, облик, градусник и эффект той же кнопкой снимаются
async function shopWear(kind, code, off) {
  try {
    if (kind === 'icon') await chooseAvatar(code);
    else if (kind === 'color') await chooseColor(code);
    else if (kind === 'frame' || kind === 'title') await chooseStyle(kind, code);
    else if (kind === 'pet') await petChoose(code);
    else if (kind === 'gear' || kind === 'skin') {
      const who = petItemFor(kind, code);
      if (who && who !== myPet()) await petChoose(who);
      if (kind === 'gear') await petWearGear('aura', off ? null : code);
      else await petWearGear('skin', off ? null : shopSkinOf(code));
    }
    else if (kind === 'thermo' || kind === 'winfx' || kind === 'place' || kind === 'board') {
      const v = off ? null : code;
      await friendRpc({ thermo: 'set_thermo', winfx: 'set_winfx', place: 'set_place', board: 'set_board' }[kind], { p_code: v });
      if (petLook) petLook[kind] = v;
      if (kind === 'thermo') applyThermoSkin();
      else if (kind === 'place') renderHero();
      else if (kind === 'board') applyBoard();
      else if (v) playWinFx(v, false);
    }
  } catch (e) {
    shopBuyError(e);
    return;
  }
  if (!off && typeof sfx === 'function') sfx('equip');
  renderShop();
  renderShopItem();
}

// ---------- подарок (миграции 068 и 069) ----------
// Разовое начисление от базы — перерасчёт наград по новым ставкам: econ2 — всё
// вдвое, econ3 — Приключение из десяти миров. У каждого свои слова (lead). Показывается
// один раз красивым окном; «Забрать!» отмечает его показанным, кошелёк
// перечитывается, всплывает «+X 🪙 +Y 💎». База без 068 — молчим
let giftShown = null;
async function checkGift() {
  // Нет подарка — может ждать праздник: Приключение пройдено до того, как у него появился финал
  if (!runAuth() || typeof sb === 'undefined' || !sb || giftShown) { finaleCheck(true); return; }
  let g = null;
  try { g = await friendRpc('my_gift', { p_v: 2 }); } catch (e) {}
  if (!g || !g.code || giftShown) { finaleCheck(true); return; }
  giftShown = g;
  const G = t().shop.gift;
  document.getElementById('gfTitle').textContent = G.title;
  document.getElementById('gfLead').textContent = g.code === 'econ2' ? G.leadAll : G.lead;
  document.getElementById('gfGot').innerHTML = '<small>' + escapeHtml(G.got) + '</small>' +
    (g.coins ? '<b class="gf-coins">+' + g.coins + ' 🪙</b>' : '') + (g.gems ? '<b class="gf-gems">+' + g.gems + ' 💎</b>' : '');
  document.getElementById('gfMore').textContent = G.more;
  document.getElementById('gfOk').textContent = G.ok;
  document.getElementById('giftModal').classList.remove('hidden');
  if (typeof sfx === 'function') sfx('chest');
}
async function giftCollect() {
  const g = giftShown;
  document.getElementById('giftModal').classList.add('hidden');
  if (!g) return;
  try { await friendRpc('gift_seen', { p_code: g.code }); } catch (e) {}
  if (typeof celebrate === 'function') celebrate('gift:' + g.code, ['🪙', '💎', '✨', '🎁'], true);
  if (typeof sfx === 'function') sfx('buy');
  walletToast(g.coins, g.gems);
  if (typeof loadWallet === 'function') loadWallet();
  setTimeout(() => finaleCheck(true), 1600);
}
