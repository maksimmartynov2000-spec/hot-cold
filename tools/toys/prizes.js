// Корона и кубок для финала Приключения — снимки объёмных моделей на прозрачном фоне.
//   python3 tools/toys/build.py crown cup && node tools/toys/prizes.js   → icons/crown.webp, icons/cup.webp
// Кадр обрезан по самому предмету: его ставят поверх питомца, иконки и вершины на карте. Нужен playwright
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../..'), OUT = process.env.OUT || path.join(ROOT, 'icons');
const WHAT = { crown: 256, cup: 384 };   // ширина картинки в точках
(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], f = path.join(ROOT, u);
    if (u === '/') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end('<script src="/js/toy.js"></script>'); return; }
    if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage();
  page.on('pageerror', e => { console.log('JS:', e.message); process.exitCode = 1; }); await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  for (const name of Object.keys(WHAT)) {
    if (!fs.existsSync(path.join(__dirname, name + '.bin'))) throw new Error('нет модели: python3 tools/toys/build.py ' + name);
    const data = await page.evaluate(async ([name, W]) => {
      const T = await Toy.load(name, '/tools/toys/'), N = 1536, p = Toy.pose({}); p.lid = 1;
      Toy.render(T, p, N, { shells: 0, zoom: 1.45 });
      const a = document.createElement('canvas'); a.width = a.height = N; const g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(Toy.canvas(), 0, 0, N, N, 0, 0, N, N);
      const D = g.getImageData(0, 0, N, N).data; let l = N, r = 0, t = N, d = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (D[(y * N + x) * 4 + 3] > 20) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); d = Math.max(d, y); }
      if (l < 3 || t < 3 || r > N - 4 || d > N - 4) throw new Error('предмет вылез за кадр: ' + name);
      const w = r - l + 1, h = d - t + 1, k = W / w, c = document.createElement('canvas'); c.width = W; c.height = Math.round(h * k);
      // Уменьшаем в два приёма: одним шагом края рваные
      const m = document.createElement('canvas'); m.width = Math.round(w / 2); m.height = Math.round(h / 2); const q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, l, t, w, h, 0, 0, m.width, m.height);
      const o = c.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(m, 0, 0, c.width, c.height);
      return [c.toDataURL('image/webp', .92), c.width, c.height];
    }, [name, WHAT[name]]);
    const buf = Buffer.from(data[0].split(',')[1], 'base64'); if (!data[0].startsWith('data:image/webp') || buf.length < 3000) throw new Error('пустой снимок ' + name);
    fs.writeFileSync(path.join(OUT, name + '.webp'), buf); console.log(name + '.webp', data[1] + '×' + data[2], Math.round(buf.length / 1024), 'КБ');
  }
  await b.close(); srv.close();
})().catch(e => { console.error('СБОЙ', e.message); process.exit(1); });
