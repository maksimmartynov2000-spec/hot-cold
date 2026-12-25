// Отметка комплекта: страница, стили и скрипты всегда одной версии (зачем — в
// sw.js). Поменяли любой из этих файлов — запустите:
//   node tools/stamp.js
// Отметка — отпечаток содержимого: SHA-256 от index.html (без самой отметки) и
// всех файлов по порядку. Рядом, в data-sums, — отпечаток каждого файла: тексты
// других языков приезжают позже остальных, и сверить их надо по одному.
// Забыли запустить — упадёт проверка «отметка комплекта» в npm test
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
// Их в index.html нет: тексты (язык выбирает js/lang.js) и QR-код
const TEXTS = ['ru', 'en', 'en-GB', 'de', 'fr', 'es', 'zh'];
const LATER = TEXTS.map(l => 'js/i18n-' + l + '.js').concat(TEXTS.map(l => 'js/adv-' + l + '.js'), 'vendor/qrcode.js');
const LINK = /(<(?:script src|link rel="stylesheet" href)=")([^"?]+\.(?:js|css))(?:\?v=[0-9a-f]*)?"/g;
const META = /<meta name="build" content="([0-9a-f]*)" data-files="[^"]*"(?: data-sums="[^"]*")? \/>/;
const sum = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 12);

// read(файл) → текст: проверкам удобно подставить «следующую версию» игры
function stamped(read) {
  read = read || (f => fs.readFileSync(path.join(ROOT, f), 'utf8'));
  const was = read('index.html');
  if (!META.test(was)) throw new Error('в index.html нет <meta name="build" content="" data-files="" />');
  const files = [...was.matchAll(LINK)].map(m => m[2]).concat(LATER);
  // Сначала страница с пустой отметкой — от неё и считаем
  const bare = was.replace(LINK, '$1$2?v="').replace(META, '<meta name="build" content="" data-files="' + files.join(' ') +
    '" data-sums="' + files.map(f => sum(read(f))).join(' ') + '" />');
  const id = sum([bare].concat(...files.map(f => [f, read(f)])).join('\n'));
  const page = bare.replace(LINK, '$1$2?v=' + id + '"').replace('<meta name="build" content=""', '<meta name="build" content="' + id + '"');
  return { id, files, page, was };
}

module.exports = { stamped };

if (require.main === module) {
  const s = stamped();
  if (s.page !== s.was) fs.writeFileSync(path.join(ROOT, 'index.html'), s.page);
  console.log((s.page === s.was ? 'Отметка на месте: ' : 'Новая отметка: ') + s.id + ', файлов ' + s.files.length);
}
