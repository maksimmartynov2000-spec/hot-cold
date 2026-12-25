// British English — поправки к американскому:  node tools/en-gb.js
// Пишет js/i18n-en-GB.js и js/adv-en-GB.js: только те строки, что отличаются
// (langMix в js/lang.js накладывает их на английские). Поменяли английские тексты —
// запустите ещё раз; забыли — упадёт проверка «поправки British English свежие»
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// Слова: американское → британское. Заглавная буква сохраняется
const WORDS = {
  color: 'colour', colors: 'colours', colorful: 'colourful', colored: 'coloured', favorite: 'favourite', favorites: 'favourites',
  neighbor: 'neighbour', neighbors: 'neighbours', honor: 'honour', harbor: 'harbour', humor: 'humour', armor: 'armour', armored: 'armoured',
  center: 'centre', meter: 'metre', meters: 'metres', theater: 'theatre', gray: 'grey', defense: 'defence', marvelous: 'marvellous',
  traveler: 'traveller', travelers: 'travellers', traveling: 'travelling', canceled: 'cancelled', canceling: 'cancelling', jewelry: 'jewellery',
  toward: 'towards', mustache: 'moustache', mustached: 'moustached', cozy: 'cosy', pajama: 'pyjama', pajamas: 'pyjamas',
  math: 'maths', mom: 'mum', mommy: 'mummy', ladybug: 'ladybird', airplane: 'aeroplane', soccer: 'football', vacation: 'holiday',
  hypnotized: 'hypnotised', organized: 'organised', realize: 'realise', recognize: 'recognise', plow: 'plough', mold: 'mould', fulfill: 'fulfil', skillful: 'skilful'
};
// А здесь отличается не слово, а оборот: ключ → строка целиком
const LINES = { i18n: {}, adv: {} };

const RE = new RegExp('\\b(' + Object.keys(WORDS).join('|') + ')\\b', 'gi');
const british = s => s.replace(RE, w => {
  const g = WORDS[w.toLowerCase()];
  return w === w.toUpperCase() && w.length > 1 ? g.toUpperCase() : w[0] !== w[0].toLowerCase() ? g[0].toUpperCase() + g.slice(1) : g;
});
// Дерево поправок: только изменившиеся строки, у списков — номера вместо ключей
function diff(o, lines, at) {
  const out = {};
  for (const k in o) {
    const p = at ? at + '.' + k : k, v = o[k];
    if (v && typeof v === 'object') { const d = diff(v, lines, p); if (Object.keys(d).length) out[k] = d; }
    else if (typeof v === 'string') { const g = lines[p] || british(v); if (g !== v) out[k] = g; }
  }
  return out;
}
function made() {
  const box = { i18n: {}, ADV_PACKS: {} };
  for (const f of ['js/i18n-en.js', 'js/adv-en.js']) new Function('i18n', 'ADV_PACKS', fs.readFileSync(path.join(ROOT, f), 'utf8'))(box.i18n, box.ADV_PACKS);
  const file = (base, d) => '// English (UK): только отличия от English (US). Пишет tools/en-gb.js — руками не править\n' + base + '[\'en-GB\'] = langMix(' + base + '.en, ' + JSON.stringify(d, null, 1) + ');\n';
  return {
    'js/i18n-en-GB.js': file('i18n', diff(box.i18n.en, LINES.i18n, '')),
    'js/adv-en-GB.js': file('ADV_PACKS', diff(box.ADV_PACKS.en, LINES.adv, ''))
  };
}
module.exports = { made, british };
if (require.main === module) {
  const m = made();
  for (const f in m) { fs.writeFileSync(path.join(ROOT, f), m[f]); console.log(f, m[f].length); }
}
