// ================= ЯЗЫКИ =================
// Первым из всех: языком говорит уже заставка. Тексты игры — по файлу на язык
// (js/i18n-<код>.js), при запуске грузится один, выбранный (js/i18n.js); тексты
// Приключения — так же (js/adv-<код>.js). Остальные языки service worker
// докачивает в фоне, поэтому язык меняется и без интернета.
// en — English (US): код прежний, у игравших раньше выбор не сбивается.
// en-GB — только отличия от него (langMix), поэтому следом за ним
const LANGS = [
  { id: 'ru', name: 'Русский', html: 'ru' },
  { id: 'en-GB', name: 'English (UK)', html: 'en-GB', base: 'en' },
  { id: 'en', name: 'English (US)', html: 'en-US' },
  { id: 'de', name: 'Deutsch', html: 'de' },
  { id: 'fr', name: 'Français', html: 'fr' },
  { id: 'es', name: 'Español', html: 'es' },
  { id: 'zh', name: '中文', html: 'zh-Hans' }
];
function langInfo(id) { return LANGS.find(l => l.id === id) || null; }

// Свой файл, который грузится не сразу (тексты, QR-код): с отметкой того же
// комплекта, что и страница, — тогда он точно её версии (sw.js, tools/stamp.js)
const BUILD_ID = (document.querySelector('meta[name="build"]') || {}).content || '';
function ownUrl(file) { return BUILD_ID ? file + '?v=' + BUILD_ID : file; }

// Язык устройства: первый подходящий из списка. en-US — американский, остальные
// английские — британский; любой испанский, любой китайский; нет нашего — британский
function langOfDevice(list) {
  for (const one of list || []) {
    const l = String(one).toLowerCase().replace(/_/g, '-'), b = l.split('-')[0];
    if (b === 'en') return /^en(-[a-z]{4})?-us\b/.test(l) ? 'en' : 'en-GB';
    if (langInfo(b)) return b;
  }
  return 'en-GB';
}
// Первый запуск — на языке устройства, и он сразу запоминается. Игру здесь уже
// открывали (есть любой её ключ), а языка не выбирали — остаётся прежний английский
function langAtStart() {
  try {
    const saved = localStorage.getItem('hc_lang');
    if (saved) return langInfo(saved) ? saved : 'en';
    for (let i = 0; i < localStorage.length; i++) if (/^hc_/.test(localStorage.key(i) || '')) return 'en';
    const first = langOfDevice(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);
    localStorage.setItem('hc_lang', first);
    return first;
  } catch (e) { return 'en'; }
}
// Метка для браузера: переносы слов, озвучка, начертание иероглифов. И записка
// для service worker: какой язык качать первым, когда выйдет обновление (sw.js)
function langMark(id) {
  document.documentElement.lang = langInfo(id).html;
  try { if (window.caches) caches.open('hot-cold-code').then(c => c.put('./lang', new Response(id))).catch(() => {}); } catch (e) {}
}

// ---------- тексты ----------
const i18n = {};
// Поправки поверх основы: объекты и списки — вглубь, строки — заменой
function langMix(base, fix) {
  if (fix === undefined) return base;
  if (!base || typeof base !== 'object') return fix;
  const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
  Object.keys(fix).forEach(k => { out[k] = langMix(base[k], fix[k]); });
  return out;
}
// Файлы текстов языка по порядку: kind — i18n или adv
function langFiles(id, kind) {
  const base = langInfo(id).base;
  return (base ? [base, id] : [id]).map(l => 'js/' + kind + '-' + l + '.js');
}
// Догрузить файлы по одному; false — нет ни сети, ни копии
const langWait = {};
function langFetch(id, kind) {
  const key = kind + id;
  if (langWait[key]) return langWait[key];
  const one = file => new Promise(done => {
    const s = document.createElement('script');
    s.src = ownUrl(file);
    s.onload = () => done(true);
    s.onerror = () => { s.remove(); done(false); };
    document.head.appendChild(s);
  });
  const job = langFiles(id, kind).reduce((p, f) => p.then(ok => ok && one(f)), Promise.resolve(true));
  return (langWait[key] = job.then(ok => { delete langWait[key]; return ok; }));
}
function langLoad(id) { return i18n[id] ? Promise.resolve(true) : langFetch(id, 'i18n'); }

const LANG_START = langAtStart();
langMark(LANG_START);
// Нужные тексты просим сразу: до js/i18n.js очередь дойдёт нескоро
langFiles(LANG_START, 'i18n').forEach(f => {
  const l = document.createElement('link');
  l.rel = 'preload'; l.as = 'script'; l.href = ownUrl(f);
  document.head.appendChild(l);
});
