// Всё, что идёт через Supabase: аккаунт и профиль, друзья и приглашения,
// партии с друзьями, задания и достижения, сигналы Realtime, переписка,
// уведомления, Испытание. Здесь же обучение и шторка «Передайте телефон»:
// они стояли в этом месте исходного файла, а порядок объявлений не меняли.

// ================= SUPABASE: обновления и таблица рекордов =================
const SUPABASE_URL = "https://fzakcsvyceqsnowvkxfu.supabase.co";
const SUPABASE_KEY = "sb_publishable_F-68zKeUGcA9i3bgqKtr6w_TElrOvg5";
const APP_VERSION = "1"; // повышайте вручную в Supabase (game_config.app_version) после каждого реального обновления кода

let sb = null;
try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) {}

// Параметры сложности «Забега» — можно менять в Supabase (game_config.run_config), без деплоя
let RUN_CONFIG = {
  start_range: 10, growth: 2.2, range_cap: 2000,
  buffer_start: 5, buffer_shrink: 1, squeeze_start: 8, min_attempts: 3
};

async function checkRemoteConfig() {
  if (!sb) return;
  try {
    const { data, error } = await sb.from('game_config').select('app_version, announcement, run_config').eq('id', 1).single();
    if (error || !data) return;
    if (data.run_config && typeof data.run_config === 'object') {
      RUN_CONFIG = Object.assign({}, RUN_CONFIG, data.run_config);
    }
    const banner = document.getElementById('updateBanner');
    if (data.app_version && String(data.app_version) !== APP_VERSION) {
      banner.textContent = t().updateAvailable;
      // После перезагрузки от обновления длинной заставки нет: игрок уже ждал
      banner.onclick = () => { try { sessionStorage.setItem('hc_upd', '1'); } catch (e) {} location.reload(); };
      banner.classList.remove('hidden');
    } else if (data.announcement && localStorage.getItem('hc_ann_seen') !== data.announcement) {
      banner.textContent = data.announcement;
      banner.onclick = () => {
        localStorage.setItem('hc_ann_seen', data.announcement);
        banner.classList.add('hidden');
      };
      banner.classList.remove('hidden');
    }
  } catch (e) {}
}

// ================= ЗАБЕГ: аккаунт (имя + PIN, без email/пароля) =================
function runAuth() {
  const u = localStorage.getItem('hc_run_user');
  const p = localStorage.getItem('hc_run_pin');
  return (u && p) ? { username: u, pin: p } : null;
}

function runLogout() {
  localStorage.removeItem('hc_run_user');
  localStorage.removeItem('hc_run_pin');
  localStorage.removeItem('hc_run_since');
  localStorage.removeItem('hc_run_avatar');
  profileInfo = null;
  progressInfo = null;
  renderQuestCard();
  stopSignals();
  stopSeen();
}

// ================= ПРОФИЛЬ: иконка, имя, PIN =================
// Что сервер знает о своём аккаунте. null — не знаем: нет сети или сервер
// ещё без профиля (миграция не применена). Тогда новых кнопок не показываем
let profileInfo = null;

async function syncProfile() {
  const auth = runAuth();
  if (!auth || !sb) return null;
  let data;
  try {
    data = await friendRpc('my_profile');
  } catch (e) {
    return null;
  }
  if (!data || typeof data !== 'object' || !('since' in data) || myName() !== auth.username) return null;
  // Имя освобождается сразу после смены. Если его занял другой человек и
  // PIN совпал, по одному имени и PIN не понять, что аккаунт уже чужой.
  // Дата создания у каждого аккаунта своя — по ней и понятно
  const known = localStorage.getItem('hc_run_since');
  if (known && data.since && known !== String(data.since)) {
    signedOutElsewhere(t().run.ownerChanged);
    return null;
  }
  if (data.since) localStorage.setItem('hc_run_since', String(data.since));
  // Старый сервер цвета не знает — тогда свой выбор не трогаем
  setMyLook(data.avatar || '', 'color' in data ? (data.color || '') : myColor());
  profileInfo = data;
  // Обучение прошли, пока не были в аккаунте, — отметить в базе
  if ('tutorialDone' in data && !data.tutorialDone && tutorialComplete()) {
    friendRpc('tutorial_finished', {}).then(() => { if (profileInfo) profileInfo.tutorialDone = true; }).catch(() => {});
  }
  // Приключение: пройденное в телефоне и в базе сводим к большему
  advSync();
  updateAccountChip();
  return data;
}

// Чип с именем ученика живёт рядом с переключателем языка и показывается
// только в хабе Испытания — во время самой игры он лишний и легко нажать случайно
// Кружок с буквой: первая буква имени и цвет, который из имени же и
// считается — у каждого свой и не меняется от входа к входу. Array.from, а
// не [0]: имя может начинаться с эмодзи, и половинка суррогатной пары
// нарисовалась бы квадратиком
const AVATAR_COLORS = ['#fbbf24', '#34d399', '#60a5fa', '#f472b6',
                       '#a78bfa', '#fb923c', '#2dd4bf', '#a3e635'];
