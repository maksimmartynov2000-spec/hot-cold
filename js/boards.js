// ================= СТИЛИ БОЯ =================
// Чем выложена нижняя половина боя: панель, числовая прямая и кнопки с цифрами.
// Шесть стилей из магазина. Цвета и движение — в shop.css (data-board), узоры
// рисует код: они приходят туда переменными --bd-… Правила игры стиль не трогает,
// а цвета ответов (синий — красный) везде одни.
// Коды лежат в базе (shop_catalog, миграция 070): не переименовывать.

const bdUrl = (w, h, body, defs) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + (defs ? '<defs>' + defs + '</defs>' : '') + body + '</svg>').replace(/'/g, '%27') + '")';
// Повторить кусочек n раз в рамке, с зерном: рисунок всегда один и тот же
function bdMany(seed, n, w, h, f) { const r = sceneRnd(seed); let s = ''; for (let i = 0; i < n; i++) s += f(scN(r() * w), scN(r() * h), r, i); return s; }
const bdTurn = (x, y, a, z, s) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + scN(a) + ') scale(' + scN(z) + ')">' + s + '</g>';
const bdFlake = c => plL([0, 60, 120, 180, 240, 300].map(a => { const q = a * Math.PI / 180, u = Math.cos(q), v = Math.sin(q), p = (d, k) => scN(u * d - v * k) + ' ' + scN(v * d + u * k); return 'M0 0L' + p(20, 0) + 'M' + p(11, 0) + 'L' + p(17, 5) + 'M' + p(11, 0) + 'L' + p(17, -5); }).join(''), c, 2);
const bdLeaf = (c, d) => plP('M0 0Q9 -13 26 -11Q22 5 0 0Z', c) + plL('M0 0Q11 -4 21 -9', d, 1.2);

// tex — узор панели (прижат к низу), edge — край панели под сценой, 640×22,
// bar — узор прямой, key — узор кнопки: у каждой цифры свой кусочек по 130 px
const BOARDS = {
  wood: {
    tex() {
      let s = ''; for (let i = 0; i < 6; i++) s += plR(0, i * 66, 640, 64, i % 2 ? '#4a2e1a' : '#432916') + plR(0, i * 66, 640, 2, '#6b4527', 0, 'opacity=".6"') + plL('M' + (i * 97 % 90) + ' ' + (i * 66 + 22) + 'q160 -10 300 2t340 -4M' + (i * 61 % 120) + ' ' + (i * 66 + 44) + 'q140 8 280 0t360 4', '#5c3a20', 2, 'opacity=".65"') + plR((i * 233 + 140) % 600, i * 66 + 2, 3, 62, '#2c190c') + plE((i * 271 + 60) % 620, i * 66 + 34, 13, 5, '#2f1b0e', 'opacity=".55"');
      return bdUrl(640, 396, s);
    },
    edge() { return bdUrl(640, 22, plP('M0 22V13Q80 8 160 12T320 11T480 12T640 13V22Z', '#6b4527') + plP('M0 13Q80 8 160 12T320 11T480 12T640 13', 'none', 'stroke="#a5713f" stroke-width="3"') + bdMany(12, 22, 640, 6, (x, y, r, i) => bdTurn(scN(i * 29 + 8), scN(12 + y * 0.6), r() * 60 - 40 - (i % 2) * 110, 0.62 + r() * 0.4, bdLeaf(['#5fae4a', '#7cc85a', '#4a9440'][i % 3], '#3a7a34')))); },
    bar() { return bdUrl(160, 16, plR(0, 0, 160, 16, '#8a5a30') + plL('M0 5q40 -3 80 0t80 0M0 11q40 3 80 0t80 0', '#6b4220', 1.6) + plE(52, 8, 6, 2.6, '#5c3818')); },
    key() { let s = ''; for (let i = 0; i < 10; i++) s += plL('M' + i * 130 + ' ' + (12 + i % 3 * 3) + 'q34 -6 66 0t66 -2M' + i * 130 + ' ' + (32 + i % 2 * 5) + 'q30 6 62 0t70 2', '#8a5628', 2, 'opacity=".55"') + (i % 3 === 1 ? plE(i * 130 + 24, 30, 9, 4, '#8a5628', 'opacity=".5"') : ''); return bdUrl(1300, 50, s); }
  },
  ice: {
    tex() { return bdUrl(640, 396, plR(0, 0, 640, 396, 'url(#g)') + bdMany(4, 16, 640, 330, (x, y, r) => bdTurn(x, y, r() * 60, 0.7 + r() * 1.5, plG('opacity="' + scN(0.1 + r() * 0.18) + '"', bdFlake('#dff6ff')))) + plP('M0 330L70 250L110 300L160 226L230 320L300 260L350 316L430 232L500 310L560 256L640 322V396H0Z', '#8fd4f4', 'opacity=".16"') + plP('M0 372Q90 344 190 366T400 362T640 356V396H0Z', '#eaf8ff', 'opacity=".22"') + plL('M160 226L172 282L150 320M430 232L418 286L442 322M70 250L78 300', '#fff', 1.6, 'opacity=".35"'), plLin('g', [[0, '#0f3660'], [1, '#0b2a4e']])); },
    edge() { return bdUrl(640, 22, plP('M0 22V12Q40 2 86 10Q130 0 180 11Q236 4 280 12Q330 0 378 10Q430 3 470 12Q526 1 570 10Q610 4 640 12V22Z', '#ffffff') + plP('M0 22V17Q60 9 120 16T260 16T400 15T540 17T640 16V22Z', '#c4e4f8')); },
    bar() { return bdUrl(160, 16, plR(0, 0, 160, 16, '#3f86b4') + plR(0, 0, 160, 6, '#8fd0ee', 0, 'opacity=".7"') + plL('M18 16L30 5L40 11M92 2L104 12L122 6', '#e4f8ff', 1.3, 'opacity=".8"')); },
    key() { let s = ''; for (let i = 0; i < 10; i++) { const x = i * 130; s += plL('M' + (x + 6 + i % 4 * 9) + ' 50L' + (x + 20 + i % 3 * 8) + ' 34L' + (x + 14 + i % 5 * 5) + ' 24M' + (x + 20 + i % 3 * 8) + ' 34L' + (x + 40 + i % 3 * 6) + ' 40', '#fff', 1.6, 'opacity=".75"') + plP('M' + (x + 62) + ' 0L' + (x + 84) + ' 0L' + (x + 58) + ' 50L' + (x + 36) + ' 50Z', '#fff', 'opacity=".28"') + plP('M' + (x + 90) + ' 0L' + (x + 97) + ' 0L' + (x + 71) + ' 50L' + (x + 64) + ' 50Z', '#fff', 'opacity=".28"'); } return bdUrl(1300, 50, s); }
  },
  candy: {
    tex() { const c = ['#ff8ac0', '#ffd96a', '#8adcff', '#a8f0b0', '#d0a8ff', '#fff']; return bdUrl(640, 396, plR(0, 0, 640, 396, 'url(#g)') + bdMany(9, 60, 640, 390, (x, y, r, i) => plR(x - 6, y - 2.4, 12, 4.8, c[i % 6], 2.4, 'opacity=".55" transform="rotate(' + scN(r() * 180) + ' ' + x + ' ' + y + ')"')) + [[70, 350, 34], [580, 330, 42], [330, 384, 28]].map(([x, y, r], k) => plG('opacity=".5"', plC(x, y, r, ['#ff8ac0', '#8adcff', '#ffd96a'][k]) + plL('M' + x + ' ' + y + [0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return 'M' + x + ' ' + y + 'Q' + scN(x + Math.cos(a) * r * 0.6) + ' ' + scN(y + Math.sin(a) * r * 0.6) + ' ' + scN(x + Math.cos(a + 0.9) * r * 0.9) + ' ' + scN(y + Math.sin(a + 0.9) * r * 0.9); }).join(''), '#fff', r * 0.17))).join(''), plLin('g', [[0, '#5f2160'], [0.5, '#6f2a6e'], [1, '#4f1a56']])); },
    edge() { return bdUrl(640, 22, plP('M0 22V9Q20 0 40 9T80 9T120 9T160 9T200 9T240 9T280 9T320 9T360 9T400 9T440 9T480 9T520 9T560 9T600 9T640 9V22Z', '#ff9acb') + plP('M0 11Q20 2 40 11M80 11Q100 2 120 11M160 11Q180 2 200 11M240 11Q260 2 280 11M320 11Q340 2 360 11M400 11Q420 2 440 11M480 11Q500 2 520 11M560 11Q580 2 600 11', 'none', 'stroke="#fff" stroke-width="2.6" opacity=".6"') + bdMany(31, 26, 640, 6, (x, y, r, i) => plR(x, scN(12 + y), 8, 3.4, ['#fff', '#ffe27a', '#8adcff', '#b0f0a8'][i % 4], 1.7, 'transform="rotate(' + scN(r() * 180) + ' ' + x + ' ' + scN(12 + y) + ')"'))); },
    bar() { return bdUrl(32, 16, plR(0, 0, 32, 16, '#b8408c') + plP('M0 16L16 0H26L10 16ZM-16 16L0 0H10L-6 16Z', '#d2609f')); },
    key() { let s = ''; for (let i = 0; i < 10; i++) { const x = i * 130; s += plR(x + 7, 4, 52 + i % 3 * 8, 8, '#fff', 4, 'opacity=".5"') + plC(x + 72 + i % 3 * 8, 8, 4, '#fff', 'opacity=".5"') + [[12, 38], [86, 34], [112, 42]].map(([u, v], k) => plR(x + u, v, 8, 3.4, ['#fff', '#ffe27a', '#fff'][k], 1.7, 'opacity=".8" transform="rotate(' + (i * 47 + k * 60) % 180 + ' ' + (x + u) + ' ' + v + ')"')).join(''); } return bdUrl(1300, 50, s); }
  },
  neon: {
    tex() { let s = ''; for (let i = -9; i <= 9; i++) s += 'M' + (320 + i * 26) + ' 210L' + (320 + i * 92) + ' 396'; [210, 220, 236, 260, 294, 340, 396].forEach(y => { s += 'M0 ' + y + 'H640'; }); return bdUrl(640, 396, plR(0, 0, 640, 396, 'url(#g)') + plC(320, 206, 120, 'url(#s)') + plL(s, '#ff3fd0', 1.6, 'opacity=".5"') + bdMany(6, 40, 640, 190, (x, y, r) => plC(x, y, scN(0.7 + r() * 1.2), r() < 0.5 ? '#7df9ff' : '#fff', 'opacity="' + scN(0.3 + r() * 0.6) + '"')), plLin('g', [[0, '#12052e'], [0.55, '#220b52'], [1, '#12052e']]) + plRad('s', [[0, '#ff3fd0', 0.4], [1, '#ff3fd0', 0]])); },
    edge() { return bdUrl(640, 22, plP('M0 22V14H640V22Z', '#12052e') + plL('M-4 14H70L82 5H150L162 14H300L312 5H420L432 14H540L552 5H600L612 14H644', '#12052e', 12) + plL('M-4 14H70L82 5H150L162 14H300L312 5H420L432 14H540L552 5H600L612 14H644', '#ff3fd0', 6, 'opacity=".35"') + plL('M-4 14H70L82 5H150L162 14H300L312 5H420L432 14H540L552 5H600L612 14H644', '#ffd0f6', 2)); },
    bar() { return bdUrl(40, 16, plR(0, 0, 40, 16, '#1a0a44') + plL('M4 13L12 3M16 13L24 3M28 13L36 3', '#3f2a9a', 2)); },
    key() { return 'none'; }
  },
  lava: {
    tex() { const rock = bdMany(18, 30, 640, 300, (x, y, r, i) => plP('M' + x + ' ' + (y + 60) + 'l' + scN(26 + r() * 30) + ' ' + scN(-12 - r() * 16) + 'l' + scN(26 + r() * 24) + ' ' + scN(14 + r() * 18) + 'l' + scN(-8 - r() * 20) + ' ' + scN(26 + r() * 16) + 'l' + scN(-40 - r() * 20) + ' ' + scN(2 + r() * 8) + 'Z', i % 2 ? '#2e171a' : '#371c1c')); const crack = 'M0 300L50 280L84 306L140 268L190 300L250 276L296 320L360 290L410 316L470 276L530 306L580 282L640 304M84 306L100 350L70 396M250 276L236 226L268 190M410 316L430 356L404 396M530 306L548 252L520 214M190 300L206 344L180 372M140 268L124 226'; return bdUrl(640, 396, plR(0, 0, 640, 396, 'url(#g)') + rock + plL(crack, '#ff4a10', 11, 'opacity=".22"') + plL(crack, '#ff6a1a', 4.4) + plL(crack, '#ffd27a', 1.6), plLin('g', [[0, '#2a1013'], [1, '#3a1512']])); },
    edge() { return bdUrl(640, 22, plP('M0 22V10Q24 1 52 9T110 8T170 11T236 7T300 10T366 6T430 11T500 7T566 10T640 9V22Z', '#ff5a14') + plP('M0 22V14Q24 6 52 14T110 13T170 15T236 12T300 14T366 11T430 15T500 12T566 14T640 13V22Z', '#ff9a2a') + plP('M0 22V19Q40 13 90 18T200 18T320 17T450 19T560 18T640 18V22Z', '#ffd86a')); },
    bar() { return bdUrl(160, 16, plR(0, 0, 160, 16, '#7a2208') + plL('M0 6q20 5 40 0t40 0t40 0t40 0', '#c8480e', 5) + plL('M0 12q20 -4 40 0t40 0t40 0t40 0', '#ff8a2a', 1.8)); },
    key() { let s = ''; for (let i = 0; i < 10; i++) { const x = i * 130, d = 'M' + (x + 4) + ' ' + (8 + i % 3 * 5) + 'L' + (x + 18) + ' ' + (14 + i % 4 * 3) + 'L' + (x + 12) + ' 30L' + (x + 26 + i % 3 * 4) + ' 44M' + (x + 96 - i % 4 * 9) + ' 50L' + (x + 90 - i % 4 * 9) + ' 36L' + (x + 104 - i % 3 * 7) + ' 24'; s += plL(d, '#ff5a14', 5, 'opacity=".4"') + plL(d, '#ffb04a', 1.8); } return bdUrl(1300, 50, s); }
  },
  space: {
    tex() { return bdUrl(640, 396, plR(0, 0, 640, 396, 'url(#g)') + plE(150, 120, 210, 120, 'url(#a)') + plE(520, 280, 220, 130, 'url(#b)') + bdMany(14, 120, 640, 396, (x, y, r) => plC(x, y, scN(0.6 + r() * 1.5), '#fff', 'opacity="' + scN(0.3 + r() * 0.7) + '"')) + plC(588, 330, 44, 'url(#p)') + plL('M530 350Q520 372 576 350T650 300', '#ffd8a8', 7, 'opacity=".75"') + plC(62, 360, 24, 'url(#q)') + plC(54, 354, 5, '#5a9ad0', 'opacity=".6"') + plC(70, 368, 3.6, '#5a9ad0', 'opacity=".6"'), plLin('g', [[0, '#180c46'], [1, '#1f0f52']]) + plRad('a', [[0, '#b04aff', 0.5], [1, '#b04aff', 0]]) + plRad('b', [[0, '#2a9aff', 0.45], [1, '#2a9aff', 0]]) + plRad('p', [[0, '#ffcf8a'], [1, '#d8607a']], 0.35, 0.3) + plRad('q', [[0, '#c8f0ff'], [1, '#5a9ae0']], 0.35, 0.3)); },
    edge() { return bdUrl(640, 22, plP('M0 22V11Q70 4 150 9T320 7T490 10T640 9V22Z', '#8a86c0') + plP('M0 11Q70 4 150 9T320 7T490 10T640 9', 'none', 'stroke="#e4e2ff" stroke-width="2.4"') + [[60, 14, 16], [190, 16, 22], [300, 13, 12], [410, 16, 20], [540, 15, 17], [610, 17, 11]].map(([x, y, w]) => plE(x, y, w, 3.6, '#6a669e') + plL('M' + (x - w) + ' ' + y + 'A' + w + ' 3.6 0 0 1 ' + (x + w) + ' ' + y, '#c8c4f0', 1.2)).join('')); },
    bar() { return bdUrl(220, 16, plR(0, 0, 220, 16, 'url(#g)') + bdMany(3, 16, 220, 16, (x, y, r) => plC(x, y, scN(0.6 + r()), '#fff', 'opacity=".8"')), plLin('g', [[0, '#5a2ab0'], [0.5, '#2a5ac0'], [1, '#5a2ab0']], 1)); },
    key() { const pl = ['#ffb86a', '#7ad8ff', '#ff8ab8', '#a8f0a0', '#ffe27a', '#c09aff', '#ff9a7a', '#7af0d0', '#9ab8ff', '#ffc8e8']; let s = ''; for (let i = 0; i < 10; i++) { const x = i * 130; s += plC(x + 14, 12, 6, pl[i]) + plE(x + 14, 12, 11, 2.6, 'none', 'stroke="' + pl[i] + '" stroke-width="1.4" transform="rotate(-18 ' + (x + 14) + ' 12)"') + [[34, 40, 1.4], [8, 34, 1], [92, 9, 1.4], [100, 38, 1.8], [66, 6, 1], [118, 20, 1.2], [48, 44, 1]].map(([u, v, r]) => plC(x + u, v, r, '#fff', 'opacity=".85"')).join(''); } return bdUrl(1300, 50, s); }
  }
};
const BOARD_CODES = Object.keys(BOARDS);

