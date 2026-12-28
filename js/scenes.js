// ================= ФОНЫ МИРОВ =================
// Свой фон у каждого из десяти миров Приключения, у партий с другом, у меню и у
// Испытания. Рисует код (SVG), а не картинки: несколько килобайт на все сразу, и
// на любом экране они чёткие.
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
  iceberg(x, y, h, c, d) {
    const w = h * 0.7;
    return scPath('M' + scN(x - w) + ' ' + scN(y) + 'L' + scN(x - w * 0.7) + ' ' + scN(y - h * 0.5) + 'L' + scN(x - w * 0.24) + ' ' + scN(y - h * 0.62) + 'L' + scN(x + w * 0.02) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.4) + ' ' + scN(y - h * 0.7) + 'L' + scN(x + w * 0.66) + ' ' + scN(y - h * 0.36) + 'L' + scN(x + w) + ' ' + scN(y) + 'Z', c) +
      scPath('M' + scN(x + w * 0.02) + ' ' + scN(y - h) + 'L' + scN(x + w * 0.4) + ' ' + scN(y - h * 0.7) + 'L' + scN(x + w * 0.66) + ' ' + scN(y - h * 0.36) + 'L' + scN(x + w) + ' ' + scN(y) + 'H' + scN(x + w * 0.1) + 'L' + scN(x + w * 0.2) + ' ' + scN(y - h * 0.5) + 'Z', d);
  },
  castle(x, y, h, c, d) {
    const t = (X, w, H) => scRect(X - w / 2, y - H, w, H, c) + scPath('M' + scN(X - w * 0.72) + ' ' + scN(y - H) + 'L' + scN(X) + ' ' + scN(y - H - w * 1.35) + 'L' + scN(X + w * 0.72) + ' ' + scN(y - H) + 'Z', d) +
      scRect(X - w * 0.12, y - H * 0.8, w * 0.24, w * 0.4, '#ffe08a');
    let b = '';
    for (let i = -3; i < 4; i++) b += scRect(x + i * h * 0.1 - h * 0.032, y - h * 0.47, h * 0.064, h * 0.07, c);
    return t(x - h * 0.42, h * 0.2, h * 0.52) + t(x + h * 0.42, h * 0.2, h * 0.52) + scRect(x - h * 0.4, y - h * 0.4, h * 0.8, h * 0.4, c) + b + t(x, h * 0.24, h * 0.66) +
      scPath('M' + scN(x - h * 0.09) + ' ' + scN(y) + 'V' + scN(y - h * 0.14) + 'a' + scN(h * 0.09) + ' ' + scN(h * 0.09) + ' 0 0 1 ' + scN(h * 0.18) + ' 0V' + scN(y) + 'Z', 'rgba(0,0,0,.35)');
  },
  barn(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.55) + ' ' + scN(y) + 'V' + scN(y - h * 0.5) + 'L' + scN(x - h * 0.36) + ' ' + scN(y - h * 0.84) + 'L' + scN(x) + ' ' + scN(y - h) + 'L' + scN(x + h * 0.36) + ' ' + scN(y - h * 0.84) + 'L' + scN(x + h * 0.55) + ' ' + scN(y - h * 0.5) + 'V' + scN(y) + 'Z', c) +
      scLine('M' + scN(x - h * 0.6) + ' ' + scN(y - h * 0.46) + 'L' + scN(x - h * 0.38) + ' ' + scN(y - h * 0.86) + 'L' + scN(x) + ' ' + scN(y - h * 1.03) + 'L' + scN(x + h * 0.38) + ' ' + scN(y - h * 0.86) + 'L' + scN(x + h * 0.6) + ' ' + scN(y - h * 0.46), d, h * 0.07) +
      scRect(x - h * 0.18, y - h * 0.4, h * 0.36, h * 0.4, '#fff3') + scLine('M' + scN(x - h * 0.18) + ' ' + scN(y - h * 0.4) + 'L' + scN(x + h * 0.18) + ' ' + scN(y) + 'M' + scN(x + h * 0.18) + ' ' + scN(y - h * 0.4) + 'L' + scN(x - h * 0.18) + ' ' + scN(y), '#fff', h * 0.025) +
      scRect(x - h * 0.08, y - h * 0.76, h * 0.16, h * 0.14, '#ffe08a');
  },
  planet(x, y, h, c, d) {
    const cy = y - h * 0.5, R = h * 0.36;
    return scCirc(x, cy, R, c) + scEll(x - R * 0.3, cy - R * 0.3, R * 0.3, R * 0.2, 'rgba(255,255,255,.22)') + scEll(x + R * 0.25, cy + R * 0.3, R * 0.34, R * 0.14, 'rgba(0,0,0,.13)') +
      '<ellipse cx="' + scN(x) + '" cy="' + scN(cy) + '" rx="' + scN(R * 1.7) + '" ry="' + scN(R * 0.4) + '" fill="none" stroke="' + d + '" stroke-width="' + scN(R * 0.16) + '" transform="rotate(-16 ' + scN(x) + ' ' + scN(cy) + ')" stroke-dasharray="' + scN(R * 4.6) + ' ' + scN(R * 2.2) + '" stroke-dashoffset="' + scN(R * 0.35) + '"/>';
  },
  cloud(x, y, h, c) {
    return '<g fill="' + c + '">' + scEll(x, y - h * 0.3, h * 0.9, h * 0.3) + scCirc(x - h * 0.34, y - h * 0.5, h * 0.3) + scCirc(x + h * 0.12, y - h * 0.64, h * 0.38) + scCirc(x + h * 0.52, y - h * 0.44, h * 0.24) + '</g>';
  },
  tower(x, y, h, c, d) {
    return scPath('M' + scN(x - h * 0.13) + ' ' + scN(y) + 'L' + scN(x - h * 0.1) + ' ' + scN(y - h * 0.62) + 'H' + scN(x + h * 0.1) + 'L' + scN(x + h * 0.13) + ' ' + scN(y) + 'Z', c) + scRect(x - h * 0.15, y - h * 0.68, h * 0.3, h * 0.08, c) +
      scPath('M' + scN(x - h * 0.19) + ' ' + scN(y - h * 0.67) + 'Q' + scN(x - h * 0.03) + ' ' + scN(y - h * 0.8) + ' ' + scN(x + h * 0.05) + ' ' + scN(y - h) + 'Q' + scN(x + h * 0.06) + ' ' + scN(y - h * 0.8) + ' ' + scN(x + h * 0.19) + ' ' + scN(y - h * 0.67) + 'Z', d) + scRect(x - h * 0.03, y - h * 0.5, h * 0.06, h * 0.1, '#ffe08a');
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
  // Не миры: партии с другом (ONLINE_SCENES в js/stage.js)
  castle: { sky: ['#1f3a86', '#5a7ad6', '#ffc88a', '#fff0c8'], land: ['#6fb85a', '#2f6a44'], far: ['castle', '#d8cce6', '#d9534f', 230, 1], near: ['tree', '#3f9a56', '#6b4a30', 90, 5], low: ['flower', '#ffd166', '#2f7a44', 26, 7], orb: ['#fff3c4', 0.22, 0.2], air: 'cloud' },
  garden: { sky: ['#5a4fc0', '#c38af0', '#ffc2e0', '#fff0d0'], land: ['#74c86a', '#2f7a52'], far: ['tree', '#ff9ac8', '#8a5a6a', 120, 8], near: ['flower', '#d66bff', '#3a9a56', 110, 7], low: ['flower', '#ffd166', '#3a9a56', 34, 9], orb: ['#fff3c4', 0.76, 0.2], air: 'petal' },
  bamboo: { sky: ['#1f5a5f', '#4fa88a', '#b8e8a0', '#fff6c8'], land: ['#5fae5a', '#1f5f40'], far: ['bamboo', '#6fc080', '#4f9a62', 190, 11], near: ['bamboo', '#3f9a5c', '#2a7544', 240, 6], low: ['fern', '#7fd070', '#fff', 26, 7], orb: ['#fffbe0', 0.6, 0.2], air: 'leaf' },
  peaks: { sky: ['#243f8a', '#6a8fd8', '#c0d8f6', '#ffe8d8'], land: ['#dfeaf8', '#8aa4cc'], far: ['mountain', '#6c86ba', '#ffffff', 220, 5], near: ['mountain', '#54709f', '#eaf3ff', 140, 5], low: ['fir', '#3f6a8a', '#2a3f58', 60, 7], orb: ['#fff6d8', 0.2, 0.18], air: 'snow' },
  autumn: { sky: ['#3a3f7a', '#d07a5a', '#ffc06a', '#fff0b8'], land: ['#c87a35', '#6b3a22'], far: ['tree', '#e8923a', '#6b4028', 130, 9], near: ['tree', '#d1512f', '#5a3420', 170, 4], low: ['mushroom', '#b8442f', '#fff', 26, 6], orb: ['#fff3c4', 0.24, 0.22], air: 'leaf' },
  rainbow: { sky: ['#4fa0f0', '#9ad0ff', '#ffd6ee', '#fff6d0'], land: ['#8ad868', '#3f9a5a'], far: ['cloud', '#ffffffdd', '#fff', 60, 5, 1], near: ['tree', '#ff9ac0', '#a8688a', 120, 6], low: ['flower', '#7ab8ff', '#3f9a5a', 34, 8], air: 'cloud', bow: 1 },
  savanna: { sky: ['#5a2a5e', '#d9603f', '#ffb04a', '#ffe9a0'], land: ['#d8a848', '#8a5a2a'], far: ['acacia', '#8a6a2f', '#5a3a22', 120, 6], near: ['acacia', '#5f5a26', '#3f2a1c', 170, 3], low: ['fern', '#e8c060', '#fff', 26, 9], orb: ['#fff0b0', 0.5, 0.36], air: 'dust' },
  // Меню под Новый год: ночной лес в снегу
  xmas: { sky: ['#101a4e', '#1f4a7a', '#4f9ab8', '#d8f2f0'], land: ['#f4f9ff', '#b4cdec'], far: ['fir', '#2f6f86', '#23445a', 120, 20], near: ['fir', '#1f5f58', '#2b2438', 160, 9], low: ['stone', '#ffffff', '#dfeefb', 14, 8], orb: ['#fff3c4', 0.76, 0.2], air: 'snow' },
  // Испытание по мере нагрева, тренировка и дуэль на одном телефоне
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
  const cols = { leaf: ['#ffd166', '#e8923a', '#9ad86a'], petal: ['#ffd0e6', '#ff9ac8', '#fff'], dust: ['#fff3c4'] }[kind] || [];
  let s = '';
  if (cols.length) for (let i = 0; i < 24 * k; i++) {
    const x = r() * W, y = r() * H * 0.92, a = Math.round(r() * 360), c = cols[Math.floor(r() * cols.length)];
    s += kind === 'dust' ? '<circle cx="' + scN(x) + '" cy="' + scN(y) + '" r="' + scN(0.8 + r() * 1.2) + '" fill="' + c + '" opacity=".6"/>'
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
  const body = scCirc(x, y, R, S.orb[0]);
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
