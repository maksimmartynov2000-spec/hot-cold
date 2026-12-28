// ================= ФИНАЛ ПРИКЛЮЧЕНИЯ =================
// Обыграны все сто соперников: праздник на весь экран. Боссы десяти миров выходят
// по одному, последний отдаёт корону питомцу игрока, дальше — салют. Нет питомца —
// корона достаётся кубку. Касание — сразу к концу.
//
// Когда: сам — после победы над сотым; у кого всё пройдено раньше — один раз при
// запуске; сколько угодно раз — с вершины на карте (advSummit).
// Корона остаётся в профиле, на вкладке и на карточке Приключения. Она считается
// по прогрессу (advChampion), в базе её нет: другие игроки видят её только в
// окне достижений друга. Картинки снимает tools/toys/prizes.js
const FINALE_STEP = 260;                              // босс за боссом, мс
const FINALE_FLY = 950;                               // полёт короны, мс
function advChampion() { return advDone() >= ADV_TOTAL; }
function finaleKey() { return advKey().replace('hc_adv_', 'hc_final_'); }     // своё у каждого имени, как и прогресс
function finaleSeen() { try { return !!localStorage.getItem(finaleKey()); } catch (e) { return true; } }
function finaleMark() { try { localStorage.setItem(finaleKey(), '1'); } catch (e) {} }

let finaleDue = false;                                // сотый побеждён, праздника ещё не было
let finaleAt = 0, finaleTries = 0, finalePack = false;
let finaleOn = null;                                  // { el, timers, end }
function finaleWait(ms, f) { const F = finaleOn; F.timers.push(setTimeout(() => { if (finaleOn === F) f(); }, ms)); }

// После победы: дать увидеть звёзды и итог, потом праздник. Ушли на карту раньше — он начнётся там
function finaleSoon() {
  finaleDue = true;
  finaleAt = Date.now() + 2200;
  setTimeout(finaleCheck, 2250);
}
function finaleCheck(start) {
  // При запуске — только из меню: ответ базы мог прийти, когда уже идёт партия
  if (start === true && screen === 'mode' && advChampion() && !finaleSeen()) finaleDue = true;
  if (!finaleDue || finaleOn || (screen === 'game' && (!D.matchOver || Date.now() < finaleAt))) return;
  if (document.querySelector('.modal-backdrop:not(.hidden)') || document.getElementById('splash')) return;
  // При запуске база ещё не сказала, кто питомец: подождать его до пяти секунд
  if (runAuth() && !petLookAt && finaleTries++ < 10) { setTimeout(finaleCheck, 500); return; }
  finaleShow();
}