const boardCache = {};
function boardVars(code) {
  if (!boardCache[code]) boardCache[code] = Object.fromEntries(['tex', 'edge', 'bar', 'key'].map(k => ['--bd-' + k, BOARDS[code][k]()]));
  return boardCache[code];
}
// Одеть элемент в стиль: узоры — переменными, остальное — по data-board. Без кода — как было
function boardPaint(el, code) {
  if (!el || (el.dataset.board || '') === (code || '')) return;
  if (code && BOARDS[code]) { el.dataset.board = code; Object.entries(boardVars(code)).forEach(([k, v]) => el.style.setProperty(k, v)); }
  else { delete el.dataset.board; ['tex', 'edge', 'bar', 'key'].forEach(k => el.style.removeProperty('--bd-' + k)); }
}
function myBoard() {
  return typeof petLook !== 'undefined' && petLook && petLook.board && BOARDS[petLook.board] && petOwns('board', petLook.board) ? petLook.board : null;
}
// Бой: панель (вместе с полоской под ней — она у body), прямая и кнопки
function applyBoard(code) {
  const c = code === undefined ? myBoard() : code;
  [document.body, document.getElementById('numLine'), document.getElementById('keypad')].forEach(el => boardPaint(el, c));
}
// Маленькое поле для магазина: прямая с ходами и кнопки, как в бою
// Стиля нет — обычный вид кнопок
function boardMiniHtml(code, keys) {
  const vars = !code ? '' : Object.entries(boardVars(code)).map(([k, v]) => k + ':' + v).join(';').replace(/"/g, '&quot;');
  const dots = [['#3b82f6', 22], ['#f59e0b', 64], ['#ef4444', 81]];
  return '<span class="bd-mini"' + (code ? ' data-board="' + code + '"' : '') + ' style="' + vars + '"><span class="bd-edge"></span>' +
    '<span class="numline bd-line"' + (code ? ' data-board="' + code + '"' : '') + '>' + dots.map(([c, x]) => '<i style="left:' + x + '%;background:' + c + '"></i>').join('') + '</span>' +
    '<span class="keypad"' + (code ? ' data-board="' + code + '"' : '') + '>' + (keys || [1, 2, 3]).map(k => '<b class="key key-' + k + '">' + (k === 'del' ? '⌫' : k) + '</b>').join('') + '</span></span>';
}