function avatarColor(name) {
  let h = 0;
  for (const ch of String(name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
function avatarLetter(name) {
  const first = Array.from(String(name || '').trim())[0];
  return first ? first.toUpperCase() : '?';
}
// Набор иконок. Вторая копия — в базе (avatar_choices), они сверяются тестом.
// Только животные из готового списка: свободный текст в кружке у детского
// приложения — лишний риск, а набор проверяет сама база
// Цвета фона на выбор. Вторая копия — в базе (avatar_colors), сверяются
// тестом. Первые восемь — те же, что считаются из имени: кто цвет не
// выбирал, у того он и остаётся прежним. Последние четыре — градиенты: в
// базе они записаны словом, как рисовать — в js/art.js (AVATAR_GRAD)
const AVATAR_BG = ['#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#a78bfa', '#fb923c', '#2dd4bf', '#a3e635', '#f87171', '#e2e8f0', '#fde047', '#fda4af', '#93c5fd', '#c4b5fd', '#86efac', '#1e293b', 'grad-sunset', 'grad-ocean', 'grad-candy', 'grad-forest'];
// Пять тем по восемь: лес, джунгли и саванна, море, дом и ферма, сказка
const AVATAR_CHOICES = ['🦊', '🐻', '🦉', '🦔', '🦝', '🦌', '🐸', '🦋', '🦁', '🐯', '🐵', '🐘', '🦒', '🦓', '🐼', '🐨', '🐬', '🐙', '🦈', '🐢', '🐧', '🦀', '🦭', '🐊', '🐶', '🐱', '🐰', '🐹', '🐥', '🦙', '🐝', '🐴', '🦄', '👽', '👻', '🧚', '🎃', '⛄', '🦕', '👾'];

// Иконки других игроков: имя → { icon, color }; пустые — буква и цвет из
// имени. Заполняется по мере того, как имена появляются в списках, заново —
// при входе в «Друзья»
const avatarCache = {};

function myName() {
  const a = runAuth();
  return a ? a.username : null;
}

// Своя иконка и цвет хранятся с именем: после выхода и входа под другим
// аккаунтом чужие не должны остаться в шапке
function myLook() {
  try {
    const v = JSON.parse(localStorage.getItem('hc_run_avatar') || 'null');
    if (v && v.user === myName()) return { avatar: v.avatar || '', color: v.color || '' };
  } catch (e) {}
  return { avatar: '', color: '' };
}
function setMyLook(avatar, color) {
  try {
    localStorage.setItem('hc_run_avatar',
      JSON.stringify({ user: myName(), avatar: avatar || '', color: color || '' }));
  } catch (e) {}
}
function myAvatar() { return myLook().avatar; }
function myColor() { return myLook().color; }
function setMyAvatar(avatar) { setMyLook(avatar, myColor()); }
function setMyColor(color) { setMyLook(myAvatar(), color); }

function avatarOf(name) {
  if (name && name === myName()) return myAvatar();
  if (botOf(name)) return botOf(name).icon;
  return (avatarCache[name] || {}).icon || '';
}

// Выбранный цвет, а если не выбран — тот, что считается из имени
function colorOf(name) {
  if (botOf(name)) return botOf(name).color;
  const chosen = (name && name === myName()) ? myColor() : (avatarCache[name] || {}).color;
  return chosen || avatarColor(name);
}

function paintAvatar(el, name) {
  const icon = avatarOf(name);
  // Иконка — рисунком (js/art.js); иконка, которой в наборе уже нет, — эмодзи; без иконки — буква
  const art = icon ? iconArt(icon, 0) : '';
  if (art) el.innerHTML = art; else el.textContent = icon || avatarLetter(name);
  el.classList.toggle('has-icon', !!icon);
  el.classList.toggle('has-art', !!art);
  const bg = colorOf(name);
  el.style.background = avatarBgCss(bg);
  el.classList.toggle('shine', isShinyBg(bg));
  // Прошёл всё Приключение — на большой иконке в профиле корона (js/finale.js)
  if (el.id === 'pfAvatar' && name === myName() && advChampion()) el.insertAdjacentHTML('beforeend', '<img class="pf-crown" src="icons/crown.webp" alt="" draggable="false">');
  // Рамка с пути — тонким кольцом и на маленьких кружках; живая (js/deco.js) — рисунком вокруг
  const fr = name === myName() ? (typeof onlineInfo !== 'undefined' && onlineInfo && onlineInfo.frame) : (avatarCache[name] || {}).frame;
  if (el.id !== 'pfAvatar') { if (fr) el.dataset.frame = fr; else delete el.dataset.frame; }
  el.insertAdjacentHTML('beforeend', frameArtHtml(fr));
  el.dataset.avatarFor = name;
}

function repaintAvatarsOf(name) {
  document.querySelectorAll('.avatar[data-avatar-for], #pfAvatar[data-avatar-for]').forEach(el => {
    if (el.dataset.avatarFor === name) paintAvatar(el, name);
  });
}

// Узнаём иконки тех, кого видно в списке, одним запросом — и только тех,
// чьих иконок ещё не знаем. Сервер без профиля отвечает ошибкой: тогда
// остаются буквы, и больше не спрашиваем
let avatarsSupported = true;
let facesSupported = true;
async function fetchAvatars(names) {
  if (!avatarsSupported || !runAuth()) return;
  const me = myName();
  const want = [...new Set(names)].filter(n =>
    n && n !== me && String(n).charAt(0) !== '#' && !(n in avatarCache)).slice(0, 200);
  if (!want.length) return;
  let rows;
  // С рамкой и титулом (миграция 053), а без неё — как раньше
  try {
    if (facesSupported) rows = await friendRpc('faces_for', { p_names: want });
  } catch (e) {
    if (/faces_for|function|schema/i.test(e.message)) facesSupported = false; else return;
  }
  if (!facesSupported) {
    try {
      rows = await friendRpc('avatars_for', { p_names: want });
    } catch (e) {
      if (/avatars_for|function|schema/i.test(e.message)) avatarsSupported = false;
      return;
    }
  }
  want.forEach(n => { avatarCache[n] = { icon: '', color: '' }; });
  (Array.isArray(rows) ? rows : []).forEach(r => {
    avatarCache[r.username] = { icon: r.avatar || '', color: r.color || '', frame: r.frame || '', title: r.title || '' };
  });
  document.querySelectorAll('.avatar[data-avatar-for]').forEach(el => {
    if (want.indexOf(el.dataset.avatarFor) >= 0) paintAvatar(el, el.dataset.avatarFor);
  });
}

function updateAccountChip() {
  const chip = document.getElementById('accountChip');
  const auth = runAuth();
  // Профиль — вкладка нижнего меню. Без аккаунта она же — настройки: язык,
  // тема и звук должны быть под рукой и у того, кто ещё не вошёл.
  // Друзья — соседняя вкладка, видна и без аккаунта: иначе про друзей никто
  // не узнает, пока случайно не зайдёт к друзьям. Нажатие приведёт ко входу
  const box = document.getElementById('accountFace');
  box.classList.toggle('guest', !auth);
  box.classList.toggle('champ', !!auth && advChampion());
  const face = document.getElementById('accountChipName');
  if (auth) {
    paintAvatar(face, auth.username);
    box.style.background = avatarBgCss(colorOf(auth.username));
    chip.title = auth.username;
  } else {
    face.textContent = '⚙';
    box.style.background = '';
    chip.title = t().run.settings;
  }
  chip.setAttribute('aria-label', chip.title);
  document.getElementById('tNavMe').textContent = auth ? t().navMe : t().run.settings;
}

// «Играть» в нижнем меню — то же, что «В меню»
function navPlay() {
  if (screen !== 'mode') quitToMenu();
}

// Значок на кнопке считает и непрочитанные фразы, и неотвеченные заявки:
// и то и другое ждёт ответа
function setFriendsBadge(rows) {
  const n = (rows || []).reduce((sum, r) =>
    sum + (r.unread || 0) + (r.relation === 'incoming' ? 1 : 0), 0);
  const badge = document.getElementById('friendsBadge');
  badge.textContent = n > 9 ? '9+' : String(n);
  badge.classList.toggle('hidden', n === 0);
}

// Тексты окна отдельно от открытия: язык меняют прямо в этом окне, и оно
// должно тут же заговорить на новом, не закрываясь
function fillProfile() {
  const auth = runAuth();
  const L = t();
  const face = document.getElementById('pfAvatar');
  face.classList.toggle('guest', !auth);
  // Рамка кружка — своя (с пути, из магазина, рамка лиги, полученная раньше)
  // или фирменная, золотая с оранжевым
  face.dataset.frame = auth ? ((typeof onlineInfo !== 'undefined' && onlineInfo && onlineInfo.frame) || 'base') : '';
  const ttl = document.getElementById('pfTitle');
  const myTitle = auth && typeof onlineInfo !== 'undefined' && onlineInfo && onlineInfo.title;
  ttl.textContent = myTitle ? t().pass.titles[myTitle] : '';
  ttl.classList.toggle('hidden', !myTitle);
  if (typeof renderStylePicker === 'function') renderStylePicker();
  document.getElementById('tPfStyle').textContent = t().pass.styleHead;
  if (auth) {
    paintAvatar(face, auth.username);
  } else {
    face.textContent = '⚙';
    face.style.background = '';
  }
  document.getElementById('accountName').textContent = auth ? auth.username : L.run.settings;
  document.getElementById('tAccountTitle').textContent = '';
  // Старый PIN из 4 цифр — предложить сменить на 6
  const short = !!(auth && /^[0-9]{4}$/.test(auth.pin || ''));
  const warn = document.getElementById('pfPinShort');
  warn.textContent = short ? L.run.pinShort : '';
  warn.classList.toggle('hidden', !short);
  fillProgressProfile();
  document.getElementById('pfAccount').classList.toggle('hidden', !auth);
  document.getElementById('pfLogout').classList.toggle('hidden', !auth);
  document.getElementById('tDeleteAccount').classList.toggle('hidden', !auth);
  document.getElementById('tSignIn').classList.toggle('hidden', !!auth);
  document.getElementById('tSignIn').textContent = L.run.signIn;
  document.getElementById('tLangLabel').textContent = L.run.language;
  document.getElementById('tProfileDone').textContent = L.run.done;
  document.getElementById('tLogoutStart').textContent = L.run.logout;
  document.getElementById('tLogoutCancel').textContent = L.run.cancel;
  document.getElementById('tLogoutConfirm').textContent = L.run.logout;
  document.getElementById('tAvatarStart').textContent =
    colorsSupported() ? L.run.avatarColorChange : L.run.avatarChange;
  document.getElementById('tRenameStart').textContent = L.run.renameStart;
  document.getElementById('tNamePinHead').textContent = L.run.namePin;
  document.getElementById('tBlockedHead').textContent = L.online.blHead;
  document.getElementById('tRenameSave').textContent = L.run.save;
  document.getElementById('tRenameCancel').textContent = L.run.cancel;
  document.getElementById('renameInput').placeholder = L.run.renameNew;
  document.getElementById('tPinStart').textContent = L.run.pinStart;
  document.getElementById('tPinSave').textContent = L.run.save;
  document.getElementById('tPinCancel').textContent = L.run.cancel;
  document.getElementById('pinOld').placeholder = L.run.pinOld;
  document.getElementById('pinNew').placeholder = L.run.pinNew;
  document.getElementById('pinHintNew').placeholder = L.run.pinHintNew;
  // Иконки, имя и PIN — только когда сервер умеет профиль
  document.getElementById('pfAvatarBox').classList.toggle('hidden', !(auth && profileInfo));
  face.classList.toggle('editable', !!(auth && profileInfo));
  document.getElementById('pfEdit').classList.toggle('hidden', !(auth && profileInfo));
  document.getElementById('pfBlockedFold').classList.toggle('hidden', !(auth && profileInfo));
  document.getElementById('tMoreHead').textContent = L.more;
  // Сетка иконок (больше сотни кнопок с картинками) — только когда она открыта:
  // окно профиля перерисовывается до пяти раз, пока приходят ответы сервера,
  // и каждый раз строить свёрнутую сетку заново стоило полсекунды на слабом телефоне
  if (auth && profileInfo && !document.getElementById('avGrid').classList.contains('hidden')) renderAvatarGrid();
  if (auth) {
    paintPinButton();
    document.getElementById('tLogoutAsk').textContent = L.run.logoutAsk.replace('{name}', auth.username);
    document.getElementById('tDeleteAccount').textContent = L.online.deleteAccount;
    renderPushToggle();
  }
}

function openLogoutModal() {
  const auth = runAuth();
  askLogout(false);
  hideOwnPin();
  showAvatarPicker(false);
  openRename(false);
  openPinChange(false);
  document.getElementById('pfEditFold').open = false;
  document.getElementById('pfMoreFold').open = false;
  ['avNote', 'renameNote', 'pinNote'].forEach(id => setNote(id, ''));
  fillProfile();
  if (auth) loadOnlineInfo().then(() => { if (!document.getElementById('logoutModal').classList.contains('hidden')) fillProfile(); });
  if (auth) {
    setNote('pushNote', '');
    loadPushState();
    // Свежие иконку и «сколько ждать до смены имени» — с сервера; пока они
    // идут, окно уже открыто с тем, что известно
    syncProfile().then(() => {
      if (!document.getElementById('logoutModal').classList.contains('hidden')) fillProfile();
    });
    loadProgress().then(() => {
      if (!document.getElementById('logoutModal').classList.contains('hidden')) fillProfile();
    });
  }
  document.getElementById('logoutModal').classList.remove('hidden');
}

function openPinFromWarn() {
  document.getElementById('pfEditFold').open = true;
  openPinChange(true);
  document.getElementById('pinBox').scrollIntoView({ block: 'center' });
}

function showAvatarPicker(show) {
  if (show && runAuth() && profileInfo) renderAvatarGrid();
  document.getElementById('avGrid').classList.toggle('hidden', !show);
}

function toggleAvatarPicker() {
  showAvatarPicker(document.getElementById('avGrid').classList.contains('hidden'));
}

// Сервер умеет цвет — значит, миграция с цветом применена
function colorsSupported() {
  return !!(profileInfo && 'color' in profileInfo);
}

function renderAvatarGrid() {
  const grid = document.getElementById('avGrid');
  const me = myName();
  const current = myAvatar();
  const bg = colorOf(me);
  grid.innerHTML = '';
  // Сверху — цвета фона, два ряда по пять; ниже — буква и животные уже на
  // выбранном цвете: сразу видно, как это будет выглядеть
  // Награды лиг — только полученные: рейтинга больше нет (миграция 062), а
  // заработанное осталось в коллекции
  const rewardsOf = kind => LEAGUE_REWARDS.filter(r => r.kind === kind && passOwns(kind, r.value)).map(r => r.value);
  if (colorsSupported()) {
    AVATAR_BG.concat(rewardsOf('color')).concat(onlineInfo ? PASS_COLORS : []).concat(shopOwnedCodes('color')).forEach(color => {
      const c = document.createElement('button');
      const locked = PASS_COLORS.indexOf(color) >= 0 && !passOwns('color', color);
      if (locked && passHiddenSource('color', color)) return;
      c.className = 'av-color' + (color === bg ? ' sel' : '') + (locked ? ' locked' : '') + (isShinyBg(color) ? ' shine' : '');
      c.dataset.color = color;
      c.style.background = avatarBgCss(color);
      c.setAttribute('aria-label', color);
      c.onclick = () => chooseColor(color);
      grid.appendChild(c);
    });
    const sep = document.createElement('div');
    sep.className = 'av-sep';
    grid.appendChild(sep);
  }
  // Первая клетка — буква: вернуться к ней можно так же, как выбрать иконку
  // Иконка за обучение — когда сервер о ней знает (миграция 037)
  const tutIcon = profileInfo && 'tutorialDone' in profileInfo ? [TUTORIAL_ICON] : [];
  // Иконки за серию заданий — когда сервер знает задания (миграция 041).
  // Пока задания спрятаны (DAILY_EXTRAS) — только уже открытые
  const questIcons = progressInfo ? QUEST_ICONS.map(q => q.icon).filter(i => DAILY_EXTRAS || questIconOpen(i)) : [];
  // Иконки боссов Приключения — когда база о них знает (миграция 049)
  const advIcons = advServer ? ADV_PICK_BOSSES : [];
  const passIcons = onlineInfo ? PASS_ICONS : [];
  const shopIcons = shopOwnedCodes('icon');
  ['', ...AVATAR_CHOICES, ...rewardsOf('icon'), ...tutIcon, ...questIcons, ...advIcons, ...passIcons, ...shopIcons].forEach((icon, i) => {
    // Награды — отдельным блоком после обычных: их не выбирают, а заслуживают
    if (i === AVATAR_CHOICES.length + 1) {
      const sep = document.createElement('div');
      sep.className = 'av-sep';
      grid.appendChild(sep);
    }
    const b = document.createElement('button');
    const locked = icon === TUTORIAL_ICON ? !tutorialIconOpen()
      : questIconDays(icon) ? !questIconOpen(icon)
      : ADV_ICONS.indexOf(icon) >= 0 ? !advIconOpen(icon)
      : PASS_ICONS.indexOf(icon) >= 0 && !passOwns('icon', icon);
    b.className = 'av-tile' + (icon ? '' : ' letter') + (icon === current ? ' sel' : '') + (locked ? ' locked' : '');
    b.dataset.icon = icon;
    const art = icon ? iconArt(icon, 0) : '';
    if (art) b.innerHTML = art; else b.textContent = icon || avatarLetter(me);
    b.classList.toggle('has-art', !!art);
    b.style.background = avatarBgCss(bg);
    b.onclick = () => chooseAvatar(icon);
    grid.appendChild(b);
  });
  // Ещё иконки и фоны — в магазине (миграция 061): сразу под своими, до сотен
  // портретов Приключения, иначе до ссылки не долистать
  if (onlineInfo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-ghost av-shop';
    b.textContent = t().shop.more;
    b.onclick = () => openShop();
    grid.appendChild(b);
  }
  // Из Приключения: рисунки соперников, по мирам. Когда база их знает (миграция 052)
  if (progressInfo && progressInfo.stats && 'advGold' in progressInfo.stats) {
    const head = document.createElement('div');
    head.className = 'av-head';
    head.textContent = t().adv.pickHead.replace('{i}', advCharOpenCount()).replace('{m}', ADV_PICK_CHARS.length);
    grid.appendChild(head);
    ADV_PICK_CHARS.forEach(icon => {
      const b = document.createElement('button');
      const locked = !advCharIconOpen(icon);
      b.className = 'av-tile has-art adv-icon' + (icon === current ? ' sel' : '') + (locked ? ' locked' : '');
      b.dataset.icon = icon;
      b.innerHTML = iconArt(icon, 0);
      b.style.background = avatarBgCss(bg);
      b.onclick = () => chooseAvatar(icon);
      grid.appendChild(b);
    });
  }
}

// Награда лиги, которой нет в коллекции: рейтинга больше нет (миграция 062),
// получить её нельзя — сетка таких и не показывает
function lockedNote(kind, value) {
  if (!LEAGUE_REWARDS.some(r => r.kind === kind && r.value === value) || passOwns(kind, value)) return false;
  setNote('avNote', t().pass.locked.replace('{w}', t().pass.whereLeague), true);
  return true;
}

// Цвет виден сразу; сетка не сворачивается — после цвета часто выбирают и
// животное. Сервер не принял — возвращаем прежний
async function chooseColor(color) {
  if ((PASS_COLORS.indexOf(color) >= 0 || isShopItem('color', color)) && !passOwns('color', color)) {
    return setNote('avNote', t().pass.locked.replace('{w}', passWhere('color', color)), true);
  }
  if (lockedNote('color', color)) return;
  const before = myColor();
  if (color === colorOf(myName())) return;
  setMyColor(color);
  fillProfile();
  updateAccountChip();
  repaintAvatarsOf(myName());
  setNote('avNote', '');
  try {
    await friendRpc('set_avatar_color', { p_color: color });
    if (profileInfo) profileInfo.color = color;
  } catch (e) {
    if (!runAuth()) return;
    setMyColor(before);
    fillProfile();
    updateAccountChip();
    repaintAvatarsOf(myName());
    setNote('avNote', friendErrorText(e.message), true);
  }
}

// Выбор видно сразу; если сервер не принял — возвращаем прежнюю
function tutorialIconOpen() {
  return !!(profileInfo && profileInfo.tutorialDone) || tutorialComplete();
}

async function chooseAvatar(icon) {
  if (lockedNote('icon', icon)) return;
  if (questIconDays(icon) && !questIconOpen(icon)) {
    return setNote('avNote', t().prog.streakLocked.replace('{n}', questIconDays(icon)), true);
  }
  if ((PASS_ICONS.indexOf(icon) >= 0 || isShopItem('icon', icon)) && !passOwns('icon', icon)) {
    return setNote('avNote', t().pass.locked.replace('{w}', passWhere('icon', icon)), true);
  }
  // Иконка за босса — раньше иконок соперников: с шестого мира портрет босса
  // есть в обоих списках, а открывает его победа над боссом
  if (ADV_ICONS.indexOf(icon) >= 0) {
    if (!advIconOpen(icon)) return setNote('avNote', t().adv.iconLocked.replace('{w}', advWorldName(ADV_ICONS.indexOf(icon))), true);
  } else if (ADV_CHAR_ICONS.indexOf(icon) >= 0 && !advCharIconOpen(icon)) {
    const w = Math.floor(ADV_CHAR_ICONS.indexOf(icon) / ADV_PER_WORLD);
    return setNote('avNote', t().adv.charLocked.replace('{w}', advWorldName(w)).replace('{n}', advWorldThree(w)), true);
  }
  if (icon === TUTORIAL_ICON) {
    if (!tutorialIconOpen()) return setNote('avNote', t().tut.tutIconLocked, true);
    // Обучение пройдено без входа — сначала сказать базе, иначе иконку не примет
    if (!(profileInfo && profileInfo.tutorialDone)) {
      try { await friendRpc('tutorial_finished', {}); if (profileInfo) profileInfo.tutorialDone = true; } catch (e) {}
    }
  }
  const before = myAvatar();
  // Выбрал — сетка сворачивается: новая иконка видна в большом кружке
  showAvatarPicker(false);
  if (icon === before) return;
  setMyAvatar(icon);
  fillProfile();
  updateAccountChip();
  setNote('avNote', '');
  try {
    await friendRpc('set_avatar', { p_avatar: icon || null });
    if (profileInfo) profileInfo.avatar = icon || null;
  } catch (e) {
    if (!runAuth()) return;
    setMyAvatar(before);
    fillProfile();
    updateAccountChip();
    setNote('avNote', friendErrorText(e.message), true);
  }
}

function openRename(show) {
  const L = t().run;
  const wait = profileInfo ? profileInfo.renameWaitHours : 0;
  // Раньше суток не пускаем и не открываем поле зря — говорим, сколько ждать
  if (show && wait > 0) {
    setNote('renameNote', L.renameWait.replace('{n}', wait), true);
    return;
  }
  document.getElementById('renameBox').classList.toggle('hidden', !show);
  document.getElementById('tRenameStart').classList.toggle('hidden', !!show);
  syncProfileDone();
  if (show) {
    setNote('renameNote', '');
    const input = document.getElementById('renameInput');
    input.value = myName() || '';
    input.focus();
  }
}

function profileErrorText(message) {
  const L = t().run;
  const m = String(message || '');
  const wait = m.match(/rename_too_soon:(\d+)/);
  if (wait) return L.renameWait.replace('{n}', wait[1]);
  if (m.indexOf('name_taken') >= 0) return L.errTaken;
  if (m.indexOf('invalid_username') >= 0) return L.errName;
  if (m.indexOf('invalid_pin') >= 0) return L.errPin;
  if (m.indexOf('auth_failed') >= 0) return L.errWrongPin;
  if (m.indexOf('locked_out') >= 0) return L.errLocked;
  return friendErrorText(m);
}

async function saveRename() {
  const L = t().run;
  const next = (document.getElementById('renameInput').value || '').trim();
  const before = myName();
  if (next.length < 2 || next.length > 20 || next.charAt(0) === '#') {
    return setNote('renameNote', L.errName, true);
  }
  if (next === before) return openRename(false);
  const icon = myAvatar();
  const color = myColor();
  const btn = document.getElementById('tRenameSave');
  btn.disabled = true;
  try {
    const renamed = await friendRpc('rename_student', { p_new: next });
    localStorage.setItem('hc_run_user', renamed);
    setMyLook(icon, color);
    if (profileInfo) profileInfo.renameWaitHours = 24;
    openRename(false);
    fillProfile();
    updateAccountChip();
    setNote('renameNote', L.renameDone);
  } catch (e) {
    if (runAuth()) setNote('renameNote', profileErrorText(e.message), true);
  } finally {
    btn.disabled = false;
  }
}

function openPinChange(show) {
  document.getElementById('pinBox').classList.toggle('hidden', !show);
  document.getElementById('tPinStart').classList.toggle('hidden', !!show);
  syncProfileDone();
  ['pinOld', 'pinNew', 'pinHintNew'].forEach(id => { document.getElementById(id).value = ''; });
  if (show) {
    setNote('pinNote', '');
    document.getElementById('pinOld').focus();
  }
}

// PIN меняется по текущему PIN, который вводят руками, — не тому, что лежит
// в браузере: случайно, мимоходом, его не сменить. Запрос идёт мимо
// friendRpc: неверный текущий PIN здесь — просто опечатка, а не повод выходить
async function savePin() {
  const L = t().run;
  const auth = runAuth();
  if (!auth || !sb) return setNote('pinNote', L.errNoConn, true);
  const old = document.getElementById('pinOld').value.trim();
  const next = document.getElementById('pinNew').value.trim();
  const hint = (document.getElementById('pinHintNew').value || '').trim().slice(0, 60);
  // Текущий — 4 или 6 цифр (старые аккаунты), новый — всегда 6
  if (!/^([0-9]{4}|[0-9]{6})$/.test(old) || !/^[0-9]{6}$/.test(next)) return setNote('pinNote', L.errPin, true);
  const btn = document.getElementById('tPinSave');
  btn.disabled = true;
  try {
    const { error } = await sb.rpc('change_pin',
      { p_username: auth.username, p_pin: old, p_new_pin: next, p_hint: hint || null });
    if (error) return setNote('pinNote', profileErrorText(error.message), true);
    localStorage.setItem('hc_run_pin', next);
    openPinChange(false);
    fillProfile();
    setNote('pinNote', hint ? L.pinDoneHint : L.pinDone);
  } catch (e) {
    setNote('pinNote', L.errNoConn, true);
  } finally {
    btn.disabled = false;
  }
}

function closeLogoutModal() {
  hideOwnPin();
  document.getElementById('logoutModal').classList.add('hidden');
}

// Вопрос «выйти?» появляется только после нажатия «Выйти», а «Отмена»
// прячет его обратно, не закрывая профиль
function askLogout(show) {
  document.getElementById('logoutConfirmBox').classList.toggle('hidden', !show);
  document.getElementById('tLogoutStart').classList.toggle('hidden', !!show);
  syncProfileDone();
}

// Пока открыт вопрос о выходе или форма имени и PIN, у них своя синяя кнопка.
// Вторая синяя — «Готово» — спорила бы с ней, какая главная
function syncProfileDone() {
  const open = ['logoutConfirmBox', 'renameBox', 'pinBox']
    .some(id => !document.getElementById(id).classList.contains('hidden'));
  document.getElementById('tProfileDone').classList.toggle('hidden', open);
}

function signInFromProfile() {
  closeLogoutModal();
  authReturn = 'mode';
  showScreen('authChoice');
}

function confirmLogout() {
  closeLogoutModal();
  runLogout();
  showScreen('mode');
}

// Удаление аккаунта. Спрашиваем отдельным окном и пишем, что именно исчезнет:
// друзей, монеты и покупки вернуть будет нечем
function openDeleteModal() {
  const auth = runAuth();
  if (!auth) return;
  const L = t().online;
  closeLogoutModal();
  document.getElementById('tDeleteAsk').textContent =
    L.deleteAsk.replace('{name}', auth.username);
  document.getElementById('tDeleteCancel').textContent = t().run.cancel;
  document.getElementById('tDeleteGo').textContent = L.deleteGo;
  setNote('deleteNote', '');
  document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.add('hidden');
}

async function confirmDelete() {
  try {
    await friendRpc('delete_account');
  } catch (e) {
    return setNote('deleteNote', friendErrorText(e.message), true);
  }
  closeDeleteModal();
  runLogout();
  stopFriendsPoll();
  online = null;
  mode = null;
  applyTranslations();
  showScreen('mode');
  alert(t().online.deleted);
}

let runAuthMode = 'login';

// Куда вернуться после входа: аккаунт нужен друзьям, Испытанию и наградам
let authReturn = 'runHub';

function afterAuth() {
  // Запомнить, чей это аккаунт, и подтянуть свою иконку
  syncProfile();
  startSignals();
  startSeen();
  // Пришёл по ссылке-приглашению и только что вошёл — теперь можно добавить
  if (pendingInvite()) setTimeout(checkPendingInvite, 300);
  if (authReturn === 'mode') return showScreen('mode');
  if (authReturn === 'friends') return openFriends();
  return openRunHub();
}

function openFriendsEntry() {
  if (!onlineOpen()) return openLessonGate();
  authReturn = 'friends';
  if (runAuth()) openFriends(); else { authReturn = 'friends'; renderAuthChoiceTitle(); showScreen('authChoice'); }
}

// Открывает форму заново: поля чистые, ошибок нет
function showRunAuth(authMode) {
  const L = t();
  runAuthMode = authMode;
  document.getElementById('runUsername').value = '';
  document.getElementById('runPin').value = '';
  document.getElementById('runHint').value = '';
  // подсказку пишут при регистрации, а спрашивают при входе
  document.getElementById('hintField').classList.toggle('hidden', authMode !== 'register');
  document.getElementById('tRunForgot').classList.toggle('hidden', authMode !== 'login');
  document.getElementById('runAuthTitle').textContent =
    authMode === 'register' ? L.run.registerTitle : L.run.loginTitle;
  document.getElementById('runAuthSubmitBtn').textContent =
    authMode === 'register' ? L.run.registerBtn : L.run.loginBtn;
  // Вход — старым 4-значным PIN тоже; регистрация — только 6 цифр
  document.getElementById('tRunPin').textContent = authMode === 'register' ? L.run.pin : L.run.pinLogin;
  // В подсказке не «123456»: ребёнок так и вводил
  document.getElementById('runPin').placeholder = authMode === 'register' ? L.run.pinPh : '';
  showRunPin(false);
  runAuthError('');
  showScreen('auth');
}

// Показывает/прячет ошибку, НЕ трогая введённые поля
function runAuthError(msg) {
  const err = document.getElementById('runAuthError');
  if (msg) { err.textContent = msg; err.classList.remove('hidden'); }
  else { err.textContent = ''; err.classList.add('hidden'); }
}

function runAuthSubmit() {
  return runAuthMode === 'register' ? runRegister() : runLogin();
}

function runAuthReadForm() {
  return {
    username: (document.getElementById('runUsername').value || '').trim(),
    pin: (document.getElementById('runPin').value || '').trim()
  };
}

function runAuthErrorText(message) {
  const L = t();
  const m = String(message || '');
  if (m.indexOf('invalid_username') >= 0) return L.run.errName;
  if (m.indexOf('invalid_pin') >= 0) return L.run.errPin;
  if (m.indexOf('locked_out') >= 0) return L.run.errLocked;
  if (m.indexOf('too_many_signups') >= 0) return L.run.errTooMany;
  if (m.indexOf('implausible_score') >= 0) return L.run.errImplausible;
  return L.run.errServer + m;
}

async function runRegister() {
  const L = t();
  const { username, pin } = runAuthReadForm();
  if (username.length < 2 || username.length > 20) return runAuthError(L.run.errName);
  // Новые аккаунты — 6 цифр: 4 цифры подбираются за пару недель
  if (!/^[0-9]{6}$/.test(pin)) return runAuthError(L.run.errPin);
  if (!sb) return runAuthError(L.run.errNoConn);
  const btn = document.getElementById('runAuthSubmitBtn');
  btn.disabled = true;
  try {
    const hint = (document.getElementById('runHint').value || '').trim().slice(0, 60);
    const { data, error } = await sb.rpc('register_student',
      { p_username: username, p_pin: pin, p_hint: hint || null });
    if (error) return runAuthError(runAuthErrorText(error.message));
    if (data === false) return runAuthError(L.run.errTaken);
    localStorage.setItem('hc_run_user', username);
    localStorage.setItem('hc_run_pin', pin);
    afterAuth();
  } catch (e) {
    runAuthError(L.run.errNoConn);
  } finally {
    btn.disabled = false;
  }
}

async function runLogin() {
  const L = t();
  const { username, pin } = runAuthReadForm();
  if (!username || !pin) return runAuthError(L.run.errFill);
  if (!sb) return runAuthError(L.run.errNoConn);
  const btn = document.getElementById('runAuthSubmitBtn');
  btn.disabled = true;
  try {
    const { data, error } = await sb.rpc('login_student', { p_username: username, p_pin: pin });
    if (error) return runAuthError(runAuthErrorText(error.message));
    if (data !== true) return runAuthError(L.run.errBadLogin);
    localStorage.setItem('hc_run_user', username);
    localStorage.setItem('hc_run_pin', pin);
    afterAuth();
  } catch (e) {
    runAuthError(L.run.errNoConn);
  } finally {
    btn.disabled = false;
  }
}

// Подсказку к PIN ученик пишет сам, и она не секрет — иначе от неё не было бы толку
async function showPinHint() {
  const L = t();
  const username = (document.getElementById('runUsername').value || '').trim();
  if (!username) return runAuthError(L.run.errFill);
  if (!sb) return runAuthError(L.run.errNoConn);
  try {
    const { data, error } = await sb.rpc('get_pin_hint', { p_username: username });
    if (error) return runAuthError(runAuthErrorText(error.message));
    runAuthError(data ? L.run.hintIs + data : L.run.noHint);
  } catch (e) {
    runAuthError(L.run.errNoConn);
  }
}

// Свой собственный PIN на своём же устройстве: он и так лежит в браузере,
// так что показать его владельцу — это не раскрытие, а напоминание
// PIN на экране — ровно пока нужен: нажал ещё раз — спрятался, забыл
// спрятать — спрячется сам через 10 секунд (вдруг рядом кто-то смотрит)
const PIN_SHOW_MS = 10000;
let pinTimer = null;

function revealOwnPin() {
  const auth = runAuth();
  if (!auth) return;
  if (pinTimer) return hideOwnPin();
  pinTimer = setTimeout(hideOwnPin, PIN_SHOW_MS);
  paintPinButton();
}

function hideOwnPin() {
  if (pinTimer) clearTimeout(pinTimer);
  pinTimer = null;
  paintPinButton();
}

function paintPinButton() {
  const btn = document.getElementById('tShowPin');
  const auth = runAuth();
  const L = t().run;
  btn.classList.toggle('pin-shown', !!(pinTimer && auth));
  if (!pinTimer || !auth) { btn.textContent = L.showPin; return; }
  btn.textContent = L.yourPin + auth.pin;
  const hint = document.createElement('span');
  hint.className = 'pin-hide';
  hint.textContent = L.pinHide;
  btn.appendChild(hint);
}



function showRunPin(show) {
  document.getElementById('runPin').type = show ? 'text' : 'password';
  document.getElementById('runPinEye').classList.toggle('on', show);
}

function toggleRunPinEye() {
  showRunPin(document.getElementById('runPin').type === 'password');
}





// ================= ОНЛАЙН: ДРУЗЬЯ =================
// Список опрашивается, пока экран открыт: входящая заявка должна появиться
// сама, без перезахода. Раз в десять секунд — заметить успеваешь, а нагрузка
// остаётся крошечной: два запроса в минуту на одного открытого игрока
const FRIENDS_POLL_MS = 10000;
let friendsTimer = null;
let friendsBusy = false;

// Раскрыт ли поиск, решаем один раз за заход на экран — по первому списку
// друзей. Дальше решает игрок: опрос каждые 10 секунд его выбор не трогает
let findDecided = false;

function openFriends() {
  const auth = runAuth();
  if (!auth) { authReturn = 'friends'; renderAuthChoiceTitle(); return showScreen('authChoice'); }
  friendsData = null;
  friendMatches = [];
  document.getElementById('findBox').open = false;
  findDecided = false;
  // Иконки могли смениться с прошлого раза — спрашиваем заново
  Object.keys(avatarCache).forEach(k => { delete avatarCache[k]; });
  document.getElementById('searchResults').innerHTML = '';
  document.getElementById('friendSearch').value = '';
  setNote('searchNote', '');
  setNote('friendsNote', '');
  setNote('gamesNote', '');
  closeChallenge();
  applyTranslations();
  showScreen('friends');
  startFriendsPoll();
  loadFriends();
  loadMatches();
  loadSuggestions();
}

function startFriendsPoll() {
  stopFriendsPoll();
  friendsTimer = setInterval(() => {
    if (screen !== 'friends') return stopFriendsPoll();
    loadFriends(true);
    loadMatches(true);
  }, FRIENDS_POLL_MS);
}

function stopFriendsPoll() {
  if (friendsTimer) { clearInterval(friendsTimer); friendsTimer = null; }
}

function setNote(id, text, bad) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('hidden', !text);
  el.classList.toggle('bad', !!bad);
}

// Сервер отвечает кодом, игрок должен прочитать человеческую фразу
function friendErrorText(message) {
  const L = t();
  const m = String(message || '');
  // Сеть отвалилась: supabase-js бросает «Failed to fetch» и подобное, и это
  // не ошибка сервера, а её отсутствие — игрок должен прочитать про связь
  if (m.indexOf('no_conn') >= 0) return L.run.errNoConn;
  if (/fetch|network|offline|Load failed/i.test(m)) return L.run.errNoConn;
  if (m.indexOf('auth_failed') >= 0) return L.online.errAuth;
  if (m.indexOf('locked_out') >= 0) return L.run.errLocked;
  if (m.indexOf('query_too_short') >= 0) return L.online.errShort;
  if (m.indexOf('no_such_student') >= 0) return L.online.errNoStudent;
  if (m.indexOf('cannot_friend_self') >= 0) return L.online.errSelf;
  if (m.indexOf('recently_declined') >= 0) return L.online.errDeclined;
  if (m.indexOf('recently_cancelled') >= 0) return L.online.errCancelled;
  if (m.indexOf('too_many_requests') >= 0) return L.online.errTooMany;
  if (m.indexOf('no_such_request') >= 0) return L.online.errNoRequest;
  if (m.indexOf('unavailable') >= 0) return L.online.errUnavailable;
  if (m.indexOf('too_many_reports') >= 0) return L.online.errTooManyReports;
  return L.run.errServer + m;
}

// Имя и PIN подставляются сами: руками их не передаёт ни один вызов
async function friendRpc(name, args) {
  const auth = runAuth();
  if (!auth || !sb) throw new Error('no_conn');
  const { data, error } = await sb.rpc(name,
    Object.assign({ p_username: auth.username, p_pin: auth.pin }, args || {}));
  if (error) {
    // Сохранённые имя и PIN больше не подходят: их сменили на другом
    // устройстве. Повторять нельзя — каждая попытка считается ошибкой входа,
    // и опрос раз в десять секунд запер бы хозяину его же аккаунт
    if (String(error.message).indexOf('auth_failed') >= 0) signedOutElsewhere();
    throw new Error(error.message);
  }
  return data;
}

let signingOut = false;
function signedOutElsewhere(message) {
  if (signingOut || !runAuth()) return;
  signingOut = true;
  runLogout();
  stopFriendsPoll();
  stopChatPoll();
  closeLogoutModal();
  online = null;
  mode = null;
  applyTranslations();
  showScreen('mode');
  signingOut = false;
  alert(message || t().run.sessionExpired);
}

// Входящие заявки первыми: это единственное, что требует действия
const FRIEND_ORDER = { incoming: 0, friend: 1, outgoing: 2 };

// Что с другом сейчас и что с этим делать. Чем меньше rank, тем выше в
// списке: сначала те, кто ждёт от вас действия
function friendState(relation, unread, m, here) {
  const L = t().online;
  const parts = [];
  let rank = 5, hot = false;
  if (relation === 'incoming') return { rank: 0, text: L.stWantsFriend, hot: true };
  if (relation === 'outgoing') return { rank: 9, text: capFirst(L.waiting), hot: false };
  if (relation !== 'friend') return { rank: 9, text: '', hot: false };
  if (m && m.status === 'invited' && m.seat === 1) { parts.push(L.stInvite); rank = 0; hot = true; }
  else if (m && m.status === 'active' && m.my_turn) { parts.push(capFirst(L.yourTurn)); rank = 1; hot = true; }
  else if (m && m.status === 'active') { parts.push(L.stTheirTurn); rank = 3; }
  else if (m) { parts.push(L.stSent); rank = 4; }
  if (unread > 0) {
    parts.push('💬 ' + withPlural(unread, L.msgForms));
    rank = Math.min(rank, 2); hot = true;
  }
  // Друг в игре прямо сейчас — вызов, скорее всего, примут: выше остальных
  if (!parts.length && here) return { rank: 4.5, text: L.stOnline, hot: false, on: true };
  // Сказать нечего — подсказка-действие: нажатие на строку открывает переписку
  if (!parts.length) return { rank, text: '💬 ' + L.stWrite, hot: false, act: true };
  return { rank, text: parts.join(' · '), hot };
}

function capFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

// Главная игра с другом, если их вдруг несколько: сначала та, где ждут вас
function matchRank(m) {
  if (m.status === 'invited' && m.seat === 1) return 0;
  if (m.status === 'active' && m.my_turn) return 1;
  if (m.status === 'active') return 2;
  return 3;
}

function friendRow(name, relation, unread, match) {
  const L = t().online;
  const row = document.createElement('div');
  row.className = 'friend-row';
  row.dataset.name = name;
  row.dataset.relation = relation || 'none';
  if (relation === 'incoming') row.classList.add('req');
  if (match) {
    row.dataset.id = match.id;
    row.dataset.state = match.status === 'invited' ? (match.seat === 1 ? 'incoming' : 'outgoing') : 'active';
  }

  // Кружок с буквой, как в шапке: друзей узнают по цвету раньше, чем прочтут имя.
  // У удалённого игрока имени нет — вместо буквы знак вопроса и серый круг
  const face = document.createElement('span');
  face.className = 'avatar';
  if (String(name).charAt(0) === '#') {
    face.textContent = '?';
    face.style.background = 'rgba(255, 255, 255, 0.25)';
  } else {
    paintAvatar(face, name);
  }
  const here = relation === 'friend' && friendsOnline.has(name);
  face.classList.toggle('online', here);
  row.appendChild(face);

  const main = document.createElement('span');
  main.className = 'fr-main';
  const who = document.createElement('span');
  who.className = 'fr-name';
  who.textContent = playerName(name);
  main.appendChild(who);
  const st = friendState(relation, unread, match, here);
  if (st.text) {
    const status = document.createElement('span');
    status.className = 'fr-status' + (st.hot ? ' hot' : '') + (st.on ? ' on' : '') + (st.act ? ' act' : '');
    status.textContent = st.text;
    main.appendChild(status);
  }
  row.appendChild(main);

  // С другом переписка открывается нажатием на всю строку, кроме кнопок
  if (relation === 'friend') {
    row.classList.add('tap');
    row.onclick = e => { if (!e.target.closest('button')) openChat(name); };
  }

  const button = (label, cls, fn) => {
    const b = document.createElement('button');
    b.className = 'fr-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    b.onclick = fn;
    row.appendChild(b);
    return b;
  };

  if (relation === 'incoming') {
    button(L.accept, 'yes', () => respondFriend(name, true));
    button('✕', 'no x', () => respondFriend(name, false)).setAttribute('aria-label', L.decline);
  } else if (relation === 'friend') {
    // Одна главная кнопка — по тому, что сейчас с другом
    // Друг зовёт играть — ответить и есть всё, что сейчас нужно: «⋯» не
    // показываем, иначе на телефоне трём кнопкам тесно и статус обрезается
    if (match && match.status === 'invited' && match.seat === 1) {
      button(L.accept, 'yes', () => answerChallenge(match.id, true));
      button('✕', 'no x', () => answerChallenge(match.id, false)).setAttribute('aria-label', L.decline);
      return row;
    } else if (match && match.status === 'invited') {
      button('✕', 'x', () => dropMatch(match.id)).setAttribute('aria-label', L.cancelGame);
    } else if (match) {
      button(L.stPlay, match.my_turn ? 'yes' : '', () => openMatch(match.id));
    } else {
      button(L.challenge, 'yes', () => openChallenge(name));
    }
    // «Убрать» стояло вровень с «Вызвать» — промахнулся пальцем, и друга нет.
    // Теперь оно за «⋯»: сначала открыть, потом нажать. Какая строка открыта,
    // помним отдельно: список перерисовывается опросом каждые несколько
    // секунд, и открытое «Убрать» иначе захлопывалось бы под пальцем
    // Теперь за ним и «Пожаловаться» с «Заблокировать» — трём кнопкам в
    // строке тесно, поэтому «⋯» открывает окно со всеми действиями
    button('⋯', 'more', () => openFriendSheet(name, false)).setAttribute('aria-label', L.shCancel);
  } else if (relation === 'outgoing') {
    // Заявку было не забрать назад: отправил не тому — и она висела вечно
    button(L.cancelReq, '', () => cancelFriendRequest(name));
  } else if (relation !== 'declined') {
    button(L.add, '', () => addFriend(name));
  }
  return row;
}

// Список и игры приходят разными запросами; строка друга собирается из обоих
let friendsData = null;
let friendMatches = [];

function renderFriends(rows) {
  friendsData = rows;
  rows.forEach(r => {
    if (r.relation === 'incoming') notifyAway('friend-' + r.username);
    if (r.unread > 0) notifyAway('talkfrom-' + r.username + '-' + r.unread);
  });
  renderFriendsList();
  fetchAvatars(rows.map(r => r.username));
}

function renderFriendsList() {
  if (!friendsData) return;
  const box = document.getElementById('friendsList');
  const friends = new Set(friendsData.filter(r => r.relation === 'friend').map(r => r.username));
  const best = {};
  friendMatches.forEach(m => {
    if (!friends.has(m.other)) return;
    if (!best[m.other] || matchRank(m) < matchRank(best[m.other])) best[m.other] = m;
  });
  box.innerHTML = '';
  friendsData
    .map(r => ({ r, st: friendState(r.relation, r.unread, best[r.username],
                                    r.relation === 'friend' && friendsOnline.has(r.username)) }))
    .sort((a, b) => (FRIEND_ORDER[a.r.relation] - FRIEND_ORDER[b.r.relation]) ||
                    (a.st.rank - b.st.rank) ||
                    String(a.r.username).localeCompare(String(b.r.username)))
    .forEach(({ r }) => box.appendChild(friendRow(r.username, r.relation, r.unread, best[r.username])));

  // Игры с теми, кого нет в друзьях (удалили из друзей посреди игры), — отдельно
  const rest = friendMatches.filter(m => best[m.other] !== m);
  const games = document.getElementById('gamesList');
  games.innerHTML = '';
  rest.forEach(m => games.appendChild(matchRow(m)));
  document.getElementById('gamesBox').classList.toggle('hidden', !rest.length);
}

// quiet — это опрос по таймеру: молча, иначе на экране будет мигать ошибка
// связи каждые десять секунд
let friendsFlash = null;
function flashFriends(text) {
  friendsFlash = text;
  setNote('friendsNote', text);
}

async function loadFriends(quiet) {
  if (friendsBusy) return;
  friendsBusy = true;
  try {
    // Кто из друзей в игре — отдельным запросом: без миграции 043 его нет,
    // и тогда список просто без зелёных точек
    const [list, here] = await Promise.all([
      friendRpc('list_friends'),
      friendRpc('friends_online').catch(() => null)
    ]);
    const rows = list || [];
    friendsOnline = new Set(Array.isArray(here) ? here : []);
    setFriendsBadge(rows);
    renderFriends(rows);
    if (!findDecided) {
      findDecided = true;
      if (!rows.some(r => r.relation === 'friend')) document.getElementById('findBox').open = true;
    }
    // Друзей нет — поиск раскрыт, и он сам всё объясняет: без лишней строки.
    // Сообщение о только что сделанном (подружились, заблокировал) живёт до
    // первого обновления списка — иначе оно стиралось, не успев показаться
    setNote('friendsNote', friendsFlash || '');
    friendsFlash = null;
  } catch (e) {
    if (!quiet) setNote('friendsNote', friendErrorText(e.message), true);
  } finally {
    friendsBusy = false;
  }
}

// Игры и заявки на игру живут рядом с друзьями и обновляются тем же опросом
function matchRow(m) {
  const L = t().online;
  const row = document.createElement('div');
  row.className = 'friend-row';
  row.dataset.id = m.id;
  row.dataset.state = m.status === 'invited' ? (m.seat === 1 ? 'incoming' : 'outgoing') : 'active';

  const who = document.createElement('span');
  who.className = 'fr-name';
  who.textContent = playerName(m.other);
  row.appendChild(who);

  const button = (label, cls, fn) => {
    const b = document.createElement('button');
    b.className = 'fr-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    b.onclick = fn;
    row.appendChild(b);
  };
  const note = text => {
    const el = document.createElement('span');
    el.className = 'fr-wait';
    el.textContent = text;
    row.appendChild(el);
  };

  if (m.status === 'invited' && m.seat === 1) {
    button(L.accept, 'yes', () => answerChallenge(m.id, true));
    button(L.decline, 'no', () => answerChallenge(m.id, false));
  } else if (m.status === 'invited') {
    note(L.waiting);
    button(L.cancelGame, '', () => dropMatch(m.id));
  } else {
    note(m.my_turn ? L.yourTurn : L.theirTurn);
    button(L.play, m.my_turn ? 'yes' : '', () => openMatch(m.id));
  }
  return row;
}

async function loadMatches(quiet) {
  try {
    const rows = (await friendRpc('list_matches')) || [];
    rows.forEach(m => { if (m.status === 'invited' && m.seat === 1) notifyAway('invite-' + m.id); });
    // Игры с друзьями — в строках друзей
    friendMatches = rows;
    renderFriendsList();
  } catch (e) {
    if (!quiet) setNote('gamesNote', onlineMatchError(e.message), true);
  }
}

// Лесенка числа бонусов та же, что в местной дуэли, но считается от
// выбранного здесь диапазона, а не от того, во что играли в прошлый раз
function renderChallengeBonuses() {
  const on = document.getElementById('chBonuses').checked;
  document.getElementById('chBonusCountField').classList.toggle('hidden', !on);
  if (!on) return;
  const sel = document.getElementById('chBonusCount');
  const n = parseInt(document.getElementById('chRange').value) || 100;
  const auto = autoBonusCountFor(n);
  const prev = parseInt(sel.value);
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
  sel.value = String(values.includes(prev) ? prev : auto);
}

// Список диапазонов один на всю игру: собирать его руками в двух местах —
// значит однажды забыть про одно из них
function buildChallengeRanges() {
  const sel = document.getElementById('chRange');
  if (!sel) return;
  const prev = sel.value;
  const frost = document.getElementById('chFrost').checked;
  sel.innerHTML = '';
  RANGE_PRESETS.forEach(n => {
    const o = document.createElement('option');
    o.value = n;
    o.textContent = boundsLabel(n, frost);
    sel.appendChild(o);
  });
  sel.value = RANGE_PRESETS.includes(parseInt(prev)) ? prev : '100';
}

function openChallenge(name) {
  const box = document.getElementById('challengeBox');
  box.dataset.name = name;
  buildChallengeRanges();
  renderChallengeBonuses();
  document.getElementById('challengeTitle').textContent =
    t().online.chTitle.replace('{name}', name);
  refreshChips();
  box.classList.remove('hidden');
  // Окно вызова стоит над списком: друг мог быть внизу, прокручиваем к окну
  if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function closeChallenge() {
  document.getElementById('challengeBox').classList.add('hidden');
}

async function sendChallenge() {
  const box = document.getElementById('challengeBox');
  const name = box.dataset.name;
  try {
    const withBonuses = document.getElementById('chBonuses').checked;
    await friendRpc('challenge_friend', {
      p_to: name,
      p_range: parseInt(document.getElementById('chRange').value),
      p_frost: document.getElementById('chFrost').checked,
      p_wins: parseInt(document.getElementById('chWins').value),
      p_bonuses: withBonuses,
      p_bonus_count: withBonuses
        ? parseInt(document.getElementById('chBonusCount').value) || null
        : null
    });
    closeChallenge();
    await loadMatches();
    setNote('gamesNote', t().online.sentGame.replace('{name}', name));
  } catch (e) {
    setNote('gamesNote', onlineMatchError(e.message), true);
  }
}

async function answerChallenge(id, accept) {
  try {
    const status = await friendRpc('respond_challenge', { p_match_id: id, p_accept: !!accept });
    await loadMatches();
    if (status === 'active') openMatch(id);
  } catch (e) {
    setNote('gamesNote', onlineMatchError(e.message), true);
  }
}

async function dropMatch(id) {
  try {
    await friendRpc('leave_match', { p_match_id: id });
    await loadMatches();
  } catch (e) {
    setNote('gamesNote', onlineMatchError(e.message), true);
  }
}

async function loadSuggestions() {
  const box = document.getElementById('searchResults');
  if (!box) return;
  try {
    const rows = (await friendRpc('suggest_students')) || [];
    box.innerHTML = '';
    rows.forEach(r => box.appendChild(friendRow(r.username, null)));
    fetchAvatars(rows.map(r => r.username));
    setNote('searchNote', rows.length ? t().online.whoPlays : '');
  } catch (e) {
    setNote('searchNote', friendErrorText(e.message), true);
  }
}

async function searchStudents() {
  const q = (document.getElementById('friendSearch').value || '').trim();
  const box = document.getElementById('searchResults');
  // Пустой запрос — не ошибка, а повод показать, кто вообще есть
  if (!q.length) return loadSuggestions();
  box.innerHTML = '';
  if (q.length < 2) return setNote('searchNote', t().online.errShort, true);
  setNote('searchNote', t().online.searching);
  try {
    const rows = (await friendRpc('find_students', { p_query: q })) || [];
    rows.forEach(r => box.appendChild(friendRow(r.username, r.relation)));
    fetchAvatars(rows.map(r => r.username));
    setNote('searchNote', rows.length ? '' : t().online.nobody);
  } catch (e) {
    setNote('searchNote', friendErrorText(e.message), true);
  }
}

async function addFriend(name) {
  try {
    await friendRpc('send_friend_request', { p_to: name });
    await searchStudents();
    setNote('searchNote', t().online.sent.replace('{name}', name));
    loadFriends(true);
    loadMatches(true);
  } catch (e) {
    setNote('searchNote', friendErrorText(e.message), true);
  }
}

async function respondFriend(name, accept) {
  try {
    await friendRpc('respond_friend_request', { p_from: name, p_accept: !!accept });
    await loadFriends();
  } catch (e) {
    setNote('friendsNote', friendErrorText(e.message), true);
  }
}

async function cancelFriendRequest(name) {
  try {
    await friendRpc('cancel_friend_request', { p_to: name });
    await loadFriends();
  } catch (e) {
    setNote('friendsNote', friendErrorText(e.message), true);
  }
}

// ================= ПРИГЛАШЕНИЕ ПО ССЫЛКЕ =================
// Ссылка с кодом игрока: открыл — «Лев зовёт вас в друзья», нажал — сразу
// друзья. Код запоминаем до входа: новичку сначала нужно зарегистрироваться
const INVITE_KEY = 'hc_pending_invite';
let inviteLink = '';

function captureInvite() {
  try {
    const u = new URL(location.href);
    const code = u.searchParams.get('invite');
    if (!code) return;
    localStorage.setItem(INVITE_KEY, code.trim().toUpperCase().slice(0, 12));
    // Из адреса код убираем: иначе обновление страницы звало бы снова
    u.searchParams.delete('invite');
    // window. — обязательно: в игре своя переменная history (ходы партии)
    window.history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch (e) {}
}
function pendingInvite() {
  try { return localStorage.getItem(INVITE_KEY); } catch (e) { return null; }
}
function dropPendingInvite() {
  try { localStorage.removeItem(INVITE_KEY); } catch (e) {}
  document.getElementById('inviteInModal').classList.add('hidden');
}

let inviteHost = null;
async function checkPendingInvite() {
  const code = pendingInvite();
  if (!code || !sb) return;
  let host = null;
  try {
    const { data, error } = await sb.rpc('invite_owner', { p_code: code });
    if (error) throw new Error(error.message);
    host = data;
  } catch (e) { return; }   // нет сети — спросим в следующий раз
  if (!host || host === myName()) return dropPendingInvite();
  inviteHost = host;
  const I = t().inv;
  document.getElementById('inTitle').textContent = I.inTitle.replace('{name}', playerName(host));
  document.getElementById('inAdd').textContent = runAuth() ? I.inAdd : I.inLogin;
  document.getElementById('inLater').textContent = I.inLater;
  setNote('inNote', '');
  document.getElementById('inviteInModal').classList.remove('hidden');
}

async function acceptPendingInvite() {
  const code = pendingInvite();
  if (!runAuth()) {
    // Сначала вход или регистрация; код ждёт в браузере
    document.getElementById('inviteInModal').classList.add('hidden');
    authReturn = 'friends';
    return showScreen('authChoice');
  }
  try {
    const host = await friendRpc('accept_invite', { p_code: code });
    dropPendingInvite();
    openFriends();
    flashFriends(t().inv.inDone.replace('{name}', playerName(host || inviteHost)));
  } catch (e) {
    const m = String(e.message || '');
    setNote('inNote', m.indexOf('no_such_invite') >= 0 ? t().inv.errNoInvite : friendErrorText(m), true);
  }
}

// Библиотека QR-кода нужна только в «Пригласить друга» — её не грузим при
// запуске. Без сети она берётся из кеша service worker'а (sw.js)
let qrLibLoading = null;
function loadQrLib() {
  if (typeof qrcode === 'function') return Promise.resolve();
  if (!qrLibLoading) {
    qrLibLoading = new Promise(resolve => {
      const s = document.createElement('script');
      s.src = ownUrl('vendor/qrcode.js');
      s.onload = resolve;
      // Не загрузилась — приглашение работает и без картинки: ссылка и «Поделиться»
      s.onerror = () => { qrLibLoading = null; resolve(); };
      document.head.appendChild(s);
    });
  }
  return qrLibLoading;
}

async function openInvite() {
  const I = t().inv;
  document.getElementById('invTitle').textContent = I.invTitle;
  document.getElementById('invHint').textContent = I.invHint;
  document.getElementById('invShare').textContent = I.invShare;
  document.getElementById('invCopy').textContent = I.invCopy;
  document.getElementById('invDone').textContent = I.invDone;
  document.getElementById('invShare').classList.toggle('hidden', !navigator.share);
  setNote('invNote', '');
  let code;
  try {
    code = await friendRpc('my_invite_code', {});
  } catch (e) {
    return setNote('friendsNote', friendErrorText(e.message), true);
  }
  inviteLink = location.href.split(/[?#]/)[0] + '?invite=' + encodeURIComponent(code);
  const box = document.getElementById('invQr');
  box.innerHTML = '';
  // Окно — сразу, QR-код — как только приедет библиотека (обычно из кеша)
  document.getElementById('inviteModal').classList.remove('hidden');
  const link = inviteLink;
  await loadQrLib();
  if (typeof qrcode === 'function' && inviteLink === link) {
    const qr = qrcode(0, 'M');
    qr.addData(link);
    qr.make();
    box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }
}

function closeInvite() { document.getElementById('inviteModal').classList.add('hidden'); }

async function shareInvite() {
  const I = t().inv;
  try {
    await navigator.share({ title: 'Hot or Cold', text: I.invShareText.replace('{name}', myName()), url: inviteLink });
  } catch (e) {}
}

async function copyInvite() {
  try {
    await navigator.clipboard.writeText(inviteLink);
    setNote('invNote', t().inv.invCopied);
  } catch (e) {
    // Буфер обмена недоступен — ссылка на экране выделяется целиком одним нажатием
    setNote('invNote', inviteLink);
  }
}

// ================= ШТОРКА «ПЕРЕДАЙТЕ ТЕЛЕФОН» =================
// Вдвоём за одним телефоном туман и слепота ничего не прятали: экран общий,
// и второй видел всё. Пока на ком-то помеха, после смены хода экран закрыт,
// пока телефон не взял тот, чей ход
let curtainFor = null;
let curtainPrevCur = null;

function hiddenInfoActive() {
  return D.fog.some(Boolean) || D.blind.some(Boolean) || D.shortMemory.some(Boolean);
}

function checkCurtain() {
  const local = mode === 'duel' && !online && !vsBot && screen === 'game';
  if (!local || D.roundOver || D.matchOver) {
    curtainPrevCur = local ? D.cur : null;
    if (curtainFor !== null) liftCurtain();
    return;
  }
  if (curtainPrevCur !== null && D.cur !== curtainPrevCur && hiddenInfoActive()) curtainFor = D.cur;
  curtainPrevCur = D.cur;
  const box = document.getElementById('curtain');
  box.classList.toggle('hidden', curtainFor === null);
  if (curtainFor === null) return;
  const C = t().curtain;
  const name = escapeHtml(D.names[curtainFor]);
  document.getElementById('ctText').innerHTML = C.text.replace('{name}', name);
  document.getElementById('ctWhy').textContent = C.why;
  document.getElementById('ctGo').innerHTML = C.go.replace('{name}', name);
}

function liftCurtain() {
  curtainFor = null;
  document.getElementById('curtain').classList.add('hidden');
}

// ================= ОБУЧЕНИЕ =================
// Три урока: подсказки, дуэль с ботом, бонусы. Пока не пройдены первые два,
// «Друзья» закрыты. Кто уже играл до появления обучения, ничего не проходит —
// его узнаём по следам прошлых игр в браузере
const TUTORIAL_ICON = '🎓';
const TUT_KEY = 'hc_tutorial';
const SEEN_BONUS_KEY = 'hc_seen_bonus';
let lesson = null;   // { n, prev, done } — идёт урок n

function tutState() {
  try { return JSON.parse(localStorage.getItem(TUT_KEY)) || { done: [], skipped: false }; }
  catch (e) { return { done: [], skipped: false }; }
}
function tutSave(st) {
  try { localStorage.setItem(TUT_KEY, JSON.stringify(st)); } catch (e) {}
}
// Эти ключи появляются и у того, кто ещё не играл: язык, звук, приглашение и
// номер сцены заставки — она пишет его раньше, чем работает tutInit
const TUT_QUIET = ['hc_lang', 'hc_mute', 'hc_sound', 'hc_splash_scene', TUT_KEY, SEEN_BONUS_KEY, INVITE_KEY];
function tutTraces(quiet) {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf('hc_') === 0 && quiet.indexOf(k) < 0) return true;
  }
  return false;
}
function tutInit() {
  try {
    if (localStorage.getItem(TUT_KEY) !== null) return tutRepair();
    const veteran = tutTraces(TUT_QUIET);
    // Пришёл по приглашению — друг ждёт: «Друзья» открыты сразу, уроки только предлагаются
    tutSave({ done: [], skipped: veteran, veteran: veteran, invited: !!pendingInvite() });
    // Старые игроки бонусы уже видели: карточки им ни к чему
    if (veteran) localStorage.setItem(SEEN_BONUS_KEY, JSON.stringify(BONUS_TYPES.concat(['near'])));
  } catch (e) {}
}
// С 17 по 24 декабря 2026 ключ заставки делал новичка «старым игроком»: ни
// уроков, ни карточек бонусов. Возвращаем их тому, кто не вошёл и не доиграл ни
// одной партии. Сомнительный след — считаем, что играл, и ничего не меняем.
// «Друзья» у него уже были открыты — такими и остаются (returned)
function tutRepair() {
  const st = tutState();
  if (!st.veteran || !st.skipped || (st.done || []).length) return;
  // Экран тренировки, музыка, объявление, касание прямой — ещё не партия
  const quiet = TUT_QUIET.concat(['hc_strong_v1', 'hc_music', 'hc_ann_seen', 'hc_nl_tap']);
  // Испытание начато, но не пройден даже первый раунд
  const run = trialLoadState();
  if (run && !(run.RUN.log || []).length) quiet.push(TRIAL_STATE, 'hc_run_rules_seen');
  if (tutTraces(quiet)) return;
  tutSave({ done: [], skipped: false, veteran: false, invited: !!st.invited, returned: true });
  localStorage.removeItem(SEEN_BONUS_KEY);
}
function onlineOpen() {
  const st = tutState();
  return st.skipped || !!st.invited || !!st.returned || (st.done.indexOf(1) >= 0 && st.done.indexOf(2) >= 0);
}
function tutorialComplete() { return tutState().done.length >= 3; }
function nextLessonNo() {
  const done = tutState().done;
  return [1, 2, 3].find(n => done.indexOf(n) < 0) || 1;
}

function renderTutorialMenu() {
  const T = t().tut;
  const st = tutState();
  const show = !st.skipped && st.done.length < 3;
  const card = document.getElementById('tutCard');
  card.classList.toggle('hidden', !show);
  if (show) {
    const n = nextLessonNo();
    document.getElementById('tTutTitle').textContent = T.tutTitle.replace('{n}', n);
    document.getElementById('tTutSub').textContent = T.tutSub[n - 1];
  }
  // Испытание — соло, учиться в нём можно сразу; до уроков 1–2 закрыты
  // только «Друзья» (onlineOpen)
  document.getElementById('tRunLock').classList.add('hidden');
  document.querySelector('.mode-btn.run').classList.remove('locked');
  document.getElementById('tTutReplay').textContent = T.tutReplay;
  renderModeInfo();
}

// Строка под «Испытанием» и «Приключением» — своё: рекорд и сколько пройдено
function renderModeInfo() {
  const best = runAuth() ? runBest() : 0;
  const run = document.getElementById('tRunInfo');
  // Нет своего — короткое «что это»: новичку иначе не понять, чем Испытание
  // отличается от Тренировки
  const M = t().tut.menuSub;
  run.textContent = best ? t().run.best + formatNum(best) : M.run;
  run.classList.remove('hidden');
  document.getElementById('tSoloSub').textContent = M.solo;
  document.getElementById('tDuelSub').textContent = M.duel;
  renderAdvMenu(M);
  renderHero();
}
// Карточка Приключения: кто следующий и сколько пройдено в его мире. Новичку —
// сколько там соперников, всё пройдено — общий счёт
function renderAdvMenu(M) {
  const ad = document.getElementById('tAdvInfo'), S = t().stage;
  const done = advDone(), all = done >= ADV_TOTAL, n = Math.min(done, ADV_TOTAL - 1), c = advChar(n);
  if (n >= 50 && !ADV_PACKS[currentLang]) advLoadPack().then(() => { if (screen === 'mode') renderAdvMenu(M); });
  ad.textContent = all ? t().adv.fin.menu : done ? S.menuNext.replace('{name}', advName(n)) : M.adv;
  ad.classList.remove('hidden');
  const face = document.getElementById('advFace');
  face.innerHTML = iconArt(c.icon, 0) || '🤖';
  face.style.background = c.world.color;
  face.parentNode.classList.toggle('champ', all);
  const bar = document.getElementById('advBar'), meta = document.getElementById('tAdvMeta');
  bar.classList.toggle('hidden', !done);
  meta.classList.toggle('hidden', !done);
  bar.firstElementChild.style.width = (all ? 100 : c.i * 10) + '%';
  meta.textContent = S.menuMeta.replace('{w}', c.w + 1).replace('{n}', all ? 10 : c.i).replace('{s}', advStarTotal());
}
// Сцена меню: фон мира, где сейчас игрок; под Новый год — снежный лес с гирляндой
let heroKey = '';
function renderHero() {
  const bg = document.getElementById('heroBg'), ny = newYearNow(), place = myPlace();
  const key = place ? 'place|' + place : ny ? 'xmas' : ADV_WORLDS[Math.min(ADV_WORLDS.length - 1, Math.floor(advDone() / ADV_PER_WORLD))].key;
  const W = Math.round(window.innerWidth / cssZoom()), sig = key + (ny ? '|' + W : '');
  if (sig !== heroKey) {
    heroKey = sig;
    // Место из магазина — своя картина и своё движение; в праздники поверх неё снег и гирлянда
    bg.style.backgroundImage = place ? placeUrl(place) : sceneUrl(key, 'stage');
    bg.classList.toggle('at-place', !!place);
    bg.innerHTML = nlCalm() ? '' : (place ? placeLiveHtml(place) : '') + (place && !ny ? '' : sceneAirHtml(ny ? 'snow' : sceneOf(key).air, ny ? 26 : 14));
    if (ny) bg.insertAdjacentHTML('beforeend', garlandHtml(W));
  }
  // Без входа (или без сети) своего питомца не знаем — на поляне трое из магазина
  const trio = document.getElementById('heroTrio'), guest = !runAuth() || (petLookAt > 0 && !petLook);
  trio.classList.toggle('hidden', !guest);
  if (guest && !trio.firstChild) trio.innerHTML = PET_CARD_TRIO.map(k => '<span class="pc-mini">' + petHtml(k) + '</span>').join('');
}

function openLessonGate() {
  const T = t().tut;
  document.getElementById('gateText').textContent = T.gateText;
  document.getElementById('gateGo').textContent = T.gateGo.replace('{n}', nextLessonNo());
  document.getElementById('gateSkip').textContent = T.gateSkip;
  document.getElementById('gateModal').classList.remove('hidden');
}
function closeGate() { document.getElementById('gateModal').classList.add('hidden'); }
function skipTutorial() {
  const st = tutState();
  st.skipped = true;
  tutSave(st);
  closeGate();
  renderTutorialMenu();
}

// Урок идёт обычной игрой с заданными условиями. Настройки игрока (бонусы,
// мороз, число бонусов) урок не трогает: берёт на время и возвращает
function startLesson(n) {
  if (lesson) endLessonMode();
  lesson = { n: n, done: false, prev: { bonusMode, bonusCountChoice, frostMode } };
  frostMode = false;
  stopBot();
  vsBot = null;
  if (n === 1) {
    mode = 'solo';
    applyBounds(20);
    MAX_GUESSES = minAttempts(rangeCount()) + 3;
    applyRangeToInputs();
    startSolo();
    return;
  }
  const L = t();
  mode = 'duel';
  setupBot = true;
  bonusMode = n === 3;
  bonusCountChoice = n === 3 ? 5 : 0;
  applyBounds(50);
  applyRangeToInputs();
  // Черепаха — самый мягкий соперник: урок про правила, а не про победу
  vsBot = { bot: BOTS[0] };
  D.names[0] = myName() || L.you;
  D.names[1] = botName(vsBot.bot);
  D.winsNeeded = 1;
  D.handicap = 0;
  D.wins = [0, 0];
  D.round = 1;
  D.matchOver = false;
  D.starter = 0;
  startRound();
  applyTranslations();
  showScreen('game');
}

function startNextLesson() { startLesson(nextLessonNo()); }

function endLessonMode() {
  if (!lesson) return;
  bonusMode = lesson.prev.bonusMode;
  bonusCountChoice = lesson.prev.bonusCountChoice;
  frostMode = lesson.prev.frostMode;
  lesson = null;
}

function lessonFinished() {
  if (!lesson) return false;
  if (lesson.n === 1) return gameOverType === 'win' || gameOverType === 'lose';
  return D.matchOver;
}

function finishLesson() {
  lesson.done = true;
  const st = tutState();
  if (st.done.indexOf(lesson.n) < 0) st.done.push(lesson.n);
  st.done.sort();
  tutSave(st);
  // Всё пройдено — база откроет иконку. Без входа отметим при входе
  if (st.done.length >= 3 && runAuth()) friendRpc('tutorial_finished', {}).then(() => {
    if (profileInfo) profileInfo.tutorialDone = true;
  }).catch(() => {});
}

// Подсказка урока — по тому, что сейчас на доске
function coachStep() {
  const n = lesson.n;
  const mine = history.filter(h => h.p === 0 || h.p === null).length;
  if (n === 1) return Math.min(history.length, 2);
  if (n === 2) {
    if (!mine) return 0;
    return mine >= 2 && D.tokens[0] > 0 ? 2 : 1;
  }
  if (D.bonuses.some(b => b.taken)) return 2;
  return D.nearBonus ? 1 : 0;
}

function renderCoach() {
  const box = document.getElementById('coach');
  const show = !!lesson && !lesson.done;
  box.classList.toggle('hidden', !show);
  if (!show) return;
  box.textContent = t().tut.coach[lesson.n][coachStep()];
}

// Конец урока: вместо «Новая игра» — следующий урок
function renderLessonResult() {
  if (!lesson || !lessonFinished()) return;
  if (!lesson.done) finishLesson();
  const box = document.getElementById('resultBox');
  const actions = box.querySelector('.r-actions');
  if (!actions || box.querySelector('.r-lesson')) return;
  const T = t().tut;
  const line = document.createElement('div');
  line.className = 'r-lesson';
  const parts = [T.lessonDone.replace('{n}', lesson.n)];
  if (lesson.n === 2 && onlineOpen()) parts.push(T.lessonOpen);
  if (tutorialComplete() && lesson.n === 3) parts.push(T.tutAllDone);
  line.textContent = parts.join(' · ');
  box.insertBefore(line, actions);
  const next = lesson.n < 3 ? lesson.n + 1 : null;
  actions.innerHTML = (next
    ? '<button class="btn" onclick="startLesson(' + next + ')">' + T.lessonNext.replace('{n}', next) + '</button>'
    : '<button class="btn" onclick="quitToMenu()">' + T.lessonFinish + '</button>') +
    (next ? '<button class="btn-ghost" onclick="quitToMenu()">' + t().toMenu + '</button>' : '');
}

// ---------- Карточки бонусов ----------
const BONUS_ICON = { extra: '⚡', fog: '🙈', blind: '🌫️', rush: '⏳', lava: '💫', skip: '⏭', gift: '🎁', memory: '🧠', near: '❓',
                     xray: '🩻', half: '🌗', shield: '🛡️', freeze: '🧊',
                     div3: '3️⃣', div5: '5️⃣', compass: '🧭', thief: '🦝', mirror: '🪞', tens: '🔟', units: '🔢' };
let bonusCardFor = null;
function seenBonuses() {
  try { return JSON.parse(localStorage.getItem(SEEN_BONUS_KEY)) || []; } catch (e) { return []; }
}
function checkBonusCard() {
  if (mode !== 'duel' || screen !== 'game' || bonusCardFor) return;
  const kind = D.lastBonus && BONUS_ICON[D.lastBonus] ? D.lastBonus : (D.nearBonus ? 'near' : null);
  if (!kind) return;
  const seen = seenBonuses();
  if (seen.indexOf(kind) >= 0) return;
  seen.push(kind);
  try { localStorage.setItem(SEEN_BONUS_KEY, JSON.stringify(seen)); } catch (e) {}
  const T = t().tut;
  bonusCardFor = kind;
  document.getElementById('bcIcon').innerHTML = bonusArtHtml(kind, BONUS_ICON[kind]);
  document.getElementById('bcTitle').textContent = kind === 'near' ? T.bcNear
    : T.bcTitle.replace('{name}', t().bonusNames[kind]);
  document.getElementById('bcDesc').textContent = T.bcDesc[kind];
  document.getElementById('bcOk').textContent = T.bcOk;
  document.getElementById('bcAll').textContent = t().bgAll;
  document.getElementById('bonusCard').classList.remove('hidden');
}
// Список всех бонусов: что помогает, что мешает. focus — какой подсветить
// (тот, что только что сработал)
function openBonusGuide(focus) {
  const L = t();
  document.getElementById('bgTitle').textContent = L.bgTitle;
  document.getElementById('bgHow').textContent = L.bgHow;
  document.getElementById('bgOk').textContent = L.tut.bcOk;
  const group = (head, kinds) => '<div class="bg-head">' + head + '</div>' + kinds.map(k =>
    '<div class="bg-row' + (k === focus ? ' on' : '') + '"><span class="bg-ic">' + bonusArtHtml(k, BONUS_ICON[k]) + '</span>' +
    '<span class="bg-txt"><b>' + L.bonusNames[k] + '</b><span>' + L.tut.bcDesc[k] + '</span></span></div>').join('');
  // Полезные — те, что бывают в дуэлях (онлайн и с другом); только в
  // Приключении — шальной бросок и цифры загаданного (у боссов)
  const good = BONUS_ONLINE.concat(BONUS_GOOD.filter(k => BONUS_ONLINE.indexOf(k) < 0));
  document.getElementById('bgList').innerHTML = group(L.bgGood, good) +
    group(L.bgBad, ['skip', 'gift', 'memory']) +
    group(L.bgAdv, ['lava'].concat(BONUS_BOSS));
  document.getElementById('bonusGuide').classList.remove('hidden');
}
function closeBonusGuide() {
  document.getElementById('bonusGuide').classList.add('hidden');
}

function closeBonusCard() {
  bonusCardFor = null;
  document.getElementById('bonusCard').classList.add('hidden');
}

// ================= ЖАЛОБА И БЛОКИРОВКА =================
let sheetFor = null;
let reportReason = null;

function openFriendSheet(name, fromChat) {
  if (!name) return;
  sheetFor = name;
  const L = t().online;
  const row = (friendsData || []).find(r => r.username === name);
  document.getElementById('fsName').textContent = playerName(name);
  document.getElementById('fsWrite').textContent = L.shWrite;
  document.getElementById('fsRemove').textContent = L.shRemove;
  document.getElementById('fsAch').textContent = t().prog.fsAch;
  // Достижения видны только друзьям — так решает и база
  document.getElementById('fsAch').classList.toggle('hidden', !(row && row.relation === 'friend'));
  document.getElementById('fsReport').textContent = L.shReport;
  document.getElementById('fsBlock').textContent = L.shBlock;
  document.getElementById('fsCancel').textContent = L.shCancel;
  // Из переписки «Написать» некуда: она уже открыта
  document.getElementById('fsWrite').classList.toggle('hidden', !!fromChat);
  document.getElementById('fsRemove').classList.toggle('hidden', !!(row && row.relation !== 'friend'));
  document.getElementById('friendSheet').classList.remove('hidden');
}

function closeFriendSheet() {
  document.getElementById('friendSheet').classList.add('hidden');
}

function friendSheetDo(what) {
  const name = sheetFor;
  closeFriendSheet();
  if (what === 'write') return openChat(name);
  if (what === 'remove') return removeFriend(name);
  if (what === 'ach') return openFriendAch(name);
  if (what === 'report') return openReport(name);
  if (what === 'block') return openBlock(name);
}

function openReport(name) {
  sheetFor = name;
  reportReason = null;
  const L = t().online;
  document.getElementById('rpTitle').textContent = L.rpTitle.replace('{name}', playerName(name));
  const box = document.getElementById('rpReasons');
  box.innerHTML = '';
  [['rude', L.rpRude], ['spam', L.rpSpam], ['other', L.rpOther]].forEach(([code, label]) => {
    const b = document.createElement('button');
    b.className = 'btn-ghost';
    b.dataset.reason = code;
    b.textContent = label;
    b.onclick = () => {
      reportReason = code;
      box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      document.getElementById('rpSend').disabled = false;
    };
    box.appendChild(b);
  });
  const note = document.getElementById('rpNote');
  note.value = '';
  note.placeholder = L.rpNote;
  document.getElementById('rpCancel').textContent = L.shCancel;
  document.getElementById('rpSend').textContent = L.rpSend;
  // Без причины отправить нельзя: жалоба «ни о чём» ничего не скажет
  document.getElementById('rpSend').disabled = true;
  setNote('rpMsg', '');
  document.getElementById('reportModal').classList.remove('hidden');
}

function closeReport() {
  document.getElementById('reportModal').classList.add('hidden');
}

async function sendReport() {
  if (!reportReason) return;
  const name = sheetFor;
  try {
    await friendRpc('report_player', { p_who: name, p_reason: reportReason,
                                       p_note: document.getElementById('rpNote').value });
    closeReport();
    const L = t().online;
    setNote(screen === 'chat' ? 'chatNote' : 'friendsNote', L.rpDone);
  } catch (e) {
    setNote('rpMsg', friendErrorText(e.message), true);
  }
}

function openBlock(name) {
  sheetFor = name;
  const L = t().online;
  document.getElementById('blAsk').textContent = L.blAsk.split('{name}').join(playerName(name));
  document.getElementById('blCancel').textContent = L.shCancel;
  document.getElementById('blGo').textContent = L.blGo;
  setNote('blMsg', '');
  document.getElementById('blockModal').classList.remove('hidden');
}

function closeBlock() {
  document.getElementById('blockModal').classList.add('hidden');
}

async function confirmBlock() {
  const name = sheetFor;
  try {
    await friendRpc('block_player', { p_who: name });
    closeBlock();
    // Из переписки с заблокированным уходим: писать туда больше нельзя
    if (screen === 'chat') openFriends(); else await loadFriends();
    flashFriends(t().online.blDone.replace('{name}', playerName(name)));
  } catch (e) {
    setNote('blMsg', friendErrorText(e.message), true);
  }
}

async function loadBlocked() {
  const box = document.getElementById('pfBlockedList');
  const L = t().online;
  try {
    const rows = await friendRpc('blocked_players', {}) || [];
    box.innerHTML = '';
    if (!rows.length) {
      box.innerHTML = '<div class="fr-note">—</div>';
      return;
    }
    rows.forEach(r => {
      const row = document.createElement('div');
      row.className = 'bl-row';
      const who = document.createElement('span');
      who.textContent = playerName(r.username);
      const b = document.createElement('button');
      b.className = 'fr-btn';
      b.textContent = L.blUnblock;
      b.onclick = async () => {
        try { await friendRpc('unblock_player', { p_who: r.username }); } catch (e) {}
        loadBlocked();
      };
      row.appendChild(who);
      row.appendChild(b);
      box.appendChild(row);
    });
  } catch (e) {
    box.innerHTML = '';
    const n = document.createElement('div');
    n.className = 'fr-note bad';
    n.textContent = friendErrorText(e.message);
    box.appendChild(n);
  }
}

async function removeFriend(name) {
  try {
    await friendRpc('remove_friend', { p_other: name });
    await loadFriends();
  } catch (e) {
    setNote('friendsNote', friendErrorText(e.message), true);
  }
}

// ================= ОНЛАЙН: МАТЧ =================
// Играется он тем же экраном и той же отрисовкой, что дуэль за одним
// телефоном: mode остаётся 'duel', а online хранит то, чего у местной игры
// нет — номер матча и своё место за доской. Ветвится только ввод: ход, жетон
// и следующий раунд уходят на сервер, а не считаются здесь
const MATCH_POLL_MS = 2000;
// ================= «В ИГРЕ СЕЙЧАС» =================
// Открытая игра раз в минуту отмечается «я здесь» (миграция 043). Друзья
// видят зелёную точку, пока отметка свежее двух минут. Свёрнутая вкладка не
// отмечается: игрок ушёл, звать его бесполезно
const SEEN_MS = 60000;
let friendsOnline = new Set();
let seenTimer = null;

function markSeen() {
  if (!runAuth() || !sb || document.hidden) return;
  friendRpc('mark_seen').catch(() => {});
}

function startSeen() {
  if (seenTimer) return;
  markSeen();
  seenTimer = setInterval(markSeen, SEEN_MS);
}

function stopSeen() {
  if (seenTimer) { clearInterval(seenTimer); seenTimer = null; }
  friendsOnline = new Set();
}

// ================= МГНОВЕННЫЕ СИГНАЛЫ (Realtime) =================
// База толкает в личный канал «что-то изменилось»: ход, вызов, заявка,
// сообщение. В сигнале только вид и номер — что именно, игра спрашивает
// обычными функциями с PIN. Канала нет (нет сети, старый сервер) — всё
// работает на опросе, как раньше. Опрос партии остаётся каждые 2 с: на нём
// держатся таймер хода, ход бота и отметка «соперник на месте»
let sigChannel = null;
let sigLive = false;
let sigStarting = false;

async function startSignals() {
  if (sigChannel || sigStarting || !runAuth() || !sb || typeof sb.channel !== 'function') return;
  sigStarting = true;
  let key = null;
  const who = myName();
  try { key = await friendRpc('my_signal_key'); } catch (e) {}
  sigStarting = false;
  // Пока ждали ключ, могли выйти или войти под другим именем
  if (!key || typeof key !== 'string' || !runAuth() || myName() !== who || sigChannel) return;
  try {
    sigChannel = sb.channel('hc:' + key)
      .on('broadcast', { event: 'sig' }, msg => onSignal((msg && msg.payload) || {}))
      .subscribe(status => { sigLive = status === 'SUBSCRIBED'; });
  } catch (e) {
    sigChannel = null;
    sigLive = false;
  }
}

function stopSignals() {
  if (sigChannel && sb) { try { sb.removeChannel(sigChannel); } catch (e) {} }
  sigChannel = null;
  sigLive = false;
}

function onSignal(p) {
  if (!runAuth()) return;
  if (p.k === 'match') {
    if (online && screen === 'game' && online.id === p.id) refreshMatch(true);
    else if (screen === 'friends') loadMatches(true);
  } else if (p.k === 'friends') {
    if (screen === 'friends') loadFriends(true);
  } else if (p.k === 'chat') {
    if (screen === 'chat' && chatWith) loadChat(true);
    else if (screen === 'friends') loadFriends(true);
  }
}

// ================= ПЕРЕПИСКА С ДРУГОМ =================
// Вне игры друзья пишут текстом. Готовые фразы остались кодами: код
// переводится у читающего, поэтому «Привет!» дойдёт до француза по-французски.
// Во время матча — только готовые фразы (SAY_CODES): там не до переписки
const CHAT_POLL_MS = 5000;
let chatWith = null;
let chatTimer = null;
let chatBusy = false;
let chatLastId = 0;

function startChatPoll() {
  stopChatPoll();
  let tick = 0;
  chatTimer = setInterval(() => {
    if (!(screen === 'chat' && chatWith)) return stopChatPoll();
    // Канал жив — новое сообщение приходит сигналом, опрос лишь страхует: раз в 10 с
    if (sigLive && (tick++ % 2)) return;
    loadChat(true);
  }, CHAT_POLL_MS);
}

function stopChatPoll() {
  if (chatTimer) { clearInterval(chatTimer); chatTimer = null; }
}

function openChat(name) {
  chatWith = name;
  chatLastId = 0;
  const L = t().online;
  // Заголовок — сам друг: кружок и имя, как в списке друзей
  document.getElementById('chatWho').textContent = playerName(name);
  paintAvatar(document.getElementById('chatFace'), name);
  fetchAvatars([name]);
  document.getElementById('chatList').innerHTML = '';
  document.getElementById('chatText').value = '';
  renderChatLeft();
  setNote('chatNote', '');
  chatStkOpen = false;
  renderChatPad();
  applyTranslations();
  showScreen('chat');
  startChatPoll();
  loadChat();
}

// Из шестнадцати старых фраз под рукой четыре: остальное пишут текстом.
// Переводы всех шестнадцати остаются — ими показана прежняя переписка
const QUICK_TALK = ['hi', 'play', 'later', 'bye'];
const CHAT_MAX = 200;
const CHAT_WARN = 170;

let chatStkOpen = false;   // наклейки в переписке открыты
function renderChatPad() {
  const pad = document.getElementById('chatPad');
  const L = t().online.talk;
  pad.innerHTML = '';
  QUICK_TALK.forEach(code => {
    const b = document.createElement('button');
    b.dataset.code = code;
    b.textContent = L[code];
    b.disabled = chatBusy;
    b.onclick = () => sendTalk(code);
    pad.appendChild(b);
  });
  // Наклейки — за своей кнопкой: открытые, они заняли бы пол-экрана переписки
  const s = document.createElement('button'), tray = document.getElementById('chatStickers');
  s.className = 'stk-open' + (chatStkOpen ? ' on' : '');
  s.setAttribute('aria-label', t().stickers.tab);
  s.setAttribute('aria-expanded', chatStkOpen ? 'true' : 'false');
  s.innerHTML = '<img src="icons/stickers/' + (myStickerPacks()[0] || 'penguin') + '-hi.webp" alt="" draggable="false">';
  s.onclick = () => { chatStkOpen = !chatStkOpen; renderChatPad(); const l = document.getElementById('chatList'); l.scrollTop = l.scrollHeight; };
  pad.appendChild(s);
  tray.classList.toggle('hidden', !chatStkOpen);
  if (!chatStkOpen) return;
  const box = document.createElement('div');
  renderStickerTray(box, code => { chatStkOpen = false; sendTalk(code); }, () => openShop('sticker'));
  tray.replaceChildren(box);
}

function renderChat(messages) {
  const box = document.getElementById('chatList');
  const L = t().online;
  // Новых сообщений нет — меняется только возраст: иначе наклейки вздрагивали бы каждые 5 секунд
  const sig = currentLang + messages.map(m => m.id).join(), old = box.querySelectorAll('.chat-msg .cm-ago');
  if (messages.length && box.dataset.sig === sig && old.length === messages.length) {
    messages.forEach((m, i) => { old[i].textContent = agoShort(m.ago); });
    return;
  }
  box.dataset.sig = sig;
  box.innerHTML = '';
  if (!messages.length) {
    const empty = document.createElement('div');
    empty.className = 'fr-note';
    empty.textContent = L.chatEmpty;
    box.appendChild(empty);
    return;
  }
  messages.forEach(m => {
    const el = document.createElement('div');
    el.className = 'chat-msg ' + (m.mine ? 'mine' : 'theirs');
    // Текст показываем как есть — через textContent, разметкой он не станет
    if (m.text !== null && m.text !== undefined) {
      el.textContent = m.text;
    } else {
      el.dataset.code = m.code;
      if (stickerOf(m.code)) { el.classList.add('sticker'); el.innerHTML = stickerHtml(m.code); }
      else el.textContent = L.talk[m.code] || (/^st-/.test(m.code) ? '🙂' : m.code);
    }
    const ago = document.createElement('span');
    ago.className = 'cm-ago';
    ago.textContent = agoShort(m.ago);
    el.appendChild(ago);
    box.appendChild(el);
  });
  box.scrollTop = box.scrollHeight;
}

// Возраст сообщения: «только что», «5 мин назад», «3 ч назад»
function agoShort(seconds) {
  const L = t().online;
  if (seconds === null || seconds === undefined || seconds < 90) return L.rkAgoNow;
  if (seconds < 5400) return L.rkAgoMin.replace('{n}', Math.round(seconds / 60));
  if (seconds < 172800) return L.rkAgoHour.replace('{n}', Math.round(seconds / 3600));
  return L.rkAgoDay.replace('{n}', Math.round(seconds / 86400));
}

async function loadChat(quiet) {
  if (!chatWith) return;
  try {
    const th = await friendRpc('friend_thread', { p_to: chatWith });
    const messages = (th && th.messages) || [];
    renderChat(messages);
    const last = messages.length ? messages[messages.length - 1] : null;
    // Окликаем только чужое и только то, чего ещё не видели
    if (last && !last.mine && last.id > chatLastId && chatLastId) {
      notifyAway('talk-' + chatWith + '-' + last.id);
    }
    if (last) chatLastId = last.id;
    if (!quiet) setNote('chatNote', '');
  } catch (e) {
    if (!quiet) setNote('chatNote', onlineMatchError(e.message), true);
  }
}

async function sendTalk(code) {
  if (chatBusy || !chatWith) return;
  chatBusy = true;
  renderChatPad();
  try {
    await friendRpc('send_friend_phrase', { p_to: chatWith, p_code: code });
    setNote('chatNote', '');
    await loadChat(true);
  } catch (e) {
    setNote('chatNote', onlineMatchError(e.message), true);
  } finally {
    chatBusy = false;
    renderChatPad();
  }
}

function renderChatLeft() {
  const n = (document.getElementById('chatText').value || '').length;
  const left = CHAT_MAX - n;
  const el = document.getElementById('chatLeft');
  el.classList.toggle('hidden', n < CHAT_WARN);
  el.textContent = t().online.chatLeft.replace('{n}', left);
}

async function sendChatText() {
  const input = document.getElementById('chatText');
  const text = (input.value || '').trim();
  if (!text || chatBusy || !chatWith) return;
  chatBusy = true;
  renderChatPad();
  document.getElementById('tChatSend').disabled = true;
  try {
    await friendRpc('send_friend_text', { p_to: chatWith, p_text: text });
    input.value = '';
    renderChatLeft();
    setNote('chatNote', '');
    await loadChat(true);
  } catch (e) {
    setNote('chatNote', chatTextError(e.message), true);
  } finally {
    chatBusy = false;
    renderChatPad();
    document.getElementById('tChatSend').disabled = false;
  }
}

function chatTextError(message) {
  const L = t().online;
  const m = String(message || '');
  if (m.indexOf('too_long') >= 0) return L.errTooLong;
  // Сервер ещё без миграции: функции нет вовсе
  if (m.indexOf('send_friend_text') >= 0 || m.indexOf('PGRST202') >= 0) return L.errTextOff;
  return onlineMatchError(m);
}

// Дружеская игра настраивается, поэтому уводим в то же окно вызова
function challengeFromChat() {
  const name = chatWith;
  openFriends();
  openChallenge(name);
}


// ================= УВЕДОМЛЕНИЯ НА ЗАКРЫТОЕ ПРИЛОЖЕНИЕ =================
// Пока на сервере не настроен ключ, переключателя нет вовсе: обещать нечего.
// На айфоне подписка возможна только если игру добавили на домашний экран —
// это ограничение Apple, обойти его нельзя, поэтому говорим об этом словами
let pushKey = null;
let pushOn = false;
let pushBusy = false;

function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

// Ключ приходит строкой base64url, а подписке нужен массив байтов
function pushKeyBytes(key) {
  const pad = '='.repeat((4 - key.length % 4) % 4);
  const raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

// serviceWorker.ready не отклоняется, а просто не наступает, если работник
// не встал (например, страницу открыли файлом). Без срока ожидания окно
// аккаунта молча зависало бы на полпути
function pushReady() {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise(resolve => setTimeout(() => resolve(null), 3000))
  ]);
}

async function pushSubscription() {
  if (!pushSupported()) return null;
  try {
    const reg = await pushReady();
    return reg ? await reg.pushManager.getSubscription() : null;
  } catch (e) { return null; }
}

async function loadPushState() {
  // Ключ спрашиваем и там, где подписаться нельзя: на айфоне во вкладке
  // нужно объяснить, почему кнопки нет, а объяснять нечего, если
  // уведомления у проекта вообще не настроены
  const ask = pushSupported() || pushNeedsHomeScreen();
  if (!sb || !ask || !runAuth()) { pushKey = null; return renderPushToggle(); }
  try {
    const { data, error } = await sb.rpc('push_config');
    pushKey = error ? null : (data || null);
  } catch (e) { pushKey = null; }
  pushOn = !!(await pushSubscription());
  renderPushToggle();
}

// Айфон отдаёт уведомления только приложению с домашнего экрана: во вкладке
// Safari самих этих возможностей в системе нет. Молчать об этом нельзя —
// кнопки просто не будет, и человек решит, что уведомлений у игры нет вовсе
function pushNeedsHomeScreen() {
  if (pushSupported()) return false;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ''));
  return ios && navigator.standalone !== true;
}

function renderPushToggle() {
  const btn = document.getElementById('tPushToggle');
  if (!btn) return;
  const L = t().online;
  const show = !!pushKey && pushSupported() && !!runAuth();
  btn.classList.toggle('hidden', !show);
  if (!show) {
    if (pushKey && runAuth() && pushNeedsHomeScreen()) setNote('pushNote', L.pushHomeScreen);
    return;
  }
  btn.textContent = pushOn ? L.pushOff : L.pushOn;
  btn.disabled = pushBusy;
}

async function togglePush() {
  if (pushBusy || !pushKey) return;
  pushBusy = true;
  setNote('pushNote', '');
  renderPushToggle();
  try {
    if (pushOn) await disablePush(); else await enablePush();
  } catch (e) {
    setNote('pushNote', friendErrorText(e && e.message), true);
  } finally {
    pushBusy = false;
    pushOn = !!(await pushSubscription());
    renderPushToggle();
  }
}

async function enablePush() {
  const L = t().online;
  const allowed = await Notification.requestPermission();
  if (allowed !== 'granted') return setNote('pushNote', L.pushDenied, true);

  const reg = await pushReady();
  if (!reg) return setNote('pushNote', L.pushHomeScreen, true);
  // Ключ разбираем до подписки: кривой ключ — это ошибка настройки сервера,
  // и валить её на домашний экран айфона было бы неправдой
  const keyBytes = pushKeyBytes(pushKey);
  let sub;
  try {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes
    });
  } catch (e) {
    // На айфоне без добавления на домашний экран подписка просто не заводится
    return setNote('pushNote', L.pushHomeScreen, true);
  }
  const raw = sub.toJSON().keys || {};
  await friendRpc('save_push_subscription', {
    p_endpoint: sub.endpoint, p_p256dh: raw.p256dh, p_auth: raw.auth,
    // Сервер знает четыре языка, незнакомый счёл бы русским — остальным пишет по-английски
    p_lang: ['ru', 'en', 'fr', 'de'].includes(currentLang) ? currentLang : 'en'
  });
  setNote('pushNote', L.pushReady);
}

