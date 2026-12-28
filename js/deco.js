// ================= ЖИВЫЕ РАМКИ, ЭФФЕКТЫ ПОБЕДЫ, КАРТИНКИ ДЛЯ МАГАЗИНА =================
// Рамка из этого файла — не просто цветное кольцо: вокруг кружка что-то кружит,
// горит или плывёт. Два слоя-картинки крутит и качает shop.css (fa-…), поэтому
// это почти ничего не стоит даже в длинном списке друзей.
// Коды лежат в базе (shop_catalog, миграция 070): не переименовывать.

const deRing = (n, f) => Array.from({ length: n }, (_, i) => '<g transform="rotate(' + scN(i * 360 / n) + ' 120 120)">' + f(i) + '</g>').join('');
const deUrl = (s, defs) => bdUrl(240, 240, s, defs);
const deFish = (c, d) => plP('M-13 0L-23 -9Q-20 0 -23 9Z', d) + plE(0, 0, 15, 9.5, c) + plP('M-4 -9.3Q0 0 -4 9.3L1 9.4Q5 0 1 -9.4Z', '#fff', 'opacity=".85"') + plC(8, -2.4, 2.8, '#fff') + plC(8.8, -2.4, 1.5, '#16233f');
const deBolt = seed => { const r = sceneRnd(seed); let d = ''; for (let i = 0; i <= 30; i++) { const a = i % 30 * Math.PI / 15, q = i % 30 === 0 ? 92 : 86 + r() * 17; d += (i ? 'L' : 'M') + scN(120 + Math.cos(a) * q) + ' ' + scN(120 + Math.sin(a) * q); } return d + 'Z'; };
// Кружок — радиусом 80 в середине квадрата 240×240
const FRAME_ART = {
  sakura: () => [
    plC(120, 120, 88, 'none', 'stroke="#7a4a35" stroke-width="7"') + plC(120, 120, 88, 'none', 'stroke="#a8694a" stroke-width="2.6" stroke-dasharray="22 9"') +
      deRing(8, i => plL('M120 32q' + (i % 2 ? 9 : -9) + ' -8 ' + (i % 2 ? 16 : -16) + ' -8', '#7a4a35', 3.4) + plAt(120 + (i % 2 ? 4 : -4), 29, [0, 72, 144, 216, 288].map(a => '<ellipse cx="0" cy="-8" rx="6" ry="8.4" fill="' + (i % 3 ? '#ffc4dc' : '#ff9ec4') + '" transform="rotate(' + a + ')"/>').join('') + plC(0, 0, 4, '#ffe08a'), i % 2 ? 0.95 : 1.2)) +
      deRing(8, i => i % 2 ? '' : '<ellipse cx="146" cy="38" rx="7" ry="4" fill="#8ed07a" transform="rotate(24 146 38)"/>'),
    deRing(7, i => '<path d="M120 12q7 5 0 13q-7 -8 0 -13Z" fill="' + (i % 2 ? '#ffb0d0' : '#ffd8e8') + '" transform="rotate(' + (i * 37) + ' 120 18)"/>')
  ],
  sea: () => [
    plC(120, 120, 89, 'none', 'stroke="#1f8fd0" stroke-width="13"') + deRing(18, () => plP('M104 38q8 -13 16 -13q-3 10 6 12Z', '#8ae4f6')) + plC(120, 120, 84, 'none', 'stroke="#c8f6ff" stroke-width="3"') + deRing(9, i => plC(120, 22 + i % 3 * 5, 3 + i % 3, 'rgba(255,255,255,.3)', 'stroke="#eaffff" stroke-width="1.5"')),
    deRing(3, i => plAt(120, 27, deFish(['#ff9a3a', '#ffd84a', '#ff7ab0'][i], ['#e8641f', '#f0a020', '#d8468a'][i]), 1.1))
  ],
  snow: () => [
    plC(120, 120, 87, 'none', 'stroke="#bfe6fb" stroke-width="9"') + plC(120, 120, 87, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="4 11"') + deRing(12, i => plP(i % 2 ? 'M113 34L120 12L127 34Z' : 'M114 34L120 21L126 34Z', '#e4f6ff', 'stroke="#8fd0f0" stroke-width="1.6"')) + deRing(6, () => '<g transform="translate(145 26) scale(.62)">' + bdFlake('#ffffff') + '</g>'),
    deRing(10, i => plP('M120 ' + (6 + i % 3 * 6) + 'l1.8 5l5 1.8l-5 1.8l-1.8 5l-1.8 -5l-5 -1.8l5 -1.8Z', '#fff'))
  ],
  flame: () => [
    deRing(16, i => plP('M103 42Q100 24 ' + (112 + i % 2 * 6) + ' ' + (6 + i % 3 * 5) + 'Q114 20 122 24Q130 16 128 8Q142 26 137 42Z', i % 2 ? '#ff5a1f' : '#ff7a24')) + plC(120, 120, 86, 'none', 'stroke="#ffb03a" stroke-width="8"'),
    deRing(14, i => plP('M110 40Q107 28 ' + (117 + i % 2 * 4) + ' ' + (19 + i % 3 * 3) + 'Q131 29 130 40Z', i % 2 ? '#ffd24a' : '#ffb52a')) + plC(120, 120, 83, 'none', 'stroke="#fff0a8" stroke-width="4"')
  ],
  orbit: () => [
    plC(120, 120, 88, 'none', 'stroke="#8f7aff" stroke-width="3" opacity=".9"') + deRing(24, i => i % 3 ? '' : plC(120, 32, 1.8, '#fff')) + plAt(120, 32, plC(0, 0, 14, '#ffb35a') + plP('M-13 -5Q0 1 13 -5L13.6 -1Q0 5 -13.6 -1Z', '#fff', 'opacity=".4"') + '<ellipse cx="0" cy="1" rx="22" ry="5" fill="none" stroke="#ffe4b8" stroke-width="3" transform="rotate(-16)"/>' + plP('M-13.8 1.4A14 14 0 0 1 13.4 -3.6L-13.4 3.8Z', '#ffc274')) + plAt(182, 182, plC(0, 0, 8, '#7ad8ff') + plC(-2.6, -2.6, 2.6, '#fff', 'opacity=".7"')),
    plC(120, 120, 103, 'none', 'stroke="#ff8ad8" stroke-width="1.8" stroke-dasharray="3 7" opacity=".9"') + '<g transform="translate(120 17) rotate(90)">' + plP('M-6 0Q-20 -5 -28 0Q-20 5 -6 0Z', '#ffb03a') + plP('M-10 -8Q8 -11 18 0Q8 11 -10 8Z', '#f4f6fc') + plP('M10 -6.500Q16 -3 18 0Q16 3 10 6.500Z', '#ff6b5a') + plP('M-10 -8L-16 -13L-4 -9ZM-10 8L-16 13L-4 9Z', '#ff6b5a') + plC(3, 0, 3.4, '#4fb4ff') + '</g>' + plAt(47, 193, plC(0, 0, 6.5, '#a8f0a0')) + deRing(5, i => plP('M' + (150 + i * 4) + ' 24l1.6 4.400l4.400 1.600l-4.400 1.600l-1.600 4.400l-1.600 -4.400l-4.400 -1.600l4.400 -1.600Z', '#fff6c0'))
  ],
  storm: () => [
    plC(120, 120, 88, 'none', 'stroke="#2a2f8a" stroke-width="12"') + plL(deBolt(7), '#4fd8ff', 7, 'opacity=".4"') + plL(deBolt(7), '#eafcff', 2.6),
    plL(deBolt(23), '#a07aff', 7, 'opacity=".45"') + plL(deBolt(23), '#fff', 2.4) + deRing(5, i => plL('M120 32L' + (114 + i % 2 * 10) + ' 20L' + (124 - i % 2 * 6) + ' 14L118 3', '#c8f4ff', 2.6))
  ]
};
const frameArtCache = {};
// Слои живой рамки: встают вокруг кружка, внутрь которого их вложили. Обычной рамке — ничего
function frameArtHtml(code) {
  if (!code || !FRAME_ART[code]) return '';
  const a = frameArtCache[code] || (frameArtCache[code] = FRAME_ART[code]().map(s => deUrl(s).replace(/"/g, '&quot;')));
  return '<span class="fr-art fa-' + code + '" aria-hidden="true">' + a.map(u => '<i style="background-image:' + u + '"></i>').join('') + '</span>';
}

// ---------- эффекты победы ----------
const wfR = (a, b) => a + Math.random() * (b - a);
const WF_NEW = {
  hearts(big) {
    const c = ['#ff4f78', '#ff7a9e', '#ff9ab4', '#ff5fa8', '#ffd0dc'];
    return Array.from({ length: big ? 40 : 26 }, (_, i) => '<i style="left:' + wfR(2, 96).toFixed(1) + '%;--s:' + wfR(0.5, 1.6).toFixed(2) + ';--x:' + wfR(-50, 50).toFixed(0) + 'px;animation-delay:' + wfR(0, 0.9).toFixed(2) + 's">' +
      '<svg viewBox="-20 -20 40 40" width="40" height="40">' + plP('M0 15C-26 -3 -13 -20 0 -8C13 -20 26 -3 0 15Z', c[i % 5]) + plE(-7, -7, 4, 2.6, '#fff', 'opacity=".7" transform="rotate(-36 -7 -7)"') + '</svg></i>').join('');
  },
  bubbles(big) {
    return Array.from({ length: big ? 34 : 22 }, () => '<i style="left:' + wfR(0, 96).toFixed(1) + '%;--s:' + wfR(0.35, 1.5).toFixed(2) + ';--x:' + wfR(-40, 40).toFixed(0) + 'px;animation-delay:' + wfR(0, 0.9).toFixed(2) + 's"></i>').join('');
  },
  balloons(big) {
    const c = ['#ff5d73', '#ffc83a', '#4cc9f0', '#7adf7a', '#b388ff', '#ff9f4a'];
    return Array.from({ length: big ? 18 : 12 }, (_, i) => '<i style="left:' + (i * 100 / (big ? 18 : 12) + wfR(-3, 3)).toFixed(1) + '%;--s:' + wfR(0.75, 1.35).toFixed(2) + ';--x:' + wfR(-30, 30).toFixed(0) + 'px;animation-delay:' + wfR(0, 0.8).toFixed(2) + 's">' +
      '<svg viewBox="0 0 60 130" width="60" height="130">' + plL('M30 74q-9 14 0 28t0 26', 'rgba(255,255,255,.8)', 1.8) + plP('M30 72L23 79H37Z', c[i % 6]) + plP('M30 2C48 2 57 16 57 34C57 54 42 70 30 73C18 70 3 54 3 34C3 16 12 2 30 2Z', c[i % 6]) + plE(18, 22, 7, 12, '#fff', 'opacity=".45" transform="rotate(24 18 22)"') + plP('M57 34C57 54 42 70 30 73C44 62 50 46 48 22C54 24 57 28 57 34Z', '#000', 'opacity=".12"') + '</svg></i>').join('');
  },
  rocket() {
    let s = '<b class="wf-ship"><svg viewBox="0 0 120 250" width="120" height="250">' + '<g class="wf-fire">' + plP('M38 168Q34 214 60 248Q86 214 82 168Z', '#ff7a24') + plP('M47 168Q44 202 60 226Q76 202 73 168Z', '#ffd24a') + '</g>' +
      plP('M34 118L6 160L12 172L40 146ZM86 118L114 160L108 172L80 146Z', '#f0505a') + plP('M32 150Q14 60 60 4Q106 60 88 150Z', '#f7f8fd') + plP('M60 4Q106 60 88 150H70Q86 66 60 4Z', '#c4cbe0') + plP('M41 46Q48 20 60 4Q72 20 79 46Q60 54 41 46Z', '#f0505a') + plC(60, 82, 17, '#6d76a0') + plC(60, 82, 12, '#6fdcff') + plC(56, 78, 4, '#fff', 'opacity=".9"') + plR(30, 146, 60, 11, '#ffc83a', 5) + plP('M44 157H76L82 170H38Z', '#566088') + '</svg></b>';
    for (let i = 0; i < 20; i++) s += '<u style="left:' + wfR(-90, 90).toFixed(0) + 'px;--s:' + wfR(0.6, 1.7).toFixed(2) + ';animation-delay:' + (0.35 + i * 0.045).toFixed(2) + 's"></u>';
    for (let i = 0; i < 22; i++) s += '<s style="left:' + wfR(4, 96).toFixed(0) + '%;top:' + wfR(4, 70).toFixed(0) + '%;font-size:' + wfR(12, 30).toFixed(0) + 'px;animation-delay:' + wfR(0.7, 1.8).toFixed(2) + 's">✦</s>';
    return s;
  },
  rainbow() {
    const c = ['#ff5a6a', '#ff9f3a', '#ffe04a', '#5fd87a', '#4fb4ff', '#a07aff'];
    let s = '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet">' + c.map((x, i) => '<path pathLength="100" d="M' + (14 + i * 14) + ' 262A' + (186 - i * 14) + ' ' + (186 - i * 14) + ' 0 0 1 ' + (386 - i * 14) + ' 262" fill="none" stroke="' + x + '" stroke-width="14.6" style="--d:' + (i * 0.06).toFixed(2) + 's"/>').join('') + '</svg>';
    s += '<em class="l">' + '<svg viewBox="-80 -50 160 80">' + plCloud(0, 0, 1.1, '#fff', '#dfe8ff') + '</svg></em><em class="r"><svg viewBox="-80 -50 160 80">' + plCloud(0, 0, 1.1, '#fff', '#dfe8ff') + '</svg></em>';
    for (let i = 0; i < 26; i++) { const a = Math.PI * wfR(0.06, 0.94); s += '<s style="left:' + (50 - Math.cos(a) * wfR(26, 50)).toFixed(0) + '%;top:' + (64 - Math.sin(a) * wfR(14, 36)).toFixed(0) + '%;font-size:' + wfR(12, 28).toFixed(0) + 'px;animation-delay:' + wfR(0.6, 1.7).toFixed(2) + 's">✦</s>'; }
    return s;
  },
  // Парад: по экрану пробегают питомцы игрока, своего ещё нет — все восемь
  parade() {
    const mine = PETS.filter(k => petOwns('pet', k)), list = mine.length ? mine : PETS, run = list.length < 4 ? list.concat(list, list).slice(0, 4) : list;
    let s = '<b class="wf-road">' + run.map((k, i) => '<i style="--i:' + i + ';animation-delay:-' + (i * 0.17).toFixed(2) + 's"><img src="' + petImg(k, 'happy', petOwns('pet', k) ? petSkinOn(k) : null) + '" alt=""></i>').join('') + '</b>';
    const c = ['#ff5d73', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
    for (let i = 0; i < 34; i++) s += '<q style="left:' + wfR(0, 100).toFixed(1) + '%;background:' + c[i % 5] + ';--r:' + wfR(-540, 540).toFixed(0) + 'deg;--x:' + wfR(-60, 60).toFixed(0) + 'px;animation-delay:' + wfR(0, 1.2).toFixed(2) + 's;animation-duration:' + wfR(1.6, 2.5).toFixed(2) + 's"></q>';
    return s;
  }
};
const WF_LONG = { rocket: 3300, rainbow: 3400, parade: 4200, balloons: 3600 };

// ---------- картинки эффектов для магазина: ночное небо и сам эффект ----------
const wfSky = (a, b) => '<rect width="160" height="100" fill="url(#wg)"/>' + plDots(41, 26, 0, 0, 160, 70, '#fff', 0.4, 0.8) + (a || '') + (b || '');
const wfBurst = (x, y, r, c) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, u = Math.cos(a), v = Math.sin(a); return plL('M' + scN(x + u * r * 0.35) + ' ' + scN(y + v * r * 0.35) + 'L' + scN(x + u * r * 0.86) + ' ' + scN(y + v * r * 0.86), c, 2.2) + plC(scN(x + u * r), scN(y + v * r), 2.2, '#fff'); }).join('');
const WINFX_ART = {
  confetti: () => { const r = sceneRnd(3), c = ['#ff5d73', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f1c']; let s = ''; for (let i = 0; i < 42; i++) { const x = scN(r() * 156), y = scN(r() * 94); s += plR(x, y, 6, 9, c[i % 6], 1.4, 'transform="rotate(' + scN(r() * 180) + ' ' + x + ' ' + y + ')"'); } return s; },
  fireworks: () => plG('class="pv-star" style="transform-origin:46px 40px"', wfBurst(46, 40, 27, '#ffd166')) + plG('class="pv-star" style="transform-origin:112px 32px;animation-delay:-1.2s"', wfBurst(112, 32, 22, '#ff5d73')) + plG('class="pv-star" style="transform-origin:92px 72px;animation-delay:-2.2s"', wfBurst(92, 72, 18, '#4cc9f0')),
  lightning: () => plG('class="pv-lit"', plL('M52 0L40 30L58 36L38 98M112 0L122 26L104 38L118 60L108 98', '#7df9ff', 8, 'opacity=".35"') + plL('M52 0L40 30L58 36L38 98M112 0L122 26L104 38L118 60L108 98', '#fff6a8', 3)),
  meteors: () => [[30, 66, 1.2], [84, 42, 1], [128, 72, 0.9], [62, 88, 0.7], [142, 30, 0.7]].map(([x, y, z], i) => plAt(x, y, '<path d="M0 0L44 -30L6 4Z" fill="#ffe08a" opacity=".55"/>' + plC(0, 0, 5, '#fff6c8') + plC(0, 0, 9, '#ffd166', 'opacity=".35"'), z)).join(''),
  hearts: () => [[34, 60, 1], [80, 34, 1.35], [124, 62, 1.05], [58, 86, 0.6], [104, 88, 0.6], [22, 24, 0.55], [140, 22, 0.6]].map(([x, y, z], i) => plG('class="pv-bob" style="animation-duration:' + (3 + i % 3) + 's;animation-delay:-' + i * 0.6 + 's"', plAt(x, y, plP('M0 15C-26 -3 -13 -20 0 -8C13 -20 26 -3 0 15Z', ['#ff4f78', '#ff7a9e', '#ff9ab4'][i % 3]) + plE(-7, -6, 3.6, 2.4, '#fff', 'opacity=".75"'), z))).join(''),
  bubbles: () => [[32, 64, 17], [76, 38, 23], [124, 60, 19], [54, 24, 8], [104, 84, 9], [146, 24, 10], [16, 28, 7], [84, 82, 6]].map(([x, y, r], i) => plG('class="pv-bob" style="animation-duration:' + (3.4 + i % 3) + 's;animation-delay:-' + i * 0.7 + 's"', plC(x, y, r, 'rgba(150,226,255,.22)', 'stroke="#d8f6ff" stroke-width="1.8"') + plE(x - r * 0.36, y - r * 0.4, r * 0.26, r * 0.16, '#fff', 'transform="rotate(-36 ' + scN(x - r * 0.36) + ' ' + scN(y - r * 0.4) + ')"') + plL('M' + scN(x + r * 0.2) + ' ' + scN(y + r * 0.76) + 'q' + scN(r * 0.44) + ' ' + scN(-r * 0.12) + ' ' + scN(r * 0.52) + ' ' + scN(-r * 0.5), '#ffb8f0', 1.8))).join(''),
  balloons: () => [[30, 46, '#ff5d73', 1], [62, 32, '#ffc83a', 1.15], [98, 40, '#4cc9f0', 1.1], [130, 50, '#7adf7a', 0.95], [80, 66, '#b388ff', 0.8]].map(([x, y, c, z], i) => plG('class="pv-bob" style="animation-duration:' + (3.6 + i % 3) + 's;animation-delay:-' + i * 0.8 + 's"', plAt(x, y, plL('M0 22q-5 10 0 20t0 18', '#fff', 1.4, 'opacity=".8"') + plP('M0 21L-4 26H4Z', c) + plP('M0 -24C12 -24 18 -14 18 -3C18 10 8 20 0 22C-8 20 -18 10 -18 -3C-18 -14 -12 -24 0 -24Z', c) + plE(-7, -11, 4, 7, '#fff', 'opacity=".5" transform="rotate(24 -7 -11)"'), z))).join(''),
  rocket: () => plP('M0 100Q20 78 44 90Q62 70 84 88Q104 72 122 90Q140 80 160 100Z', '#dfe6ff') + plG('class="pv-bob" style="animation-duration:3s"', '<g transform="translate(82 46) rotate(16)">' + plP('M-9 22Q-12 44 0 58Q12 44 9 22Z', '#ff7a24', 'class="pv-lit" style="animation-duration:.5s"') + plP('M-5 22Q-6 36 0 44Q6 36 5 22Z', '#ffe06a') + plP('M-14 6L-27 26L-12 20ZM14 6L27 26L12 20Z', '#f0505a') + plP('M-15 20Q-23 -18 0 -42Q23 -18 15 20Z', '#f7f8fd') + plP('M0 -42Q23 -18 15 20H6Q14 -16 0 -42Z', '#c4cbe0') + plP('M-10 -24Q-6 -34 0 -42Q6 -34 10 -24Q0 -20 -10 -24Z', '#f0505a') + plC(0, -7, 7.4, '#6d76a0') + plC(0, -7, 5, '#6fdcff') + plR(-15, 17, 30, 6, '#ffc83a', 3) + '</g>'),
  rainbow: () => ['#ff5a6a', '#ff9f3a', '#ffe04a', '#5fd87a', '#4fb4ff', '#a07aff'].map((c, i) => '<path d="M' + (18 + i * 6.4) + ' 88A' + scN(62 - i * 6.4) + ' ' + scN(62 - i * 6.4) + ' 0 0 1 ' + (142 - i * 6.4) + ' 88" fill="none" stroke="' + c + '" stroke-width="6.8"/>').join('') + plCloud(34, 86, 0.42, '#fff', '#dfe8ff') + plCloud(126, 86, 0.42, '#fff', '#dfe8ff') + [[40, 26], [122, 28], [80, 12]].map(([x, y], i) => plG('class="pv-star" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:-' + i + 's"', plP('M' + x + ' ' + (y - 8) + 'l1.800 6.200l6.200 1.800l-6.200 1.800l-1.800 6.200l-1.800 -6.200l-6.200 -1.800l6.200 -1.800Z', '#fff6c0'))).join(''),
  parade: () => plR(0, 84, 160, 16, '#5f4ad0') + plR(0, 84, 160, 3, '#a898ff') + ['penguin', 'badger', 'owl'].map((k, i) => plG('class="wf-hop" style="animation-delay:-' + i * 0.2 + 's"', '<image href="' + petImg(k, 'happy') + '" x="' + (4 + i * 50) + '" y="32" width="54" height="54"/>')).join('')
};
const WINFX_SKY = { bubbles: ['#0f4f8a', '#2a9ac8'], hearts: ['#5a1a5e', '#c8508a'], balloons: ['#3a6ad8', '#8fd0f6'], rainbow: ['#4a6ad8', '#b8c8ff'], parade: ['#2a1a6e', '#7a5ae0'], rocket: ['#140a3c', '#4a2a90'], confetti: ['#33236e', '#6a4ad0'] };
let wfNo = 0;
function winFxArtHtml(code) {
  const g = 'wg' + (++wfNo), c = WINFX_SKY[code] || ['#120c38', '#3a2a80'];
  return '<svg class="wf-art" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + plLin(g, [[0, c[0]], [1, c[1]]]) + '</defs>' + wfSky(WINFX_ART[code]()).replace('url(#wg)', 'url(#' + g + ')') + '</svg>';
}
