// ================= ОБЪЁМНЫЕ ПИТОМЦЫ =================
// Питомец — настоящая объёмная модель: сетка, кости, свет, мех и нарисованное кодом лицо.
// Модели собирает tools/toys/build.py (там же описание), лежат они в icons/pets/*.bin.
// Здесь — чтение модели, поза, лапы, движение и рисование; куда и когда рисовать, решает
// js/petlive.js, он же даёт общий холст (attach). Отдельно: tools/toys/view.html
const Toy = (() => {
  'use strict';
  const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
  const VS = `precision highp float;
attribute vec4 p; attribute vec4 n; attribute vec4 m; attribute vec4 b;
uniform vec4 B[96]; uniform vec3 P[14]; uniform vec4 J, C1; uniform mat4 M; uniform float S; uniform vec4 F; uniform float shell; uniform float furLen; uniform vec4 squash; uniform vec3 wind;
varying vec3 vN, vP, vR; varying vec4 vM; varying float vA, vT, vF, vH, vK; varying vec3 vC, vD;
vec3 bone(float i, vec4 v){int k=int(i+.5)*3; return vec3(dot(B[k],v),dot(B[k+1],v),dot(B[k+2],v));}
void main(){
  vec3 r=p.xyz*32767./32767.*S; vR=r; float code=floor(p.w*32767.+.5), zone=floor(code/16.); vT=code-16.*zone; vM=m; vA=n.w; vF=b.w; vec3 nn=normalize(n.xyz);
  float hd=1.-step(.5,abs(zone-1.)); vH=hd; vK=zone>3.5?3.:max(zone-1.,0.); vC=vec3(0.); vD=vC; if(vT>6.5){ vC=P[int(m.x*127.+.5)]; vD=P[int(m.w*127.+.5)]; }
  // Лицо: нижняя часть морды — челюсть, щёки поднимаются в улыбке
  if(hd>.5&&vT<.5&&J.w>0.){ float z=smoothstep(J.y-.12,J.y+.12,r.z), jaw=smoothstep(J.x+.033,J.x-.062,r.y)*z*smoothstep(J.z,J.z*.47,abs(r.x)); r.y-=jaw*F.x*J.w; r.z-=jaw*F.x*.028;
    vec2 q=(vec2(abs(r.x),r.y)-C1.xy)/C1.zw; float ck=exp(-dot(q,q))*z; r+=nn*ck*F.y*.045; r.y+=ck*F.y*.018; }
  if(vT>5.5&&vT<6.5){ float k=fract(F.w*.45+m.x*1.0); r.y-=k*k*.42; r.x*=1.+k*.12; vA=smoothstep(0.,.15,k)*smoothstep(1.,.75,k); if(m.y>.5){ r.y+=k*k*.27; r.z+=.05*sin(k*3.); } }
  float w=b.z; vec4 v=vec4(r,1.), o=vec4(nn,0.); vec3 P=mix(bone(b.y*255.,v),bone(b.x*255.,v),w), N=normalize(mix(bone(b.y*255.,o),bone(b.x*255.,o),w));
  if(shell>0.){ float L=furLen*b.w; vec3 g=N+(vec3(0.,-.55,0.)+wind)*shell*shell*.75; P+=normalize(g)*L*shell; }
  P.xz*=squash.x; P.y*=squash.y; N.xz/=squash.x; N.y/=squash.y; vN=normalize(N); vP=P; gl_Position=M*vec4(P,1.); }`;
  const FS = `precision highp float;
varying vec3 vN, vP, vR; varying vec4 vM; varying float vA, vT, vF, vH, vK; varying vec3 vC, vD;
uniform vec3 K[6]; uniform vec4 J2, C2, Q, Q2, Ey, Wg; uniform vec3 cam, cBase, cDark, cLight, cBelly, cPink, cLid, cBlush, cIris, cNose, cMetal, cBrow; uniform float shell, furOn, px, sheen; uniform vec4 F, L, G, W, H0; uniform vec3 tint;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float edge(float d){float a=max(fwidth(d)*.8,.004);return smoothstep(-a,a,d);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Мягкая тень головы на туловище — по лучу к лампе
float headShade(vec3 P,vec3 l){vec3 q=(P-H0.xyz)/vec3(1.03,.86,.9),d=normalize(l/vec3(1.03,.86,.9));float t=dot(-q,d);vec3 c=q+d*max(t,0.);float k=length(c)/H0.w-1.;return t<0.?1.:mix(1.,smoothstep(-.35,.30,k),.62);}
// Лапа рядом — место под ней темнее: так видно, что она лежит на шерсти, а не висит перед ней
float near(vec3 P,vec3 a,vec3 b,float r){vec3 q=P-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return smoothstep(-.02,.17,length(q-d*t)-r);}
float arms(vec3 P,float k){float o=1.; if(k>2.5)return o; if(k<.5||k>1.5&&k<2.5)o*=mix(.50,1.,near(P,K[0],K[1],.135)*.4+.6)*mix(.45,1.,near(P,K[1],K[2],.115)); if(k<1.5)o*=mix(.50,1.,near(P,K[3],K[4],.135)*.4+.6)*mix(.45,1.,near(P,K[4],K[5],.115)); return o;}
void main(){
  vec3 N=normalize(vN), E=normalize(cam-vP), key=normalize(vec3(-.42,.78,.62)), fil=normalize(vec3(.8,.15,.45)); float T=floor(vT+.5), ao=clamp(vA*2.-vA*vA*.95,0.,1.); vec3 a; float gloss=0., rough=22., fz=0., al=1., star=0.;
  if(!gl_FrontFacing&&T<5.)N=-N;
  if(T<.5){
    a=cBase; if(vH>.5){ a=mix(a,cLight,edge(vM.y)); a=mix(a,cDark,edge(vM.x)); } else { a=mix(a,cDark,smoothstep(-.7,.7,vM.x)); a=mix(a,cBelly,edge(vM.y)); a=mix(a,mix(cBelly,cLight,.55),edge(vM.w)); a=mix(a,cPink,edge(vM.z)); } fz=vF; gloss=Q.x*(1.-min(1.,fz*4.)); rough=Q.y;
    if(vK<.5&&vH<.5&&vM.y>-.2&&Q.z>.5){ // узор на животе: 1 — перья чешуёй, 2 — пластины
      if(Q.z<1.5){ float h=.105, w=.155, v=vR.y/h+20., ro=floor(v), u=fract(vR.x/w+.5*mod(ro,2.)+.0)-.5, d=fract(v)-u*u*2.4; if(d<0.){ d+=1.; } a*=mix(mix(.93,.70,smoothstep(.10,.80,vR.y)),1.04,smoothstep(.0,.42,d)); }
      else { float d=fract(vR.y/.118+.30*vR.x*vR.x+.15); a*=mix(.70,1.03,smoothstep(0.,.10,d)*smoothstep(1.01,.93,d)); } }
    if(Wg.z>0.&&vK>.5&&vK<2.5){ // крыло: ряды перьев от плеча к кончику, у длинных — стержень и тень на краю
      vec2 q=vec2(abs(vR.x),vR.y)-Wg.xy; float s=dot(q,Wg.zw), l=dot(q,vec2(-Wg.w,Wg.z)), v=20.-s/.105, ro=floor(v), u=fract(l/.125+.5*mod(ro,2.)+.2)-.5, d=fract(v)-u*u*2.2; if(d<0.)d+=1.;
      vec2 o=vec2(s-.10,l-.06); float r=length(o), g2=fract((.087-atan(o.y,o.x))/.2025+.5), b2=min(g2,1.-g2), up=smoothstep(.02,.09,s)*smoothstep(.40,.31,s+max(-l,0.)*1.1), lo=(1.-smoothstep(.34,.24,s+max(-l,0.)*1.1))*smoothstep(.20,.30,r);
      float e=mix(1.,smoothstep(.0,.34,d),up)*mix(1.,smoothstep(.0,.20,b2),lo), t=max(up*smoothstep(.62,.36,d)*smoothstep(.30,.36,d),lo*smoothstep(.40,.48,b2)*.6); a=a*mix(.52,1.12,e)+vec3(.045,.050,.068)*t; }
    if(Q2.x>.5){ vec3 c0=vR*8.5, i0=floor(c0); float o=h31(i0+3.), k=length(fract(c0)-.5-.25*(vec3(h31(i0),h31(i0+9.),h31(i0+17.))-.5)); if(o>.50)a=mix(a,cDark,.85*(1.-smoothstep(.18,.27,k))*step(vM.y,.0)); }
    if(Q2.y>.5){ float n=abs(vn(vR*4.2)*.6+vn(vR*9.)*.4-.5); float cr2=1.-smoothstep(.008,.022,n); a=mix(a,vec3(1.,.28,.03)*1.5,cr2*step(vM.y,0.)*(vH>.5?step(1.66,vR.y):1.)); }
    float g=vn(vR*26.)*.6+vn(vR*61.)*.4; a*=1.+(g-.5)*.16*fz;
    if(vH>.5){
      vec2 c=(vec2(abs(vR.x),vR.y)-C2.xy)/C2.zw; a=mix(a,cBlush,exp(-dot(c,c)*1.3)*L.w*smoothstep(.02,.20,vR.z)); 
      if(J2.z>0.&&vR.z>J2.x&&vR.y<J2.y){
        // Рот: линия улыбки и раскрытая часть с языком и зубами
        float cu=mix(.060,.030,F.x)*J2.z, x=vR.x, xm=vR.x-G.w, wd=W.y*J2.z, u=xm/wd, ax=abs(u), wv=J2.w*smoothstep(.05,.7,F.z)*(1.-smoothstep(.02,.25,F.x)), top=W.x+F.z*ax*ax*cu-.022*wv*sin(3.1416*min(ax*1.15,1.)), y=vR.y, ln=.0092*max(1.,J2.z*1.18)*(1.-.45*ax*ax);
        float body=W.x+F.z*ax*ax*cu, low=body-F.x*.145*pow(max(0.,1.-ax*ax*ax),.6), fw=max(fwidth(y),.0015);
        float line=1.-smoothstep(ln,ln+fw*1.4,abs(y-top)*mix(1.,.80,ax)); line*=1.-smoothstep(.94,1.02,ax); float ph=J2.w*(1.-smoothstep(.005,.005+fw*1.4,abs(x)))*step(top,y)*step(y,W.x+.108);
        float in_=smoothstep(-fw,fw,y-low)*smoothstep(-fw,fw,body-y)*step(ax,1.)*smoothstep(.02,.10,F.x);
        vec3 mth=mix(vec3(.30,.035,.05),vec3(.10,.012,.03),smoothstep(0.,.6,(body-y)/(F.x*.15+.001))); vec2 tg=vec2(xm/(wd*.62),(y-low-.006)/(F.x*.075+.002)); mth=mix(mth,vec3(.86,.20,.22)*(1.-.25*smoothstep(.02,.0,abs(x))),1.-smoothstep(.85,1.1,length(tg)));
        float tth=smoothstep(-fw,fw,y-(body-.026*smoothstep(.05,.4,F.x)*sqrt(max(0.,1.-ax*ax*1.5))))*step(ax,.8); tth*=1.-.35*(1.-smoothstep(.0012,.0012+fw,abs(x))); mth=mix(mth,vec3(.96,.94,.90),tth);
        a=mix(a,vec3(.05,.022,.03),max(line,ph)*.92); a=mix(a,mth,in_); gloss*=1.-line; fz*=1.-max(in_,max(line,ph)); if(in_>.5){ao=.95;gloss=.12;}
      }
    }
  } else if(T<1.5){ a=cNose; gloss=.75; rough=46.; }
  else if(T<2.5){ a=cMetal; gloss=1.; rough=60.; }
  else if(T<3.5){
    // Глаз: белок, радужка, зрачок, блики; веки — той же сферой
    vec3 d=normalize(vM.xyz); float side=sign(vM.w); vec3 look=normalize(vec3(G.x*Ey.y,G.y*Ey.y*.9,1.)); float ang=acos(clamp(dot(d,look),-1.,1.)), r=Ey.x, fw=max(fwidth(ang),.004);
    a=mix(vec3(.97,.97,1.),vec3(.80,.84,.95),smoothstep(.2,-.9,d.y)*.4);
    float ir=1.-smoothstep(r-fw,r+fw,ang); vec3 rel=d-look*dot(d,look); float v=clamp(rel.y/.72*.5+.5,0.,1.), pa=atan(rel.y,rel.x);
    vec3 ic=mix(cIris*1.9+vec3(.12,.07,.0),cIris*.34,smoothstep(.18,.92,v)); ic*=.92+.12*sin(pa*22.)*smoothstep(.45,.8,ang); ic=mix(ic,cIris*.16,smoothstep(r-.16,r-.02,ang)); a=mix(a,ic,ir);
    a=mix(a,vec3(.010,.009,.016),1.-smoothstep(G.z-fw,G.z+fw,ang));
    vec3 h1=normalize(look+vec3(-.40,.50,0.)), h2=normalize(look+vec3(.34,-.40,0.)); float a1=acos(clamp(dot(d,h1),-1.,1.)), a2=acos(clamp(dot(d,h2),-1.,1.)); float hl=max(1.-smoothstep(.235-fw,.235+fw,a1),.75*(1.-smoothstep(.115-fw,.115+fw,a2)));
    // Верхнее веко L.x: 1 — открыт, 0 — закрыт; L.y — нижнее; наклон — L.z
    float shut=1.-smoothstep(.0,.22,L.x), ue=mix(mix(Q2.z,.12,Ey.w),1.12,L.x)+d.x*side*L.z-.16*d.x*d.x*L.x+mix(.10,-.62,Ey.w)*d.x*d.x*(1.-L.x), le=max(mix(-1.15,.02,L.y)+.20*d.x*d.x*(.3+L.y),mix(-1.3,mix(Q2.z+.01+.10*d.x*d.x,.13-.62*d.x*d.x,Ey.w),shut)), fy=max(fwidth(d.y),.004); float up=smoothstep(-fy,fy,d.y-ue), lo=smoothstep(-fy,fy,le-d.y);
    a*=1.-.55*smoothstep(ue-.34,ue,d.y); a*=1.-.25*smoothstep(le+.2,le,d.y); gloss=.55; rough=120.; a=mix(a,vec3(1.35),hl); if(hl>.3)gloss=0.; a=mix(a,mix(vec3(1.35,1.45,1.5),vec3(.45,.72,1.25),smoothstep(.35,1.05,length(d.xy))),Ey.z); float glow=Ey.z;
    float cr=length(vec2(d.x*1.02,d.y*.93)), cw=max(fwidth(cr),.004), rim2=smoothstep(.865-cw,.865+cw,d.z<0.?1.:cr); a*=1.-.35*smoothstep(.72,.86,cr); float cl=max(max(up,lo),rim2); vec3 lid=mix(cLid*1.25,cLid*1.05,lo); float ln2=min(abs(d.y-ue)*step(le-.03,ue),9.); lid=mix(lid,vec3(.02,.015,.03),(1.-smoothstep(.055,.085,abs(d.y-ue)))*step(le-.05,d.y)); a=mix(a,lid,cl); if(cl>.5){gloss=.06;rough=10.;} ao=1.; if(glow>.5&&cl<.5){ gl_FragColor=vec4(pow(min(a,vec3(1.)),vec3(1./2.2)),1.); return; }
  } else if(T<4.5){ a=cBrow; gloss=.15; }
  else if(T>6.5){ a=mix(vC,vD,edge(vM.z)); gloss=max(vM.y,0.); rough=mix(18.,70.,gloss); if(vM.y<-.02){ float wv2=sin(vR.x*210.+vR.y*60.)*sin(vR.y*230.-vR.x*40.+vR.z*200.); a*=1.+.13*wv2; } }
  else if(T>5.5){ float f2=pow(1.-max(dot(N,E),0.),2.); float sp2=pow(max(dot(N,normalize(key+E)),0.),60.); float al2=(.55+.4*f2)*vA*mix(W.z,W.w,step(.5,vM.y)); gl_FragColor=vec4(mix(vec3(.55,.80,1.),vec3(.92,.98,1.),f2)*al2+sp2*al2,al2); return; }
  else { // стекло очков: лёгкий отблеск
    vec2 u=vM.xy; float s=u.x*.8+u.y*1.1; float gl=smoothstep(.52,.56,s)*(1.-smoothstep(.86,.90,s))+.6*smoothstep(.98,1.0,s)*(1.-smoothstep(1.08,1.12,s)); float rm=smoothstep(.7,1.,length(u)); gl_FragColor=vec4(vec3(1.),1.)*(gl*.17+rm*.08+.02)*smoothstep(1.02,.96,length(u)); return; }
  // Мех слоями: каждый волосок — точка в объёмной сетке, к кончику тоньше
  float lw=smoothstep(.35,.85,dot(a,vec3(.333)));                 // у светлой шерсти тень между волосками слабее, иначе она рябит
  if(shell>0.){ if(T>.5||fz<.02)discard; vec3 q=vR*furOn; float d=vn(q)*.62+vn(q*2.03+7.)*.38; float cut=mix(.30,.80,shell); al=smoothstep(cut-.03,cut+.09,d); if(al<.03)discard; a*=mix(mix(.80,.93,lw),1.05,shell); }
  else if(T<.5) a*=mix(1.,mix(.80,.93,lw),smoothstep(0.,.4,fz)*step(1.,furOn));
  if(Q.w>.5&&T<.5){ vec3 c0=vR*7., i0=floor(c0), o=vec3(h31(i0),h31(i0+9.),h31(i0+17.))*.6+.2; float k=length(fract(c0)-o), b2=h31(i0+5.); if(b2>.66){ float tw=.65+.35*sin(F.w*2.+b2*60.); vec2 e=abs((fract(c0)-o).xy); float st=(1.-smoothstep(.05,.13,k))+.9*(1.-smoothstep(.0,.05,min(e.x,e.y)))*(1.-smoothstep(.08,.42,k))*step(.80,b2); star=st*tw*(b2>.93?1.6:1.); } a=mix(a,a*vec3(1.5,1.1,1.6),.5*vn(vR*3.)); }
  a=mix(a,a*tint,step(T,.5)+step(3.5,T)*step(T,4.5)); if(T<.5)ao*=arms(vP,vK);
  float sh=vH>.5||T>.5?1.:headShade(vP,key); float nk=dot(N,key), wr=T<.5?.42:.25, kd=clamp((nk+wr)/(1.+wr),0.,1.); kd=kd*kd*(3.-2.*kd)*.35+kd*.65;
  vec3 sky=mix(vec3(.50,.36,.42),vec3(.62,.70,.95),N.y*.5+.5); vec3 c=a*(sky*.50*ao+vec3(1.,.93,.82)*1.02*kd*sh*mix(.55,1.,ao)+vec3(.45,.55,.95)*.26*max(dot(N,fil),0.)*ao);
  // Подсветка сквозь край и мягкий ворс
  float fr=pow(1.-max(dot(N,E),0.),3.); c+=(a*.55+.12)*fr*vec3(.75,.85,1.15)*sheen*(T>3.5&&T<4.5?.15:1.)*ao*(.45+.55*max(N.y,0.)); 
  vec3 Hh=normalize(key+E); float sp=pow(max(dot(N,Hh),0.),rough)*gloss; c+=sp*(T>1.5&&T<2.5?vec3(1.,.85,.5)*1.5:vec3(1.))*(T<.5?.55:1.);
  if(T>1.5&&T<2.5){ vec3 rf=reflect(-E,N); c=a*(.45+.9*smoothstep(-.3,.9,rf.y))+sp*vec3(1.,.9,.6)*1.4+vec3(1.,.8,.4)*fr*.4; }
  if(T>.5&&T<1.5){ c+=vec3(.55,.62,.8)*pow(max(dot(N,normalize(vec3(-.25,.85,.5))),0.),14.)*.42; }
  c+=vec3(.85,.9,1.)*star;
  c=c/(1.+max(c-.82,0.)*.55); c=pow(max(c,0.),vec3(1./2.2)); gl_FragColor=vec4(c*al,al); }`;
  let cv, gl, pr, loc = {}, at = {}, shared = false;
  // Общий холст с соперниками: у него постоянный размер, питомец рисуется в левый верхний угол
  function attach(g, c) { gl = g; cv = c; shared = true; loc = {}; at = {}; build(); }
  function detach() { gl = null; }
  function init(px) {
    if (gl) { if (!shared && cv.width !== px) cv.width = cv.height = px; return; }
    cv = document.createElement('canvas'); cv.width = cv.height = px; gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }) || cv.getContext('webgl', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    build();
  }
  function build() {
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext; if (!two) { gl.getExtension('OES_standard_derivatives'); gl.getExtension('OES_element_index_uint'); }
    const sh = (t, s) => { if (two) s = '#version 300 es\n' + (t === gl.VERTEX_SHADER ? s.replace(/attribute/g, 'in').replace(/varying/g, 'out') : s.replace('precision highp float;', 'precision highp float; out vec4 oC;').replace(/varying/g, 'in').replace(/gl_FragColor/g, 'oC')); else if (t === gl.FRAGMENT_SHADER) s = '#extension GL_OES_standard_derivatives : enable\n' + s; const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 'm', 'b'].forEach((a, i) => { at[a] = i; gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(pr, i).name.replace('[0]', ''); loc[u] = gl.getUniformLocation(pr, u); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  // Сжатая модель (pack.py): gzip, внутри — столбцы разностей
  function inflate(src) {                                   // на старых iPhone нет DecompressionStream
    let p = 10, bit = 0, buf = 0, out = new Uint8Array(1 << 20), n = 0; const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    const get = k => { while (bit < k) { buf |= src[p++] << bit; bit += 8; } const v = buf & ((1 << k) - 1); buf >>>= k; bit -= k; return v; }, put = b => { if (n === out.length) { const o = new Uint8Array(n * 2); o.set(out); out = o; } out[n++] = b; };
    const tree = l => { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(l.length); l.forEach(x => { c[x]++; }); c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; l.forEach((x, i) => { if (x) s[o[x]++] = i; }); return { c, s }; }, sym = t => { let code = 0, first = 0, idx = 0; for (let k = 1; k < 16; k++) { code |= get(1); const c = t.c[k]; if (code - c < first) return t.s[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw new Error('inflate'); };
    for (let last = 0; !last;) { last = get(1); const type = get(2); if (type === 0) { bit = buf = 0; const l = src[p] | src[p + 1] << 8; p += 4; for (let i = 0; i < l; i++) put(src[p++]); continue; }
      let L, D; if (type === 1) { L = tree(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = tree(Array(30).fill(5)); } else { const a = get(5) + 257, b = get(5) + 1, c = get(4) + 4, q = Array(19).fill(0); for (let i = 0; i < c; i++) q[OR[i]] = get(3); const t = tree(q), l = []; while (l.length < a + b) { const x = sym(t); if (x < 16) l.push(x); else { const v = x === 16 ? l[l.length - 1] : 0; for (let r = x === 16 ? 3 + get(2) : x === 17 ? 3 + get(3) : 11 + get(7); r--;) l.push(v); } } L = tree(l.slice(0, a)); D = tree(l.slice(a)); }
      for (;;) { const x = sym(L); if (x < 256) put(x); else if (x === 256) break; else { const len = LB[x - 257] + get(LX[x - 257]), d = sym(D), dist = DB[d] + get(DX[d]); for (let i = 0; i < len; i++) put(out[n - dist]); } } }
    return out.slice(0, n); }
  async function unpack(meta, z) {
    let u; try { u = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (e) { u = inflate(z); }
    const n = meta.verts, m = meta.index / 3, out = new Uint8Array(n * 20 + meta.index * 2), dv = new Uint16Array(out.buffer, n * 20), pos = new Uint16Array(out.buffer, 0, n * 10); let o = 0;
    for (let c = 0; c < 3; c++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + u[o + i] + (u[o + n + i] << 8)) & 65535; pos[i * 10 + c] = a; } o += 2 * n; }
    for (let c = 6; c < 20; c++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + u[o + i]) & 255; out[i * 20 + c] = a; } o += n; }
    let a = 0; for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) { a = (a + u[o + 2 * c * m + i] + (u[o + (2 * c + 1) * m + i] << 8)) & 65535; dv[i * 3 + c] = a; }
    return out.buffer; }
  // Файл игры: длина описания (4 байта), описание, сжатая сетка
  async function open(buf) { const n = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); return load({ meta, zip: new Uint8Array(buf, 4 + n) }); }
  async function load(name, base) {
    init(64); base = base || ''; const [meta, bin] = name.zip ? [name.meta, await unpack(name.meta, name.zip)] : name.bin ? [name.meta, name.bin] : await Promise.all([fetch(base + name + '.json').then(r => r.json()), fetch(base + name + '.bin').then(r => r.arrayBuffer())]);
    if (!meta.ball) meta.ball = [0, 1.36, 0, .56]; const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 0, meta.verts * 20), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, meta.verts * 20), gl.STATIC_DRAW);
    const fur = new Uint8Array(bin, 0, meta.verts * 20); let furry = false; for (let k = 19; k < fur.length && !furry; k += 20) furry = fur[k] > 8;
    return { meta, v, i, col: meta.colors, furry };
  }
  // ---------- поза ----------
  // Углы в градусах. Руки: raise — вверх, fwd — вперёд, bend — локоть; лицо: lid 0…1, mouth −1…1, open 0…1
  // Лапа задаётся точкой, куда тянется кисть (для правой; у левой x — тоже «наружу»), куда смотрят ладонь и локоть,
  // держится ли точка за голову и насколько согнута кисть. Локоть и обход тела считает reach()
  const HAND = { X: .70, Y: .40, Z: .12, PX: -1, PY: 0, PZ: -.45, EX: .7, EY: -.5, EZ: -.45, H: 0, F: 6, S: 1 }, HK = Object.keys(HAND);
  const hand = (side, x, y, z, palm, elbow, h, f, sp) => { const o = {}; [x, y, z, ...(palm || [-1, 0, -.45]), ...(elbow || [.7, -.5, -.45]), h || 0, f === undefined ? 6 : f, sp || 1].forEach((v, i) => { o[side + HK[i]] = v; }); return o; };
  const both = (...a) => Object.assign(hand('L', ...a), hand('R', ...a));
  const pose = o => Object.assign({ x: 0, y: 0, yaw: 0, pitch: 0, roll: 0, flip: 0, sx: 1, sy: 1, chX: 0, chY: 0, chZ: 0, hdX: 0, hdY: 0, hdZ: 0, lL: 0, lR: 0, tail: 0, tip: 0, eL: 0, eR: 0, brow: 0, browT: 0, hat: 0, hatR: 0, wing: 0, wtip: 0, antA: 0, antB: 0, clL: 0, clR: 0, lgA: 0, lgB: 0, tong: 0, arch: 0, curl: 0, fan: 0,
    lid: .90, low: 0, lidT: 0, mouth: 1, wide: .150, mx: 0, open: 0, cheek: .2, gx: 0, gy: 0, pupil: .50, blush: .22, sweat: 0, tear: 0, br: 0, wind: 0, tint: [1, 1, 1] }, both(...Object.values(HAND).slice(0, 3)), o);
  const mul = (a, b) => { const r = new Float64Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return r; };
  const about = (p, x, y, z, s, dx, dy) => { const X = x * RAD, Y = y * RAD, Z = z * RAD, a = Math.cos(X), b = Math.sin(X), c = Math.cos(Y), d = Math.sin(Y), e = Math.cos(Z), f = Math.sin(Z); s = s || 1;
    const R = [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a].map(v => v * s), t = i => p[i] - R[i * 3] * p[0] - R[i * 3 + 1] * p[1] - R[i * 3 + 2] * p[2];
    return Float64Array.of(R[0], R[1], R[2], t(0) + (dx || 0), R[3], R[4], R[5], t(1) + (dy || 0), R[6], R[7], R[8], t(2)); };
  const twist = (p, d, deg) => { const a = deg * RAD, c = Math.cos(a), s = Math.sin(a), k = 1 - c, [x, y, z] = d, R = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k], t = i => p[i] - R[i * 3] * p[0] - R[i * 3 + 1] * p[1] - R[i * 3 + 2] * p[2]; return Float64Array.of(R[0], R[1], R[2], t(0), R[3], R[4], R[5], t(1), R[6], R[7], R[8], t(2)); };
  const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  // Перекраска по кругу оттенков: зелёный становится красным через жёлтый, а не через грязно-серый
  const hsv = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 : 0, M ? d / M : 0, M]; };
  const hueBlend = (a, b, t) => { const p = hsv(a), q = hsv(b); if (p[1] < .12 || q[1] < .12) return blend(a, b, t); const h = (p[0] + ((q[0] - p[0] + 9) % 6 - 3) * t + 6) % 6, s = mix(p[1], q[1], t), v = mix(p[2], q[2], t); return '#' + [5, 3, 1].map(n => { const k = (n + h) % 6; return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }).join(''); };
  const persp = (f, n, r) => { const k = 1 / Math.tan(f * RAD / 2); return [k, 0, 0, 0, 0, k, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; };
  const m4 = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; };
  const CAM = { y: 1.0, z: 7.4, up: 1.22, fov: 21 };
  function skeleton(T, s) {
    const M = T.meta, P = M.pivot, b = s.br, W = [], arm = {}; M.arms.forEach(a => { for (let i = 0; i < 4; i++) arm[a.b + i] = 1; });
    const local = i => { if (i === 0) return about([0, M.mid || .55, 0], s.pitch + s.flip, s.yaw + (M.yaw || 0), s.roll, 1, s.x + (M.dx || 0), s.y); if (i === 1) { const g = M.twist || 1; return about(P[1], s.chX * g, s.chY * g, s.chZ * g, 1 + b * .018); } if (i === 2) { const g = M.turn || 1; return about(P[2], s.hdX * g, s.hdY * g, s.hdZ * g, 1, 0, b * .006); }
      const q = [0, 0, 0, 0, 0, 0, 1]; for (const [k, ch, g] of M.drive[i]) q[k] += (ch === 'one' ? 1 : s[ch]) * g; const m = about(P[i], q[0], q[1], q[2], Math.max(.001, q[6]), q[3], q[4]); m[11] += q[5]; return m; };
    const get = i => W[i] || (W[i] = M.parent[i] < 0 ? local(i) : mul(get(M.parent[i]), local(i)));
    get(0); get(1); get(2); reach(T, s, W); for (let i = 0; i < M.bones.length; i++) if (!arm[i]) get(i); return W;
  }
  // ---------- лапы: кисть тянется к точке, а туловище, голова и другая лапа для неё твёрдые ----------
  const pt = (m, v) => [0, 1, 2].map(i => m[i * 4] * v[0] + m[i * 4 + 1] * v[1] + m[i * 4 + 2] * v[2] + m[i * 4 + 3]), dir = (m, v) => [0, 1, 2].map(i => m[i * 4] * v[0] + m[i * 4 + 1] * v[1] + m[i * 4 + 2] * v[2]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), len = a => Math.sqrt(dot(a, a)), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const flat = (v, a) => nrm(add(v, a, -dot(v, a))), swing = (a, b, v) => { const c = cross(a, b), k = 1 / Math.max(.02, 1 + dot(a, b)), w = cross(c, v); return add(add(v, w, 1), cross(c, w), k); }, turn = (v, a, r) => add(add(add([0, 0, 0], v, Math.cos(r)), cross(a, v), Math.sin(r)), a, dot(a, v) * (1 - Math.cos(r)));
  // На сколько и куда вытолкнуть шарик радиуса r, чтобы он не заходил в тело
  function out(T, W, p, r) {
    let q = p; for (let it = 0; it < 3; it++) { let moved = 0; for (const c of T.meta.solid) { const m = W[c[0]], s2 = m[0] * m[0] + m[4] * m[4] + m[8] * m[8], d = sub(q, [m[3], m[7], m[11]]), l = [0, 1, 2].map(i => (m[i] * d[0] + m[4 + i] * d[1] + m[8 + i] * d[2]) / s2 - c[1 + i]), R = [c[4], c[5], c[6]];
      const u = l.map((x, i) => x / R[i]), g = l.map((x, i) => x / R[i] / R[i]), k0 = len(u), k1 = len(g); if (k0 > 2.2) continue; const e = k1 < 1e-6 ? -Math.min(...R) : k0 * (k0 - 1) / k1, h = r - e; if (h > 0) { q = add(q, nrm(dir(m, k1 < 1e-6 ? [0, 0, 1] : g)), h); moved = 1; } } if (q[1] - r < T.meta.floor) { q = [q[0], T.meta.floor + r, q[2]]; } if (!moved) break; } return q;
  }
  function solve(T, s, W, A, other) {
    const k = A.k, i0 = A.b, U = W[A.up], v = n => s[A.ch[0] + n], lift = A.lift === 0 ? 0 : cl((v('Y') - (T.meta.pivot[i0][1] - .10)) * .16, 0, .085), S = pt(U, add(T.meta.pivot[i0], [k * .8, 1, .5], lift)), h = cl(v('H'), 0, 1), [rU, rE, rH, rT] = A.r, tgt = [k * (v('X') + A.off[0]), v('Y') + A.off[1], v('Z') + A.off[2]];
    const at = add(add([0, 0, 0], pt(U, tgt), 1 - h), pt(W[2], tgt), h); let P = at, E = null, pole = nrm(dir(U, [k * v('EX'), v('EY'), v('EZ')])); const L = A.l1 + A.l2;
    const pl = [k * v('PX'), v('PY'), v('PZ')], palm = add(add([0, 0, 0], dir(U, pl), 1 - h), dir(W[2], pl), h);
    for (let it = 0; it < 14; it++) {
      P = out(T, W, P, rH); if (other) { const d = sub(P, other), l = len(d); if (l < rH * 2.05) P = add(P, l > .001 ? nrm(d) : [k, 0, 0], rH * 2.05 - l); }
      let ax = sub(P, S), d = len(ax); if (d > L * 1.27) { P = add(S, nrm(ax), L * 1.27); ax = sub(P, S); d = len(ax); } const st = Math.max(1, d / (L * .995)), l1 = A.l1 * st, l2 = A.l2 * st; ax = nrm(ax); d = Math.max(d, .16);
      const c = cl((d * d + l1 * l1 - l2 * l2) / (2 * d), -l1, l1), r = Math.sqrt(Math.max(0, l1 * l1 - c * c)), mid = add(S, ax, c); E = add(mid, flat(pole, ax), r);
      for (let e = 0; e < 3; e++) { const a = out(T, W, E, rE), b0 = add(add([0, 0, 0], S, .35), E, .65), b = out(T, W, b0, rU), f0 = add(add([0, 0, 0], P, .5), E, .5), f = out(T, W, f0, (rE + rH) / 2); let g = add(add(sub(a, E), sub(b, b0), 1.3), sub(f, f0), 1.4); if (len(g) < 1e-4) break; const n = add(sub(E, mid), g, 1); if (r > .01) { pole = flat(n, ax); E = add(mid, pole, r); } }
      const f0 = add(add([0, 0, 0], P, .55), E, .45), f = sub(out(T, W, f0, (rE + rH) / 2), f0), tip = add(P, nrm(sub(P, E)), A.tip || .13), g = sub(out(T, W, tip, rT), tip), el = sub(out(T, W, E, rE), E), aF = nrm(sub(P, E)), th0 = add(add(P, aF, .05), cross(flat(palm, aF), aF), k * .125), th = sub(out(T, W, th0, rT), th0); let mv = add(add(add([0, 0, 0], f, .9), g, .8), el, 1.3); mv = add(mv, th, .8); if (A.fin) for (const [t, w] of A.fin) { const o = add(add(add([0, 0, 0], P, t), E, 1 - t), cross(flat(palm, aF), aF), -k * w); mv = add(mv, sub(out(T, W, o, .055), o), .7); } if (len(mv) < 6e-4 && it) break; if (it < 13) P = add(P, mv, 1);
    }
    return { S, E, P, palm, flex: v('F'), wide: v('S') };
  }
  function reach(T, s, W) {
    const done = {}; W.K = [];
    [...T.meta.arms].reverse().forEach(A => { const q = solve(T, s, W, A, (done[A.ch[1] || ''] || {}).P || null), k = A.k, b = A.b; done[A.ch[1] || ''] = q; if (T.meta.arms.indexOf(A) < 2) W.K = [q.S, q.E, q.P].flat().concat(W.K);
      const a0 = A.axis, rest = [k * a0[0], a0[1], a0[2]], n0 = flat([0, 0, 1], rest), U = W[A.up], aU = nrm(sub(q.E, q.S)), aF = nrm(sub(q.P, q.E)), up = nrm(dir(U, rest)), nU = nrm(swing(up, aU, nrm(dir(U, n0)))), nF = nrm(swing(aU, aF, nU)), want = flat(q.palm, aF), phi = Math.atan2(dot(cross(nF, want), aF), dot(nF, want));
      const st = [len(sub(q.E, q.S)) / A.l1, len(sub(q.P, q.E)) / A.l2], aE = nrm(add(aU, aF, 1)), nE = nrm(swing(aU, aE, nU)), nH = turn(nF, aF, phi), side = cross(nH, aF), fl = q.flex * RAD, aH = nrm(add(add([0, 0, 0], aF, Math.cos(fl)), nH, Math.sin(fl))), nH2 = flat(nH, aH);
      // кость = рамка (ось, большой палец, ладонь) в мире × обратная рамка в покое
      const put = (o, piv, a, n, stretch, w) => { const e = cross(n, a).map(x => x * k * (w || 1)), e0 = cross(n0, rest).map(x => x * k), m = new Float64Array(12); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) m[i * 4 + j] = a[i] * rest[j] * stretch + e[i] * e0[j] + n[i] * n0[j]; m[i * 4 + 3] = o[i] - m[i * 4] * piv[0] - m[i * 4 + 1] * piv[1] - m[i * 4 + 2] * piv[2]; } return m; };
      const P = T.meta.pivot, tw = A.tw || [0, .12, .5]; W[b] = put(q.S, P[b], aU, turn(nU, aU, phi * tw[0]), st[0]); W[b + 1] = put(q.E, P[b + 1], aE, turn(nE, aE, phi * tw[1]), 1); W[b + 2] = put(q.E, P[b + 2], aF, turn(nF, aF, phi * tw[2]), st[1], 1 + (q.wide - 1) * .5); W[b + 3] = put(q.P, P[b + 3], aH, nH2, 1, q.wide);
    });
  }
  function camera(o) {
    const el = Math.atan2(CAM.up - CAM.y, CAM.z), eye = [0, CAM.up, CAM.z], ce = Math.cos(el), se = Math.sin(el), view = [1, 0, 0, 0, 0, ce, se, 0, 0, -se, ce, 0, 0, -ce * eye[1] + se * eye[2], -se * eye[1] - ce * eye[2], 1], pv = m4(persp(CAM.fov / (o.zoom || 1), 1, 30), view);
    if (o.dy) for (let c = 0; c < 4; c++) pv[c * 4 + 1] += o.dy * pv[c * 4 + 3];
    return [pv, eye];
  }
  // Где в кадре макушка (доли кадра) и на сколько наклонена голова: туда встаёт корона
  function top(T, s, o) {
    const [pv] = camera(o || {}), W = skeleton(T, s), b = T.meta.ball, at = y => { const q = pt(W[2], [b[0], y, b[2]]), v = [q[0] * s.sx, q[1] * s.sy, q[2] * s.sx, 1], c = i => pv[i] * v[0] + pv[4 + i] * v[1] + pv[8 + i] * v[2] + pv[12 + i]; return [.5 + c(0) / c(3) / 2, .5 - c(1) / c(3) / 2]; };
    const p = at(b[1] + b[3]), q = at(b[1]); return [p[0], p[1], Math.atan2(p[0] - q[0], q[1] - p[1])];
  }
  function render(T, s, px, o) {
    o = o || {}; init(px); const M = T.meta, W = skeleton(T, s), B = new Float32Array(96 * 4); W.forEach((m, i) => B.set(m, i * 12));
    const oy = shared ? cv.height - px : 0; gl.viewport(0, oy, px, px); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, oy, px, px); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.i); [['p', gl.SHORT, 0], ['n', gl.BYTE, 8], ['m', gl.BYTE, 12], ['b', gl.UNSIGNED_BYTE, 16]].forEach(a => { gl.enableVertexAttribArray(at[a[0]]); gl.vertexAttribPointer(at[a[0]], 4, a[1], true, 20, a[2]); });
    const [pv, eye] = camera(o);
    const hp = M.ball, h = W[2], hc = [0, 1, 2].map(i => h[i * 4] * hp[0] + h[i * 4 + 1] * hp[1] + h[i * 4 + 2] * hp[2] + h[i * 4 + 3]);
    s.spot = {}; for (const k in M.spots || {}) { const q = pt(W[2], M.spots[k]), v = [q[0] * s.sx, q[1] * s.sy, q[2] * s.sx, 1], c = i => pv[i] * v[0] + pv[4 + i] * v[1] + pv[8 + i] * v[2] + pv[12 + i]; s.spot[k] = [.5 + c(0) / c(3) / 2, .5 - c(1) / c(3) / 2]; }
    gl.uniform4fv(loc.B, B); gl.uniformMatrix4fv(loc.M, false, pv); gl.uniform1f(loc.S, T.meta.scale); gl.uniform4f(loc.squash, s.sx, s.sy, 0, 0); gl.uniform3f(loc.cam, eye[0], eye[1], eye[2]); gl.uniform4f(loc.H0, hc[0] * s.sx, hc[1] * s.sy, hc[2] * s.sx, hp[3]);
    gl.uniform4f(loc.F, s.open, s.cheek, s.mouth, s.time || 0); gl.uniform4f(loc.L, s.lid, s.low, s.lidT, Math.min(1.45, s.blush * (M.blush || 1))); gl.uniform4f(loc.G, s.gx, s.gy, s.pupil, s.mx); { const [my, mz, mt, ms, ph] = M.mouth || [0, 0, 0, 0, 0], [cx, cy, cw, ch] = M.cheek || [9, 9, 1, 1], c1 = M.cheekUp || [9, 9, 1, 1], st = o.look === 'star' ? 1 : 0, lk = (M.looks || {})[o.look] || {}, sk = lk.skin || M.skin || [0, 22]; gl.uniform4f(loc.J2, mz, mt, ms, ph); gl.uniform4f(loc.J, my, mz, .34 * (M.jaw ? M.jaw[0] : 1), ms ? (M.jaw ? M.jaw[1] : .105) : 0); gl.uniform4f(loc.C1, ...c1); gl.uniform4f(loc.C2, cx, cy, cw, ch); gl.uniform4f(loc.Q, sk[0], sk[1], M.pattern || 0, st); gl.uniform4f(loc.Q2, lk.spots ? 1 : 0, lk.cracks ? 1 : 0, (M.eye || [])[2] || -.5, 0); gl.uniform4f(loc.Wg, ...(M.plume || [0, 0, 0, 0])); gl.uniform4f(loc.Ey, (M.eye || [.86, .40])[0], (M.eye || [.86, .40])[1], st, cl(s.arch, 0, 1)); }
    gl.uniform3fv(loc.K, W.K.map((v, i) => v * (i % 3 === 1 ? s.sy : s.sx))); gl.uniform4f(loc.W, (M.mouth || [0])[0], s.wide, s.sweat, s.tear); gl.uniform3fv(loc.tint, s.tint); gl.uniform1f(loc.sheen, 1); gl.uniform3f(loc.wind, s.wind, 0, 0);
    const col = Object.assign({}, T.col, (M.looks || {})[o.look]), ck = s.camo ? s.camo[1] * (s.camo[2] && (M.looks || {})[o.look] ? s.camo[2] : 1) : 0, cm = ck > .001 && (typeof s.camo[0] === 'string' ? (M.looks || {})[s.camo[0]] : s.camo[2] && (M.looks || {})[o.look] ? RIME : s.camo[0]); if (cm) for (const k in cm) if (typeof cm[k] === 'string' && col[k]) col[k] = (typeof s.camo[0] === 'string' ? hueBlend : blend)(col[k], cm[k], ck); if (!col.belly) col.belly = col.light; if (!col.lid) col.lid = col.base; if (!col.blush) col.blush = '#ee9494'; for (const k in col) { const u = 'c' + k[0].toUpperCase() + k.slice(1); if (loc[u]) gl.uniform3fv(loc[u], hex(col[k])); } if (M.accents && M.accents.length) gl.uniform3fv(loc.P, M.accents.flatMap(k => hex(col[k])));
    const R = T.meta.ranges, ty = T.meta.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, sz = T.meta.wide ? 4 : 2, dr = k => { if (R[k]) gl.drawElements(gl.TRIANGLES, R[k][1], ty, R[k][0] * sz); }, N = o.shells === undefined ? 12 : o.shells;
    gl.disable(gl.BLEND); gl.uniform1f(loc.shell, 0); gl.uniform1f(loc.furOn, N ? o.fur || 92 : 0); gl.uniform1f(loc.furLen, o.len || .042); [0, 1, 2, 3, 4, 7].forEach(dr);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (let i = 1; i <= N; i++) { gl.uniform1f(loc.shell, i / N); dr(0); } gl.uniform1f(loc.shell, 0); gl.depthMask(false); if (s.sweat > .02 || s.tear > .02) dr(6); dr(5); gl.depthMask(true);
    return cv;
  }
  // ---------- жизнь: каждая величина позы — пружина, состояние задаёт только цели ----------
  const MOOD = {
    idle: {},
    think: { ...hand('R', .14, .92, .61, [-.1, .75, -.6], [.7, -.8, .3], .85, 22), ...hand('L', .60, .47, .20, [-1, 0, -.1], [1, .1, -.5], 0, -14), brow: .5, browT: -7, mouth: .25, wide: .085, mx: .03, lid: 1, hdZ: 7, gx: .6, gy: .7 },
    happy: { ...both(1.0, 1.27, .26, [0, .15, 1], [.7, -.8, .35], 0, -8), open: .9, mouth: 1, wide: .172, cheek: .8, low: .32, brow: .7, eL: 6, eR: 6, tint: [1.03, 1, 1], pupil: .56 },
    hot: { ...hand('R', .84, 1.12, .42, [-.9, .1, -.35], [.6, -.8, .1], 0, 0), ...hand('L', .72, .38, .10), open: .5, mouth: .2, wide: .112, lid: .66, lidT: -.10, brow: .15, browT: 9, cheek: .1, blush: 1.25, sweat: 1, hdX: 5, eL: -14, eR: -14, tint: [1.30, .84, .78], pupil: .44 },
    cold: { ...both(.135, .74, .66, [-1, .1, -.1], [1, -.6, .2], 0, 10), chX: 5, hdX: 6, open: .16, mouth: -.35, wide: .10, brow: .35, browT: 14, lid: .88, cheek: 0, blush: .1, eL: -18, eR: -18, sy: .965, sx: 1.02, tint: [.78, .92, 1.22], pupil: .42 },
    sad: { ...both(.69, .38, .12), chX: 6, hdX: 11, mouth: -1.15, wide: .105, tear: 1, brow: .35, browT: 24, lid: .66, lidT: -.24, eL: -58, eR: -58, sy: .97, gy: -.35, cheek: 0, blush: .12, tail: -8, tint: [.95, .97, 1.03], pupil: .58 },
    sleepy: { ...both(.68, .38, .14), chX: 5, hdX: 10, hdZ: 8, lid: 0, mouth: .5, wide: .07, open: .10, eL: -20, eR: -20, brow: .1, gy: -.2, sy: .98 },
  };
  // У каждого — своя стойка (rest) и свои поправки к настроениям: лапы у всех разной длины
  const KIND = {
    badger: {},
    penguin: { rest: { ...both(.62, .50, .24, [-.70, .05, -.70]) }, think: { ...hand('L', .72, .36, .12, [-1, 0, -.1]) }, happy: { ...both(1.02, 1.18, .16, [0, .15, 1], [.6, -.8, .2], 0, 0), lid: 0, arch: 1, open: 1 }, hot: { ...hand('L', .80, .32, .08) }, cold: { ...both(.86, .62, .22, [-.6, 0, -.8], [.7, -.6, -.2], 0, 0), open: .75, mouth: 1, cheek: .9, blush: .5, chX: 0, hdX: -3, low: .2, browT: 0, brow: .6, sy: 1, sx: 1 }, sad: { ...both(.66, .30, .22, [-1, .1, -.3]), hdX: 8 }, sleepy: { ...both(.72, .28, .12) } },
    owl: { rest: { ...both(.56, .45, .29, [-.85, 0, -.50], [1, 0, -.1]), browT: 4, brow: .5 }, think: { ...hand('L', .72, .35, .06, [-1, 0, -.1]) }, happy: { ...both(1.08, 1.30, .10, [0, .15, 1], [.6, -.8, .1], 0, -4), browT: 12, brow: 1, open: 1 }, hot: { ...hand('L', .78, .36, .02) }, cold: { ...both(.18, .72, .60, [-1, .1, -.1], [1, -.6, .2], 0, 10), open: .1, browT: 18, sx: 1.055, sy: .975 }, sad: { ...both(.70, .30, .08), browT: 24, eL: -46, eR: -46 }, sleepy: { ...both(.72, .31, .04) } },
    toucan: { rest: { ...both(.56, .40, .10, [-.92, 0, -.38]) }, think: { ...hand('R', .20, .86, .60, [-.1, .6, -.8], [.7, -.8, .3], 0, 10), ...hand('L', .64, .32, -.02, [-1, 0, -.1]) }, happy: { ...both(1.04, 1.16, -.10, [0, .15, 1], [.6, -.8, 0], 0, -4), open: 1.05, hat: .6 }, hot: { ...hand('R', .74, .98, .34, [-.9, .1, -.35], [.6, -.8, .1], 0, 0), ...hand('L', .70, .34, -.02) }, cold: { ...both(.13, .70, .56, [-1, .1, -.1], [1, -.6, .2], 0, 10), open: .08 }, sad: { ...both(.62, .30, .04), hdX: 9 }, sleepy: { ...both(.64, .29, 0), hdX: 7 } },
    cham: { rest: { ...both(.44, .42, .24, [-.9, 0, -.45], [.9, -.3, -.3]), lid: .54, low: .10, mouth: .8 }, think: { ...hand('R', .16, .98, .56, [-.1, .75, -.6], [.7, -.8, .3], .85, 16), ...hand('L', .40, .50, .30, [-1, 0, -.1], [1, .1, -.5]), lid: .9 }, happy: { ...both(.86, 1.10, .22, [0, .15, 1], [.7, -.8, .3], 0, -6), lid: 1, low: .1, open: .85 }, hot: { fan: 1, ...hand('R', .74, 1.02, .42, [-.9, .1, -.35], [.6, -.8, .1], 0, 0), ...hand('L', .52, .36, .10) }, cold: { ...both(-.02, .74, .42, [-.8, 0, -.7], [1, -.5, .3], 0, 20), lid: .9 }, sad: { ...both(.44, .34, .12) }, sleepy: { ...both(.46, .34, .12), lid: 0 } },
    crab: { rest: { ...both(.90, .55, .33, [-.75, 0, -.7], [.5, .85, -.1], 0, 0), clL: 15, clR: 15, wide: .165 }, think: { ...hand('R', .52, .58, .60, [-.2, .5, -.8], [.8, -.4, .3], 0, 10), ...hand('L', .92, .55, .30, [-.75, 0, -.7], [.5, .85, -.1], 0, 0) }, happy: { ...both(.98, 1.06, .20, [-.15, .1, -1], [.8, -.6, .1], 0, 0), clL: 14, clR: 14 }, hot: { ...hand('R', .98, .92, .34, [-.7, .1, -.7], [.8, -.6, .1], 0, 0), ...hand('L', .92, .55, .28, [-.75, 0, -.7], [.5, .85, -.1], 0, 0) }, cold: { ...both(.42, .56, .64, [-.3, -.2, -.9], [.9, .3, .1], 0, 0), clL: 2, clR: 2, eL: -14, eR: -14 }, sad: { ...both(.91, .50, .32, [-.75, 0, -.7], [.5, .85, -.1], 0, 0), clL: 0, clR: 0, eL: -40, eR: -40 }, sleepy: { ...both(.91, .50, .32, [-.75, 0, -.7], [.5, .85, -.1], 0, 0), eL: -26, eR: -26 } },
    dragon: { rest: { ...both(.49, .45, .36, [-.72, 0, -.7], [.9, -.3, -.2]), wing: -6 }, think: { ...hand('L', .52, .47, .24, [-1, 0, -.1], [1, .1, -.5], 0, -14) }, happy: { ...both(.92, 1.20, .26, [0, .15, 1], [.7, -.8, .35], 0, -8), wing: 14, wtip: 8 }, hot: { ...hand('R', .82, 1.08, .42, [-.9, .1, -.35], [.6, -.8, .1], 0, 0), ...hand('L', .62, .37, .12) }, cold: { ...both(.04, .72, .54, [-.8, 0, -.7], [1, -.5, .3], 0, 18), wing: -26, wtip: -20 }, sad: { ...both(.58, .34, .14), wing: -24, wtip: -14, eL: -30, eR: -30 }, sleepy: { ...both(.58, .34, .14), wing: -20, wtip: -10 } },
    shrimp: { rest: { ...both(.25, .66, .42, [-.6, .3, -.7], [.9, -.4, -.1], 0, 16) }, think: { ...hand('R', .06, .99, .52, [-.1, .7, -.6], [.7, -.8, .3], 0, 14) }, happy: { ...both(.54, 1.02, .34, [0, .15, 1], [.6, -.8, .1], 0, 0), antA: 4, antB: 5 }, hot: { ...hand('R', .50, 1.02, .40, [-.8, .1, -.4], [.6, -.8, .1], 0, 0), ...hand('L', .30, .60, .40), antB: 10 }, cold: { ...both(.03, .74, .46, [-.8, 0, -.7], [1, -.5, .3], 0, 24), antA: 8 }, sad: { ...both(.24, .56, .40, [-1, 0, -.3], [.9, -.4, -.1]), antA: 104, antB: -34 }, sleepy: { ...both(.24, .57, .40, [-1, 0, -.3], [.9, -.4, -.1]), antA: 78, antB: -20 } },
  };
  // Насколько размашисто лапы идут за прыжком: у кого они короткие или зажаты телом — меньше
  // Хамелеон краснеет на «горячо» и синеет на «холодно», дракон на холоде покрывается инеем
  const RIME = { base: '#eef7ff', dark: '#d3e6f3', light: '#f6fbff', belly: '#f6fbff', lid: '#eef7ff' };
  const ICE = { base: '#9fd3ea', dark: '#6fb0d2', light: '#e4f5fc', belly: '#dff1fa', lid: '#b4def0', claw: '#9fd3ea', blush: '#e58fa6' };
  // Цвет от «горячо» и «холодно». Купленный облик не перекрашивается, а бледнеет, как от инея (RIME)
  const CAMO = { cham: { hot: 'lava', cold: 'ocean' }, dragon: { cold: { ...ICE, base: '#a3bdd8', dark: '#c4d4e6', light: '#dfeaf4', belly: '#eaf2f8', lid: '#b9cde0', web: '#c9d9ea', spike: '#86a8cb', brow: '#5f80a4', claw: '#4f6680' } }, crab: { hot: { base: '#b3261a', dark: '#8f1a12', lid: '#c23a2a', claw: '#b3261a' }, cold: ICE }, shrimp: { cold: { ...ICE, base: '#c3d3dd', dark: '#93b3c6', lid: '#cfdde6' } } };
  const SWING = { shrimp: .12, crab: .22, cham: .8 };
  const BASE = pose({}), KEYS = Object.keys(BASE).filter(k => k !== 'tint' && k !== 'x' && k !== 'y' && k !== 'yaw' && k !== 'roll' && k !== 'tong' && k !== 'flip' && k !== 'br'), FAST = { gx: 26, gy: 26, lid: 30, low: 22, open: 24, mouth: 18, wide: 18, brow: 18, browT: 16, pupil: 14, cheek: 16, blush: 5, sweat: 5, tear: 5, hdX: 9.5, hdY: 9.5, hdZ: 8, chX: 9, chY: 9, chZ: 9, sx: 22, sy: 22, tail: 12, tip: 9, eL: 22, eR: 22 }, SOFT = { sx: .34, sy: .34, eL: .3, eR: .3, tip: .35, tail: .5 };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a), 0, 1), io = p => p * p * (3 - 2 * p), rnd = (a, b) => a + Math.random() * (b - a);
  // Прыжок: присел — взлетел по параболе — приземлился. Высота в долях роста
  const jump = (t, t0, air, h) => { const p = (t - t0) / air; return p <= 0 || p >= 1 ? 0 : 4 * h * p * (1 - p); };
  const up = (h, air) => ({ d: .24 + air + .30, f(t, C, G) { const a = .24; if (t < a) { C.sy = 1 - .17 * io(seg(t, 0, .2)); C.sx = 1 + .09 * io(seg(t, 0, .2)); C.hz = -.10; C.hdX = 6; } G.y = jump(t, a, air, h); if (t >= a && t < a + air) { const v = 1 - 2 * (t - a) / air; C.sy = 1 + .09 * Math.abs(v); C.sx = 1 - .05 * Math.abs(v); C.hx = .12; C.hy = v > 0 ? .10 : .30; C.legs = 22 * v; C.hdX = -7 * v; } else if (t >= a + air) { C.sy = 1 - .15 * (1 - seg(t, a + air, a + air + .24)); C.sx = 1 + .08 * (1 - seg(t, a + air, a + air + .24)); } } });
  const io2 = (t, a, b, c, d) => io(seg(t, a, b)) * (1 - io(seg(t, c, d)));
  const ACT = {
    hop: up(.20, .36),
    flip: { d: 1.42, f(t, C, G) { const a = .30, air = .74; if (t < a) { const p = io(seg(t, 0, .24)); C.sy = 1 - .22 * p; C.sx = 1 + .11 * p; C.hz = -.42 * p; C.hy = .08 * p; C.hdX = 8 * p; } G.y = jump(t, a, air, .92); const q = seg(t, a + .03, a + air - .03); G.flip = -360 * (q < .5 ? 2 * q * q * .8 + q * .2 : 1 - (2 * (1 - q) * (1 - q) * .8 + (1 - q) * .2)); if (t >= a && t < a + air) { const tuck = Math.sin(q * Math.PI); C.legs = 46 * tuck; C.hz = .34 * tuck; C.hx = .10; C.hy = .10 * tuck + .22 * (1 - tuck); C.hdX = 10 * tuck; C.sy = 1 + .08 * (1 - tuck); } else if (t >= a + air) { const p = 1 - seg(t, a + air, a + air + .3); C.sy = 1 - .20 * p; C.sx = 1 + .10 * p; } } },
    win: { d: 2.5, f(t, C, G) { G.y = jump(t, .2, .42, .34) + jump(t, .74, .42, .34) + jump(t, 1.34, .62, .62); G.yaw = 360 * io(seg(t, 1.38, 1.92)); const land = Math.max(...[[0, .2], [.62, .74], [1.16, 1.34], [1.96, 2.2]].map(q => t >= q[0] && t < q[1] ? Math.sin(seg(t, q[0], q[1]) * Math.PI) : 0)); C.sy = 1 - .17 * land + (G.y > .03 ? .06 : 0); C.sx = 1 + .09 * land; C.hy = land ? -.34 * land : .05 + .08 * Math.sin(t * 14); C.hx = -.04 * land; C.chZ = 7 * Math.sin(t * 5.8); C.hdZ = -6 * Math.sin(t * 5.8); } },
    wave: { d: 1.9, f(t, C, G, a) { const w = io(seg(t, 0, .25)) * (1 - io(seg(t, 1.55, 1.9))); const H = Object.assign({}, MOOD.happy, KIND[a.kind].happy); C.set = { ...HK.reduce((o, k) => (o['R' + k] = H['R' + k], o), {}), RX: H.RX + .09 * Math.sin(t * 12), RY: H.RY + .04 - .05 * Math.abs(Math.sin(t * 12)), clR: 10 + 14 * Math.sin(t * 12), open: .55, mouth: 1, wide: .155, cheek: .8, low: .25, hdZ: -8, brow: .5 }; C.w = w; } },
    glasses: { d: 1.75, f(t, C) { const w = io(seg(t, 0, .34)) * (1 - io(seg(t, 1.3, 1.7))), push = Math.sin(seg(t, .55, .95) * Math.PI); C.set = { ...hand('R', .50, 1.205 + .035 * push, .60, [-.45, .35, -.8], [.9, -.6, .5], 1, 10), hdX: 12 - 10 * push, lid: .74 - .25 * push, brow: .3 + .5 * push, mouth: .9, hdZ: 4 }; C.w = w; } },
    // Рык и сон — ответы на касания (js/pets.js)
    roar: { d: 1.5, f(t, C, G) { const p = io(seg(t, 0, .3)) * (1 - io(seg(t, .3, .42))), b = io2(t, .32, .42, 1.0, 1.35); C.sy = 1 - .10 * p + .07 * b; C.sx = 1 + .06 * p - .02 * b; C.hdX = 9 * p - 8 * b; C.set = { ...both(.98, .86, .20, [-.2, .2, -1], [.8, -.6, .1], 0, 0), open: 1, mouth: .6, brow: .8, browT: -10, lid: 1 }; C.w = b; C.hdY = 3 * Math.sin(t * 46) * b; C.wing = 24 * b; } },
    nod: { d: 2.9, f(t, C) { const s = t < 1.35 ? t / 1.2 : t < 1.75 ? 0 : (t - 1.75) / 1.1; C.hdX = 16 * Math.min(1, s * s); C.hdZ = 6 * Math.min(1, s); } },
    look: { d: 2.2, f(t, C) { const s = t < 1.05 ? -1 : 1, w = 1 - io(seg(t, 1.9, 2.2)); C.gaze = [s * 1, .1]; C.chY = s * 13 * w; C.hdZ = s * 4 * w; } },
    lose: { d: 2.2, f(t, C) { const p = Math.sin(seg(t, .1, 1.1) * Math.PI); C.sy = 1 - .07 * p; C.hdX = 8 * p; C.hdY = 13 * Math.sin(seg(t, .9, 2.1) * Math.PI * 3) * (1 - seg(t, 1.7, 2.2)); } },
  };
  // Свой трюк каждого. set — куда ведёт w, G — весь питомец целиком
  const OWN = {
    badger: { own: ACT.glasses },
    owl: { own: { d: 2.3, f(t, C) { const w = io2(t, 0, .34, 1.15, 1.5), push = Math.sin(seg(t, .5, .9) * Math.PI); C.set = { ...hand('R', .56, 1.185 + .03 * push, .52, [-.5, .4, -.75], [.9, -.6, .4], 1, 4), lid: .8 - .25 * push, brow: .6 + .5 * push }; C.w = w; C.hdZ = 13 * Math.sin(seg(t, 0, 1.1) * Math.PI) - 24 * Math.sin(seg(t, 1.15, 2.3) * Math.PI); } } },
    toucan: { own: { d: 2.0, f(t, C) { const w = io2(t, 0, .34, 1.45, 1.9), up = Math.sin(seg(t, .45, 1.45) * Math.PI); C.set = { ...hand('L', .62, 1.52 + .20 * up, .06, [-.5, .5, -.7], [.8, -.5, -.2], 1, 14), open: .45 * up, hdX: 11 * up, lid: .9 - .5 * up }; C.w = w; C.hat = 2.1 * up; C.hatR = 13 * up; } } },
    penguin: { own: { d: 1.9, f(t, C) { const w = io2(t, 0, .22, 1.35, 1.7); C.set = { ...hand('R', .56, 1.40, .30, [-.55, -.5, .1], [1, -.1, -.1], 1, 14), hdX: -5, open: 0, brow: .8, browT: -4, sy: 1.035, cheek: .8 }; C.w = w; C.chX = -4 * w; } } },
    cham: { own: { d: 2.6, f(t, C, G) { const s = io(seg(t, .30, .42)) * (1 - io(seg(t, .62, .86))); C.set = { open: .62, lid: 1, mouth: .3, wide: .10, hdX: -6, ...both(.60, .62, .22, [-.4, 0, -.9], [1, -.2, -.3]) }; C.w = io2(t, .05, .25, .95, 1.2); G.tong = .80 * s; G.yaw = 46 * io2(t, .02, .26, .92, 1.25); G.camo = [['ocean', 'berry', 'lemon', 'lava'][Math.min(3, Math.floor(seg(t, .5, 2.3) * 4))], Math.sin((seg(t, .5, 2.3) * 4 % 1) * Math.PI) * step1(t, .5, 2.3)]; C.hdZ = 6 * Math.sin(t * 7) * io2(t, .9, 1.1, 2.1, 2.5); } } },
    crab: { own: { d: 2.6, f(t, C, G) { const w = io2(t, 0, .25, 2.2, 2.55), s = Math.sin(t * 7.2), c = t * 14.4; C.set = { ...hand('R', .92, .98 + .16 * s, .34, [-.3, .1, -1], [.8, -.6, .1], 0, 0), ...hand('L', .92, .98 - .16 * s, .34, [-.3, .1, -1], [.8, -.6, .1], 0, 0), open: .5, mouth: 1, cheek: .6, clL: 14 + 22 * Math.sin(c), clR: 14 - 22 * Math.sin(c) }; C.w = w; G.x = .16 * Math.sin(t * 3.6) * w; G.y = .03 * Math.abs(Math.sin(t * 14)) * w; C.lg = 15 * Math.sin(t * 20) * w; C.chZ = 5 * s * w; } } },
    dragon: { own: { d: 3.0, f(t, C, G) { const w = io2(t, .12, .55, 2.2, 2.7), fl = Math.sin(t * 19); G.y = .34 * w + .03 * Math.sin(t * 6) * w; if (t < .3) { const p = Math.sin(seg(t, 0, .3) * Math.PI); C.sy = 1 - .13 * p; C.sx = 1 + .07 * p; } C.wing = (18 + 34 * fl) * w; C.wtip = 26 * Math.sin(t * 19 - 1.1) * w; C.legs = 14 * w; C.pitch = 7 * w; const b = io2(t, 1.0, 1.15, 1.75, 1.95); G.fire = b; C.set = { ...both(.66, .52, .22, [-1, 0, -.4], [.8, -.3, -.5]), open: 1 * b, mouth: .5, lid: 1 - .35 * b, brow: .5, browT: -9 }; C.w = Math.max(w, b); C.hdX = -9 * io2(t, .7, .98, 1.0, 1.1) + 5 * b; } } },
    shrimp: { own: { d: 2.4, f(t, C, G) { const j = seg(t, .22, 1.02); if (t < .22) C.sy = 1 - .15 * io(seg(t, 0, .2)); G.y = 4 * .62 * j * (1 - j); G.roll = 360 * io(j); const b = io2(t, 1.1, 1.2, 2.0, 2.3); G.bub = b; C.set = { hdX: -8, open: .1, mouth: .9, cheek: 1, low: .3 }; C.w = b; C.antA = -14 * Math.sin(t * 9) * b; if (j >= 1) C.sy = 1 - .13 * (1 - seg(t, 1.02, 1.26)); } } },
  };
  function step1(t, a, b) { return t >= a && t <= b ? 1 : 0; }
  function actor(kind, state) { return { kind, state: state || 'idle', t: 0, sp: {}, fx: { hot: 0, cold: 0, sleepy: 0 }, tint: [1, 1, 1], blinkAt: rnd(1, 3), bl: 9, gAt: 0, gx: 0, gy: 0, hz: 0, wag: 0, wagAt: 1, wagTo: 0, twAt: 2, act: null, fidget: rnd(3, 6), bp: 0, vy: 0, yy: 0, auto: true }; }
  const act = (a, name) => { const own = OWN[a.kind] || {}, A = own[name] || ACT[name]; if (A) a.act = { a: A, t: 0 }; };
  function live(a, dt) {
    let left = cl(dt, 0, .1); const out = a.p || (a.p = pose({ tint: [1, 1, 1] }));
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 120); left -= h; a.t += h; const T = a.t, st = MOOD[a.state] ? a.state : 'idle', M = a.md && a.mdOf === st ? a.md : (a.mdOf = st, a.md = Object.assign({}, (KIND[a.kind] || {}).rest, MOOD[st], (KIND[a.kind] || {})[st], st === 'idle' ? null : {})), calm = a.state === 'idle' || a.state === 'think';
      const C = { hx: 0, hy: 0, hz: 0, legs: 0, w: 0, set: null, gaze: null }, G = { y: 0, yaw: 0, flip: 0, x: 0, roll: 0, tong: 0, fire: 0, bub: 0, camo: null };
      if (a.act) { a.act.t += h; a.act.a.f(a.act.t, C, G, a); if (a.act.t >= a.act.a.d) a.act = null; }
      else if (a.auto && a.state === 'idle' && T > a.fidget) { a.fidget = T + rnd(4.5, 8); act(a, ['own', 'look', 'hop', 'own', 'wave'][Math.floor(Math.random() * 5)]); }
      if (T > a.gAt) { const c = Math.random() < .4; a.gx = c ? rnd(-.12, .12) : (Math.random() < .5 ? -1 : 1) * rnd(.35, .9); a.gy = c ? 0 : rnd(-.45, .5); a.hz = c ? 0 : rnd(-6, 6); a.gAt = T + rnd(1.2, 3.4); if (Math.random() < .5) a.blinkAt = Math.min(a.blinkAt, T); }
      if (T > a.blinkAt) { a.bl = 0; a.blinkAt = T + (Math.random() < .2 ? .28 : rnd(1.8, 5)); } a.bl += h;
      if (T > a.wagAt) { a.wagTo = T + rnd(1, 2.2); a.wagAt = a.wagTo + rnd(1.5, 4); } a.wag += (((T < a.wagTo && calm) || a.state === 'happy' ? 1 : .22) - a.wag) * (1 - Math.exp(-h / .2));
      a.bp += h / (a.state === 'hot' ? .55 : a.state === 'sleepy' ? 4.2 : a.state === 'happy' ? 1.5 : 3); const br = Math.sin(a.bp * 6.2832), gz = C.gaze || [a.gx * (calm ? 1 : .45), a.gy * (calm ? 1 : .45)];
      const vy = (G.y - a.yy) / h; a.yy = G.y; a.vy += (vy - a.vy) * (1 - Math.exp(-h / .05)); const drag = cl(-a.vy * .055, -.20, .24), sw = SWING[a.kind] || 1, cat = a.wag;
      const fly = a.fly || 0, beat = Math.sin(T * 9.4), bird = a.kind === 'owl' || a.kind === 'toucan';   // заставка: летит и машет
      for (const k of KEYS) {
        let to = M[k] === undefined ? BASE[k] : M[k]; if (C.set && C.set[k] !== undefined) to = mix(to, C.set[k], C.w);
        if (k === 'gx') to += gz[0]; else if (k === 'gy') to += gz[1]; else if (k === 'hdY') to += gz[0] * 17 + (C.hdY || 0); else if (k === 'hdX') to += -gz[1] * 9 + (C.hdX || 0) + (a.state === 'sleepy' ? 5 * br : 0) + (a.state === 'hot' ? 2.2 * br : 0); else if (k === 'hdZ') to += (calm ? a.hz : 0) + (C.hdZ || 0) + (a.state === 'happy' ? 6 * Math.sin(T * 5.2) : 0);
        else if (k === 'chY') to += gz[0] * 5 + (C.chY || 0); else if (k === 'chZ') to += (C.chZ || 0) + (a.state === 'happy' && !a.act ? 4.5 * Math.sin(T * 5.2 + .6) : 1.1 * Math.sin(T * .9)); else if (k === 'sx' || k === 'sy') to += (C[k] || 1) - 1 + (k === 'sy' ? .008 * br : 0);
        else if (k === 'RX' || k === 'LX') to += C.hx * sw; else if (k === 'RZ' || k === 'LZ') to += C.hz * sw + Math.min(.20, Math.abs((a.sp[k[0] + 'X'] || { v: 0 }).v) * .055) + (a.state === 'cold' && a.kind !== 'penguin' ? .012 * Math.sin(T * 13 + (k === 'RZ' ? 0 : 3.14)) : 0);
        else if (k === 'RY' || k === 'LY') to += (C.hy + drag) * sw + .008 * br + (a.state === 'happy' && !a.act ? .10 * Math.sin(T * 10.4 + (k === 'RY' ? .8 : 0)) : 0) + (a.state === 'cold' && a.kind === 'penguin' ? .16 * Math.sin(T * 9 + (k === 'RY' ? 0 : 3.14)) : a.state === 'cold' ? .035 * Math.sin(T * 13 + (k === 'RY' ? 0 : 3.14)) : 0);
        else if (k === 'RF' && a.state === 'hot') to += 30 * Math.sin(T * 13);
        else if (k === 'lL' || k === 'lR') to += -C.legs - 24 * fly;
        else if (k === 'tail') to += (15 * a.wag) * Math.sin(T * 9.5); else if (k === 'tip') to += (22 * a.wag) * Math.sin(T * 9.5 - .9);  else if (k === 'open' && a.state === 'hot') to += .12 * br; else if (k === 'open' && a.state === 'cold' && a.kind !== 'penguin') to += .07 * Math.sin(T * 44);
        else if (k === 'lid') { const b = a.bl; to = b < .07 ? 0 : b < .11 ? 0 : to; }
        else if (k === 'hat') to += (C.hat || 0) + cl(-a.vy * .30, 0, 1.6); else if (k === 'hatR') to += (C.hatR || 0);
        else if (k === 'wing') to += (C.wing || 0) + 4 * Math.sin(T * 2.1) + cl(a.vy * 6, -16, 22) + (a.state === 'happy' && !a.act ? 13 * Math.sin(T * 11) : 0); else if (k === 'wtip') to += (C.wtip || 0) + 5 * Math.sin(T * 2.1 - 1) + cl(-a.vy * 5, -20, 20) + (a.state === 'happy' && !a.act ? 12 * Math.sin(T * 11 - 1.1) : 0);
        else if (k === 'antA') to += (C.antA || 0) + 4 * Math.sin(T * 1.25) + cl(-a.vy * 5, -16, 24); else if (k === 'antB') to += 7 * Math.sin(T * 1.7 - 1.1) + cl(-a.vy * 9, -26, 4);
        else if (k === 'clL' || k === 'clR') to += a.act ? 0 : 5 * Math.max(0, Math.sin(T * (a.state === 'happy' ? 11 : 1.9) + (k === 'clL' ? 0 : 2))) * (a.state === 'happy' ? 3 : 1);
        else if (k === 'lgA') to += (C.lg || 0) + C.legs * .4 + 1.6 * cat * Math.sin(T * 9); else if (k === 'lgB') to -= (C.lg || 0) - C.legs * .4 + 1.6 * cat * Math.sin(T * 9);
        else if (k === 'chX') to += C.chX || 0; else if (k === 'pitch') to += C.pitch || 0; else if (k === 'curl') to += 10 * Math.sin(T * 1.1);
        if (k === 'eL' || k === 'eR') { to += drag * -60; }
        if (fly && bird && (k === 'RY' || k === 'LY')) to += (.02 + .34 * beat) * fly; else if (fly && k === 'wing') to += 34 * beat * fly; else if (fly && k === 'wtip') to += 26 * Math.sin(T * 9.4 - 1.1) * fly;
        const s = a.sp[k] || (a.sp[k] = { x: to, v: 0 }), w = FAST[k] || 14, z = SOFT[k] || .62, w2 = k === 'lid' && a.bl < .11 ? 60 : w; s.v += (w2 * w2 * (to - s.x) - 2 * z * w2 * s.v) * h; s.x += s.v * h; out[k] = s.x;
      }
      for (const k in a.fx) a.fx[k] += ((a.state === k ? 1 : 0) - a.fx[k]) * (1 - Math.exp(-h / .3));
      if (T > a.twAt) { a.twAt = T + rnd(1.6, 5); const e = a.sp[Math.random() < .5 ? 'eL' : 'eR']; e.v += 420; }
      const tn = M.tint || BASE.tint; for (let i = 0; i < 3; i++) a.tint[i] += (tn[i] - a.tint[i]) * (1 - Math.exp(-h / .22));
      out.y = G.y; out.yaw = G.yaw; out.flip = G.flip; out.roll = G.roll; out.tong = G.tong; out.camo = G.camo || (CAMO[a.kind] && (a.fx.hot > .02 && CAMO[a.kind].hot ? [CAMO[a.kind].hot, a.fx.hot * .85, a.kind === 'crab' ? 1e-4 : .5] : a.fx.cold > .02 && CAMO[a.kind].cold ? [CAMO[a.kind].cold, a.fx.cold * (a.kind === 'dragon' ? .8 : a.kind === 'cham' ? .85 : 1), CAMO[a.kind].cold === 'ocean' ? .5 : .42] : null)) || null; a.fire = G.fire; a.bub = G.bub; out.br = br; out.x = G.x + (a.state === 'cold' && a.kind !== 'penguin' ? .008 * Math.sin(T * 58) : 0); out.open = Math.max(0, out.open); out.time = T;
    }
    out.tint = a.tint; return out;
  }
  // Вокруг питомца: пар, снежинки, «z». x, y — точка у ступней, w — рост на экране
  // own — только от трюка (огонь, пузыри): остальное в игре рисуют частицы страницы. px — размер кадра
  function fx(g, a, x, y, w, own, px) {
    const T = a.t; g.save(); g.lineCap = 'round';
    if (!own && a.fx.hot > .02) for (let i = 0; i < 4; i++) { const p = (T * .55 + i / 4) % 1, xx = x + (i - 1.5) * w * .17, yy = y - w * (.97 + p * .20); g.globalAlpha = a.fx.hot * Math.sin(p * Math.PI) * .8; g.strokeStyle = '#ffe3d6'; g.lineWidth = w * .016; g.beginPath(); for (let j = 0; j <= 8; j++) g.lineTo(xx + Math.sin(j * .9 + T * 4 + i) * w * .014, yy - j * w * .012); g.stroke(); }
    if (!own && a.fx.cold > .02) { for (let i = 0; i < 9; i++) { const p = (T * .22 + i * .137) % 1, s = i & 1 ? 1 : -1, xx = x + s * w * (.36 + (i % 3) * .07) + Math.sin(T * 1.6 + i) * w * .02, yy = y - w * (1.12 - p * .95), r = w * (.016 + (i % 3) * .007); g.globalAlpha = a.fx.cold * Math.sin(p * Math.PI); g.strokeStyle = '#eaf6ff'; g.lineWidth = w * .006; g.save(); g.translate(xx, yy); g.rotate(T * .8 + i); for (let j = 0; j < 3; j++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(r * .55, -r * .3); g.lineTo(r * .75, 0); g.lineTo(r * .55, r * .3); g.stroke(); } g.restore(); }
      const p = (T * .75) % 1; g.globalAlpha = a.fx.cold * Math.sin(p * Math.PI) * .5; g.fillStyle = '#f2f9ff'; [[0, 0, 1], [.05, -.02, .8], [.09, .015, .6]].forEach(q => { g.beginPath(); g.arc(x + w * (.06 + p * .16 + q[0]), y - w * (.445 + p * .03 - q[1]), w * (.015 + p * .035) * q[2], 0, 7); g.fill(); }); }
    const S = a.p && a.p.spot || {}, P = px || (cv ? cv.width : 0);
    if (a.fire > .02 && S.mouth) { const [mx, my] = [S.mouth[0] * P, S.mouth[1] * P]; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const p = (T * 1.9 + i / 16) % 1, r = w * (.012 + .085 * p), xx = mx + Math.sin(i * 7.3 + T * 5) * w * .05 * p, yy = my + w * (.02 + .30 * p), q = g.createRadialGradient(xx, yy, 0, xx, yy, r); q.addColorStop(0, p < .35 ? 'rgba(255,240,170,.95)' : 'rgba(255,170,50,.8)'); q.addColorStop(1, 'rgba(255,60,10,0)'); g.globalAlpha = a.fire * (1 - p) * .9; g.fillStyle = q; g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    if ((a.bub > .02 || a.bubT > 0) && S.tube) { const [mx, my] = [S.tube[0] * P, S.tube[1] * P]; for (let i = 0; i < 7; i++) { const p = (T * .8 + i / 7) % 1, r = w * (.012 + .016 * ((i * 37) % 10) / 10) * (.5 + p), xx = mx + Math.sin(T * 3 + i * 2) * w * .03 * p + ((i % 3) - 1) * w * .03 * p, yy = my - w * .34 * p; g.globalAlpha = Math.max(a.bub, 0) * (1 - p * p); g.strokeStyle = '#dff6ff'; g.lineWidth = w * .005; g.fillStyle = 'rgba(190,235,255,.22)'; g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(xx - r * .35, yy - r * .4, r * .22, 0, 7); g.fill(); } }
    if (!own && a.fx.sleepy > .02) for (let i = 0; i < 3; i++) { const p = (T * .32 + i / 3) % 1; g.globalAlpha = a.fx.sleepy * Math.sin(p * Math.PI); g.fillStyle = '#dfe6ff'; g.font = '900 ' + w * (.06 + p * .07) + 'px Nunito, sans-serif'; g.fillText('z', x + w * (.24 + p * .16) + Math.sin(T * 2 + i * 2) * w * .015, y - w * (.86 + p * .3)); }
    g.restore();
  }
  return { attach, detach, open, fx, load, unpack, inflate, pose, skeleton, top, render, actor, act, live, MOOD, KIND, ACT, OWN, canvas: () => cv, CAM };
})();
if (typeof window !== 'undefined') window.Toy = Toy;