async function disablePush() {
  const sub = await pushSubscription();
  if (!sub) return;
  const endpoint = sub.endpoint;
  try { await sub.unsubscribe(); } catch (e) {}
  try { await friendRpc('drop_push_subscription', { p_endpoint: endpoint }); } catch (e) {}
  setNote('pushNote', '');
}

// ================= ОКЛИК ИЗ СОСЕДНЕЙ ВКЛАДКИ =================
// Настоящие push-уведомления этой игре почти не нужны: ход длится тридцать
// секунд, и сообщение, пришедшее на закрытое приложение, опоздает. А вот
// когда вкладка открыта, но человек в другой, — окликнуть стоит
const BASE_TITLE = document.title;
let alertCount = 0;
let alertSeen = {};

function notifyAway(key) {
  if (!document.hidden) return;
  if (alertSeen[key]) return;
  alertSeen[key] = true;
  alertCount++;
  document.title = '(' + alertCount + ') ' + BASE_TITLE;
  playTone(880, 0.1);
  setTimeout(() => playTone(1175, 0.12), 130);
}

function clearAway() {
  if (!alertCount) return;
  alertCount = 0;
  alertSeen = {};
  document.title = BASE_TITLE;
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) clearAway(); });

// ================= ПАРТИЯ С ДРУГОМ =================
// Сдаться: партия кончается, победа — другу
function openResign() {
  const L = t().online;
  document.getElementById('tResignTitle').textContent = L.rkResignAsk;
  document.getElementById('tResignStay').textContent = L.rkStay;
  document.getElementById('tResignGo').textContent = L.rkResign;
  document.getElementById('resignModal').classList.remove('hidden');
}

