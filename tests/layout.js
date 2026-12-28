// Проверка вёрстки на разных экранах: фон без швов, ничего не вылезает
// за края, ключевые элементы видны и не перекрывают друг друга.
const { chromium } = require('playwright');
const { GAME_URL, launchOptions, applyStub, check, report, LANGS7 } = require('./helpers');

const DEVICES = [
  { name: 'маленький телефон', width: 360, height: 640 },
  { name: 'iPhone',            width: 390, height: 844 },
  { name: 'большой телефон',   width: 430, height: 932 },
  { name: 'планшет',           width: 768, height: 1024 },
  { name: 'ноутбук',           width: 1280, height: 800 }
];

// Открытая игра на нужном экране. touch — телефон или планшет, иначе мышь
async function screenOf(browser, width, height, touch, lang) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  page.on('pageerror', e => check(width + '×' + height + ': без ошибок JS', false, e.message));
  await applyStub(page, { user: 'Максим', lang: lang || 'ru', online: true });
  await page.goto(GAME_URL);
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    window.__look = { pet: 'dragon', gear: {}, xp: { dragon: 420 }, thermo: null, winfx: null, dealsLeft: 0, deals: [] };
    window.__wallet = { coins: 840, gems: 12, today: 120, cap: 600 };
    window.__online = { day: '2026-12-22', played: true, chestOpened: true, chest: null, streak: 4, bestStreak: 6, freezeLeft: true, season: '2026-12', xp: 40, levelXp: 100, maxLevel: 30, seasonLeft: 86400,
      playXp: 0, playXpCap: 150, rewards: [], streakRewards: [], owned: [{ kind: 'pet', code: 'dragon' }], frame: null, title: null, weekend: null };
    window.__friends = [{ username: 'Кира', relation: 'incoming' }, { username: 'Аня', relation: 'friend' }, { username: 'Яна', relation: 'outgoing' }];
    localStorage.setItem('hc_adv_done', '6'); window.__adventure = 6; window.__advStars = '332211';
    tutSave({ done: [1, 2, 3], skipped: true, veteran: true });
    await loadOnlineInfo(); await loadLook(); await loadWallet(); await advSync(); showScreen('mode');
  });
  await page.waitForTimeout(200);
  return page;
}
const closeAll = page => page.evaluate(() => document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m => m.classList.add('hidden')));
// Чего из списка не видно целиком (за краем экрана или закрыто другим)
const unseen = (page, list) => page.evaluate(list => list.filter(sel => {
  const el = document.querySelector(sel), r = el && el.getBoundingClientRect();
  if (!r || !r.height || r.top < 0 || r.left < 0) return true;
  // Увеличение (zoom) браузеры учитывают по-разному, поэтому спрашиваем сам экран
  const k = window.innerWidth / document.body.getBoundingClientRect().width;
  const at = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (el.contains(e) || e.contains(el)); };
  const z = Math.abs(k - 1) < 0.08 ? 1 : k, x = (r.left + r.width / 2) * z;
  return !(at(x, (r.top + 3) * z) && at(x, (r.bottom - 4) * z) && r.bottom * z <= window.innerHeight);
}), list);

// Окна целиком на экране: и на iPad набок, и на телефоне набок
async function windows(browser) {
  for (const [name, w, h] of [['iPad набок', 1180, 820], ['большой iPad набок', 1366, 1024], ['iPad', 820, 1180], ['телефон набок', 852, 393], ['маленький телефон набок', 667, 375]]) {
    const page = await screenOf(browser, w, h, true);
    const bad = [];
    const look = async (what, open, list) => {
      await page.evaluate(open); await page.waitForTimeout(350);
      const miss = await unseen(page, list);
      if (miss.length) bad.push(what + ': ' + miss.join(' '));
      await closeAll(page);
    };
    await look('магазин', () => openShop('pet'), ['#shopTitle', '#shopWallet', '#shopOk', '#shopTabs', '.sh-slide']);
    await look('примерка места', async () => { await openShop('place'); openShopItem('place', 'castle'); }, ['#siArt .pet', '#siName', '#siBuy']);
    await look('примерка стиля боя', async () => { await openShop('board'); openShopItem('board', 'ice'); }, ['#siArt .bd-line', '#siArt .key', '#siName']);
    await look('питомец', () => openPetModal('dragon'), ['#pmName', '#pmStage', '#pmTricks', '#pmGo', '#pmClose']);
    await look('питомцы', () => { petModalTab = 'pets'; petModalKind = 'owl'; renderPetModal(); document.getElementById('petModal').classList.remove('hidden'); }, ['#pmName', '#pmGo', '#pmClose']);
    await look('соперник', () => { openAdventure(); openAdvCard(6); }, ['#acFace', '#acName', '#acDiff', '#acTokens', '#acGo', '#acBack']);
    await look('подарок', async () => { showScreen('mode'); window.__gift = { code: 'recount1', coins: 480, gems: 6 }; await checkGift(); }, ['#gfTitle', '#gfOk']);
    await look('финал', async () => { await advLoadPack(); finaleShow(); finaleEnd(); document.querySelector('.fin-title').style.animation = 'none'; }, ['.fin-title', '.fin-boss', '.fin-hero', '.fin-gives', '.fin-stars', '.fin-ok']);
    await page.evaluate(() => finaleClose());
    check(name + ': окна помещаются, кнопки видны', bad.length === 0, bad.join('; '));
    if (h < 500) check(name + ': без планшетного увеличения', await page.evaluate(() => cssZoom()) === 1);
    await page.context().close();
  }
}

