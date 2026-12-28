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
  // Видеокарту здесь изображает процессор: где проверяется счёт кадров, а не рисунок, рисуем мелко
  // Экран «втрое плотнее» — только для игры: рисовать всю страницу втрое крупнее процессору долго
  const noaa = 'window.__noaa = () => { Object.defineProperty(window, "devicePixelRatio", { get: () => 3 }); const C = HTMLCanvasElement.prototype, g = C.getContext; C.getContext = function (t, o) { return g.call(this, t, /webgl/.test(t) ? Object.assign({}, o, { antialias: false }) : o); }; };';
  const cheap = page => page.evaluate(() => { const R = Toy.render; Toy.render = (T, p, px, o) => R(T, p, Math.min(px, 64), Object.assign({}, o, { shells: Math.min(2, o.shells || 0) })); });
  const tasks = [];

  // ---------- питомец и соперник ----------
  tasks.push(async () => {
    const page = await open();
    const lists = await page.evaluate(() => { const L = []; PETS.forEach(k => [null].concat(PET_SKINS[k], [PET_STAR]).forEach(s => PET_STATES.forEach(st => L.push(petImg(k, st, s))))); return L; });
    const lost = lists.filter(f => !fs.existsSync(path.join(ROOT, f)));
    check('у каждого питомца в каждом облике есть картинка каждой эмоции', lists.length >= 320 && new Set(lists).size === lists.length && !lost.length, lists.length + ' картинок; нет: ' + lost.slice(0, 5).join());
    const toys = await page.evaluate(async () => Promise.all(PETS.concat(PETS.map(k => k + '-s')).map(async n => { const b = await (await fetch('icons/pets/' + n + '.bin')).arrayBuffer(), len = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, len)));
      const kind = n.split('-')[0]; return PET_SKINS[kind].concat(PET_STAR).every(s => m.looks[s]) && b.byteLength < (n === kind ? 420000 : 170000) ? '' : n; })));
    check('у каждого питомца две модели, подробная и лёгкая, и в каждой все облики', toys.length === 16 && !toys.join(''), toys.join(' '));
    await page.waitForFunction(() => document.querySelector('.pc-pet .pet.live .pet-cv, #screenMode .pet.live .pet-cv'), null, { timeout: 8000 });
    const hash = () => page.evaluate(() => { const c = document.querySelector('#screenMode .pet.live .pet-cv'); return c ? c.toDataURL().length + c.toDataURL().slice(3000, 3400) : ''; });
    // Ждём перемены, а не ровно 450 мс: на загруженной машине кадр может опоздать
    const moved = async was => { for (let i = 0; i < 20; i++) { await page.waitForTimeout(150); const h = await hash(); if (h !== was) return h; } return was; };
    const h1 = await hash(), h2 = await moved(await moved(h1));
    const pic = await page.evaluate(() => getComputedStyle(document.querySelector('#screenMode .pet.live img.pet-img')).visibility);
    check('в меню питомец живой: холст меняется, картинка под ним спрятана', !!h1 && h1 !== h2 && pic === 'hidden', JSON.stringify({ pic, same: h1 === h2 }));
    // Под открытым окном питомцы замирают: рисуется только верхнее окно
    await page.evaluate(() => {
      window.__draws = { menu: 0, shop: 0 };
      const C = CanvasRenderingContext2D.prototype, was = C.drawImage;
      C.drawImage = function () { if (this.canvas.closest('#screenMode')) __draws.menu++; if (this.canvas.closest('#shopModal')) __draws.shop++; return was.apply(this, arguments); };
    });
    const draws = async ms => { await page.evaluate(() => { __draws.menu = __draws.shop = 0; }); await page.waitForTimeout(ms); return page.evaluate(() => Object.assign({}, __draws)); };
    const before = await draws(600);
    await page.evaluate(() => openShop('pet'));
    await page.waitForFunction(() => document.querySelector('#shopGrid .pet.live .pet-cv'), null, { timeout: 8000 }); await page.waitForTimeout(400);
    const during = await draws(900);
    const blank = await page.evaluate(() => [...document.querySelectorAll('#screenMode .live')].filter(e => !e.querySelector('.pet-cv, .face-cv')).length);
    check('открыт магазин — питомцы меню под ним замерли, а в магазине живые', before.menu > 0 && during.menu === 0 && during.shop > 0 && blank === 0, JSON.stringify({ before, during, blank }));
    await page.evaluate(() => closeShop()); await page.waitForTimeout(500);
    let after = await draws(600);
    for (let i = 0; i < 4 && !after.menu; i++) after = await draws(600);
    check('…закрыли — снова двигаются', after.menu > 0, JSON.stringify(after));
    // Телефон отобрал видеопамять — картинка на месте, потом питомец снова живой
    const lostCtx = await page.evaluate(async () => {
      const gl = PetLive.canvas().getContext('webgl2') || PetLive.canvas().getContext('webgl');
      const seen = new Promise(r => PetLive.canvas().addEventListener('webglcontextlost', () => r(!document.querySelector('#screenMode .pet.live') &&
        getComputedStyle(document.querySelector('#screenMode .pet img.pet-img')).visibility === 'visible'))); // сразу: через миг питомец уже оживёт снова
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
    const swap = await page.evaluate(async () => { const src = () => document.querySelector('#foe .foe-face image').getAttribute('href'), a = src(); quitToMenu(); startAdventure(3); closeBossIntro(); stopBot();
      // Ждём само событие, а не время: обычно хватает 0,2 с, на занятой машине — почти секунда
      const ok = () => { const f = document.querySelector('#foe .foe-face'); return f && f.classList.contains('live') && f.querySelectorAll('.face-cv').length === 1; };
      for (let i = 0; i < 100 && !ok(); i++) await new Promise(r => setTimeout(r, 50));
      const f = document.querySelector('#foe .foe-face'); return { diff: a !== src(), cvs: f.querySelectorAll('.face-cv').length, live: f.classList.contains('live') }; });
    check('у нового соперника — свой живой портрет', swap.diff && swap.cvs === 1 && swap.live, JSON.stringify(swap));
    // Победа: салют на холсте, сам убирается; ушли с доски — его нет сразу
    const win = await page.evaluate(async () => { Fx.close(); celebrate('t1', ['🎉'], true); await new Promise(r => setTimeout(r, 300)); return { n: Fx.count(), layer: document.querySelectorAll('.fx-layer').length }; });
    check('победа: салют из сотни кусочков на одном холсте', win.n > 90 && win.layer === 1, JSON.stringify(win));
    check('ушли с доски — салюта нет', await page.evaluate(async () => { quitToMenu(); showScreen('mode'); await new Promise(r => setTimeout(r, 900)); return !document.querySelector('.fx-layer'); }));
    await page.evaluate(() => { const k = myPet(), was = {}; was[k] = 0; petLook.xp[k] = 900; petLevelUp(was); });
    check('новый уровень: карточка и вспышка', await page.waitForFunction(() => !!document.getElementById('petUp') && Fx.count() > 10, null, { timeout: 3000 }).then(() => true, () => false));
    await page.context().close();
  });

  // ---------- видеокарта молча не рисует ----------
  tasks.push(async () => {
    const page = await open({}, () => { ['WebGLRenderingContext', 'WebGL2RenderingContext'].forEach(n => { if (window[n]) window[n].prototype.drawElements = () => {}; }); });
    await page.waitForTimeout(700);
    check('…и пока игра пробует ещё раз, пустого холста поверх нет', await page.evaluate(() => !document.querySelector('.pet-cv, .face-cv')));
    await page.waitForFunction(() => PetLive.live() === 0, null, { timeout: 15000 }).catch(() => {});
    const r = await page.evaluate(() => ({ live: PetLive.live(), cvs: document.querySelectorAll('.pet-cv, .face-cv').length, img: getComputedStyle(document.querySelector('#screenMode .pet img.pet-img')).visibility }));
    check('видеокарта рисует пустоту — питомец остаётся обычной картинкой', r.live === 0 && r.cvs === 0 && r.img === 'visible', JSON.stringify(r));
    await page.context().close();
  });

  // ---------- модель или портрет не легли в видеопамять (так было на iPhone: чёрный квадрат) ----------
  tasks.push(async () => {
    // Краб не грузится никогда, креветка — первые два раза, портрет соперника — тоже, остальные — как обычно
    const page = await open({}, () => {
      const P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype, C = CanvasRenderingContext2D.prototype, up = P.texImage2D, dr = C.drawImage, get = window.fetch; let n = 0, k = 0;
      window.fetch = function (u) { return /crab(-s)?\.bin/.test(u) || (/shrimp-s\.bin/.test(u) && ++k <= 2) ? Promise.reject(new Error('нет сети')) : get.apply(this, arguments); };
      C.drawImage = function (im) { if (im && im.src) this.canvas._src = im.src; return dr.apply(this, arguments); };
      P.texImage2D = function () { const s = arguments[arguments.length - 1], u = (s && (s.src || s._src)) || ''; if (/adv-/.test(u) && ++n <= 2) return; return up.apply(this, arguments); };
      // Самый тёмный кадр: доля чёрных непрозрачных точек в холстах питомцев
      window.__black = () => Math.max(0, ...[...document.querySelectorAll('.pet-cv, .face-cv')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let b = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] < 6) b++; return b * 4 / d.length; }));
      window.__empty = () => [...document.querySelectorAll('.live > .pet-body > .pet-cv')].filter(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) f++; return f * 4 < d.length * .05; }).length;
    });
    let worst = 0; const look = async (n, ms) => { for (let i = 0; i < n; i++) { await page.waitForTimeout(ms); worst = Math.max(worst, await page.evaluate(() => __black())); } };
    await look(8, 250);
    check('портрет соперника лёг в видеопамять с третьего раза — живой', await page.waitForFunction(() => document.querySelector('#screenMode .adv-face.live .face-cv'), null, { timeout: 8000 }).then(() => true, () => false));
    // Карточки магазина крупные: чтобы все восемь были на экране сразу, экран — шире, витрина — прокручена
    await page.setViewportSize({ width: 600, height: 1100 });
    await page.evaluate(() => openShop('pet').then(() => { document.getElementById('shopScroll').scrollTop = 240; })); await look(10, 250);
    await page.waitForFunction(() => document.querySelector('#shopGrid .pet[data-pet="shrimp"].live'), null, { timeout: 9000 }).catch(() => {});
    const r = await page.evaluate(() => Object.fromEntries(['crab', 'shrimp', 'owl'].map(k => { const e = document.querySelector('#shopGrid .pet[data-pet="' + k + '"]'); return [k, !!e.querySelector('.pet-cv') + ' ' + getComputedStyle(e.querySelector('img.pet-img')).visibility]; })));
    check('не легло в видеопамять — чёрного квадрата нет ни в одном кадре', worst < .05, 'доля чёрного: ' + worst);
    check('модель совсем не грузится — обычная картинка, со второго-третьего раза — живой', r.crab === 'false visible' && r.shrimp === 'true hidden' && r.owl === 'true hidden', JSON.stringify(r));
    // Свернули игру, память очистили, вернулись: на холстах по-прежнему питомцы
    const back = await page.evaluate(async () => {
      const gl = PetLive.canvas().getContext('webgl2'), bind = gl.bindBuffer, seen = new Set();
      gl.bindBuffer = function (a, t) { if (t && a === gl.ARRAY_BUFFER) seen.add(t); return bind.call(this, a, t); };
      await new Promise(f => setTimeout(f, 500)); gl.bindBuffer = bind;
      seen.forEach(t => { gl.bindBuffer(gl.ARRAY_BUFFER, t); gl.bufferData(gl.ARRAY_BUFFER, gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE), gl.STATIC_DRAW); });
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise(f => setTimeout(f, 2500));
      let w = 0, e = 0; for (let i = 0; i < 6; i++) { await new Promise(f => setTimeout(f, 120)); w = Math.max(w, __black()); e = Math.max(e, __empty()); }
      return { models: seen.size, black: w, empty: e, live: document.querySelectorAll('#shopGrid .pet.live').length };
    });
    check('вернулись в игру, а память стёрта — модели загрузились заново', back.models >= 5 && back.black < .05 && !back.empty && back.live >= 5, JSON.stringify(back));
    await page.context().close();
  });

  // ---------- плавно и чётко (27.12.2026: «замыленно, отрывисто, как в слоумо») ----------
  // Часы кадров — свои: ровно 30 в секунду, так iPhone работает при экономии заряда. Раньше игра
  // принимала это за слабый телефон, рисовала питомца вдвое реже и в 2,5 раза мельче — и навсегда
  const at30 = clock => { __noaa(); const R = window.requestAnimationFrame.bind(window); let T = 0; window.__frames = 0; R(function f() { T += 1000 / 30; window.__frames++; R(f); });
    window.requestAnimationFrame = f => R(() => f(T)); if (clock) performance.now = () => T; };
  tasks.push(async () => {
    const page = await open({}, noaa + `(${at30})(true)`); await cheap(page);
    await page.waitForFunction(() => document.querySelector('#screenMode .pc-pet .pet.live .pet-cv'), null, { timeout: 15000 });
    await page.waitForFunction(n => __frames > n, await page.evaluate(() => __frames + 130), { timeout: 60000 });
    const r = await page.evaluate(async () => {
      const el = document.querySelector('#screenMode .pc-pet .pet.live'), cv = el.querySelector('.pet-cv'), C = CanvasRenderingContext2D.prototype, was = C.drawImage; let n = 0;
      C.drawImage = function () { if (this.canvas === cv) n++; return was.apply(this, arguments); };
      const f0 = __frames; while (__frames < f0 + 40) await new Promise(q => setTimeout(q, 20)); C.drawImage = was;
      return { share: +(n / (__frames - f0)).toFixed(2), px: cv.width, need: Math.round(el.offsetWidth * 1.35 * 3) };
    });
    check('30 кадров в секунду — питомец обновляется в каждом, холст точка в точку с экраном', r.share > .9 && Math.abs(r.px - Math.min(816, r.need)) < 6, JSON.stringify(r));
    // Прыжок двигает холст и тень и ничего после себя не оставляет
    const jump = await page.evaluate(async () => {
      const el = document.querySelector('#screenMode .pc-pet .pet.live'), cv = el.querySelector('.pet-cv'), sh = el.querySelector('.pet-shadow'); let top = 0, turn = 0, thin = 1;
      // Часы здесь — по кадрам, поэтому и конец трюка (petReact ставит его таймером) должен идти по ним: иначе занятый процессор обрывает сальто
      const real = window.setTimeout; window.setTimeout = (f, ms) => { if (!(ms > 1000)) return real(f, ms); const end = performance.now() + ms, w = () => performance.now() >= end ? f() : real(w, 10); return real(w, 10); };
      petReact(el, 'flip'); window.setTimeout = real; setTimeout(() => loadLook(), 60);          // пришли свежие данные — трюк не обрывается
      const t0 = performance.now(); while (performance.now() - t0 < 1700) { await new Promise(requestAnimationFrame); const m = /translate\(([-\d.]+)%, ?([-\d.]+)%\)/.exec(cv.style.transform); if (m) top = Math.min(top, +m[2]); turn = Math.max(turn, Math.abs(el._live.toy.p.flip)); thin = Math.min(thin, +sh.style.opacity || 1); }
      let still = false; for (let i = 0; i < 400 && !still; i++) { await new Promise(q => setTimeout(q, 20)); still = cv.style.transform === '' && !el.classList.contains('r-flip'); }
      return { top: Math.round(top), turn: Math.round(turn), thin, still, same: el.isConnected };
    });
    const css = await page.evaluate(async () => { const el = document.querySelector('#screenMode .pc-pet .pet.live'), out = []; for (const c of ['r-element', 'r-win', 'r-lose', 'f-hop']) { el.classList.add(c); out.push(getComputedStyle(el.querySelector('.pet-cv')).animationName, getComputedStyle(el.querySelector('.pet-body')).animationName); el.classList.remove(c); } return [...new Set(out)].join(); });
    check('движения из стилей живому питомцу не мешают', css === 'none', css);
    check('сальто: взлетел, перевернулся, тень сжалась, потом всё на месте; обновление данных его не обрывает', jump.top < -15 && jump.turn > 250 && jump.thin < .6 && jump.still && jump.same, JSON.stringify(jump));
    await page.context().close();
  });
  tasks.push(async () => {
    const page = await open();
    const r = await page.evaluate(async () => {
      const G = PetLive.governor, run = (g, gap, s) => { let lv = 0; for (let t = 0; t < s * 1000; t += gap(lv)) lv = g(gap(lv), run.now += gap(lv)); return lv; }; run.now = 5000;
      const save = G ? run(G(2), () => 1000 / 30, 60) : 9;                                  // экономия заряда: ровно 30
      const g = G && G(2); let seen = 0; if (g) { for (let i = 0; i < 120; i++) seen = Math.max(seen, g(48, run.now += 48)); }
      const back = G ? run(g, () => 1000 / 60, 12) : 9;                                     // подвисла на загрузке, потом всё хорошо
      const weak = G ? run(G(2), lv => [45, 27, 18][lv], 3.5) : 9;                          // слабый телефон: проще — быстрее
      const alien = G ? (() => { const q = G(2); let low = 0, n = 0; for (let t = 0; t < 60000; t += 45) { if (q(45, run.now += 45)) low++; n++; } return low / n; })() : 9;   // тормозит не из-за питомцев
      // Скачок позы при смене эмоции: самый большой поворот головы, груди и хвоста (градусы) и сдвиг кистей (доли роста) за кадр
      const worst = {}; await new Promise(q => setTimeout(q, 200));
      for (const [k, st] of [['dragon', 'hot'], ['badger', 'cold'], ['owl', 'sad'], ['crab', 'happy'], ['shrimp', 'sleepy']]) {
        const A = PetLive.actor(k, null, 'idle'); let now = 50, w = 0, arm = 0, last = null; await PetLive.warm(k);
        for (let i = 0; i < 720; i++) {
          now += 1 / 60; if (i % 60 === 0) PetLive.setState(A, i % 120 ? 'idle' : st);
          if (!PetLive.render(A, now, 16)) continue;
          const u = Object.assign({}, A.toy.p); if (last) { ['hdX', 'hdY', 'hdZ', 'chX', 'chY', 'chZ', 'tail'].forEach(n => { w = Math.max(w, Math.abs(u[n] - last[n])); }); ['RX', 'RY', 'RZ', 'LX', 'LY', 'LZ'].forEach(n => { arm = Math.max(arm, Math.abs(u[n] - last[n]) / 2); }); } last = u;
        }
        worst[k] = [+w.toFixed(1), +arm.toFixed(3)];
      }
      // Хамелеон, краб и дракон меняют цвет на «холодно» сами
      const hue = {}; for (const k of ['cham', 'crab', 'dragon']) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d', { willReadFrequently: true }); await PetLive.warm(k);
        const warm = st => { const A = PetLive.actor(k, null, st); let now = 9; for (let i = 0; i < 20; i++) PetLive.render(A, now += .1, 64); g.clearRect(0, 0, 64, 64); PetLive.render(A, now, 64); g.drawImage(PetLive.canvas(), 0, 0, 64, 64, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; let r = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; b += d[i + 2]; n++; } return Math.round((r - b) / n); };
        hue[k] = [warm('idle'), warm('cold')]; }
      return { save, seen, back, weak, alien: +alien.toFixed(2), worst, hue };
    });
    check('экономия заряда — не повод рисовать хуже; подвисла и отвисла — качество вернулось', r.save === 0 && r.seen > 0 && r.back === 0, JSON.stringify(r));
    check('…слабому телефону картинка проще, а если дело не в питомцах — нет', r.weak > 0 && r.weak < 3 && r.alien < .25, JSON.stringify(r));
check('смена эмоции — без рывка: за кадр ни один поворот не больше 7°, ни одна кисть не прыгает дальше 7 % роста', Object.values(r.worst).every(w => w[0] > .2 && w[0] < 7 && w[1] > .001 && w[1] < .07), JSON.stringify(r.worst));
    check('на «холодно» хамелеон, краб и дракон меняют цвет', Object.values(r.hue).every(h => h[1] < h[0] - 25), JSON.stringify(r.hue));
    await page.context().close();
  });
  // Ни крыло, ни клешня не упираются в край холста: все питомцы, самые размашистые движения
  for (const part of [0, 1]) tasks.push(async () => {
    const page = await open();
    const cut = await page.evaluate(async part => {
      const out = [], c = document.createElement('canvas'), N = 92; c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); let seen = 0;
      if (!PetLive.perform) return { out: ['нет движений'], seen };
      for (const k of PETS.filter((x, i) => i % 2 === part)) for (const act of ['win', 'element', 'flip', 'roar']) {
        const A = PetLive.actor(k, null, 'idle'); let now = 50, bad = 0;
        await PetLive.warm(k); PetLive.render(A, now, 16);
        PetLive.setState(A, 'happy'); PetLive.perform(A, act);
        for (let i = 0; i < 130; i++) {
          now += 1 / 60; const look = i % 5 === 1; if (!PetLive.render(A, now, look ? N : 16) || !look) continue;
          g.clearRect(0, 0, N, N); g.drawImage(PetLive.canvas(), 0, 0, N, N, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data, at = (x, y) => d[(y * N + x) * 4 + 3] > 60; seen++;
          let e = 0; for (let j = 0; j < N; j++) e += at(0, j) + at(N - 1, j) + at(j, 0) + at(j, N - 1); if (e > 2) bad++;
        }
        if (bad) out.push(k + '/' + act + ':' + bad);
      }
      return { out, seen };
    }, part);
    check('крылья, клешни и усы целиком на холсте (' + (part + 1) + ' из 2)', !cut.out.length && cut.seen > 380, cut.out.join() + ' кадров ' + cut.seen);
    await page.context().close();
  });

  // ---------- телефон не тянет объёмных питомцев ----------
  tasks.push(async () => {
    // Часы кадров свои: чем подробнее питомец, тем реже кадры; картинкой — 60 в секунду
    const page = await open({}, noaa + '(' + (() => {
      __noaa(); const R = window.requestAnimationFrame.bind(window); let T = 0;
      const gap = () => { const c = document.querySelector('#screenMode .pc-pet .pet-cv'); if (!c) return 1000 / 60; const d = c.width / (c.offsetWidth || 1); return d > 2.5 ? 75 : d > 1.8 ? 60 : 47; };
      R(function f() { T += gap(); R(f); }); window.requestAnimationFrame = f => R(() => f(T)); performance.now = () => T;
    }) + ')()'); await cheap(page);
    const plain = await page.waitForFunction(() => { const p = document.querySelector('#screenMode .pc-pet .pet'); return PetLive.live() && !p.classList.contains('live') && !p.querySelector('.pet-cv') && getComputedStyle(p.querySelector('img.pet-img')).visibility === 'visible' && document.querySelector('#screenMode .adv-face.live .face-cv') && (window.__p = (window.__p || 0) + 1) > 30; }, null, { timeout: 70000 }).then(() => true, () => false);
    check('слабый телефон: питомец становится обычной картинкой, соперник остаётся живым', plain);
    await page.context().close();
  });

  // ---------- полоса внизу на iPhone ----------
  tasks.push(async () => {
    const page = await open({}, () => { Object.defineProperty(navigator, 'standalone', { value: true }); Object.defineProperty(window.screen, 'height', { value: 844 + 59 }); Object.defineProperty(window.screen, 'width', { value: 390 }); });
    const r = await page.evaluate(() => {
      dispatchEvent(new Event('resize'));
      const b = s => Math.round(document.querySelector(s).getBoundingClientRect().bottom), o = { bar: b('.tabbar'), tab: b('.tabbar .tab') };
      openShop('pet'); o.dim = b('#shopModal'); o.card = b('#shopModal .modal-card'); o.bg = getComputedStyle(document.documentElement).backgroundColor; closeShop();
      return o;
    });
    check('игра с иконки на iPhone: меню и затемнение доходят до края экрана, кнопки не ниже окна', r.bar === 903 && r.dim === 903 && r.tab <= 844 && r.card <= 844 && r.bg === 'rgb(9, 10, 28)', JSON.stringify(r));
    await page.context().close();
  });

  // ---------- меньше движения ----------
  tasks.push(async () => {
    const page = await open({ reducedMotion: 'reduce' });
    const r = await page.evaluate(async () => { await new Promise(q => setTimeout(q, 900)); startAdventure(6); closeBossIntro(); stopBot(); celebrate('t2', ['🎉'], true); await new Promise(q => setTimeout(q, 600));
      return { live: PetLive.live(), fx: document.querySelectorAll('.fx-layer').length, img: getComputedStyle(document.querySelector('#gamePet img.pet-img')).visibility, foe: getComputedStyle(document.querySelector('#foe .icon-art')).visibility }; });
    check('просят меньше движения — обычные картинки и никаких эффектов', r.live === 0 && r.fx === 0 && r.img === 'visible' && r.foe === 'visible', JSON.stringify(r));
    await page.context().close();
  });

  // ---------- заставка при 30 кадрах в секунду ----------
  tasks.push(async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), page = await ctx.newPage();
    page.on('pageerror', e => check('без ошибок JS', false, e.message));
    await page.addInitScript(noaa + `(${at30})(true)`); await applyStub(page, { lang: 'ru', user: 'Максим' });
    await page.goto('http://127.0.0.1:' + port + '/index.html?splash=60000&scene=2'); await cheap(page);
    await page.waitForFunction(() => window.__frames > 190, null, { timeout: 40000 });
    const r = await page.evaluate(async () => {
      const d = Toy.render, D = CanvasRenderingContext2D.prototype, di = D.drawImage, cv = document.getElementById('splCv'); let gl = 0, put = 0;
      Toy.render = function () { gl++; return d.apply(this, arguments); };
      D.drawImage = function (im) { if (this.canvas === cv && (im === PetLive.canvas() || (im.width === im.height && im.width > 96 && im !== cv && !im.src))) put++; return di.apply(this, arguments); };
      const f0 = __frames; while (__frames < f0 + 24) await new Promise(q => setTimeout(q, 20));
      return { share: +(gl / Math.max(1, put)).toFixed(2), gl, dense: +(cv.width / 390).toFixed(2) };
    });
    check('заставка при экономии заряда: питомцы в каждом кадре, холст не мельчает', r.gl > 20 && r.share > .9 && r.dense > 2.3, JSON.stringify(r));
    await ctx.close();
  });

  // ---------- корона в финале Приключения держится на голове ----------
  tasks.push(async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    page.on('pageerror', e => check('без ошибок JS', false, e.message));
    await applyStub(page, { user: 'Максим' });
    await page.goto('http://127.0.0.1:' + port + '/index.html');
    await page.waitForTimeout(500);
    const r = await page.evaluate(async () => {
      localStorage.setItem(advKey(), '100'); localStorage.setItem(advStarsKey(), '2'.repeat(100)); window.myPet = () => 'badger'; myPet = window.myPet;
      await advLoadPack(); finaleShow(); finaleEnd();
      const pet = document.querySelector('.fin-hero .pet'), wait = ms => new Promise(q => setTimeout(q, ms));
      for (let i = 0; i < 60 && !pet.querySelector('.pet-cv'); i++) await wait(100);
      // Лиловый бархат короны: где он на холсте питомца и сколько его
      const velvet = () => { const c = pet.querySelector('.pet-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, x = 0, y = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 2] > 110 && d[i + 2] > d[i + 1] + 70 && d[i] > d[i + 1] + 30) { n++; x += i / 4 % c.width; y += Math.floor(i / 4 / c.width); }
        return { n, x: n ? x / n / c.width : 0, y: n ? y / n / c.height : 0 }; };
      // Картинка короны грузится отдельно: на загруженной машине — на долю секунды позже питомца
      for (let i = 0; i < 40 && !velvet().n; i++) await wait(100);
      const seen = []; for (let i = 0; i < 14; i++) { await wait(170); seen.push(velvet()); }
      const still = getComputedStyle(document.querySelector('.fin-crown')).opacity;
      delete pet.dataset.crown; await wait(400); const bare = velvet().n;
      return { live: pet.classList.contains('live'), min: Math.min(...seen.map(s => s.n)), bare, ys: seen.map(s => +s.y.toFixed(3)), still };
    });
    check('корона нарисована на живом питомце в каждом кадре, одна и движется вместе с головой', r.live && r.still === '0' && r.min > 60 && r.bare < r.min / 4 && Math.max(...r.ys) - Math.min(...r.ys) > .004 && Math.max(...r.ys) < .45, JSON.stringify(r));
    await ctx.close();
  });

  // ---------- заставка с живыми питомцами ----------
  tasks.push(async () => {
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
  });

  // node tests/live.js 1 4 — только проверки с этими номерами
  const only = process.argv.slice(2).map(Number); if (only.length) tasks.splice(0, tasks.length, ...tasks.filter((x, i) => only.includes(i + 1)));
  // Страниц с видеокартой сразу — не больше трёх: в проверках её считает процессор
  const next = async () => { while (tasks.length) await tasks.shift()(); };
  await Promise.all([next(), next(), next()]);
  await browser.close(); server.close();
  report();
})().catch(e => { console.error(e); process.exit(1); });