function closeResign() {
  document.getElementById('resignModal').classList.add('hidden');
}

async function resignMatch() {
  closeResign();
  const id = online && online.id;
  if (!id) return backToOnline();
  try {
    await friendRpc('leave_match', { p_match_id: id });
    await refreshMatch(true);
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
  }
}

let online = null;
let matchTimer = null;
let matchBusy = false;

function onlineMatchError(message) {
  const L = t();
  const m = String(message || '');
  if (m.indexOf('not_your_turn') >= 0) return L.online.errNotYourTurn;
  if (m.indexOf('round_over') >= 0) return L.online.errRoundOver;
  if (m.indexOf('out_of_range') >= 0) return L.online.errOutOfRange;
  if (m.indexOf('no_tokens') >= 0) return L.online.errNoTokens;
  if (m.indexOf('not_first_move') >= 0) return L.online.errFirstMove;
  if (m.indexOf('match_already_live') >= 0) return L.online.errLive;
  if (m.indexOf('not_a_friend') >= 0) return L.online.errNotFriend;
  if (m.indexOf('invite_closed') >= 0) return L.online.errInviteGone;
  if (m.indexOf('no_such_match') >= 0) return L.online.errNoMatch;
  if (m.indexOf('not_playing') >= 0) return L.online.errNotPlaying;
  if (m.indexOf('too_fast') >= 0) return L.online.errTooFast;
  if (m.indexOf('not_started') >= 0) return L.online.errNotStarted;
  if (m.indexOf('phrase_locked') >= 0) return L.stickers.get;   // наклейка не из своего набора
  if (m.indexOf('bad_phrase') >= 0) return L.online.errNoMatch;
  return friendErrorText(m);
}

