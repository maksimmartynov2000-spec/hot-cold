// Портреты соперников Приключения — снимки объёмных моделей (сделан 141: первые десять миров, боссы всех пятидесяти и № 176).
//   node tools/toys/portraits.js [номера…]   → icons/adv-NN.webp, 384×384
// Модели — игровые, icons/pets/*.bin, или свои, из foes/: они нужны только здесь, сначала python3 tools/toys/build.py 7. У дракона и креветки в Приключении не питомцы, а родня: босс
// «Огненный дракон» и «Креветка Щелчок». Их моделей в игре нет, сначала: python3 tools/toys/build.py boss snap
// Нужен playwright. Портрет лежит в круге, поэтому низ срезан дугой, как у остальных соперников
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../..'), OUT = process.env.OUT || path.join(ROOT, 'icons');
const SIZE = 384;
// Лапа: куда тянется кисть (x — в сторону), куда смотрят пальцы и ладонь — как both() в js/toy.js
const hand = (S, x, y, z, f, p, w, r) => { const o = { [S + 'X']: x, [S + 'Y']: y, [S + 'Z']: z, [S + 'r']: r || 0 }; if (w !== undefined) o[S + 'w'] = w; return o; };
// s — эмоция, act — трюк и его секунда, p — поправки к позе, z — крупность, x и y — сдвиг в долях картинки, glow — свечение: где, радиус, цвет; back — такое же за спиной; dome — стеклянный купол
const hold = (x, y, z, d) => ({ ...hand('R', x, y, z, [-1, 0, -.15], [1, -.35, -.3], 0, d || 0), ...hand('L', x, y, z, [-1, 0, -.15], [1, -.35, -.3], 0, d || 0) });   // держит что-то перед собой двумя лапами
// Кого здесь нет, у того поза и кадр лежат в самой модели: meta.shot, см. finish() в foes/zoo.py
const WHO = {
  1: { s: 'idle', p: { ...hold(.17, .68, .58), hdY: -13, hdZ: 3, gx: .25, mouth: 1, cheek: .7, blush: .7, lid: 1 }, z: 1.50, x: 0, y: -.43 },
  2: { s: 'idle', p: { ...hold(.17, .66, .57), mouth: 1, cheek: .6, blush: .6, lid: 1 }, z: 1.31, x: .045, y: -.42 },
  3: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .78, hdZ: 5, hdY: -9, gx: .45, brow: .3, browT: -9, ...hand('R', .60, .30, .22), ...hand('L', .60, .30, .22) }, z: 1.50, x: 0, y: -.40 },
  4: { s: 'happy', p: { ...hold(.15, .66, .58), open: .6, mouth: 1, cheek: .7, hdZ: -5 }, z: 1.38, x: -.015, y: -.47 },
  6: { s: 'idle', p: { ...hold(.175, .76, .52), mouth: .5, cheek: .3, blush: .9, lid: 1, brow: .9, browT: 14, hdX: 3, hdZ: 6 }, z: 1.25, x: .035, y: -.46 },
  7: { s: 'idle', p: { mouth: 1, cheek: .6, lid: .78, hdZ: -5, hdY: 9, gx: -.35, brow: .4, browT: -8, ...hand('R', .20, .66, .54, [-1, 0, -.2], [1, -.3, -.3]), ...hand('L', .22, .64, .54, [-1, 0, -.2], [1, -.3, -.3]) }, z: 1.29, x: .055, y: -.36 },
  8: { s: 'idle', p: { mouth: 1, cheek: .6, lid: .60, low: .1, hdZ: 6, brow: .4, browT: 4, ...hand('R', .42, .62, .60, [-1, 0, -.1]), ...hand('L', .13, .62, .64, [-1, 0, -.1]) }, z: 1.46, x: 0, y: -.38 },
  10: { s: 'idle', p: { mouth: .5, lid: .95, cheek: .3, blush: .8, gx: .2, brow: .3, ...hand('R', .58, .74, .47, [0, 0, 1], [1, -.4, -.2]), ...hand('L', .60, .40, .20) }, z: 1.18, x: -.02, y: -.48, glow: [.742, .622, .20, '255,236,170'] },
  60: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .84, hdY: 7, hdZ: -4, gx: -.2, brow: .2, browT: -8, ...hand('R', .60, .34, .22), ...hand('L', .60, .34, .22) }, z: 1.4, x: .085, y: -0.35 },
  80: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .84, brow: .3, ...hand('R', .60, .30, .22), ...hand('L', .60, .30, .22) }, z: 1.68, x: 0, y: -0.47 },
  130: { s: 'happy', p: { open: .45, mouth: 1, cheek: .6, brow: -.2, browT: -14, lid: .88, hdZ: 3, ...hand('R', .60, .34, .22), ...hand('L', .60, .34, .22) }, z: 1.3, x: -.02, y: -0.44 },
  150: { s: 'idle', p: { mouth: 1, cheek: .7, lid: .92, brow: .2 }, z: 1.36, x: 0, y: -0.46 },
  160: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .86, brow: .5, hdZ: 3, hdY: -5 }, z: 1.46, x: 0, y: -0.48 },
  280: { s: 'idle', p: { mouth: .9, cheek: .5, lid: .88, hdZ: 4, hdY: -6, gx: .2, brow: .2, browT: -6, ...hand('R', .60, .32, .22), ...hand('L', .60, .32, .22) }, z: 1.29, x: -.09, y: -0.34 },
  370: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .72, lidT: .16, brow: -.4, browT: -16, hdZ: -3, gx: -.2 }, z: 1.63, x: -.01, y: -0.4 },
  430: { s: 'idle', p: { mouth: .8, cheek: .4, lid: .84, brow: -.1, browT: -10 }, z: 1.14, x: 0, y: -.42 },
  20: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .84, brow: .1, browT: -12, ...hand('R', .62, .40, .30), ...hand('L', .62, .40, .30) }, z: 1.26, x: 0, y: -.45 },
  70: { s: 'idle', p: { mouth: .9, cheek: .4, lid: .86, brow: .1, browT: -12, ...hand('R', .64, .36, .26), ...hand('L', .64, .36, .26) }, z: 1.30, x: 0, y: -.44 },
  190: { s: 'idle', p: { mouth: 1, cheek: .6, lid: .84, brow: .4, ...hold(.12, .56, .62) }, z: 1.36, x: 0, y: -.42 },
  200: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .88, brow: .3, hdZ: 3, ...hand('R', .62, .36, .24), ...hand('L', .62, .36, .24) }, z: 1.36, x: 0, y: -.42 },
  240: { s: 'idle', p: { mouth: 0, cheek: .4, lid: .86, brow: .4, ...hand('R', .64, .34, .22), ...hand('L', .64, .34, .22) }, z: 1.16, x: 0, y: -.42 },
  300: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .86, brow: .1, browT: -10, ...hand('R', .60, .36, .26), ...hand('L', .36, .45, .56, [0, -.2, 1], [0, 1, .1], 0, 0) }, z: 1.3, x: 0, y: -0.39 },
  310: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .84, brow: .4 }, z: 1.08, x: 0, y: -0.39 },
  360: { s: 'happy', p: { open: .55, mouth: 1, cheek: .8, brow: .5, lid: .96, hdZ: -4, ...hand('R', .84, 1.16, .34, [0, .1, 1], [-.2, -.3, .9]), ...hand('L', .62, .40, .24) }, z: 1.27, x: -.06, y: -0.14 },
  390: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .80, brow: .1, browT: -10, hdZ: -3, ...hand('R', .64, .34, .22), ...hand('L', .64, .34, .22) }, z: 1.34, x: 0, y: -0.49 },
  90: { s: 'idle', p: { lid: .80, brow: -.2, browT: -14, hdY: 14, hdZ: 3 }, z: 1.46, x: 0, y: -0.42 },
  100: { s: 'idle', p: { lid: .80, brow: -.3, browT: -14 }, z: 1.14, x: 0, y: -0.17 },
  320: { s: 'idle', p: { lid: .84, brow: 0, browT: -8 }, z: 1.22, x: 0, y: -.52 },
  420: { s: 'idle', p: { lid: .86, brow: .4, browT: 4, hdZ: 3 }, z: 1.34, x: .01, y: -0.32 },
  440: { s: 'idle', p: { lid: .74, brow: -.4, browT: -14, hdY: -10 }, z: 1.28, x: 0, y: -.48 },
  120: { s: 'happy', p: { open: .35, mouth: 1, cheek: .5, lid: .88, brow: .1, browT: -10, hdY: -12, ...hand('R', .34, .62, .44, [-.3, -.5, .8]), ...hand('L', .34, .62, .44, [-.3, -.5, .8]) }, z: 1.56, x: 0, y: -0.54 },
  170: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .78, brow: -.4, browT: -18, hdY: -6, ...hand('R', .60, .34, .24), ...hand('L', .60, .34, .24) }, z: 1.12, x: 0, y: -0.26 },
  210: { s: 'happy', p: { open: .35, mouth: 1, cheek: .4, lid: .78, brow: .1, browT: -12, hdY: 10, hdX: -4, ...hand('R', .62, .34, .24), ...hand('L', .62, .34, .24) }, z: 1.56, x: 0, y: -0.4 },
  250: { s: 'happy', p: { open: .35, mouth: 1, cheek: .7, blush: .9, brow: .5, hdZ: 4, hdY: -5, ...hand('R', .60, .34, .24), ...hand('L', .60, .34, .24) }, z: 1.13, x: 0, y: -0.32 },
  380: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .72, brow: .4, browT: 6, hdZ: -4, hdY: -6, ...hand('R', .62, .24, .36), ...hand('L', .62, .24, .36) }, z: 1.3, x: 0, y: -0.05 },
  410: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .70, brow: 0, browT: -14, hdY: -10, ...hand('R', .62, .34, .24), ...hand('L', .62, .34, .24) }, z: 1.63, x: 0, y: -0.47 },
  450: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .82, brow: .1, browT: -12, hdY: -8, hdZ: -3 }, z: 1.59, x: -.03, y: -0.41 },
  460: { s: 'idle', p: { mouth: 1, cheek: .4, lid: .76, brow: .2, browT: -4, hdY: 8, ...hand('R', .62, .34, .24), ...hand('L', .62, .34, .24) }, z: 1.56, x: 0, y: -0.38 },
  470: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .84, brow: .3, hdZ: 4 }, z: 1.46, x: -.02, y: -0.39 },
  490: { s: 'happy', p: { open: .8, mouth: 1, cheek: .5, brow: .4, browT: -14, pupil: .5, hdZ: 4, ...hand('L', .60, .96, .42, [0, .8, .5], [.2, -.4, .9]), ...hand('R', .54, .34, .30) }, z: 1.41, x: -.03, y: -0.36 },
  500: { s: 'idle', p: { mouth: .9, cheek: .4, lid: .80, brow: -.1, browT: -12, ...hold(.150, .68, .56) }, z: 1.12, x: 0, y: -0.32 },
  140: { s: 'idle', p: { mouth: 1, cheek: .3, lid: .76, brow: 0, browT: -16, hdZ: 3, gx: -.2 }, z: 1.58, x: 0, y: -0.27 },
  220: { s: 'happy', p: { open: .5, mouth: 1, cheek: .8, lid: .92, brow: .6, ...hand('R', .60, .44, .34), ...hand('L', .60, .44, .34) }, z: 1.28, x: 0, y: -0.42 },
  260: { s: 'idle', p: { mouth: .6, cheek: .5, lid: .92, brow: .3, ...hand('R', .62, .36, .24), ...hand('L', .62, .36, .24) }, z: 1.42, x: 0, y: -0.47 },
  270: { s: 'idle', p: { mouth: -.2, cheek: .1, blush: .3, lid: .66, lidT: .2, brow: -.9, browT: -20 }, z: 1.51, x: 0, y: -0.47 },
  330: { s: 'idle', p: { mouth: .6, cheek: .4, lid: .90, brow: .2, browT: -6, ...hand('L', .62, .78, .46, [0, 0, 1], [1, -.4, -.2]), ...hand('R', .64, .38, .24) }, z: 1.34, x: .03, y: -0.43 },
  350: { s: 'idle', p: { mouth: .5, cheek: .5, lid: .88, brow: .1, browT: -8, ...hand('R', .64, .74, .47, [0, 0, 1], [1, -.4, -.2]), ...hand('L', .64, .74, .47, [0, 0, 1], [1, -.4, -.2]) }, z: 1.18, x: 0, y: -0.2 },
  400: { s: 'happy', p: { open: .4, mouth: 1, cheek: .5, lid: .84, brow: -.3, browT: -18, ...hand('L', .30, .50, .62, [0, .3, 1], [1, 0, .2]), ...hand('R', .62, .42, .52, [-.6, 0, .8]) }, z: 1.39, x: -.02, y: -0.5 },
  480: { s: 'idle', p: { mouth: .5, lid: .92, cheek: .4, blush: .8, brow: .5, ...hand('L', .60, .76, .47, [0, 0, 1], [1, -.4, -.2]), ...hand('R', .62, .74, .52, [.6, .1, .8], [0, 1, .2]) }, z: 1.08, x: .02, y: -.45, glow: [.265, .47, .20, '180,240,255'] },
  30: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .92, brow: .3, hdZ: 3 }, z: 1.17, x: 0, y: -0.38 },
  50: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .95, brow: .3, hdZ: -3 }, z: 1.10, x: 0, y: -.48, dome: [.5, .50, .35] },
  110: { s: 'idle', p: { mouth: 1, cheek: .6, blush: .8, lid: .92, brow: .4, hdZ: 4, ...hand('L', .62, .66, .46, [0, 0, 1], [1, -.4, -.2]), ...hand('R', .44, .46, .40, [-.4, -.2, .8]) }, z: 1.36, x: .02, y: -0.36 },
  180: { s: 'idle', p: { mouth: .5, cheek: .3, lid: .80, brow: .1, browT: -8 }, z: 1.14, x: 0, y: -.46, back: [.5, .46, .46, '255,246,190'] },
  230: { s: 'idle', p: { mouth: 1, cheek: .5, blush: .9, lid: .92, brow: .4, hdZ: 3 }, z: 1.24, x: 0, y: -0.38 },
  290: { s: 'happy', p: { open: .4, mouth: 1, cheek: .4, lid: .96, brow: .5, hdZ: -3, ...hand('L', .66, .98, .40, [0, .9, .4], [.2, -.3, .9]), ...hand('R', .68, .34, .30) }, z: 1.39, x: 0, y: -0.33 },
  340: { s: 'idle', p: {}, z: 1.06, x: 0, y: -0.39 },
  12: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .95, brow: .3, hdZ: 3, ...hand('R', .54, .34, .30), ...hand('L', .62, .94, .40, [-.1, 1, .1], [.1, 0, 1]) }, z: 1.34, x: 0, y: -0.42 },
  14: { s: 'idle', p: { mouth: 1, cheek: .6, lid: .46, brow: .3, hdZ: -5, ...hand('L', .54, .88, .52, [.3, .5, .6], [-.6, 0, -.8]), ...hand('R', .56, .36, .28) }, z: 1.20, x: .02, y: -.46 },
  15: { s: 'happy', p: { open: .7, mouth: 1, cheek: .6, brow: .5, hdZ: 4, ...hand('L', .62, .78, .50, [0, 0, 1], [1, -.4, -.2]), ...hand('R', .34, .46, .48, [-.8, -.2, .4]) }, z: 1.35, x: 0, y: -0.28 },
  16: { s: 'idle', p: { mouth: 1, cheek: .5, lid: .90, brow: .2, browT: -4, hdZ: 4 }, z: 1.46, x: -.02, y: -0.08 },
  17: { s: 'happy', p: { open: .5, mouth: 1, cheek: .5, brow: .4, hdZ: -6, ...hand('R', .56, .40, .30), ...hand('L', .56, .40, .30) }, z: 1.49, x: 0, y: -0.42 },
  18: { s: 'idle', p: { mouth: 1, cheek: .6, brow: .4, hdZ: 4, hdY: 6 }, z: 1.34, x: 0, y: -0.32 },
  19: { s: 'happy', p: { open: .4, mouth: 1, cheek: .6, brow: .5, ...hand('R', .60, .34, .24), ...hand('L', .60, .34, .24) }, z: 1.29, x: 0, y: -0.29 },
  5: { m: 'badger', s: 'idle', act: ['own', .72], p: { hdY: 5, hdX: 3, hdZ: 4, brow: -.2, browT: -10, mouth: .5, lid: .84 }, z: 1.44, x: -.015, y: -.385 },
  9: { m: 'owl', s: 'idle', act: ['own', .55], p: { hdY: 13, hdZ: 5, hdX: 3, brow: .9, browT: 6, lid: .84 }, z: 1.42, x: .01, y: -.365 },
  11: { m: 'toucan', s: 'happy', p: { yaw: -8, hdZ: 4, open: .62, ...hand('L', .60, .52, .14, [-.92, 0, -.38], [1, 0, -.1], 0, 0) }, z: 1.27, x: -.01, y: -.32 },
  13: { m: 'cham', s: 'idle', p: { hdY: 12, hdZ: 6, lid: .62, mouth: 1, wide: .13, gx: .5, tail: 42, tip: 30, camo: ['ocean', .5, .5] }, z: 1.6, x: 0, y: -.42 },
  23: { m: 'crab', s: 'happy', p: { clL: 27, clR: 27, hdY: 8, LX: .88, RX: .88 }, z: 1.04, x: 0, y: -.01 },
  27: { m: 'penguin', s: 'idle', act: ['own', .8], p: { hdY: -6, mouth: 1, cheek: .9 }, z: 1.36, x: .02, y: -.36 },
  40: { m: 'boss', kind: 'dragon', s: 'happy', p: { ...hand('R', .62, .98, .50, [-.1, .8, .5], [.3, -.5, .9], 0, 0), ...hand('L', .62, .98, .50, [-.1, .8, .5], [.3, -.5, .9], 0, 0), open: .40, mouth: 1, wide: .20, brow: -1, browT: -24, lid: .72, lidT: .26, low: .25, pupil: .36, cheek: 0, hdX: 5, eL: 12, eR: 12, wing: 16, wtip: 10, tail: -40 }, z: 1.36, x: 0, y: -.44 },
  176: { m: 'snap', kind: 'shrimp', s: 'happy', look: 'freckled', p: { ...hand('R', .56, 1.10, .46, [0, .2, 1], [.7, -.6, .1], 0, 0), hdY: 6, brow: .2, browT: -8, open: .7 }, z: 1.07, x: -.035, y: -.135 },
};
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
  for (const n of process.argv.length > 2 ? process.argv.slice(2).map(Number) : Object.keys(WHO).map(Number)) {
    const w = Object.assign({ m: 'foe-' + n, s: 'idle' }, WHO[n]); if (w.m === 'foe-' + n) w.kind = 'foe';
    if (w.kind && !fs.existsSync(path.join(__dirname, w.m + '.bin'))) throw new Error('нет модели: python3 tools/toys/build.py ' + w.m.replace('foe-', ''));
    const data = await page.evaluate(async ([w, SIZE]) => {
      const T = w.kind ? await Toy.load(w.m, '/tools/toys/') : await Toy.open(await (await fetch('/icons/pets/' + w.m + '.bin')).arrayBuffer());
      let q = 7; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647;
      const a = Toy.actor(w.kind || w.m, w.s); a.auto = false; a.blinkAt = 99; for (let i = 0; i < 150; i++) Toy.live(a, 1 / 60);
      if (w.act) { Toy.act(a, w.act[0]); for (let i = 0; i < w.act[1] * 60; i++) Toy.live(a, 1 / 60); }
      const N = SIZE * 3, p = (() => { if (!w.p) { w.auto = T.meta.shot; w.p = w.auto.p; for (const k of ['glow', 'back', 'look']) if (w.auto[k]) w[k] = w.auto[k]; } return Object.assign(a.p, { x: 0, y: 0, yaw: 0, sweat: 0, tear: 0, tint: [1, 1, 1] }, w.p); })();
      // Кадр сам: силуэт целиком в круге, бюст срезан на высоте low, full — вся фигура посередине
      if (w.auto) {
        const V = 200, z0 = .6, C = Toy.CAM, F = C.fov * Math.PI / 180, H = z => Math.tan(F / (2 * z)), S = w.auto; Toy.render(T, p, V, { shells: 0, zoom: z0 }); const o = document.createElement('canvas'); o.width = o.height = V; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(Toy.canvas(), 0, 0, V, V, 0, 0, V, V);
        const A = g.getImageData(0, 0, V, V).data, el = Math.atan2(C.up - C.y, C.z), low = S.full ? -9 : Math.tan(Math.atan((S.low - C.up) / C.z) + el), P = []; let hi = -9, lo = 9, l = 9, r = -9;
        for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) if (A[(j * V + i) * 4 + 3] > 90) { const x = ((i + .5) / V - .5) * 2 * H(z0), y = (.5 - (j + .5) / V) * 2 * H(z0); if (y < low) continue; P.push(x, y); hi = Math.max(hi, y); lo = Math.min(lo, y); l = Math.min(l, x); r = Math.max(r, x); }
        const TY = y => Math.tan(Math.atan((y - C.up) / C.z) + el); if (S.dome) for (let a = 0; a <= 1; a += .02) P.push(S.dome[1] / C.z * Math.cos(a * Math.PI), TY(S.dome[0]) + S.dome[1] / C.z * Math.sin(a * Math.PI));
        if (S.dome) hi = Math.max(hi, TY(S.dome[0]) + S.dome[1] / C.z);
        let best = null; for (let z = S.full ? 2.2 : 1.52; z > .7 && !best; z -= .02) for (let x = -.10; x <= .101; x += .02) { const q = 2 * H(z), cy = S.full ? .5 + (hi + lo) / 2 / q : .955 + low / q; if (cy - hi / q < .035) continue; let n = 0; for (let i = 0; i < P.length; i += 2) { const X = P[i] / q + x, Y = cy - P[i + 1] / q - .5; if (Y < (S.full ? 9 : .20) ? Math.hypot(X, Y) > .507 : Math.abs(X) > .56) n++; } if (n / (P.length / 2) < .012 && (!best || n + Math.abs(x) * 40 < best.n)) best = { z, x, n: n + Math.abs(x) * 40 }; }
        const b = best || { z: .7, x: 0 }, Q2 = 2 * H(b.z); if (S.dome) w.dome = [.5 + b.x, (S.full ? .5 + (hi + lo) / 2 / Q2 : .955 + low / Q2) - TY(S.dome[0]) / Q2, S.dome[1] / C.z / Q2]; w.z = b.z * (S.k || 1); w.x = b.x + (S.x || 0); w.y = S.full ? -(hi + lo) / 2 / H(w.z) + (S.y || 0) : 1 - 2 * .955 - low / H(w.z) + (S.y || 0);
      }
      // Кадр с полями в K раз шире: сдвинутый вбок хвост или крыло не срезает край холста
      const K = 1.4, M = Math.round(N * K), fov = Toy.CAM.fov * Math.PI / 180, zoom = fov / (2 * Math.atan(K * Math.tan(fov / (2 * w.z))));
      Toy.render(T, p, M, { shells: T.furry ? 16 : 0, zoom, dy: w.y / K, look: w.look || '' });
      const half = document.createElement('canvas'); half.width = half.height = N; half.getContext('2d').drawImage(Toy.canvas(), (M - N) / 2 - w.x * N, (M - N) / 2, N, N, 0, 0, N, N);
      const c = document.createElement('canvas'); c.width = c.height = SIZE; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      g.beginPath(); if (w.auto) { g.ellipse(SIZE / 2, SIZE * .5, SIZE * .5, SIZE * .5, 0, Math.PI, Math.PI * 2); g.ellipse(SIZE / 2, SIZE * .5, SIZE * .5, SIZE * .465, 0, 0, Math.PI); } else { g.rect(0, 0, SIZE, SIZE * .62); g.ellipse(SIZE / 2, SIZE * .5, SIZE * .485, SIZE * .465, 0, 0, 7); } g.clip();
      g.drawImage(half, 0, 0, SIZE, SIZE);
      if (w.back) { const [x, y, r, k] = w.back.map(v => typeof v === 'number' ? v * SIZE : v), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${k},.8)`); q.addColorStop(.5, `rgba(${k},.45)`); q.addColorStop(1, `rgba(${k},0)`); g.globalCompositeOperation = 'destination-over'; g.fillStyle = q; g.fillRect(0, 0, SIZE, SIZE); g.globalCompositeOperation = 'source-over'; }   // сияние за спиной
      if (w.glow) { const [x, y, r, k] = w.glow.map(v => typeof v === 'number' ? v * SIZE : v), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${k},.85)`); q.addColorStop(.35, `rgba(${k},.38)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, SIZE, SIZE); }   // огонёк посоха
      if (w.dome) { const [x, y, r] = w.dome.map(v => v * SIZE), q = g.createRadialGradient(x, y, r * .5, x, y, r); q.addColorStop(0, 'rgba(200,240,255,.06)'); q.addColorStop(.85, 'rgba(205,244,255,.20)'); q.addColorStop(1, 'rgba(240,252,255,.60)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, Math.PI * .755, Math.PI * 2.245); g.closePath(); g.fill(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = r * .05; for (const [i, j] of [[1.16, 1.34], [1.40, 1.42]]) { g.beginPath(); g.arc(x, y, r * .86, Math.PI * i, Math.PI * j); g.stroke(); } }   // стеклянный купол
      return c.toDataURL('image/webp', .9);
    }, [w, SIZE]);
    const buf = Buffer.from(data.split(',')[1], 'base64'), f = 'adv-' + String(n).padStart(2, '0') + '.webp'; if (!data.startsWith('data:image/webp') || buf.length < 4000) throw new Error('пустой портрет ' + f);
    fs.writeFileSync(path.join(OUT, f), buf); console.log(f, Math.round(buf.length / 1024), 'КБ');
  }
  await b.close(); srv.close();
})().catch(e => { console.error('СБОЙ', e.message); process.exit(1); });
