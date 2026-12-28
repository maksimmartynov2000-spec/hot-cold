// Наклейки для партии и переписки: снимки объёмных питомцев в белой обводке, по восемь на каждого.
//   node tools/toys/stickers.js [папка] [питомцы…]   → icons/stickers/<питомец>-<настроение>.webp, 288×288
// Коды настроений — STICKER_MOODS в js/stickers.js и sticker_moods() в базе. Нужен playwright
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../..');
const args = process.argv.slice(2), OUT = args[0] && args[0].includes('/') ? args.shift() : path.join(ROOT, 'icons/stickers');
const TYPE = { '.js': 'text/javascript; charset=utf-8' };
(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], f = path.join(ROOT, u);
    if (u === '/') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end('<script src="/js/toy.js"></script><script src="/js/petlive.js"></script>'); return; }
    if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage(); let n = 0, size = 0;
  page.on('pageerror', e => { console.log('JS:', e.message); process.exitCode = 1; }); await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  await page.evaluate(() => {
    // Что вокруг питомца: рисуем сами, чтобы на любом телефоне было одинаково
    const heart = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * .2, x - r * .9, y - r * 1.4, x, y - r * .4); g.bezierCurveTo(x + r * .9, y - r * 1.4, x + r * 1.9, y - r * .2, x, y + r); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x - r * .55, y - r * .45, r * .26, r * .17, -.7, 0, 7); g.fill(); };
    const star = (g, x, y, r, c, a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const q = (a || 0) - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fill(); g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = r * .3; g.stroke(); };
    const flame = (g, x, y, r) => { [[1, '#ff5a1f'], [.68, '#ffa02a'], [.36, '#ffe26a']].forEach(([k, c]) => { const q = r * k, yy = y + r * (1 - k) * .8; g.fillStyle = c; g.beginPath(); g.moveTo(x, yy - q * 1.5); g.bezierCurveTo(x + q * .3, yy - q * .7, x + q * 1.1, yy - q * .3, x + q * .8, yy + q * .5); g.bezierCurveTo(x + q * .5, yy + q * 1.1, x - q * .5, yy + q * 1.1, x - q * .8, yy + q * .5); g.bezierCurveTo(x - q * 1.05, yy - q * .1, x - q * .5, yy - q * .4, x - q * .45, yy - q * .8); g.bezierCurveTo(x - q * .1, yy - q * .6, x - q * .15, yy - q * 1.1, x, yy - q * 1.5); g.fill(); }); };
    const flake = (g, x, y, r, c) => { g.strokeStyle = c || '#3fa8f0'; g.lineWidth = r * .24; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, u = Math.cos(a), v = Math.sin(a); g.beginPath(); g.moveTo(x, y); g.lineTo(x + u * r, y + v * r); [-.7, .7].forEach(z => { g.moveTo(x + u * r * .55, y + v * r * .55); g.lineTo(x + u * r * .55 + Math.cos(a + z) * r * .38, y + v * r * .55 + Math.sin(a + z) * r * .38); }); g.stroke(); } };
    const drop = (g, x, y, r) => { g.fillStyle = '#4fb4ff'; g.beginPath(); g.moveTo(x, y - r * 1.5); g.bezierCurveTo(x + r * .3, y - r * .7, x + r, y - r * .2, x + r, y + r * .3); g.arc(x, y + r * .3, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * .2, x - r * .3, y - r * .7, x, y - r * 1.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * .35, y + r * .25, r * .2, r * .34, .3, 0, 7); g.fill(); };
    const mark = (g, x, y, h, s, c, a) => { g.save(); g.translate(x, y); g.rotate(a || 0); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = h * .2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (s === '!') { g.moveTo(0, -h * .5); g.lineTo(0, h * .12); } else { g.moveTo(-h * .24, -h * .3); g.bezierCurveTo(-h * .2, -h * .62, h * .32, -h * .6, h * .27, -h * .25); g.bezierCurveTo(h * .24, -h * .05, 0, -h * .06, 0, h * .15); } g.stroke(); g.beginPath(); g.arc(0, h * .45, h * .125, 0, 7); g.fill(); g.restore(); };
    const bits = (g, W, list) => list.forEach(([x, y, c, a]) => { g.save(); g.translate(x * W, y * W); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-W * .021, -W * .012, W * .042, W * .024, W * .007); g.fill(); g.restore(); });
    const still = (state, act, at, more) => ({ state, act, at, more });
    window.MOODS = {
      hi: { state: 'idle', act: 'wave', at: .82, extra: (g, W) => { g.strokeStyle = '#ffb020'; g.lineWidth = W * .032; g.lineCap = 'round'; [-1.62, -.8, .02].forEach(a => { const x = W * .845, y = W * .225, u = Math.cos(a), v = Math.sin(a); g.beginPath(); g.moveTo(x + u * W * .055, y + v * W * .055); g.lineTo(x + u * W * .115, y + v * W * .115); g.stroke(); }); } },
      win: { state: 'happy', up: .1, extra: (g, W) => { star(g, W * .13, W * .24, W * .062, '#ffc62a', -.3); star(g, W * .88, W * .19, W * .05, '#ff6a9a', .3); star(g, W * .92, W * .52, W * .036, '#5ac8ff', .1); bits(g, W, [[.25, .1, '#5ac8ff', .6], [.76, .08, '#7ae08a', -.5], [.07, .47, '#ff6a9a', 1.1], [.62, .05, '#ffc62a', .3], [.4, .055, '#b88aff', -.2], [.94, .36, '#ffc62a', 1.3], [.06, .36, '#7ae08a', .2]]); } },
      love: { state: 'happy', set: { lid: 0, arch: 1 }, extra: (g, W) => { heart(g, W * .15, W * .23, W * .075, '#ff4f78'); heart(g, W * .86, W * .16, W * .056, '#ff7a9e'); heart(g, W * .92, W * .38, W * .04, '#ff4f78'); heart(g, W * .07, W * .45, W * .036, '#ff9ab4'); } },
      wow: { state: 'idle', set: { open: 1, mouth: .1, wide: .085, lid: 1, low: 0, brow: 1, browT: 6, pupil: .34, cheek: 0, hdX: -4, gx: 0, gy: 0 }, extra: (g, W) => { mark(g, W * .13, W * .27, W * .2, '!', '#ff5a3a', -.24); mark(g, W * .88, W * .25, W * .2, '!', '#ff5a3a', .24); } },
      think: { state: 'think', extra: (g, W) => { mark(g, W * .13, W * .26, W * .22, '?', '#7a5cff', -.2); mark(g, W * .85, W * .15, W * .15, '?', '#b49cff', .24); } },
      hot: { state: 'hot', extra: (g, W) => { flame(g, W * .12, W * .30, W * .075); flame(g, W * .89, W * .26, W * .065); flame(g, W * .08, W * .60, W * .045); flame(g, W * .93, W * .55, W * .042); } },
      cold: { state: 'cold', extra: (g, W) => { flake(g, W * .13, W * .22, W * .076); flake(g, W * .88, W * .18, W * .062, '#6cc6ff'); flake(g, W * .92, W * .47, W * .044); flake(g, W * .07, W * .48, W * .044, '#6cc6ff'); } },
      sad: { state: 'sad', extra: (g, W) => { drop(g, W * .12, W * .34, W * .042); drop(g, W * .88, W * .31, W * .036); drop(g, W * .07, W * .52, W * .026); drop(g, W * .93, W * .49, W * .028); } }
    };
    window.sticker = (kind, mood) => {
      let q = 7; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647;
      const M = MOODS[mood], a = Toy.actor(kind, M.state); a.auto = false; a.blinkAt = 99; a.gAt = 99;
      for (let i = 0; i < 150; i++) Toy.live(a, 1 / 60);
      if (M.act) { Toy.act(a, M.act); for (let i = 0; i < M.at * 60; i++) Toy.live(a, 1 / 60); }
      if (M.set) { a.act = { t: 0, a: { d: 9, f(t, C) { C.set = M.set; C.w = 1; } } }; for (let i = 0; i < 60; i++) Toy.live(a, 1 / 60); }
      const F = PetLive.FIT(T), p = a.p; p.x = p.y = 0; Toy.render(T, p, 820, { shells: T.furry ? 11 : 0, zoom: F.zoom, dy: F.dy, look: '' });
      // Вырезаем питомца по краям и ставим посередине листа
      const t = document.createElement('canvas'); t.width = t.height = 205; const h = t.getContext('2d', { willReadFrequently: true }); h.drawImage(Toy.canvas(), 0, 0, 205, 205);
      const d = h.getImageData(0, 0, 205, 205).data; let x0 = 205, x1 = 0, y0 = 205, y1 = 0; for (let y = 0; y < 205; y++) for (let x = 0; x < 205; x++) if (d[(y * 205 + x) * 4 + 3] > 30) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const W = 576, k = Math.min(W * .80 / (x1 - x0 + 1), W * .80 / (y1 - y0 + 1)) / 4, w = (x1 - x0 + 1) * 4 * k, hh = (y1 - y0 + 1) * 4 * k;
      const flat = document.createElement('canvas'); flat.width = flat.height = W; const g = flat.getContext('2d'); g.imageSmoothingQuality = 'high';
      M.extra(g, W); g.drawImage(Toy.canvas(), x0 * 4, y0 * 4, (x1 - x0 + 1) * 4, (y1 - y0 + 1) * 4, (W - w) / 2, W * .955 - hh - (M.up ? W * .015 : 0), w, hh);
      const white = document.createElement('canvas'); white.width = white.height = W; const u = white.getContext('2d'); u.drawImage(flat, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#fff'; u.fillRect(0, 0, W, W);
      const c = document.createElement('canvas'); c.width = c.height = 288; const o = c.getContext('2d'); o.imageSmoothingQuality = 'high'; o.scale(.5, .5);
      for (let i = 0; i < 40; i++) { const z = i * Math.PI / 20; o.drawImage(white, Math.cos(z) * 13, Math.sin(z) * 13); } for (let i = 0; i < 16; i++) { const z = i * Math.PI / 8; o.drawImage(white, Math.cos(z) * 7, Math.sin(z) * 7); }
      o.drawImage(flat, 0, 0); return c.toDataURL('image/webp', .86);
    };
  });
  for (const kind of args.length ? args : ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp']) {
    await page.evaluate(async k => { window.T = await Toy.open(await (await fetch('/icons/pets/' + k + '.bin')).arrayBuffer()); }, kind);
    for (const mood of ['hi', 'win', 'love', 'wow', 'think', 'hot', 'cold', 'sad']) {
      const data = await page.evaluate(([k, m]) => sticker(k, m), [kind, mood]), buf = Buffer.from(data.split(',')[1], 'base64');
      if (!data.startsWith('data:image/webp') || buf.length < 4000) throw new Error('пустая наклейка ' + kind + ' ' + mood);
      fs.writeFileSync(path.join(OUT, kind + '-' + mood + '.webp'), buf); n++; size += buf.length;
    }
  }
  console.log('наклеек', n, Math.round(size / 1024), 'КБ'); await b.close(); srv.close();
})().catch(e => { console.error('СБОЙ', e.message); process.exit(1); });
