// Запуск: обработчики полей, service worker, первый экран. Подключается
// последним — к этому моменту все функции из остальных файлов уже объявлены.

// ================= ИНИЦИАЛИЗАЦИЯ =================
document.getElementById('guessInput').addEventListener('keydown', e => { if (e.key === 'Enter') handleGuess(); });
[['guessInput', 'guessSign'], ['finalInput', 'finalSign']].forEach(([id, signId]) => {
  document.getElementById(id).addEventListener('input', e => {
    filterNumberInput(e.target);
    renderSignBtn(id, signId);
    // Начали набирать новое число — старое замечание уже прочитано
    if (id === 'guessInput') { setGuessNote(''); delete e.target.dataset.redo; }
  });
});
document.getElementById('finalInput').addEventListener('keydown', e => { if (e.key === 'Enter') submitFinal(); });
document.getElementById('runPin').addEventListener('keydown', e => { if (e.key === 'Enter') runAuthSubmit(); });
document.getElementById('friendSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') searchStudents();
});
document.getElementById('friendSearch').addEventListener('input', e => {
  if (!e.target.value.trim()) loadSuggestions();
});

// Офлайн: страница открывается и играется без сети после первого захода
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    // Остальные языки — в фоне, когда игра уже открылась и ничего больше не грузит:
    // тогда язык меняется и без интернета (keepRest в sw.js)
    navigator.serviceWorker.ready.then(r => setTimeout(() => { if (r.active) r.active.postMessage('langs'); }, 20000)).catch(() => {});
  });
}

// Общий ключ рекорда остался от прежней версии, и чей он — уже не узнать.
// Приписать его текущему аккаунту нельзя: именно так и появлялся чужой рекорд.
// Убираем; свой вернётся с сервера после первой же доигранной партии
try { localStorage.removeItem('hc_run_best'); } catch (e) {}

// Прежние версии держали незаконченный забег в браузере. Теперь он на
// сервере, и локальная копия только сбивала бы с толку
try { localStorage.removeItem('hc_run_state'); } catch (e) {}

// Подписи на прямой расставляются по ширине экрана, поэтому поворот телефона
// или смена размера окна требуют пересчёта
window.addEventListener('resize', () => { if (screen === 'game') renderNumberLine(); });
// Прямая могла нарисоваться, пока её ещё не было видно (ширина 0 — считали по
// 320 px, и часть подписей пряталась зря): появилась настоящая ширина — заново
if (window.ResizeObserver) {
  let nlW = 0;
  new ResizeObserver(es => {
    const w = Math.round(es[0].contentRect.width);
    if (w && w !== nlW) { nlW = w; if (screen === 'game') renderNumberLine(); }
  }).observe(document.getElementById('numLineSvg'));
}

// Шкала расстояний раньше помнила, раскрыта ли она, и считала сыгранные
// партии. Теперь она окном по кнопке — эти записи больше ни к чему
try { localStorage.removeItem('hc_scale_open'); localStorage.removeItem('hc_games_done'); } catch (e) {}

// Поле ввода прижато к низу экрана. На iPhone клавиатура не сжимает страницу,
// а наезжает на неё — и поле оказалось бы под клавиатурой. Сколько она
// заняла, видно по visualViewport: на столько поле и поднимаем
function watchKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  const update = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty('--kb', kb + 'px');
    document.body.classList.toggle('kb-open', kb > 80);
  };
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
  update();
}
watchKeyboard();

captureInvite();
tutInit();
document.getElementById('langSwitcher').innerHTML = LANGS.map(l => '<option value="' + l.id + '" lang="' + l.html + '">' + l.name + '</option>').join('');
document.getElementById('langSwitcher').value = currentLang;
document.getElementById('winsNeeded').value = '3';
initChips();
applyTranslations();
showScreen('mode');
// Первый экран нарисован — показать (до этого видна только заставка-фон)
document.body.classList.remove('booting');
runSplash();
// Подтянуть свою иконку и проверить, что сохранённый вход ещё наш
if (runAuth()) { syncProfile(); startSignals(); startSeen(); }
// Вернулся в игру — сразу отметиться «я здесь», не дожидаясь минуты
document.addEventListener('visibilitychange', () => { if (!document.hidden) markSeen(); });
checkPendingInvite();

