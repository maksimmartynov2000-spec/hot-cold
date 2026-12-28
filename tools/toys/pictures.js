// Обычные картинки питомцев — снимки тех же моделей: их видит слабый телефон и тот, кто просит меньше
// движения, а остальные — первые мгновения, пока едет модель.
//   node tools/toys/pictures.js [питомцы…]   → icons/pets/<питомец>[_<облик>][_<эмоция>].webp, 480×480
// Нужны playwright и собранные модели (game.py)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../..');
const TYPE = { '.js': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };
(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], f = path.join(ROOT, u);
    if (u === '/') { r.writeHead(200, { 'Content-Type': TYPE['.html'] }); r.end('<script src="/js/toy.js"></script><script src="/js/petlive.js"></script>'); return; }
    if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage(); let n = 0, size = 0;
  page.on('pageerror', e => { console.log('JS:', e.message); process.exitCode = 1; }); await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  for (const kind of process.argv.length > 2 ? process.argv.slice(2) : ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp']) {
    const looks = await page.evaluate(async k => { window.T = await Toy.open(await (await fetch('/icons/pets/' + k + '.bin')).arrayBuffer()); return Object.keys(T.meta.looks); }, kind);
    for (const look of [''].concat(looks)) for (const state of ['idle', 'happy', 'sad', 'cold', 'hot', 'sleepy']) {
      const data = await page.evaluate(([kind, look, state]) => {
        let q = 7; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647;                       // одна и та же поза у всех обликов
        const a = Toy.actor(kind, state); a.auto = false; a.blinkAt = 99; for (let i = 0; i < 150; i++) Toy.live(a, 1 / 60);
        const F = PetLive.FIT(T), N = Math.round(PetLive.TV * 1.75), p = a.p; p.x = p.y = 0;
        Toy.render(T, p, N, { shells: T.furry ? 11 : 0, zoom: F.zoom, dy: F.dy, look });
        // Широкий взмах не влезает в квадрат 480 — такой кадр чуть меньше, ступни на том же месте
        const t = document.createElement('canvas'); t.width = t.height = 162; const h = t.getContext('2d', { willReadFrequently: true }); h.drawImage(Toy.canvas(), 0, 0, 162, 162);
        const d = h.getImageData(0, 0, 162, 162).data, far = 162 / 2; let w = 0, up = 0; for (let y = 0; y < 162; y++) for (let x = 0; x < 162; x++) if (d[(y * 162 + x) * 4 + 3] > 20) { w = Math.max(w, Math.abs(x + .5 - far) + .7); up = Math.max(up, 549 / 4 - y + .7); }
        const s = Math.min(1, 238 / (w * 4), 463 / (up * 4));
        const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.translate(240, 465); g.scale(s, s); g.drawImage(Toy.canvas(), -324, -549, 648, 648);
        return c.toDataURL('image/webp', .88);
      }, [kind, look, state]);
      const buf = Buffer.from(data.split(',')[1], 'base64'), f = kind + (look ? '_' + look : '') + (look && state === 'idle' ? '' : '_' + state) + '.webp';
      if (!data.startsWith('data:image/webp') || buf.length < 4000) throw new Error('пустая картинка ' + f);
      fs.writeFileSync(path.join(ROOT, 'icons/pets', f), buf); n++; size += buf.length;
    }
  }
  console.log('картинок', n, Math.round(size / 1024), 'КБ'); await b.close(); srv.close();
})().catch(e => { console.error('СБОЙ', e.message); process.exit(1); });
