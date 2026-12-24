// Значки интерфейса — одним стилем на всех телефонах. Системные эмодзи у
// каждого свои (на iPhone монета серая, на старых Android её нет вовсе),
// поэтому в кнопках, окнах и подписях они заменяются рисунком из icons/ui.
// Сам эмодзи остаётся внутри невидимым (artSpan): текст строки прежний — его
// читает диктор, находит поиск и тесты. Рисунки — Microsoft Fluent Emoji (MIT);
// их список — UI_ICONS в art.js: его же кладёт в кеш service worker
// Монета и кристалл — свои, рисунком из art.js
const svgUrl = svg => 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
const UI_OWN = { '1fa99': svgUrl(coinSvg(48)), '1f48e': svgUrl(gemSvg(48)) };

// Целый эмодзи: не часть составного (семья, профессия) и без цвета кожи
const UI_ICON_RE = new RegExp('(?:' + UI_ICONS.concat(Object.keys(UI_OWN)).map(h => '\\u{' + h + '}').join('|') +
  ')\\ufe0f?(?![\\u200d\\u{1f3fb}-\\u{1f3ff}])', 'gu');
const UI_SKIP = 'script,style,textarea,input,select,option,svg,.em-art,.no-art,[contenteditable]';

function dressText(node) {
  const text = node.nodeValue;
  UI_ICON_RE.lastIndex = 0;
  if (!text || !UI_ICON_RE.test(text)) return;
  const p = node.parentElement;
  if (!p || p.closest(UI_SKIP)) return;
  const frag = document.createDocumentFragment();
  let at = 0;
  text.replace(UI_ICON_RE, (m, i) => {
    if (i && text[i - 1] === '\u200d') return m;
    const hex = m.codePointAt(0).toString(16);
    // «5 💎.» — число, значок и точка держатся вместе, на одной строке
    const lead = (/[+−-]?\d+[ \u00a0]?$/.exec(text.slice(at, i)) || [''])[0];
    if (i - lead.length > at) frag.appendChild(document.createTextNode(text.slice(at, i - lead.length)));
    const el = document.createElement('span');
    el.className = 'em-art';
    el.style.backgroundImage = 'url("' + (UI_OWN[hex] || uiIconFile(hex)) + '")';
    const inner = document.createElement('span');
    inner.textContent = m;
    el.appendChild(inner);
    at = i + m.length;
    const tail = (/^[,.;:!?…»)]+/.exec(text.slice(at)) || [''])[0];
    if (lead || tail) {
      const keep = document.createElement('span');
      keep.className = 'em-keep';
      keep.append(lead, el, tail);
      frag.appendChild(keep);
      at += tail.length;
    } else frag.appendChild(el);
    return m;
  });
  if (at < text.length) frag.appendChild(document.createTextNode(text.slice(at)));
  // Прямо внутри flex или grid каждый кусок стал бы отдельной колонкой и строка
  // разъехалась бы по краям — держим её вместе
  if (frag.childNodes.length > 1 && /flex|grid/.test(getComputedStyle(p).display)) {
    const line = document.createElement('span');
    line.className = 'em-line';
    line.appendChild(frag);
    node.replaceWith(line);
    return;
  }
  node.replaceWith(frag);
}
function dressIcons(root) {
  if (root.nodeType === 3) { dressText(root); return; }
  if (root.nodeType !== 1 || !root.isConnected) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (walk.nextNode()) list.push(walk.currentNode);
  list.forEach(dressText);
}
// Игра рисует строки во многих местах — следим за страницей, а не за каждой.
// Замена успевает до показа кадра: системный эмодзи не мелькает
if (window.MutationObserver) {
  new MutationObserver(list => list.forEach(m => {
    if (m.type === 'characterData') dressText(m.target);
    else m.addedNodes.forEach(dressIcons);
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
}
dressIcons(document.body);
