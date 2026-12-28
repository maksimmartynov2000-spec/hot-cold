// Проверка офлайна: поднимаем локальный сервер (service worker не работает с file://),
// заходим, отключаем сеть и убеждаемся, что игра всё равно открывается и играется.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { launchOptions, check, report } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json'
};

function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

// ---------- обновления и плохая связь ----------
// Свой сервер: «выпускает» новые версии игры и умеет портить связь. В каждой
// версии отметка стоит и в странице, и в скрипте, и в стилях — видно, из каких
// версий собралось то, что открылось
async function updates(browser) {
  console.log('\nОбновления и плохая связь');
  let stamped = null;
  try { stamped = require('../tools/stamp').stamped; } catch (e) {}
  const net = { files: {}, hang: false, bad: null };
  const disk = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const release = (ver, stale) => {
    const files = { 'js/splash.js': disk('js/splash.js') + '\nwindow.__ver = "' + ver + '";\n',
      'splash.css': disk('splash.css') + '\n:root { --ver: ' + ver + '; }\n',
      'index.html': disk('index.html').replace('<html ', '<html data-ver="' + ver + '" ') };
    try { files['index.html'] = stamped(f => files[f] || disk(f)).page; } catch (e) {}
    if (stale) files['splash.css'] = net.files['splash.css'];   // сервер отдаёт стили ещё от прошлой версии
    net.files = files;
  };
  const server = http.createServer((req, res) => {
    if (net.hang) return;                                        // Wi‑Fi есть, интернета нет: ответа не будет никогда
    const rel = decodeURIComponent(req.url.split('?')[0]).slice(1) || 'index.html', file = path.join(ROOT, rel);
    if (net.bad && net.bad.test(rel)) { res.writeHead(503); res.end(); return; }
    if (!net.files[rel] && (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory())) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(rel)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    res.end(net.files[rel] || fs.readFileSync(file));
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  // Запуск игры: открылась ли, за сколько и из каких версий собрана
  const launch = async (wait) => {
    const page = await context.newPage(), t0 = Date.now();
    page.goto(url, { waitUntil: 'commit' }).catch(() => {});
    const ok = await page.waitForFunction(() => typeof showScreen === 'function' && !document.body.classList.contains('booting') &&
      document.getElementById('screenMode').offsetHeight > 0, null, { timeout: wait || 9000 }).then(() => true).catch(() => false);
    const got = ok ? await page.evaluate(() => [document.documentElement.dataset.ver, window.__ver, getComputedStyle(document.documentElement).getPropertyValue('--ver').trim()].join('')) : '';
    return { page, ok, got, ms: Date.now() - t0 };
  };
  const saved = page => page.evaluate(async () => { const r = await navigator.serviceWorker.ready; for (let i = 0; i < 100 && r.active.state !== 'activated'; i++) await new Promise(d => setTimeout(d, 100)); });

  // Какие языки лежат в копии последней версии
  const texts = page => page.evaluate(async () => { const [id] = await (await (await caches.open('hot-cold-code')).match('./saved')).json();
    return (await (await caches.open('hot-cold-code-' + id)).keys()).map(q => /\/js\/((?:i18n|adv)-[\w-]+)\.js/.exec(q.url)).filter(Boolean).map(m => m[1]).sort().join(' '); });
  const ALL = ['adv-', 'i18n-'].flatMap(k => ['de', 'en', 'en-GB', 'es', 'fr', 'ru', 'zh'].map(l => k + l)).join(' ');
  // «Игра давно открыта, докачай остальное» — страница говорит это сама через 20 с
  const others = async page => { await page.evaluate(async () => (await navigator.serviceWorker.ready).active.postMessage('langs'));
    for (let i = 0; i < 50 && await texts(page) !== ALL; i++) await page.waitForTimeout(100); };

  release('A');
  let r = await launch();
  await saved(r.page);
  const had = await texts(r.page);
  check('первым в копию попадает только язык игрока', had === 'adv-en i18n-en', had);
  await others(r.page);
  check('остальные языки приезжают следом, в фоне', await texts(r.page) === ALL, await texts(r.page));
  await r.page.close();

  net.hang = true;
  r = await launch();
  check('Wi‑Fi без интернета: игра открывается из копии за 3–5 секунд', r.ok && r.got === 'AAA' && r.ms < 5500, JSON.stringify({ ok: r.ok, got: r.got, ms: r.ms }));
  const packed = r.ok && await r.page.evaluate(() => advLoadPack('de').then(() => !!ADV_PACKS.de).catch(() => false));
  check('…и тексты дальних миров тоже из копии', packed === true);
  await r.page.close();
  net.hang = false;
  server.closeAllConnections();                                  // связь вернулась, зависшие соединения порвались

  release('B');
  r = await launch();
  check('хорошая связь: обновление приезжает сразу, страница, скрипты и стили одной версии', r.got === 'BBB', r.got);
  await r.page.close();

  release('C', true);
  r = await launch();
  check('сервер отдал новую страницу со старыми стилями — открылась прежняя версия целиком', r.got === 'BBB', r.got);
  await r.page.close();

  release('D');
  net.bad = /^js\/game\.js$/;
  r = await launch();
  check('новый скрипт не скачался — открылась прежняя версия целиком', r.got === 'BBB', r.got);
  await r.page.close();
  net.bad = null;
  r = await launch();
  check('связь наладилась — новая версия, целиком', r.got === 'DDD', r.got);
  // Без сети: язык из копии меняется, которого в ней ещё нет — остаётся прежний
  const pick = (page, l) => page.evaluate(async l => { const s = document.getElementById('langSwitcher'); s.value = l; await changeLanguage();
    return currentLang + ' ' + s.value + ' ' + document.getElementById('tModeSolo').textContent + ' ' + advName(60); }, l);
  net.bad = /^js\/(i18n|adv)-fr\.js$/;
  const lost = await pick(r.page, 'fr');
  check('язык ещё не докачан, а сети нет — игра на прежнем', /^en en Practice /.test(lost), lost);
  net.bad = null;
  // Сервер уже отдаёт тексты следующей версии: в копию этой они не попадут
  const real = disk('js/i18n-fr.js');
  net.files['js/i18n-fr.js'] = real + '\n// следующая версия\n';
  const alien = await pick(r.page, 'fr');
  check('тексты другой версии не берём', /^en en Practice /.test(alien) && !/i18n-fr/.test(await texts(r.page)), alien);
  delete net.files['js/i18n-fr.js'];
  await others(r.page);
  await context.setOffline(true);
  const zh = await pick(r.page, 'zh');
  check('без сети язык меняется: китайский', /^zh zh [\u4e00-\u9fff]+ [\u4e00-\u9fff·]+$/.test(zh), zh);
  await r.page.close();
  r = await launch();
  check('и без сети открывается она же, на выбранном языке', r.got === 'DDD' && await r.page.evaluate(() => currentLang) === 'zh', r.got);
  await context.setOffline(false);
  await r.page.close();

  // Обновление: первым снова едет язык игрока, теперь китайский
  release('E');
  r = await launch();
  const now = await texts(r.page);
  check('обновление приехало с языком игрока', r.got === 'EEE' && now === 'adv-zh i18n-zh', r.got + ' ' + now);
  await pick(r.page, 'en-GB');
  check('выбранный язык сразу остаётся в копии, у British English — вместе с основой', await texts(r.page) === 'adv-en adv-en-GB adv-zh i18n-en i18n-en-GB i18n-zh', await texts(r.page));
  await context.close();
  server.closeAllConnections();
  server.close();
}

(async () => {
  const { server, port } = await serve();
  const url = 'http://127.0.0.1:' + port + '/index.html';
  const browser = await chromium.launch(launchOptions());
  const context = await browser.newContext({ viewport: { width: 430, height: 850 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('hc_lang', 'ru');
    // Аккаунт нужен, чтобы дойти до экрана онлайна: без него проверка
    // упиралась бы в форму входа и ничего про сеть не говорила
    localStorage.setItem('hc_run_user', 'Лев');
    localStorage.setItem('hc_run_pin', '1234');
  });

  // supabase-js лежит в vendor/, но ходит в настоящую базу — подменяем
  // заглушкой, чтобы проверять именно офлайн-загрузку страницы, а не сеть до Supabase
  await page.route('**/vendor/supabase.js*', route =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.supabase={createClient:()=>({from:()=>({select:()=>({eq:()=>({single:async()=>({data:null,error:1})})})}),' +
            // без сети настоящий supabase-js падает на fetch — заглушка должна вести себя так же,
            // иначе офлайн-проверка получит успешный ответ и ничего не проверит
            'rpc:async()=>{if(!navigator.onLine)throw new Error("Failed to fetch");return {data:[],error:null};}})};' }));

  await page.goto(url);
  await page.waitForTimeout(500);

  const registered = await page.evaluate(() =>
    navigator.serviceWorker.ready.then(r => !!r.active).catch(() => false));
  check('service worker зарегистрировался', registered);

  await page.waitForTimeout(700); // дать ему прогреть кеш

  // рубим сеть и перезагружаемся
  await context.setOffline(true);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(600);

  check('без сети страница открывается', await page.locator('#screenMode').isVisible());
  // QR-код приглашения рисуется и без интернета: библиотека грузится, только
  // когда нужна, и без сети берётся из кеша
  check('без сети библиотека QR-кода на месте', await page.evaluate(() => loadQrLib().then(() => typeof qrcode === 'function')));
  check('supabase-js — из кеша, без CDN', await page.evaluate(() => caches.match(ownUrl('./vendor/supabase.js')).then(r => !!r)));
  const toyV = f => (/TOY_V = '([0-9a-f]+)'/.exec(fs.readFileSync(path.join(ROOT, f), 'utf8')) || [])[1];
  check('отметка моделей питомцев в игре и в sw.js одна', !!toyV('sw.js') && toyV('sw.js') === toyV('js/petlive.js'), toyV('sw.js') + ' ' + toyV('js/petlive.js'));
  const toys = await page.evaluate(async () => { const no = []; for (const k of PETS) { await PetLive.warm(k); if (!PetLive.render(PetLive.actor(k), 1, 64)) no.push(k); } return no.join(); });
  check('без сети все восемь питомцев объёмные', toys === '', toys);
  check('без сети видны все четыре режима', (await page.locator('#screenMode .mode-btn:not(.hidden)').count()) === 4);

  // «Друзья» — то, чему сеть нужна по существу: должны сказать об этом
  // словами, а не молча зависнуть на пустом списке
  await page.click('#friendsBtn');
  await page.waitForTimeout(600);
  const offlineNote = await page.evaluate(() => {
    const el = document.getElementById('friendsNote');
    return { open: !document.getElementById('screenFriends').classList.contains('hidden'),
             note: el ? el.textContent : '',
             bad: el ? el.classList.contains('bad') : false };
  });
  check('без сети «Друзья» говорят про связь, а не молчат',
    offlineNote.open && offlineNote.bad && offlineNote.note.length > 0,
    JSON.stringify(offlineNote));
  await page.click('#navPlay');
  await page.waitForTimeout(300);

  // Испытание считается в телефоне — без сети оно играется
  await page.click('#tModeRun');
  await page.waitForTimeout(500);
  const runOffline = await page.evaluate(() => {
    const open = !document.getElementById('screenRunHub').classList.contains('hidden');
    startRun(true);
    document.getElementById('guessInput').value = secret; handleGuess();
    return { open, won: !!RUN.stage, score: RUN.totalScore };
  });
  check('без сети Испытание открывается и играется', runOffline.open && runOffline.won && runOffline.score > 0,
    JSON.stringify(runOffline));
  await page.evaluate(() => runToHub());
  await page.click('#navPlay');
  await page.waitForTimeout(300);

  // тренировка должна полностью работать офлайн
  await page.click('#tModeSolo');
  await page.click('#tStartMatch');
  await page.waitForTimeout(300);
  check('без сети тренировка запускается', await page.locator('#guessInput').isVisible());
  const secret = await page.evaluate(() => secret);
  await page.fill('#guessInput', String(secret));
  await page.click('#tSubmitGuess');
  await page.waitForTimeout(300);
  check('без сети тренировка доигрывается до победы',
    (await page.locator('#resultBox').textContent()).includes('Победа'));

  // Приключение — тоже целиком без сети: соперник думает в браузере
  await page.evaluate(() => quitToMenu());
  await page.click('.mode-btn.bot');
  await page.waitForTimeout(300);
  // Все миры одной тропой; тексты миров 6+ — своим файлом, он в кеше
  await page.waitForTimeout(300);
  const advMap = await page.evaluate(() => ({ all: ADV_WORLDS.length, worlds: document.querySelectorAll('#advMap .adv-world').length,
    tiles: document.querySelectorAll('#advMap .adv-tile').length,
    w6: (document.querySelector('#advMap .adv-world[data-w="5"] .aw-name') || {}).textContent }));
  check('без сети карта Приключения открывается, и имена новых миров на месте',
    advMap.worlds === advMap.all && advMap.all === 10 && advMap.tiles === advMap.all * 10 && advMap.w6 === 'Остров лемуров', JSON.stringify(advMap));
  await page.click('.adv-tile[data-n="0"]');
  await page.waitForTimeout(150);
  await page.evaluate(() => { BOT_SPEED = 0; });
  await page.click('#acGo');
  await page.waitForTimeout(300);
  const miss = await page.evaluate(() => secret === RANGE_MIN ? RANGE_MIN + 1 : RANGE_MIN);
  await page.fill('#guessInput', String(miss));
  await page.click('#tSubmitGuess');
  await page.waitForTimeout(600);
  check('без сети бот отвечает на ход сам',
    await page.evaluate(() => vsBot !== null && history.some(h => h.p === 1)));

  check('без сети нет ошибок JS', errors.length === 0, errors.join('; '));

  // Ссылка-приглашение: код запоминается, а из адреса убирается — иначе
  // обновление страницы звало бы в друзья снова. На file:// адрес не меняется,
  // поэтому это проверяется здесь, на сервере
  const ctx2 = await browser.newContext({ viewport: { width: 430, height: 850 } });
  const p2 = await ctx2.newPage();
  await p2.goto('http://127.0.0.1:' + port + '/index.html?invite=abcd2345');
  await p2.waitForTimeout(500);
  const inv = await p2.evaluate(() => ({ search: location.search, code: localStorage.getItem('hc_pending_invite') }));
  check('ссылка-приглашение: код запомнен и убран из адреса', inv.search === '' && inv.code === 'ABCD2345', JSON.stringify(inv));
  await ctx2.close();

  // Адрес github.io у нескольких приложений общий, и кеши тоже: новая версия
  // игры убирает только свои прежние копии, чужие не трогает
  const ctx3 = await browser.newContext({ viewport: { width: 430, height: 850 } });
  const p3 = await ctx3.newPage();
  await p3.goto('http://127.0.0.1:' + port + '/styles.css');   // тот же адрес, но игра ещё не запущена
  await p3.evaluate(async () => {
    for (const name of ['hot-cold-v1', 'other-app-v3']) await (await caches.open(name)).put('/' + name + '.html', new Response(name));
  });
  await p3.goto(url);
  // Ждём, пока новая версия включится до конца: уборка — часть включения
  const on = await p3.evaluate(async () => { for (let i = 0; i < 150; i++) { const r = await navigator.serviceWorker.getRegistration(); if (r && r.active && r.active.state === 'activated') return true; await new Promise(f => setTimeout(f, 100)); } return false; });
  const kept = await p3.evaluate(async () => ({ names: (await caches.keys()).sort(),
    other: await caches.match('/other-app-v3.html').then(r => r ? r.text() : null) }));
  check('новая версия убрала свою прежнюю копию', on && !kept.names.includes('hot-cold-v1') && kept.names.filter(n => /^hot-cold-v/.test(n)).length === 1, JSON.stringify(kept));
  check('копия чужого приложения на том же адресе осталась', on && kept.names.includes('other-app-v3') && kept.other === 'other-app-v3', JSON.stringify(kept));
  await ctx3.close();

  await updates(browser);

  await browser.close();
  server.close();
  console.log('');
  process.exit(report() > 0 ? 1 : 0);
})();