// Состояние с сервера — единственный источник правды: всё, что рисуется,
// берётся отсюда, и ничего не досчитывается на месте
function applyMatchState(st) {
  if (!st) return;
  online.seat = st.seat;
  online.status = st.status;
  online.forfeitBy = (st.forfeitBy === null || st.forfeitBy === undefined) ? null : st.forfeitBy;

  // Партия кончилась — чуть погодя спросить, не открылось ли достижение:
  // уведомление выезжает поверх итога партии
  if (st.matchOver && !online.progressAsked) {
    online.progressAsked = true;
    // И монеты за партию (миграция 061): «+15 🪙» — разница с кошельком до неё
    setTimeout(() => {
      if (!runAuth()) return;
      loadProgress();
      loadOnlineInfo();
      if (typeof walletAfterGame === 'function') walletAfterGame();
    }, 2500);
  }
  // Начало партии и перерыв: сервер присылает остаток секунд, дальше
  // отсчитывает браузер — как часы хода
  const at = n => (n === null || n === undefined) ? null : Date.now() + n * 1000;
  online.lobby = !!st.lobby;
  online.lobbyEndsAt = at(st.lobbyLeft);
  online.startsAt = at(st.startsIn);
  online.nextAt = at(st.nextIn);
  online.ready = (st.ready || [false, false]).slice();
  mode = 'duel';
  RANGE_MIN = st.rangeMin;
  RANGE_MAX = st.rangeMax;
  frostMode = !!st.frost;
  FEEDBACK_META = buildFeedbackMeta(maxDistance() + 1);

  D.names = st.names.map(playerName);
  // Имена как в базе: по ним узнаём бота, переведённое имя для этого не годится
  online.rawNames = st.names.slice();
  if (!online.facesAsked) {
    online.facesAsked = true;
    fetchAvatars(st.names.slice()).then(() => { if (online && screen === 'game') renderAll(); });
  }
  D.winsNeeded = st.winsNeeded;
  D.wins = st.wins.slice();
  // Новый раунд — замечание про прошлое число к нему не относится
  if (D.round !== st.round) setGuessNote('');
  D.round = st.round;
  D.cur = st.cur;
  D.tokens = st.tokens.slice();
  D.armed = !!st.armed;
  D.roundOver = !!st.roundOver;
  D.roundWinner = st.roundWinner;
  D.matchOver = !!st.matchOver;
  D.fog = (st.fog || [false, false]).slice();
  D.blind = (st.blind || [false, false]).slice();
  D.autoLava = (st.autoLava || [false, false]).slice();
  D.skip = (st.skip || [false, false]).slice();
  D.shortMemory = (st.shortMemory || [false, false]).slice();
  D.rush = (st.rush || [0, 0]).slice();
  D.nearBonus = !!st.nearBonus;
  D.lastBonus = st.lastBonus || null;
  // Бонусы из Приключения (миграция 057): щит и заморозку видят оба, знание —
  // только своё (сервер чужое не присылает)
  D.shield = (st.shield || [false, false]).slice();
  D.frozen = (st.frozen || [false, false]).slice();
  D.shieldedTrap = st.shieldTrap || null;
  D.shieldedText = null;
  // Новые бонусы (миграция 060): зеркало видят оба, делимость и компас — только свои
  D.mirror = (st.mirror || [false, false]).slice();
  D.know = [{}, {}];
  if (st.know) {
    const k = D.know[st.seat];
    if (st.know.parity !== null && st.know.parity !== undefined) k.parity = st.know.parity;
    if (st.know.half) k.half = st.know.half;
    if (typeof st.know.div3 === 'boolean') k.div3 = st.know.div3;
    if (typeof st.know.div5 === 'boolean') k.div5 = st.know.div5;
    if (typeof st.know.gt === 'number') k.gt = st.know.gt;
    if (typeof st.know.lt === 'number') k.lt = st.know.lt;
  }
  D.lastBonusBy = st.lastBonusBy || 0;
  D.bonuses = [];
  bonusMode = !!st.bonusesOn;
  online.forced = st.forced || null;
  online.turnSeconds = st.turnSeconds || 30;
  online.secondsLeft = st.secondsLeft;
  // Сервер присылает остаток целыми секундами (с округлением вниз), и каждый
  // опрос сдвигал конец хода на долю секунды — цифра часов прыгала назад и
  // вперёд. Тот же ход — конец хода остаётся прежним, если расхождение меньше
  // полутора секунд; новый ход — считаем заново, с поправкой на половину
  // отброшенной секунды
  const turnKey = st.round + '|' + (st.moves || []).length + '|' + st.cur;
  const fresh = (st.secondsLeft === null || st.secondsLeft === undefined) ? null : Date.now() + (st.secondsLeft + 0.5) * 1000;
  online.deadlineAt = fresh === null ? null
    : online.deadlineAt && online.turnKey === turnKey && Math.abs(fresh - online.deadlineAt) < 1500 ? online.deadlineAt : fresh;
  online.turnKey = turnKey;
  applyChat(st.chat);

  // Расстояния сервер не присылает: пояс — это всё, что известно. Закрытый
  // ход приезжает без числа, потерянный по времени — как отдельная строка
  history = (st.moves || []).map(mv => ({
    guess: mv.guess, distance: null, p: mv.seat,
    timeout: !!mv.timeout,
    masked: !!mv.hidden,
    meta: (mv.tier === null || mv.tier === undefined) ? FEEDBACK_META[0] : FEEDBACK_META[mv.tier]
  }));
  secret = (st.secret === null || st.secret === undefined) ? 0 : st.secret;
  applyRematch(st.rematch);
  applyRangeToInputs();
  renderAll();
  // Ключ меняется с каждым ходом, поэтому один ход окликает ровно один раз
  if (st.status === 'active' && !st.roundOver && !st.matchOver && st.cur === st.seat) {
    notifyAway('turn-' + st.id + '-' + st.round + '-' + (st.moves || []).length);
  }
}