// Компьютер: игра справа занимает свою половину, прямая и поле крупные
async function desktop(browser) {
  for (const [w, h] of [[1440, 900], [1920, 1080], [1536, 730]]) {
    const page = await screenOf(browser, w, h, false);
    await page.evaluate(() => { openSetup('solo'); startFromSetup(); secret = 63; });
    for (const g of [20, 90, 55]) { await page.fill('#guessInput', String(g)); await page.click('#tSubmitGuess'); await page.waitForTimeout(120); }
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => {
      const share = id => document.getElementById(id).getBoundingClientRect().width / document.body.getBoundingClientRect().width;
      const px = sel => parseFloat(getComputedStyle(document.querySelector(sel)).fontSize) * cssZoom();
      const side = document.querySelector('.g-side');
      return { line: +share('numLine').toFixed(2), input: px('#guessInput'), hint: px('.history-item .h-label'), legend: document.querySelector('.scale-strip .ss-body').offsetHeight > 0,
        fits: side.scrollHeight <= side.clientHeight + 1 && document.documentElement.scrollHeight <= innerHeight + 1 };
    });
    check('компьютер ' + w + '×' + h + ': прямая во всю половину, поле и подсказки крупные', s.line > 0.4 && s.input >= 34 && s.hint >= 15 && s.legend, JSON.stringify(s));
    check('компьютер ' + w + '×' + h + ': всё без прокрутки', s.fits, JSON.stringify(s));
    // Нажатие на прямую попадает в своё число и при увеличении
    const box = await page.evaluate(() => { const r = document.getElementById('numLineSvg').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, k: innerWidth / document.body.getBoundingClientRect().width }; });
    const k = Math.abs(box.k - 1) < 0.05 ? 1 : box.k;
    await page.mouse.click((box.x + box.w * 0.5) * k, (box.y + 29) * k);
    const got = await page.evaluate(() => Math.round((+document.getElementById('guessInput').value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN) * 100));
    check('компьютер ' + w + '×' + h + ': нажатие на середину прямой — середина диапазона', got >= 49 && got <= 51, got + '%');
    await page.context().close();
  }
}

