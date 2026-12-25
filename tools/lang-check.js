// Полнота и чистота текстов на всех языках:  node tools/lang-check.js [язык …]
// Образец — английский (US). У каждого языка те же ключи, той же формы, с теми же
// {подстановками} и значками; ни чужих букв, ни пропусков. Нет перевода — ошибка,
// а не чужой язык на экране. Этот же список проверяет npm test
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const LANGS = ['ru', 'en-GB', 'en', 'de', 'fr', 'es', 'zh'];
// Что в текстах языка встретиться не может. Латиница в русском и китайском — кроме имён ниже
const ALIEN = {
  ru: /[\u4e00-\u9fff]|[A-Za-z]{2,}/, en: /[а-яё\u4e00-\u9fff«»„]/i, 'en-GB': /[а-яё\u4e00-\u9fff«»„]/i,
  fr: /[а-яё\u4e00-\u9fff“”„]/i, de: /[а-яё\u4e00-\u9fff«»”]/i, es: /[а-яё\u4e00-\u9fff“”„]/i,
  zh: /[а-яё«»„]|[A-Za-z]{2,}|[\u4e00-\u9fff][,.!?:;](?!\d)/i
};
const PROPER = /Hot or Cold|Zz+|PIN|QR|https?:\S+|<[^>]+>|&nbsp;|\{\w+\}|Safari|Chrome|iPhone|iPad|Android|Wi.?Fi|Instagram|WhatsApp|Telegram/g;

function flat(o, p, out) {
  for (const k in o) {
    const v = o[k], at = p ? p + '.' + k : k;
    if (v && typeof v === 'object') { out[at] = Array.isArray(v) ? '[' + v.length + ']' : '{}'; flat(v, at, out); } else out[at] = v;
  }
  return out;
}
const holes = s => (String(s).match(/\{\w+\}|<\/?\w+/g) || []).sort().join(' ');
const icons = s => (String(s).match(/\p{Extended_Pictographic}/gu) || []).sort().join('');

function load() {
  const box = { i18n: {}, ADV_PACKS: {} };
  const mix = new Function(fs.readFileSync(path.join(ROOT, 'js/lang.js'), 'utf8').match(/function langMix[\s\S]*?\n}/)[0] + ';return langMix')();
  const run = f => fs.existsSync(path.join(ROOT, f)) && new Function('i18n', 'ADV_PACKS', 'langMix', fs.readFileSync(path.join(ROOT, f), 'utf8'))(box.i18n, box.ADV_PACKS, mix);
  for (const l of ['en', 'ru', 'fr', 'de', 'es', 'zh', 'en-GB']) { run('js/i18n-' + l + '.js'); run('js/adv-' + l + '.js'); }
  return box;
}
// Список бед: строки «язык: ключ — что не так»
function langProblems(only) {
  const box = load(), bad = [];
  for (const l of (only && only.length ? only : LANGS)) for (const [name, D] of [['i18n', box.i18n], ['adv', box.ADV_PACKS]]) {
    const say = (k, what) => bad.push(l + ' ' + name + ': ' + k + ' — ' + what);
    if (!D[l]) { say('*', 'нет файла'); continue; }
    const en = flat(D.en, '', {}), me = flat(D[l], '', {});
    for (const k in en) {
      if (!(k in me)) { say(k, 'нет перевода'); continue; }
      const a = en[k], b = me[k];
      // Русскому нужны три формы числа, остальным — две
      if (/^\[\d+\]$/.test(a) && a !== b && !(l === 'ru' && /[Ff]orms$/.test(k) && b === '[3]')) say(k, 'длина ' + b + ' вместо ' + a);
      if (typeof a !== typeof b) say(k, typeof b + ' вместо ' + typeof a);
      if (typeof a !== 'string' || typeof b !== 'string') continue;
      if (!b.trim() && a.trim()) say(k, 'пусто');
      if (holes(a) !== holes(b)) say(k, 'подстановки «' + holes(b) + '» вместо «' + holes(a) + '»');
      const x = b.replace(PROPER, ''), m = ALIEN[l].exec(x);
      if (m) say(k, 'чужое «' + m[0] + '»: ' + b.slice(0, 80));
      if (l === 'es' && (b.split('¡').length !== b.split('!').length || b.split('¿').length !== b.split('?').length)) say(k, '¡! ¿?: ' + b.slice(0, 80));
      // Одно-два слова совпасть могут («Radar», «Panda»), фраза — нет
      if (/^(de|fr|es)$/.test(l) && ((a === b && (a.replace(PROPER, '').match(/[a-z]{2,}/gi) || []).length > 2) || /(?<!\p{L})(the|you|your|with|and|for|is)(?!\p{L})/iu.test(b))) say(k, 'по-английски: ' + b.slice(0, 60));
    }
    for (const k in me) if (!(k in en) && !(l === 'ru' && /[Ff]orms\.2$/.test(k))) say(k, 'лишний ключ');
    if (name === 'adv' && new Set(D[l].names).size !== D[l].names.length) say('names', 'имена повторяются');
  }
  return bad;
}
module.exports = { langProblems, load, flat, holes, icons, LANGS };
if (require.main === module) {
  const bad = langProblems(process.argv.slice(2));
  bad.slice(0, 80).forEach(x => console.log(x));
  console.log(bad.length ? 'ошибок: ' + bad.length : 'тексты в порядке');
  process.exit(bad.length ? 1 : 0);
}
