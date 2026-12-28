// Service worker: игра открывается и играется без интернета.
// Тренировка и игра с другом работают офлайн полностью, режим на рейтинг
// требует сети (вход и топ), но сама страница загрузится в любом случае.

// Копий две. CODE — код игры: страница, стили и скрипты, одним комплектом
// (ниже). CACHE — остальное: картинки, шрифты, manifest. Версию CACHE поднимаем,
// когда меняется что-то из CORE: старое отдаётся сразу, и без смены имени
// телефон продолжил бы брать прежний manifest
const CACHE = 'hot-cold-v72';
const CODE = 'hot-cold-code';

// Отметка моделей питомцев — та же, что в js/petlive.js; ставит tools/toys/game.py
const TOY_V = '7c800584';
// Своё, кроме кода, что нужно для запуска
const CORE = [
  // Объёмные питомцы: лёгкие модели. Подробные кладутся в кеш, когда их впервые покажут
  ...['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp'].map(p => './icons/pets/' + p + '-s.bin?v=' + TOY_V),
  // Их же снимки для сцен заставки: она видна и без сети, и на телефоне, где моделей нет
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

// ================= КОД ОДНИМ КОМПЛЕКТОМ =================
// Страница, стили и скрипты всегда одной версии. На странице стоит отметка
// комплекта: <meta name="build" content="отметка" data-files="файлы" data-sums="отпечатки">,
// и все её файлы просятся с ней же: js/game.js?v=отметка. Скачанное сверяется с
// отпечатком (tools/stamp.js): не сошлось — комплект не берём.
// Комплект лежит в своём кеше CODE-отметка, страница кладётся последней: есть
// она — игра запустится. Прежний комплект храним, пока открыта его страница.
// Тексты — по файлу на язык. Без языка игрока комплекта нет, а остальные едут
// следом, когда игра уже открылась (keepRest)
const BUILD = /<meta name="build" content="([0-9a-f]{12})" data-files="([^"]+)"(?: data-sums="([^"]+)")?/;
const NET_WAIT = 3000;   // столько ждём страницу, потом открываем сохранённую
const SET_WAIT = 6000;   // а если страница пришла новая — столько всего на её файлы

const pause = ms => new Promise(done => setTimeout(done, ms));
const htmlOf = text => new Response(text, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

async function sum(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}
// Файл из комплекта. caches.open создал бы пустой кеш, поэтому сначала has
async function fromSet(id, url) {
  return (await caches.has(CODE + '-' + id)) ? (await caches.open(CODE + '-' + id)).match(url) : undefined;
}
// Отметки сохранённых комплектов: последний и предыдущий
async function savedIds() {
  const res = await (await caches.open(CODE)).match('./saved');
  return res ? res.json() : [];
}
// Что входит в комплект этой страницы: [{ name, url, sum }]
function setOf(text) {
  const m = BUILD.exec(text);
  if (!m) return null;
  const sums = (m[3] || '').split(' ');
  return { id: m[1], whole: !m[3], files: m[2].split(' ').map((name, i) => ({ name, url: './' + name + '?v=' + m[1], sum: sums[i] })) };
}
// Свежий файл из сети, сверенный с отпечатком
async function fetchFile(f) {
  const res = await fetch(f.url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(f.url + ' ' + res.status);
  const copy = res.clone(), text = await res.text();
  if (f.sum && await sum(text) !== f.sum) throw new Error(f.url + ' не сошёлся');
  return { name: f.name, url: f.url, copy, text };
}
// Чужой ли это язык. Свой пишет страница (langMark в js/lang.js); en-GB — поправки
// к en, поэтому ему нужны оба файла. Записки ещё нет — берём все
async function foreign() {
  const res = await (await caches.open(CODE)).match('./lang'), mine = res ? await res.text() : '';
  return name => {
    const m = /^js\/(?:i18n|adv)-(.+)\.js$/.exec(name);
    return !!m && !!mine && m[1] !== mine && m[1] !== mine.split('-')[0];
  };
}
// Сохраняет комплект этой страницы — всё, кроме чужих языков. Уже есть — ничего не качает
async function keepSet(text) {
  const set = setOf(text);
  if (!set) return;
  const id = set.id;
  if (!(await fromSet(id, './index.html'))) {
    const later = set.whole ? () => false : await foreign();
    const files = await Promise.all(set.files.filter(f => !later(f.name)).map(fetchFile));
    // Страница без отпечатков (версии до семи языков): сверяем всё разом с отметкой
    if (set.whole && await sum([text.split(id).join('')].concat(...files.map(f => [f.name, f.text])).join('\n')) !== id) throw new Error('комплект ' + id + ' не сошёлся');
    const box = await caches.open(CODE + '-' + id);
    await Promise.all(files.map(f => box.put(f.url, f.copy)));
    await box.put('./index.html', htmlOf(text));
  }
  const was = await savedIds();
  if (was[0] === id) return;
  const ids = [id].concat(was.filter(x => x !== id)).slice(0, 2);
  await (await caches.open(CODE)).put('./saved', new Response(JSON.stringify(ids)));
  await Promise.all((await caches.keys()).filter(n => n.startsWith(CODE + '-') && !ids.includes(n.slice(CODE.length + 1))).map(n => caches.delete(n)));
}
// Остальные языки: по одному, чтобы не мешать игре. Прервали — продолжим в
// следующий раз; на сервере уже другая версия — приедут с её комплектом
let restJob = null;
async function keepRest() {
  const [id] = await savedIds(), page = id && await fromSet(id, './index.html');
  if (!page) return;
  const box = await caches.open(CODE + '-' + id);
  for (const f of setOf(await page.text()).files) {
    if (!(await box.match(f.url))) { const one = await fetchFile(f); await box.put(f.url, one.copy); }
  }
}
self.addEventListener('message', event => {
  if (event.data !== 'langs') return;
  restJob = restJob || keepRest().catch(() => {}).then(() => { restJob = null; });
  event.waitUntil(restJob);
});
// Стиль или скрипт страницы: из её комплекта. Языка в нём ещё нет — из сети, со
// сверкой, и сразу в комплект. Комплекта нет (самый первый запуск) — просто из сети
async function codeFile(req, id) {
  const hit = id && await fromSet(id, req.url);
  if (hit) return hit;
  const page = id && await fromSet(id, './index.html');
  const f = page && setOf(await page.text()).files.find(x => req.url.endsWith(x.url.slice(1)));
  // no-cache: спросить сервер, не изменился ли файл, а не брать из кеша браузера
  if (!f) return fetch(req, { cache: 'no-cache' });
  const one = await fetchFile(f);
  await (await caches.open(CODE + '-' + id)).put(f.url, one.copy.clone());
  return one.copy;
}
// Открыли игру. Сначала сеть: на хорошей связи обновление приезжает сразу,
// целым комплектом. Сеть молчит (Wi‑Fi без интернета), не отвечает или не
// успела — через NET_WAIT открываем сохранённый. page — что показать, rest —
// что доделать после (докачать комплект к следующему запуску)
async function openGame(req) {
  const [id] = await savedIds();
  const saved = id && await fromSet(id, './index.html');
  const net = fetch(req, { cache: 'no-cache' });
  if (!saved) {
    // Копии ещё нет: страница как есть, комплект — следом
    const res = await net;
    return { page: res, rest: res.ok ? res.clone().text().then(keepSet).catch(() => {}) : null };
  }
  let came = false;
  const fresh = net.then(async res => {
    if (!res.ok) return null;
    const text = await res.text();
    came = true;
    await keepSet(text);
    return htmlOf(text);
  }).catch(() => null);
  const late = pause(NET_WAIT).then(() => (came ? pause(SET_WAIT - NET_WAIT) : null)).then(() => null);
  return { page: (await Promise.race([fresh, late])) || saved, rest: fresh };
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // addAll падает целиком, если хоть один файл не отдался, — кладём по одному
    const cache = await caches.open(CACHE);
    const pictures = Promise.all(CORE.map(url => cache.add(url).catch(() => null)));
    // А код — только целиком: не скачался — установка не удалась, работает
    // прежняя версия со своей копией, браузер попробует в следующий раз
    const page = await fetch('./index.html', { cache: 'no-cache' });
    if (!page.ok) throw new Error('страница ' + page.status);
    await keepSet(await page.text());
    await pictures;
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    // Только свои прежние копии: адрес github.io общий с другими приложениями
    caches.keys()
      .then(names => Promise.all(names.filter(n => n.startsWith('hot-cold-') && n !== CACHE && !n.startsWith(CODE)).map(n => caches.delete(n))))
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

  const here = url.origin === self.location.origin;
  if (req.mode === 'navigate') {
    // Другие страницы сайта (push/keys.html) — просто из сети
    const home = new URL(self.registration.scope).pathname;
    if (here && (url.pathname === home || url.pathname === home + 'index.html')) {
      const job = openGame(req);
      event.respondWith(job.then(x => x.page));
      event.waitUntil(job.then(x => x.rest).catch(() => {}));
    }
    return;
  }
  // Стили и скрипты: из комплекта своей страницы
  if (here && /\.(js|css)$/.test(url.pathname)) {
    event.respondWith(codeFile(req, url.searchParams.get('v')).catch(() => Response.error()));
    return;
  }

  // Остальное (картинки, шрифты): отдаём из кеша сразу,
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
