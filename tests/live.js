// Живая картинка: питомцы, портреты соперников и эффекты рисует видеокарта (WebGL)
// и холст поверх игры. Со страницы, открытой с диска, WebGL-питомцы выключены —
// поэтому здесь, как в offline.js, свой сервер. Отдельно — что без анимации
// («уменьшение движения») и без видеопамяти остаются обычные картинки.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { launchOptions, applyStub, check, report } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };
function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await serve();
  const browser = await chromium.launch(launchOptions());
  const open = async (extra, init) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' }, extra || {}));
    const page = await ctx.newPage();
    page.on('pageerror', e => check('без ошибок JS', false, e.message));
    if (init) await page.addInitScript(init);
    await applyStub(page, { lang: 'ru', user: 'Максим' });
    await page.goto('http://127.0.0.1:' + port + '/index.html');
    await page.waitForTimeout(300);
    await page.evaluate(async () => {
      window.__online = { day: '2026-12-22', played: true, chestOpened: true, chest: null, streak: 4, bestStreak: 6, freezeLeft: true, season: '2026-12', xp: 40, levelXp: 100, maxLevel: 30, seasonLeft: 86400,
        playXp: 0, playXpCap: 150, rewards: [], streakRewards: [], owned: [{ kind: 'pet', code: 'dragon' }, { kind: 'pet', code: 'badger' }], frame: null, title: null, weekend: null };
      window.__wallet = { coins: 840, gems: 12, today: 0, cap: 600 };
      window.__look = { pet: 'dragon', gear: {}, xp: { dragon: 40 }, thermo: null, winfx: null, dealsLeft: 3600, deals: [] };
      window.__adventure = 6; localStorage.setItem('hc_adv_done', '6'); advRemember(6);
      tutSave({ done: [1, 2, 3], skipped: true, veteran: true });
      try { localStorage.setItem(SEEN_BONUS_KEY, JSON.stringify(Object.keys(BONUS_ICON))); } catch (e) {}
      await loadOnlineInfo(); await loadWallet(); await loadLook(); showScreen('mode');
    });
    return page;
  };
  const tasks = [];

  // ---------- питомец и соперник ----------
  tasks.push((async () => {
    const page = await open();
    const lists = await page.evaluate(() => { const L = []; PETS.forEach(k => [null].concat(PET_SKINS[k], [PET_STAR]).forEach(s => PET_STATES.forEach(st => L.push(petImg(k, st, s))))); return L; });
    const lost = lists.filter(f => !fs.existsSync(path.join(ROOT, f)));
    check('у каждого питомца в каждом облике есть картинка каждой эмоции', lists.length >= 320 && new Set(lists).size === lists.length && !lost.length, lists.length + ' картинок; нет: ' + lost.slice(0, 5).join());
    await page.waitForFunction(() => document.querySelector('.pc-pet .pet.live .pet-cv, #screenMode .pet.live .pet-cv'), null, { timeout: 8000 });
    const hash = () => page.evaluate(() => { const c = document.querySelector('#screenMode .pet.live .pet-cv'); return c ? c.toDataURL().length + c.toDataURL().slice(3000, 3400) : ''; });
    const h1 = await hash(); await page.waitForTimeout(450); const h2 = await hash();
    const pic = await page.evaluate(() => getComputedStyle(document.querySelector('#screenMode .pet.live img.pet-img')).visibility);
    check('в меню питомец живой: холст меняется, картинка под ним спрятана', !!h1 && h1 !== h2 && pic === 'hidden', JSON.stringify({ pic, same: h1 === h2 }));
    // Телефон отобрал видеопамять — картинка на месте, потом питомец снова живой
    const lostCtx = await page.evaluate(async () => {
      const gl = PetLive.canvas().getContext('webgl2') || PetLive.canvas().getContext('webgl');
      const seen = new Promise(r => PetLive.canvas().addEventListener('webglcontextlost', () => setTimeout(() => r(!document.querySelector('#screenMode .pet.live') &&
        getComputedStyle(document.querySelector('#screenMode .pet img.pet-img')).visibility === 'visible'), 0)));
      gl.getExtension('WEBGL_lose_context').loseContext();
      return seen;
    });
    check('видеопамять отобрали — видна обычная картинка', lostCtx);
    await page.waitForFunction(() => document.querySelector('#screenMode .pet.live .pet-cv'), null, { timeout: 5000 });
    check('…и питомец оживает снова', true);
    // Вход в бой: занавес есть и касаний не перехватывает, потом его нет
    const iris = await page.evaluate(() => { startAdventure(6); closeBossIntro(); stopBot(); const b = document.getElementById('tSubmitGuess').getBoundingClientRect(), at = document.elementFromPoint(b.left + 5, b.top + 5);
      return { layer: !!document.querySelector('.fx-layer'), under: !!at && !at.closest('.fx-layer') }; });
    check('вход в бой: занавес поверх, но касания проходят', iris.layer && iris.under, JSON.stringify(iris));
    await page.waitForFunction(() => !document.querySelector('.fx-layer'), null, { timeout: 4000 });
    await page.waitForFunction(() => document.querySelector('#gamePet .pet.live .pet-cv') && document.querySelector('#foe .foe-face.live .face-cv'), null, { timeout: 5000 });
    const foe = () => page.evaluate(() => { const c = document.querySelector('#foe .face-cv'), g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let r = 0, b = 0, n = 0; for (let i = 0; i < g.length; i += 16) if (g[i + 3] > 200) { r += g[i]; b += g[i + 2]; n++; } return { st: document.querySelector('#foe .foe-face').dataset.state, warm: +((r - b) / n).toFixed(1), n }; });
    const calm = await foe();
    await page.evaluate(() => { foeMood('hot', 1500); }); await page.waitForTimeout(700); const hot = await foe();
    await page.evaluate(() => { foeMood('cold', 700); }); await page.waitForTimeout(550); const cold = await foe();
    check('соперник живой: «горячо» — краснеет, «холодно» — синеет', calm.n > 500 && hot.st === 'hot' && hot.warm > calm.warm + 8 && cold.st === 'cold' && cold.warm < calm.warm - 8, JSON.stringify({ calm, hot, cold }));
    await page.waitForTimeout(600);
    check('…и через секунду-другую успокаивается', ['idle', 'think'].includes((await foe()).st));
    // Другой соперник — другой портрет, холст прежнего не остаётся
    const swap = await page.evaluate(async () => { const src = () => document.querySelector('#foe .foe-face image').getAttribute('href'), a = src(); quitToMenu(); startAdventure(3); closeBossIntro(); stopBot(); await new Promise(r => setTimeout(r, 900));
      const f = document.querySelector('#foe .foe-face'); return { diff: a !== src(), cvs: f.querySelectorAll('.face-cv').length, live: f.classList.contains('live') }; });
    check('у нового соперника — свой живой портрет', swap.diff && swap.cvs === 1 && swap.live, JSON.stringify(swap));
    // Победа: салют на холсте, сам убирается; ушли с доски — его нет сразу
    const win = await page.evaluate(async () => { Fx.close(); celebrate('t1', ['🎉'], true); await new Promise(r => setTimeout(r, 300)); return { n: Fx.count(), layer: document.querySelectorAll('.fx-layer').length }; });
    check('победа: салют из сотни кусочков на одном холсте', win.n > 90 && win.layer === 1, JSON.stringify(win));
    check('ушли с доски — салюта нет', await page.evaluate(async () => { quitToMenu(); showScreen('mode'); await new Promise(r => setTimeout(r, 900)); return !document.querySelector('.fx-layer'); }));
    await page.evaluate(() => { const k = myPet(), was = {}; was[k] = 0; petLook.xp[k] = 900; petLevelUp(was); });
    check('новый уровень: карточка и вспышка', await page.waitForFunction(() => !!document.getElementById('petUp') && Fx.count() > 10, null, { timeout: 3000 }).then(() => true, () => false));
    await page.context().close();
  })());

  // ---------- видеокарта молча не рисует ----------
  tasks.push((async () => {
    const page = await open({}, () => { ['WebGLRenderingContext', 'WebGL2RenderingContext'].forEach(n => { if (window[n]) window[n].prototype.drawElements = () => {}; }); });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({ live: PetLive.live(), cvs: document.querySelectorAll('.pet-cv, .face-cv').length, img: getComputedStyle(document.querySelector('#screenMode .pet img.pet-img')).visibility }));
    check('видеокарта рисует пустоту — питомец остаётся обычной картинкой', r.live === 0 && r.cvs === 0 && r.img === 'visible', JSON.stringify(r));
    await page.context().close();
  })());

  // ---------- меньше движения ----------
  tasks.push((async () => {
    const page = await open({ reducedMotion: 'reduce' });
    const r = await page.evaluate(async () => { await new Promise(q => setTimeout(q, 900)); startAdventure(6); closeBossIntro(); stopBot(); celebrate('t2', ['🎉'], true); await new Promise(q => setTimeout(q, 600));
      return { live: PetLive.live(), fx: document.querySelectorAll('.fx-layer').length, img: getComputedStyle(document.querySelector('#gamePet img.pet-img')).visibility, foe: getComputedStyle(document.querySelector('#foe .icon-art')).visibility }; });
    check('просят меньше движения — обычные картинки и никаких эффектов', r.live === 0 && r.fx === 0 && r.img === 'visible' && r.foe === 'visible', JSON.stringify(r));
    await page.context().close();
  })());

  // ---------- заставка с живыми питомцами ----------
  tasks.push((async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const page = await ctx.newPage(), miss = [];
    page.on('pageerror', e => check('без ошибок JS', false, e.message));
    page.on('response', x => { if (/icons\/pets\//.test(x.url()) && x.status() !== 200) miss.push(x.url()); });
    await applyStub(page, { lang: 'de', user: 'Максим' });
    const thin = [];
    for (let sc = 1; sc <= 6; sc++) {
      await page.goto('http://127.0.0.1:' + port + '/index.html?splash=600000&scene=' + sc);
      await page.waitForTimeout(350);
      for (const at of [.04, .35, .63, .93, 1.4]) {
        await page.evaluate(a => { window.__SPLASH.at = a; }, at); await page.waitForTimeout(130);
        const n = await page.evaluate(() => { const c = document.getElementById('splCv'), g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < g.length; i += 4 * 997) s.add((g[i] >> 3) + ',' + (g[i + 1] >> 3) + ',' + (g[i + 2] >> 3)); return s.size; });
        // Облако между мирами закрывает экран почти белым — его моменты сюда не попадают
        if (n < 60) thin.push(sc + '@' + at + ':' + n);
      }
    }
    check('все шесть заставок рисуются от начала и дольше 15 секунд, на немецком', !thin.length && !miss.length, thin.concat(miss).join());
    await ctx.close();
  })());

  await Promise.all(tasks);
  await browser.close(); server.close();
  report();
})().catch(e => { console.error(e); process.exit(1); });
