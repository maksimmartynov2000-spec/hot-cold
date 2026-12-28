// ================= ЖИВЫЕ ПИТОМЦЫ И СОПЕРНИКИ =================
// Питомец — объёмная модель (js/toy.js): дышит, моргает, оглядывается, прыгает, у каждого
// свой трюк. Моделей у него две: лёгкая — для мелких карточек и первого показа, подробная —
// для меню и боя, она докачивается следом. Соперник в кружке — картинка на сетке: верх
// качается над низом, плечи дышат, настроение — движением и цветом.
// Здесь решается, кто сейчас на экране, как часто и насколько подробно его рисовать.
// Считает видеокарта: один WebGL-холст на всю игру (на iPhone их мало), готовый
// кадр копируется в маленький холст питомца или соперника.
// Нет WebGL, просят меньше движения, игра открыта файлом или телефон не тянет — остаётся
// обычная картинка с движением из styles.css. У питомца это снимок той же модели
// (icons/pets/*.webp, снимает tools/toys/pictures.js), поэтому подмены не видно.
// Координаты — точки картинки 480×480. Кроме js/toy.js, файл ни от чего не зависит:
// им же рисует питомцев заставка (js/splash.js), она стартует раньше всех.
const PetLive = (function () {
  'use strict';
  const S = 480, FOOT = 465, GRID = 40;
  const PAD = 36, V = S + PAD * 2;      // поля вокруг портрета соперника
  const TPAD = 84, TV = S + TPAD * 2;   // поля вокруг питомца: взмах крыла, усы и огонь не упираются в край холста
  const MAXPX = 816;                    // самый крупный кадр в точках экрана

  // ---------- портрет соперника ----------
  // Рисунков сотни и все разные, поэтому кость одна — голова: овал (центр, радиусы) и шея
  const HEAD = [240, 170, 260, 230, 240, 400], FACE = [240, 205, 175, 190];
  const VS = 'precision highp float;attribute vec2 P;attribute float W;uniform vec4 U,M,R,G,H;uniform vec2 Q;varying vec2 v;' +
    'vec2 bone(vec2 p,float w,vec4 b,vec4 t){float a=b.z*w,c=cos(a),s=sin(a);vec2 d=p-b.xy;return b.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c)+t.xy*w;}' +
    // Поворот головы: середина лица выпуклая и уходит в сторону взгляда дальше краёв
    'float dome(vec2 e){float q=max(0.,1.-dot(e,e));return q*q;}' +
    'void main(){v=P;vec2 p=P+Q*(dome((P-H.xy)/H.zw)*vec2(17.,11.)+dome((P-vec2(240.,350.))/125.)*vec2(5.,2.));p=bone(p,W,U,M);' +
    // Дыхание: живот шире, всё выше него чуть поднимается
    'float h=clamp((' + FOOT + '.-p.y)/380.,0.,1.);p.x+=(p.x-240.)*R.x*.022*exp(-pow((p.y-R.y)/78.,2.));p.y-=R.x*5.*h*h;' +
    // Весь питомец: наклон, сжатие, сдвиг — от ступней
    'vec2 d=vec2(p.x-240.,p.y-' + FOOT + '.);d=vec2(d.x*G.y,d.y*G.z);float c=cos(G.x),s=sin(G.x);p=vec2(240.+d.x*c-d.y*s+R.z,' + FOOT + '.+d.x*s+d.y*c+G.w);' +
    'gl_Position=vec4((p.x-240.)/' + V / 2 + '.,(240.-p.y)/' + V / 2 + '.,0.,1.);}';
  const FS = 'precision highp float;varying vec2 v;uniform sampler2D A;uniform float Z,D;uniform vec4 N;' +
    // Экран телефона плотнее картинки, и простое увеличение её мылит. Крупный портрет
    // увеличиваем кривой Катмулла — Рома: края чёткие и без лесенки (Z — точек в картинке, 0 — не нужно)
    'vec4 tx(sampler2D s,vec2 u){if(Z<1.)return texture2D(s,u,-.6);vec2 p=u*Z,c=floor(p-.5)+.5,f=p-c;vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),e=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),m=b+e;' +
    'vec2 l=(c-1.)/Z,h=(c+2.)/Z,q=(c+e/m)/Z;float w1=m.x*a.y,w2=a.x*m.y,w3=m.x*m.y,w4=d.x*m.y,w5=m.x*d.y;' +
    'vec4 r=(texture2D(s,vec2(q.x,l.y),-8.)*w1+texture2D(s,vec2(l.x,q.y),-8.)*w2+texture2D(s,q,-8.)*w3+texture2D(s,vec2(h.x,q.y),-8.)*w4+texture2D(s,vec2(q.x,h.y),-8.)*w5)/(w1+w2+w3+w4+w5);' +
    'r.a=clamp(r.a,0.,1.);r.rgb=clamp(r.rgb,0.,r.a);return r;}' +
    'void main(){vec4 a=tx(A,v/480.);if(a.a<.06)discard;vec3 c=a.rgb/a.a;' +
    'c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),N.w)*N.xyz;c*=D;gl_FragColor=vec4(clamp(c,0.,1.)*a.a,a.a);}';

  let gl = null, glc = null, prog = null, loc = null, bad = false, quad = null, idx = null, idxN = 0, wbuf = null, npot = false;
  const texs = {}, order = [];
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function init() {
    if (gl || bad) return !bad;
    if (location.protocol === 'file:' || typeof document === 'undefined') { bad = true; return false; }
    try {
      glc = document.createElement('canvas'); glc.width = glc.height = MAXPX;
      const o = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'low-power' };
      gl = glc.getContext('webgl2', o); npot = !!gl; if (!gl) gl = glc.getContext('webgl', o);
      if (!gl) throw 0;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader'); return x; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(prog, 0, 'P'); gl.bindAttribLocation(prog, 1, 'W');
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog); loc = {}; ['U', 'M', 'R', 'G', 'H', 'Q', 'A', 'Z', 'D', 'N'].forEach(n => { loc[n] = gl.getUniformLocation(prog, n); });
      const n = GRID + 1, P = new Float32Array(n * n * 2), W = new Float32Array(n * n), I = new Uint16Array(GRID * GRID * 6), h = HEAD;
      for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) {
        const X = P[k * 2] = x * S / GRID, Y = P[k * 2 + 1] = y * S / GRID;
        W[k] = smooth(1.34, .84, Math.hypot((X - h[0]) / h[2], (Y - h[1]) / h[3])) * smooth(h[5] + 26, h[5] - 34, Y);
      }
      for (let y = 0, k = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * n + x; I[k++] = a; I[k++] = a + 1; I[k++] = a + n; I[k++] = a + 1; I[k++] = a + n + 1; I[k++] = a + n; }
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
      wbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, wbuf); gl.bufferData(gl.ARRAY_BUFFER, W, gl.STATIC_DRAW);
      idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); idxN = I.length;
      gl.uniform1i(loc.A, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      glc.addEventListener('webglcontextlost', e => { e.preventDefault(); drop(); }, false);
      if (typeof Toy !== 'undefined') { try { Toy.attach(gl, glc); toys = true; } catch (e) { toys = false; } }   // не собрался — питомцы картинками, соперники живые
    } catch (e) { bad = true; gl = null; }
    return !bad;
  }
  // Телефон отобрал видеопамять: забываем всё, картинки показываем обычные; попробуем ещё раз позже
  function drop() {
    gl = null; prog = null; if (toys) Toy.detach(); toys = false;
    [texs, fails, models].forEach(o => Object.keys(o).forEach(k => delete o[k])); order.length = 0; failed = 0; live.forEach(off);
  }

  // Настроение портрета: оттенок (r, g, b) и выцветание
  const MOOD = { idle: [1, 1, 1, 0], think: [1, 1, 1, 0], happy: [1.07, 1.05, 1, 0], hot: [1.2, .93, .8, 0], cold: [.8, .98, 1.22, .12], sad: [.72, .74, .86, .45] };

  // ---------- картинки ----------
  function file(kind, skin, state) { return 'icons/pets/' + kind + (skin ? '_' + skin : '') + (skin && state === 'idle' ? '' : '_' + state) + '.webp'; }
  const imgs = {};
  function image(src) {
    if (!imgs[src]) {
      const im = imgs[src] = new Image(), ok = () => { im._ok = true; };
      // Готова — значит, уже распакована: сразу после загрузки Safari может отдать видеокарте пустоту
      im.onload = () => { if (im.decode) { im.decode().then(ok, ok); setTimeout(ok, 1500); } else ok(); };
      im.onerror = () => { setTimeout(() => { if (imgs[src] === im) delete imgs[src]; }, 8000); };
      im.src = src;
    }
    return imgs[src];
  }
  // Видеокарта иногда молча ничего не рисует, а Safari на iPhone — не кладёт картинку в
  // видеопамять, и вместо портрета выходит чёрный квадрат. Поэтому каждая картинка и каждая
  // модель проверяется: рисуем её маленькой в углу и считаем точки — есть и пустые поля, и сам
  // герой. Не прошла — загружаем заново; три раза подряд — остаётся обычная картинка
  const TRY = 64, dots = new Uint8Array(TRY * TRY * 4), fails = {}, later = {};
  let failed = 0, pad = null, clock = 0, looked = 0;
  function whole(edge, y0) {
    gl.readPixels(0, y0, TRY, TRY, gl.RGBA, gl.UNSIGNED_BYTE, dots);
    let clear = 0, full = 0, black = 0;
    const m = Math.ceil(edge * TRY) + 1;   // поля холста не в счёт: только сама картинка
    for (let y = m; y < TRY - m; y++) for (let x = m; x < TRY - m; x++) { const i = (y * TRY + x) * 4; if (dots[i + 3] < 12) clear++; else if (dots[i + 3] > 200) { full++; if (dots[i] + dots[i + 1] + dots[i + 2] < 6) black++; } }
    const all = (TRY - 2 * m) * (TRY - 2 * m);
    return clear > all * .03 && full > all * .07 && black < full * .8;
  }
  // Начать портрет: место в холсте, сетка, картинка
  function stage(px, y0, t) {
    gl.viewport(0, y0, px, px); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(prog); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, wbuf); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
  }
  function sound(t) {
    stage(TRY, 0, t);
    gl.uniform4f(loc.U, 0, 0, 0, 0); gl.uniform4f(loc.M, 0, 0, 0, 0); gl.uniform4f(loc.R, 0, 345, 0, 0); gl.uniform4f(loc.G, 0, 1, 1, 0); gl.uniform4f(loc.N, 1, 1, 1, 0);
    gl.uniform1f(loc.D, 1); gl.uniform1f(loc.Z, 0); gl.uniform2f(loc.Q, 0, 0); gl.uniform4f(loc.H, ...FACE);
    gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_SHORT, 0);
    return whole(PAD / V, 0);
  }
  function forget(src) { const t = texs[src]; if (!t) return; gl.deleteTexture(t.t); delete texs[src]; order.splice(order.indexOf(src), 1); }
  function give() { bad = true; gl = null; if (toys) Toy.detach(); toys = false; live.forEach(off); }   // живых этот телефон не тянет — остаются картинки
  // Готовая проверенная текстура или null, пока картинка в пути
  function tex(src) {
    if (fails[src] > 2 || !gl || gl.isContextLost()) return null;
    let t = texs[src];
    const now = Date.now();
    // Память могли отобрать и потом (игру свернули): то, что на экране, перепроверяем раз в
    // двадцать секунд, по одной за раз: проверка ждёт видеокарту и стоит кадра; после возврата — всё сразу
    if (t && (now - t.seen < 20000 || (t.seen && now - looked < 200))) { t.at = ++clock; return t.t; }
    if (later[src] > now) return null;
    try {
      if (!t) {
        const im = image(src);
        if (!im._ok) return null;
        // Через обычный холст: он распаковывает картинку сам и отдаёт видеокарте готовые точки
        const n = npot ? S : 512;
        if (!pad) { pad = document.createElement('canvas'); pad.width = pad.height = n; }
        const g = pad.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, n, n); g.drawImage(im, 0, 0, n, n);
        const h = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, h);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        t = texs[src] = { t: h, at: ++clock, seen: 0 }; order.push(src);
        if (order.length > 32) forget(order.slice().sort((a, b) => texs[a].at - texs[b].at)[0]);
      }
      looked = now;
      if (!sound(t.t)) {
        if (gl.isContextLost()) return null;
        const was = t.ok;
        forget(src); delete imgs[src];
        if (was) return null;                      // была цела, а потом стёрлась — просто загрузим снова
        fails[src] = (fails[src] || 0) + 1; later[src] = now + 300 * fails[src];
        if (++failed > 12) give();                 // не легла ни одна
        return null;
      }
      fails[src] = failed = 0; t.ok = true; t.at = ++clock; t.seen = now;
      return t.t;
    } catch (e) { give(); return null; }
  }

  // ---------- объёмные питомцы ----------
  // Отметка моделей — её ставит tools/toys/game.py: поменялись модели — поменялся и адрес
  const TOY_V = '7c800584', KINDS = ['badger', 'owl', 'toucan', 'cham', 'crab', 'penguin', 'dragon', 'shrimp'];
  // Как модель ложится на картинку 480×480: ступни — на нижней кромке, рост — во всю высоту. unit — сколько
  // долей картинки в единице модели. То же самое берёт tools/toys/pictures.js
  const FIT = T => { const z = .776 * (T.meta.zoom || 1); return { zoom: z, dy: .6955 * z - .5828 + (T.meta.lift || 0), unit: .515 * z }; };
  const models = {};                    // «badger», «badger-s» → { T — готова, wait — едет, n — неудач, at — когда пробовать снова }
  let toys = false, blank = 0, simple = 0;
  function model(name) {
    const m = models[name] || (models[name] = { T: null, wait: false, seen: 0, n: 0, at: 0, job: Promise.resolve() });
    if (m.T && !m.seen && !(m.seen = drawn(name, m.T))) { m.T = null; m.at = 0; }                    // вернулись в игру, а модель из видеопамяти стёрли
    if (m.T || m.wait || blank > 2 || Date.now() < m.at) return m.T;
    const g = gl; m.wait = true;
    m.job = fetch('icons/pets/' + name + '.bin?v=' + TOY_V).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { if (gl !== g || !g) throw 0; return Toy.open(b); }).then(T => {
      if (gl !== g || !g || g.isContextLost()) throw 0;
      if (!drawn(name, T)) { if (++blank > 2 && !order.some(k => texs[k].ok)) give(); throw 0; }     // и портреты не ложатся — видеокарта молча не рисует
      blank = 0; m.T = T; m.seen = 1;
    }).catch(() => { m.n++; m.at = Date.now() + Math.min(60000, 500 * m.n * m.n); }).then(() => { m.wait = false; });
    return null;
  }
  function drawn(name, T) { const a = Toy.actor(name.split('-')[0]); Toy.live(a, .05); toyFrame(T, a.p, TRY, 0, null); return whole(0, glc.height - TRY); }
  // Лучшая модель из готовых: крупному питомцу — подробная, но сначала всем лёгкая
  function toy(kind, fine) { const s = model(kind + '-s'); return (fine && (s || models[kind + '-s'].n) && model(kind)) || s; }
  function toyFrame(T, p, px, shells, look) { const f = FIT(T); Toy.render(T, p, px, { shells: T.furry ? shells : 0, zoom: f.zoom, dy: f.dy, look: look || '' }); }
  // Кто как называется в js/pets.js → движение модели
  const ACT = { flip: 'flip', win: 'win', element: 'own', roar: 'roar', lose: 'lose', sleep: 'nod', hop: 'hop', look: 'look', wiggle: 'wave' };
  function body(a) {
    if (a.toy) return a.toy;
    const t = a.toy = Toy.actor(a.kind, a.state); t.auto = false; t.blinkAt = 1 + Math.random() * 3; t.bp = Math.random();
    for (let i = 0; i < 90; i++) Toy.live(t, 1 / 60);      // пружины уже в позе: первый кадр без рывка
    return t;
  }
  function perform(a, name) {
    if (!toys || a.src || !ACT[name]) return;             // «горячо» и «холодно» — настроение, а не трюк
    Toy.act(body(a), ACT[name]);
  }
  // Кадр питомца в общий холст. Прыжок и шаг — не в кадре, а в a.body: их делает сдвиг холста
  function toyRender(a, now, px, o) {
    const T = toys && !simple && toy(a.kind, px > 330 && !o.light); if (!T) return false;
    const t = body(a), dt = a.last === undefined ? 0 : now - a.last;
    a.last = now; t.state = a.state; t.fly = o.fly || 0;
    Toy.live(t, dt > 0 ? Math.min(dt, .1) : 0);           // игра стояла или время прыгнуло — продолжаем с того же места
    const p = t.p, u = FIT(T).unit, x = p.x, y = p.y, tint = p.tint;
    // Вниз головой макушка ниже ступней: на это время часть прыжка остаётся в кадре, чтобы её не срезало
    const up = .30 * (1 - Math.cos(p.flip * RAD) * Math.cos(p.roll * RAD));
    a.body = { x: x * u, y: (y - up) * u, h: y * u }; p.x = 0; p.y = up; if (o.light !== undefined) p.tint = tint.map(v => v * o.light);
    if (o.crown) { const f = FIT(T), r = T.rest || (T.rest = Toy.top(T, Toy.pose({}), f)), n = Toy.top(T, p, f); a.top = [n[0] - r[0], n[1] - r[1], n[2] - r[2]]; }
    toyFrame(T, p, px, (px > 330 ? [11, 7, 4] : px > 170 ? [6, 4, 3] : [4, 3, 2])[Math.min(2, o.lv || 0)], a.skin);
    p.x = x; p.y = y; p.tint = tint;
    return true;
  }

  // Корона в финале Приключения (js/finale.js): середина нижнего края и ширина — в долях картинки.
  // На живом питомце она качается вместе с головой, без WebGL то же место берут стили
  const CROWN = { badger: [.505, .215, .31], owl: [.49, .235, .33], toucan: [.47, .245, .28], cham: [.45, .235, .27], crab: [.495, .365, .30], penguin: [.485, .215, .29], dragon: [.49, .225, .31], shrimp: [.40, .235, .25] };
  function crown(a) {
    const im = image('icons/crown.webp'), C = CROWN[a.kind]; if (!im._ok || !C || !a.top) return;
    const g = a.ctx, w = C[2] * S / TV * a.px, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.translate(((TPAD + S * C[0]) / TV + a.top[0]) * a.px, ((TPAD + S * C[1]) / TV + a.top[1]) * a.px); g.rotate(a.top[2]); g.drawImage(im, -w / 2, -h, w, h); g.restore();
  }

  // ---------- движение портрета ----------
  // Пружина: тянется к цели, разгоняется и тормозит сама. w — насколько быстрая,
  // z — насколько гасит качание (1 — без качания)
  const sp = () => ({ x: 0, v: 0 });
  const pull = (c, to, w, z, h) => { c.v += (w * w * (to - c.x) - 2 * z * w * c.v) * h; c.x += c.v * h; };
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const RAD = Math.PI / 180, TAU = Math.PI * 2;
  // Эмоция: br — вдох-выдох в секундах, deep — глубина, gaze — как часто и далеко
  // смотрит по сторонам, nod — голова ниже (точек), st — выше ростом
  const MOVE = {
    idle: { br: 2.6, deep: 1, gaze: 1, nod: 0, st: 0 }, think: { br: 2.2, deep: 1, gaze: .8, nod: 0, st: 0 },
    happy: { br: 1.1, deep: 1, gaze: .35, nod: -3, st: .012 }, hot: { br: .58, deep: 1.35, gaze: .35, nod: 3, st: 0 },
    cold: { br: 1, deep: .6, gaze: .25, nod: 7, st: -.03 }, sad: { br: 3.2, deep: 1.1, gaze: .35, nod: 10, st: -.025 },
    sleepy: { br: 3.8, deep: 1.7, gaze: 0, nod: 9, st: -.02 },
  };
  function fresh() {
    return { t: null, clock: 0, bp: Math.random(), brf: .4, look: sp(), nod: sp(), tilt: sp(), lean: sp(), st: sp(), hp: 0, bob: 0, sh: 0, shp: 0, gx: 0, gy: 0, gt: 0, gAt: rnd(.3, 1.5) };
  }
  function move(a, now) {
    const m = a.m || (a.m = fresh()), st = a.state, E = MOVE[st] || MOVE.idle;
    // Игра стояла или время прыгнуло — продолжаем с того же места, а не догоняем рывком
    let left = m.t === null ? 0 : clamp(now - m.t, 0, .1); m.t = now;
    if (a.shown !== st) { if (a.shown) m.st.v += 1.1; a.shown = st; }
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 120); left -= h; m.clock += h;
      const T = m.clock, slow = 1 - Math.exp(-h / .12), k = E.gaze;
      m.brf += (1 / E.br - m.brf) * slow; m.bp += m.brf * h;
      // Взгляд: раз в пару секунд — быстрый поворот в новую точку и пауза
      if (T > m.gAt) {
        const mid = Math.random() < .38;
        m.gx = mid ? rnd(-.15, .15) : (Math.random() < .5 ? -1 : 1) * rnd(.5, 1.05) * k; m.gy = mid ? 0 : rnd(-.7, .6) * k; m.gt = mid ? rnd(-1, 1) : rnd(-5.5, 5.5) * k;
        m.gAt = T + (st === 'think' ? rnd(.7, 1.6) : rnd(1.1, 3.3));
      }
      pull(m.look, m.gx, 13, .72, h); pull(m.nod, E.nod + m.gy * 5, 12, .66, h); pull(m.tilt, m.gt, 11, .6, h); pull(m.lean, m.gx * .8, 8, .7, h); pull(m.st, E.st, 18, .36, h);
      m.st.x = clamp(m.st.x, -.26, .2);
      // Радость: пританцовывает; холод: дрожит — силу набирают и теряют плавно
      m.bob += ((st === 'happy' ? 1 : 0) - m.bob) * slow; m.hp += h * 1.9; m.sh += ((st === 'cold' ? 1 : 0) - m.sh) * slow; m.shp += h * 8.4;
    }
    return m;
  }

  // ---------- кадр ----------
  // Один живой герой: кто, в чём, какое настроение. src — картинка соперника, у питомца её нет
  function actor(kind, skin, state) { return { kind, skin: skin || null, state: state || 'idle', shown: null, seed: Math.random() * 60, m: null, mood: null, toy: null }; }
  function setState(a, state) { a.state = state; }
  // Рисует героя в общий холст размером px×px (левый верхний угол). true — нарисовал
  function render(a, now, px, o) {
    if (!init() || !gl) return false;
    o = o || {};
    if (!a.src) return toyRender(a, now, px, o);
    const t = tex(a.src); if (!t) return false;
    const m = move(a, now), E = MOVE[a.state] || MOVE.idle, br = Math.sin(m.bp * TAU + .35 * Math.sin(m.bp * TAU)), bob = Math.sin(m.hp * TAU) * m.bob, h = HEAD, st = m.st.x;
    const A = MOOD[a.state] || MOOD.idle, N = a.mood = (a.mood || A).map((v, i) => v + (A[i] - v) * Math.min(1, (now - (a.moodAt || now)) / .11)); a.moodAt = now;
    a.body = null;
    stage(px, glc.height - px, t);
    gl.uniform4f(loc.U, h[4], h[5], (m.tilt.x + bob * 6) * RAD, 0); gl.uniform4f(loc.M, m.look.x * 4, m.nod.x * 1.3 - br * 3, 0, 0);
    gl.uniform4f(loc.H, ...FACE); gl.uniform2f(loc.Q, m.look.x, (m.nod.x - E.nod) * .09);
    gl.uniform4f(loc.R, br * E.deep, 345, Math.sin(m.shp * TAU) * m.sh * 3.6, 0);
    gl.uniform4f(loc.G, m.lean.x * RAD, 1 - st * .75, 1 + st, -Math.abs(Math.sin(m.hp * Math.PI)) * 18 * m.bob);
    gl.uniform4f(loc.N, N[0], N[1], N[2], N[3]); gl.uniform1f(loc.Z, px > V * .9 ? (npot ? S : 512) : 0); gl.uniform1f(loc.D, o.light === undefined ? 1 : o.light);
    gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_SHORT, 0);
    return true;
  }
  // Питомец в чужой холст (заставка): x, y — середина ступней, w — ширина картинки, o.flip — смотрит влево,
  // o.turn — поворот вокруг середины, o.rot, o.sx, o.sy — наклон и сжатие от ступней, o.light — светлее или темнее, o.fly — летит
  function draw(ctx, a, now, x, y, w, o) {
    o = o || {};
    const m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }, px = Math.max(64, Math.min(MAXPX, Math.ceil(w * TV / S * Math.hypot(m.a, m.b) / 32) * 32));
    // every: перерисовывать не каждый кадр — толпе питомцев и слабому телефону так легче
    let src = null;                 // общий холст появляется при первом render — раньше его брать нельзя
    if (o.every > 1) {
      const b = a.buf || (a.buf = document.createElement('canvas')); a.tk = a.tk === undefined ? Math.floor(a.seed * 7) : a.tk + 1;
      if (!a.bufOk || b.width !== px || a.tk % o.every === 0) {
        if (!render(a, now, px, o)) return false;
        if (b.width !== px) b.width = b.height = px;
        const g = b.getContext('2d'); g.clearRect(0, 0, px, px); g.drawImage(glc, 0, 0, px, px, 0, 0, px, px); a.bufOk = true;
      }
      src = b;
    } else if (!render(a, now, px, o)) return false;
    ctx.save(); ctx.translate(x, y); if (o.turn) { ctx.translate(0, -w * .42); ctx.rotate(o.turn); ctx.translate(0, w * .42); } if (o.rot) ctx.rotate(o.rot);
    ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    const q = w / S, b = a.body || { x: 0, y: 0 }; ctx.drawImage(src || glc, 0, 0, px, px, -TV / 2 * q + b.x * w, -(FOOT + TPAD) * q - b.y * w, TV * q, TV * q);
    ctx.restore(); return true;
  }

  // ---------- питомцы на странице ----------
  // Каждый .pet на экране получает холст поверх своей картинки. Прыжки —
  // transform этого холста, в том же кадре, что и рисунок. Движения r-… и f-… из
  // styles.css — для обычной картинки, когда живых питомцев нет
  const live = new Set();
  let raf = 0, slow = 0, prevMs = 0;
  // Насколько упростить картинку (0…max), если телефон не успевает. Редкие кадры бывают и не
  // по нашей вине: экономия заряда держит ровно 30 в секунду, что-то грузится. Поэтому
  // упрощение — проба: не стало плавнее — возвращаем как было, стало — потом пробуем обратно.
  // Раньше упрощение было навсегда, и питомцы оставались мутными и рваными
  function governor(max) {
    let lv = 0, sum = 0, n = 0, even = 0, skip = 30, base = 0, trial = 0, free = 0, wait = 10000;
    const go = (d, now) => { lv += d; trial = d; skip = 8; free = now + 3000; };
    return (gap, now) => {
      if (gap <= 0) return lv;
      if (gap > 300) { sum = n = even = 0; skip = 10; return lv; }          // игра стояла
      if (skip) { skip--; return lv; }
      sum += gap; if (gap > 29 && gap < 38) even++;
      if (++n < 40) return lv;
      const avg = sum / n, calm = avg < 21 || even >= n * .85; sum = n = even = 0;
      const undo = () => { const d = -trial; go(d, now); trial = 0; free = now + wait; wait = Math.min(wait * 2, 120000); };
      if (trial > 0) { if (avg > base * .87) undo(); else trial = 0; }                                // проще не помогло — дело не в нас
      else if (trial < 0) { if (!calm && avg > base * 1.12) undo(); else trial = 0; }                 // подробнее не тянет
      else if (now > free) { base = avg; if (!calm && lv < max) go(1, now); else if (lv) go(-1, now); }
      return lv;
    };
  }
  // Две первые ступени — проще мех и мельче холст, третья — питомцы становятся картинками.
  // Помогло — так и остаётся; через полторы минуты пробуем снова, потом вдвое реже
  const pace = governor(3);
  let rest = 0, restFor = 90000;
  function tired(now) { simple = 1; rest = now + restFor; restFor *= 2; live.forEach(el => { if (!el._live.src) off(el); }); }
  function off(el) { const a = el._live; el.classList.remove('live'); if (a && a.cv) a.cv.remove(); if (a && a.sh) a.sh.style.transform = a.sh.style.opacity = ''; el._live = null; live.delete(el); }
  function scan() {
    if (bad || document.hidden || still() || document.documentElement.classList.contains('spl-on')) { live.forEach(off); return; }
    const W = innerWidth, H = innerHeight, seen = new Set();
    // Кадр точка в точку с экраном; ширина — без учёта анимации окна вокруг, чтобы холст не менял размер на ходу
    const dense = Math.min([3, 2, 1.5, 1.5][slow], devicePixelRatio || 1);
    if (simple && performance.now() > rest) simple = 0;
    const size = (a, el, r, q) => { const n = Math.min(MAXPX, Math.max(64, Math.round((el.offsetWidth || r.width) * q * dense))); if (!a.px || Math.abs(n - a.px) > 2) a.px = n; };
    // Открыто окно — под ним всё затемнено: те питомцы замирают на последнем
    // кадре, телефон рисует только тех, кто в верхнем окне
    const wins = document.querySelectorAll('.modal-backdrop:not(.hidden)'), win = wins[wins.length - 1];
    const under = el => !!win && !win.contains(el);
    let busy = 0;
    const hold = el => {
      const a = el._live;
      // Содержимое успели нарисовать заново, холста уже нет — обычная картинка
      if (!a || !live.has(el) || (a.cv && !el.contains(a.cv))) return;
      a.hold = true; seen.add(el);
    };
    document.querySelectorAll('.pet[data-pet]').forEach(el => {
      if (under(el)) { hold(el); return; }
      if (busy >= 14 || simple || blank > 2) return;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.bottom < -20 || r.top > H + 20 || r.right < 0 || r.left > W) return;
      if (el.checkVisibility && !el.checkVisibility()) return;
      seen.add(el); busy++;
      let a = el._live;
      if (!a) { if (!init() || !toys) return; a = el._live = actor(el.dataset.pet, el.dataset.skin || null, el.dataset.state || 'idle'); a.cv = null; }
      size(a, el, r, TV / S);
      a.small = r.width < 90; a.hold = false;
      live.add(el);
    });
    // Соперник напротив, в заставке босса, в своей карточке и на кнопке Приключения: оживает рисунок внутри кружка
    document.querySelectorAll('.foe-face, .bi-face, #acFace, .adv-face, .fin-face').forEach(el => {
      if (under(el)) { hold(el); return; }
      const im = el.querySelector(':scope > .icon-art > image'), pic = im && im.getAttribute('href'), r = pic && el.getBoundingClientRect();
      if (!pic || r.width < 24 || busy >= 16) return;
      if (el.checkVisibility && !el.checkVisibility()) return;
      seen.add(el); busy++;
      let a = el._live;
      if (a && (a.src !== pic || (a.cv && a.cv.parentNode !== el))) { off(el); a = null; }
      if (!a) { if (!init()) return; a = el._live = actor('face', null, el.dataset.state || 'idle'); a.src = pic; a.cv = null; }
      size(a, el, r, .94 * V / S); a.small = r.width < 90; a.hold = false;
      live.add(el);
    });
    live.forEach(el => { if (!seen.has(el)) off(el); });
    if (awake().length && !raf) raf = requestAnimationFrame(frame);
  }
  const awake = () => [...live].filter(el => el._live && !el._live.hold);
  function frame(ms) {
    raf = 0;
    if (!live.size || !gl || document.hidden) return;
    const on = awake(); if (!on.length) return;
    raf = requestAnimationFrame(frame);
    const lv = pace(ms - prevMs, ms); prevMs = ms;
    // Вместе с питомцем упрощается и место за ним: движение в нём замирает (shop.css)
    if (!lv !== !slow) document.documentElement.classList.toggle('slow-pic', lv > 0);
    slow = lv; if (slow > 2 && !simple) { tired(ms); return; }
    // Крупные — каждый кадр (не чаще 60 в секунду), витрина магазина — 30: при более редких
    // кадрах движение читается рваным. Реже — только когда телефон правда не успевает
    const now = ms / 1000, crowd = on.length > 6;
    const every = a => a.small && crowd ? [30, 45, 75, 75][slow] : [13, 30, 30, 30][slow];
    // Слабый телефон: за кадр — сколько успели за 7 мс, остальные в следующем.
    // Первым тот, кто дольше ждёт; крупный — втрое важнее мелких. Питомцы чуть
    // реже, зато меню, прокрутка и нажатия не дёргаются
    const wait = a => (ms - (a.at || 0)) / every(a) * (a.small ? 1 : 3);
    const due = on.filter(el => ms - (el._live.at || 0) >= every(el._live) - 2 || (el.dataset.state || 'idle') !== el._live.state || el._act !== el._live.actOf).sort((x, y) => wait(y._live) - wait(x._live));
    const t0 = performance.now();
    for (const el of due) {
      if (performance.now() - t0 > 7) break;
      const a = el._live;
      a.at = ms;
      setState(a, el.dataset.state || 'idle');
      if (el._act !== a.actOf) { a.actOf = el._act; if (el._act && ms - el._act.at < 900) perform(a, el._act.name); }   // трюк или ужимка из js/pets.js
      // Ещё не приехало — под холстом видна обычная картинка; не загружается совсем — она и остаётся
      if (!render(a, now, a.px, { lv: slow, crown: !!el.dataset.crown })) { if (a.on && a.src && fails[a.src] > 2) off(el); continue; }
      if (!a.cv) {
        const body = a.src ? el : el.querySelector('.pet-body'); if (!body) continue;
        a.cv = document.createElement('canvas'); a.cv.className = a.src ? 'face-cv' : 'pet-img pet-cv'; a.cv.setAttribute('aria-hidden', 'true'); a.ctx = a.cv.getContext('2d'); body.appendChild(a.cv);
      }
      if (a.cv.width !== a.px) a.cv.width = a.cv.height = a.px; else a.ctx.clearRect(0, 0, a.px, a.px);
      a.ctx.drawImage(glc, 0, 0, a.px, a.px, 0, 0, a.px, a.px);
      if (a.toy && (a.toy.fire > .02 || a.toy.bub > .02)) Toy.fx(a.ctx, a.toy, a.px / 2, a.px * (FOOT + TPAD) / TV, a.px * S / TV * .9, true, a.px);
      if (a.toy && el.dataset.crown) crown(a);
      if (a.body) carry(a, el);
      if (!a.on) { a.on = true; el.classList.add('live'); }
    }
  }
  // Прыжок и шаг — сдвигом холста; тень на земле меньше, пока питомец в воздухе.
  // Проценты — от холста: он шире питомца на поля
  function carry(a, el) {
    const b = a.body, q = 100 * S / TV, css = Math.abs(b.x) < 1e-4 && Math.abs(b.y) < 1e-4 ? '' : 'translate(' + (b.x * q).toFixed(2) + '%,' + (-b.y * q).toFixed(2) + '%)';
    if (css !== a.css) { a.cv.style.transform = a.css = css; }
    if (!a.sh) a.sh = el.querySelector('.pet-shadow'); if (!a.sh) return;
    const up = Math.max(0, b.h), sh = 'translateX(' + (b.x * 190).toFixed(1) + '%) scaleX(' + (1 - up * 1.3).toFixed(3) + ')';
    if (sh !== a.shCss) { a.sh.style.transform = a.shCss = sh; a.sh.style.opacity = (1 - up * 1.9).toFixed(2); }
  }
  let timer = 0;
  function start() {
    if (timer || typeof document === 'undefined') return;
    timer = setInterval(scan, 250); scan();
    // Вернулись в игру — первым же кадром проверяем всё заново
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { order.forEach(k => { texs[k].seen = 0; }); Object.keys(models).forEach(k => { models[k].seen = 0; }); } });
  }
  // Заранее: модель питомца, чтобы он сразу появился живым. Обещание сбывается, когда она готова или не вышло
  function warm(kind, fine) {
    if (KINDS.indexOf(kind) < 0 || still() || !init() || !toys) return Promise.resolve();
    model(kind + '-s'); return models[kind + '-s'].job.then(() => { if (fine) { model(kind); return models[kind].job; } });
  }
  return { start, scan, draw, render, actor, setState, perform, governor, file, image, warm, FIT, CROWN, TV, ready: () => init(), canvas: () => glc, live: () => live.size };
})();
