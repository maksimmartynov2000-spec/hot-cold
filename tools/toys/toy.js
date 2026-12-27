// Объёмный питомец: сетка из build.py, кости, свет, мех и лицо. Пока проба — игра это не грузит.
//   const toy = await Toy.load('badger');  const st = Toy.pose();  Toy.render(toy, st, px)
const Toy = (() => {
  'use strict';
  const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
  const VS = `precision highp float;
attribute vec4 p; attribute vec4 n; attribute vec4 m; attribute vec4 b;
uniform vec4 B[48]; uniform mat4 M; uniform float S; uniform vec4 F; uniform float shell; uniform float furLen; uniform vec4 squash; uniform vec3 wind;
varying vec3 vN, vP, vR; varying vec4 vM; varying float vA, vT, vF, vH;
vec3 bone(float i, vec4 v){int k=int(i+.5)*3; return vec3(dot(B[k],v),dot(B[k+1],v),dot(B[k+2],v));}
void main(){
  vec3 r=p.xyz*32767./32767.*S; vR=r; vT=floor(p.w*32767.+.5); vM=m; vA=n.w; vF=b.w; vec3 nn=normalize(n.xyz);
  float hd=1.-step(.5,abs(b.x*255.-2.)); vH=hd;
  // Лицо: нижняя часть морды — челюсть, щёки поднимаются в улыбке
  if(hd>.5&&vT<.5){ float z=smoothstep(.22,.46,r.z), jaw=smoothstep(1.125,1.03,r.y)*z*smoothstep(.34,.16,abs(r.x)); r.y-=jaw*F.x*.105; r.z-=jaw*F.x*.028;
    vec2 q=(vec2(abs(r.x),r.y)-vec2(.30,1.16))/vec2(.17,.13); float ck=exp(-dot(q,q))*z; r+=nn*ck*F.y*.045; r.y+=ck*F.y*.03; }
  if(vT>5.5){ float k=fract(F.w*.45+m.x*1.0); r.y-=k*k*.42; r.x*=1.+k*.12; vA=smoothstep(0.,.15,k)*smoothstep(1.,.75,k); if(m.y>.5){ r.y+=k*k*.27; r.z+=.05*sin(k*3.); } }
  float w=b.z; vec4 v=vec4(r,1.), o=vec4(nn,0.); vec3 P=mix(bone(b.y*255.,v),bone(b.x*255.,v),w), N=normalize(mix(bone(b.y*255.,o),bone(b.x*255.,o),w));
  if(shell>0.){ float L=furLen*b.w; vec3 g=N+(vec3(0.,-.55,0.)+wind)*shell*shell*.75; P+=normalize(g)*L*shell; }
  P.xz*=squash.x; P.y*=squash.y; N.xz/=squash.x; N.y/=squash.y; vN=normalize(N); vP=P; gl_Position=M*vec4(P,1.); }`;
  const FS = `precision highp float;
varying vec3 vN, vP, vR; varying vec4 vM; varying float vA, vT, vF, vH;
uniform vec3 cam, cBase, cDark, cLight, cPink, cIris, cNose, cMetal, cBrow; uniform float shell, furOn, px, sheen; uniform vec4 F, L, G, W, H0; uniform vec3 tint;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float edge(float d){float a=max(fwidth(d)*.8,.004);return smoothstep(-a,a,d);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Мягкая тень головы на туловище — по лучу к лампе
float headShade(vec3 P,vec3 l){vec3 q=(P-H0.xyz)/vec3(1.03,.86,.9),d=normalize(l/vec3(1.03,.86,.9));float t=dot(-q,d);vec3 c=q+d*max(t,0.);float k=length(c)/H0.w-1.;return t<0.?1.:mix(1.,smoothstep(-.35,.30,k),.62);}
void main(){
  vec3 N=normalize(vN), E=normalize(cam-vP), key=normalize(vec3(-.42,.78,.62)), fil=normalize(vec3(.8,.15,.45)); float T=floor(vT+.5), ao=clamp(vA*2.-vA*vA*.95,0.,1.); vec3 a; float gloss=0., rough=22., fz=0., al=1.;
  if(!gl_FrontFacing&&T<5.)N=-N;
  if(T<.5){
    a=cBase; a=mix(a,cLight,edge(vM.y)); a=mix(a,cDark,edge(vM.x)); a=mix(a,cPink,edge(vM.z)); a=mix(a,cLight,edge(vM.w)); fz=vF;
    float g=vn(vR*26.)*.6+vn(vR*61.)*.4; a*=1.+(g-.5)*.16*fz;
    if(vH>.5){
      vec2 c=(vec2(abs(vR.x),vR.y)-vec2(.375,1.145))/vec2(.115,.080); a=mix(a,cPink*vec3(1.,.72,.72),exp(-dot(c,c)*1.3)*L.w*smoothstep(.1,.25,vR.z)); 
      if(vR.z>.34&&vR.y<1.24){
        // Рот: линия улыбки и раскрытая часть с языком и зубами
        float cu=mix(.055,.028,F.x), x=vR.x, wd=W.y, u=x/wd, ax=abs(u), top=W.x+F.z*(ax*ax*1.0)*cu-.010*(1.-smoothstep(0.,.45,ax))*step(F.x,.05), y=vR.y, ln=.0082;
        float body=W.x+F.z*ax*ax*cu, low=body-F.x*.145*pow(max(0.,1.-ax*ax*ax),.6), fw=max(fwidth(y),.0015);
        float line=1.-smoothstep(ln,ln+fw*1.4,abs(y-top)); line*=1.-smoothstep(.94,1.02,ax); float ph=(1.-smoothstep(.005,.005+fw*1.4,abs(x)))*step(top,y)*step(y,1.20);
        float in_=smoothstep(-fw,fw,y-low)*smoothstep(-fw,fw,body-y)*step(ax,1.)*smoothstep(.02,.10,F.x);
        vec3 mth=mix(vec3(.30,.035,.05),vec3(.10,.012,.03),smoothstep(0.,.6,(body-y)/(F.x*.15+.001))); vec2 tg=vec2(x/(wd*.62),(y-low-.006)/(F.x*.075+.002)); mth=mix(mth,vec3(.86,.20,.22)*(1.-.25*smoothstep(.02,.0,abs(x))),1.-smoothstep(.85,1.1,length(tg)));
        float tth=smoothstep(-fw,fw,y-(body-.026*smoothstep(.05,.4,F.x)*sqrt(max(0.,1.-ax*ax*1.5))))*step(ax,.8); tth*=1.-.35*(1.-smoothstep(.0012,.0012+fw,abs(x))); mth=mix(mth,vec3(.96,.94,.90),tth);
        a=mix(a,vec3(.05,.022,.03),max(line,ph)*.92); a=mix(a,mth,in_); fz*=1.-max(in_,max(line,ph)); if(in_>.5){ao=.95;gloss=.12;}
      }
    }
  } else if(T<1.5){ a=cNose; gloss=.75; rough=46.; }
  else if(T<2.5){ a=cMetal; gloss=1.; rough=60.; }
  else if(T<3.5){
    // Глаз: белок, радужка, зрачок, блики; веки — той же сферой
    vec3 d=normalize(vM.xyz); float side=sign(vM.w); vec3 look=normalize(vec3(G.x*.40,G.y*.36,1.)); float ang=acos(clamp(dot(d,look),-1.,1.)), r=.93, fw=max(fwidth(ang),.004);
    a=mix(vec3(.97,.97,1.),vec3(.80,.84,.95),smoothstep(.2,-.9,d.y)*.4);
    float ir=1.-smoothstep(r-fw,r+fw,ang); vec3 rel=d-look*dot(d,look); float v=clamp(rel.y/.72*.5+.5,0.,1.), pa=atan(rel.y,rel.x);
    vec3 ic=mix(cIris*1.9+vec3(.12,.07,.0),cIris*.34,smoothstep(.18,.92,v)); ic*=.92+.12*sin(pa*22.)*smoothstep(.45,.8,ang); ic=mix(ic,cIris*.16,smoothstep(r-.16,r-.02,ang)); a=mix(a,ic,ir);
    a=mix(a,vec3(.010,.009,.016),1.-smoothstep(G.z-fw,G.z+fw,ang));
    vec3 h1=normalize(look+vec3(-.40,.50,0.)), h2=normalize(look+vec3(.34,-.40,0.)); float a1=acos(clamp(dot(d,h1),-1.,1.)), a2=acos(clamp(dot(d,h2),-1.,1.)); float hl=max(1.-smoothstep(.235-fw,.235+fw,a1),.75*(1.-smoothstep(.115-fw,.115+fw,a2)));
    // Верхнее веко L.x: 1 — открыт, 0 — закрыт; L.y — нижнее; наклон — L.z
    float ue=mix(-.50,1.12,L.x)+d.x*side*L.z-.16*d.x*d.x*L.x+.10*d.x*d.x*(1.-L.x), le=max(mix(-1.15,.02,L.y)+.20*d.x*d.x*(.3+L.y),mix(-.49+.10*d.x*d.x,-1.3,smoothstep(.0,.22,L.x))), fy=max(fwidth(d.y),.004); float up=smoothstep(-fy,fy,d.y-ue), lo=smoothstep(-fy,fy,le-d.y);
    a*=1.-.55*smoothstep(ue-.34,ue,d.y); a*=1.-.25*smoothstep(le+.2,le,d.y); gloss=.55; rough=120.; a=mix(a,vec3(1.35),hl); if(hl>.3)gloss=0.;
    float cl=max(up,lo); vec3 lid=mix(cBase*1.0,cBase*.86,lo); float ln2=min(abs(d.y-ue)*step(le-.03,ue),9.); lid=mix(lid,vec3(.02,.015,.03),(1.-smoothstep(.03,.055,abs(d.y-ue)))*step(le-.05,d.y)); a=mix(a,lid,cl); if(cl>.5){gloss=.06;rough=10.;} ao=1.; 
  } else if(T<4.5){ a=cBrow; gloss=.15; }
  else if(T>5.5){ float f2=pow(1.-max(dot(N,E),0.),2.); float sp2=pow(max(dot(N,normalize(key+E)),0.),60.); float al2=(.55+.4*f2)*vA*mix(W.z,W.w,step(.5,vM.y)); gl_FragColor=vec4(mix(vec3(.55,.80,1.),vec3(.92,.98,1.),f2)*al2+sp2*al2,al2); return; }
  else { // стекло очков: лёгкий отблеск
    vec2 u=vM.xy; float s=u.x*.8+u.y*1.1; float gl=smoothstep(.52,.56,s)*(1.-smoothstep(.86,.90,s))+.6*smoothstep(.98,1.0,s)*(1.-smoothstep(1.08,1.12,s)); float rm=smoothstep(.7,1.,length(u)); gl_FragColor=vec4(vec3(1.),1.)*(gl*.30+rm*.10+.03)*smoothstep(1.02,.96,length(u)); return; }
  // Мех слоями: каждый волосок — точка в объёмной сетке, к кончику тоньше
  if(shell>0.){ if(T>.5||fz<.02)discard; vec3 q=vR*furOn; float d=vn(q)*.62+vn(q*2.03+7.)*.38; float cut=mix(.30,.80,shell); al=smoothstep(cut-.03,cut+.09,d); if(al<.03)discard; a*=mix(.80,1.06,shell); }
  else if(T<.5) a*=mix(1.,.80,smoothstep(0.,.4,fz)*step(1.,furOn));
  a=mix(a,a*tint,step(T,.5)+step(3.5,T)*step(T,4.5));
  float sh=vH>.5||T>.5?1.:headShade(vP,key); float nk=dot(N,key), wr=T<.5?.42:.25, kd=clamp((nk+wr)/(1.+wr),0.,1.); kd=kd*kd*(3.-2.*kd)*.35+kd*.65;
  vec3 sky=mix(vec3(.50,.36,.42),vec3(.62,.70,.95),N.y*.5+.5); vec3 c=a*(sky*.50*ao+vec3(1.,.93,.82)*1.02*kd*sh*mix(.55,1.,ao)+vec3(.45,.55,.95)*.26*max(dot(N,fil),0.)*ao);
  // Подсветка сквозь край и мягкий ворс
  float fr=pow(1.-max(dot(N,E),0.),3.); c+=(a*.55+.12)*fr*vec3(.75,.85,1.15)*sheen*ao*(.45+.55*max(N.y,0.)); 
  vec3 Hh=normalize(key+E); float sp=pow(max(dot(N,Hh),0.),rough)*gloss; c+=sp*(T>1.5&&T<2.5?vec3(1.,.85,.5)*1.5:vec3(1.))*(T<.5?.3:1.);
  if(T>1.5&&T<2.5){ vec3 rf=reflect(-E,N); c=a*(.45+.9*smoothstep(-.3,.9,rf.y))+sp*vec3(1.,.9,.6)*1.4+vec3(1.,.8,.4)*fr*.4; }
  if(T>.5&&T<1.5){ c+=vec3(.55,.62,.8)*pow(max(dot(N,normalize(vec3(-.25,.85,.5))),0.),14.)*.42; }
  c=c/(1.+max(c-.82,0.)*.55); c=pow(max(c,0.),vec3(1./2.2)); gl_FragColor=vec4(c*al,al); }`;
  let cv, gl, pr, loc = {}, at = {};
  function init(px) {
    if (gl) { if (cv.width !== px) cv.width = cv.height = px; return; }
    cv = document.createElement('canvas'); cv.width = cv.height = px; gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }) || cv.getContext('webgl', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext; if (!two) { gl.getExtension('OES_standard_derivatives'); gl.getExtension('OES_element_index_uint'); }
    const sh = (t, s) => { if (two) s = '#version 300 es\n' + (t === gl.VERTEX_SHADER ? s.replace(/attribute/g, 'in').replace(/varying/g, 'out') : s.replace('precision highp float;', 'precision highp float; out vec4 oC;').replace(/varying/g, 'in').replace(/gl_FragColor/g, 'oC')); else if (t === gl.FRAGMENT_SHADER) s = '#extension GL_OES_standard_derivatives : enable\n' + s; const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 'm', 'b'].forEach((a, i) => { at[a] = i; gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(pr, i).name.replace('[0]', ''); loc[u] = gl.getUniformLocation(pr, u); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  async function load(name, base) {
    init(64); base = base || ''; const [meta, bin] = name.bin ? [name.meta, name.bin] : await Promise.all([fetch(base + name + '.json').then(r => r.json()), fetch(base + name + '.bin').then(r => r.arrayBuffer())]);
    const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 0, meta.verts * 20), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, meta.verts * 20), gl.STATIC_DRAW);
    return { meta, v, i, col: meta.colors };
  }
  // ---------- поза ----------
  // Углы в градусах. Руки: raise — вверх, fwd — вперёд, bend — локоть; лицо: lid 0…1, mouth −1…1, open 0…1
  const pose = o => Object.assign({ x: 0, y: 0, yaw: 0, pitch: 0, roll: 0, flip: 0, sx: 1, sy: 1, chX: 0, chY: 0, chZ: 0, hdX: 0, hdY: 0, hdZ: 0, aL: -32, aR: -32, fL: 6, fR: 6, nL: 0, nR: 0, bL: 24, bR: 24, iL: 0, iR: 0, tL: 70, tR: 70, lL: 0, lR: 0, tail: 0, tip: 0, eL: 0, eR: 0, brow: 0, browT: 0,
    lid: .86, low: 0, lidT: 0, mouth: .8, wide: .148, open: 0, cheek: .25, gx: 0, gy: 0, pupil: .53, blush: .55, sweat: 0, tear: 0, br: 0, wind: 0, tint: [1, 1, 1] }, o);
  const mul = (a, b) => { const r = new Float64Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return r; };
  const about = (p, x, y, z, s, dx, dy) => { const X = x * RAD, Y = y * RAD, Z = z * RAD, a = Math.cos(X), b = Math.sin(X), c = Math.cos(Y), d = Math.sin(Y), e = Math.cos(Z), f = Math.sin(Z); s = s || 1;
    const R = [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a].map(v => v * s), t = i => p[i] - R[i * 3] * p[0] - R[i * 3 + 1] * p[1] - R[i * 3 + 2] * p[2];
    return Float64Array.of(R[0], R[1], R[2], t(0) + (dx || 0), R[3], R[4], R[5], t(1) + (dy || 0), R[6], R[7], R[8], t(2)); };
  const twist = (p, d, deg) => { const a = deg * RAD, c = Math.cos(a), s = Math.sin(a), k = 1 - c, [x, y, z] = d, R = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k], t = i => p[i] - R[i * 3] * p[0] - R[i * 3 + 1] * p[1] - R[i * 3 + 2] * p[2]; return Float64Array.of(R[0], R[1], R[2], t(0), R[3], R[4], R[5], t(1), R[6], R[7], R[8], t(2)); };
  const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  const persp = (f, n, r) => { const k = 1 / Math.tan(f * RAD / 2); return [k, 0, 0, 0, 0, k, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; };
  const m4 = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; };
  const CAM = { y: 1.0, z: 7.4, up: 1.22, fov: 21 };
  function skeleton(T, s) {
    const P = T.meta.pivot, b = s.br, local = [
      mul(about([0, .55, 0], s.pitch + s.flip, s.yaw, s.roll, 1, s.x, s.y), about([0, 0, 0], 0, 0, 0)),
      about(P[1], s.chX, s.chY, s.chZ, 1 + b * .018), about(P[2], s.hdX, s.hdY, s.hdZ, 1, 0, b * .006),
      about(P[3], 0, 0, 0), about(P[4], 0, 0, 0), about(P[5], 0, 0, 0), about(P[6], 0, 0, 0), about(P[7], s.lL, 0, 0), about(P[8], s.lR, 0, 0),
      about(P[9], 0, s.tail * .6, s.tail), about(P[10], 0, s.tip * .5, s.tip), about(P[11], s.eL * .5, 0, s.eL), about(P[12], s.eR * .5, 0, -s.eR), about(P[13], 0, 0, s.browT, 1, 0, s.brow * .05), about(P[14], 0, 0, -s.browT, 1, 0, s.brow * .05)];
    // Лапа: raise — вверх в стороне, f — вперёд, n — внутрь, b — локоть к себе, i — локоть вверх, tw — разворот ладони
    const arm = (i, k, a, f, n, b, up, tw) => { const ax = [.79 * k, -.61, 0], el = [.61, .79 * k, 0], q = P[i], e = P[i + 1];
      local[i] = mul(mul(about(q, 0, k * -n, 0), about(q, -f, 0, 0)), mul(about(q, 0, 0, k * a), twist(q, ax, k * tw * .35))); local[i + 1] = mul(mul(about(e, 0, 0, k * up), twist(e, el, -b)), twist(e, ax, k * tw * .65)); };
    arm(3, -1, s.aL, s.fL, s.nL, s.bL, s.iL, s.tL); arm(5, 1, s.aR, s.fR, s.nR, s.bR, s.iR, s.tR);
    const W = []; T.meta.parent.forEach((p, i) => { W[i] = p < 0 ? local[i] : mul(W[p], local[i]); }); return W;
  }
  function render(T, s, px, o) {
    o = o || {}; init(px); const W = skeleton(T, s), B = new Float32Array(48 * 4); W.forEach((m, i) => B.set(m, i * 12));
    gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.i); [['p', gl.SHORT, 0], ['n', gl.BYTE, 8], ['m', gl.BYTE, 12], ['b', gl.UNSIGNED_BYTE, 16]].forEach(a => { gl.enableVertexAttribArray(at[a[0]]); gl.vertexAttribPointer(at[a[0]], 4, a[1], true, 20, a[2]); });
    const el = Math.atan2(CAM.up - CAM.y, CAM.z), eye = [0, CAM.up, CAM.z], ce = Math.cos(el), se = Math.sin(el), view = [1, 0, 0, 0, 0, ce, se, 0, 0, -se, ce, 0, 0, -ce * eye[1] + se * eye[2], -se * eye[1] - ce * eye[2], 1], pv = m4(persp(CAM.fov / (o.zoom || 1), 1, 30), view);
    if (o.dy) for (let c = 0; c < 4; c++) pv[c * 4 + 1] += o.dy * pv[c * 4 + 3];
    const hp = T.meta.head, h = W[2], hc = [0, 1, 2].map(i => h[i * 4] * hp[0] + h[i * 4 + 1] * hp[1] + h[i * 4 + 2] * hp[2] + h[i * 4 + 3]);
    gl.uniform4fv(loc.B, B); gl.uniformMatrix4fv(loc.M, false, pv); gl.uniform1f(loc.S, T.meta.scale); gl.uniform4f(loc.squash, s.sx, s.sy, 0, 0); gl.uniform3f(loc.cam, eye[0], eye[1], eye[2]); gl.uniform4f(loc.H0, hc[0] * s.sx, hc[1] * s.sy, hc[2] * s.sx, hp[3]);
    gl.uniform4f(loc.F, s.open, s.cheek, s.mouth, s.time || 0); gl.uniform4f(loc.L, s.lid, s.low, s.lidT, s.blush); gl.uniform4f(loc.G, s.gx, s.gy, s.pupil, 0); gl.uniform4f(loc.W, T.meta.mouth[1], s.wide, s.sweat, s.tear); gl.uniform3fv(loc.tint, s.tint); gl.uniform1f(loc.sheen, 1); gl.uniform3f(loc.wind, s.wind, 0, 0);
    for (const k in T.col) { const u = 'c' + k[0].toUpperCase() + k.slice(1); if (loc[u]) gl.uniform3fv(loc[u], hex(T.col[k])); }
    const R = T.meta.ranges, ty = T.meta.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, sz = T.meta.wide ? 4 : 2, dr = k => { if (R[k]) gl.drawElements(gl.TRIANGLES, R[k][1], ty, R[k][0] * sz); }, N = o.shells === undefined ? 12 : o.shells;
    gl.disable(gl.BLEND); gl.uniform1f(loc.shell, 0); gl.uniform1f(loc.furOn, N ? o.fur || 92 : 0); gl.uniform1f(loc.furLen, o.len || .042); [0, 1, 2, 3, 4].forEach(dr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (let i = 1; i <= N; i++) { gl.uniform1f(loc.shell, i / N); dr(0); } gl.uniform1f(loc.shell, 0); gl.depthMask(false); if (s.sweat > .02 || s.tear > .02) dr(6); dr(5); gl.depthMask(true);
    return cv;
  }
  // ---------- жизнь: каждая величина позы — пружина, состояние задаёт только цели ----------
  const MOOD = {
    idle: {},
    think: { aL: -34, fL: 14, bL: 40, aR: -22, fR: 46, nR: 22, bR: 112, tR: 40, brow: .5, browT: -7, mouth: .1, wide: .10, lid: 1, hdZ: 7, gx: .7, gy: .8 },
    happy: { aL: 66, aR: 66, bL: 0, bR: 0, iL: 8, iR: 8, tL: 0, tR: 0, open: .85, mouth: 1, wide: .172, cheek: 1, low: .5, brow: .7, eL: 6, eR: 6, tint: [1.03, 1, 1], pupil: .60 },
    hot: { aL: -36, fL: 0, bL: 10, aR: 6, fR: 40, nR: 2, bR: 78, tR: 10, open: .42, mouth: .1, wide: .118, lid: .60, lidT: -.10, brow: .15, browT: 9, cheek: .1, blush: 1.0, sweat: 1, hdX: 5, eL: -12, eR: -12, tint: [1.22, .80, .74], pupil: .47 },
    cold: { aL: -24, aR: -24, fL: 34, fR: 40, nL: 26, nR: 26, bL: 104, bR: 112, tL: 60, tR: 60, chX: 6, hdX: 6, open: .20, mouth: -.15, wide: .125, brow: .35, browT: 14, lid: .84, cheek: .1, blush: .5, eL: -16, eR: -16, sy: .965, sx: 1.02, tint: [.74, .90, 1.24], pupil: .45 },
    sad: { aL: -40, aR: -40, fL: 2, fR: 2, bL: 6, bR: 6, chX: 7, hdX: 12, mouth: -1.5, wide: .135, tear: 1, brow: .45, browT: 24, lid: .64, lidT: -.24, eL: -26, eR: -26, sy: .97, gy: -.35, cheek: 0, blush: .35, tail: -8, tint: [.93, .95, 1.03], pupil: .62 },
    sleepy: { aL: -37, aR: -37, fL: 4, fR: 4, bL: 14, bR: 14, chX: 5, hdX: 11, hdZ: 9, lid: 0, mouth: .3, wide: .075, open: .12, eL: -18, eR: -18, brow: .1, gy: -.2, sy: .98 },
  };
  const BASE = pose({}), KEYS = Object.keys(BASE).filter(k => k !== 'tint'), FAST = { gx: 26, gy: 26, lid: 30, low: 22, open: 24, mouth: 18, wide: 18, brow: 18, browT: 16, pupil: 14, cheek: 16, blush: 5, sweat: 5, tear: 5, hdX: 9.5, hdY: 9.5, hdZ: 8, chX: 9, chY: 9, chZ: 9, sx: 22, sy: 22, tail: 12, tip: 9, eL: 22, eR: 22 }, SOFT = { sx: .34, sy: .34, eL: .3, eR: .3, tip: .35, tail: .5 };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a), 0, 1), io = p => p * p * (3 - 2 * p), rnd = (a, b) => a + Math.random() * (b - a);
  // Прыжок: присел — взлетел по параболе — приземлился. Высота в долях роста
  const jump = (t, t0, air, h) => { const p = (t - t0) / air; return p <= 0 || p >= 1 ? 0 : 4 * h * p * (1 - p); };
  const up = (h, air) => ({ d: .24 + air + .30, f(t, C, G) { const a = .24; if (t < a) { C.sy = 1 - .17 * io(seg(t, 0, .2)); C.sx = 1 + .09 * io(seg(t, 0, .2)); C.arms = -14; C.hdX = 6; } G.y = jump(t, a, air, h); if (t >= a && t < a + air) { const v = 1 - 2 * (t - a) / air; C.sy = 1 + .09 * Math.abs(v); C.sx = 1 - .05 * Math.abs(v); C.arms = v > 0 ? 6 : 26; C.legs = 26 * v; C.hdX = -7 * v; } else if (t >= a + air) { C.sy = 1 - .15 * (1 - seg(t, a + air, a + air + .24)); C.sx = 1 + .08 * (1 - seg(t, a + air, a + air + .24)); } } });
  const ACT = {
    hop: up(.20, .36),
    flip: { d: 1.42, f(t, C, G) { const a = .30, air = .74; if (t < a) { const p = io(seg(t, 0, .24)); C.sy = 1 - .22 * p; C.sx = 1 + .11 * p; C.arms = -30 * p; C.fwd = -40 * p; C.hdX = 10 * p; } G.y = jump(t, a, air, .92); const q = seg(t, a + .03, a + air - .03); G.flip = -360 * (q < .5 ? 2 * q * q * .8 + q * .2 : 1 - (2 * (1 - q) * (1 - q) * .8 + (1 - q) * .2)); if (t >= a && t < a + air) { const tuck = Math.sin(q * Math.PI); C.legs = 70 * tuck; C.fwd = 60 * tuck; C.arms = 10; C.hdX = 16 * tuck; C.sy = 1 + .08 * (1 - tuck); } else if (t >= a + air) { const p = 1 - seg(t, a + air, a + air + .3); C.sy = 1 - .20 * p; C.sx = 1 + .10 * p; } } },
    win: { d: 2.5, f(t, C, G) { G.y = jump(t, .2, .42, .34) + jump(t, .74, .42, .34) + jump(t, 1.34, .62, .62); G.yaw = 360 * io(seg(t, 1.38, 1.92)); const land = Math.max(...[[0, .2], [.62, .74], [1.16, 1.34], [1.96, 2.2]].map(q => t >= q[0] && t < q[1] ? Math.sin(seg(t, q[0], q[1]) * Math.PI) : 0)); C.sy = 1 - .17 * land + (G.y > .03 ? .06 : 0); C.sx = 1 + .09 * land; C.arms = land ? -26 * land : 10 + 10 * Math.sin(t * 14); C.chZ = 7 * Math.sin(t * 5.8); C.hdZ = -6 * Math.sin(t * 5.8); } },
    wave: { d: 1.9, f(t, C) { const w = io(seg(t, 0, .25)) * (1 - io(seg(t, 1.55, 1.9))); C.set = { aR: 70, fR: 6, bR: 6, iR: 24 + 26 * Math.sin(t * 13), tR: 0, open: .55, mouth: 1, wide: .155, cheek: .8, low: .25, hdZ: -8, brow: .5 }; C.w = w; } },
    glasses: { d: 1.75, f(t, C) { const w = io(seg(t, 0, .34)) * (1 - io(seg(t, 1.3, 1.7))), push = Math.sin(seg(t, .55, .95) * Math.PI); C.set = { aR: 2, fR: 62, nR: 16, bR: 96 + 8 * push, tR: 40, hdX: 4 - 7 * push, lid: .70 - .25 * push, brow: .3 + .5 * push, mouth: .9, hdZ: 4 }; C.w = w; } },
    look: { d: 2.2, f(t, C) { const s = t < 1.05 ? -1 : 1, w = 1 - io(seg(t, 1.9, 2.2)); C.gaze = [s * 1, .1]; C.chY = s * 13 * w; C.hdZ = s * 4 * w; } },
    lose: { d: 2.2, f(t, C) { const p = Math.sin(seg(t, .1, 1.1) * Math.PI); C.sy = 1 - .07 * p; C.hdX = 8 * p; C.hdY = 13 * Math.sin(seg(t, .9, 2.1) * Math.PI * 3) * (1 - seg(t, 1.7, 2.2)); } },
  };
  function actor(kind, state) { return { kind, state: state || 'idle', t: 0, sp: {}, fx: { hot: 0, cold: 0, sleepy: 0 }, tint: [1, 1, 1], blinkAt: rnd(1, 3), bl: 9, gAt: 0, gx: 0, gy: 0, hz: 0, wag: 0, wagAt: 1, wagTo: 0, twAt: 2, act: null, fidget: rnd(3, 6), bp: 0, vy: 0, yy: 0, auto: true }; }
  const act = (a, name) => { if (ACT[name]) a.act = { a: ACT[name], t: 0 }; };
  function live(a, dt) {
    let left = cl(dt, 0, .1); const out = a.p || (a.p = pose({ tint: [1, 1, 1] }));
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 120); left -= h; a.t += h; const T = a.t, M = MOOD[a.state] || MOOD.idle, calm = a.state === 'idle' || a.state === 'think';
      const C = { arms: 0, fwd: 0, legs: 0, w: 0, set: null, gaze: null }, G = { y: 0, yaw: 0, flip: 0, x: 0 };
      if (a.act) { a.act.t += h; a.act.a.f(a.act.t, C, G); if (a.act.t >= a.act.a.d) a.act = null; }
      else if (a.auto && a.state === 'idle' && T > a.fidget) { a.fidget = T + rnd(4.5, 8); act(a, ['glasses', 'look', 'hop', 'glasses', 'wave'][Math.floor(Math.random() * 5)]); }
      if (T > a.gAt) { const c = Math.random() < .4; a.gx = c ? rnd(-.12, .12) : (Math.random() < .5 ? -1 : 1) * rnd(.35, .9); a.gy = c ? 0 : rnd(-.45, .5); a.hz = c ? 0 : rnd(-6, 6); a.gAt = T + rnd(1.2, 3.4); if (Math.random() < .5) a.blinkAt = Math.min(a.blinkAt, T); }
      if (T > a.blinkAt) { a.bl = 0; a.blinkAt = T + (Math.random() < .2 ? .28 : rnd(1.8, 5)); } a.bl += h;
      if (T > a.wagAt) { a.wagTo = T + rnd(1, 2.2); a.wagAt = a.wagTo + rnd(1.5, 4); } a.wag += (((T < a.wagTo && calm) || a.state === 'happy' ? 1 : .22) - a.wag) * (1 - Math.exp(-h / .2));
      a.bp += h / (a.state === 'hot' ? .55 : a.state === 'sleepy' ? 4.2 : a.state === 'happy' ? 1.5 : 3); const br = Math.sin(a.bp * 6.2832), gz = C.gaze || [a.gx * (calm ? 1 : .45), a.gy * (calm ? 1 : .45)];
      const vy = (G.y - a.yy) / h; a.yy = G.y; a.vy += (vy - a.vy) * (1 - Math.exp(-h / .05)); const drag = cl(-a.vy * 9, -34, 40);
      for (const k of KEYS) {
        let to = M[k] === undefined ? BASE[k] : M[k]; if (C.set && C.set[k] !== undefined) to = mix(to, C.set[k], C.w);
        if (k === 'gx') to += gz[0]; else if (k === 'gy') to += gz[1]; else if (k === 'hdY') to += gz[0] * 17 + (C.hdY || 0); else if (k === 'hdX') to += -gz[1] * 9 + (C.hdX || 0) + (a.state === 'sleepy' ? 5 * br : 0) + (a.state === 'hot' ? 2.2 * br : 0); else if (k === 'hdZ') to += (calm ? a.hz : 0) + (C.hdZ || 0) + (a.state === 'happy' ? 6 * Math.sin(T * 5.2) : 0);
        else if (k === 'chY') to += gz[0] * 5 + (C.chY || 0); else if (k === 'chZ') to += (C.chZ || 0) + (a.state === 'happy' && !a.act ? 4.5 * Math.sin(T * 5.2 + .6) : 1.1 * Math.sin(T * .9)); else if (k === 'sx' || k === 'sy') to += (C[k] || 1) - 1 + (k === 'sy' ? .008 * br : 0);
        else if (k === 'aL' || k === 'aR') to += C.arms + drag + 1.6 * br + (a.state === 'happy' && !a.act ? 9 * Math.sin(T * 10.4 + (k === 'aR' ? .8 : 0)) : 0); else if (k === 'fL' || k === 'fR') to += C.fwd; else if (k === 'lL' || k === 'lR') to += -C.legs;
        else if (k === 'tail') to += (15 * a.wag) * Math.sin(T * 9.5); else if (k === 'tip') to += (22 * a.wag) * Math.sin(T * 9.5 - .9); else if (k === 'bR' && a.state === 'hot') to += 16 * Math.sin(T * 14); else if (k === 'open' && a.state === 'hot') to += .12 * br; else if (k === 'open' && a.state === 'cold') to += .07 * Math.sin(T * 44);
        else if (k === 'lid') { const b = a.bl; to = b < .07 ? 0 : b < .11 ? 0 : to; }
        if (k === 'eL' || k === 'eR') { to += drag * -.4; }
        const s = a.sp[k] || (a.sp[k] = { x: to, v: 0 }), w = FAST[k] || 15, z = SOFT[k] || .62, w2 = k === 'lid' && a.bl < .11 ? 60 : w; s.v += (w2 * w2 * (to - s.x) - 2 * z * w2 * s.v) * h; s.x += s.v * h; out[k] = s.x;
      }
      for (const k in a.fx) a.fx[k] += ((a.state === k ? 1 : 0) - a.fx[k]) * (1 - Math.exp(-h / .3));
      if (T > a.twAt) { a.twAt = T + rnd(1.6, 5); const e = a.sp[Math.random() < .5 ? 'eL' : 'eR']; e.v += 420; }
      const tn = M.tint || BASE.tint; for (let i = 0; i < 3; i++) a.tint[i] += (tn[i] - a.tint[i]) * (1 - Math.exp(-h / .22));
      out.y = G.y; out.yaw = G.yaw; out.flip = G.flip; out.br = br; out.x = (a.state === 'cold' ? .008 * Math.sin(T * 58) : 0); out.open = Math.max(0, out.open); out.time = T;
    }
    out.tint = a.tint; return out;
  }
  // Вокруг питомца: пар, снежинки, «z». x, y — точка у ступней, w — рост на экране
  function fx(g, a, x, y, w) {
    const T = a.t; g.save(); g.lineCap = 'round';
    if (a.fx.hot > .02) for (let i = 0; i < 4; i++) { const p = (T * .55 + i / 4) % 1, xx = x + (i - 1.5) * w * .17, yy = y - w * (.97 + p * .20); g.globalAlpha = a.fx.hot * Math.sin(p * Math.PI) * .8; g.strokeStyle = '#ffe3d6'; g.lineWidth = w * .016; g.beginPath(); for (let j = 0; j <= 8; j++) g.lineTo(xx + Math.sin(j * .9 + T * 4 + i) * w * .014, yy - j * w * .012); g.stroke(); }
    if (a.fx.cold > .02) { for (let i = 0; i < 9; i++) { const p = (T * .22 + i * .137) % 1, s = i & 1 ? 1 : -1, xx = x + s * w * (.36 + (i % 3) * .07) + Math.sin(T * 1.6 + i) * w * .02, yy = y - w * (1.12 - p * .95), r = w * (.016 + (i % 3) * .007); g.globalAlpha = a.fx.cold * Math.sin(p * Math.PI); g.strokeStyle = '#eaf6ff'; g.lineWidth = w * .006; g.save(); g.translate(xx, yy); g.rotate(T * .8 + i); for (let j = 0; j < 3; j++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(r * .55, -r * .3); g.lineTo(r * .75, 0); g.lineTo(r * .55, r * .3); g.stroke(); } g.restore(); }
      const p = (T * .75) % 1; g.globalAlpha = a.fx.cold * Math.sin(p * Math.PI) * .5; g.fillStyle = '#f2f9ff'; [[0, 0, 1], [.05, -.02, .8], [.09, .015, .6]].forEach(q => { g.beginPath(); g.arc(x + w * (.06 + p * .16 + q[0]), y - w * (.445 + p * .03 - q[1]), w * (.015 + p * .035) * q[2], 0, 7); g.fill(); }); }
    if (a.fx.sleepy > .02) for (let i = 0; i < 3; i++) { const p = (T * .32 + i / 3) % 1; g.globalAlpha = a.fx.sleepy * Math.sin(p * Math.PI); g.fillStyle = '#dfe6ff'; g.font = '900 ' + w * (.06 + p * .07) + 'px Nunito, sans-serif'; g.fillText('z', x + w * (.24 + p * .16) + Math.sin(T * 2 + i * 2) * w * .015, y - w * (.86 + p * .3)); }
    g.restore();
  }
  return { fx, load, pose, render, actor, act, live, MOOD, ACT, canvas: () => cv, CAM };
})();
if (typeof window !== 'undefined') window.Toy = Toy;
