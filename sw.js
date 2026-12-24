// Service worker: игра открывается и играется без интернета.
// Тренировка и игра с другом работают офлайн полностью, режим на рейтинг
// требует сети (вход и топ), но сама страница загрузится в любом случае.

// Версию поднимаем, когда меняется что-то из CORE: старый кеш отдаётся сразу,
// и без смены имени телефон продолжил бы брать прежний manifest
const CACHE = 'hot-cold-v67';

// Своё, что нужно для запуска
const CORE = [
  './',
  './index.html',
  './styles.css',
  './game.css',
  './splash.css',
  // Питомцы из сцены заставки — она видна и без сети
  './icons/pets/badger_idle.webp',
  './icons/pets/penguin_idle.webp',
  './icons/pets/badger_happy.webp',
  './icons/pets/penguin_happy.webp',
  './icons/pets/badger_cold.webp',
  './icons/pets/penguin_cold.webp',
  './icons/pets/badger_hot.webp',
  './icons/pets/dragon_idle.webp',
  './icons/pets/dragon_happy.webp',
  './icons/pets/crab_happy.webp',
  './icons/pets/shrimp_idle.webp',
  './icons/pets/shrimp_happy.webp',
  './icons/pets/crab_idle.webp',
  './icons/pets/toucan_happy.webp',
  './icons/pets/owl_happy.webp',
  './icons/pets/cham_cold.webp',
  './icons/pets/cham_ocean.webp',
  './icons/pets/cham_lemon.webp',
  './icons/pets/cham_lava.webp',
  './icons/pets/cham_happy.webp',
  './icons/pets/cham_idle.webp',
  './icons/pets/toucan_idle.webp',
  './icons/pets/owl_idle.webp',
  './js/petlive.js',
  './js/splash.js',
  './js/i18n.js',
  './js/art.js',
  './js/scenes.js',
  './js/icons.js',
  './js/game.js',
  './js/online.js',
  './js/adventure.js',
  './js/trial.js',
  './js/pass.js',
  './js/shop.js',
  './js/pet-art.js',
  './js/pets.js',
  './js/fx.js',
  './js/stage.js',
  './js/sound.js',
  './js/main.js',
  // Тексты миров 6+ — по файлу на язык: игра грузит свой, когда нужен, а в
  // кеше — все, чтобы Приключение открылось без сети и на другом языке
  './js/adv-ru.js',
  './js/adv-en.js',
  './js/adv-fr.js',
  './js/adv-de.js',
  './vendor/qrcode.js',
  './vendor/supabase.js',
  './fonts/nunito-latin.woff2',
  './fonts/nunito-cyrillic.woff2',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

// Картинки иконок: их список и имена файлов — в js/art.js, там же, где их
// рисует игра, чтобы не держать второй список здесь. Портреты соперников —
// только первых пяти миров: остальные (сотни) кладутся в кеш, когда их
// впервые покажут, — иначе установка тянула бы мегабайты сразу
importScripts('./js/art.js');
CORE.push(...[...ICON_ART].concat(NAMED_ART.filter(code => !/^adv-/.test(code) || +code.slice(4) <= 50))
  .map(code => './' + iconFile(code)), ...UI_ICONS.map(hex => './' + uiIconFile(hex)), './icons/ui/star.webp');

self.addEventListener('install', event => {
  // addAll падает целиком, если хоть один файл не отдался, — кладём по одному
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(CORE.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    // Только свои прежние копии: адрес github.io общий с другими приложениями
    caches.keys()
      .then(names => Promise.all(names.filter(n => n.startsWith('hot-cold-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Запросы к Supabase (вход, результаты, топ, настройки) кешировать нельзя:
  // это живые данные, и офлайн они должны честно падать, а не отдавать старое
  if (url.hostname.endsWith('.supabase.co')) return;

  // Музыку отдаёт сам браузер: Safari просит её кусками (Range), а целый
  // ответ из кеша service worker'а он не проигрывает. Без сети — без музыки
  if (url.origin === self.location.origin && /\/music\//.test(url.pathname)) return;

  // Сама страница и её стили и скрипты: сначала сеть — чтобы обновление
  // приезжало сразу, и только без сети показываем сохранённую копию. Стили и
  // скрипты — так же, как страница: иначе новая страница встретилась бы со
  // старым скриптом из кеша, и игра сломалась бы на несовпадении
  const own = url.origin === self.location.origin && /\/(index\.html|styles\.css|game\.css|js\/[^/]+\.js)$/.test(url.pathname);
  if (req.mode === 'navigate' || own) {
    event.respondWith(
      // no-cache: спросить сервер, не изменился ли файл, а не брать из кеша браузера
      fetch(req, { cache: 'no-cache' })
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        // Без сети: сохранённая копия. Вместо страницы с другим адресом —
        // главная; вместо скрипта страницу не подсовываем
        .catch(() => caches.match(req).then(hit => hit ||
          (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
    );
    return;
  }

  // Остальное (иконки, библиотеки из vendor/): отдаём из кеша сразу,
  // а свежую версию подтягиваем в фоне на следующий раз
  event.respondWith(
    caches.match(req).then(hit => {
      const network = fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});

// Уведомление на закрытое приложение. Текст приходит готовым: service worker
// просыпается без страницы и не знает ни языка, ни имён — их подставляет
// отправитель, зная язык подписки
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  const title = data.title || 'Hot or Cold';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    // Один повод — одно уведомление: десять фраз подряд не завалят шторку
    tag: data.tag || 'hot-cold',
    data: { url: data.url || './' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      // Уже открытую вкладку не плодим, а поднимаем наверх
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow ? self.clients.openWindow(url) : null;
    })
  );
});