// Места боссов — дугой вокруг питомца: x, y в долях ширины сцены
function finaleSpot(i) {
  const a = (204 - i * 228 / 9) * Math.PI / 180;
  return [0.5 + 0.415 * Math.cos(a), 0.53 - 0.44 * Math.sin(a)];
}
function finaleShow() {
  if (finaleOn) return;
  // Имя последнего босса — в текстах миров 6–10, они своим файлом. Не приехали — «Босс мира»
  if (!ADV_PACKS[currentLang] && !finalePack) {
    const go = () => { if (screen !== 'game' || D.matchOver) finaleShow(); };
    finalePack = true;
    advLoadPack().then(go, go);
    return;
  }
  finaleDue = finalePack = false;
  finaleMark();
  const F = t().adv.fin, kind = typeof myPet === 'function' && runAuth() ? myPet() : null, stars = advStarTotal(), max = ADV_TOTAL * 3;
  const el = document.createElement('div');
  el.id = 'finale';
  el.className = 'modal-backdrop finale';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', F.title);
  el.tabIndex = -1;
  const boss = i => {
    const c = advChar(i * ADV_PER_WORLD + ADV_PER_WORLD - 1), [x, y] = finaleSpot(i);
    return '<span class="fin-boss" style="--x:' + x.toFixed(3) + ';--y:' + y.toFixed(3) + ';--wc:' + c.world.color + ';--i:' + i + '"><span class="fin-face" data-state="idle">' + iconArt(c.icon, 0) + '</span></span>';
  };
  const C = kind && PetLive.CROWN[kind];
  el.innerHTML = '<div class="fin-sky">' + (nlCalm() ? '' : sceneAirHtml('star', 26)) + '<div class="fin-rays"></div></div>' +
    '<div class="fin-in"><h2 class="fin-title">' + escapeHtml(F.title) + '</h2>' +
    '<div class="fin-show">' + ADV_WORLDS.map((W, i) => boss(i)).join('') +
      '<div class="fin-stand" aria-hidden="true"></div>' +
      '<div class="fin-hero' + (kind ? '' : ' cup') + '"' + (C ? ' style="--cx:' + C[0] + ';--cy:' + C[1] + ';--cw:' + C[2] + '"' : '') + '>' +
        (kind ? myPetHtml(kind) : '<img src="icons/cup.webp" alt="" draggable="false">') + '<img class="fin-crown" src="icons/crown.webp" alt="" draggable="false"></div></div>' +
    '<div class="fin-text"><p class="fin-lead">' + escapeHtml(F.lead) + '</p>' +
      '<div class="fin-more"><p class="fin-gives">' + escapeHtml(F.gives.replace('{name}', ADV_PACKS[currentLang] ? advName(ADV_TOTAL - 1) : t().adv.bossTitle)) + '</p>' +
      '<p class="fin-stars">⭐ <b>' + stars + '</b> / ' + max + '</p>' +
      '<p class="fin-next">' + escapeHtml(stars >= max ? F.all : F.next) + (runAuth() ? ' ' + escapeHtml(F.crown) : '') + '</p>' +
      '<button class="btn btn-block fin-ok" type="button">' + escapeHtml(F.ok) + '</button></div></div></div>';
  document.body.appendChild(el);
  try { el.focus({ preventScroll: true }); } catch (e) {}
  el.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Escape') return; e.preventDefault(); if (finaleOn && finaleOn.end) finaleClose(); else finaleEnd(); });
  finaleOn = { el, timers: [], end: false };
  finaleRays();
  if (kind) petWarm(kind);
  el.addEventListener('click', e => { if (e.target.closest('.fin-ok')) finaleClose(); else finaleEnd(); });
  if (nlCalm()) { finaleEnd(); return; }
  sfx('level');
  const faces = [...el.querySelectorAll('.fin-boss')], first = 700;
  faces.forEach((b, i) => finaleWait(first + i * FINALE_STEP, () => {
    b.classList.add('on');
    sfx('step', i);
    const r = b.getBoundingClientRect();
    Fx.ring(r.left + r.width / 2, r.top + r.height / 2, { z: 34, col: ADV_WORLDS[i].color });
  }));
  finaleWait(first + faces.length * FINALE_STEP + 350, finaleFly);
}
// Лучи — на небе за сценой, а не внутри неё: иначе лёжа и на компьютере окно начинает прокручиваться
function finaleRays() {
  if (!finaleOn) return;
  const el = finaleOn.el, a = el.getBoundingClientRect(), b = el.querySelector('.fin-show').getBoundingClientRect(), ray = el.querySelector('.fin-rays').style;
  ray.left = (b.left + b.width / 2 - a.left) / a.width * 100 + '%';
  ray.top = (b.top + b.height * 0.58 - a.top) / a.height * 100 + '%';
}
addEventListener('resize', finaleRays);
// Корона взлетает от последнего босса и садится на голову
function finaleFly() {
  const F = finaleOn, el = F.el, cr = el.querySelector('.fin-crown'), from = el.querySelector('.fin-boss:last-of-type').getBoundingClientRect(), to = cr.getBoundingClientRect();
  const z = to.width / (cr.offsetWidth || 1), dx = (from.left + from.width / 2 - to.left - to.width / 2) / z, dy = (from.top - to.top) / z;
  el.classList.add('gives');
  sfx('equip');
  if (cr.animate) {
    cr.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.45) rotate(14deg)`, opacity: 0 }, { transform: `translate(${dx}px, ${dy - 34}px) scale(.7) rotate(-8deg)`, opacity: 1, offset: 0.28 },
      { transform: `translate(${dx * 0.42}px, ${dy * 0.5 - 84}px) scale(1.15) rotate(-14deg)`, opacity: 1, offset: 0.64 }, { transform: 'none', opacity: 1 }], { duration: FINALE_FLY, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'backwards' });
  }
  cr.classList.add('on');
  finaleWait(FINALE_FLY, finaleEnd);
}
// Корона на месте: питомец и боссы радуются, салют, итог и кнопка. Сюда же ведёт касание
function finaleEnd() {
  const F = finaleOn;
  if (!F || F.end) return;
  F.end = true;
  F.timers.splice(0).forEach(clearTimeout);
  const el = F.el, pet = el.querySelector('.fin-hero .pet'), cr = el.querySelector('.fin-crown');
  (cr.getAnimations ? cr.getAnimations() : []).forEach(a => a.finish());
  el.querySelectorAll('.fin-boss').forEach(b => { b.classList.add('on'); b.firstElementChild.dataset.state = 'happy'; });
  cr.classList.add('on');
  el.classList.add('gives', 'end');
  // Дальше корону держит сам питомец: js/petlive.js рисует её вместе с головой
  if (pet) { pet.dataset.crown = '1'; petReact(pet, 'win'); }
  sfx('finale');
  if (nlCalm()) return;
  Fx.win(el.querySelector('.fin-hero'), true);
  const sky = n => {
    if (document.hidden) { finaleWait(1500, () => sky(n)); return; }
    const x = innerWidth * (0.08 + Math.random() * 0.84), y = innerHeight * (0.06 + Math.random() * 0.26), col = ADV_WORLDS[n % ADV_WORLDS.length].color;
    Fx.ring(x, y, { z: 46, col }); Fx.burst(x, y, { n: 22, kinds: ['spark', 'star', 'spark'], cols: [col, '#ffffff', '#ffd166'], v: 230, g: 130, life: 1.3 });
    finaleWait(n < 9 ? 620 : 2600, () => sky(n + 1));
  };
  finaleWait(900, () => sky(0));
}
function finaleClose() {
  const F = finaleOn;
  if (!F) return;
  finaleOn = null;
  F.timers.forEach(clearTimeout);
  Fx.close();
  F.el.classList.add('out');
  setTimeout(() => F.el.remove(), 260);
  // Корона теперь и на иконке, и на карте
  if (runAuth()) repaintAvatarsOf(myName());
  updateAccountChip();
  if (screen === 'adventure') renderAdventure(true);
  else if (screen === 'mode') renderAdvMenu(t().tut.menuSub);
}

// ---------- вершина ----------
// Над десятым миром — кубок: цель видно с самого начала. Прошёл всё — праздник можно посмотреть ещё раз
function advSummit() {
  const F = t().adv.fin, won = advChampion(), el = document.createElement('section');
  // Корона понадобится в праздник, а он может случиться и без сети: service worker запомнит
  new Image().src = 'icons/crown.webp';
  el.className = 'adv-summit' + (won ? ' won' : '');
  el.innerHTML = '<div class="as-rays" aria-hidden="true"></div><div class="as-name">' + escapeHtml(F.top) + '</div>' +
    '<div class="as-cup"><img src="icons/cup.webp" alt="" draggable="false">' + (won ? '<img class="as-crown" src="icons/crown.webp" alt="" draggable="false">' : '') + '</div>' +
    (won ? '<button class="btn as-go" type="button">' + escapeHtml(F.again) + '</button>'
      : '<div class="as-left">' + escapeHtml(F.left.replace('{n}', ADV_TOTAL - advDone())) + '</div>');
  if (won) el.querySelector('.as-go').onclick = finaleShow;
  return el;
}
