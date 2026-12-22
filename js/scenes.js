// ================= ФОНЫ МИРОВ =================
// Свой фон у каждого из 50 миров Приключения, у меню и у Испытания. Рисует код
// (SVG), а не картинки: 50 рисунков весили бы мегабайты, а здесь — несколько
// килобайт на все сразу, и на любом экране они чёткие.
//
// Фон — картинка в CSS (data:image/svg+xml), а не разметка: так он рисуется
// один раз, не перерисовывается при каждом ходе, а имена градиентов внутри
// разных фонов не путаются между собой.
//
// sceneUrl(key, 'stage')   — сцена боя: небо, даль и земля внизу;
// sceneUrl(key, 'map', w, h, dots) — фон тропы на карте; dots — кружки
// соперников [[x, y], …] от середины: деревья их обходят.

// Случайность с зерном: фон одного мира всегда одинаковый
function sceneRnd(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const scN = v => Math.round(v * 10) / 10;

// ---------- предметы ----------
// Каждый стоит на точке (x, y) — это середина его основания; h — высота, c — цвет,
// d — цвет потемнее или второй цвет, r — случайность мира
const SCENE_ART = {
  fir(x, y, h, c, d) {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const w = h * (0.13 + i * 0.07), t = y - h + i * h * 0.2, b = t + h * 0.33;
      s += 'M' + scN(x) + ' ' + scN(t) + 'Q' + scN(x + w * 0.4) + ' ' + scN(t + h * 0.2) + ' ' + scN(x + w) + ' ' + scN(b) +
        'Q' + scN(x) + ' ' + scN(b + h * 0.05) + ' ' + scN(x - w) + ' ' + scN(b) + 'Q' + scN(x - w * 0.4) + ' ' + scN(t + h * 0.2) + ' ' + scN(x) + ' ' + scN(t) + 'Z';
    }
    return scRect(x - h * 0.03, y - h * 0.1, h * 0.06, h * 0.11, d) + scPath(s, c);
  },
  tree(x, y, h, c, d) {
    return scRect(x - h * 0.045, y - h * 0.42, h * 0.09, h * 0.43, d) +
      scCirc(x - h * 0.17, y - h * 0.52, h * 0.19, c) + scCirc(x + h * 0.18, y - h * 0.54, h * 0.2, c) +
      scCirc(x, y - h * 0.74, h * 0.25, c) + scCirc(x - h * 0.08, y - h * 0.8, h * 0.09, 'rgba(255,255,255,.14)');
  },
  palm(x, y, h, c, d) {
    const tx = x + h * 0.16, ty = y - h * 0.82;
    let s = '';
    [[-0.42, 0.06], [-0.34, -0.14], [-0.1, -0.24], [0.2, -0.2], [0.4, -0.04], [0.36, 0.14]].forEach(([dx, dy]) => {
      s += 'M' + scN(tx) + ' ' + scN(ty) + 'Q' + scN(tx + dx * h * 0.5) + ' ' + scN(ty + dy * h - h * 0.1) + ' ' + scN(tx + dx * h) + ' ' + scN(ty + dy * h + h * 0.06) +
        'Q' + scN(tx + dx * h * 0.45) + ' ' + scN(ty + dy * h + h * 0.02) + ' ' + scN(tx) + ' ' + scN(ty) + 'Z';
    });
    return scPath('M' + scN(x - h * 0.04) + ' ' + scN(y) + 'Q' + scN(x + h * 0.02) + ' ' + scN(y - h * 0.45) + ' ' + scN(tx - h * 0.02) + ' ' + scN(ty) +
      'L' + scN(tx + h * 0.02) + ' ' + scN(ty) + 'Q' + scN(x + h * 0.08) + ' ' + scN(y - h * 0.4) + ' ' + scN(x + h * 0.05) + ' ' + scN(y) + 'Z', d) + scPath(s, c) +
      scCirc(tx - h * 0.03, ty + h * 0.03, h * 0.03, d) + scCirc(tx + h * 0.03, ty + h * 0.04, h * 0.03, d);
  },
  jungle(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.07) + ' ' + scN(y) + 'Q' + scN(x - h * 0.03) + ' ' + scN(y - h * 0.4) + ' ' + scN(x - h * 0.03) + ' ' + scN(y - h * 0.8) +
      'H' + scN(x + h * 0.03) + 'Q' + scN(x + h * 0.03) + ' ' + scN(y - h * 0.4) + ' ' + scN(x + h * 0.08) + ' ' + scN(y) + 'Z', d) +
      scEll(x, y - h * 0.86, h * 0.34, h * 0.13, c) + scEll(x - h * 0.2, y - h * 0.72, h * 0.2, h * 0.09, c) + scEll(x + h * 0.22, y - h * 0.68, h * 0.2, h * 0.09, c) +
      scLine('M' + scN(x - h * 0.26) + ' ' + scN(y - h * 0.66) + 'q' + scN(h * 0.04) + ' ' + scN(h * 0.16) + ' 0 ' + scN(h * 0.28), c, h * 0.018) +
      scLine('M' + scN(x + h * 0.28) + ' ' + scN(y - h * 0.62) + 'q' + scN(-h * 0.04) + ' ' + scN(h * 0.12) + ' 0 ' + scN(h * 0.22), c, h * 0.018);
  },
  acacia(x, y, h, c, d) {
    return scLine('M' + scN(x) + ' ' + scN(y) + 'Q' + scN(x + h * 0.03) + ' ' + scN(y - h * 0.4) + ' ' + scN(x - h * 0.16) + ' ' + scN(y - h * 0.72) +
      'M' + scN(x + h * 0.01) + ' ' + scN(y - h * 0.36) + 'Q' + scN(x + h * 0.1) + ' ' + scN(y - h * 0.5) + ' ' + scN(x + h * 0.22) + ' ' + scN(y - h * 0.68), d, h * 0.05) +
      scEll(x - h * 0.16, y - h * 0.78, h * 0.34, h * 0.09, c) + scEll(x + h * 0.24, y - h * 0.72, h * 0.26, h * 0.075, c) + scEll(x + h * 0.02, y - h * 0.88, h * 0.3, h * 0.08, c);
  },
  bamboo(x, y, h, c, d) {
    let s = '';
    [[-0.09, 1], [0.02, 0.84], [0.12, 0.94]].forEach(([dx, k]) => {
      const X = x + dx * h;
      s += scRect(X - h * 0.018, y - h * k, h * 0.036, h * k, c);
      for (let i = 1; i < 6; i++) s += scRect(X - h * 0.024, y - h * k * i / 6, h * 0.048, h * 0.012, d);
      s += scPath('M' + scN(X) + ' ' + scN(y - h * k * 0.8) + 'q' + scN(h * 0.1) + ' ' + scN(-h * 0.07) + ' ' + scN(h * 0.17) + ' ' + scN(h * 0.02) + 'q' + scN(-h * 0.1) + ' ' + scN(h * 0.01) + ' ' + scN(-h * 0.17) + ' ' + scN(-h * 0.02) + 'Z' +
        'M' + scN(X) + ' ' + scN(y - h * k * 0.6) + 'q' + scN(-h * 0.09) + ' ' + scN(-h * 0.07) + ' ' + scN(-h * 0.16) + ' ' + scN(h * 0.02) + 'q' + scN(h * 0.09) + ' ' + scN(h * 0.01) + ' ' + scN(h * 0.16) + ' ' + scN(-h * 0.02) + 'Z', c);
    });
    return s;
  },
  dead(x, y, h, c) {
    return scLine('M' + scN(x) + ' ' + scN(y) + 'Q' + scN(x - h * 0.05) + ' ' + scN(y - h * 0.4) + ' ' + scN(x + h * 0.02) + ' ' + scN(y - h * 0.62) + 'L' + scN(x - h * 0.12) + ' ' + scN(y - h * 0.95), c, h * 0.06) +
      scLine('M' + scN(x - h * 0.01) + ' ' + scN(y - h * 0.45) + 'Q' + scN(x + h * 0.16) + ' ' + scN(y - h * 0.55) + ' ' + scN(x + h * 0.26) + ' ' + scN(y - h * 0.82) +
        'M' + scN(x) + ' ' + scN(y - h * 0.6) + 'L' + scN(x + h * 0.1) + ' ' + scN(y - h * 0.9) + 'M' + scN(x - h * 0.02) + ' ' + scN(y - h * 0.36) + 'L' + scN(x - h * 0.22) + ' ' + scN(y - h * 0.62), c, h * 0.03);
  },
  cactus(x, y, h, c) {
    const w = h * 0.17;
    return '<g fill="none" stroke="' + c + '" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="' + scN(w) + '" d="M' + scN(x) + ' ' + scN(y) + 'V' + scN(y - h * 0.9) + '"/>' +
      '<path stroke-width="' + scN(w * 0.7) + '" d="M' + scN(x) + ' ' + scN(y - h * 0.34) + 'H' + scN(x - h * 0.24) + 'V' + scN(y - h * 0.62) + 'M' + scN(x) + ' ' + scN(y - h * 0.46) + 'H' + scN(x + h * 0.24) + 'V' + scN(y - h * 0.76) + '"/></g>';
  },
  fern(x, y, h, c) {
    let s = '';
    [-0.62, -0.36, -0.12, 0.14, 0.38, 0.62].forEach((k, i) => {
      const top = h * (i % 2 ? 1 : 0.8) * (1 - Math.abs(k) * 0.5);
      s += 'M' + scN(x) + ' ' + scN(y) + 'Q' + scN(x + k * h * 0.4) + ' ' + scN(y - top) + ' ' + scN(x + k * h) + ' ' + scN(y - top * 0.72) +
        'Q' + scN(x + k * h * 0.34) + ' ' + scN(y - top * 0.7) + ' ' + scN(x + h * 0.03) + ' ' + scN(y) + 'Z';
    });
    return scPath(s, c);
  },
  reed(x, y, h, c, d) {
    let s = '';
    [[-0.14, 0.8, -4], [0, 1, 2], [0.12, 0.72, 5]].forEach(([dx, k, b]) => {
      s += scLine('M' + scN(x + dx * h) + ' ' + scN(y) + 'q' + b + ' ' + scN(-h * k * 0.5) + ' ' + b / 2 + ' ' + scN(-h * k), c, h * 0.03) +
        '<rect x="' + scN(x + dx * h + b / 2 - h * 0.035) + '" y="' + scN(y - h * k - h * 0.06) + '" width="' + scN(h * 0.07) + '" height="' + scN(h * 0.24) + '" rx="' + scN(h * 0.035) + '" fill="' + d + '"/>';
    });
    return s;
  },
  flower(x, y, h, c, d) {
    let s = scLine('M' + scN(x) + ' ' + scN(y) + 'Q' + scN(x + h * 0.06) + ' ' + scN(y - h * 0.4) + ' ' + scN(x) + ' ' + scN(y - h * 0.7), d, h * 0.05);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += scCirc(x + Math.cos(a) * h * 0.15, y - h * 0.76 + Math.sin(a) * h * 0.15, h * 0.105, c); }
    return s + scCirc(x, y - h * 0.76, h * 0.1, '#ffe27a') +
      scPath('M' + scN(x + h * 0.03) + ' ' + scN(y - h * 0.3) + 'q' + scN(h * 0.2) + ' ' + scN(-h * 0.14) + ' ' + scN(h * 0.28) + ' ' + scN(-h * 0.02) + 'q' + scN(-h * 0.16) + ' ' + scN(h * 0.1) + ' ' + scN(-h * 0.28) + ' ' + scN(h * 0.02) + 'Z', d);
  },
  mushroom(x, y, h, c) {
    return scPath('M' + scN(x - h * 0.13) + ' ' + scN(y) + 'Q' + scN(x - h * 0.07) + ' ' + scN(y - h * 0.3) + ' ' + scN(x - h * 0.1) + ' ' + scN(y - h * 0.55) + 'H' + scN(x + h * 0.1) + 'Q' + scN(x + h * 0.07) + ' ' + scN(y - h * 0.3) + ' ' + scN(x + h * 0.13) + ' ' + scN(y) + 'Z', '#f3e3cf') +
      scPath('M' + scN(x - h * 0.42) + ' ' + scN(y - h * 0.5) + 'Q' + scN(x - h * 0.34) + ' ' + scN(y - h) + ' ' + scN(x) + ' ' + scN(y - h) + 'T' + scN(x + h * 0.42) + ' ' + scN(y - h * 0.5) + 'Q' + scN(x) + ' ' + scN(y - h * 0.4) + ' ' + scN(x - h * 0.42) + ' ' + scN(y - h * 0.5) + 'Z', c) +
      scCirc(x - h * 0.18, y - h * 0.7, h * 0.06, '#fff') + scCirc(x + h * 0.08, y - h * 0.82, h * 0.05, '#fff') + scCirc(x + h * 0.2, y - h * 0.62, h * 0.05, '#fff');
  },
  coral(x, y, h, c, d) {
    const L = (p, w, k) => scLine(p, k || c, w);
    return L('M' + scN(x) + ' ' + scN(y) + 'Q' + scN(x - h * 0.03) + ' ' + scN(y - h * 0.3) + ' ' + scN(x) + ' ' + scN(y - h * 0.9), h * 0.12) +
      L('M' + scN(x) + ' ' + scN(y - h * 0.3) + 'Q' + scN(x - h * 0.24) + ' ' + scN(y - h * 0.34) + ' ' + scN(x - h * 0.26) + ' ' + scN(y - h * 0.72) +
        'M' + scN(x) + ' ' + scN(y - h * 0.42) + 'Q' + scN(x + h * 0.24) + ' ' + scN(y - h * 0.44) + ' ' + scN(x + h * 0.25) + ' ' + scN(y - h * 0.8), h * 0.1) +
      L('M' + scN(x - h * 0.25) + ' ' + scN(y - h * 0.5) + 'Q' + scN(x - h * 0.4) + ' ' + scN(y - h * 0.52) + ' ' + scN(x - h * 0.4) + ' ' + scN(y - h * 0.64), h * 0.07, d);
  },
  weed(x, y, h, c, d) {
    let s = '';
    [[-0.16, 0.7, d], [0, 1, c], [0.15, 0.8, d]].forEach(([dx, k, col]) => {
      const X = x + dx * h, H = h * k;
      s += scLine('M' + scN(X) + ' ' + scN(y) + 'q' + scN(h * 0.09) + ' ' + scN(-H * 0.17) + ' 0 ' + scN(-H * 0.33) + 't0 ' + scN(-H * 0.33) + 't0 ' + scN(-H * 0.3), col, h * 0.07);
    });
    return s;
  },
  mountain(x, y, h, c, d) {
    const w = h * 0.86;
    return scPath('M' + scN(x - w) + ' ' + scN(y) + 'L' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + w) + ' ' + scN(y) + 'H' + scN(x + w * 0.12) + 'L' + scN(x + w * 0.2) + ' ' + scN(y - h * 0.5) + 'Z', 'rgba(0,0,0,.14)') +
      scPath('M' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.3) + ' ' + scN(y - h * 0.65) + 'L' + scN(x + w * 0.14) + ' ' + scN(y - h * 0.7) + 'L' + scN(x) + ' ' + scN(y - h * 0.6) + 'L' + scN(x - w * 0.14) + ' ' + scN(y - h * 0.7) + 'L' + scN(x - w * 0.3) + ' ' + scN(y - h * 0.65) + 'Z', d);
  },
  volcano(x, y, h, c, d) {
    const w = h * 1.05;
    return scPath('M' + scN(x - w) + ' ' + scN(y) + 'Q' + scN(x - w * 0.36) + ' ' + scN(y - h * 0.3) + ' ' + scN(x - w * 0.2) + ' ' + scN(y - h) + 'Q' + scN(x) + ' ' + scN(y - h * 0.9) + ' ' + scN(x + w * 0.2) + ' ' + scN(y - h) + 'Q' + scN(x + w * 0.36) + ' ' + scN(y - h * 0.3) + ' ' + scN(x + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(x - w * 0.2) + ' ' + scN(y - h) + 'Q' + scN(x) + ' ' + scN(y - h * 0.9) + ' ' + scN(x + w * 0.2) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.16) + ' ' + scN(y - h * 0.74) + 'Q' + scN(x + w * 0.1) + ' ' + scN(y - h * 0.62) + ' ' + scN(x + w * 0.05) + ' ' + scN(y - h * 0.8) + 'Q' + scN(x) + ' ' + scN(y - h * 0.4) + ' ' + scN(x - w * 0.06) + ' ' + scN(y - h * 0.76) + 'Q' + scN(x - w * 0.14) + ' ' + scN(y - h * 0.62) + ' ' + scN(x - w * 0.2) + ' ' + scN(y - h) + 'Z', d) +
      scCirc(x - h * 0.06, y - h * 1.12, h * 0.1, 'rgba(255,255,255,.16)') + scCirc(x + h * 0.08, y - h * 1.26, h * 0.14, 'rgba(255,255,255,.12)') + scCirc(x, y - h * 1.46, h * 0.18, 'rgba(255,255,255,.08)');
  },
  mesa(x, y, h, c, d) {
    const w = h * 0.9;
    return scPath('M' + scN(x - w) + ' ' + scN(y) + 'L' + scN(x - w * 0.66) + ' ' + scN(y - h * 0.8) + 'Q' + scN(x - w * 0.6) + ' ' + scN(y - h) + ' ' + scN(x - w * 0.4) + ' ' + scN(y - h) + 'H' + scN(x + w * 0.42) + 'Q' + scN(x + w * 0.62) + ' ' + scN(y - h) + ' ' + scN(x + w * 0.68) + ' ' + scN(y - h * 0.78) + 'L' + scN(x + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(x - w * 0.72) + ' ' + scN(y - h * 0.62) + 'H' + scN(x + w * 0.74) + 'L' + scN(x + w * 0.78) + ' ' + scN(y - h * 0.5) + 'H' + scN(x - w * 0.78) + 'ZM' + scN(x - w * 0.86) + ' ' + scN(y - h * 0.3) + 'H' + scN(x + w * 0.87) + 'L' + scN(x + w * 0.91) + ' ' + scN(y - h * 0.2) + 'H' + scN(x - w * 0.9) + 'Z', d);
  },
  pyramid(x, y, h, c, d) {
    const w = h * 0.95;
    let s = scPath('M' + scN(x - w) + ' ' + scN(y) + 'L' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + w) + ' ' + scN(y) + 'Z', c) + scPath('M' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + w) + ' ' + scN(y) + 'H' + scN(x + w * 0.2) + 'Z', d);
    for (let i = 1; i < 5; i++) s += scRect(x - w * i / 5, y - h * (1 - i / 5), w * i / 5 * 1.04, 1.4, 'rgba(0,0,0,.12)');
    return s;
  },
  iceberg(x, y, h, c, d) {
    const w = h * 0.7;
    return scPath('M' + scN(x - w) + ' ' + scN(y) + 'L' + scN(x - w * 0.7) + ' ' + scN(y - h * 0.5) + 'L' + scN(x - w * 0.24) + ' ' + scN(y - h * 0.62) + 'L' + scN(x + w * 0.02) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.4) + ' ' + scN(y - h * 0.7) + 'L' + scN(x + w * 0.66) + ' ' + scN(y - h * 0.36) + 'L' + scN(x + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(x + w * 0.02) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.4) + ' ' + scN(y - h * 0.7) + 'L' + scN(x + w * 0.66) + ' ' + scN(y - h * 0.36) + 'L' + scN(x + w) + ' ' + scN(y) + 'H' + scN(x + w * 0.1) + 'L' + scN(x + w * 0.2) + ' ' + scN(y - h * 0.5) + 'Z', d);
  },
  crystal(x, y, h, c, d) {
    const one = (X, H, w, t) => scPath('M' + scN(X - w) + ' ' + scN(y) + 'L' + scN(X - w + t) + ' ' + scN(y - H * 0.76) + 'L' + scN(X + t) + ' ' + scN(y - H) + 'L' + scN(X + w + t) + ' ' + scN(y - H * 0.76) + 'L' + scN(X + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(X + t) + ' ' + scN(y - H) + 'L' + scN(X + w + t) + ' ' + scN(y - H * 0.76) + 'L' + scN(X + w) + ' ' + scN(y) + 'H' + scN(X + w * 0.1) + 'L' + scN(X + w * 0.1 + t) + ' ' + scN(y - H * 0.7) + 'Z', d);
    return one(x - h * 0.24, h * 0.62, h * 0.1, -h * 0.1) + one(x + h * 0.24, h * 0.7, h * 0.1, h * 0.12) + one(x, h, h * 0.13, 0);
  },
  castle(x, y, h, c, d) {
    const t = (X, w, H) => scRect(X - w / 2, y - H, w, H, c) + scPath('M' + scN(X - w * 0.72) + ' ' + scN(y - H) + 'L' + scN(X) + ' ' + scN(y - H - w * 1.35) + 'L' + scN(X + w * 0.72) + ' ' + scN(y - H) + 'Z', d) +
      scRect(X - w * 0.12, y - H * 0.8, w * 0.24, w * 0.4, '#ffe08a');
    let b = '';
    for (let i = -3; i < 4; i++) b += scRect(x + i * h * 0.1 - h * 0.032, y - h * 0.47, h * 0.064, h * 0.07, c);
    return t(x - h * 0.42, h * 0.2, h * 0.52) + t(x + h * 0.42, h * 0.2, h * 0.52) + scRect(x - h * 0.4, y - h * 0.4, h * 0.8, h * 0.4, c) + b + t(x, h * 0.24, h * 0.66) +
      scPath('M' + scN(x - h * 0.09) + ' ' + scN(y) + 'V' + scN(y - h * 0.14) + 'a' + scN(h * 0.09) + ' ' + scN(h * 0.09) + ' 0 0 1 ' + scN(h * 0.18) + ' 0V' + scN(y) + 'Z', 'rgba(0,0,0,.35)');
  },
  domes(x, y, h, c, d) {
    const t = (X, w, H, col) => scRect(X - w / 2, y - H, w, H, c) +
      scPath('M' + scN(X - w * 0.34) + ' ' + scN(y - H) + 'C' + scN(X - w * 1.05) + ' ' + scN(y - H - w * 0.6) + ' ' + scN(X - w * 0.24) + ' ' + scN(y - H - w * 0.86) + ' ' + scN(X) + ' ' + scN(y - H - w * 1.4) +
        'C' + scN(X + w * 0.24) + ' ' + scN(y - H - w * 0.86) + ' ' + scN(X + w * 1.05) + ' ' + scN(y - H - w * 0.6) + ' ' + scN(X + w * 0.34) + ' ' + scN(y - H) + 'Z', col) + scRect(X - w * 0.1, y - H * 0.72, w * 0.2, w * 0.4, '#ffe08a');
    return t(x - h * 0.3, h * 0.2, h * 0.44, '#4aa3df') + t(x + h * 0.3, h * 0.2, h * 0.44, '#43b581') + t(x, h * 0.26, h * 0.62, d) + scRect(x - h * 0.4, y - h * 0.24, h * 0.8, h * 0.24, c);
  },
  torii(x, y, h, c, d) {
    return scRect(x - h * 0.34, y - h * 0.8, h * 0.08, h * 0.8, c) + scRect(x + h * 0.26, y - h * 0.8, h * 0.08, h * 0.8, c) + scRect(x - h * 0.42, y - h * 0.62, h * 0.84, h * 0.07, c) +
      scPath('M' + scN(x - h * 0.56) + ' ' + scN(y - h * 0.98) + 'Q' + scN(x) + ' ' + scN(y - h * 0.84) + ' ' + scN(x + h * 0.56) + ' ' + scN(y - h * 0.98) + 'L' + scN(x + h * 0.5) + ' ' + scN(y - h * 0.8) + 'H' + scN(x - h * 0.5) + 'Z', d);
  },
  temple(x, y, h, c, d) {
    let s = '';
    for (let i = 0; i < 5; i++) s += scRect(x - h * (0.5 - i * 0.09), y - h * (0.16 * (i + 1)), h * (1 - i * 0.18), h * 0.15, i % 2 ? d : c);
    return s + scRect(x - h * 0.1, y - h * 0.94, h * 0.2, h * 0.14, c) + scPath('M' + scN(x - h * 0.16) + ' ' + scN(y - h * 0.94) + 'L' + scN(x) + ' ' + scN(y - h * 1.08) + 'L' + scN(x + h * 0.16) + ' ' + scN(y - h * 0.94) + 'Z', d) +
      scRect(x - h * 0.07, y - h * 0.78, h * 0.14, h * 0.78, 'rgba(0,0,0,.16)');
  },
  candi(x, y, h, c, d) {
    const st = (X, H) => scPath('M' + scN(X - H * 0.24) + ' ' + scN(y) + 'V' + scN(y - H * 0.22) + 'L' + scN(X - H * 0.18) + ' ' + scN(y - H * 0.26) + 'V' + scN(y - H * 0.44) + 'L' + scN(X - H * 0.12) + ' ' + scN(y - H * 0.5) + 'V' + scN(y - H * 0.66) + 'Q' + scN(X - H * 0.04) + ' ' + scN(y - H * 0.8) + ' ' + scN(X) + ' ' + scN(y - H) +
      'Q' + scN(X + H * 0.04) + ' ' + scN(y - H * 0.8) + ' ' + scN(X + H * 0.12) + ' ' + scN(y - H * 0.66) + 'V' + scN(y - H * 0.5) + 'L' + scN(X + H * 0.18) + ' ' + scN(y - H * 0.44) + 'V' + scN(y - H * 0.26) + 'L' + scN(X + H * 0.24) + ' ' + scN(y - H * 0.22) + 'V' + scN(y) + 'Z', c);
    return st(x - h * 0.34, h * 0.62) + st(x + h * 0.34, h * 0.62) + st(x, h) + scRect(x - h * 0.06, y - h * 0.2, h * 0.12, h * 0.2, d);
  },
  column(x, y, h, c, d) {
    let s = scRect(x - h * 0.1, y - h * 0.86, h * 0.2, h * 0.8, c) + scRect(x - h * 0.15, y - h * 0.94, h * 0.3, h * 0.09, d) + scRect(x - h * 0.15, y - h * 0.07, h * 0.3, h * 0.07, d);
    for (let i = -1; i < 2; i++) s += scRect(x + i * h * 0.06 - 1, y - h * 0.84, h * 0.018, h * 0.76, 'rgba(0,0,0,.13)');
    return s;
  },
  house(x, y, h, c, d, r) {
    let s = scRect(x - h * 0.2, y - h, h * 0.4, h, c);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if (r() > 0.4) s += scRect(x - h * 0.15 + j * h * 0.115, y - h * 0.92 + i * h * 0.15, h * 0.065, h * 0.08, d);
    return s;
  },
  barn(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.55) + ' ' + scN(y) + 'V' + scN(y - h * 0.5) + 'L' + scN(x - h * 0.36) + ' ' + scN(y - h * 0.84) + 'L' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + h * 0.36) + ' ' + scN(y - h * 0.84) + 'L' + scN(x + h * 0.55) + ' ' + scN(y - h * 0.5) + 'V' + scN(y) + 'Z', c) +
      scLine('M' + scN(x - h * 0.6) + ' ' + scN(y - h * 0.46) + 'L' + scN(x - h * 0.38) + ' ' + scN(y - h * 0.86) + 'L' + scN(x) + ' ' + scN(y - h * 1.03) + 'L' + scN(x + h * 0.38) + ' ' + scN(y - h * 0.86) + 'L' + scN(x + h * 0.6) + ' ' + scN(y - h * 0.46), d, h * 0.07) +
      scRect(x - h * 0.18, y - h * 0.4, h * 0.36, h * 0.4, '#fff3') + scLine('M' + scN(x - h * 0.18) + ' ' + scN(y - h * 0.4) + 'L' + scN(x + h * 0.18) + ' ' + scN(y) + 'M' + scN(x + h * 0.18) + ' ' + scN(y - h * 0.4) + 'L' + scN(x - h * 0.18) + ' ' + scN(y), '#fff', h * 0.025) +
      scRect(x - h * 0.08, y - h * 0.76, h * 0.16, h * 0.14, '#ffe08a');
  },
  tent(x, y, h, c, d) {
    let s = scPath('M' + scN(x) + ' ' + scN(y - h) + 'Q' + scN(x + h * 0.26) + ' ' + scN(y - h * 0.6) + ' ' + scN(x + h * 0.74) + ' ' + scN(y - h * 0.42) + 'L' + scN(x + h * 0.62) + ' ' + scN(y) + 'H' + scN(x - h * 0.62) + 'L' + scN(x - h * 0.74) + ' ' + scN(y - h * 0.42) + 'Q' + scN(x - h * 0.26) + ' ' + scN(y - h * 0.6) + ' ' + scN(x) + ' ' + scN(y - h) + 'Z', c);
    [-0.5, 0, 0.5].forEach(k => { s += scPath('M' + scN(x) + ' ' + scN(y - h) + 'Q' + scN(x + (k - 0.1) * h * 0.4) + ' ' + scN(y - h * 0.6) + ' ' + scN(x + (k - 0.13) * h) + ' ' + scN(y - h * 0.44) + 'V' + scN(y) + 'H' + scN(x + (k + 0.13) * h) + 'V' + scN(y - h * 0.44) + 'Q' + scN(x + (k + 0.1) * h * 0.4) + ' ' + scN(y - h * 0.6) + ' ' + scN(x) + ' ' + scN(y - h) + 'Z', d); });
    return s + scLine('M' + scN(x) + ' ' + scN(y - h) + 'V' + scN(y - h * 1.16), '#fff', h * 0.02) + scPath('M' + scN(x) + ' ' + scN(y - h * 1.16) + 'l' + scN(h * 0.16) + ' ' + scN(h * 0.05) + 'l' + scN(-h * 0.16) + ' ' + scN(h * 0.05) + 'Z', '#ffd23f') +
      scPath('M' + scN(x - h * 0.12) + ' ' + scN(y) + 'Q' + scN(x - h * 0.05) + ' ' + scN(y - h * 0.24) + ' ' + scN(x) + ' ' + scN(y - h * 0.36) + 'Q' + scN(x + h * 0.05) + ' ' + scN(y - h * 0.24) + ' ' + scN(x + h * 0.12) + ' ' + scN(y) + 'Z', 'rgba(20,8,40,.6)');
  },
  yurt(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.7) + ' ' + scN(y) + 'V' + scN(y - h * 0.45) + 'Q' + scN(x - h * 0.4) + ' ' + scN(y - h * 0.92) + ' ' + scN(x) + ' ' + scN(y - h) + 'Q' + scN(x + h * 0.4) + ' ' + scN(y - h * 0.92) + ' ' + scN(x + h * 0.7) + ' ' + scN(y - h * 0.45) + 'V' + scN(y) + 'Z', c) +
      scRect(x - h * 0.7, y - h * 0.5, h * 1.4, h * 0.1, d) + scRect(x - h * 0.14, y - h * 0.38, h * 0.28, h * 0.38, d) + scRect(x - h * 0.7, y - h * 0.08, h * 1.4, h * 0.05, d);
  },
  factory(x, y, h, c, d, r) {
    let s = scRect(x - h * 0.5, y - h * 0.5, h, h * 0.5, c) + scRect(x - h * 0.4, y - h, h * 0.13, h * 0.6, c) + scRect(x - h * 0.16, y - h * 0.84, h * 0.13, h * 0.5, c) +
      scRect(x - h * 0.42, y - h, h * 0.17, h * 0.05, d) + scRect(x - h * 0.18, y - h * 0.84, h * 0.17, h * 0.05, d);
    for (let i = 0; i < 4; i++) s += scRect(x - h * 0.4 + i * h * 0.22, y - h * 0.34, h * 0.12, h * 0.12, r() > 0.3 ? '#7ef0ff' : '#ffd23f');
    return s + scCirc(x - h * 0.33, y - h * 1.12, h * 0.08, 'rgba(255,255,255,.18)') + scCirc(x - h * 0.24, y - h * 1.26, h * 0.11, 'rgba(255,255,255,.12)');
  },
  gear(x, y, h, c, d) {
    let s = '';
    const R = h * 0.32, cy = y - h * 0.44;
    for (let i = 0; i < 8; i++) s += '<rect x="' + scN(x - h * 0.07) + '" y="' + scN(cy - R * 1.36) + '" width="' + scN(h * 0.14) + '" height="' + scN(R * 0.6) + '" rx="2" fill="' + c + '" transform="rotate(' + i * 45 + ' ' + scN(x) + ' ' + scN(cy) + ')"/>';
    return s + scCirc(x, cy, R, c) + scCirc(x, cy, R * 0.45, d);
  },
  ship(x, y, h, c, d) {
    return scRect(x - h * 0.015, y - h, h * 0.03, h * 0.82, d) + scPath('M' + scN(x - h * 0.3) + ' ' + scN(y - h * 0.86) + 'H' + scN(x + h * 0.3) + 'Q' + scN(x + h * 0.38) + ' ' + scN(y - h * 0.6) + ' ' + scN(x + h * 0.3) + ' ' + scN(y - h * 0.38) + 'H' + scN(x - h * 0.3) + 'Q' + scN(x - h * 0.22) + ' ' + scN(y - h * 0.6) + ' ' + scN(x - h * 0.3) + ' ' + scN(y - h * 0.86) + 'Z', '#f6ecd6') +
      scPath('M' + scN(x) + ' ' + scN(y - h) + 'l' + scN(h * 0.2) + ' ' + scN(h * 0.05) + 'l' + scN(-h * 0.2) + ' ' + scN(h * 0.06) + 'Z', '#1c1430') + scCirc(x + h * 0.02, y - h * 0.62, h * 0.08, '#d9ccb0') +
      scPath('M' + scN(x - h * 0.56) + ' ' + scN(y - h * 0.26) + 'H' + scN(x + h * 0.6) + 'L' + scN(x + h * 0.4) + ' ' + scN(y) + 'H' + scN(x - h * 0.38) + 'Z', c) + scRect(x - h * 0.54, y - h * 0.26, h * 1.12, h * 0.05, d);
  },
  pumpkin(x, y, h, c, d) {
    return scEll(x - h * 0.24, y - h * 0.38, h * 0.26, h * 0.38, d) + scEll(x + h * 0.24, y - h * 0.38, h * 0.26, h * 0.38, d) + scEll(x, y - h * 0.4, h * 0.28, h * 0.4, c) + scRect(x - h * 0.04, y - h * 0.94, h * 0.08, h * 0.18, '#5b8c3a') +
      scPath('M' + scN(x - h * 0.24) + ' ' + scN(y - h * 0.46) + 'l' + scN(h * 0.08) + ' ' + scN(-h * 0.14) + 'l' + scN(h * 0.08) + ' ' + scN(h * 0.14) + 'ZM' + scN(x + h * 0.08) + ' ' + scN(y - h * 0.46) + 'l' + scN(h * 0.08) + ' ' + scN(-h * 0.14) + 'l' + scN(h * 0.08) + ' ' + scN(h * 0.14) + 'ZM' + scN(x - h * 0.24) + ' ' + scN(y - h * 0.32) + 'H' + scN(x + h * 0.24) + 'L' + scN(x) + ' ' + scN(y - h * 0.14) + 'Z', '#ffe27a');
  },
  grave(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.3) + ' ' + scN(y) + 'V' + scN(y - h * 0.6) + 'a' + scN(h * 0.3) + ' ' + scN(h * 0.34) + ' 0 0 1 ' + scN(h * 0.6) + ' 0V' + scN(y) + 'Z', c) + scRect(x - h * 0.03, y - h * 0.74, h * 0.06, h * 0.34, d) + scRect(x - h * 0.12, y - h * 0.62, h * 0.24, h * 0.06, d);
  },
  clock(x, y, h, c, d) {
    const cy = y - h * 0.74;
    return scRect(x - h * 0.17, y - h * 0.8, h * 0.34, h * 0.8, c) + scPath('M' + scN(x - h * 0.24) + ' ' + scN(y - h * 0.96) + 'L' + scN(x) + ' ' + scN(y - h * 1.24) + 'L' + scN(x + h * 0.24) + ' ' + scN(y - h * 0.96) + 'Z', d) + scRect(x - h * 0.2, y - h * 0.98, h * 0.4, h * 0.46, c) +
      scCirc(x, cy, h * 0.16, '#fff6da') + scLine('M' + scN(x) + ' ' + scN(cy) + 'V' + scN(cy - h * 0.11) + 'M' + scN(x) + ' ' + scN(cy) + 'L' + scN(x + h * 0.08) + ' ' + scN(cy + h * 0.03), '#3a2a50', h * 0.022);
  },
  lamp(x, y, h, c, d) {
    return scCirc(x, y - h * 0.9, h * 0.34, 'rgba(255,224,130,.16)') + scRect(x - h * 0.02, y - h * 0.8, h * 0.04, h * 0.8, c) + scPath('M' + scN(x - h * 0.08) + ' ' + scN(y - h * 0.8) + 'L' + scN(x - h * 0.11) + ' ' + scN(y - h * 0.98) + 'H' + scN(x + h * 0.11) + 'L' + scN(x + h * 0.08) + ' ' + scN(y - h * 0.8) + 'Z', d) + scRect(x - h * 0.06, y - h * 0.02, h * 0.12, h * 0.02, c);
  },
  flood(x, y, h, c, d) {
    let s = scPath('M' + scN(x - h * 0.04) + ' ' + scN(y - h * 0.86) + 'L' + scN(x - h * 0.5) + ' ' + scN(y) + 'H' + scN(x + h * 0.5) + 'L' + scN(x + h * 0.04) + ' ' + scN(y - h * 0.86) + 'Z', 'rgba(255,255,220,.08)') + scRect(x - h * 0.02, y - h * 0.8, h * 0.04, h * 0.8, c) + scRect(x - h * 0.2, y - h, h * 0.4, h * 0.22, c);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += scCirc(x - h * 0.14 + i * h * 0.094, y - h * 0.945 + j * h * 0.1, h * 0.034, d);
    return s;
  },
  stand(x, y, h, c, d, r) {
    let s = scPath('M' + scN(x - h * 1.3) + ' ' + scN(y) + 'L' + scN(x - h * 1.1) + ' ' + scN(y - h * 0.8) + 'Q' + scN(x) + ' ' + scN(y - h) + ' ' + scN(x + h * 1.1) + ' ' + scN(y - h * 0.8) + 'L' + scN(x + h * 1.3) + ' ' + scN(y) + 'Z', c);
    const cols = ['#ff6b6b', '#ffd166', '#6ee7b7', '#7dd3fc', '#fff'];
    for (let i = 0; i < 46; i++) s += scCirc(x - h * 1.05 + r() * h * 2.1, y - h * (0.12 + r() * 0.62), h * 0.035, cols[Math.floor(r() * 5)]);
    return s;
  },
  ufo(x, y, h, c, d) {
    const cy = y - h * 0.8;
    return scPath('M' + scN(x - h * 0.16) + ' ' + scN(cy) + 'L' + scN(x - h * 0.4) + ' ' + scN(y) + 'H' + scN(x + h * 0.4) + 'L' + scN(x + h * 0.16) + ' ' + scN(cy) + 'Z', 'rgba(150,255,190,.16)') +
      scEll(x, cy - h * 0.09, h * 0.2, h * 0.19, '#bff5ff') + scEll(x, cy, h * 0.46, h * 0.13, c) + scEll(x, cy + h * 0.03, h * 0.3, h * 0.05, d) + [-0.3, -0.1, 0.1, 0.3].map(k => scCirc(x + k * h, cy + h * 0.01, h * 0.026, '#fff7b0')).join('');
  },
  planet(x, y, h, c, d) {
    const cy = y - h * 0.5, R = h * 0.36;
    return scCirc(x, cy, R, c) + scEll(x - R * 0.3, cy - R * 0.3, R * 0.3, R * 0.2, 'rgba(255,255,255,.22)') + scEll(x + R * 0.25, cy + R * 0.3, R * 0.34, R * 0.14, 'rgba(0,0,0,.13)') +
      '<ellipse cx="' + scN(x) + '" cy="' + scN(cy) + '" rx="' + scN(R * 1.7) + '" ry="' + scN(R * 0.4) + '" fill="none" stroke="' + d + '" stroke-width="' + scN(R * 0.16) + '" transform="rotate(-16 ' + scN(x) + ' ' + scN(cy) + ')" stroke-dasharray="' + scN(R * 4.6) + ' ' + scN(R * 2.2) + '" stroke-dashoffset="' + scN(R * 0.35) + '"/>';
  },
  cloud(x, y, h, c) {
    return '<g fill="' + c + '">' + scEll(x, y - h * 0.3, h * 0.9, h * 0.3) + scCirc(x - h * 0.34, y - h * 0.5, h * 0.3) + scCirc(x + h * 0.12, y - h * 0.64, h * 0.38) + scCirc(x + h * 0.52, y - h * 0.44, h * 0.24) + '</g>';
  },
  balloon(x, y, h, c, d) {
    return scPath('M' + scN(x) + ' ' + scN(y - h) + 'C' + scN(x + h * 0.52) + ' ' + scN(y - h) + ' ' + scN(x + h * 0.4) + ' ' + scN(y - h * 0.5) + ' ' + scN(x + h * 0.08) + ' ' + scN(y - h * 0.26) + 'H' + scN(x - h * 0.08) + 'C' + scN(x - h * 0.4) + ' ' + scN(y - h * 0.5) + ' ' + scN(x - h * 0.52) + ' ' + scN(y - h) + ' ' + scN(x) + ' ' + scN(y - h) + 'Z', c) +
      scPath('M' + scN(x) + ' ' + scN(y - h) + 'C' + scN(x + h * 0.2) + ' ' + scN(y - h) + ' ' + scN(x + h * 0.16) + ' ' + scN(y - h * 0.5) + ' ' + scN(x + h * 0.03) + ' ' + scN(y - h * 0.26) + 'H' + scN(x - h * 0.03) + 'C' + scN(x - h * 0.16) + ' ' + scN(y - h * 0.5) + ' ' + scN(x - h * 0.2) + ' ' + scN(y - h) + ' ' + scN(x) + ' ' + scN(y - h) + 'Z', d) + scRect(x - h * 0.08, y - h * 0.15, h * 0.16, h * 0.13, '#8a5a34');
  },
  tower(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.13) + ' ' + scN(y) + 'L' + scN(x - h * 0.1) + ' ' + scN(y - h * 0.62) + 'H' + scN(x + h * 0.1) + 'L' + scN(x + h * 0.13) + ' ' + scN(y) + 'Z', c) + scRect(x - h * 0.15, y - h * 0.68, h * 0.3, h * 0.08, c) +
      scPath('M' + scN(x - h * 0.19) + ' ' + scN(y - h * 0.67) + 'Q' + scN(x - h * 0.03) + ' ' + scN(y - h * 0.8) + ' ' + scN(x + h * 0.05) + ' ' + scN(y - h) + 'Q' + scN(x + h * 0.06) + ' ' + scN(y - h * 0.8) + ' ' + scN(x + h * 0.19) + ' ' + scN(y - h * 0.67) + 'Z', d) + scRect(x - h * 0.03, y - h * 0.5, h * 0.06, h * 0.1, '#ffe08a');
  },
  books(x, y, h, c, d) {
    const cols = [c, d, '#ffd166', '#6ee7b7'];
    let s = '', Y = y;
    [0.9, 0.76, 0.84, 0.62].forEach((w, i) => { const H = h * 0.2; Y -= H; s += '<rect x="' + scN(x - h * w / 2 + (i % 2 ? h * 0.05 : 0)) + '" y="' + scN(Y) + '" width="' + scN(h * w) + '" height="' + scN(H - 1) + '" rx="3" fill="' + cols[i] + '"/>' + scRect(x - h * w / 2 + h * 0.08 + (i % 2 ? h * 0.05 : 0), Y + H * 0.3, h * 0.05, H * 0.36, 'rgba(255,255,255,.6)'); });
    return s;
  },
  stone(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.7) + ' ' + scN(y) + 'Q' + scN(x - h * 0.66) + ' ' + scN(y - h * 0.8) + ' ' + scN(x - h * 0.06) + ' ' + scN(y - h) + 'Q' + scN(x + h * 0.66) + ' ' + scN(y - h * 0.86) + ' ' + scN(x + h * 0.7) + ' ' + scN(y) + 'Z', c) + scEll(x - h * 0.2, y - h * 0.68, h * 0.22, h * 0.1, d);
  }
};
function scRect(x, y, w, h, c) { return '<rect x="' + scN(x) + '" y="' + scN(y) + '" width="' + scN(w) + '" height="' + scN(h) + '" fill="' + c + '"/>'; }
function scCirc(x, y, r, c) { return '<circle cx="' + scN(x) + '" cy="' + scN(y) + '" r="' + scN(r) + '"' + (c ? ' fill="' + c + '"' : '') + '/>'; }
function scEll(x, y, a, b, c) { return '<ellipse cx="' + scN(x) + '" cy="' + scN(y) + '" rx="' + scN(a) + '" ry="' + scN(b) + '"' + (c ? ' fill="' + c + '"' : '') + '/>'; }
function scPath(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
function scLine(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + scN(w) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

// ---------- миры ----------
// sky — небо сверху вниз; land — земля [у горизонта, внизу]; far и near — что стоит
// вдали и вблизи: [предмет, цвет, второй цвет, высота, сколько]; low — мелочь у ног;
// orb — светило [цвет, x, y]; air — что летает; trail — цвет тропы на карте
const SCENES = {
  forest: { sky: ['#141b52', '#1f5a72', '#4fb98a', '#bfe59a'], land: ['#2f8a55', '#123a3c'], far: ['fir', '#2f7d72', '#23544f', 120, 20], near: ['fir', '#1f5f58', '#2b2438', 160, 9], low: ['mushroom', '#e8574f', '#fff', 20, 4], orb: ['#fff3c4', 0.76, 0.2], air: 'fly' },
  jungle: { sky: ['#0f3d3a', '#1f7a56', '#8fcf5f', '#eaf29a'], land: ['#3f9a3f', '#14452d'], far: ['jungle', '#2f8a55', '#1f5a3c', 170, 10], near: ['jungle', '#1c6b43', '#4a3324', 220, 5], low: ['fern', '#57b84f', '#fff', 34, 8], orb: ['#fff7b8', 0.3, 0.18], air: 'leaf' },
  sea: { sky: ['#5fd4f5', '#2a9fd8', '#1b6fb8', '#164a94'], land: ['#e3c98c', '#8a7358'], far: ['weed', '#2f9d8f', '#23807a', 120, 12], near: ['coral', '#ff7a8a', '#ffb36b', 90, 7], low: ['stone', '#6f7fa8', '#8fa0c8', 22, 5], air: 'bub', under: 1 },
  fire: { sky: ['#2a0f1f', '#7a1f24', '#e0552c', '#ffc05a'], land: ['#6b2a22', '#2a1218'], far: ['volcano', '#4a1f26', '#ff7a2c', 170, 3], near: ['stone', '#3a1a20', '#5c2a2a', 46, 7], low: ['stone', '#ff8a3d', '#ffd166', 9, 8], air: 'ember' },
  space: { sky: ['#0b0a2a', '#241a5e', '#5a2f8f', '#a24fb0'], land: ['#7a6ab8', '#3a2f72'], far: ['planet', '#ff9a6b', '#ffd9a0', 120, 2, 1], near: ['mountain', '#5f529c', '#8a7cd0', 90, 5], low: ['stone', '#8d7fd0', '#b3a7ec', 18, 7], air: 'star' },
  lemurs: { sky: ['#1b4f7a', '#2fa8a8', '#8fe0b0', '#fff0a8'], land: ['#5fbf6a', '#1f6a4f'], far: ['palm', '#2f9a6a', '#7a5a3c', 130, 9], near: ['tree', '#2a8a5a', '#6b4a30', 150, 5], low: ['flower', '#ff8ac0', '#2f8a55', 34, 5], orb: ['#fff3b0', 0.78, 0.22], air: 'leaf' },
  arctic: { sky: ['#0f2456', '#235f9a', '#7cc4ea', '#e4f6ff'], land: ['#f2faff', '#a9cdea'], far: ['iceberg', '#bfe4f7', '#8fc4e6', 110, 6], near: ['iceberg', '#e6f6ff', '#b4daf0', 80, 5], low: ['stone', '#ffffff', '#d5ebfa', 16, 6], air: 'snow', aurora: 1 },
  desert: { sky: ['#3a5fae', '#f0a060', '#ffd58a', '#fff0c0'], land: ['#e8b45c', '#a86a32'], far: ['mesa', '#d08a4a', '#bb7238', 100, 3], near: ['cactus', '#3f9a5a', '#2f7a48', 90, 5], low: ['stone', '#c98a48', '#e2ad68', 16, 6], orb: ['#fffbe0', 0.7, 0.24], air: 'dust' },
  farm: { sky: ['#4fb4f0', '#8fd6fa', '#d3f0ff', '#fff8d0'], land: ['#7fcf55', '#3a8a3a'], far: ['barn', '#d9534f', '#fff', 90, 2], near: ['tree', '#4aa84a', '#7a5236', 120, 5], low: ['flower', '#fff', '#3a8a3a', 26, 9], orb: ['#fff3a0', 0.2, 0.2], air: 'cloud' },
  sky: { sky: ['#4a6fe0', '#8fa8ff', '#ffc8e6', '#fff1d8'], land: ['#ffffff', '#c8d4ff'], far: ['cloud', '#ffffffcc', '#fff', 70, 6, 1], near: ['tower', '#e6ecff', '#8f9dff', 150, 3], low: ['cloud', '#ffffff', '#fff', 26, 7], orb: ['#fff7c0', 0.8, 0.22], air: 'cloud' },
  garden: { sky: ['#5a4fc0', '#c38af0', '#ffc2e0', '#fff0d0'], land: ['#74c86a', '#2f7a52'], far: ['tree', '#ff9ac8', '#8a5a6a', 120, 8], near: ['flower', '#d66bff', '#3a9a56', 110, 7], low: ['flower', '#ffd166', '#3a9a56', 34, 9], orb: ['#fff3c4', 0.76, 0.2], air: 'petal' },
  dino: { sky: ['#2a4a5a', '#7a9a5a', '#e6c060', '#ffeeb0'], land: ['#8a9a3f', '#3f4f22'], far: ['volcano', '#5f6a48', '#ff8a4a', 170, 2], near: ['palm', '#5f8a2f', '#6b4a2c', 150, 5], low: ['fern', '#8fc04a', '#fff', 36, 8], orb: ['#fff0b8', 0.24, 0.2], air: 'dust' },
  pirate: { sky: ['#16285e', '#2f7ac0', '#7cd0e6', '#ffe6b0'], land: ['#ecce8a', '#a87a48'], far: ['ship', '#7a4a2c', '#5a3420', 150, 2], near: ['palm', '#2f9a5a', '#7a5232', 170, 4], low: ['stone', '#b8925c', '#d8b47c', 16, 6], orb: ['#fff3c4', 0.8, 0.18], air: 'cloud', water: '#2f8fc4' },
  spooky: { sky: ['#120a2e', '#3a1f66', '#8a3a7a', '#f08a4a'], land: ['#3a2a5a', '#150e2c'], far: ['castle', '#2a1c4c', '#4f3580', 220, 1], near: ['dead', '#1c1236', '#1c1236', 160, 5], low: ['pumpkin', '#ff8a2c', '#e0701c', 34, 5], orb: ['#ffe9a8', 0.74, 0.22], air: 'fly' },
  castle: { sky: ['#1f3a86', '#5a7ad6', '#ffc88a', '#fff0c8'], land: ['#6fb85a', '#2f6a44'], far: ['castle', '#d8cce6', '#d9534f', 230, 1], near: ['tree', '#3f9a56', '#6b4a30', 90, 5], low: ['flower', '#ffd166', '#2f7a44', 26, 7], orb: ['#fff3c4', 0.22, 0.2], air: 'cloud' },
  savanna: { sky: ['#5a2a5e', '#d9603f', '#ffb04a', '#ffe9a0'], land: ['#d8a848', '#8a5a2a'], far: ['acacia', '#8a6a2f', '#5a3a22', 120, 6], near: ['acacia', '#5f5a26', '#3f2a1c', 170, 3], low: ['fern', '#e8c060', '#fff', 26, 9], orb: ['#fff0b0', 0.5, 0.36], air: 'dust' },
  dragons: { sky: ['#1a1238', '#5a2456', '#d1493f', '#ffb45a'], land: ['#7a3f3a', '#2c1722'], far: ['mountain', '#5a2f48', '#ff9a5a', 190, 5], near: ['mountain', '#43203a', '#7a3a4a', 120, 5], low: ['stone', '#8a4a40', '#b8685a', 22, 7], orb: ['#ffdf9a', 0.3, 0.24], air: 'ember' },
  abyss: { sky: ['#1a5fa8', '#123f7e', '#0c2657', '#08173a'], land: ['#2f4a7a', '#0e1c40'], far: ['weed', '#1f7a8f', '#195f78', 150, 10], near: ['coral', '#8f5fe0', '#4fd0e8', 100, 7], low: ['stone', '#2f5f8f', '#4fa0c8', 20, 6], air: 'bub', under: 1 },
  bamboo: { sky: ['#1f5a5f', '#4fa88a', '#b8e8a0', '#fff6c8'], land: ['#5fae5a', '#1f5f40'], far: ['bamboo', '#6fc080', '#4f9a62', 190, 11], near: ['bamboo', '#3f9a5c', '#2a7544', 240, 6], low: ['fern', '#7fd070', '#fff', 26, 7], orb: ['#fffbe0', 0.6, 0.2], air: 'leaf' },
  ufo: { sky: ['#0a1238', '#1f2f7a', '#4a5fd0', '#8fe0c0'], land: ['#4a5a9a', '#1a2250'], far: ['ufo', '#aeb8e6', '#6b78c0', 120, 2, 1], near: ['crystal', '#6be0b0', '#3fae8a', 90, 5], low: ['stone', '#5f70b8', '#8a9ae0', 18, 7], air: 'star' },
  australia: { sky: ['#3a5aae', '#ff9a6b', '#ffc98a', '#ffefc0'], land: ['#d9743f', '#8a3a24'], far: ['mesa', '#c2502f', '#a8402a', 120, 2], near: ['acacia', '#7a8a3f', '#5a3a26', 140, 4], low: ['fern', '#c8a848', '#fff', 26, 8], orb: ['#fff3c4', 0.78, 0.2], air: 'dust' },
  circus: { sky: ['#2a1660', '#6a2f9a', '#e8559a', '#ffc27a'], land: ['#c85a8a', '#5a2458'], far: ['tent', '#e84a5f', '#fff3e0', 130, 3], near: ['balloon', '#ffb52e', '#ff6b6b', 110, 4, 1], low: ['stone', '#ffd166', '#fff0b8', 10, 9], air: 'conf' },
  crystal: { sky: ['#0f2a4a', '#1f6a8a', '#5fc8d8', '#d8fbff'], land: ['#4a8fb0', '#1a3f62'], far: ['crystal', '#6fd8ea', '#4ab4cc', 150, 7], near: ['crystal', '#b28cf0', '#8a62d0', 120, 5], low: ['crystal', '#d8fbff', '#9ce4f0', 30, 7], air: 'star' },
  mammoth: { sky: ['#2a4a8a', '#6fa0d8', '#c2e0f6', '#fff4e0'], land: ['#f0f7ff', '#9fbfe0'], far: ['mountain', '#7f9ccc', '#ffffff', 180, 5], near: ['fir', '#4f86a8', '#3a4a68', 140, 6], low: ['stone', '#c8dcf0', '#fff', 20, 6], orb: ['#fff8e0', 0.76, 0.2], air: 'snow' },
  rainbow: { sky: ['#4fa0f0', '#9ad0ff', '#ffd6ee', '#fff6d0'], land: ['#8ad868', '#3f9a5a'], far: ['cloud', '#ffffffdd', '#fff', 60, 5, 1], near: ['tree', '#ff9ac0', '#a8688a', 120, 6], low: ['flower', '#7ab8ff', '#3f9a5a', 34, 8], air: 'cloud', bow: 1 },
  swamp: { sky: ['#1a2f36', '#3f5f48', '#8a9a4a', '#d8d88a'], land: ['#5a7a3a', '#1f3322'], far: ['dead', '#3a4f36', '#3a4f36', 150, 7], near: ['reed', '#6f8f3f', '#7a4a2c', 100, 9], low: ['mushroom', '#c86ae0', '#fff', 24, 6], orb: ['#f0f0b8', 0.7, 0.2], air: 'fly', water: '#4a6f48' },
  tsardom: { sky: ['#1f2f7a', '#5f6fd0', '#ffa88a', '#ffe8b8'], land: ['#6ab05a', '#2a6a44'], far: ['domes', '#f3e4d0', '#e74c3c', 230, 1], near: ['fir', '#2f7f5a', '#5a3c2a', 100, 6], low: ['flower', '#ff6b6b', '#2f7a44', 28, 8], orb: ['#fff3c4', 0.22, 0.2], air: 'cloud' },
  peaks: { sky: ['#243f8a', '#6a8fd8', '#c0d8f6', '#ffe8d8'], land: ['#dfeaf8', '#8aa4cc'], far: ['mountain', '#6c86ba', '#ffffff', 220, 5], near: ['mountain', '#54709f', '#eaf3ff', 140, 5], low: ['fir', '#3f6a8a', '#2a3f58', 60, 7], orb: ['#fff6d8', 0.2, 0.18], air: 'snow' },
  robots: { sky: ['#1a2430', '#3f5a70', '#8fb0b8', '#ffdca0'], land: ['#7a8c98', '#35424e'], far: ['factory', '#4f6474', '#ff9a4a', 130, 3], near: ['gear', '#a8b8c0', '#5f727e', 90, 6], low: ['gear', '#ffb84a', '#5f727e', 26, 7], air: 'dust' },
  myths: { sky: ['#1f1650', '#6a3fa8', '#e08ac8', '#ffe6b8'], land: ['#8f7ac0', '#3f2f72'], far: ['column', '#e8dcf6', '#c8b4e8', 140, 7], near: ['column', '#fff6e6', '#e0cfae', 180, 3], low: ['stone', '#c8b4e8', '#fff', 18, 6], orb: ['#fff3c4', 0.74, 0.2], air: 'star' },
  autumn: { sky: ['#3a3f7a', '#d07a5a', '#ffc06a', '#fff0b8'], land: ['#c87a35', '#6b3a22'], far: ['tree', '#e8923a', '#6b4028', 130, 9], near: ['tree', '#d1512f', '#5a3420', 170, 4], low: ['mushroom', '#b8442f', '#fff', 26, 6], orb: ['#fff3c4', 0.24, 0.22], air: 'leaf' },
  pyramids: { sky: ['#2f4aa0', '#e89a5a', '#ffd48a', '#fff3c0'], land: ['#e8bd62', '#a8743a'], far: ['pyramid', '#e0aa50', '#c08a3a', 170, 3], near: ['palm', '#4f9a4f', '#8a5c34', 130, 4], low: ['stone', '#c8954a', '#e8c07a', 18, 7], orb: ['#fffbe0', 0.72, 0.2], air: 'dust' },
  atlantis: { sky: ['#5fe0d8', '#27a8a8', '#14708a', '#0f4566'], land: ['#c8d8a8', '#4f7a78'], far: ['column', '#8fd8cc', '#5fb0ac', 160, 6], near: ['weed', '#1f9a7a', '#187a64', 130, 7], low: ['coral', '#ffb36b', '#ff7a8a', 40, 6], air: 'bub', under: 1 },
  dreams: { sky: ['#1a1450', '#4a3aa8', '#a88af0', '#ffd0f0'], land: ['#c8b8ff', '#7a68d8'], far: ['cloud', '#d8ccffcc', '#fff', 70, 6, 1], near: ['cloud', '#f0e8ff', '#fff', 60, 6], low: ['cloud', '#ffffff', '#fff', 26, 7], orb: ['#fff3c4', 0.72, 0.24], air: 'star', crescent: 1 },
  forge: { sky: ['#1a0c14', '#4a1c1c', '#a83a1f', '#ff9a3a'], land: ['#5a3a34', '#221418'], far: ['tower', '#4a2c2c', '#c0392b', 170, 4], near: ['gear', '#8a5a3f', '#3a2220', 90, 5], low: ['stone', '#ff8a3d', '#ffd166', 12, 8], air: 'ember' },
  stadium: { sky: ['#14205a', '#2f4fa8', '#6fa8f0', '#c8f0ff'], land: ['#58b85a', '#2a7a40'], far: ['stand', '#3a4a8a', '#fff', 90, 2], near: ['flood', '#c8d4ee', '#fffbd0', 200, 3], low: ['stone', '#ffffff88', '#fff', 5, 6], air: 'conf' },
  detective: { sky: ['#14182c', '#2f3a5a', '#6a6a86', '#d8a878'], land: ['#5a5264', '#282434'], far: ['house', '#343c58', '#ffd98a', 170, 11], near: ['lamp', '#1c1a28', '#ffe08a', 140, 4], low: ['stone', '#6f6678', '#8d8496', 12, 6], orb: ['#fff0c0', 0.76, 0.18], air: 'dust' },
  galapagos: { sky: ['#1f6aa8', '#4fc0d0', '#b8f0e0', '#fff4c8'], land: ['#d8c88a', '#7a8a5a'], far: ['volcano', '#4f7a5a', '#8ab86a', 120, 2], near: ['cactus', '#3f9a6a', '#2f7a50', 110, 5], low: ['stone', '#6a6a60', '#8f8f80', 24, 6], orb: ['#fff8d0', 0.78, 0.2], air: 'cloud', water: '#3fb0c0' },
  wildwest: { sky: ['#5a3a6a', '#e07a4a', '#ffbe6a', '#ffeeb0'], land: ['#d08a48', '#8a4a28'], far: ['mesa', '#b85a34', '#9a4628', 150, 3], near: ['cactus', '#5a8a48', '#436a36', 130, 4], low: ['stone', '#a86a3a', '#c88a54', 18, 7], orb: ['#fff3c4', 0.3, 0.26], air: 'dust' },
  yokai: { sky: ['#1a1440', '#6a2a6a', '#e8607a', '#ffc8a0'], land: ['#7a4a78', '#2f1c40'], far: ['torii', '#d8402f', '#a82a24', 120, 3], near: ['tree', '#ff9ab8', '#5a3448', 150, 5], low: ['lamp', '#5a3448', '#ffd98a', 44, 5], orb: ['#fff0c8', 0.5, 0.24], air: 'petal' },
  indonesia: { sky: ['#1a4f8a', '#3fb0c0', '#ffd08a', '#fff2c0'], land: ['#4fb06a', '#1f6a4a'], far: ['volcano', '#3f7a7a', '#ff9a5a', 170, 1], near: ['candi', '#6b5a62', '#3a2f3c', 120, 2], low: ['palm', '#2f9a5a', '#6b4a30', 90, 6], orb: ['#fff6c8', 0.78, 0.22], air: 'leaf' },
  academy: { sky: ['#16305a', '#2f6fb0', '#8fc8f0', '#ffeec8'], land: ['#6fa8c8', '#2f5a80'], far: ['clock', '#d8c8b0', '#3f6aa0', 170, 1], near: ['books', '#4f86d8', '#e8625a', 80, 5], low: ['books', '#8a6ae0', '#4fc0a0', 26, 6], orb: ['#fff6d0', 0.22, 0.2], air: 'star' },
  temple: { sky: ['#1f3f3a', '#4f8a5a', '#c8c06a', '#fff0b0'], land: ['#8a9a55', '#3f5434'], far: ['temple', '#d0b880', '#a08a58', 230, 1], near: ['palm', '#3f8a4f', '#4a3626', 150, 4], low: ['stone', '#a89a70', '#c8bc92', 22, 6], orb: ['#fff3c4', 0.24, 0.2], air: 'leaf' },
  steppe: { sky: ['#3f7ad0', '#8fc0f0', '#dcf0e0', '#fff0b8'], land: ['#a8c84f', '#5a8a34'], far: ['yurt', '#f6ead6', '#d8604a', 60, 3], near: ['fern', '#8ab83f', '#fff', 60, 8], low: ['flower', '#ff8a5a', '#5a8a34', 24, 9], orb: ['#fffbe0', 0.76, 0.2], air: 'cloud' },
  asgard: { sky: ['#1a2a6a', '#4a6ac8', '#b0a8f0', '#ffe8b8'], land: ['#8aa8d8', '#3f5a9a'], far: ['castle', '#f0d48a', '#d8a83f', 180, 1], near: ['mountain', '#5f7ec0', '#fff', 120, 5], low: ['stone', '#c8d8f6', '#fff', 18, 6], air: 'snow', bow: 1 },
  newzealand: { sky: ['#1f4f8a', '#4fb8c8', '#b8f0d0', '#fff4d0'], land: ['#5fb868', '#1f6a50'], far: ['mountain', '#5f9ab0', '#fff', 170, 5], near: ['fern', '#3f9a5a', '#fff', 110, 7], low: ['fern', '#7fd070', '#fff', 34, 8], orb: ['#fff8d8', 0.24, 0.2], air: 'cloud' },
  amazon: { sky: ['#0a2f2a', '#14603f', '#4fa850', '#d8f08a'], land: ['#2f8a3f', '#0f3a24'], far: ['jungle', '#1f7a45', '#164a30', 200, 9], near: ['fern', '#2fa04a', '#fff', 90, 7], low: ['flower', '#ff5a8a', '#1f7a3a', 36, 6], air: 'fly' },
  magic: { sky: ['#1c0f4a', '#5a2f9a', '#b86ad8', '#ffc8f0'], land: ['#7a5ab8', '#33246a'], far: ['castle', '#8a6ac8', '#e86ab8', 160, 1], near: ['tower', '#6a4aa8', '#ffd166', 160, 4], low: ['mushroom', '#5ad0e8', '#fff', 34, 7], orb: ['#fff3c4', 0.74, 0.22], air: 'star', crescent: 1 },
  heroes: { sky: ['#1a1a4a', '#8a2f6a', '#ff5a4a', '#ffd06a'], land: ['#4a3f6a', '#1f1a38'], far: ['house', '#3a2f5c', '#ffd166', 200, 12], near: ['house', '#28204a', '#7ef0ff', 130, 9], low: ['stone', '#6a5a90', '#8d7cb8', 10, 6], orb: ['#fff0b0', 0.5, 0.34], air: 'star' },
  time: { sky: ['#14103a', '#4a3a8a', '#d89a4a', '#fff0a8'], land: ['#a88a4a', '#4a3828'], far: ['clock', '#c8a860', '#8a5a34', 190, 3], near: ['gear', '#e8c04a', '#8a6428', 100, 5], low: ['gear', '#fff0b0', '#a8843a', 28, 7], air: 'star' },
  // Меню под Новый год: ночной лес в снегу
  xmas: { sky: ['#101a4e', '#1f4a7a', '#4f9ab8', '#d8f2f0'], land: ['#f4f9ff', '#b4cdec'], far: ['fir', '#2f6f86', '#23445a', 120, 20], near: ['fir', '#1f5f58', '#2b2438', 160, 9], low: ['stone', '#ffffff', '#dfeefb', 14, 8], orb: ['#fff3c4', 0.76, 0.2], air: 'snow' },
  // Не миры: Испытание по мере нагрева, тренировка и дуэль на одном телефоне
  cold: { sky: ['#0f1c52', '#235a9a', '#6fb8e8', '#dff4ff'], land: ['#e6f4ff', '#93b8dc'], far: ['mountain', '#6c92c8', '#fff', 170, 5], near: ['fir', '#3f7a9a', '#2c4460', 130, 7], low: ['stone', '#fff', '#d0e6f8', 16, 6], orb: ['#fff', 0.76, 0.2], air: 'snow' },
  mild: { sky: ['#2f6ac0', '#6fb8f0', '#c8ecff', '#fff4c8'], land: ['#74c45f', '#2f7a4a'], far: ['tree', '#5fae5a', '#7a5236', 110, 9], near: ['tree', '#3f944a', '#6b4630', 150, 4], low: ['flower', '#fff', '#2f7a4a', 26, 8], orb: ['#fff3a0', 0.76, 0.22], air: 'cloud' },
  warm: { sky: ['#4a3a8a', '#e8805a', '#ffbe6a', '#fff0b0'], land: ['#e0a850', '#a06a34'], far: ['mesa', '#c8783f', '#b0642f', 120, 3], near: ['palm', '#5a9a4a', '#7a5232', 150, 5], low: ['stone', '#c08a4a', '#e0b070', 16, 6], orb: ['#fff3b0', 0.5, 0.34], air: 'dust' },
  hot: { sky: ['#1a0a1c', '#6a1a24', '#e8481f', '#ffc04a'], land: ['#5a2420', '#220f16'], far: ['volcano', '#421a22', '#ffb03a', 190, 3], near: ['stone', '#30141a', '#5a2828', 50, 7], low: ['stone', '#ff8a3d', '#ffe08a', 9, 9], air: 'ember' }
};
function sceneOf(key) { return SCENES[key] || SCENES.forest; }

// Что летает: неподвижная россыпь внутри картинки
function sceneAirStill(kind, r, W, H) {
  const dot = (n, col, a, b, top, bot) => {
    let s = '';
    for (let i = 0; i < n; i++) s += '<circle cx="' + scN(r() * W) + '" cy="' + scN(H * (top + r() * (bot - top))) + '" r="' + scN(a + r() * b) + '" fill="' + col + '" opacity="' + scN(0.35 + r() * 0.6) + '"/>';
    return s;
  };
  const k = Math.max(1, W / 600);
  if (kind === 'star') return dot(60 * k, '#fff', 0.6, 1.5, 0, 0.62);
  if (kind === 'snow') return dot(40 * k, '#fff', 1, 2.2, 0, 0.95);
  if (kind === 'fly') return dot(30 * k, '#fff', 0.5, 1, 0, 0.4) + dot(16 * k, '#ffef9c', 1.6, 1.4, 0.4, 0.95);
  if (kind === 'ember') return dot(34 * k, '#ffb25a', 1, 1.8, 0.1, 0.95);
  if (kind === 'bub') { let s = ''; for (let i = 0; i < 26 * k; i++) s += '<circle cx="' + scN(r() * W) + '" cy="' + scN(r() * H * 0.9) + '" r="' + scN(2 + r() * 5) + '" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.45)" stroke-width="1"/>'; return s; }
  if (kind === 'cloud') { let s = ''; for (let i = 0; i < 5 * k; i++) s += SCENE_ART.cloud(r() * W, H * (0.1 + r() * 0.36), 16 + r() * 22, 'rgba(255,255,255,.5)'); return s; }
  const cols = { leaf: ['#ffd166', '#e8923a', '#9ad86a'], petal: ['#ffd0e6', '#ff9ac8', '#fff'], conf: ['#ff6b6b', '#ffd166', '#6ee7b7', '#7dd3fc'], dust: ['#fff3c4'] }[kind] || [];
  let s = '';
  if (cols.length) for (let i = 0; i < 24 * k; i++) {
    const x = r() * W, y = r() * H * 0.92, a = Math.round(r() * 360), c = cols[Math.floor(r() * cols.length)];
    s += kind === 'dust' ? '<circle cx="' + scN(x) + '" cy="' + scN(y) + '" r="' + scN(0.8 + r() * 1.2) + '" fill="' + c + '" opacity=".6"/>'
      : kind === 'conf' ? '<rect x="' + scN(x) + '" y="' + scN(y) + '" width="6" height="4" rx="1" fill="' + c + '" opacity=".8" transform="rotate(' + a + ' ' + scN(x) + ' ' + scN(y) + ')"/>'
      : '<path d="M' + scN(x) + ' ' + scN(y) + 'q4 -5 9 0q-5 4 -9 0Z" fill="' + c + '" opacity=".85" transform="rotate(' + a + ' ' + scN(x) + ' ' + scN(y) + ')"/>';
  }
  return s;
}
function sceneSkyDefs(S) {
  return '<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">' + S.sky.map((c, i) => '<stop offset="' + [0, 0.42, 0.78, 1][i] + '" stop-color="' + c + '"/>').join('') + '</linearGradient>' +
    '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + S.land[0] + '"/><stop offset="1" stop-color="' + S.land[1] + '"/></linearGradient>' +
    '<radialGradient id="m"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="' + ((S.orb && S.orb[0]) || '#fff') + '" stop-opacity=".4"/><stop offset="1" stop-color="' + ((S.orb && S.orb[0]) || '#fff') + '" stop-opacity="0"/></radialGradient>';
}
function sceneOrb(S, W, H) {
  if (!S.orb) return '';
  const x = W * S.orb[1], y = H * S.orb[2], R = Math.min(24, H * 0.06);
  const body = S.crescent ? scPath('M' + scN(x + R * 0.5) + ' ' + scN(y - R) + 'a' + R + ' ' + R + ' 0 1 0 ' + scN(R * 0.5) + ' ' + scN(R * 1.5) + 'a' + scN(R * 0.86) + ' ' + scN(R * 0.86) + ' 0 0 1 ' + scN(-R * 0.5) + ' ' + scN(-R * 1.5) + 'Z', S.orb[0])
    : scCirc(x, y, R, S.orb[0]);
  return '<circle cx="' + scN(x) + '" cy="' + scN(y) + '" r="' + scN(R * 3.8) + '" fill="url(#m)" opacity=".75"/>' + body;
}
function sceneBow(W, H, y) {
  return '<g fill="none" stroke-width="9" opacity=".6">' + ['#ff6b6b', '#ffb35a', '#ffe66b', '#7be08a', '#6fc4ff', '#b48cff']
    .map((c, i) => '<path stroke="' + c + '" d="M' + (W * 0.08 + i * 9) + ' ' + y + 'A' + (W * 0.42 - i * 9) + ' ' + (H * 0.6 - i * 9) + ' 0 0 1 ' + (W * 0.92 - i * 9) + ' ' + y + '"/>').join('') + '</g>';
}
function sceneRays(W, H) {
  return '<g fill="#fff" opacity=".1">' + [0.08, 0.3, 0.52, 0.76].map((k, i) => '<path d="M' + scN(W * k) + ' 0h' + scN(W * 0.09) + 'L' + scN(W * (k + 0.12 + i * 0.03)) + ' ' + H + 'h' + scN(-W * 0.16) + 'Z"/>').join('') + '</g>';
}
// Ряд предметов поперёк: ровно, со сдвигом и разной высотой. [5] = 1 — висят в небе
function sceneRow(def, r, W, y, k, skip) {
  if (!def) return '';
  const [art, c, d, h, n, fly] = def, N = Math.max(1, Math.round(n * k)), gap = W / N;
  let s = '';
  for (let i = 0; i < N; i++) {
    const x = gap * (i + 0.5) + (r() - 0.5) * gap * 0.7, H = h * (0.78 + r() * 0.42), Y = fly ? y - h * (0.7 + r() * 1.1) : y + r() * 8;
    if (skip && skip(x, Y, H)) continue;
    s += SCENE_ART[art](x, Y, H, c, d, r);
  }
  return s;
}
function sceneSvg(W, H, defs, body) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMax slice"><defs>' + defs + '</defs>' + body + '</svg>';
}
// Сцена: 640×440, земля — снизу. Экран берёт середину по ширине
const SCENE_W = 640, SCENE_H = 440, SCENE_GROUND = 372;
function sceneStage(key) {
  const S = sceneOf(key), r = sceneRnd(key.length * 7919 + key.charCodeAt(0) * 131 + key.charCodeAt(1)), W = SCENE_W, H = SCENE_H, G = SCENE_GROUND;
  let b = '<rect width="' + W + '" height="' + H + '" fill="url(#s)"/>';
  if (S.under) b += sceneRays(W, H);
  if (S.aurora) b += '<g fill="none" stroke-linecap="round" opacity=".5"><path stroke="#7dffc4" stroke-width="26" d="M-20 120Q160 40 330 110T660 70" opacity=".5"/><path stroke="#8fd0ff" stroke-width="16" d="M-20 160Q200 80 360 150T660 120" opacity=".5"/></g>';
  b += sceneOrb(S, W, H);
  if (S.bow) b += sceneBow(W, H, G - 10);
  if (['cloud', 'star', 'fly'].indexOf(S.air) >= 0) b += sceneAirStill(S.air, r, W, H);
  // Даль чуть светлее воздуха: перспектива
  b += '<g opacity=".82">' + sceneRow(S.far, r, W, G - 12, 1) + '</g>';
  if (S.water) b += scRect(0, G - 26, W, 40, S.water) + scPath('M0 ' + (G - 26) + 'h' + W + 'v3H0Z', 'rgba(255,255,255,.4)');
  b += sceneRow(S.near, r, W, G + 2, 1);
  b += scPath('M0 ' + (G - 6) + 'Q' + W * 0.25 + ' ' + (G - 26) + ' ' + W * 0.5 + ' ' + (G - 8) + 'T' + W + ' ' + (G - 10) + 'V' + H + 'H0Z', 'url(#g)');
  b += sceneRow(S.low, r, W, G + 12, 1);
  if (['cloud', 'star', 'fly'].indexOf(S.air) < 0) b += sceneAirStill(S.air, r, W, H * 0.9);
  return sceneSvg(W, H, sceneSkyDefs(S), b);
}
// Карта: земля уходит вверх холмами, сверху небо. Деревья обходят тропу
function sceneMap(key, W, H, dots) {
  const S = sceneOf(key), r = sceneRnd(key.length * 104729 + key.charCodeAt(0) * 37 + key.charCodeAt(2));
  const top = 230, mix = (a, b, t) => {
    const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const skip = (x, y, h) => (dots || []).some(([dx, dy], i) => {
    const next = dots[i + 1] || [dx, dy];
    return [0, 0.5].some(t => { const px = W / 2 + dx + (next[0] - dx) * t, py = dy + (next[1] - dy) * t; return Math.abs(px - x) < 58 && y > py - 46 && y - h < py + 40; });
  });
  let b = '<rect width="' + W + '" height="' + (top + 60) + '" fill="url(#s)"/>';
  if (S.under) b += sceneRays(W, top + 60);
  if (S.orb) b += sceneOrb(S, W, top * 1.5);
  if (S.bow) b += sceneBow(W, top, top);
  if (['cloud', 'star', 'fly'].indexOf(S.air) >= 0) b += sceneAirStill(S.air, r, W, top);
  b += '<g opacity=".8">' + sceneRow(S.far, r, W, top - 6, W / 640) + '</g>';
  const rows = Math.ceil((H - top) / 74);
  for (let i = 0; i <= rows; i++) {
    const y = top + i * 74, c = mix(S.land[0], S.land[1], Math.min(1, i / rows) * 0.72), a = 14 + r() * 16;
    b += scPath('M0 ' + scN(y) + 'Q' + scN(W * 0.22) + ' ' + scN(y - a) + ' ' + W * 0.5 + ' ' + scN(y - 4) + 'T' + W + ' ' + scN(y - 8) + 'V' + (i === rows ? H : scN(y + 100)) + 'H0Z', c);
    const pick = [S.near, S.low, S.far][i % 3 === 2 ? 1 : i % 2 ? 0 : 1];
    // Летящее (планеты, шары) — только в небе; на холмах — что растёт
    const def = pick[5] ? S.low : pick;
    b += sceneRow([def[0], def[1], def[2], Math.min(120, def[3] * 0.72), Math.max(3, Math.min(8, def[4]))], r, W, y + 40, W / 640, skip);
  }
  if (['cloud', 'star', 'fly'].indexOf(S.air) < 0) b += sceneAirStill(S.air, r, W, H);
  return sceneSvg(W, H, sceneSkyDefs(S), b).replace('xMidYMax slice', 'none');
}

const sceneCache = new Map();
function sceneUrl(key, kind, w, h, dots) {
  const id = [key, kind, w, h].join('|');
  if (sceneCache.has(id)) return sceneCache.get(id);
  const svg = kind === 'map' ? sceneMap(key, w, h, dots) : sceneStage(key);
  const url = 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27') + '")';
  sceneCache.set(id, url);
  return url;
}

// ---------- живой воздух ----------
// Поверх сцены — немного движения: светлячки, снег, пузыри. Только transform и
// opacity (дёшево); у кого анимация выключена в системе, стоят на месте
function sceneAirHtml(kind, n) {
  const R = (a, b) => (a + Math.random() * (b - a)).toFixed(1);
  let s = '';
  for (let i = 0; i < (n || 12); i++) {
    s += '<i style="left:' + R(0, 100) + '%;top:' + R(kind === 'bub' || kind === 'ember' ? 30 : 0, kind === 'snow' ? 60 : 92) + '%;--z:' + R(0.6, 1.4) +
      ';animation-duration:' + R(5, 11) + 's;animation-delay:-' + R(0, 11) + 's"></i>';
  }
  return '<span class="air air-' + (kind || 'dust') + '" aria-hidden="true">' + s + '</span>';
}

// ---------- Новый год ----------
// Гирлянда и снег в меню с 15 декабря по 10 января: появляются и исчезают сами
function newYearNow(d) {
  const x = d || new Date();
  return (x.getMonth() === 11 && x.getDate() >= 15) || (x.getMonth() === 0 && x.getDate() <= 10);
}
function garlandHtml(width) {
  const c = ['#ff5a5a', '#ffd23f', '#4fd1ff', '#7ee081', '#d68bff'];
  // Провисает дугами по ~190 px: на широком экране дуг больше, а не лампочки крупнее
  const W = Math.max(320, Math.round(width || 400)), arcs = Math.max(2, Math.round(W / 190)), a = W / arcs, per = 6;
  let wire = 'M0 4', bulbs = '';
  for (let k = 0; k < arcs; k++) {
    wire += 'Q' + scN((k + 0.5) * a) + ' 34 ' + scN((k + 1) * a) + ' 4';
    for (let i = 0; i < per; i++) {
      const u = (i + 0.5) / per, x = (k + u) * a, y = 4 + 60 * u * (1 - u), col = c[(k * per + i) % 5];
      bulbs += '<g class="gl" style="animation-delay:-' + ((k * per + i) % 5) * 0.5 + 's"><circle cx="' + scN(x) + '" cy="' + scN(y + 7) + '" r="9" fill="' + col + '" opacity=".28"/><ellipse cx="' + scN(x) + '" cy="' + scN(y + 7) + '" rx="4" ry="5.6" fill="' + col + '"/></g>';
    }
  }
  return '<svg class="garland" viewBox="0 0 ' + W + ' 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + wire + '" stroke="#2f7a50" stroke-width="2.6" fill="none"/>' + bulbs + '</svg>';
}