// Сигнал пришёл, пока ответ на прошлый запрос ещё в пути, — спросить ещё
// раз сразу после: иначе свежий ход ждал бы следующего опроса
let matchAgain = false;

async function refreshMatch(quiet) {
  if (!online) return;
  if (matchBusy) { matchAgain = true; return; }
  matchBusy = true;
  try {
    const st = await friendRpc('match_state', { p_match_id: online.id });
    applyMatchState(st);
    if (!quiet) setMatchNote('');
  } catch (e) {
    if (!quiet) setMatchNote(onlineMatchError(e.message));
  } finally {
    matchBusy = false;
    if (matchAgain) {
      matchAgain = false;
      if (online && screen === 'game') refreshMatch(true);
    }
  }
}

// Строка связи живёт в той же полоске, что и бонусы: отдельного места для
// неё на экране нет, а во время онлайн-матча бонусов всё равно не бывает
function setMatchNote(text) {
  const box = document.getElementById('matchNote');
  if (!box) return;
  box.textContent = text ? '\u26a0\ufe0f ' + text : '';
  box.classList.toggle('hidden', !text);
}

function startMatchPoll() {
  stopMatchPoll();
  matchTimer = setInterval(() => {
    if (online && screen === 'game') refreshMatch(true); else stopMatchPoll();
  }, MATCH_POLL_MS);
}