// Узкие экраны на всех языках: ничего не обрезано и не вылезает, знак
// препинания не висит отдельно от значка, а значок — от своего числа
async function narrow(browser) {
  const one = async (lang, w, h) => {
    const page = await screenOf(browser, w, h, w < 1200, lang), bad = [];
    const look = async (what, open) => {
      if (open) await page.evaluate(open);
      await page.waitForTimeout(300);
      (await page.evaluate(() => {
        const out = [], top = [...document.querySelectorAll('.modal-backdrop:not(.hidden)')].pop() || document.body;
        if (document.documentElement.scrollWidth > innerWidth + 1) out.push('страница шире экрана');
        top.querySelectorAll('button, h1, p, span, div, b, small, label').forEach(e => {
          if (!e.offsetParent || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
          const r = e.getBoundingClientRect(), st = getComputedStyle(e);
          if (!r.width || st.display === 'inline' || st.overflowX === 'auto' || e.closest('.history-list, .keypad')) return;
          // Имя дальнего соперника на карточке меню и титул в бою укорачиваются многоточием нарочно,
          if (e.matches('.m-sub, .p-title, .pf-avatar')) return;   // а у буквы в кружке профиля вокруг рамка
          if (e.scrollWidth > e.clientWidth + 1) out.push('«' + e.textContent.trim().slice(0, 24) + '» +' + (e.scrollWidth - e.clientWidth));
        });
        // Знак препинания — на строке своего значка, значок — на строке своего числа
        top.querySelectorAll('.em-art').forEach(art => {
          if (!art.offsetParent) return;
          const a = art.getBoundingClientRect();
          const side = (n, from, to) => { const g = document.createRange(); g.setStart(n, from); g.setEnd(n, to); return g.getBoundingClientRect(); };
          const next = art.nextSibling, prev = art.previousSibling;
          if (next && next.nodeType === 3 && /^[,.;:!?]/.test(next.data) && side(next, 0, 1).left < a.left) out.push('знак «' + next.data[0] + '» без значка');
          const m = prev && prev.nodeType === 3 && /\d\s?$/.exec(prev.data);
          if (m && side(prev, m.index, m.index + 1).left > a.left) out.push('значок без числа «' + prev.data.trim().slice(-14) + '»');
        });
        return [...new Set(out)];
      })).forEach(x => bad.push(what + ' ' + x));
      if (open) await closeAll(page);
    };
    await look('меню');
    await look('магазин', () => openShop('pet'));
    for (const k of ['deals', 'place', 'title', 'board', 'sticker', 'winfx']) await look('магазин, ' + k, new Function('return openShop("' + k + '")'));
    for (const c of ["'place', 'library'", "'board', 'candy'", "'sticker', 'shrimp'", "'title', 'genius'", "'thermo', 'potion'"]) await look('примерка ' + c, new Function('return openShop("place").then(() => openShopItem(' + c + '))'));
    await look('примерка набора', async () => { await openShop('deals'); openShopBundle('set_space'); });
    // Названия товаров: слово целиком, даже самое длинное и в витрине из трёх колонок
    const torn = await page.evaluate(async () => {
      const out = [], box = document.getElementById('shopGrid');
      openShop();
      await new Promise(r => setTimeout(r, 500)); // магазин дорисовал себя — дальше список наш
      box.className = 'sh-grid'; box.replaceChildren();
      SHOP_ITEMS.filter(i => i.kind !== 'phrase').forEach(i => box.appendChild(shopItemButton(i)));
      await new Promise(r => setTimeout(r, 300));
      box.querySelectorAll('.sh-name, .sha-title').forEach(e => {
        const n = e.firstChild, g = document.createRange();
        for (const m of n.data.matchAll(/[^\s-]+/g)) {
          g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
          // По-китайски перенос — между любыми иероглифами
          if (currentLang !== 'zh' && new Set([...g.getClientRects()].map(r => Math.round(r.top))).size > 1) out.push(m[0]);
        }
        const r = e.getBoundingClientRect(), c = e.closest('.sh-item').getBoundingClientRect();
        if (r.left < c.left + 1 || r.right > c.right - 1 || e.scrollWidth > e.clientWidth + 1) out.push('шире карточки: ' + n.data);
      });
      box.querySelectorAll('.sh-price').forEach(e => { if (e.scrollWidth > e.parentElement.clientWidth - 8 || e.getBoundingClientRect().width > e.parentElement.getBoundingClientRect().width - 8) out.push('цена у края: ' + e.textContent); });
      if (!box.isConnected || box.querySelectorAll('.sh-name').length < 20) out.push('список товаров не показан');
      return [...new Set(out)];
    });
    if (torn.length) bad.push('в магазине рвутся слова: ' + torn.join(', '));
    await closeAll(page);
    await look('питомец', () => openPetModal('dragon'));
    await look('подарок', async () => { window.__gift = { code: 'recount1', coins: 480, gems: 6 }; await checkGift(); });
    await look('соперник', () => { openAdventure(); openAdvCard(6); });
    // Финал: на узком экране всё влезает без прокрутки, имя босса — уже из второго файла текстов
    await look('финал', async () => { await advLoadPack(); finaleShow(); finaleEnd(); });
    const fin = await page.evaluate(() => { const f = document.getElementById('finale'), k = f.querySelector('.fin-ok').getBoundingClientRect(), o = f.scrollHeight - f.clientHeight; finaleClose(); return { o, ok: k.bottom <= innerHeight, name: ADV_PACKS[currentLang] ? 1 : 0 }; });
    if (fin.o > 1 || !fin.ok || !fin.name) bad.push('финал не влез ' + JSON.stringify(fin));
    await look('профиль', () => document.getElementById('accountChip').click());
    await look('Испытание', () => document.querySelector('.mode-btn.run').click());
    await look('игра с другом', () => { quitToMenu(); document.querySelector('.mode-btn.duel').click(); });
    await look('урок', () => { quitToMenu(); startLesson(2); });
    await page.evaluate(() => { quitToMenu(); closeBossIntro(); startAdventure(6); }); await page.waitForTimeout(300);
    await look('бой');
    check(lang + ' ' + w + '×' + h + ': ничего не вылезает', bad.length === 0, bad.join('; '));
    if (lang === 'ru') {
      await page.evaluate(() => { stopBot(); quitToMenu(); openFriends(); }); await page.waitForTimeout(400);
      const pads = await page.evaluate(() => [...document.querySelectorAll('.friend-row')].filter(r => r.offsetParent).map(r => Math.round(r.querySelector('.avatar, .fr-ava, [class*="ava"]').getBoundingClientRect().left - r.getBoundingClientRect().left)));
      check('друзья ' + w + ' px: у всех строк одинаковый отступ', pads.length >= 3 && Math.min(...pads) >= 8 && Math.max(...pads) - Math.min(...pads) <= 1, pads.join(' '));
    }
    await page.context().close();
  };
  // Семь языков на шести экранах: телефоны, телефон боком, iPad, компьютер. Четыре потока
  const jobs = LANGS7.flatMap(lang => [[320, 568], [360, 640], [393, 852], [844, 390], [820, 1180], [1440, 900]].map(s => [lang].concat(s)));
  await Promise.all([1, 2, 3, 4].map(async () => { for (let j; (j = jobs.shift());) await one(...j); }));
}

async function run() {
  const browser = await chromium.launch(launchOptions());

  for (const d of DEVICES) {
    const context = await browser.newContext({ viewport: { width: d.width, height: d.height } });
    const page = await context.newPage();
    page.on('pageerror', e => check(d.name + ': без ошибок JS', false, e.message));
    await applyStub(page, { user: 'Максим' });
    await page.goto(GAME_URL);
    await page.waitForTimeout(300);

    // Верхняя строка: название слева, кнопки справа — всё одним этажом.
    // Раньше название занимало отдельную строку сверху экрана
    const topRow = () => page.evaluate(() => {
      const row = document.querySelector('.top-controls');
      const kids = [...row.children].filter(el => !el.classList.contains('hidden'));
      const box = kids.map(el => el.getBoundingClientRect()).filter(r => r.height);
      const tallest = Math.max(0, ...box.map(r => r.height));
      // Высота того, что в строке: поля самой строки (место под сцену) не считаем
      const used = box.length ? Math.max(...box.map(r => r.bottom)) - Math.min(...box.map(r => r.top)) : 0;
      const h1 = document.querySelector('.header h1');
      return {
        height: +used.toFixed(1),
        tallest: +tallest.toFixed(1),
        titleClipped: h1.scrollWidth > h1.clientWidth + 1,
        overflows: row.scrollWidth > row.clientWidth + 1
      };
    });
    const menu = await topRow();
    check(d.name + ': верхняя строка в один этаж (меню)', menu.height <= menu.tallest + 1,
      menu.height + 'px при высоте кнопки ' + menu.tallest);
    check(d.name + ': название не обрезано (меню)', !menu.titleClipped && !menu.overflows);

    // набираем длинную историю попыток — именно там вылезал тёмный шов
    await page.click('#tModeRun');
    await page.waitForTimeout(300);

    // В рейтинге к кнопкам добавляется чип аккаунта — самое тесное место
    const hub = await topRow();
    check(d.name + ': верхняя строка в один этаж (рейтинг)', hub.height <= hub.tallest + 1,
      hub.height + 'px при высоте кнопки ' + hub.tallest);
    check(d.name + ': название не обрезано (рейтинг)', !hub.titleClipped && !hub.overflows);

    await page.click('#tRunStart');
    await page.waitForTimeout(250);
    const s = await page.evaluate(() => ({ secret, RANGE_MAX, MAX_GUESSES }));
    for (let i = 0; i < s.MAX_GUESSES - 1; i++) {
      let w = ((s.secret + i + 1) % s.RANGE_MAX) + 1;
      if (w === s.secret) w = (w % s.RANGE_MAX) + 1;
      await page.fill('#guessInput', String(w));
      await page.click('#tSubmitGuess');
      await page.waitForTimeout(40);
    }

    // В партии шапки нет: наверху сразу строка статуса, всё место — доске
    const inGame = await topRow();
    check(d.name + ': в партии наверху строка статуса, а не шапка',
      !(await page.locator('.header h1').isVisible()) &&
      await page.evaluate(() => document.getElementById('infoBar').getBoundingClientRect().top < 60));
    check(d.name + ': верхняя строка в один этаж (игра)', inGame.height <= inGame.tallest + 1,
      inGame.height + 'px при высоте кнопки ' + inGame.tallest);

    // 1. Горизонтальной прокрутки быть не должно
    const overflowX = await page.evaluate(() =>
      document.documentElement.scrollWidth > window.innerWidth + 1);
    check(d.name + ': нет горизонтальной прокрутки', !overflowX);

    // 2. Доска — во весь экран: сцена от самого верха, под кнопками до низа —
    //    цвет панели, а не фон страницы полосой
    const cover = await page.evaluate(() => {
      const b = document.querySelector('.board').getBoundingClientRect(), g = document.getElementById('stageBg').getBoundingClientRect();
      return { top: Math.round(g.top + window.scrollY), left: Math.round(g.left), bottom: Math.round(b.bottom + window.scrollY),
        page: document.documentElement.scrollHeight, h: window.innerHeight, w: Math.round(b.width), iw: window.innerWidth,
        pic: /data:image\/svg/.test(getComputedStyle(document.getElementById('stageBg')).backgroundImage) };
    });
    check(d.name + ': доска во весь экран, сцена от верха', cover.pic && cover.top <= 1 && cover.left <= 0 && cover.bottom >= cover.h - 1 &&
      cover.bottom >= cover.page - 1 && cover.w >= cover.iw - 16, JSON.stringify(cover));
    await page.evaluate(() => window.scrollTo(0, 0));

    // 3. Ключевые элементы на месте и в пределах экрана
    const fits = await page.evaluate(() => {
      const bad = [];
      ['#thermoWrap', '#guessSection', '.info-bar'].forEach(sel => {
        const el = document.querySelector(sel);
        if (!el || el.classList.contains('hidden')) return;
        const r = el.getBoundingClientRect();
        if (r.left < -1 || r.right > window.innerWidth + 1) bad.push(sel);
      });
      return bad;
    });
    check(d.name + ': элементы не вылезают за края', fits.length === 0, fits.join(', '));

    await page.evaluate(() => { quitToMenu(); openSetup('duel'); });
    await page.waitForTimeout(250);
    // 4. Фон страницы без шва — на экране настройки: на доске теперь картинка.
    //    Прокручиваем страницу вниз и ищем резкий перепад яркости
    //    между соседними строками у левого края: градиент меняется плавно,
    //    а шов (когда ниже экрана начинается плоская заливка) даёт ступеньку.
    //    Полностраничный снимок для этого не годится — он сам клеит кадры по экрану.
    const scrolls = await page.evaluate(() => {
      const scrollable = document.documentElement.scrollHeight > window.innerHeight + 1;
      window.scrollTo(0, document.documentElement.scrollHeight);
      return scrollable;
    });
    await page.waitForTimeout(250);
    const shot = await page.screenshot();
    // Нижнее меню — своей подложкой: её край не шов фона
    const dockTop = await page.evaluate(() => {
      const d = document.querySelector('.tabbar');
      return d ? d.getBoundingClientRect().top / window.innerHeight : 1;
    });
    const seam = await page.evaluate(async ([src, dockTop]) => {
      const img = new Image();
      await new Promise(res => { img.onload = res; img.src = src; });
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      let prev = null, jump = 0;
      for (let y = 0; y < Math.floor(img.height * dockTop) - 2; y++) {
        const d = ctx.getImageData(0, y, 3, 1).data;
        const v = (d[0] + d[1] + d[2] + d[4] + d[5] + d[6] + d[8] + d[9] + d[10]) / 9;
        if (prev !== null) jump = Math.max(jump, Math.abs(v - prev));
        prev = v;
      }
      return +jump.toFixed(2);
    }, ['data:image/png;base64,' + shot.toString('base64'), dockTop]);
    check(d.name + ': фон без тёмного шва', seam < 2,
      'перепад ' + seam + (scrolls ? '' : ' (страница помещается целиком)'));

    await context.close();
  }

  await Promise.all([windows(browser), desktop(browser), narrow(browser)]);

  await browser.close();
  console.log('');
  process.exit(report() > 0 ? 1 : 0);
}

run();
