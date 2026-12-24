// ================= ЖИВЫЕ ПИТОМЦЫ =================
// Питомец — одна картинка, а двигается как живой: дышит, моргает, качает
// головой, машет хвостом, крыльями и клешнями, плавно меняет эмоции; у особых
// обликов течёт лава, бегает блик по золоту, мерцают звёзды. Картинка натянута
// на сетку, и у каждой позы есть «кости» — где хвост, где крыло и вокруг чего
// они поворачиваются (POSE). Считает видеокарта: один WebGL-холст на всю игру
// (на iPhone их мало), готовый кадр копируется в маленький холст питомца.
// Нет WebGL, просят меньше движения или игра открыта файлом — остаётся обычная
// картинка с движением из styles.css, ничего не ломается.
// Координаты — точки картинки 480×480. Файл не зависит от остальных скриптов:
// им же рисует питомцев заставка (js/splash.js), она стартует раньше всех.
const PetLive = (function () {
  'use strict';
  const S = 480, FOOT = 465, GRID = 40, BONES = 8;
  const PAD = 36, V = S + PAD * 2;   // поля вокруг картинки: взмах крыла не должен упереться в край холста

  // ---------- кости ----------
  // Кость: линия по середине части (точки через запятую), толщина, точка
  // поворота, размах в градусах, период в секундах, сдвиг, характер: s — качается,
  // t — изредка дёргается (уши), f — взмах (крылья). Сначала то, что держится за
  // голову, потом голова: тогда уши поворачиваются вместе с ней
  const B = (line, r, pivot, deg, sec, ph, kind) => ({ line, r, pivot, deg, sec, ph: ph || 0, kind: kind || 's' });
  const POSE = {
    badger: { head: [240, 172, 128, 100, 240, 268], b: [B([152, 118, 158, 100], 26, [176, 132], 9, 4.2, 0, 't'), B([326, 118, 320, 100], 26, [304, 132], -9, 4.2, 0.35, 't'),
      B([146, 285, 120, 380], 25, [156, 276], 4, 3.4, 0.1), B([332, 285, 360, 380], 25, [324, 276], -4, 3.4, 0.2), B([340, 402, 362, 425], 17, [330, 396], 16, 1.5, 0)] },
    badger_happy: { head: [240, 172, 128, 100, 240, 268], b: [B([145, 298, 88, 195], 30, [152, 300], 11, 0.52, 0), B([335, 298, 392, 195], 30, [328, 300], -11, 0.52, 0.12), B([340, 402, 362, 425], 17, [330, 396], 20, 0.5, 0)] },
    owl: { head: [243, 172, 128, 98, 240, 276], b: [B([128, 90, 150, 116], 20, [164, 128], 9, 5, 0, 't'), B([352, 88, 334, 116], 20, [320, 128], -9, 5, 0.3, 't'), B([348, 196, 344, 300], 8, [348, 184], 5, 2.2, 0.3),
      B([128, 270, 122, 372], 28, [146, 258], 5, 3.2, 0, 'f'), B([358, 270, 364, 362], 24, [342, 258], -5, 3.2, 0.06, 'f'), B([160, 414, 135, 436], 16, [174, 404], 9, 2.3, 0.4)] },
    owl_happy: { head: [240, 175, 122, 95, 240, 280], b: [B([140, 280, 45, 185], 62, [152, 300], 13, 0.46, 0), B([360, 280, 440, 180], 60, [346, 300], -13, 0.46, 0), B([140, 425, 118, 430], 18, [165, 410], 10, 0.6, 0.2)] },
    toucan: { head: [232, 176, 178, 108, 225, 290], b: [B([140, 130, 320, 140], 42, [230, 170], 2.2, 3.1, 0.35), B([165, 305, 128, 388], 33, [176, 296], 6, 2.9, 0, 'f'), B([72, 322, 112, 352], 34, [130, 372], 9, 1.9, 0.2)] },
    toucan_happy: { head: [230, 172, 170, 108, 225, 290], b: [B([150, 320, 65, 215], 46, [164, 338], 13, 0.44, 0), B([325, 320, 415, 215], 42, [310, 336], -13, 0.44, 0), B([95, 400, 130, 395], 24, [150, 392], 10, 0.5, 0.2)] },
    cham: { head: [202, 200, 118, 108, 202, 302], b: [B([290, 418, 338, 358], 50, [250, 420], 6, 3.4, 0), B([130, 312, 122, 396], 20, [142, 300], 4, 3, 0.2), B([268, 312, 286, 396], 18, [260, 300], -4, 3, 0.35)] },
    cham_happy: { head: [232, 195, 118, 105, 232, 305], b: [B([305, 418, 360, 358], 52, [270, 420], 9, 1, 0), B([160, 306, 92, 236], 27, [172, 316], 13, 0.5, 0), B([318, 306, 384, 236], 27, [308, 316], -13, 0.5, 0.15)] },
    crab: { lie: 1, b: [B([200, 256, 192, 205, 178, 150], 40, [204, 268], 4, 2.6, 0), B([286, 256, 291, 205, 291, 180], 38, [284, 268], -4, 2.9, 0.4), B([120, 340, 80, 380, 105, 445], 44, [118, 318], 4, 2.7, 0.1), B([362, 340, 400, 380, 375, 445], 44, [362, 318], -4, 2.7, 0.3)] },
    crab_up: { lie: 1, b: [B([200, 262, 194, 212, 180, 158], 40, [204, 276], 4, 2.6, 0), B([284, 262, 289, 212, 289, 188], 38, [283, 276], -4, 2.9, 0.4), B([102, 312, 52, 240, 68, 165], 46, [114, 318], 7, 1.7, 0), B([372, 312, 424, 240, 410, 165], 46, [362, 318], -7, 1.7, 0.18)] },
    crab_happy: { lie: 1, b: [B([200, 262, 194, 212, 180, 158], 40, [204, 276], 7, 0.6, 0), B([284, 262, 289, 212, 289, 188], 38, [283, 276], -7, 0.6, 0.3), B([102, 312, 52, 240, 68, 165], 46, [114, 318], 11, 0.5, 0), B([372, 312, 424, 240, 410, 165], 46, [362, 318], -11, 0.5, 0.12)] },
    penguin: { head: [240, 185, 116, 112, 240, 292], b: [B([148, 302, 116, 370], 22, [156, 290], 8, 2.6, 0, 'f'), B([328, 302, 364, 370], 22, [322, 290], -8, 2.6, 0.05, 'f')] },
    penguin_happy: { head: [240, 185, 116, 112, 240, 292], b: [B([138, 314, 98, 255], 25, [148, 324], 16, 0.4, 0), B([342, 314, 382, 255], 25, [332, 324], -16, 0.4, 0)] },
    dragon: { head: [222, 175, 126, 100, 222, 276], b: [B([136, 150, 142, 178], 20, [156, 176], 8, 4.6, 0, 't'), B([328, 150, 318, 180], 20, [302, 178], -8, 4.6, 0.3, 't'),
      B([148, 258, 92, 288], 34, [164, 268], 9, 2.1, 0, 'f'), B([320, 256, 385, 286], 34, [302, 268], -9, 2.1, 0.04, 'f'), B([334, 424, 374, 388, 376, 348], 26, [310, 428], 8, 2.6, 0)] },
    dragon_happy: { head: [230, 170, 122, 98, 230, 280], b: [B([140, 285, 60, 245], 48, [154, 298], 11, 0.5, 0), B([332, 285, 415, 245], 48, [318, 298], -11, 0.5, 0), B([334, 424, 378, 388, 382, 348], 26, [310, 428], 12, 0.6, 0)] },
    shrimp: { swim: 1, head: [232, 212, 100, 90, 262, 300], b: [B([150, 215, 108, 175, 112, 115, 190, 82, 300, 92, 360, 120], 22, [162, 222], 5, 2.8, 0), B([238, 312, 176, 334], 17, [246, 304], 10, 1.7, 0), B([292, 300, 272, 350], 17, [296, 292], 8, 1.7, 0.25), B([200, 420, 150, 420], 46, [246, 408], 10, 1.5, 0)] },
    shrimp_happy: { swim: 1, head: [220, 212, 96, 88, 250, 300], b: [B([145, 205, 112, 150, 125, 90, 200, 70, 255, 85], 22, [150, 218], 8, 0.9, 0), B([180, 288, 115, 250], 34, [192, 300], 14, 0.45, 0), B([300, 288, 362, 246], 36, [288, 300], -14, 0.45, 0.1), B([190, 410, 130, 415], 46, [230, 398], 13, 0.6, 0)] },
  };
  // Портрет соперника: рисунков сотни и все разные, поэтому кость одна — верх качается
  // над низом, плечи дышат; настроение — движением и цветом (MOOD)
  POSE.face = { face: 1, head: [240, 170, 260, 230, 240, 400], b: [] };
  const UP = { crab: { sand: 1, sunny: 1, deep: 1, star: 1 } };   // у этих обликов краба клешни подняты и в покое
  function poseOf(kind, skin, state) {
    if (kind === 'face') return 'face';
    if (state === 'happy') return kind + '_happy';
    if (kind === 'crab') return state === 'hot' || state === 'sleepy' || (state === 'idle' && UP.crab[skin]) ? 'crab_up' : 'crab';
    return kind;
  }
  // Глаза в покое: по два эллипса (x, y, rx, ry) и точка, откуда взять цвет века
  const EYES = {
    badger: [[191, 179, 25, 20, 172, 120], [286, 179, 23, 20, 308, 120]], owl: [[193, 191, 29, 29, 193, 156], [298, 190, 30, 30, 193, 156]],
    toucan: [[203, 202, 23, 23, 203, 171]], cham: [[147, 205, 31, 22, 147, 172], [262, 205, 31, 22, 262, 172]],
    crab: [[194, 206, 27, 27, 289, 174], [289, 206, 27, 27, 289, 174]], penguin: [[193, 221, 22, 21, 168, 224], [285, 221, 21, 21, 312, 224]],
    dragon: [[162, 189, 17, 21, 200, 172], [249, 189, 22, 21, 200, 172]], shrimp: [[186, 220, 18, 19, 212, 198], [258, 221, 21, 21, 212, 198]],
    crab_neon: [[195, 188, 27, 27, 290, 156], [290, 188, 27, 27, 290, 156]], crab_sand: [[199, 235, 25, 25, 284, 208], [284, 235, 25, 25, 284, 208]],
    crab_sunny: [[194, 197, 25, 25, 287, 168], [287, 197, 25, 25, 287, 168]], crab_star: [[193, 224, 27, 27, 290, 193], [290, 224, 27, 27, 290, 193]],
  };
  EYES.crab_deep = EYES.crab_sunny;
  // Чем живёт особый облик: 1 блик, 2 лава, 3 неон, 4 звёзды, 5 иней, 6 блики воды; дальше цвет
  const FX = {
    dragon_gold: [1, 1, .92, .62], shrimp_gold: [1, 1, .92, .62], badger_honey: [1, 1, .9, .55], penguin_emperor: [1, 1, .93, .7], owl_ruby: [1, 1, .72, .62], owl_moon: [1, .86, .9, 1],
    dragon_emerald: [1, .75, 1, .85], dragon_amethyst: [1, .95, .8, 1], dragon_obsidian: [1, .75, .78, 1], cham_lava: [2, 1, .55, .12],
    toucan_neon: [3, .4, 1, .95], crab_neon: [3, 1, .5, 1], shrimp_neon: [3, .5, 1, 1], badger_snow: [5, .9, .97, 1], owl_snowy: [5, .9, .97, 1], toucan_arctic: [5, .85, .96, 1],
    penguin_snowy: [5, .9, .97, 1], dragon_frost: [5, .85, .96, 1], cham_ocean: [6, .55, .85, 1], crab_deep: [6, .4, 1, .95], badger_midnight: [4, .8, .88, 1], owl_night: [4, .8, .88, 1], cham_midnight: [4, .8, .88, 1], penguin_night: [4, .8, .88, 1],
  };
  function fxOf(kind, skin) { return !skin ? null : skin === 'star' ? [4, .86, .93, 1] : FX[kind + '_' + skin] || null; }

  // ---------- WebGL ----------
  const VS = 'precision highp float;attribute vec2 P;attribute vec4 W0,W1;uniform vec4 U[' + BONES * 2 + '];uniform vec4 R;uniform vec4 G;varying vec2 v;' +
    'vec2 bone(vec2 p,float w,vec4 b,vec4 t){float a=b.z*w,c=cos(a),s=sin(a);vec2 d=(p-b.xy)*(1.+b.w*w);return b.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c)+t.xy*w;}' +
    'void main(){v=P;vec2 p=P;' + Array.from({ length: BONES }, (_, i) => 'p=bone(p,W' + (i >> 2) + '.' + 'xyzw'[i & 3] + ',U[' + i * 2 + '],U[' + (i * 2 + 1) + ']);').join('') +
    // Дыхание: живот шире, всё выше него чуть поднимается
    'float h=clamp((' + FOOT + '.-p.y)/380.,0.,1.);p.x+=(p.x-240.)*R.x*.022*exp(-pow((p.y-R.y)/78.,2.));p.y-=R.x*5.*h*h;' +
    // Весь питомец: наклон, сжатие, сдвиг — от ступней
    'vec2 d=vec2(p.x-240.,p.y-' + FOOT + '.);d=vec2(d.x*G.y,d.y*G.z);float c=cos(G.x),s=sin(G.x);p=vec2(240.+d.x*c-d.y*s+R.z,' + FOOT + '.+d.x*s+d.y*c+G.w);' +
    'gl_Position=vec4((p.x-240.)/' + V / 2 + '.,(240.-p.y)/' + V / 2 + '.,0.,1.);}';
  const FS = 'precision highp float;varying vec2 v;uniform sampler2D A,C;uniform float M,T,L;uniform vec4 E0,E1,F;uniform vec4 K;uniform float D;uniform vec4 N;' +
    'float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
    // Искорка о четырёх лучах: в каждой клетке своя, вспыхивает в своё время
    'float gl(vec2 p,float c,float n,float t){vec2 i=floor(p/c);float h=hs(i),k=pow(max(0.,sin(t*(.9+h)+h*40.)),14.)*step(n,hs(i+7.));vec2 d=abs(p-(i+.3+.4*vec2(hs(i+3.),hs(i+5.)))*c);' +
    'return k*(exp(-d.x*.32-d.y*1.5)+exp(-d.y*.32-d.x*1.5)+exp(-dot(d,d)*.12));}' +
    // Веко: опускается по кругу глаза, по краю — ресницы
    'vec3 lid(vec3 c,vec4 e,vec2 k){if(e.z<1.)return c;vec2 q=(v-e.xy)/e.zw;float r=length(q);if(r>1.12)return c;vec4 z=texture2D(A,k/480.,2.5);vec3 s=z.rgb/max(z.a,.01);' +
    'float w=sqrt(max(0.,1.-q.x*q.x)),y=w*mix(-1.08,.62,L),a=smoothstep(1.1,1.02,r);float on=smoothstep(.06,-.02,q.y-y);on=max(on,smoothstep(.8,.97,L));' +
    's*=1.04-.13*r*r+.05*(-q.y);float ln=smoothstep(.16,.05,abs(q.y-y))*smoothstep(1.02,.86,abs(q.x));s=mix(s,s*.26,ln);return mix(c,s,on*a*step(.01,L));}' +
    'void main(){vec2 u=v/480.;vec4 a=texture2D(A,u);if(M>0.)a=mix(a,texture2D(C,u),M);if(a.a<.06)discard;vec3 c=a.rgb/a.a;if(L>.01){c=lid(c,E0,K.xy);c=lid(c,E1,K.zw);}' +
    'float l=dot(c,vec3(.3,.59,.11));vec3 f=F.yzw;' +
    'if(F.x>5.5){vec2 p=v*.034;float n=ns(p+vec2(T*.35,T*.2)),m=ns(p*1.3-vec2(T*.25,-T*.3)+9.);float w=pow(1.-abs(n-m)*1.6,9.);c+=f*w*.34*(.35+l)*smoothstep(460.,120.,v.y);c+=f*gl(v,64.,.6,T)*.5;}' +
    'else if(F.x>4.5){float b=v.x*.8+v.y*.6-mod(T*150.,1500.)+260.;c+=f*exp(-b*b/1400.)*.16;c+=f*gl(v,46.,.45,T*1.3)*.95;}' +
    'else if(F.x>3.5){float m=smoothstep(.62,.25,l);c+=f*gl(v,38.,.25,T*1.1)*(.25+m);c*=1.+.1*smoothstep(.1,.3,c.b-c.r)*sin(T*1.8+v.x*.02+v.y*.014);}' +
    'else if(F.x>2.5){float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),w=.5+.5*sin(v.y*.022-T*3.2);c*=1.+s*(.12+.3*w*w);c+=f*s*pow(w,6.)*.2;}' +
    'else if(F.x>1.5){float h=smoothstep(.25,.6,c.r-c.b)*smoothstep(.35,.62,c.r);float n=ns(v*.028+vec2(sin(T*.3)*.6,T*.42)),m=ns(v*.06+vec2(3.,T*.75));float w=n*.65+m*.35;' +
    'c=mix(c,c*(.7+w*.62)+f*pow(w,3.)*.42,h);c+=f*(1.-h)*pow(w,4.)*.12;}' +
    'else if(F.x>.5){float b=v.x*.82+v.y*.57-mod(T*210.,1050.)+230.;c+=f*(exp(-b*b/900.)*.42+exp(-(b-46.)*(b-46.)/160.)*.24)*(.35+l);c+=f*gl(v,60.,.62,T)*.8;}' +
    'c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),N.w)*N.xyz;c*=D;gl_FragColor=vec4(clamp(c,0.,1.)*a.a,a.a);}';
  let gl = null, glc = null, prog = null, loc = null, bad = false, quad = null, idx = null, idxN = 0, npot = false;
  const poses = {}, texs = {}, order = [];
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function init() {
    if (gl || bad) return !bad;
    if (location.protocol === 'file:' || typeof document === 'undefined') { bad = true; return false; }
    try {
      glc = document.createElement('canvas'); glc.width = glc.height = V;
      const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
      gl = glc.getContext('webgl2', o); npot = !!gl; if (!gl) gl = glc.getContext('webgl', o);
      if (!gl) throw 0;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader'); return x; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(prog, 0, 'P'); gl.bindAttribLocation(prog, 1, 'W0'); gl.bindAttribLocation(prog, 2, 'W1');
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog); loc = {}; ['U', 'R', 'G', 'A', 'C', 'M', 'T', 'L', 'E0', 'E1', 'F', 'K', 'D', 'N'].forEach(n => { loc[n] = gl.getUniformLocation(prog, n); });
      const n = GRID + 1, P = new Float32Array(n * n * 2), I = new Uint16Array(GRID * GRID * 6);
      for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++) { P[k++] = x * S / GRID; P[k++] = y * S / GRID; }
      for (let y = 0, k = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * n + x; I[k++] = a; I[k++] = a + 1; I[k++] = a + n; I[k++] = a + 1; I[k++] = a + n + 1; I[k++] = a + n; }
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
      idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); idxN = I.length;
      gl.uniform1i(loc.A, 0); gl.uniform1i(loc.C, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      glc.addEventListener('webglcontextlost', e => { e.preventDefault(); drop(); }, false);
    } catch (e) { bad = true; gl = null; }
    return !bad;
  }
  // Телефон отобрал видеопамять: забываем всё, картинки показываем обычные; попробуем ещё раз позже
  function drop() { gl = null; prog = null; Object.keys(texs).forEach(k => delete texs[k]); order.length = 0; failed = 0; Object.keys(fails).forEach(k => delete fails[k]); Object.keys(poses).forEach(k => delete poses[k]); live.forEach(off); }

  function segDist(x, y, L) {
    let best = 1e9;
    for (let i = 0; i + 3 < L.length; i += 2) {
      const ax = L[i], ay = L[i + 1], dx = L[i + 2] - ax, dy = L[i + 3] - ay, q = dx * dx + dy * dy;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / q)) : 0;
      best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
    }
    return best;
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function pose(name) {
    if (poses[name]) return poses[name];
    const p = POSE[name] || POSE[name.split('_')[0]], n = GRID + 1, W = new Float32Array(n * n * 8), list = p.b.slice(0, p.head ? BONES - 1 : BONES);
    const own = list.map(b => p.head && Math.hypot((b.pivot[0] - p.head[0]) / p.head[2], (b.pivot[1] - p.head[1]) / p.head[3]) < .92);
    for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 8) {
      const X = x * S / GRID, Y = y * S / GRID;
      const h = p.head, r = h ? Math.hypot((X - h[0]) / h[2], (Y - h[1]) / h[3]) : 9;
      // Лапы и крылья не тянут за собой щёки: что внутри головы, двигает только голова и то, что на ней растёт
      list.forEach((b, i) => { W[k + i] = smooth(b.r + 15, b.r - 3, segDist(X, Y, b.line)) * (h && !own[i] ? smooth(.96, 1.14, r) : 1); });
      if (h) { W[k + list.length] = smooth(1.34, .84, r) * smooth(h[5] + 26, h[5] - 34, Y); }
    }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, W, gl.STATIC_DRAW);
    return (poses[name] = { buf, list, head: p.head, swim: p.swim, lie: p.lie, face: p.face });
  }

  // Настроение портрета: оттенок (r, g, b) и выцветание
  const MOOD = { idle: [1, 1, 1, 0], think: [1, 1, 1, 0], happy: [1.07, 1.05, 1, 0], hot: [1.2, .93, .8, 0], cold: [.8, .98, 1.22, .12], sad: [.72, .74, .86, .45] };
  const src = (a, state) => a.src || file(a.kind, a.skin, state);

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
  // Safari на iPhone иногда молча не кладёт картинку в видеопамять, и вместо питомца
  // выходит чёрный квадрат. Поэтому каждая картинка проверяется: рисуем её маленькой в
  // углу и считаем точки — у питомца есть и пустые поля, и сам питомец. Не прошла —
  // загружаем заново; три раза подряд — у этого питомца остаётся обычная картинка
  const TRY = 64, dots = new Uint8Array(TRY * TRY * 4), ZERO = new Float32Array(BONES * 8), fails = {}, later = {};
  let failed = 0, pad = null, clock = 0, looked = 0;
  function sound(t) {
    const p = pose('face');
    gl.viewport(0, 0, TRY, TRY); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    wire(p);
    gl.uniform4fv(loc.U, ZERO); gl.uniform4f(loc.R, 0, 345, 0, 0); gl.uniform4f(loc.G, 0, 1, 1, 0); gl.uniform4f(loc.N, 1, 1, 1, 0); gl.uniform4f(loc.F, 0, 0, 0, 0);
    gl.uniform1f(loc.M, 0); gl.uniform1f(loc.T, 0); gl.uniform1f(loc.L, 0); gl.uniform1f(loc.D, 1);
    gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_SHORT, 0);
    gl.readPixels(0, 0, TRY, TRY, gl.RGBA, gl.UNSIGNED_BYTE, dots);
    let clear = 0, full = 0, black = 0;
    const m = Math.ceil(PAD * TRY / V) + 1;   // поля холста не в счёт: только сама картинка
    for (let y = m; y < TRY - m; y++) for (let x = m; x < TRY - m; x++) { const i = (y * TRY + x) * 4; if (dots[i + 3] < 12) clear++; else if (dots[i + 3] > 200) { full++; if (dots[i] + dots[i + 1] + dots[i + 2] < 6) black++; } }
    const all = (TRY - 2 * m) * (TRY - 2 * m);
    return clear > all * .03 && full > all * .07 && black < full * .8;
  }
  function wire(p) {
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, p.buf); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
  }
  function forget(src) { const t = texs[src]; if (!t) return; gl.deleteTexture(t.t); delete texs[src]; order.splice(order.indexOf(src), 1); }
  function give() { bad = true; gl = null; live.forEach(off); }   // живых питомцев этот телефон не тянет — остаются картинки
  // Готовая проверенная текстура или null, пока картинка в пути
  function tex(src) {
    if (fails[src] > 2 || !gl || gl.isContextLost()) return null;
    let t = texs[src];
    const now = Date.now();
    // Память могли отобрать и потом (игру свернули): то, что на экране, перепроверяем раз в
    // несколько секунд, по одной за раз — чтобы витрина не дёргалась; после возврата — всё сразу
    if (t && (now - t.seen < 6000 || (t.seen && now - looked < 200))) { t.at = ++clock; return t.t; }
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

  // ---------- кадр ----------
  // Состояние одного живого питомца: что показываем, что сменяем, когда моргнёт
  function actor(kind, skin, state) { return { kind, skin: skin || null, state: state || 'idle', prev: null, from: -9, seed: Math.random() * 60, blink: 1 + Math.random() * 3, twice: false, twitch: 0 }; }
  function setState(a, state, now) { if (a.state === state) return; a.was = a.state; a.prev = a.src ? null : a.state; a.state = state; a.from = now; }
  const NONE = [[0, 0, 0, 0, 0, 0]];
  const U = new Float32Array(BONES * 8), RAD = Math.PI / 180;
  // Рисует питомца в общий холст размером px×px (левый верхний угол). true — нарисовал
  function render(a, now, px, o) {
    if (!init() || !gl) return false;
    o = o || {};
    const tNow = tex(src(a, a.state));
    const tPrev = a.prev ? tex(src(a, a.prev)) : null;
    let shown = a.state, mix = 0;
    if (!tNow) { if (!tPrev || !gl || fails[src(a, a.state)] > 2) return false; shown = a.prev; a.from = now; }           // новая эмоция ещё грузится — держим прежнюю
    else if (tPrev) { mix = 1 - Math.min(1, (now - a.from) / .16); if (mix <= 0) { a.prev = null; mix = 0; } }
    const p = pose(poseOf(a.kind, a.skin, shown)), t = now + a.seed, k = o.k === undefined ? 1 : o.k;
    // Смена эмоции: присел — распрямился
    const q = now - a.from, sq = q < .5 && q >= 0 && a.from > 0 ? Math.sin(Math.min(1, q / .5) * Math.PI * 2) * (1 - q / .5) * .09 : 0;
    const cold = shown === 'cold', hot = shown === 'hot', sleepy = shown === 'sleepy', sad = shown === 'sad', happy = shown === 'happy';
    const br = Math.sin(t * (hot ? 5.4 : sleepy ? 1.25 : sad ? 1.6 : happy ? 4 : 2)), ease = Math.min(1, .25 + q / .4);
    U.fill(0);
    p.list.forEach((b, i) => {
      let w = Math.sin((t / b.sec + b.ph) * 6.2832);
      if (b.kind === 't') { const c = (t / b.sec + b.ph) % 1; w = c < .12 ? Math.sin(c / .12 * 6.2832 * 1.5) * (1 - c / .12) : w * .12; }                       // ухо дёрнулось
      else if (b.kind === 'f') { const c = (t / 5.2 + b.ph) % 1; w = w * .45 + (c < .16 ? Math.max(0, Math.sin(c / .16 * 9.42)) * 1.9 : 0); }                   // пара взмахов
      const z = (cold || sleepy || sad ? .45 : 1) * ease * k * (o.wave || 1);
      U[i * 8] = b.pivot[0]; U[i * 8 + 1] = b.pivot[1]; U[i * 8 + 2] = b.deg * RAD * w * z;
    });
    if (p.head) {
      const i = p.list.length, h = p.head, sw = Math.sin(t * (happy ? 6 : hot ? 3.4 : .95)) * (happy ? 3.2 : sleepy ? 2.4 : 2.2) + Math.sin(t * .37) * 1.6;
      U[i * 8] = h[4]; U[i * 8 + 1] = h[5]; U[i * 8 + 2] = (sw * k + (o.head || 0)) * RAD; U[i * 8 + 5] = -br * 1.6 * k + (sleepy ? 3 : 0);
    }
    let rot = Math.sin(t * .8) * (p.swim ? 3 : p.lie ? 1.4 : .7) * RAD * k, dy = p.swim ? Math.sin(t * 1.7) * 6 * k - 6 : 0, dx = cold ? Math.sin(t * 46) * 2.2 : p.lie ? Math.sin(t * .8) * 2.5 : 0;
    let sx = 1, sy = 1, N = MOOD.idle;
    if (p.face) {
      const s = a.state, q2 = Math.min(1, Math.max(0, (now - a.from) / .3)), A = MOOD[s] || N, P = MOOD[a.was] || N; N = A.map((v, i) => P[i] + (v - P[i]) * q2);
      // Наклон головы и характер: думает — медленно склоняет голову, радуется — пританцовывает, проиграл — сник
      const tilt = s === 'think' ? Math.sin(t * 1.7) * 6 + Math.sin(t * .6) * 3 : s === 'happy' ? Math.sin(t * 9) * 7 : s === 'sad' ? 9 + Math.sin(t * 1.2) : s === 'hot' ? Math.sin(t * 6) * 3 : Math.sin(t * 1.1) * 3.2 + Math.sin(t * .43) * 2;
      U[2] = tilt * RAD * k; U[4] = 0; U[5] = -br * 3.4 * k + (s === 'sad' ? 16 * q2 : 0);
      rot = s === 'happy' ? Math.sin(t * 4.5) * .06 : Math.sin(t * .8) * .012; dy = s === 'happy' ? -Math.abs(Math.sin(t * 6)) * 20 : 0; dx = s === 'cold' ? Math.sin(t * 46) * 4 : 0;
      // Раз в несколько секунд — живой жест: кивок с приседанием
      const c = (t / 6.3) % 1; if ((s === 'idle' || s === 'think') && c < .09) { const w = Math.sin(c / .09 * Math.PI); sy = 1 - w * .05; sx = 1 + w * .035; U[5] += w * 9; }
      if (s === 'sad') { sy = 1 - .05 * q2; sx = 1 + .03 * q2; }
    }
    // Моргание
    let lid = 0; const ek = EYES[a.kind + '_' + a.skin] || EYES[a.kind] || NONE;
    if (shown === 'idle' && ek !== NONE) {
      const d = now - a.blink;
      if (a.blink > now + 9) a.blink = now + 1;
      if (d > .2) { a.twice = !a.twice && Math.random() < .22; a.blink = now + (a.twice ? .12 : 2 + Math.random() * 3.6); }
      else if (d > 0) lid = d < .07 ? d / .07 : d < .11 ? 1 : Math.max(0, 1 - (d - .11) / .09);
      if (o.lid !== undefined) lid = o.lid;
    }
    gl.viewport(0, glc.height - px, px, px);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tNow || tPrev); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mix > 0 ? tPrev : (tNow || tPrev));
    wire(p);
    gl.uniform4fv(loc.U, U);
    gl.uniform4f(loc.R, br * (hot ? 1.5 : sleepy ? 1.7 : 1) * k, p.lie ? 330 : 345, dx, 0);
    gl.uniform4f(loc.G, rot + (o.rot || 0), (1 + sq) * sx * (o.sx || 1), (1 - sq) * sy * (o.sy || 1), dy);
    gl.uniform4f(loc.N, N[0], N[1], N[2], N[3]);
    gl.uniform1f(loc.M, mix); gl.uniform1f(loc.T, t); gl.uniform1f(loc.L, lid); gl.uniform1f(loc.D, o.light === undefined ? 1 : o.light);
    const e0 = ek[0], e1 = ek[1] || [0, 0, 0, 0, 0, 0], f = fxOf(a.kind, a.skin) || [0, 0, 0, 0];
    gl.uniform4f(loc.E0, e0[0], e0[1], e0[2], e0[3]); gl.uniform4f(loc.E1, e1[0], e1[1], e1[2], e1[3]); gl.uniform4f(loc.K, e0[4], e0[5], e1[4], e1[5]); gl.uniform4f(loc.F, f[0], f[1], f[2], f[3]);
    gl.drawElements(gl.TRIANGLES, idxN, gl.UNSIGNED_SHORT, 0);
    return true;
  }
  // Питомец в чужой холст (заставка): x, y — середина ступней, w — ширина картинки, o.flip — смотрит влево, o.turn — поворот всего
  function draw(ctx, a, now, x, y, w, o) {
    o = o || {};
    const m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }, px = Math.max(64, Math.min(V, Math.ceil(w * V / S * Math.hypot(m.a, m.b) / 32) * 32));
    // every: перерисовывать не каждый кадр — толпе питомцев и слабому телефону так легче
    let src = glc;
    if (o.every > 1) {
      const b = a.buf || (a.buf = document.createElement('canvas')); a.tk = a.tk === undefined ? Math.floor(a.seed * 7) : a.tk + 1;
      if (!a.bufOk || b.width !== px || a.tk % o.every === 0) {
        if (!render(a, now, px, o)) return false;
        if (b.width !== px) b.width = b.height = px;
        const g = b.getContext('2d'); g.clearRect(0, 0, px, px); g.drawImage(glc, 0, 0, px, px, 0, 0, px, px); a.bufOk = true;
      }
      src = b;
    } else if (!render(a, now, px, o)) return false;
    ctx.save(); ctx.translate(x, y); if (o.turn) { ctx.translate(0, -w * .42); ctx.rotate(o.turn); ctx.translate(0, w * .42); } if (o.flip) ctx.scale(-1, 1);
    const q = w / S; ctx.drawImage(src, 0, 0, px, px, -V / 2 * q, -(FOOT + PAD) * q, V * q, V * q);
    ctx.restore(); return true;
  }

  // ---------- питомцы на странице ----------
  // Каждый .pet на экране получает холст поверх своей картинки. У холста тот же
  // класс pet-img, поэтому прыжки и сальто из styles.css двигают и его
  const live = new Set();
  let raf = 0, slow = 0, prevMs = 0, gapSum = 0, gapN = 0;
  function off(el) { const a = el._live; el.classList.remove('live'); if (a && a.cv) a.cv.remove(); el._live = null; live.delete(el); }
  function scan() {
    if (bad || document.hidden || still() || document.documentElement.classList.contains('spl-on')) { live.forEach(off); return; }
    const W = innerWidth, H = innerHeight, seen = new Set();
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
      if (busy >= 14) return;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.bottom < -20 || r.top > H + 20 || r.right < 0 || r.left > W) return;
      if (el.checkVisibility && !el.checkVisibility()) return;
      seen.add(el); busy++;
      let a = el._live;
      if (!a) { if (!init()) return; a = el._live = actor(el.dataset.pet, el.dataset.skin || null, el.dataset.state || 'idle'); a.cv = null; }
      a.px = Math.min(V, Math.max(64, Math.round(r.width * V / S * Math.min(2 - slow * .4, devicePixelRatio || 1) / 16) * 16));
      a.small = r.width < 90; a.hold = false;
      live.add(el);
    });
    // Соперник напротив, в заставке босса, в своей карточке и на кнопке Приключения: оживает рисунок внутри кружка
    document.querySelectorAll('.foe-face, .bi-face, #acFace, .adv-face').forEach(el => {
      if (under(el)) { hold(el); return; }
      const im = el.querySelector(':scope > .icon-art > image'), pic = im && im.getAttribute('href'), r = pic && el.getBoundingClientRect();
      if (!pic || r.width < 24 || busy >= 16) return;
      if (el.checkVisibility && !el.checkVisibility()) return;
      seen.add(el); busy++;
      let a = el._live;
      if (a && (a.src !== pic || (a.cv && a.cv.parentNode !== el))) { off(el); a = null; }
      if (!a) { if (!init()) return; a = el._live = actor('face', null, el.dataset.state || 'idle'); a.src = pic; a.cv = null; }
      a.px = Math.min(V, Math.max(64, Math.round(r.width * .94 * V / S * Math.min(2, devicePixelRatio || 1) / 16) * 16)); a.hold = false;
      live.add(el);
    });
    live.forEach(el => { if (!seen.has(el)) off(el); });
    // Эмоции крупного питомца — в видеопамять заранее, по одной за раз: первая
    // реакция в бою не должна подтормаживать
    if (gl && live.size && live.size < 5) for (const el of live) {
      const a = el._live; if (a.src || a.small || a.hold) continue;
      // Та, что не легла трижды, очередь не держит: дальше — следующая
      const s = ['hot', 'cold', 'happy', 'sad', 'sleepy'].find(x => { const f = file(a.kind, a.skin, x); return !texs[f] && !(fails[f] > 2); });
      if (s) tex(file(a.kind, a.skin, s));
      break;
    }
    if (awake().length && !raf) raf = requestAnimationFrame(frame);
  }
  const awake = () => [...live].filter(el => el._live && !el._live.hold);
  function frame(ms) {
    raf = 0;
    if (!live.size || !gl || document.hidden) return;
    const on = awake(); if (!on.length) return;
    raf = requestAnimationFrame(frame);
    // Телефон не успевает (кадры реже 35 в секунду) — питомцы обновляются реже и мельче, игра важнее
    if (ms - prevMs < 300) { gapSum += ms - prevMs; if (++gapN === 45) { if (gapSum / gapN > 28 && slow < 2) slow++; gapSum = gapN = 0; } }
    prevMs = ms;
    // Спокойно дышит, один из многих или мелкий на витрине — через кадр: глазу
    // хватает, телефон не греется. Радость и реакции крупного — каждый кадр
    const now = ms / 1000, many = on.length > 2;
    const every = a => (a.small && on.length > 6 ? 60 : many || (a.state === 'idle' && now - a.from > .5) ? 30 : 15) + slow * 14;
    // Слабый телефон: за кадр — сколько успели за 7 мс, остальные в следующем.
    // Первым тот, кто дольше ждёт; крупный — втрое важнее мелких. Питомцы чуть
    // реже, зато меню, прокрутка и нажатия не дёргаются
    const wait = a => (ms - (a.at || 0)) / every(a) * (a.small ? 1 : 3);
    const due = on.filter(el => ms - (el._live.at || 0) >= every(el._live) - 2 || (el.dataset.state || 'idle') !== el._live.state).sort((x, y) => wait(y._live) - wait(x._live));
    const t0 = performance.now();
    for (const el of due) {
      if (performance.now() - t0 > 7) break;
      const a = el._live;
      a.at = ms;
      setState(a, el.dataset.state || 'idle', now);
      // Картинка этой эмоции не загружается совсем — показываем обычную
      if (!render(a, now, a.px)) { if (a.on && fails[src(a, a.state)] > 2) off(el); continue; }
      if (!a.cv) {
        const body = a.src ? el : el.querySelector('.pet-body'); if (!body) continue;
        a.cv = document.createElement('canvas'); a.cv.className = a.src ? 'face-cv' : 'pet-img pet-cv'; a.cv.setAttribute('aria-hidden', 'true'); a.ctx = a.cv.getContext('2d'); body.appendChild(a.cv);
      }
      if (a.cv.width !== a.px) a.cv.width = a.cv.height = a.px; else a.ctx.clearRect(0, 0, a.px, a.px);
      a.ctx.drawImage(glc, 0, 0, a.px, a.px, 0, 0, a.px, a.px);
      if (!a.on) { a.on = true; el.classList.add('live'); }
    }
  }
  let timer = 0;
  function start() {
    if (timer || typeof document === 'undefined') return;
    timer = setInterval(scan, 250); scan();
    // Вернулись в игру — первым же кадром проверяем всё заново
    document.addEventListener('visibilitychange', () => { if (!document.hidden) order.forEach(k => { texs[k].seen = 0; }); });
  }
  function warm(kind, skin) { if (kind) ['idle', 'happy', 'sad', 'cold', 'hot', 'sleepy'].forEach(s => image(file(kind, skin, s))); }
  return { start, scan, draw, render, actor, setState, file, image, warm, fxOf, ready: () => init(), canvas: () => glc, live: () => live.size, POSE, EYES };
})();