function stopMatchPoll() {
  if (matchTimer) { clearInterval(matchTimer); matchTimer = null; }
}

async function openMatch(id) {
  stopBot();
  vsBot = null;
  onlineReview = null;
  online = { id: id, seat: 0, status: 'active' };
  sayLastId = 0;
  sayShownUntil = 0;
  sayPadOpen = false;
  hideSayBubble();
  stopFriendsPoll();
  try {
    const st = await friendRpc('match_state', { p_match_id: id });
    applyMatchState(st);
  } catch (e) {
    online = null;
    setNote('friendsNote', onlineMatchError(e.message), true);
    return;
  }
  applyTranslations();
  showScreen('game');
  renderAll();
  startMatchPoll();
  startClock();
}

async function onlineGuess() {
  const input = document.getElementById('guessInput');
  const guess = readGuess();
  if (guess === null) return;
  if (D.cur !== online.seat) return setMatchNote(t().online.errNotYourTurn);
  noteIfRepeat(guess, history);
  input.value = '';
  try {
    await friendRpc('match_guess', { p_match_id: online.id, p_guess: guess });
    await refreshMatch();
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
    await refreshMatch(true);
  }
}

async function onlineToken() {
  try {
    await friendRpc('use_match_token', { p_match_id: online.id, p_arm: !D.armed });
    await refreshMatch();
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
  }
}