checkRemoteConfig();
setInterval(checkRemoteConfig, 60000);
// Тексты миров 6+ на своём языке — заранее (под заставкой их ждёт runSplash):
// service worker положит их в кеш, и Приключение откроется и без сети
if (!window.__SPLASH || !window.__SPLASH.ms) setTimeout(() => advLoadPack(), 3000);

// ================= ЗАСТАВКА =================
// Разметка — в index.html, сцены рисует js/splash.js, стили — splash.css. Здесь — загрузка под заставкой и её конец. Держится не меньше
// window.__SPLASH.ms (15 с) и до конца загрузки: шрифты, картинки меню и
// питомцев, данные из базы (профиль, монеты, питомец), тексты Приключения на
// своём языке, иконки магазина. После ~7 с (когда проявилось название) и
// загрузки внизу появляется «Коснитесь, чтобы начать» — касание сразу открывает
// игру. Не догрузилось за 15 с — полоса переливается и ждёт ещё до 10 с, потом
// игра открывается как есть. В автотестах и после перезагрузки от обновления
// заставки нет (js/splash.js убирает её сразу)
const SPLASH_WAIT_MAX = 10000;
function runSplash() {
  const sp = document.getElementById('splash');
  const S = window.__SPLASH || { ms: 0 };
  if (!sp || !S.ms) { if (sp) sp.remove(); document.documentElement.classList.remove('spl-on'); setTimeout(() => { if (typeof checkGift === 'function') checkGift(); }, 600); return; }
  // Время — от начала загрузки страницы: заставка видна с первого кадра
  const now = () => (window.performance && performance.now ? performance.now() : 0);
  const ms = S.ms, tapAt = Math.min(7000, Math.round(ms * 7 / 15));
  // Под заставкой — всё, что можно загрузить заранее
  const waits = [];
  const later = p => { const w = { done: false }; waits.push(w); Promise.resolve(p).catch(() => {}).then(() => { w.done = true; }); };
  later(document.fonts && document.fonts.ready);
  if (typeof advLoadPack === 'function') later(advLoadPack());
  const pic = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = res; im.src = src; });
  const pics = [];
  if (typeof PETS !== 'undefined' && typeof petImg === 'function') PETS.forEach(k => pics.push(petImg(k, 'idle')));
  if (typeof SHOP_ITEMS !== 'undefined' && typeof iconFile === 'function') SHOP_ITEMS.filter(i => i.kind === 'icon').forEach(i => pics.push(iconFile(i.code)));
  later(Promise.all(pics.map(pic)));
  // Модели питомцев — тоже заранее, но заставку они не держат: пока едут, видны картинки
  if (typeof PETS !== 'undefined' && typeof PetLive !== 'undefined') PETS.forEach(k => PetLive.warm(k));
  const auth = typeof runAuth === 'function' && runAuth() && typeof sb !== 'undefined' && !!sb;
  const imgsReady = () => [...document.querySelectorAll('#screenMode img, #petCard img')].filter(i => i.offsetParent).every(i => i.complete);
  const dataReady = () => !auth || ((typeof onlineInfoAt === 'undefined' || onlineInfoAt) && (typeof shopWalletAt === 'undefined' || shopWalletAt) &&
    (typeof petLookAt === 'undefined' || petLookAt));
  // Свой питомец — все его эмоции заранее, как только база сказала, кто он
  let warmed = false;
  const loaded = () => {
    if (!warmed && typeof myPet === 'function' && myPet() && typeof petWarm === 'function') { warmed = true; petWarm(myPet()); }
    return waits.every(w => w.done) && imgsReady() && dataReady();
  };
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearInterval(timer);
    sp.classList.add('out');
    setTimeout(() => { sp.remove(); document.documentElement.classList.remove('spl-on'); if (typeof checkGift === 'function') checkGift(); }, 700);
  };
  sp.addEventListener('click', () => { if (sp.classList.contains('ready')) finish(); });
  const timer = setInterval(() => {
    const el = now(), ok = loaded();
    if (ok && el >= tapAt) sp.classList.add('ready');
    if (el >= ms) {
      if (ok || el >= ms + SPLASH_WAIT_MAX) finish();
      else sp.classList.add('wait');
    }
  }, 150);
  window.__SPLASH.finish = finish;
}
