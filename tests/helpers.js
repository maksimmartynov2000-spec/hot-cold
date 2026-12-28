const path = require('path');

const GAME_URL = 'file://' + path.resolve(__dirname, '..', 'index.html');

// Наружу проверкам нельзя: браузеру открыт только этот компьютер, остальное
// уходит в неработающий прокси. Даже если где-то забыли заглушку, до настоящей
// базы запрос не дойдёт
const LOCAL_ONLY = { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' };

// Chromium из окружения, если он там есть (в CI и песочницах он предустановлен)
function launchOptions() {
  const preinstalled = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
  const o = { proxy: LOCAL_ONLY };
  if (require('fs').existsSync(preinstalled)) o.executablePath = preinstalled;
  return o;
}

// Заглушка Supabase: тесты не должны зависеть от сети и живой базы.
// Функция уезжает в браузер без замыкания, поэтому настройки передаём аргументом
function stubSupabase(opts) {
  return function (opts) {
    window.__rpcCalls = [];
    window.__sigFire = (payload) => {
      const ch = window.__sigChannel;
      if (!ch || ch.removed) return false;
      ch.handlers.filter(h => h.type === 'broadcast' && h.filter.event === 'sig').forEach(h => h.cb({ event: 'sig', payload }));
      return true;
    };
    window.supabase = {
      createClient: () => ({
        // Realtime: канал запоминается, а «сигнал из базы» тест посылает сам —
        // window.__sigFire({ k, id }). opts.noRealtime — клиент без каналов
        channel: opts.noRealtime ? undefined : (name) => {
          const ch = { name, handlers: [], removed: false };
          ch.on = (type, filter, cb) => { ch.handlers.push({ type, filter, cb }); return ch; };
          ch.subscribe = (cb) => {
            window.__sigChannel = ch;
            setTimeout(() => { if (cb) cb(opts.realtimeDown ? 'CHANNEL_ERROR' : 'SUBSCRIBED'); }, 0);
            return ch;
          };
          return ch;
        },
        removeChannel: (ch) => { ch.removed = true; if (window.__sigChannel === ch) window.__sigChannel = null; },
        from: () => ({
          select: () => ({ eq: () => ({ single: async () => ({ data: null, error: 'stub' }) }) })
        }),
        rpc: async (name, args) => {
          window.__rpcCalls.push({ name, args });
          if (name === 'run_leaderboard_daily' || name === 'run_leaderboard_weekly' || name === 'run_leaderboard') {
            return { data: [{ username: 'Аня', best_run_score: 5200, best_run_rounds: 8 }], error: null };
          }
          if (name === 'submit_run_score') return { data: [{ is_best: true, best_score: args.p_score }], error: null };
          // Друзья: тест сам задаёт, что «лежит на сервере», через window.__friends
          // и window.__found, а ошибку подкладывает через window.__rpcError
          if (window.__rpcError && window.__rpcError.name === name) {
            return { data: null, error: { message: window.__rpcError.message } };
          }
          if (name === 'my_signal_key') return { data: opts.noSignalKey ? null : 'k' + (localStorage.getItem('hc_run_user') || ''), error: opts.noSignalKey ? { message: 'Could not find the function public.my_signal_key' } : null };
          if (name === 'list_friends') return { data: window.__friends || [], error: null };
          // «В игре сейчас» (миграция 043): кто в игре — window.__online,
          // без него — как сервер без миграции
          if (name === 'mark_seen') { window.__seen = (window.__seen || 0) + 1; return { data: true, error: null }; }
          if (name === 'friends_online') {
            if (!window.__online) return { data: null, error: { message: 'Could not find the function public.friends_online' } };
            return { data: window.__online, error: null };
          }
          // Задания и достижения (миграция 041): «сервер» — window.__progress,
          // достижения друзей — window.__friendAch {имя: [...]}
          if (name === 'my_progress') {
            (window.__progressCalls = window.__progressCalls || []).push(args);
            if (!window.__progress) return { data: null, error: { message: 'Could not find the function public.my_progress' } };
            return { data: window.__progress, error: null };
          }
          if (name === 'friend_achievements') {
            const A = (window.__friendAch || {})[args.p_friend];
            if (!A) return { data: null, error: { message: 'not_friends' } };
            return { data: A, error: null };
          }
          // Приглашения (миграция 039): чей код — window.__invites {код: имя}
          if (name === 'my_invite_code') return { data: 'ABCD2345', error: null };
          if (name === 'invite_owner') return { data: (window.__invites || {})[String(args.p_code).toUpperCase()] || null, error: null };
          if (name === 'accept_invite') {
            const host = (window.__invites || {})[String(args.p_code).toUpperCase()];
            (window.__accepted = window.__accepted || []).push(args.p_code);
            if (!host) return { data: null, error: { message: 'no_such_invite' } };
            return { data: host, error: null };
          }
          // Жалобы и блокировка (миграция 036): «сервер» — window.__reports и __blocked
          if (name === 'report_player') {
            (window.__reports = window.__reports || []).push(args);
            return { data: window.__reports.length, error: null };
          }
          if (name === 'block_player') {
            (window.__blocked = window.__blocked || []).push(args.p_who);
            window.__friends = (window.__friends || []).filter(f => f.username !== args.p_who);
            return { data: true, error: null };
          }
          if (name === 'unblock_player') {
            window.__blocked = (window.__blocked || []).filter(u => u !== args.p_who);
            return { data: true, error: null };
          }
          if (name === 'blocked_players') {
            return { data: (window.__blocked || []).map(u => ({ username: u, blocked_at: '2026-09-01T00:00:00Z' })), error: null };
          }
          if (name === 'find_students') return { data: window.__found || [], error: null };
          if (name === 'suggest_students') return { data: window.__suggested || [], error: null };
          if (name === 'send_friend_request') return { data: 'outgoing', error: null };
          if (name === 'respond_friend_request') return { data: args.p_accept ? 'friend' : 'declined', error: null };
          if (name === 'remove_friend') return { data: true, error: null };
          if (name === 'cancel_friend_request') return { data: true, error: null };

          // Профиль: иконка, имя, PIN. «Сервер» — window.__profile; ошибку
          // конкретного вызова тест подкладывает через window.__rpcError.
          // unsupported — сервер без миграции профиля: функций нет вовсе
          // noColor — сервер с профилем, но ещё без цвета (своя миграция не применена)
          // Приключение: база помнит большее из присланного и своего.
          // window.__adventure = null — сервер без миграции 049
          // Звёзды (миграция 050): window.__advStars — строка по сопернику;
          // window.__advNoStars — база до 050: функций со звёздами нет
          const mergeStars = (a, b) => {
            let out = '';
            for (let i = 0; i < Math.max(a.length, b.length); i++) out += Math.max(+(a[i] || 0), +(b[i] || 0));
            return out;
          };
          if ((name === 'adventure_sync' || name === 'adventure_result') && (window.__adventure === null || window.__advNoStars)) {
            return { data: null, error: { message: 'Could not find the function public.' + name } };
          }
          if (name === 'adventure_sync') {
            window.__adventure = Math.max(window.__adventure || 0, Math.min(50, args.p_done || 0));
            window.__advStars = mergeStars(window.__advStars || '', args.p_stars || '');
            return { data: { done: window.__adventure, stars: window.__advStars }, error: null };
          }
          if (name === 'adventure_result') {
            window.__advResults = (window.__advResults || []).concat([[args.p_n, args.p_stars]]);
            const cur = (window.__advStars || '').padEnd(args.p_n + 1, '0');
            window.__advStars = mergeStars(cur, '0'.repeat(args.p_n) + args.p_stars);
            window.__adventure = Math.max(window.__adventure || 0, args.p_n + 1);
            return { data: Object.assign({ done: window.__adventure, stars: window.__advStars }, window.__advPay || {}), error: null };
          }
          if (name === 'friend_adventure') {
            return { data: window.__friendAdv || { done: 0, stars: '', total: 0 }, error: null };
          }
          if (name === 'adventure_save') {
            if (window.__adventure === null) return { data: null, error: { message: 'Could not find the function public.adventure_save' } };
            window.__adventure = Math.max(window.__adventure || 0, Math.min(50, args.p_done || 0));
            return { data: window.__adventure, error: null };
          }
          if (name === 'tutorial_finished') {
            window.__tutorialFinished = (window.__tutorialFinished || 0) + 1;
            if (window.__profile) window.__profile.tutorialDone = true;
            return { data: true, error: null };
          }
          if (['my_profile', 'set_avatar', 'set_avatar_color', 'avatars_for', 'rename_student', 'change_pin'].indexOf(name) >= 0) {
            const P = window.__profile;
            P.calls.push({ name, args });
            if (P.unsupported) {
              return { data: null, error: { message: 'Could not find the function public.' + name } };
            }
            if (name === 'set_avatar_color' && P.noColor) {
              return { data: null, error: { message: 'Could not find the function public.set_avatar_color' } };
            }
            if (name === 'my_profile') {
              const d = { username: args.p_username, avatar: P.avatar, since: P.since, renameWaitHours: P.wait };
              if (!P.noColor) d.color = P.color;
              // Про обучение знает только база с миграцией 037
              if ('tutorialDone' in P) d.tutorialDone = !!P.tutorialDone;
              return { data: d, error: null };
            }
            if (name === 'set_avatar_color') {
              if (P.colorError) return { data: null, error: { message: P.colorError } };
              P.color = args.p_color; return { data: args.p_color, error: null };
            }
            if (name === 'set_avatar') { P.avatar = args.p_avatar; return { data: args.p_avatar, error: null }; }
            if (name === 'avatars_for') {
              return { data: (args.p_names || []).filter(n => P.avatars[n] || P.colors[n])
                .map(n => ({ username: n, avatar: P.avatars[n] || null, color: P.colors[n] || null })), error: null };
            }
            if (name === 'rename_student') return { data: args.p_new, error: null };
            if (name === 'change_pin') {
              if (args.p_pin !== P.pin) return { data: null, error: { message: 'auth_failed' } };
              if (!/^[0-9]{6}$/.test(args.p_new_pin || '')) return { data: null, error: { message: 'invalid_pin' } };
              P.pin = args.p_new_pin; P.hint = args.p_hint;
              return { data: true, error: null };
            }
          }

          // Матчи: заглушка ведёт себя как сервер — держит состояние, проверяет
          // очередь хода и НЕ отдаёт загаданное число, пока раунд не кончился
          // Забег: заглушка считает его так же, как сервер, и так же не отдаёт
          // загаданное число — иначе проверки Испытания смотрели бы в пустоту
          // Сундук, серия и путь (миграция 053). window.__online не задан — база без 053
          if (['my_online', 'open_chest', 'set_frame', 'set_title', 'faces_for'].includes(name) && !window.__online) {
            return { data: null, error: { message: 'Could not find the function public.' + name } };
          }
          if (name === 'my_online') return { data: JSON.parse(JSON.stringify(window.__online)), error: null };
          if (name === 'open_chest') {
            const O = window.__online;
            if (!O.played) return { data: null, error: { message: 'chest_locked' } };
            if (O.chestOpened) return { data: Object.assign({ already: true }, O.chest), error: null };
            O.streak = (O.streak || 0) + 1; O.chestOpened = true; O.xp += 30;
            // Награда за день серии (066) — как в базе; window.__noPay — база без 066
            const pay = window.__noPay ? null : streakDayPay(O.streak);
            O.chest = { xp: 30, streak: O.streak, froze: false, surprise: window.__chestSurprise || null, streakReward: null,
              pay: pay && { coins: pay.coins, gems: pay.gems, icon: pay.chest ? 'shop-07' : null } };
            if (pay && window.__wallet) { window.__wallet.coins += pay.coins; window.__wallet.gems += pay.gems; }
            if (pay && pay.chest) O.owned.push({ kind: 'icon', code: 'shop-07' });
            if (O.chest.surprise) O.owned.push(O.chest.surprise);
            return { data: O.chest, error: null };
          }
          // Магазин (миграция 061): кошелёк — window.__wallet {coins, gems, today, cap},
          // купленное ложится в window.__online.owned. Не задан — база без 061
          if ((name === 'my_wallet' || name === 'shop_buy') && !window.__wallet) {
            return { data: null, error: { message: 'Could not find the function public.' + name } };
          }
          if (name === 'my_wallet') return { data: JSON.parse(JSON.stringify(window.__wallet)), error: null };
          // Подарок (068): window.__gift { code, coins, gems }; не задан — база без 068
          if (name === 'my_gift' || name === 'gift_seen') {
            if (window.__gift === undefined) return { data: null, error: { message: 'Could not find the function public.' + name } };
            if (name === 'my_gift') return { data: window.__gift && !window.__gift.seen ? { code: window.__gift.code, coins: window.__gift.coins, gems: window.__gift.gems } : null, error: null };
            if (window.__gift) { window.__gift.seen = true; if (window.__wallet) { window.__wallet.coins += window.__gift.coins; window.__wallet.gems += window.__gift.gems; } }
            return { data: true, error: null };
          }
          // Скидка дня и первый питомец, градусник, эффект победы — надеваются сами (063)
          if (name === 'shop_buy') {
            const W = window.__wallet, O = window.__online || { owned: [] }, L = window.__look;
            (window.__bought = window.__bought || []).push(args.p_kind + ':' + args.p_code);
            const it = SHOP_ITEMS.find(i => i.kind === args.p_kind && i.code === args.p_code);
            if (!it) return { data: null, error: { message: 'no_such_item' } };
            if (O.owned.some(o => o.kind === it.kind && o.code === it.code)) return { data: null, error: { message: 'already_owned' } };
            // Аура или облик одного питомца — только тому, у кого он есть (064, 065)
            const who = it.kind === 'skin' ? it.code.split('_')[0] : it.kind === 'gear' ? PET_AURAS[it.code].pet : null;
            if (who && !O.owned.some(o => o.kind === 'pet' && o.code === who)) return { data: null, error: { message: 'pet_locked' } };
            const deal = L && (L.deals || []).find(d => d.kind === it.kind && d.code === it.code);
            const cut = v => v ? Math.max(1, Math.round(v * (100 - (deal ? deal.pct : 0)) / 100)) : 0;
            const c = cut(it.coins || 0), g = cut(it.gems || 0);
            if (W.coins < c || W.gems < g) return { data: null, error: { message: 'not_enough' } };
            W.coins -= c; W.gems -= g;
            O.owned.push({ kind: it.kind, code: it.code });
            if (L && ['pet', 'thermo', 'winfx', 'place', 'board'].includes(it.kind) && !L[it.kind]) L[it.kind] = it.code;
            return { data: { coins: W.coins, gems: W.gems, kind: it.kind, code: it.code, paid: c + g, pct: deal ? deal.pct : 0 }, error: null };
          }
          // Питомцы, вещи, градусник, эффект победы, товары дня (миграция 063):
          // window.__look. Не задан — база без 063
          if (['my_look', 'shop_buy_bundle', 'set_pet', 'set_pet_gear', 'set_thermo', 'set_winfx', 'set_place', 'set_board'].includes(name) && !window.__look) {
            return { data: null, error: { message: 'Could not find the function public.' + name } };
          }
          // Цены наборов — как в базе: недостающее со скидкой набора (если тест не задал свои)
          if (name === 'my_look') {
            const L = JSON.parse(JSON.stringify(window.__look)), O = window.__online || { owned: [] };
            if (!L.bundles) {
              L.bundles = {};
              SHOP_BUNDLES.forEach(b => {
                const sum = b.items.filter(x => !O.owned.some(o => o.kind + ':' + o.code === x))
                  .map(x => SHOP_ITEMS.find(i => i.kind + ':' + i.code === x)).reduce((a, i) => a + (b.currency === 'coins' ? i.coins : i.gems), 0);
                L.bundles[b.code] = b.currency === 'coins' ? Math.round(sum * (100 - b.pct) / 1000) * 10 : Math.round(sum * (100 - b.pct) / 100);
              });
            }
            return { data: L, error: null };
          }
          if (name === 'shop_buy_bundle') {
            const W = window.__wallet, O = window.__online, L = window.__look;
            const b = SHOP_BUNDLES.find(x => x.code === args.p_code);
            const has = x => O.owned.some(o => o.kind + ':' + o.code === x);
            const miss = b.items.filter(x => !has(x));
            if (!miss.length) return { data: null, error: { message: 'already_owned' } };
            const sum = miss.map(x => SHOP_ITEMS.find(i => i.kind + ':' + i.code === x)).reduce((a, i) => a + (b.currency === 'coins' ? i.coins : i.gems), 0);
            const price = b.currency === 'coins' ? Math.round(sum * (100 - b.pct) / 1000) * 10 : Math.round(sum * (100 - b.pct) / 100);
            if ((b.currency === 'coins' ? W.coins : W.gems) < price) return { data: null, error: { message: 'not_enough' } };
            if (b.currency === 'coins') W.coins -= price; else W.gems -= price;
            miss.forEach(x => { const [kind, code] = x.split(':'); O.owned.push({ kind, code }); if (['pet', 'thermo', 'winfx', 'place', 'board'].includes(kind) && !L[kind]) L[kind] = code; });
            (window.__bought = window.__bought || []).push('bundle:' + b.code);
            return { data: { coins: W.coins, gems: W.gems, bundle: b.code, paid: price, got: miss }, error: null };
          }
          if (name === 'set_pet') { window.__look.pet = args.p_pet; return { data: args.p_pet, error: null }; }
          // Наряд — на каждого питомца свой: {питомец: {aura: аура, skin: облик}} (064, 065)
          if (name === 'set_pet_gear') {
            const L = window.__look, p = L.pet;
            if (!p) return { data: null, error: { message: 'no_pet' } };
            if (args.p_slot !== 'skin' && args.p_slot !== 'aura') return { data: null, error: { message: 'bad_slot' } };
            const g = L.gear = L.gear || {}, o = g[p] = g[p] || {};
            if (args.p_code && args.p_slot === 'aura' && !PET_AURAS[args.p_code]) return { data: null, error: { message: 'bad_slot' } };
            if (args.p_code) o[args.p_slot] = args.p_code; else delete o[args.p_slot];
            return { data: JSON.parse(JSON.stringify(g)), error: null };
          }
          if (name === 'set_thermo') { window.__look.thermo = args.p_code; return { data: args.p_code, error: null }; }
          // Место и стиль боя (070): чужого не выбрать
          if (name === 'set_place' || name === 'set_board') {
            const k = name.slice(4), c = args.p_code;
            if (c && !window.__online.owned.some(o => o.kind === k && o.code === c)) return { data: null, error: { message: k + '_locked' } };
            window.__look[k] = c; return { data: c, error: null };
          }
          if (name === 'set_winfx') { window.__look.winfx = args.p_code; return { data: args.p_code, error: null }; }
          // «Испытание выходных» (миграция 062): weekend в __online, очки — points
          if (name === 'weekend_claim') {
            const W = window.__online && window.__online.weekend;
            if (!W) return { data: null, error: { message: 'Could not find the function public.weekend_claim' } };
            const k = 'claim' + args.p_goal;
            if ((W.points || 0) < args.p_goal) return { data: null, error: { message: 'cup_locked' } };
            if (W[k]) return { data: Object.assign({ already: true }, W[k]), error: null };
            const fr = W.frame || 'tourney';
            const O = window.__online, own = O.owned.some(o => o.kind === 'frame' && o.code === fr);
            const gems = args.p_goal === 3 ? 1 : 2;
            W[k] = args.p_goal === 5 && !own ? { goal: 5, xp: 50, frame: fr, surprise: null, gems: gems }
              : { goal: args.p_goal, xp: args.p_goal === 3 ? 50 : 100, frame: null, surprise: window.__chestSurprise || null, gems: gems };
            if (W[k].frame) O.owned.push({ kind: 'frame', code: W[k].frame });
            if (W[k].surprise) O.owned.push(W[k].surprise);
            O.xp += W[k].xp;
            if (window.__wallet) window.__wallet.gems += gems;
            return { data: W[k], error: null };
          }
          // Игра без интернета кончилась (миграция 062): window.__localDone — что
          // присылала игра; день отмечен, +10 очков пути
          if (name === 'local_game_done') {
            (window.__localDone = window.__localDone || []).push(args.p_kind);
            if (window.__online) { window.__online.played = true; window.__online.xp += 10; }
            const L = window.__look;
            if (L && L.pet) { L.xp = L.xp || {}; L.xp[L.pet] = (L.xp[L.pet] || 0) + 10; }
            return { data: { xp: 10 }, error: null };
          }
          if (name === 'set_frame') { window.__online.frame = args.p_frame; return { data: args.p_frame, error: null }; }
          if (name === 'set_title') { window.__online.title = args.p_title; return { data: args.p_title, error: null }; }
          if (name === 'faces_for') {
            return { data: (args.p_names || []).map(n => Object.assign({ username: n, avatar: null, color: null, frame: null, title: null },
              (window.__faces || {})[n] || {})), error: null };
          }
          if (name === 'run_report') {
            window.__runReported = Math.max(window.__runReported || 0, args.p_score || 0);
            return { data: { best: window.__runReported, bestRounds: args.p_rounds }, error: null };
          }
          if (name === 'run_start') {
            const R = window.__run;
            if (!R.active || args.p_fresh) {
              R.active = true; R.round = 1; R.score = 0; R.frost = !!args.p_frost;
              window.__runDeal(1);
            }
            window.__runSave();
            return { data: window.__runSnapshot(), error: null };
          }
          if (name === 'run_state') return { data: window.__runSnapshot(), error: null };
          if (name === 'run_give_up') {
            const R = window.__run;
            R.active = false;
            window.__runSave();
            return { data: { score: R.score, rounds: Math.max(0, R.round - 1), secret: R.secret },
                     error: null };
          }
          if (name === 'run_guess') {
            const R = window.__run;
            if (!R.active) return { data: null, error: { message: 'no_run' } };
            if (args.p_guess < R.rangeMin || args.p_guess > R.rangeMax) {
              return { data: null, error: { message: 'out_of_range' } };
            }
            const d = Math.abs(args.p_guess - R.secret);
            const tier = d === 0 ? 8 : (d <= 3 ? 7 : (d <= 20 ? 5 : 1));
            R.moves++;
            R.movesLog.push({ guess: args.p_guess, tier: tier });
            window.__runSave();
            if (d === 0) {
              const span = R.rangeMax - R.rangeMin + 1;
              const points = Math.round(100 * R.round * (Math.max(1, Math.ceil(Math.log2(span))) / R.moves));
              R.score += points;
              window.__runSave();
              const was = R.secret;
              window.__runDeal(R.round + 1);
              return { data: { tier: tier, roundWon: true, points: points, secret: was,
                               state: window.__runSnapshot() }, error: null };
            }
            if (R.moves >= R.allowed) {
              const was = R.secret;
              R.active = false;
              window.__runSave();
              return { data: { tier: tier, over: true, secret: was, score: R.score,
                               rounds: Math.max(0, R.round - 1), state: window.__runSnapshot() },
                       error: null };
            }
            return { data: { tier: tier, state: window.__runSnapshot() }, error: null };
          }
          if (name === 'list_matches') return { data: window.__matches || [], error: null };
          if (name === 'match_state') return { data: window.__matchState(), error: null };
          if (name === 'match_review') {
            window.__reviewCalls = (window.__reviewCalls || 0) + 1;
            if (window.__reviewError) return { data: null, error: { message: window.__reviewError } };
            return { data: { id: window.__match.id, moves: window.__matchReview || [],
                             stars: window.__matchStars || null }, error: null };
          }
          if (name === 'challenge_friend') return { data: 1, error: null };
          if (name === 'respond_challenge') return { data: args.p_accept ? 'active' : 'declined', error: null };
          if (name === 'leave_match') return { data: true, error: null };
          if (name === 'match_guess') {
            const M = window.__match;
            if (M.cur !== M.seat) return { data: null, error: { message: 'not_your_turn' } };
            const d = Math.abs(args.p_guess - M.secret);
            const tier = d === 0 ? 8 : (d <= 3 ? 7 : (d <= 20 ? 5 : 1));
            M.moves.push({ seat: M.cur, guess: args.p_guess, tier: tier });
            if (d === 0) { M.roundOver = true; M.roundWinner = M.cur; M.wins[M.cur]++; }
            else if (!M.armed) { M.cur = 1 - M.cur; }
            M.armed = false;
            return { data: tier, error: null };
          }
          if (name === 'use_match_token') {
            const M = window.__match;
            M.armed = !!args.p_arm;
            M.tokens[M.seat] += args.p_arm ? -1 : 1;
            return { data: M.armed, error: null };
          }
          // Наклейка (070) — только из своего набора: st-<питомец>-<эмоция>
          if ((name === 'send_phrase' || name === 'send_friend_phrase') && /^st-/.test(args.p_code)) {
            const K = args.p_code.split('-');
            if (!SHOP_ITEMS.some(i => i.kind === 'sticker' && i.code === K[1]) || STICKER_MOODS.indexOf(K[2]) < 0) return { data: null, error: { message: 'bad_phrase' } };
            if (!((window.__online && window.__online.owned) || []).some(o => o.kind === 'sticker' && o.code === K[1])) return { data: null, error: { message: 'phrase_locked' } };
          }
          if (name === 'send_phrase') {
            const M = window.__match;
            const ownPhrase = ((window.__online && window.__online.owned) || []).some(o => o.kind === 'phrase' && o.code === args.p_code);
            if (['hi','luck','nice','wow','think','almost','again','gg','hot','cold','hurry'].indexOf(args.p_code) < 0 && !ownPhrase && !/^st-/.test(args.p_code)) {
              return { data: null, error: { message: 'bad_phrase' } };
            }
            M.chat = M.chat || [];
            M.chat.push({ id: M.chat.length + 1, seat: M.seat, code: args.p_code, ago: 0 });
            return { data: true, error: null };
          }
          if (name === 'do_forced_turn') {
            const M = window.__match;
            const kind = M.forced;
            M.forced = null;
            if (kind === 'skip') { M.moves.push({ seat: M.cur, timeout: false, guess: 0, tier: 0 }); }
            // Взведённый жетон оставляет ход за игроком — так же, как на сервере
            if (M.armed) M.armed = false;
            else M.cur = 1 - M.cur;
            return { data: kind, error: null };
          }
          if (name === 'next_match_round') {
            const M = window.__match;
            window.__nextCalls = (window.__nextCalls || 0) + 1;
            // Партия с человеком: раунд начнётся, когда готовы оба. Тест сам
            // решает, готов ли соперник, через M.ready
            if (M.waitReady && M.botSeat == null) {
              M.ready = (M.ready || [false, false]).slice();
              M.ready[M.seat] = true;
              if (!M.ready[1 - M.seat]) return { data: false, error: null };
            }
            M.ready = [false, false];
            M.round++; M.roundOver = false; M.roundWinner = null;
            M.moves = []; M.tokens = [1, 1]; M.cur = 1 - M.starter; M.starter = M.cur;
            return { data: true, error: null };
          }
          // Переписка с другом: заглушка держит ленту в window.__talk
          if (name === 'friend_thread') {
            const T = window.__talk[args.p_to] || (window.__talk[args.p_to] = []);
            window.__talkRead = (window.__talkRead || {});
            window.__talkRead[args.p_to] = T.length ? T[T.length - 1].id : 0;
            return { data: { other: args.p_to, messages: T }, error: null };
          }
          if (name === 'send_friend_phrase') {
            if (window.__talkError) return { data: null, error: { message: window.__talkError } };
            const T = window.__talk[args.p_to] || (window.__talk[args.p_to] = []);
            T.push({ id: T.length + 1, mine: true, code: args.p_code, ago: 0 });
            return { data: T.length, error: null };
          }
          if (name === 'send_friend_text') {
            if (window.__talkError) return { data: null, error: { message: window.__talkError } };
            const T = window.__talk[args.p_to] || (window.__talk[args.p_to] = []);
            T.push({ id: T.length + 1, mine: true, code: null, text: String(args.p_text).trim(), ago: 0 });
            return { data: T.length, error: null };
          }
          if (name === 'push_config') return { data: window.__push.key, error: null };
          if (name === 'save_push_subscription') {
            window.__push.saved = args;
            return { data: true, error: null };
          }
          if (name === 'drop_push_subscription') {
            window.__push.dropped = args.p_endpoint;
            return { data: true, error: null };
          }
          if (name === 'rematch') {
            window.__rematched = (window.__rematched || 0) + 1;
            return { data: 99, error: null };
          }
          if (name === 'delete_account') {
            window.__deleted = true;
            return { data: '#1', error: null };
          }
          if (name === 'get_pin_hint') return { data: opts.hint === undefined ? 'номер дома' : opts.hint, error: null };
          return { data: true, error: null };
        }
      })
    };
    // Забег на сервере переживает перезагрузку вкладки — заглушка должна тоже,
    // иначе проверка «игра пережила закрытие приложения» смотрит в пустоту
    window.__runSave = function () {
      try { localStorage.setItem('__stub_run', JSON.stringify(window.__run)); } catch (e) {}
    };
    window.__run = (function () {
      try {
        const raw = localStorage.getItem('__stub_run');
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { active: false, round: 1, score: 0, rangeMin: 1, rangeMax: 10,
               allowed: 5, moves: 0, movesLog: [], frost: false, best: 0, secret: 1 };
    })();
    window.__runDeal = function (round) {
      const R = window.__run;
      // та же кривая, что в игре: диапазон растёт, попыток даётся по формуле
      const size = Math.max(10, Math.round(Math.min(10 * Math.pow(2.2, round - 1), 2000) / 10) * 10);
      R.round = round;
      R.rangeMin = R.frost ? -Math.floor(size / 2) : 1;
      R.rangeMax = R.frost ? Math.floor(size / 2) : size;
      const span = R.rangeMax - R.rangeMin + 1;
      R.allowed = Math.max(3, Math.min(Math.max(1, Math.ceil(Math.log2(span))) + Math.max(0, 5 - (round - 1)),
                                       Math.max(2, Math.ceil(span * 0.6))) - Math.max(0, round - 8));
      R.moves = 0;
      R.movesLog = [];
      R.secret = R.rangeMin + Math.floor((span) / 2);
      window.__runSave();
    };
    window.__runSnapshot = function () {
      const R = window.__run;
      return { active: R.active, round: R.round, score: R.score, rangeMin: R.rangeMin,
               rangeMax: R.rangeMax, allowed: R.allowed, moves: R.moves,
               movesLog: R.movesLog.slice(), frost: R.frost, best: R.best };
    };

    // Уведомления: настоящую подписку в тесте не завести, поэтому браузерные
    // части подменяются целиком, а проверяется наша логика вокруг них
    window.__push = { key: null, permission: 'granted', subscribeFails: false,
                      sub: null, saved: null, dropped: null, unsubscribed: false };
    if (opts.push) {
      window.__push.key = opts.push.key || null;
      const fakeReg = {
        pushManager: {
          getSubscription: async () => window.__push.sub,
          subscribe: async () => {
            if (window.__push.subscribeFails) throw new Error('not allowed');
            window.__push.sub = {
              endpoint: 'https://push.example/dev1',
              toJSON: () => ({ keys: { p256dh: 'PPP', auth: 'AAA' } }),
              unsubscribe: async () => { window.__push.unsubscribed = true;
                                         window.__push.sub = null; return true; }
            };
            return window.__push.sub;
          }
        }
      };
      Object.defineProperty(navigator, 'serviceWorker', {
        configurable: true,
        value: { ready: Promise.resolve(fakeReg), register: () => Promise.resolve(fakeReg) }
      });
      window.Notification = { requestPermission: async () => window.__push.permission };
      // Айфон во вкладке Safari не отдаёт PushManager вовсе: чтобы проверить,
      // что игра объясняет это словами, подделываем именно такой браузер
      if (opts.push.ios) {
        Object.defineProperty(navigator, 'userAgent', { configurable: true,
          value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15' });
      }
      // У самого Chromium PushManager есть, поэтому «айфон во вкладке»
      // изображается не пропуском подмены, а удалением настоящего
      if (opts.push.noPushManager) delete window.PushManager;
      else window.PushManager = function () {};
    }

    window.__profile = Object.assign({ avatar: null, color: null, since: '2026-01-01T00:00:00+00:00', wait: 0,
                                       avatars: {}, colors: {}, pin: '1234', hint: null, unsupported: false,
                                       noColor: false, colorError: null },
                                     opts.profile || {});
    window.__profile.calls = [];
    window.__talk = {};
    // Сервер отдаёт число только когда раунд кончился — заглушка обязана так же,
    // иначе проверка «ответ не виден» пройдёт впустую
    window.__match = { id: 1, seat: 0, status: 'active', names: ['Лев', 'Кира'],
      winsNeeded: 3, rangeMin: 1, rangeMax: 100, frost: false, round: 1,
      wins: [0, 0], cur: 0, starter: 0, tokens: [1, 1], armed: false,
      roundOver: false, roundWinner: null, matchOver: false, moves: [], secret: 42 };
    window.__matchState = function () {
      const M = window.__match;
      const open = !M.roundOver && !M.matchOver;
      return { id: M.id, seat: M.seat, names: M.names, status: M.status,
        winsNeeded: M.winsNeeded, rangeMin: M.rangeMin, rangeMax: M.rangeMax, frost: M.frost,
        round: M.round, wins: M.wins, cur: M.cur, tokens: M.tokens, armed: M.armed,
        roundOver: M.roundOver, roundWinner: M.roundWinner, matchOver: M.matchOver,
        moves: M.moves.map(mv => mv.timeout
          ? { seat: mv.seat, timeout: true }
          : (mv.hidden ? { seat: mv.seat, hidden: true }
                       : { seat: mv.seat, guess: mv.guess, tier: mv.tier })),
        secret: open ? null : M.secret,
        bonusesOn: !!M.bonusesOn, fog: M.fog || [false, false],
        blind: M.blind || [false, false], autoLava: M.autoLava || [false, false],
        skip: M.skip || [false, false], shortMemory: M.shortMemory || [false, false],
        rush: M.rush || [0, 0], nearBonus: !!M.nearBonus,
        lastBonus: M.lastBonus || null, lastBonusBy: M.lastBonusBy || 0,
        lastTimeout: !!M.lastTimeout, forced: M.forced || null, chat: M.chat || [],
        forfeitBy: M.forfeitBy === undefined ? null : M.forfeitBy,
        turnSeconds: M.turnSeconds || 30,
        secondsLeft: M.secondsLeft === undefined ? 30 : M.secondsLeft,
        // Начало партии и перерыв (миграция 035). Без них — как партия, что уже идёт
        lobby: !!M.lobby, present: M.present || [true, true],
        lobbyLeft: M.lobbyLeft === undefined ? null : M.lobbyLeft,
        startsIn: M.startsIn === undefined ? null : M.startsIn,
        nextIn: M.nextIn === undefined ? (M.roundOver && !M.matchOver ? 10 : null) : M.nextIn,
        ready: M.ready || [false, false],
        // Бонусы из Приключения (миграция 057): знание — только своё
        shield: M.shield || [false, false], frozen: M.frozen || [false, false],
        shieldTrap: M.shieldTrap || null, know: M.know || { parity: null, half: null },
        // Новые бонусы (миграция 060): зеркало видят оба
        mirror: M.mirror || [false, false],
        updatedAt: '2026-01-01T00:00:00Z' };
    };

    // Обучение и карточки бонусов (обучение новичка) проверяются отдельно;
    // остальные проверки идут как у игрока, который всё это уже видел
    if (!opts.newbie && localStorage.getItem('hc_tutorial') === null) {
      localStorage.setItem('hc_tutorial', JSON.stringify({ done: [], skipped: true }));
      localStorage.setItem('hc_seen_bonus', JSON.stringify(['extra', 'fog', 'blind', 'lava', 'skip', 'gift', 'memory', 'near']));
    }
    // Старые проверки писались, когда по умолчанию был диапазон 1–1000.
    // Новое умолчание (1–100) проверяет testUxPass с opts.freshSetup
    // Новичку не ставим: любой ключ hc_ делает его «старым игроком» (tutInit)
    if (!opts.freshSetup && !opts.newbie && localStorage.getItem('hc_range') === null) localStorage.setItem('hc_range', '1000');
    if (opts.progress) window.__progress = opts.progress;
    if (opts.user) {
      localStorage.setItem('hc_run_user', opts.user);
      localStorage.setItem('hc_run_pin', '1234');
    }
    // lang: null — язык не выбран: что решит сама игра (js/lang.js)
    if (opts.lang !== null) localStorage.setItem('hc_lang', opts.lang || 'ru');
  };
}

// Ставит заглушку на страницу: обе части — и функция, и её настройки
async function applyStub(page, opts) {
  // Настоящая библиотека лежит рядом (vendor/supabase.js) и, загрузившись,
  // затёрла бы заглушку — вместо неё отдаём пустой файл
  await page.route('**/vendor/supabase.js*', route =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await page.addInitScript(stubSupabase(opts || {}), opts || {});
}

// Языки игры — тот же порядок, что в js/lang.js
const LANGS7 = ['ru', 'en-GB', 'en', 'de', 'fr', 'es', 'zh'];
// Игра грузит тексты одного языка — проверкам про переводы нужны все
const allTexts = page => page.evaluate(async () => { for (const l of LANGS) await Promise.all([langLoad(l.id), advLoadPack(l.id)]); });

// Мини-фреймворк: собираем результаты, в конце печатаем и возвращаем код выхода
const results = [];

function check(name, condition, detail) {
  results.push({ name, ok: !!condition, detail: detail || '' });
}

function report() {
  let failed = 0;
  for (const r of results) {
    if (!r.ok) failed++;
    console.log((r.ok ? '  ok   ' : '  FAIL ') + r.name + (r.detail ? '  — ' + r.detail : ''));
  }
  console.log('\n' + (results.length - failed) + ' из ' + results.length + ' проверок пройдено');
  return failed;
}

module.exports = { GAME_URL, launchOptions, stubSupabase, applyStub, check, report, results, LANGS7, allTexts };