async function onlineNextRound() {
  if (online.ready) { online.ready[online.seat] = true; renderAll(); }
  try {
    await friendRpc('next_match_round', { p_match_id: online.id });
    await refreshMatch();
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
    await refreshMatch(true);
  }
}

// Уход с экрана матч не закрывает: к начатой игре можно вернуться — из «Друзей»
function backToOnline() {
  stopMatchPoll();
  stopClock();
  setMatchNote('');
  online = null;
  mode = null;
  openFriends();
}

// Приглашение уходит, но игра начнётся только когда соперник согласится:
// уводить с экрана раньше времени незачем
async function offerRematch() {
  if (!online || online.rematchSent) return;
  const other = D.names[1 - online.seat];
  let newId;
  try {
    newId = await friendRpc('rematch', { p_match_id: online.id });
  } catch (e) {
    return setMatchNote(onlineMatchError(e.message));
  }
  // Позвавший соперник уже согласен: новая партия уже идёт
  if (online.rematchOffer && newId) { stopMatchPoll(); return openMatch(newId); }
  online.rematchSent = other;
  setMatchNote('');
  renderAll();
}

// Реванш после законченной партии: база говорит, позвал ли кто-то и чем
// кончилось. Позвал соперник — на итоге кнопка «Принять». Согласились —
// новая партия открывается сама у обоих
function applyRematch(rm) {
  if (!online) return;
  online.rematchOffer = !!(rm && rm.status === 'invited' && !rm.mine);
  online.rematchDeclined = !!(rm && rm.status === 'declined' && rm.mine);
  if (rm && rm.mine && rm.status === 'invited' && !online.rematchSent) {
    online.rematchSent = D.names[1 - online.seat];
  }
  if (rm && rm.status === 'active' && online.rematchSent && !online.rematchOpening) {
    online.rematchOpening = true;
    stopMatchPoll();
    setTimeout(() => { if (online && online.rematchOpening) openMatch(rm.id); }, 0);
  }
}

// ================= ГОТОВЫЕ ФРАЗЫ =================
// Свободного текста нет намеренно: играют дети из разных стран, которых никто
// не сводил лично. Восемь фраз переводятся на все языки сами, так что ответ
// приходит на языке читающего, а не пишущего
// Набор дружелюбный: без «Время идёт!» (подгоняет) и «Ледяной холод!»
// (звучит как насмешка над ходом). Их переводы остались — для старых реплик
const SAY_CODES = ['hi', 'luck', 'nice', 'wow', 'think', 'almost', 'again', 'gg'];
const SAY_SHOW_MS = 6000;
let sayMuted = localStorage.getItem('hc_mute') === '1';
let sayPadOpen = false;
let sayLastId = 0;
let sayShownUntil = 0;
let sayBusy = false;

function toggleSayPad() {
  sayPadOpen = !sayPadOpen;
  renderSayPad();
}

function toggleMute() {
  sayMuted = !sayMuted;
  try { localStorage.setItem('hc_mute', sayMuted ? '1' : '0'); } catch (e) {}
  if (sayMuted) hideSayBubble();
  renderSayPad();
}

function renderSayPad() {
  const btn = document.getElementById('sayBtn');
  const pad = document.getElementById('sayPad');
  if (!btn || !pad) return;
  const inMatch = !!online && !D.matchOver;
  btn.classList.toggle('hidden', !inMatch);
  btn.classList.toggle('on', sayPadOpen);
  pad.classList.toggle('hidden', !(inMatch && sayPadOpen));
  if (!(inMatch && sayPadOpen)) return;

  const L = t().say;
  pad.innerHTML = '';
  sayCodesFor().forEach(code => {
    const b = document.createElement('button');
    b.textContent = L[code];
    b.dataset.code = code;
    b.disabled = sayBusy;
    b.onclick = () => sendPhrase(code);
    pad.appendChild(b);
  });
  // Наклейки (js/stickers.js) — под фразами. Наборов нет — ничего: звать в магазин,
  // пока идут часы хода, незачем, для этого есть переписка
  if (myStickerPacks().length) {
    const tray = document.createElement('div');
    renderStickerTray(tray, sendPhrase);
    if (sayBusy) tray.querySelectorAll('button').forEach(b => { b.disabled = true; });
    pad.appendChild(tray);
  }
  const mute = document.createElement('button');
  mute.className = 'mute';
  mute.id = 'sayMuteBtn';
  mute.textContent = sayMuted ? L.unmute : L.mute;
  mute.onclick = toggleMute;
  pad.appendChild(mute);
}

async function sendPhrase(code) {
  if (!online || sayBusy) return;
  sayBusy = true;
  renderSayPad();
  try {
    await friendRpc('send_phrase', { p_match_id: online.id, p_code: code });
    await refreshMatch();
  } catch (e) {
    setMatchNote(onlineMatchError(e.message));
  } finally {
    sayBusy = false;
    renderSayPad();
  }
}

function hideSayBubble() {
  const box = document.getElementById('sayBubble');
  if (box) box.classList.add('hidden');
}

// Показываем только свежую реплику и только пока она свежая: иначе фраза
// висела бы весь раунд и читалась как подпись к чужому ходу
function applyChat(list) {
  if (!Array.isArray(list) || !list.length) return;
  const last = list[list.length - 1];
  if (!last || last.id <= sayLastId) return;
  sayLastId = last.id;
  if (sayMuted && last.seat !== online.seat) return;
  if (typeof last.ago === 'number' && last.ago * 1000 > SAY_SHOW_MS) return;
  sayShownUntil = Date.now() + SAY_SHOW_MS - (last.ago || 0) * 1000;

  const box = document.getElementById('sayBubble');
  if (!box) return;
  box.innerHTML = '<span class="s-who" style="color:' + P_COLORS[last.seat] + '">' +
    escapeHtml(D.names[last.seat]) + '</span>' + (stickerOf(last.code) ? stickerHtml(last.code) : escapeHtml(t().say[last.code] || ''));
  box.classList.toggle('sticker', !!stickerOf(last.code));
  box.style.borderColor = P_COLORS[last.seat];
  box.classList.remove('hidden');
}

function renderSayBubble() {
  const box = document.getElementById('sayBubble');
  if (!box) return;
  if ((!online && !vsBot) || Date.now() > sayShownUntil) box.classList.add('hidden');
}

// Фраза бота в игре без интернета — тот же пузырь, что у соперника онлайн
function botSay(code) {
  if (!code) return;
  botSayText(t().say[code] || '');
}
// Своими словами: реплики соперников Приключения (adventure.js)
function botSayText(text) {
  if (!text || !vsBot || online || screen !== 'game' || sayMuted) return;
  const box = document.getElementById('sayBubble');
  if (!box) return;
  sayShownUntil = Date.now() + SAY_SHOW_MS;
  box.innerHTML = '<span class="s-who" style="color:' + P_COLORS[1] + '">' +
    escapeHtml(D.names[1]) + '</span>' + escapeHtml(text);
  box.classList.remove('sticker');
  box.style.borderColor = P_COLORS[1];
  box.classList.remove('hidden');
  setTimeout(renderSayBubble, SAY_SHOW_MS + 50);
}

// Заголовок экрана входа: куда человек шёл — к друзьям, в Испытание или из профиля
function renderAuthChoiceTitle() {
  const el = document.getElementById('tAuthChoiceTitle');
  if (!el) return;
  const L = t();
  el.textContent = authReturn === 'friends' ? '👥 ' + L.navFriends
    : authReturn === 'runHub' ? '🏆 ' + L.run.mode : L.run.signIn;
}
