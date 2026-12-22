// Проверка вёрстки на разных экранах: фон без швов, ничего не вылезает
// за края, ключевые элементы видны и не перекрывают друг друга.
const { chromium } = require('playwright');
const { GAME_URL, launchOptions, applyStub, check, report } = require('./helpers');

const DEVICES = [
  { name: 'маленький телефон', width: 360, height: 640 },
  { name: 'iPhone',            width: 390, height: 844 },
  { name: 'большой телефон',   width: 430, height: 932 },
  { name: 'планшет',           width: 768, height: 1024 },
  { name: 'ноутбук',           width: 1280, height: 800 }
];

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

  await browser.close();
  console.log('');
  process.exit(report() > 0 ? 1 : 0);
}

run();
