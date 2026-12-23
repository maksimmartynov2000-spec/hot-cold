// ================= ЭФФЕКТЫ ПОВЕРХ ИГРЫ =================
// Салют победы, искры нового уровня и покупки, «круг» при входе в бой. Всё
// рисуется на одном прозрачном холсте поверх экрана: сотня кусочков там дешевле
// десятка отдельных элементов. Холст появляется на время эффекта и убирается сам,
// касаний не перехватывает. Просят меньше движения — эффектов нет.
const Fx = (function () {
  'use strict';
  const COL = ['#ff5d73', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f1c', '#ffffff'];
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const R = (a, b) => a + Math.random() * (b - a);
  let cv = null, c = null, raf = 0, last = 0, W = 0, H = 0, u = 1, bits = [];
  function open() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'fx-layer'; cv.setAttribute('aria-hidden', 'true');
      c = cv.getContext('2d'); document.body.appendChild(cv);
    }
    const r = cv.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
    W = r.width || innerWidth; H = r.height || innerHeight; u = Math.max(.8, Math.min(1.7, Math.min(W, H) / 390));
    const w = Math.round(W * k), h = Math.round(H * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c.setTransform(k, 0, 0, k, 0, 0);
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function close() { bits = []; if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); cv = c = null; }
  // Середина элемента на холсте; (fx, fy) — доля внутри него
  function spot(el, fx, fy) {
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (!r || !r.width) return null;
    return { x: r.left + r.width * (fx === undefined ? .5 : fx), y: r.top + r.height * (fy === undefined ? .5 : fy), r: Math.max(r.width, r.height) / 2 };
  }

  // ---------- рисунки ----------
  const DRAW = {
    paper(p, a) { c.globalAlpha = Math.min(1, a * 4); c.scale(1, Math.cos(p.t * p.fl + p.s) * .92 + .08); c.fillStyle = p.col; c.fillRect(-p.z, -p.z * .62, p.z * 2, p.z * 1.24); },
    ribbon(p, a) { c.globalAlpha = Math.min(1, a * 4); c.strokeStyle = p.col; c.lineWidth = p.z * .5; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo((i - 4) * p.z * .7, Math.sin(i * .9 + p.t * 9 + p.s) * p.z * .8); c.stroke(); },
    star(p, a) { c.globalAlpha = Math.min(1, a * 3); const z = p.z * (.8 + .2 * Math.sin(p.t * 10 + p.s)); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i & 1 ? z * .48 : z, q = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); c.fillStyle = p.col; c.fill(); c.globalAlpha *= .55; c.beginPath(); for (let i = 0; i < 10; i++) { const r = (i & 1 ? z * .48 : z) * .5, q = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(q) * r - z * .08, Math.sin(q) * r - z * .1); } c.closePath(); c.fillStyle = '#fff'; c.fill(); },
    spark(p, a) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const g = c.createRadialGradient(0, 0, 0, 0, 0, p.z); g.addColorStop(0, '#fff'); g.addColorStop(.3, p.col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-p.z, -p.z, p.z * 2, p.z * 2); },
    coin(p, a) { c.globalAlpha = Math.min(1, a * 4); c.scale(Math.abs(Math.cos(p.t * 7 + p.s)) * .86 + .14, 1); c.beginPath(); c.arc(0, 0, p.z, 0, 7); c.fillStyle = '#c77a0a'; c.fill(); c.beginPath(); c.arc(0, -p.z * .1, p.z * .92, 0, 7); c.fillStyle = '#ffc933'; c.fill(); c.beginPath(); c.arc(0, -p.z * .1, p.z * .6, 0, 7); c.fillStyle = '#ffdf7a'; c.fill(); },
    gem(p, a) { c.globalAlpha = Math.min(1, a * 4); const z = p.z; c.beginPath(); c.moveTo(-z * .6, -z * .7); c.lineTo(z * .6, -z * .7); c.lineTo(z, -z * .1); c.lineTo(0, z); c.lineTo(-z, -z * .1); c.closePath(); c.fillStyle = '#4cb8ff'; c.fill(); c.beginPath(); c.moveTo(-z * .6, -z * .7); c.lineTo(0, -z * .1); c.lineTo(z * .6, -z * .7); c.closePath(); c.fillStyle = '#d6f2ff'; c.fill(); },
    ring(p, a) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .7; c.lineWidth = p.z * .07 * a + .8; c.strokeStyle = p.col; c.beginPath(); c.arc(0, 0, p.z * (.2 + 1.5 * (1 - Math.pow(a, 2.2))), 0, 7); c.stroke(); },
    rays(p, a) { c.globalCompositeOperation = 'lighter'; const q = 1 - a, k = Math.min(1, q * 6) * Math.min(1, a * 2.4); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6 + p.t * .5); const g = c.createLinearGradient(0, 0, p.z, 0); g.addColorStop(0, p.col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .34 * k; c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(p.z, -p.z * .13); c.lineTo(p.z, p.z * .13); c.closePath(); c.fill(); c.restore(); } },
  };
  // Занавес с круглым вырезом: вырез растёт, по краю — светлый ободок
  DRAW.iris = p => {
    const q = Math.min(1, p.t / p.life), e = q * q * (3 - 2 * q), far = Math.hypot(Math.max(p.x, W - p.x), Math.max(p.y, H - p.y)) + 30, r = far * e;
    c.beginPath(); c.rect(-p.x - 5, -p.y - 5, W + 10, H + 10); c.arc(0, 0, r, 0, Math.PI * 2, true); c.fillStyle = p.col; c.fill('evenodd');
    c.globalAlpha = .55 * (1 - q); c.lineWidth = 7 * u; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  };
  function add(kind, x, y, o) {
    bits.push(Object.assign({ kind, x, y, vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, z: 6 * u, col: '#ffd166', life: 1, wait: 0, t: 0, s: Math.random() * 6, fl: R(6, 12) }, o));
  }
  // Разлёт из точки: kinds — чем, ang/arc — куда и как широко (градусы, 270 — вверх)
  function burst(x, y, o) {
    if (calm() || typeof document === 'undefined') return;
    open();
    const n = o.n || 24, kinds = o.kinds || ['paper'], ang = (o.ang === undefined ? 270 : o.ang) * Math.PI / 180, arc = (o.arc || 360) * Math.PI / 180, cols = o.cols || COL;
    for (let i = 0; i < n; i++) {
      const k = kinds[i % kinds.length], a = ang + (Math.random() - .5) * arc, v = (o.v || 300) * u * R(.45, 1.15), slow = k === 'paper' || k === 'ribbon';
      add(k, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g === undefined ? (slow ? 420 : 560) : o.g) * u, drag: slow ? 1.5 : 1, rot: R(0, 6), vr: k === 'coin' || k === 'spark' ? 0 : R(-6, 6),
        z: (o.z || (k === 'paper' ? 5.5 : k === 'ribbon' ? 5 : k === 'spark' ? 9 : 8)) * u * R(.75, 1.25), col: k === 'star' ? ['#ffd23f', '#ffe48a', '#ffb52e'][i % 3] : cols[Math.floor(Math.random() * cols.length)],
        life: (o.life || (slow ? 2.2 : 1.1)) * R(.75, 1.1), wait: (o.wait || 0) + Math.random() * (o.spread || .06), sway: slow ? R(20, 60) * u : 0 });
    }
  }
  function ring(x, y, o) { if (calm()) return; open(); add('ring', x, y, { z: (o.z || 60) * u, col: o.col || '#ffe48a', life: o.life || .6, wait: o.wait || 0 }); }
  function rays(x, y, o) { if (calm()) return; open(); add('rays', x, y, { z: (o.z || 170) * u, col: o.col || '#ffd166', life: o.life || 1.8, wait: o.wait || 0 }); }
  function frame(ms) {
    raf = 0;
    if (!cv) return;
    const dt = last ? Math.max(0, Math.min(.034, (ms - last) / 1000)) : .016; last = ms;
    c.clearRect(0, 0, W, H);
    bits = bits.filter(p => {
      if (p.wait > 0) { p.wait -= dt; return true; }
      p.t += dt; const a = 1 - p.t / p.life; if (a <= 0 || p.y > H + 40) return false;
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 5 + p.s) * p.sway : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); DRAW[p.kind](p, a); c.restore();
      return true;
    });
    if (bits.length) raf = requestAnimationFrame(frame); else close();
  }

  // ---------- готовые эффекты ----------
  // Победа: лучи за победителем, две хлопушки снизу по краям, звёзды вверх
  function win(el, big) {
    if (calm()) return;
    open();
    const p = spot(el) || { x: W / 2, y: H * .4, r: 60 };
    rays(p.x, p.y, { z: Math.max(150, p.r / u * 2.1), life: 2.4 }); ring(p.x, p.y, { z: 90 });
    burst(p.x, p.y, { n: big ? 26 : 16, kinds: ['star', 'spark', 'star'], v: 330, arc: 300 });
    [[-8, 292, 0], [W + 8, 248, .12]].concat(big ? [[-8, 300, .55], [W + 8, 240, .7]] : []).forEach(q => burst(q[0], H * .82, { n: big ? 46 : 34, kinds: ['paper', 'paper', 'ribbon', 'paper'], ang: q[1], arc: 46, v: 860, wait: q[2], spread: .22, life: 3 }));
  }
  // Новое — купили, получили: вспышка из предмета
  function got(el, kinds) {
    if (calm()) return;
    open();
    const p = spot(el) || { x: W / 2, y: H * .38, r: 60 };
    rays(p.x, p.y, { z: Math.max(130, p.r / u * 2.2), life: 1.9 }); ring(p.x, p.y, { z: 78 }); ring(p.x, p.y, { z: 104, col: '#bfa8ff', wait: .1 });
    burst(p.x, p.y, { n: 34, kinds: kinds || ['star', 'paper', 'spark'], v: 400, arc: 360, spread: .1 });
  }
  // Вход в бой и на карту: цветной занавес раскрывается кругом. Экран под ним
  // уже готов и слушает касания — это только картинка поверх
  function iris(color, el) {
    if (calm()) return;
    const p = el && spot(el);
    open();
    bits = bits.filter(b => b.kind !== 'iris');
    add('iris', p ? p.x : W / 2, p ? p.y : H * .42, { col: color || '#1c1250', life: .52 });
    // Первый кадр — сразу, иначе новый экран мелькнёт до занавеса
    if (raf) cancelAnimationFrame(raf);
    frame(performance.now());
  }
  return { burst, ring, rays, win, got, iris, close, count: () => bits.length };
})();
