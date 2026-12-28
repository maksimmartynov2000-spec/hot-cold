// ================= МЕСТА ДЛЯ ПИТОМЦА =================
// Восемь мест из магазина: где питомец живёт на главном экране. Рисует код, как и
// фоны миров (js/scenes.js), и в том же кадре: 640×440, земля — на высоте 372,
// питомец стоит посередине, поэтому всё интересное — слева и справа от него.
//
// placeUrl(code)       — неподвижная картина для CSS: рисуется один раз;
// placeLiveHtml(code)  — поверх неё SVG только с тем, что движется (классы pv-…
//                        в shop.css); кадр у них один, поэтому они не расходятся.
// Коды лежат в базе (shop_catalog, миграция 070): не переименовывать.

const plP = (d, c, x) => '<path d="' + d + '" fill="' + c + '"' + (x ? ' ' + x : '') + '/>';
const plR = (x, y, w, h, c, r, k) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (r ? ' rx="' + r + '"' : '') + (k ? ' ' + k : '') + '/>';
const plC = (x, y, r, c, k) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (k ? ' ' + k : '') + '/>';
const plE = (x, y, a, b, c, k) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + c + '"' + (k ? ' ' + k : '') + '/>';
const plL = (d, c, w, k) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (/linecap/.test(k) ? '' : ' stroke-linecap="round"') + ' stroke-linejoin="round"' + (k ? ' ' + k : '') + '/>';
const plG = (k, s) => '<g ' + k + '>' + s + '</g>';
const plAt = (x, y, s, z) => '<g transform="translate(' + x + ' ' + y + ')' + (z ? ' scale(' + z + ')' : '') + '">' + s + '</g>';
const plStops = a => a.map(([o, c, k]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (k !== undefined ? ' stop-opacity="' + k + '"' : '') + '/>').join('');
const plLin = (id, a, side) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (side ? 1 : 0) + '" y2="' + (side ? 0 : 1) + '">' + plStops(a) + '</linearGradient>';
const plRad = (id, a, x, y) => '<radialGradient id="' + id + '" cx="' + (x || 0.5) + '" cy="' + (y || 0.5) + '">' + plStops(a) + '</radialGradient>';
const plGlow = (id, c) => plRad(id, [[0, c, 0.95], [0.35, c, 0.42], [1, c, 0]]);
// Мягкий свет: кольца всё прозрачнее. Без градиента — ему нужен номер, а на iPhone
// номер из спрятанного рисунка не находится
const plHalo = (x, y, r, c, k) => '<g fill="' + c + '" class="pv-lit"' + (k ? ' ' + k : '') + '>' + [1, 0.8, 0.62, 0.45, 0.3].map(z => '<circle cx="' + x + '" cy="' + y + '" r="' + scN(r * z) + '" opacity=".1"/>').join('') + '</g>';
// Россыпь точек: n штук в рамке, с зерном — всегда одинаково
function plDots(seed, n, x, y, w, h, c, a, b) {
  const r = sceneRnd(seed); let s = '';
  for (let i = 0; i < n; i++) s += plC(scN(x + r() * w), scN(y + r() * h), scN(a + r() * b), c, 'opacity="' + scN(0.4 + r() * 0.6) + '"');
  return s;
}
const plCloud = (x, y, z, c, d) => plAt(x, y, plE(0, 6, 62, 17, d || c) + plC(-30, -4, 20, c) + plC(-4, -17, 27, c) + plC(26, -7, 21, c) + plE(0, 3, 58, 14, c), z);

const PLACES = {
  // ---------- Домик на дереве ----------
  treehouse: { ground: '#4f8a3f', back: '#27436b', draw() {
    const leaf = (x, y, z, a, b) => plAt(x, y, plC(-42, 6, 34, a) + plC(40, 8, 36, a) + plC(0, -14, 46, a) + plC(-20, -22, 26, b) + plC(22, -14, 24, b) + plC(-38, -2, 14, b), z);
    const fence = (() => { let s = ''; for (let i = 0; i < 9; i++) s += plR(58 + i * 19, 232, 5, 27, '#a8703c', 2); return s + plR(52, 230, 168, 6, '#c98d4e', 3) + plR(52, 243, 168, 4, '#b57a41', 2); })();
    return [plLin('s', [[0, '#26356e'], [0.4, '#7a5a9a'], [0.72, '#f0956a'], [1, '#ffd58a']]) + plLin('g', [[0, '#7fb04e'], [1, '#2c5a38']]) + plLin('t', [[0, '#5a3722'], [0.45, '#8f5c36'], [1, '#4a2c1c']], 1) + plLin('w', [[0, '#d99a58'], [1, '#a5683a']]) +
      plLin('r', [[0, '#e0644a'], [1, '#a33a34']]) + plGlow('y', '#ffd36a') + plGlow('u', '#fff0b8'),
      plR(0, 0, 640, 440, 'url(#s)') + plC(438, 236, 150, 'url(#u)') + plC(438, 236, 34, '#fff3c0') +
      plP('M0 300Q90 232 190 280T380 262T560 268T640 246V440H0Z', '#6a5a8a', 'opacity=".75"') + plP('M0 330Q120 268 250 312T470 296T640 292V440H0Z', '#4a5f78') +
      [[20, 330, 0.8], [250, 322, 0.6], [330, 326, 0.7], [408, 322, 0.62], [500, 326, 0.75], [612, 322, 0.86]].map(([x, y, z]) => SCENE_ART.fir(x, y, 130 * z, '#3a6a5a', '#33424a')).join('') +
      plP('M0 356Q160 330 320 352T640 344V440H0Z', 'url(#g)') +
      // дальнее дерево справа и фонарики между ними
      plP('M548 366Q566 270 556 150L590 150Q590 280 612 366Z', 'url(#t)') + leaf(574, 118, 1.35, '#4f8f45', '#7fbf55') + leaf(620, 178, 0.8, '#437f42', '#6aad4e') +
      plL('M214 164Q390 232 556 178', '#4a2c1c', 2.4) +
      // большое дерево
      plP('M70 372Q112 300 98 150L92 60L176 60Q160 170 178 270Q186 330 224 372Q190 360 172 372Q150 356 128 374Q100 360 70 372Z', 'url(#t)') + plL('M120 120Q128 220 116 330M150 110Q146 230 160 320', '#3d2417', 3, 'opacity=".5"') +
      plP('M96 214L40 176L46 166L104 196ZM168 190L230 152L236 160L170 210Z', '#7a4d2e') +
      leaf(136, 34, 2.1, '#3f7f3f', '#64a84c') + leaf(30, 92, 1.15, '#4a8c44', '#76b954') + leaf(236, 78, 1.1, '#4a8c44', '#76b954') +
      // домик
      plR(44, 258, 184, 13, '#8a5730', 4) + plR(44, 258, 184, 4, '#d29a5c', 2) + plP('M70 271L98 300H110L84 271ZM200 271L176 300H164L188 271Z', '#6b4025') +
      plP('M66 258V176L136 142L206 176V258Z', 'url(#w)') + [190, 206, 222, 238].map(y => plL('M67 ' + y + 'H205', '#8f5a32', 1.6, 'opacity=".55"')).join('') +
      plP('M50 186L136 130L222 186L214 198L136 148L58 198Z', 'url(#r)') + plL('M52 186L136 132L220 186', '#ff9478', 3) + plR(172, 128, 16, 30, '#7d4a3a', 2) + plR(169, 124, 22, 7, '#96604a', 2) +
      plC(100, 214, 46, 'url(#y)') + plR(84, 200, 32, 30, '#5b3520', 4) + plR(87, 203, 26, 24, '#ffdf7e', 2) + plL('M100 203V227M87 215H113', '#7a4a2a', 3) +
      plP('M140 258V216Q156 198 172 216V258Z', '#5b3520') + plP('M144 258V219Q156 206 168 219V258Z', '#7d4a2c') + plC(163, 238, 2.4, '#ffd36a') + fence +
      // верёвочная лестница
      plL('M190 271L198 372M216 271L222 372', '#d9b27a', 3) + [288, 304, 320, 336, 352].map((y, i) => plL('M' + (191 + i * 1.6) + ' ' + y + 'H' + (217 + i), '#c08a50', 5)).join('') +
      // земля
      plP('M0 368Q140 354 320 368T640 362V440H0Z', '#3f7a3d') + plP('M0 368Q140 354 320 368T640 362', 'none', 'stroke="#9ccc5e" stroke-width="3" opacity=".6"') +
      SCENE_ART.mushroom(44, 392, 34, '#e8574f') + SCENE_ART.mushroom(70, 398, 22, '#ff8a5a') + SCENE_ART.fern(470, 388, 34, '#5a9f45') + SCENE_ART.flower(516, 394, 36, '#ff9ac8', '#3f7a3d') + SCENE_ART.flower(540, 402, 28, '#ffe27a', '#3f7a3d') +
      plAt(604, 388, plE(0, 6, 34, 9, 'rgba(0,0,0,.25)') + plR(-26, -26, 52, 32, '#a8703c', 5) + plE(0, -26, 26, 9, '#d9a566') + plE(0, -26, 17, 5.5, '#b57f47') + plE(0, -26, 8, 2.6, '#d9a566'))];
  }, live() {
    const lamp = (x, y, c, i) => plG('class="pv-sway" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + i * 0.7 + 's"', plL('M' + x + ' ' + y + 'v9', '#4a2c1c', 1.6) + plHalo(x, y + 19, 27, c, 'style="animation-delay:-' + i * 0.5 + 's"') + plR(x - 6.5, y + 9, 13, 19, c, 5) + plR(x - 5, y + 7, 10, 3.5, '#5b3520', 1.5));
    let s = [[262, 181, '#ffd36a'], [312, 195, '#ff9a6a'], [366, 203, '#ffe58a'], [420, 204, '#ff9ac0'], [474, 198, '#ffd36a'], [522, 188, '#9fe0a0']].map(([x, y, c], i) => lamp(x, y, c, i)).join('');
    for (let i = 0; i < 4; i++) s += plC(180, 120, 7 + i, 'rgba(255,255,255,.28)', 'class="pv-smoke" style="animation-delay:-' + i * 1.5 + 's"');
    [[60, 320], [250, 300], [430, 330], [500, 290], [570, 336], [396, 270], [120, 340], [28, 250], [610, 240]].forEach(([x, y], i) => { s += plG('class="pv-fly" style="animation-delay:-' + i * 1.1 + 's"', plC(x, y, 7, '#fff6a0', 'opacity=".25"') + plC(x, y, 2.6, '#fffbd0')); });
    return s;
  } },

  // ---------- Остров с маяком ----------
  island: { ground: '#f0d090', back: '#2f8fc8', draw() {
    return [plLin('s', [[0, '#2f7fd0'], [0.5, '#7cc8f0'], [0.8, '#d8f2f4'], [1, '#fff0c8']]) + plLin('e', [[0, '#3fb8d8'], [0.5, '#2292c4'], [1, '#1f78b0']]) + plLin('g', [[0, '#ffe9b4'], [1, '#d9a862']]) + plLin('h', [[0, '#ffffff'], [0.6, '#f2f4f8'], [1, '#b8c4d6']], 1) +
      plLin('q', [[0, '#ff6b5a'], [0.6, '#e2473f'], [1, '#a82e34']], 1) + plLin('k', [[0, '#9aa8b8'], [1, '#55647a']]) + plGlow('y', '#fff2b0'),
      plR(0, 0, 640, 440, 'url(#s)') + plC(150, 84, 120, 'url(#y)') + plC(150, 84, 28, '#fffbe0') +
      plCloud(300, 70, 0.9, '#fff', '#dcecf6') + plCloud(420, 122, 0.55, '#ffffffcc') + plCloud(60, 150, 0.6, '#ffffffcc') +
      plP('M30 262Q70 222 118 240Q160 214 206 262Z', '#5a9fb8') + plP('M60 262Q88 238 120 250T190 262Z', '#74b4c4') +
      plR(0, 258, 640, 120, 'url(#e)') + plP('M0 258H640V262H0Z', '#d8f6fa', 'opacity=".7"') +
      [[60, 276, 90], [210, 286, 60], [330, 274, 80], [420, 296, 50], [130, 304, 70], [290, 316, 90]].map(([x, y, w]) => plL('M' + x + ' ' + y + 'q' + w / 4 + ' -5 ' + w / 2 + ' 0t' + w / 2 + ' 0', '#fff', 2.4, 'opacity=".45"')).join('') +
      // скала и маяк
      plP('M448 350Q452 292 492 284Q504 258 548 262Q590 250 612 284Q640 288 640 310V372H448Z', 'url(#k)') + plP('M470 330Q486 296 520 296Q536 276 566 284', 'none', 'stroke="#c4d0dc" stroke-width="4" opacity=".6"') + plP('M448 350Q520 332 640 344V372H448Z', '#4a586c') +
      plP('M510 276L522 128H578L592 276Z', 'url(#h)') + plP('M513.6 232L517.6 190H583.6L587.6 232ZM520.6 148L522 128H578L580 148Z', 'url(#q)') +
      plR(512, 116, 76, 13, '#3f4b60', 4) + plR(524, 82, 52, 35, '#2c3850', 3) + plR(529, 86, 42, 29, '#fff0a8', 2) + plL('M543 86V115M557 86V115', '#2c3850', 3) + plP('M518 84Q550 44 582 84Z', 'url(#q)') + plR(547, 48, 6, 12, '#a82e34', 2) +
      plL('M514 116V104M530 116V104M550 116V104M570 116V104M586 116V104M512 104H588', '#5a6880', 2.4) + plP('M540 276V250Q550 240 560 250V276Z', '#5a3a2c') + plR(546, 204, 9, 13, '#3f5068', 4) + plR(546, 162, 9, 13, '#3f5068', 4) +
      // берег
      plP('M0 352Q120 326 300 344T640 340V440H0Z', '#bfeef0') + plP('M0 360Q130 334 310 352T640 348V440H0Z', 'url(#g)') + plP('M0 392Q200 372 400 392T640 388V440H0Z', '#dcb070', 'opacity=".5"') +
      SCENE_ART.palm(70, 372, 236, '#2f9a5a', '#8a5f3a') + SCENE_ART.palm(30, 376, 170, '#3fb069', '#7a5232') +
      // шезлонг, ведёрко, звезда
      plAt(150, 372, plE(0, 6, 44, 7, 'rgba(120,80,30,.28)') + plL('M-4 4L18 -96', '#f7f7f7', 5) + plP('M-50 -74Q-8 -132 62 -92Q40 -92 28 -84Q14 -98 -2 -90Q-14 -92 -24 -80Q-36 -84 -50 -74Z', '#ff6b7a') + plP('M-24 -80Q-10 -118 22 -108Q10 -106 -2 -90Q-14 -92 -24 -80ZM28 -84Q34 -104 22 -108Q48 -106 62 -92Q40 -92 28 -84Z', '#fff')) +
      plAt(470, 386, plP('M-15 -26H15L11 6H-11Z', '#4aa8ff') + plE(0, -26, 15, 4.5, '#2f7fd0') + plP('M-12 -26Q0 -48 12 -26Z', '#ffd98a') + plL('M-15 -26Q0 -52 15 -26', '#fff', 2.4)) +
      plAt(530, 398, plP('M0 -13L4 -4L14 -3L6 3L9 13L0 7L-9 13L-6 3L-14 -3L-4 -4Z', '#ff8a5a') + plC(0, 0, 2, '#ffd0a8')) + plAt(222, 402, plP('M-13 6Q-12 -10 0 -11Q12 -10 13 6Q0 11 -13 6Z', '#ffb8c8') + plL('M-6 6L-4 -7M0 8V-10M6 6L4 -7', '#e8879c', 1.6))];
  }, live() {
    return plG('class="pv-beam" style="transform-origin:550px 100px"', plP('M550 100L180 40V150Z', '#fff6c0', 'opacity=".34"') + plP('M550 100L700 70V134Z', '#fff6c0', 'opacity=".34"')) + plHalo(550, 100, 44, '#fff6c0') +
      plG('class="pv-sail"', plAt(300, 262, plP('M-26 0H26L18 12H-18Z', '#8a5230') + plP('M-2 -4V-50Q28 -28 22 -4Z', '#fff') + plP('M-5 -4V-42Q-24 -22 -22 -4Z', '#ff8a6a') + plL('M-3 0V-54', '#5a3a24', 2.4))) +
      [[250, 120, 0], [286, 104, 1.3], [390, 88, 2.2]].map(([x, y, d]) => plG('class="pv-gull" style="animation-delay:-' + d + 's"', plL('M' + (x - 13) + ' ' + y + 'q6 -9 13 0q7 -9 13 0', '#fff', 3))).join('') +
      plG('class="pv-wave"', plL('M-40 356Q60 330 180 342T420 342T700 338', '#fff', 5, 'opacity=".75"'));
  } },

  // ---------- Иглу под сиянием ----------
  igloo: { ground: '#dcebfa', back: '#123260', draw() {
    const block = (() => { let s = ''; [[0, 7], [1, 6], [2, 5], [3, 3]].forEach(([row, n]) => { const y = 366 - row * 27, w = [98, 90, 72, 42][row]; for (let i = 0; i <= n; i++) { const x = 500 - w + i * 2 * w / n; s += 'M' + scN(x) + ' ' + y + 'Q' + scN(x + (500 - x) * 0.05) + ' ' + (y - 14) + ' ' + scN(x + (500 - x) * 0.12) + ' ' + (y - 27); } s += 'M' + (500 - w) + ' ' + (y - 27) + 'Q500 ' + (y - 37) + ' ' + (500 + w) + ' ' + (y - 27); }); return s; })();
    return [plLin('s', [[0, '#070f33'], [0.45, '#12356e'], [0.8, '#2f77a8'], [1, '#8fd0dc']]) + plLin('g', [[0, '#ffffff'], [1, '#a4c4e6']]) + plLin('a', [[0, '#7dffc8', 0], [0.5, '#6dffb8', 0.75], [1, '#3fd0ff', 0]]) + plLin('b', [[0, '#c08aff', 0], [0.5, '#9f8aff', 0.6], [1, '#5fd0ff', 0]]) +
      plRad('i', [[0, '#ffffff'], [0.6, '#dcefff'], [1, '#8fb8e0']], 0.36, 0.24) + '<clipPath id="k"><path d="M400 370Q402 268 500 262Q598 268 600 370Z"/></clipPath>' + plGlow('y', '#ffc05a') + plGlow('m', '#e8f4ff'),
      plR(0, 0, 640, 440, 'url(#s)') + plDots(77, 90, 0, 0, 640, 230, '#fff', 0.5, 1.4) + plC(96, 82, 78, 'url(#m)') + plC(96, 82, 24, '#f4faff') + plC(88, 76, 5, '#cfe0f0') + plC(104, 90, 3.6, '#cfe0f0') +
      plP('M0 306L70 236L120 276L190 214L262 290L330 240L410 300L480 250L560 296L640 244V380H0Z', '#5f8fbe') + plP('M190 214L214 240L196 246L184 236L168 244ZM70 236L88 252L72 256L56 250ZM330 240L350 256L334 262L314 254ZM480 250L500 264L482 268L464 262Z', '#e8f6ff') +
      plP('M0 326Q100 292 230 318T470 306T640 316V440H0Z', '#8fb8de') +
      [[24, 352, 150], [70, 360, 120], [222, 336, 74], [392, 334, 70], [622, 352, 140]].map(([x, y, h]) => SCENE_ART.fir(x, y, h, '#2f6a86', '#26405a') + plP('M' + x + ' ' + (y - h) + 'q' + h * 0.05 + ' ' + h * 0.17 + ' ' + h * 0.12 + ' ' + h * 0.27 + 'q' + -h * 0.12 + ' ' + -h * 0.05 + ' ' + -h * 0.24 + ' 0q' + h * 0.07 + ' ' + -h * 0.1 + ' ' + h * 0.12 + ' ' + -h * 0.27 + 'Z', '#f2faff')).join('') +
      plP('M0 356Q160 330 320 354T640 346V440H0Z', 'url(#g)') +
      // иглу
      plE(500, 372, 122, 14, 'rgba(60,100,160,.35)') + plP('M400 370Q402 268 500 262Q598 268 600 370Z', 'url(#i)') + plL(block, '#8fb4dc', 2.6, 'opacity=".75" clip-path="url(#k)"') +
      plC(452, 352, 56, 'url(#y)', 'opacity=".7"') + plP('M408 372Q406 312 452 310Q498 312 496 372Z', '#eaf5ff') + plP('M408 372Q406 312 452 310Q498 312 496 372', 'none', 'stroke="#9fc2e4" stroke-width="3"') + plP('M424 372Q424 330 452 328Q480 330 480 372Z', '#6b3a1c') + plP('M430 372Q430 336 452 334Q474 336 474 372Z', '#ffb84a') + plP('M438 372Q438 346 452 344Q466 346 466 372Z', '#ffe08a') +
      // удочка, прорубь, снеговик
      plAt(196, 384, plE(0, 0, 38, 11, '#b8d4ee') + plE(0, 1, 30, 8, '#1f5a8f') + plE(-6, -1, 14, 3, '#5fa8d8')) + plL('M150 376L206 330', '#7a4f30', 4) + plL('M206 330V384', '#eaf5ff', 1.4) +
      plAt(124, 372, plE(0, 6, 36, 8, 'rgba(60,100,160,.3)') + plC(0, -18, 27, '#f6fbff') + plC(0, -58, 19, '#ffffff') + plP('M-17 -47Q0 -36 17 -47L19 -40Q0 -28 -19 -40Z', '#e8574f') + plR(8, -44, 9, 24, '#d1433f', 3) + plC(-6, -62, 2.6, '#26324a') + plC(7, -62, 2.6, '#26324a') + plP('M0 -58L18 -53L0 -52Z', '#ff9a3a') + plC(0, -24, 2.6, '#26324a') + plC(0, -12, 2.6, '#26324a') + plR(-17, -78, 34, 5, '#33507a', 2) + plR(-11, -96, 22, 20, '#33507a', 3) + plR(-11, -82, 22, 5, '#e8574f')) +
      plP('M0 402Q190 382 380 400T640 394V440H0Z', '#c4dcf2', 'opacity=".7"') + plE(300, 408, 60, 6, '#fff', 'opacity=".7"')];
  }, live(u) {
    return '<defs>' + plLin('pvA' + u, [[0, '#7dffc8', 0], [0.45, '#6dffb8', 0.7], [1, '#3fd0ff', 0]]) + plLin('pvB' + u, [[0, '#c08aff', 0], [0.5, '#a08aff', 0.6], [1, '#5fd0ff', 0]]) + '</defs>' +
      plG('class="pv-aur"', plP('M-40 150Q80 70 210 120T430 96T700 60V196Q560 170 430 206T200 214T-40 240Z', 'url(#pvA' + u + ')')) + plG('class="pv-aur b"', plP('M-40 90Q120 30 260 78T500 40T700 24V130Q560 120 440 150T210 150T-40 176Z', 'url(#pvB' + u + ')')) +
      plHalo(452, 354, 66, '#ffb84a') + plG('class="pv-sway" style="transform-origin:206px 330px"', plC(206, 356, 4.4, '#ff5a4a') + plP('M201.6 356h8.8a4.4 4.4 0 0 1 -8.8 0Z', '#fff')) +
      [[60, 40], [180, 60], [330, 34], [420, 70], [540, 40], [600, 110]].map(([x, y], i) => plG('class="pv-star" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + i * 0.8 + 's"', plP('M' + x + ' ' + (y - 9) + 'l2 7l7 2l-7 2l-2 7l-2 -7l-7 -2l7 -2Z', '#fff'))).join('') +
      [...Array(16).keys()].map(i => plC((i * 97 + 30) % 640, 0, 1.8 + i % 3 * 0.8, '#fff', 'class="pv-snow" style="animation-delay:-' + scN(i * 0.83) + 's;animation-duration:' + (9 + i % 5) + 's"')).join('');
  } },

  // ---------- Сладкая долина ----------
  candy: { ground: '#ffd9ec', back: '#e88ac8', draw() {
    const swirl = (x, y, r, a, b) => plL('M' + x + ' ' + (y + r) + 'V372', '#fff', r * 0.2) + plL('M' + x + ' ' + (y + r) + 'V372', a, r * 0.2, 'stroke-dasharray="' + r * 0.2 + ' ' + r * 0.34 + '" stroke-linecap="butt"') + plC(x, y, r, b) + plC(x, y, r, 'none', 'stroke="#fff" stroke-width="3" opacity=".7"');
    const cane = (x, y, h, z) => { const d = 'M' + x + ' ' + y + 'V' + (y - h) + 'a' + 15 * z + ' ' + 15 * z + ' 0 0 1 ' + 30 * z + ' 0v10'; return plL(d, '#fff', 12 * z) + plL(d, '#ff4f6a', 12 * z, 'stroke-dasharray="' + 9 * z + ' ' + 12 * z + '" stroke-linecap="butt"'); };
    const drip = (x, w, y, c) => { let d = 'M' + x + ' ' + y; const n = Math.round(w / 18); for (let i = 0; i < n; i++) d += 'q0 ' + (i % 2 ? 11 : 20) + ' ' + w / n / 2 + ' ' + (i % 2 ? 11 : 20) + 't' + w / n / 2 + ' ' + (i % 2 ? -11 : -20); return plP(d + 'V' + (y - 12) + 'H' + x + 'Z', c); };
    return [plLin('s', [[0, '#7f8af0'], [0.4, '#e29af0'], [0.75, '#ffc4e0'], [1, '#fff0d8']]) + plLin('g', [[0, '#fff2f8'], [1, '#ff9fcc']]) + plLin('w', [[0, '#d9935a'], [1, '#a8622f']]) + plLin('c', [[0, '#8a4f35'], [1, '#5a2f20']]) + plRad('d', [[0, '#ffb8dc'], [0.7, '#ff7ab8'], [1, '#e0509a']], 0.36, 0.3) + plGlow('y', '#fff6c8'),
      plR(0, 0, 640, 440, 'url(#s)') + plC(470, 92, 110, 'url(#y)') + plC(470, 92, 26, '#fffbe6') + plCloud(120, 92, 1.1, '#ffe0f2', '#f8c0e4') + plCloud(560, 160, 0.8, '#ffe0f2', '#f8c0e4') + plCloud(330, 60, 0.7, '#fff0f8', '#ffd0ea') +
      sceneBow(640, 470, 330).replace('opacity=".6"', 'opacity=".45"') +
      plP('M0 316Q80 236 170 296Q230 232 330 300Q420 240 500 296Q570 246 640 300V440H0Z', '#c8a0f0') + plP('M0 316Q80 236 170 296Q230 232 330 300Q420 240 500 296Q570 246 640 300', 'none', 'stroke="#fff" stroke-width="9" opacity=".75"') +
      plP('M0 338Q120 296 260 330T500 318T640 326V440H0Z', '#9fe0c4') + [[36, 330], [92, 316], [270, 330], [352, 324], [430, 326], [598, 324]].map(([x, y], i) => plAt(x, y, plP('M-17 0Q-20 -30 0 -36Q20 -30 17 0Z', ['#ff8ab8', '#ffd166', '#8ad0ff', '#ff9a7a', '#c08aff', '#ffd166'][i]) + plE(-6, -24, 5, 7, '#fff', 'opacity=".5"'))).join('') +
      plP('M0 358Q160 332 320 356T640 348V440H0Z', 'url(#g)') +
      // пряничный домик
      plE(142, 374, 96, 11, 'rgba(180,70,130,.28)') + plP('M72 372V262L142 208L212 262V372Z', 'url(#w)') + plP('M50 268L142 188L234 268L222 284L142 216L62 284Z', '#fff') + plP('M54 266L142 190L230 266L222 274L142 206L62 274Z', '#ff7ab8') + [[84, 244], [106, 224], [128, 206], [156, 206], [178, 224], [200, 244]].map(([x, y], i) => plC(x, y, 6.4, ['#8ad0ff', '#ffd166', '#9fe0a0'][i % 3])).join('') +
      drip(74, 136, 300, '#fff') + plP('M122 372V326Q142 304 162 326V372Z', '#5a2f20') + plP('M126 372V329Q142 312 158 329V372Z', 'url(#c)') + plC(151, 352, 3, '#ffd166') + plC(142, 254, 15, '#fff') + plC(142, 254, 11, '#8ad8ff') + plL('M142 243V265M131 254H153', '#fff', 2.6) + plR(84, 326, 26, 24, '#ffe8a8', 5, 'stroke="#fff" stroke-width="4"') + plR(174, 326, 26, 24, '#ffe8a8', 5, 'stroke="#fff" stroke-width="4"') +
      cane(48, 372, 62, 1) + cane(230, 374, 50, 0.85) +
      swirl(470, 238, 40, '#ff6a9a', '#ff9ac0') + swirl(556, 214, 50, '#7ab8ff', '#a8d8ff') + swirl(614, 290, 30, '#ffb03a', '#ffd98a') +
      // пончик, река и зефир
      plP('M250 440Q300 402 420 398T640 372V392Q560 404 480 414T350 440Z', 'url(#c)') + plP('M268 440Q320 410 430 404T640 380', 'none', 'stroke="#b8785a" stroke-width="4" opacity=".7"') +
      plAt(424, 372, plE(0, 8, 32, 6, 'rgba(180,70,130,.3)') + plC(0, -22, 30, '#e0a060') + plC(0, -24, 28, 'url(#d)') + plC(0, -23, 10, '#ffd6ea') + [[-17, -34], [-8, -44], [10, -42], [19, -28], [15, -10], [-4, -2], [-20, -16]].map(([x, y], i) => plR(x - 4, y - 1.6, 8, 3.2, ['#fff', '#ffe27a', '#8ad8ff', '#b8f0a0'][i % 4], 1.6, 'transform="rotate(' + i * 47 + ' ' + x + ' ' + y + ')"')).join('')) +
      [[24, 400, '#fff'], [58, 410, '#ffd0e6'], [90, 402, '#d8f0ff'], [596, 412, '#fff'], [566, 404, '#ffe8b0']].map(([x, y, c]) => plE(x, y + 8, 17, 5, 'rgba(180,70,130,.22)') + plR(x - 13, y - 14, 26, 22, c, 8) + plE(x, y - 12, 11, 4, '#fff', 'opacity=".7"')).join('')];
  }, live() {
    const turn = (x, y, r, c, d) => { let s = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += 'M' + x + ' ' + y + 'Q' + scN(x + Math.cos(a) * r * 0.62) + ' ' + scN(y + Math.sin(a) * r * 0.62) + ' ' + scN(x + Math.cos(a + 0.9) * r * 0.94) + ' ' + scN(y + Math.sin(a + 0.9) * r * 0.94); } return plG('class="pv-turn" style="transform-origin:' + x + 'px ' + y + 'px;animation-duration:' + d + 's"', plL(s, c, r * 0.19)); };
    const cols = ['#ff6a9a', '#ffd166', '#7ab8ff', '#8ae0a8', '#c08aff'];
    return turn(470, 238, 40, '#ff5a8f', 14) + turn(556, 214, 50, '#5aa8ff', 18) + turn(614, 290, 30, '#ffa62a', 11) +
      [...Array(15).keys()].map(i => plG('class="pv-snow" style="animation-delay:-' + scN(i * 0.77) + 's;animation-duration:' + (8 + i % 4) + 's"', plR((i * 113 + 24) % 640, 0, 9, 3.6, cols[i % 5], 1.8, 'transform="rotate(' + i * 53 % 180 + ' ' + (i * 113 + 24) % 640 + ' 0)"'))).join('') +
      plG('class="pv-drift"', plCloud(240, 128, 0.6, '#fff4fa', '#ffd8ec')) + plG('class="pv-sway" style="transform-origin:400px 200px"', plC(400, 150, 17, '#ff8ab8') + plP('M394 166L400 173L406 166Z', '#ff8ab8') + plL('M400 173q-6 18 0 34', '#fff', 1.8) + plE(394, 143, 4, 6, '#fff', 'opacity=".6"'));
  } },

  // ---------- Подводный грот ----------
  grotto: { ground: '#d8c48e', back: '#0f5f8f', draw() {
    const column = (x, y, w, h, broken) => plAt(x, y, plR(-w * 0.72, -7, w * 1.44, 9, '#d8e6e4', 2) + plR(-w * 0.6, -14, w * 1.2, 8, '#eef7f4', 2) + plR(-w / 2, -h, w, h - 13, 'url(#c)') + [-0.26, 0, 0.26].map(k => plL('M' + w * k + ' ' + (-h + 4) + 'V-16', '#8fb4b8', 2.4, 'opacity=".7"')).join('') +
      (broken ? plP('M' + -w / 2 + ' ' + -h + 'l' + w * 0.2 + ' -9l' + w * 0.2 + ' 7l' + w * 0.25 + ' -12l' + w * 0.35 + ' 14Z', '#d0e2e2') : plR(-w * 0.6, -h - 7, w * 1.2, 8, '#eef7f4', 2) + plR(-w * 0.76, -h - 15, w * 1.52, 9, '#d8e6e4', 2)));
    const fan = (x, y, z, c, d) => { let s = ''; for (let i = -3; i <= 3; i++) s += 'M0 0Q' + i * 6 + ' -34 ' + i * 15 + ' ' + (-66 + Math.abs(i) * 7); return plAt(x, y, plP('M0 0Q-60 -26 -48 -58Q-26 -84 0 -78Q26 -84 48 -58Q60 -26 0 0Z', c, 'opacity=".55"') + plL(s + 'M-32 -30Q0 -46 32 -30M-42 -50Q0 -68 42 -50', d, 3.4), z); };
    const anem = (x, y, z, c, d) => { let s = '', e = ''; for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27, r = 34 + (i % 2) * 7, u = Math.sin(a) * r, v = -20 - Math.cos(a) * r; s += 'M' + scN(Math.sin(a) * 9) + ' -20Q' + scN(u * 0.5) + ' ' + scN(v * 0.8) + ' ' + scN(u) + ' ' + scN(v); e += plC(scN(u), scN(v), 4.4, d); } return plAt(x, y, plL(s, c, 6.4) + e + plP('M-19 0Q-24 -24 0 -26Q24 -24 19 0Z', c), z); };
    return [plLin('s', [[0, '#7fe8ee'], [0.25, '#36b4d6'], [0.62, '#15719f'], [1, '#0b3f70']]) + plLin('g', [[0, '#f6e8b8'], [1, '#c2a468']]) + plLin('c', [[0, '#f4fbf8'], [0.6, '#cfe2e0'], [1, '#8fb0b4']], 1) + plLin('k', [[0, '#1f5a7e'], [1, '#0a2f52']]) + plLin('w', [[0, '#b8783c'], [1, '#7a4722']]) + plGlow('y', '#fff2a0') + plRad('p', [[0, '#ffffff'], [0.6, '#ffe4f0'], [1, '#e8a8cc']], 0.36, 0.3),
      plR(0, 0, 640, 440, 'url(#s)') + plG('opacity=".28"', [[150, 60, 40], [250, 34, 30], [340, 66, 60], [450, 40, 34], [540, 54, 50]].map(([x, w, d], i) => plP('M' + x + ' 0H' + (x + w) + 'L' + (x + w - 20 + (i - 2) * 26) + ' 380H' + (x - d + (i - 2) * 22) + 'Z', '#eaffff')).join('')) +
      plP('M210 330Q260 276 320 292T440 284T520 330V380H190Z', '#1c6c98', 'opacity=".75"') + column(262, 336, 26, 104, true) + column(328, 330, 24, 132) + column(392, 334, 24, 126) + plR(306, 176, 110, 13, '#e4f0ee', 3) + plP('M300 177L361 146L422 177Z', '#f4fbf8') + plP('M322 172L361 153L400 172Z', '#bcd4d6') +
      // стены грота
      plP('M0 0H640V46Q596 40 578 70Q540 52 520 84Q470 34 430 44Q360 12 300 36Q230 14 190 52Q150 60 130 96Q92 84 78 130Q40 160 62 214Q30 262 58 312Q40 350 72 384H0Z', 'url(#k)') + plP('M640 0V384H560Q600 350 584 306Q614 262 586 216Q612 160 578 122Q600 92 590 60Z', 'url(#k)') +
      plL('M130 96Q92 84 78 130Q40 160 62 214Q30 262 58 312', '#4aa8c8', 4, 'opacity=".45"') + plL('M578 122Q612 160 586 216Q614 262 584 306', '#4aa8c8', 4, 'opacity=".45"') + plP('M190 50L202 92L214 44ZM430 42L444 88L458 40ZM300 34L308 62L320 32ZM520 82L528 112L540 66Z', '#1f5a7e') +
      [[36, 150, '#7dffd8'], [48, 256, '#ff9ad8'], [604, 176, '#ffd97a'], [612, 270, '#7dffd8'], [26, 210, '#9ad0ff']].map(([x, y, c]) => plC(x, y, 14, c, 'opacity=".2"') + plP('M' + x + ' ' + (y - 9) + 'l6 7l-3 11h-6l-3 -11Z', c)).join('') +
      // дно
      plP('M0 360Q150 332 320 356T640 346V440H0Z', 'url(#g)') + plP('M0 396Q190 376 380 396T640 390V440H0Z', '#b89658', 'opacity=".45"') + plL('M210 384q20 -6 40 0t40 0M370 400q18 -6 36 0t36 0', '#d2b478', 3) +
      fan(76, 372, 1.35, '#e85a9a', '#ff9ac4') + SCENE_ART.coral(150, 376, 92, '#ff7a5a') + anem(206, 380, 0.85, '#9a6ae8', '#e4c8ff') + SCENE_ART.coral(36, 392, 70, '#ffb04a') +
      fan(604, 378, 1.1, '#f0a03a', '#ffd48a') + anem(560, 386, 0.95, '#e8508a', '#ffc4dc') +
      // сундук
      plAt(474, 380, plE(0, 6, 62, 10, 'rgba(60,40,10,.35)') + plC(0, -58, 62, 'url(#y)') + plP('M-48 -44L-40 -84Q0 -108 44 -84L50 -44Z', 'url(#w)') + plP('M-40 -84Q0 -108 44 -84L46 -76Q0 -98 -42 -76Z', '#e0a860') + plP('M-46 -34Q-34 -58 -18 -50Q-4 -66 10 -52Q26 -62 46 -34Z', '#ffd23f') + [[-26, -46], [-8, -54], [12, -50], [30, -44], [2, -42], [-16, -38]].map(([x, y]) => plC(x, y, 6.6, '#ffe57a', 'stroke="#e09a1a" stroke-width="1.6"')).join('') + plP('M20 -50l7 -9l8 7l-6 10Z', '#ff5a7a') + plP('M-30 -52l5 -8l7 5l-4 9Z', '#5ad0ff') +
        plR(-50, -36, 100, 40, 'url(#w)', 4) + plR(-50, -36, 100, 7, '#ffcf5a', 2) + plR(-50, -4, 100, 8, '#d99a2a', 2) + plR(-34, -36, 9, 40, '#ffcf5a') + plR(25, -36, 9, 40, '#ffcf5a') + plR(-9, -34, 18, 20, '#ffe08a', 4) + plC(0, -26, 3, '#7a4722') + plP('M-1.6 -26h3.2v8h-3.2Z', '#7a4722')) +
      // раковина с жемчужиной, звезда
      plAt(272, 398, plP('M-34 -6Q-38 -44 0 -48Q38 -44 34 -6Z', '#ff9ac0') + plL('M-24 -8L-20 -38M-9 -8V-45M9 -8V-45M24 -8L20 -38', '#e0709c', 2.4) + plP('M-36 -8Q0 10 36 -8Q30 14 0 15Q-30 14 -36 -8Z', '#ffc4dc') + plC(0, -9, 11, 'url(#p)')) + plAt(394, 410, plP('M0 -15L5 -5L16 -3L8 4L10 15L0 9L-10 15L-8 4L-16 -3L-5 -5Z', '#ff8a4a') + plC(0, 0, 2.4, '#ffd0a0') + plC(0, -8, 1.6, '#ffd0a0') + plC(7, -1, 1.6, '#ffd0a0') + plC(-7, -1, 1.6, '#ffd0a0'))];
  }, live() {
    const fish = (x, y, z, c, d, e, dl) => plG('class="pv-fish" style="animation-duration:' + e + 's;animation-delay:-' + dl + 's"', plAt(x, y, plP('M-17 0L-31 -12Q-27 0 -31 12Z', d) + plE(0, 0, 20, 12.5, c) + plP('M-4 -12Q6 -22 12 -10Z', d) + plP('M-6 -12.3Q-1 0 -6 12.3L1 12.5Q6 0 1 -12.5Z', '#fff', 'opacity=".85"') + plC(11, -3, 3.6, '#fff') + plC(12, -3, 2, '#16233f'), z));
    const weed = (x, h, c, i) => plG('class="pv-weed" style="transform-origin:' + x + 'px 392px;animation-delay:-' + i * 0.6 + 's"', plL('M' + x + ' 392q-13 ' + -h * 0.25 + ' 0 ' + -h * 0.5 + 't0 ' + -h * 0.5, c, 8) + plL('M' + (x + 13) + ' 394q11 ' + -h * 0.18 + ' 0 ' + -h * 0.36 + 't0 ' + -h * 0.3, c, 7));
    const jelly = (x, y, z, c, i) => plG('class="pv-bob" style="animation-delay:-' + i * 1.4 + 's"', plAt(x, y, plHalo(0, -4, 42, c) + plP('M-22 4Q-24 -24 0 -25Q24 -24 22 4Q15 -3 11 4Q5 -3 0 4Q-5 -3 -11 4Q-15 -3 -22 4Z', c) + plE(-7, -13, 6, 4, '#fff', 'opacity=".6"') + plL('M-13 6q-5 12 0 22t0 16M0 6q5 13 0 25t0 17M13 6q5 12 0 22t0 14', c, 3, 'opacity=".75"'), z));
    return weed(108, 96, '#2fae7a', 0) + weed(530, 120, '#3fc08a', 1) + weed(332, 56, '#2f9e8a', 2) + jelly(134, 178, 1, '#ffb0e0', 0) + jelly(520, 190, 0.8, '#a8c8ff', 1.4) +
      fish(-60, 236, 1, '#ff9a3a', '#e8641f', 19, 4) + fish(-60, 282, 0.72, '#ffd84a', '#f0a020', 15, 9) + fish(-60, 130, 0.8, '#5ad0ff', '#2a86e0', 23, 14) + fish(-60, 318, 0.6, '#ff7ab0', '#d8468a', 17, 1) +
      [[150, 5], [214, 3.4], [300, 4.4], [362, 3], [440, 5.4], [474, 4], [500, 3], [574, 4.6], [90, 3.6], [260, 2.6]].map(([x, r], i) => plG('class="pv-bub" style="animation-delay:-' + scN(i * 0.93) + 's;animation-duration:' + (6 + i % 4) + 's"', plC(x, 0, r, 'rgba(255,255,255,.22)', 'stroke="#eaffff" stroke-width="1.4"') + plC(x - r * 0.3, -r * 0.35, r * 0.28, '#fff'))).join('') + plHalo(474, 322, 54, '#fff2a0');
  } },

  // ---------- Лунная станция ----------
  space: { ground: '#aab0d0', back: '#1d1750', draw() {
    const crater = (x, y, a, b) => plE(x, y, a, b, '#7d82ab') + plE(x, y + b * 0.28, a * 0.86, b * 0.68, '#9298be') + plL('M' + (x - a) + ' ' + y + 'A' + a + ' ' + b + ' 0 0 1 ' + (x + a) + ' ' + y, '#dfe3f6', 2);
    return [plLin('s', [[0, '#0b0726'], [0.5, '#241a5e'], [1, '#5a3a94']]) + plLin('g', [[0, '#dfe2f4'], [1, '#8287b2']]) + plRad('n', [[0, '#e070ff', 0.6], [1, '#e070ff', 0]]) + plRad('m', [[0, '#3fc8ff', 0.5], [1, '#3fc8ff', 0]]) + plLin('p', [[0, '#ffd59a'], [0.5, '#f59a5a'], [1, '#c85a6a']]) + plRad('e', [[0, '#a8e8ff'], [0.6, '#3f9cf0'], [1, '#1f5ab8']], 0.35, 0.3) +
      plLin('h', [[0, '#ffffff'], [0.55, '#e6eaf6'], [1, '#a2aac8']], 1) + plLin('f', [[0, '#ff8a6a'], [1, '#d8414f']], 1) + plRad('d', [[0, '#d8f8ff', 0.55], [0.75, '#8ad8ff', 0.28], [1, '#c8f4ff', 0.62]], 0.4, 0.3) + plGlow('y', '#ffe27a'),
      plR(0, 0, 640, 440, 'url(#s)') + plE(180, 120, 260, 120, 'url(#n)') + plE(520, 220, 240, 130, 'url(#m)') + plE(380, 60, 200, 80, 'url(#n)', 'opacity=".6"') + plDots(21, 150, 0, 0, 640, 330, '#fff', 0.5, 1.5) +
      // планета с кольцом, Земля
      plP('M414 122Q452 78 530 70Q600 66 606 86Q610 104 560 126', 'none', 'stroke="#ffe0b0" stroke-width="9" opacity=".55"') + plC(512, 106, 52, 'url(#p)') + plP('M463 92Q512 110 561 88L563 98Q512 122 461 102ZM466 128Q512 146 556 126L552 136Q512 154 472 138Z', '#fff', 'opacity=".28"') + plL('M560 126Q500 154 446 150Q402 146 414 122', '#ffe8c4', 9) + plL('M556 134Q500 160 450 157', '#fff', 2, 'opacity=".7"') +
      plC(96, 104, 38, 'url(#e)') + plP('M76 78Q92 68 106 78Q100 92 88 92Q76 96 76 78ZM100 104Q122 98 130 116Q124 134 108 130Q94 120 100 104ZM64 112Q76 108 80 120Q76 130 68 126Z', '#5ad08a') + plP('M62 98Q84 88 104 98M86 136Q104 130 120 138', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"') +
      plP('M0 340L60 300L104 322L170 278L240 330L320 306L400 336L470 292L540 326L600 298L640 316V400H0Z', '#5c5a8e') + plP('M170 278L190 300L172 308L156 296ZM470 292L488 310L470 316L458 304ZM60 300L74 312L58 318Z', '#a8a8d4') +
      plP('M0 354Q160 330 320 352T640 344V440H0Z', 'url(#g)') + crater(250, 386, 34, 8) + crater(400, 408, 46, 10) + crater(70, 412, 40, 9) + crater(340, 372, 16, 4) + crater(590, 412, 30, 7) +
      // ракета
      plAt(538, 376, plE(0, 4, 64, 9, 'rgba(40,36,90,.4)') + plP('M-24 -46L-54 -6L-50 4L-20 -20ZM24 -46L54 -6L50 4L20 -20Z', 'url(#f)') + plP('M-26 -28Q-40 -116 0 -196Q40 -116 26 -28Z', 'url(#h)') + plP('M-17 -152Q-8 -180 0 -196Q8 -180 17 -152Q0 -144 -17 -152Z', 'url(#f)') + plC(0, -108, 15, '#7d86ac') + plC(0, -108, 11, '#7ae0ff') + plC(-3.4, -112, 3.4, '#fff', 'opacity=".9"') + plC(0, -72, 8.6, '#7d86ac') + plC(0, -72, 5.8, '#7ae0ff') + plR(-28, -34, 56, 9, '#ff6b5a', 4) + plP('M-13 -25H13L18 -10H-18Z', '#5a628a') + plP('M-5 -48L0 -58L5 -48V2H-5Z', '#ff8a6a')) +
      // купол-теплица
      plAt(142, 376, plE(0, 4, 92, 11, 'rgba(40,36,90,.4)') + plP('M-64 -8Q-66 -92 0 -96Q66 -92 64 -8Z', '#22345e') + plE(0, -10, 62, 9, '#4a8a4f') + SCENE_ART.fern(-34, -8, 38, '#4fd08a') + SCENE_ART.flower(-8, -8, 44, '#ff8ac0', '#4fc07a') + SCENE_ART.flower(16, -8, 34, '#ffd84a', '#4fc07a') + SCENE_ART.fern(40, -8, 30, '#7ae0a0') +
        plP('M-70 -6Q-72 -100 0 -104Q72 -100 70 -6Z', 'url(#d)') + plL('M-70 -6Q-72 -100 0 -104Q72 -100 70 -6M0 -104V-8M-46 -84Q-34 -40 -36 -8M46 -84Q34 -40 36 -8', '#e8f8ff', 2.6, 'opacity=".85"') + plP('M-54 -40Q-52 -76 -26 -90', 'none', 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"') + plR(-78, -12, 156, 16, '#e6eaf6', 7) + plR(-78, -2, 156, 6, '#a2aac8', 3) + [-54, -18, 18, 54].map(x => plC(x, -5, 2.6, '#ffb03a')).join('')) +
      // флаг и луноход
      plAt(300, 362, plL('M0 6V-62', '#e6eaf6', 3.4) + plP('M2 -61Q18 -68 34 -61T62 -61V-34Q48 -28 34 -34T2 -34Z', '#ff6a8a') + plP('M26 -56l3 6l7 1l-5 5l1 7l-6 -3l-6 3l1 -7l-5 -5l7 -1Z', '#fff')) +
      plAt(428, 380, plR(-28, -26, 56, 14, 'url(#h)', 5) + plR(-32, -36, 30, 7, '#2f5ac0', 2, 'transform="rotate(-8 -17 -32)"') + plL('M-31 -34L-3 -37M-22 -37L-21 -31M-12 -38L-11 -32', '#8ac8ff', 1.2) + plL('M18 -26V-46', '#a2aac8', 3) + plR(10, -56, 18, 12, '#e6eaf6', 4) + plC(22, -50, 3.6, '#7ae0ff') + [-20, 0, 20].map(x => plC(x, -7, 9, '#3a3f63') + plC(x, -7, 4, '#a2aac8')).join(''))];
  }, live() {
    return plG('class="pv-bob"', plAt(330, 92, plG('transform="rotate(-14)"', plL('M-20 -18q-26 -14 -46 6t-40 -10', '#e6eaf6', 2.4) + plR(-19, -14, 38, 34, '#f4f6fc', 13) + plR(-12, 14, 10, 20, '#e0e5f2', 5) + plR(3, 14, 10, 20, '#e0e5f2', 5) + plR(-32, -10, 17, 11, '#e0e5f2', 5.5, 'transform="rotate(-28 -24 -5)"') + plR(15, -12, 17, 11, '#e0e5f2', 5.5, 'transform="rotate(-34 24 -6)"') + plC(0, -26, 19, '#fff') + plE(2, -25, 13.6, 12, '#2b3a78') + plE(-3, -30, 5, 3.4, '#9ad0ff') + plR(-7, 0, 14, 9, '#ff8a6a', 2.4) + plC(-3, 4.5, 1.6, '#fff') + plC(3, 4.5, 1.6, '#ffe27a')))) +
      plHalo(538, 268, 26, '#7ae0ff') + plP('M530 366Q538 404 546 366Z', '#ffd84a', 'class="pv-lit"') + plHalo(538, 386, 38, '#ffb03a') +
      plG('class="pv-shoot"', plL('M0 0L-70 30', '#fff', 3, 'opacity=".5"') + plC(0, 0, 3.6, '#fff')) + plG('class="pv-orbit"', plR(-9, -6, 18, 12, '#e6eaf6', 3) + plR(-31, -5, 19, 10, '#3f78e0', 1.6) + plR(12, -5, 19, 10, '#3f78e0', 1.6) + plC(0, 0, 2.6, '#ff6a5a')) +
      [[40, 40], [220, 50], [420, 40], [600, 200], [250, 190], [60, 210], [410, 230], [330, 30]].map(([x, y], i) => plG('class="pv-star" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + i * 0.7 + 's"', plP('M' + x + ' ' + (y - 9) + 'l2 7l7 2l-7 2l-2 7l-2 -7l-7 -2l7 -2Z', '#fff'))).join('');
  } },

  // ---------- Сказочный замок ----------
  castle: { ground: '#7cc05a', back: '#8a7ad8', draw() {
    const tower = (x, y, w, h, c, r) => plAt(x, y, plR(-w / 2, -h, w, h, 'url(#w)') + plR(-w / 2 - 5, -h - 9, w + 10, 13, '#fff4ea', 3) + [0, 1, 2].map(i => plR(-w / 2 - 5 + i * (w + 10) * 0.38, -h - 18, (w + 10) * 0.24, 11, '#fff4ea', 1.6)).join('') + plP('M' + (-w / 2 - 7) + ' ' + (-h - 15) + 'Q' + -w * 0.2 + ' ' + (-h - r * 0.55) + ' 0 ' + (-h - r) + 'Q' + w * 0.2 + ' ' + (-h - r * 0.55) + ' ' + (w / 2 + 7) + ' ' + (-h - 15) + 'Z', c) + plP('M0 ' + (-h - r) + 'Q' + w * 0.2 + ' ' + (-h - r * 0.55) + ' ' + (w / 2 + 7) + ' ' + (-h - 15) + 'H' + w * 0.12 + 'Q' + w * 0.1 + ' ' + (-h - r * 0.6) + ' 0 ' + (-h - r) + 'Z', '#2a1a5e', 'opacity=".22"') +
      plP('M' + -w * 0.15 + ' ' + (-h * 0.62) + 'v' + -h * 0.12 + 'q' + w * 0.15 + ' ' + -w * 0.24 + ' ' + w * 0.3 + ' 0v' + h * 0.12 + 'Z', '#ffe08a', 'stroke="#c8a8c8" stroke-width="3"') + plC(0, -h - r, 3.6, '#ffd84a'));
    const rose = (x, y, z, c) => plAt(x, y, plP('M-34 4Q-40 -34 0 -38Q40 -34 34 4Z', '#3f8f4a') + plP('M-26 -8Q-28 -30 0 -32Q18 -32 24 -20Q0 -24 -26 -8Z', '#5fb45a') + [[-18, -16], [2, -26], [19, -14], [-4, -8], [13, -30], [-26, -4]].map(([u, v]) => plC(u, v, 6.4, c) + plC(u - 1, v - 1, 3, '#fff', 'opacity=".55"')).join(''), z);
    return [plLin('s', [[0, '#5a6ad8'], [0.4, '#b08ae8'], [0.72, '#ffb4c8'], [1, '#ffe8c0']]) + plLin('g', [[0, '#a4dc6a'], [1, '#4f9a4a']]) + plLin('w', [[0, '#fff8f0'], [0.55, '#f4e2e8'], [1, '#c4a8cc']], 1) + plLin('e', [[0, '#8fdcf4'], [1, '#3f9cd8']]) + plLin('r', [[0, '#fff0d0'], [1, '#e0b88a']]) + plGlow('y', '#fff8d8'),
      plR(0, 0, 640, 440, 'url(#s)') + plC(330, 190, 190, 'url(#y)') + plCloud(96, 96, 1, '#fff2f6', '#e8c8e4') + plCloud(560, 74, 0.9, '#fff2f6', '#e8c8e4') + plCloud(230, 52, 0.55, '#ffffffcc') +
      sceneBow(640, 430, 330).replace('opacity=".6"', 'opacity=".32"') +
      plP('M0 312L90 236L170 292L260 226L350 288L450 232L540 290L640 242V400H0Z', '#9a86d4') + plP('M90 236L112 256L92 266L72 254ZM260 226L284 248L262 258L240 246ZM450 232L474 252L452 262L430 250Z', '#fff', 'opacity=".8"') +
      plP('M0 330Q130 290 270 322T520 312T640 318V440H0Z', '#7ab87a') +
      // замок слева
      plP('M20 372Q40 304 170 300Q300 306 322 372Z', '#5fa85a') + tower(92, 336, 34, 136, '#7a5ae0', 74) + tower(256, 336, 34, 128, '#7a5ae0', 70) + plR(98, 236, 152, 104, 'url(#w)') + [104, 124, 144, 164, 184, 204, 224].map(x => plR(x, 226, 13, 13, '#fff4ea', 2)).join('') +
      tower(172, 270, 44, 92, '#ff6a9a', 84) + tower(136, 300, 24, 96, '#ff8ab0', 50) + tower(212, 300, 24, 90, '#ff8ab0', 48) + plP('M150 340V296Q174 268 198 296V340Z', '#a8785a') + plP('M156 340V299Q174 278 192 299V340Z', '#6a4030') + plL('M165 288V340M174 284V340M183 288V340', '#4a2a20', 2) + plC(116, 268, 7, '#ffe08a', 'stroke="#c8a8c8" stroke-width="3"') + plC(232, 268, 7, '#ffe08a', 'stroke="#c8a8c8" stroke-width="3"') +
      plP('M0 356Q160 330 320 354T640 346V440H0Z', 'url(#g)') + plP('M154 338H194Q206 366 288 386T420 440H250Q230 402 176 380T154 338Z', 'url(#r)') + plP('M154 338Q150 362 176 380T250 440M194 338Q206 366 288 386T420 440', 'none', 'stroke="#c89a70" stroke-width="3" opacity=".6"') +
      // фонтан справа
      plAt(520, 382, plE(0, 6, 86, 12, 'rgba(40,90,40,.3)') + plP('M-78 -22H78L66 8H-66Z', '#eadce8') + plE(0, -22, 78, 13, '#fff4fa') + plE(0, -21, 68, 9.6, 'url(#e)') + plP('M-9 -24L-7 -74H7L9 -24Z', '#f4e6f0') + plP('M-38 -76H38Q26 -58 0 -57Q-26 -58 -38 -76Z', '#eadce8') + plE(0, -76, 38, 7.4, '#fff4fa') + plE(0, -76, 32, 5, 'url(#e)') + plP('M-5 -78L-4 -100H4L5 -78Z', '#f4e6f0') + plC(0, -106, 8, '#ffd84a') + plC(-2.4, -109, 2.4, '#fff') + plP('M44 -22H78L66 8H38Z', '#8a6a9a', 'opacity=".16"')) +
      rose(420, 378, 0.72, '#ff7aa8') + rose(612, 386, 0.95, '#ffd0e0') + rose(38, 388, 1, '#ff7aa8') + rose(94, 396, 0.7, '#fff0a8') + SCENE_ART.flower(330, 404, 30, '#fff', '#4f9a4a') + SCENE_ART.flower(462, 412, 26, '#ffd84a', '#4f9a4a')];
  }, live() {
    const jet = (x, d, c, i) => plL(d, c, 4, 'stroke-dasharray="9 7" class="pv-jet" style="animation-delay:-' + i * 0.25 + 's"');
    const flag = (x, y, c, i) => plL('M' + x + ' ' + y + 'v-26', '#fff4ea', 2.4) + plG('class="pv-flag" style="transform-origin:' + x + 'px ' + (y - 20) + 'px;animation-delay:-' + i * 0.4 + 's"', plP('M' + x + ' ' + (y - 26) + 'l24 7l-24 7Z', c));
    const fly = (x, y, c, i) => plG('class="pv-fly" style="animation-delay:-' + i * 1.7 + 's"', plAt(x, y, plG('class="pv-flap" style="animation-delay:-' + i * 0.1 + 's"', plP('M0 0Q-13 -14 -14 -2Q-12 5 0 0Q-9 9 -6 11Q-1 11 0 0ZM0 0Q13 -14 14 -2Q12 5 0 0Q9 9 6 11Q1 11 0 0Z', c)) + plL('M0 -4V6', '#3a2a4a', 2)));
    return flag(172, 94, '#ffd84a', 0) + flag(92, 126, '#ff6a9a', 1) + flag(256, 138, '#ff6a9a', 2) +
      jet(0, 'M520 272Q500 250 488 304', '#eafaff', 0) + jet(0, 'M520 272Q540 250 552 304', '#eafaff', 1) + jet(0, 'M486 308Q470 312 464 358', '#d8f4ff', 2) + jet(0, 'M554 308Q570 312 576 358', '#d8f4ff', 3) + jet(0, 'M506 311Q500 330 498 360', '#d8f4ff', 1.5) + jet(0, 'M534 311Q540 330 542 360', '#d8f4ff', 2.5) +
      fly(420, 270, '#ff9ac8', 0) + fly(360, 210, '#8ad0ff', 1) + fly(596, 270, '#ffe27a', 2) + fly(50, 300, '#c8a0ff', 3) +
      [['#ff6a8a', 392, 116, 0], ['#ffc83a', 466, 92, 1.3]].map(([c, x, y, i]) => plG('class="pv-bob" style="animation-delay:-' + i + 's"', plAt(x, y, plP('M-24 -4Q-24 -34 0 -34Q24 -34 24 -4Q18 12 8 20H-8Q-18 12 -24 -4Z', c) + plP('M-10 -4Q-10 -34 0 -34Q10 -34 10 -4Q8 12 4 20H-4Q-8 12 -10 -4Z', '#fff', 'opacity=".75"') + plL('M-7 20L-5 28M7 20L5 28', '#6a4030', 1.4) + plR(-7, 28, 14, 10, '#a8703c', 2.4), i ? 0.66 : 1))).join('');
  } },

  // ---------- Библиотека волшебника ----------
  library: { ground: '#7a4a34', back: '#33225c', draw() {
    const r = sceneRnd(505), cols = ['#e0605a', '#4a8ae0', '#f0b03a', '#4fae7a', '#a86ae0', '#e87ab0', '#3fb0c0', '#d88a4a'];
    const shelf = (x, w) => { let s = plR(x, 70, w, 292, '#5a3423', 5) + plR(x + 7, 78, w - 14, 280, '#3a2018', 2); [132, 188, 244, 300, 354].forEach((y, q) => { let u = x + 9; while (u < x + w - 18) { const bw = 7 + r() * 8, bh = 30 + r() * 14, c = cols[Math.floor(r() * 8)]; if (r() < 0.12) { u += 13; continue; } if (u + bw > x + w - 9) break; s += plR(scN(u), scN(y - bh), scN(bw), scN(bh), c, 1.4) + plR(scN(u), scN(y - bh + 6), scN(bw), 2.4, '#ffe6a8', 0, 'opacity=".75"') + plR(scN(u), scN(y - bh), 1.8, scN(bh), '#fff', 0, 'opacity=".25"'); u += bw + 1; } s += plR(x + 3, y, w - 6, 7, '#8a5638', 1) + plR(x + 3, y, w - 6, 2, '#c08458', 1); }); return s + plP('M' + (x - 6) + ' 72Q' + (x + w / 2) + ' 44 ' + (x + w + 6) + ' 72V82H' + (x - 6) + 'Z', '#8a5638') + plP('M' + (x - 6) + ' 72Q' + (x + w / 2) + ' 44 ' + (x + w + 6) + ' 72', 'none', 'stroke="#d49a68" stroke-width="3"'); };
    return [plLin('s', [[0, '#2a1a52'], [1, '#5c3a78']]) + plLin('n', [[0, '#0f1a4e'], [0.6, '#3a4aa8'], [1, '#8a7ae0']]) + plLin('f', [[0, '#a86a48'], [1, '#5e3626']]) + plRad('o', [[0, '#fff'], [0.35, '#d8b8ff'], [0.75, '#8a5ae8'], [1, '#4a2aa0']], 0.36, 0.3) + plGlow('y', '#ffcf6a') + plGlow('v', '#b88aff') + plRad('u', [[0, '#fff8d8'], [1, '#f4d88a']], 0.4, 0.35) + plLin('d', [[0, '#8a5638'], [1, '#57311f']]),
      plR(0, 0, 640, 440, 'url(#s)') + plG('opacity=".14"', [...Array(6).keys()].map(j => [...Array(12).keys()].map(i => plP('M' + (i * 56 + (j % 2) * 28 + 6) + ' ' + (j * 58 + 20) + 'l3 7l7 1l-5 5l1 7l-6 -3l-6 3l1 -7l-5 -5l7 -1Z', '#ffe08a')).join('')).join('')) +
      // окно
      plP('M238 300V140Q320 34 402 140V300Z', '#8a5638') + plP('M249 290V144Q320 52 391 144V290Z', 'url(#n)') + plC(352, 138, 40, 'url(#y)') + plC(352, 138, 19, 'url(#u)') + plDots(8, 34, 254, 100, 130, 180, '#fff', 0.7, 1.1) + plP('M249 290V262Q286 236 320 258T391 250V290Z', '#1a2558') + plP('M276 262V240L284 226L292 240V262ZM300 262V248L306 238L312 248V262Z', '#101a42') + plR(281, 244, 5, 7, '#ffd86a') +
      plL('M320 66V290M249 176H391M249 234H391', '#8a5638', 5.4) + plP('M238 300V140Q320 34 402 140V300', 'none', 'stroke="#d49a68" stroke-width="3"') + plP('M222 112Q236 92 262 100Q250 180 232 236Q224 290 228 316H206Q204 200 222 112ZM418 112Q404 92 378 100Q390 180 408 236Q416 290 412 316H434Q436 200 418 112Z', '#a83a5e') + plP('M222 112Q236 92 262 100Q246 160 226 220Q214 170 222 112ZM418 112Q404 92 378 100Q394 160 414 220Q426 170 418 112Z', '#d0527a') + plR(196, 92, 248, 9, '#ffcf5a', 4.5) + plC(196, 96, 8, '#ffe08a') + plC(444, 96, 8, '#ffe08a') + plR(230, 296, 180, 12, '#a86a48', 3) +
      shelf(18, 158) + shelf(464, 158) +
      plP('M0 356H640V440H0Z', 'url(#f)') + plP('M0 356H640V361H0Z', '#d49a68', 'opacity=".6"') + plL('M60 361L20 440M150 361L120 440M240 361L226 440M330 361L334 440M420 361L440 440M510 361L546 440M600 361L640 420', '#4a281a', 2.4, 'opacity=".55"') +
      plE(320, 404, 214, 28, '#7a3a8a') + plE(320, 404, 198, 24, '#a85ab0') + plE(320, 404, 176, 19.6, '#7a3a8a') + plE(320, 404, 164, 17, '#5a4ac0') + [[220, 404], [262, 414], [320, 418], [378, 414], [420, 404], [262, 394], [378, 394], [320, 390]].map(([x, y]) => plP('M' + x + ' ' + (y - 5) + 'l2 3l4 .6l-3 2.6l.8 4l-3.8 -1.8l-3.8 1.8l.8 -4l-3 -2.6l4 -.6Z', '#ffe08a')).join('') +
      // стол с шаром слева
      plAt(116, 396, plE(0, 4, 70, 9, 'rgba(20,8,30,.4)') + plC(0, -92, 74, 'url(#v)') + plR(-60, -52, 120, 10, '#b87a50', 4) + plR(-60, -46, 120, 5, '#7a4a34') + plP('M-46 -42H-36L-40 2H-50ZM46 -42H36L40 2H50Z', 'url(#d)') + plR(-42, -30, 84, 6, '#6a3e2a') + plP('M-20 -52Q-18 -64 -11 -66H11Q18 -64 20 -52Z', '#ffcf5a') + plC(0, -84, 25, 'url(#o)') + plE(-9, -94, 7, 5, '#fff', 'opacity=".85"') + plP('M4 -90l3 6l6 1l-5 4l1 6l-5 -3l-5 3l1 -6l-5 -4l6 -1Z', '#fff', 'opacity=".6"') +
        plP('M30 -54Q29 -70 36 -72V-80H42V-72Q49 -70 48 -54Z', '#7af0b8') + plR(34, -83, 10, 5, '#b87a50', 1.6) + plP('M30.4 -60H47.8L48 -54Q39 -51 30 -54Z', '#2fc08a') + plP('M-54 -52L-50 -62L-26 -60L-28 -52Z', '#e0605a') + plP('M-52 -62L-48 -70L-28 -68L-29 -60Z', '#4a8ae0')) +
      // глобус-созвездие справа и стопка книг
      plAt(536, 396, plE(0, 4, 58, 8, 'rgba(20,8,30,.4)') + plR(-38, -10, 72, 12, '#4a8ae0', 3) + plR(-34, -7, 66, 5, '#fff6e0') + plR(-32, -21, 62, 11, '#e0605a', 3) + plR(-28, -18.4, 56, 4.6, '#fff6e0') + plP('M-14 -21Q0 -32 14 -21Z', '#ffcf5a') + plR(-2.6, -34, 5.2, 12, '#e0a53a') + plC(0, -62, 27, '#2a4aa8') + plP('M-20 -78Q-6 -86 2 -78Q0 -64 -12 -64Q-22 -66 -20 -78ZM4 -60Q18 -64 22 -52Q16 -40 6 -44ZM-14 -52Q-6 -54 -4 -46Q-8 -40 -14 -44Z', '#5fd08a') + plE(-9, -73, 6, 4, '#fff', 'opacity=".5"') + plL('M-21 -86A34 34 0 1 0 25 -86', '#ffcf5a', 4) + plC(-21, -86, 4, '#ffe08a') + plC(25, -86, 4, '#ffe08a'))];
  }, live() {
    const book = (x, y, z, c, i) => plG('class="pv-bob" style="animation-delay:-' + i * 1.3 + 's"', plAt(x, y, plG('class="pv-flap" style="animation-duration:1.5s;animation-delay:-' + i * 0.4 + 's"', plP('M0 4Q-16 -10 -34 -4V12Q-16 6 0 18Q16 6 34 12V-4Q16 -10 0 4Z', c) + plP('M0 2Q-15 -11 -31 -6V8Q-15 3 0 14Q15 3 31 8V-6Q15 -11 0 2Z', '#fff8e4') + plL('M-26 -3Q-14 -5 -5 2M-26 2Q-14 0 -5 7M26 -3Q14 -5 5 2M26 2Q14 0 5 7', '#c0a888', 1.4)) + plL('M0 3V15', '#c0a888', 1.6), z));
    const candle = (x, y, i) => plG('class="pv-bob" style="animation-duration:5s;animation-delay:-' + i * 1.1 + 's"', plHalo(x, y - 15, 34, '#ffcf6a', 'style="animation-delay:-' + i * 0.37 + 's"') + plR(x - 5, y - 6, 10, 25, '#fff4dc', 2.4) + plP('M' + (x - 5) + ' ' + (y - 4) + 'h10v5q-2.500 4 -5 0t-5 3Z', '#ffe4b0') + plG('class="pv-flame" style="transform-origin:' + x + 'px ' + (y - 7) + 'px;animation-delay:-' + i * 0.21 + 's"', plP('M' + x + ' ' + (y - 25) + 'q8 10 5 15q-5 5 -10 0q-3 -5 5 -15Z', '#ffb03a') + plP('M' + x + ' ' + (y - 18) + 'q4 6 2 9q-2 3 -4 0q-2 -3 2 -9Z', '#fff6c0')));
    return candle(208, 62, 0) + candle(286, 34, 1) + candle(362, 40, 2) + candle(438, 66, 3) + book(196, 160, 0.86, '#4a8ae0', 0) + book(444, 176, 1, '#e0605a', 1) + book(320, 214, 0.62, '#a86ae0', 2.4) +
      plHalo(116, 312, 58, '#c8a0ff') +
      [[90, 268, '#ffe08a'], [146, 256, '#d8b8ff'], [112, 238, '#fff'], [70, 306, '#fff'], [160, 300, '#ffe08a']].map(([x, y, c], i) => plG('class="pv-star" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + i * 0.6 + 's"', plP('M' + x + ' ' + (y - 8) + 'l1.800 6.200l6.200 1.800l-6.200 1.800l-1.800 6.200l-1.800 -6.200l-6.200 -1.800l6.200 -1.800Z', c))).join('') +
      [[250, 330], [390, 320], [480, 270], [200, 280], [330, 300]].map(([x, y], i) => plC(x, y, 2.2, '#ffe6a8', 'class="pv-fly" style="animation-delay:-' + i * 1.3 + 's"')).join('');
  } }
};

const PLACE_CODES = Object.keys(PLACES);
// Место, которое игрок выбрал для своего питомца (купленное); null — мир Приключения
function myPlace() {
  return typeof petLook !== 'undefined' && petLook && petLook.place && PLACES[petLook.place] && petOwns('place', petLook.place) ? petLook.place : null;
}

// Неподвижная картина: рисуется один раз и дальше берётся из памяти
const placeCache = new Map();
function placeUrl(code) {
  if (!placeCache.has(code)) {
    const [defs, body] = PLACES[code].draw();
    placeCache.set(code, 'url("data:image/svg+xml,' + encodeURIComponent(sceneSvg(SCENE_W, SCENE_H, defs, body)).replace(/'/g, '%27') + '")');
  }
  return placeCache.get(code);
}
// Что движется — отдельным рисунком поверх. Просили меньше движения — его нет
let placeNo = 0;
function placeLiveHtml(code) {
  return '<svg class="pv" viewBox="0 0 ' + SCENE_W + ' ' + SCENE_H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + PLACES[code].live(++placeNo) + '</svg>';
}
// Место целиком: картина и движение в одном кадре
function placeHtml(code, still) {
  return '<span class="place" style="background-image:' + placeUrl(code).replace(/"/g, '&quot;') + '">' + (still ? '' : placeLiveHtml(code)) + '</span>';
}
