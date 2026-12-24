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
  await page.route('**/vendor/supabase.js', route =>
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
  check('supabase-js — из кеша, без CDN', await page.evaluate(() => caches.match('./vendor/supabase.js').then(r => !!r)));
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
    advMap.worlds === advMap.all && advMap.all >= 15 && advMap.tiles === advMap.all * 10 && advMap.w6 === 'Остров лемуров', JSON.stringify(advMap));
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
  check('новая версия убрала свою прежнюю копию', on && !kept.names.includes('hot-cold-v1') && kept.names.filter(n => /^hot-cold-/.test(n)).length === 1, JSON.stringify(kept));
  check('копия чужого приложения на том же адресе осталась', on && kept.names.includes('other-app-v3') && kept.other === 'other-app-v3', JSON.stringify(kept));
  await ctx3.close();

  await browser.close();
  server.close();
  console.log('');
  process.exit(report() > 0 ? 1 : 0);
})();
