/* Szene 5 (Scan) und 6 (Blättersturm): echte Blätter im Raum (WebGL) und der echten App-Oberfläche.
   Ablauf e 0..1: 0-.1 vorige Szene geht, .08-.52 Handlung, .52-.62 Text, .64-.92 echte App, danach steht alles */
import { klemm, misch, weich, ph, zf, PI, TAU, B, glWach } from './szenen.js';
const UZ={weg:[0,.1],akt:[.08,.52],text:[.52,.62],fen:[.64,.92]};
const SEITE=[40.25,229,331.5,469.1],HP=842/595;                       /* Seite im echten PDF-Viewer, im Maß des Handys 412 x 910 */
const ORDNER=[312.9,409.3,505.7,602,698.4].map((y)=>[76,y+55]);         /* Ordnersymbole der echten Liste */
const MARK={s_bio:[[.0885,.4288,.811,.0261],[.0885,.4586,.114,.0261]],s_mit:[[.0941176,.2019,.383193,.0308789],[.0941176,.286223,.433613,.0308789]]};  /* wie in der App, Deckkraft .45 */
const raus=(t,p=3)=>1-Math.pow(1-klemm(t),p),teil=(t,a,b)=>klemm((t-a)/(b-a)),im=(s,a,b)=>a.map((v,i)=>misch(v,b[i],s));

/* ---- Blätter im Raum: Bildpunkte als Maß, z zeigt zum Betrachter, z=0 ist genau die Leinwand ---- */
const lw=document.createElement('canvas');let gl=null,pr=null,un={},tex={},N=0,DI=1200;
const VS=`attribute vec2 a;uniform vec2 r,g;uniform vec3 o;uniform mat3 m;uniform vec4 b;uniform float d;uniform vec4 au;varying vec2 uv,tu;varying vec3 n,p;
vec3 f(vec2 t){vec2 q=t-.5;float s=dot(q,vec2(cos(b.z),sin(b.z)));float z=b.x*g.x*(s*s*4.-.5)+b.y*g.x*sin(t.x*3.14159)*sin(t.y*3.14159)*sin(q.x*5.+q.y*7.+b.w);return vec3(q.x*g.x,q.y*g.y,z);}
void main(){vec3 c=f(a),e1=f(a+vec2(.02,0.))-c,e2=f(a+vec2(0.,.02))-c;vec3 P=m*c+o;n=m*normalize(cross(e1,e2));p=P;uv=a;tu=au.xy+a*au.zw;
float k=(d-P.z)/d;gl_Position=vec4((P.x-r.x*.5)/(r.x*.5),-(P.y-r.y*.5)/(r.y*.5),1.02*k-.12,k);}`;
const FS=`precision highp float;varying vec2 uv,tu;uniform float ti,du;varying vec3 n,p;uniform sampler2D t;uniform float al,he,foto,naht,rad,d,eng;uniform vec3 mf;uniform vec2 g,r;uniform vec4 fok;uniform vec4 m1,m2;
float zu(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=abs(uv-.5)*g-g*.5+rad;float ab=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;float ka=rad>0.?1.-smoothstep(-.7,.7,ab):1.;if(ka<.01)discard;
vec3 N=normalize(n),V=normalize(vec3(r*.5,d)-p);float vorn=dot(N,V);float bias=fok.w>0.?min(4.5,abs(p.z-fok.z)*fok.w):0.;
vec3 c=vorn>=0.?texture2D(t,tu,bias).rgb:mix(vec3(.93,.915,.89),texture2D(t,tu,3.).rgb,.1);if(vorn<0.)N=-N;
if(m1.w>0.&&uv.x>m1.x&&uv.x<m1.x+m1.z*m1.w&&uv.y>m1.y&&uv.y<m1.y+.0261)c=mix(c,vec3(.992,.902,.541),.45);
if(m2.w>0.&&uv.x>m2.x&&uv.x<m2.x+m2.z*m2.w&&uv.y>m2.y&&uv.y<m2.y+.0261)c=mix(c,mf,.45);
float li=.5+.56*max(0.,dot(N,normalize(vec3(-.35,-.55,.8))));li=mix(1.,li,he);
if(uv.y>naht&&foto>0.){float fl=.7+.42*exp(-3.2*dot(uv-vec2(.25,.2),uv-vec2(.25,.2)));vec3 w=c*vec3(.97,.9,.78)*fl+(zu(floor(uv*g*1.3))-.5)*.05;c=mix(c,w,foto);}
vec2 ra=ti>=0.?vec2(9.):(.5-abs(uv-.5))*g;float tk=1.;if(ti>.5&&ti<1.5)c=vec3(.075,.073,.075);if(ti>1.){vec3 w=texture2D(t,tu).rgb;tk=ti<2.5?clamp(min(w.b-w.r,(w.g-w.r)*7.)*4.2,0.,1.):clamp((w.r-max(w.g,w.b))*3.2,0.,1.);c=ti<2.5?vec3(.64,.78,1.):vec3(1.,.5,.43);}c*=li*mix(1.,mix(.8,1.,smoothstep(0.,2.2,min(ra.x,ra.y))),he);if(fok.w>0.){float e=length((p.xy-fok.xy)/r.y)*eng;float dunkel=1.-smoothstep(.16,.95,e)*.93;c*=mix(vec3(1.),vec3(1.,.95,.86)*dunkel,he);}
c=mix(vec3(.055,.053,.055),c,du);
gl_FragColor=vec4(c,1.)*al*ka*tk;}`;
const EXTRA=[],NZ={};                                                        /* weitere Flächen (Karten, KI-Logo), vor unterlagenAn eintragen */
function glAn(){gl=lw.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  for(const n of['r','g','o','m','b','d','al','he','foto','naht','rad','fok','m1','m2','mf','eng','t','au','ti','du'])un[n]=gl.getUniformLocation(pr,n);
  const nx=14,ny=20,v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(i/nx,j/ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}N=ix.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');
  for(const n of['s_bio','s_mit','s_eng','s_mat','s_ges','s_che',...EXTRA]){const g=(n==='s_bio'||n[1]==='x'||n[0]==='h')&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?2048:EXTRA.includes(n)?512:1024,c=document.createElement('canvas');c.width=g;c.height=g;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(B[n].c,0,0,g,g);   /* Zweierpotenz für die Verkleinerungsstufen */
    tex[n]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL)}
/* Drehung: erst z, dann x, dann y (Spalten) */
function matrix([rx,ry,rz]){const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);return[c*e+d*b*f,a*f,-d*e+c*b*f,-c*f+d*b*e,a*e,d*f+c*b*e,d*a,-b,c*a]}
const punkt=(m,x,y,z=0)=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
const sicht=(o,x,y,z)=>{const k=DI/(DI-z);return[o.W/2+(x-o.W/2)*k,o.H/2+(y-o.H/2)*k]};
const ecke=(o,q,u,v)=>{const p=punkt(matrix(q.dreh),(u-.5)*q.b,(v-.5)*q.b*(q.hp||HP));return sicht(o,q.x+p[0],q.y+p[1],q.z+p[2])};
function anfang(o){DD=o.D;DI=Math.max(1100,o.H*1.5);if(!gl)return;if(lw.width!==o.W*o.D||lw.height!==o.H*o.D){lw.width=Math.round(o.W*o.D);lw.height=Math.round(o.H*o.D)}gl.viewport(0,0,lw.width,lw.height);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(un.r,o.W,o.H);gl.uniform1f(un.d,DI)}
/* q: {t, au:[Ausschnitt der Textur], ti:0 Ausschnitt ohne Rand, 1 dunkles Glas, 2 nur blaue, 3 nur rote Tinte, du:0 im Dunst .. 1 klar,
   x,y,z,b,dreh,bieg:[Rolle,Welle,Richtung,Phase],a,licht,foto,naht,rad,fok,mark} */
function blatt5(q){const a=q.a===undefined?1:q.a;if(a<=.004||!gl)return;gl.bindTexture(gl.TEXTURE_2D,tex[q.t]);gl.uniform2f(un.g,q.b,q.b*(q.hp||HP));gl.uniform1f(un.eng,q.eng||1);gl.uniform4fv(un.au,q.au||[0,0,1,1]);gl.uniform1f(un.ti,q.ti===undefined?-1:q.ti);gl.uniform1f(un.du,q.du===undefined?1:q.du);gl.uniform3fv(un.mf,q.t==='s_bio'?[.992,.902,.541]:[.976,.659,.831]);gl.uniform3f(un.o,q.x,q.y,q.z);gl.uniformMatrix3fv(un.m,false,matrix(q.dreh));gl.uniform4fv(un.b,q.bieg||[0,0,0,0]);
  gl.uniform1f(un.he,q.licht===undefined?1:q.licht);gl.uniform1f(un.foto,q.foto||0);gl.uniform1f(un.naht,q.naht===undefined?-1:q.naht);gl.uniform1f(un.rad,q.rad||0);gl.uniform4fv(un.fok,q.fok||[0,0,0,0]);
  const M=MARK[q.t],k=q.mark||[0,0];for(const i of[0,1])gl.uniform4f(un['m'+(i+1)],...(M?[M[i][0],M[i][1],M[i][2],k[i]]:[0,0,0,0]));
  gl.uniform1f(un.al,a);gl.drawElements(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,0)}
/* gefaltetes Blatt (Papierflieger): Dreiecke mit Lage M, Ort O, Breite b. Rückseite ist blankes Papier */
function netzAn(){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},p=NZ.p=gl.createProgram();NZ.ix=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);NZ.vb=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
  gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec3 P,n;attribute vec2 t;uniform vec2 r;uniform float d;varying vec3 p,N;varying vec2 u;void main(){p=P;N=n;u=t;float k=(d-P.z)/d;gl_Position=vec4((P.x-r.x*.5)/(r.x*.5),-(P.y-r.y*.5)/(r.y*.5),1.02*k-.12,k);}`));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 p,N;varying vec2 u;uniform vec2 r;uniform float d,al,he,dr;uniform sampler2D x;void main(){vec3 n=normalize(N),V=normalize(vec3(r*.5,d)-p);float v=dot(n,V);vec3 c=texture2D(x,(v>=0.?u:u)*vec2(1.,TV)).rgb;c=mix(vec3(1.),c,dr);if(v<0.){c=mix(vec3(.96,.95,.925),c,.07);n=-n;}float li=.62+.43*max(0.,dot(n,normalize(vec3(-.42,-.5,.76))));gl_FragColor=vec4(c*min(1.04,mix(1.,li,he)),1.)*al;}`.replace('TV',(1660/1988).toFixed(6))));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));NZ.b=gl.createBuffer();for(const n of['P','n','t'])NZ[n]=gl.getAttribLocation(p,n);for(const n of['r','d','al','he','dr'])NZ['u'+n]=gl.getUniformLocation(p,n)}
function netzMalen(L,M,O,b,a,he,dr=1){if(!gl||a<=0)return;if(!NZ.p)netzAn();const v=[];for(const t of L){const P=t.P.map((q)=>{const w=punkt(M,q[0]*b,q[1]*b,q[2]*b);return[w[0]+O[0],w[1]+O[1],w[2]+O[2]]}),e=P[1].map((x,i)=>x-P[0][i]),f=P[2].map((x,i)=>x-P[0][i]),u=t.uv,s=Math.sign((u[1][0]-u[0][0])*(u[2][1]-u[0][1])-(u[1][1]-u[0][1])*(u[2][0]-u[0][0])),n=[(e[1]*f[2]-e[2]*f[1])*s,(e[2]*f[0]-e[0]*f[2])*s,(e[0]*f[1]-e[1]*f[0])*s];P.forEach((q,i)=>v.push(...q,...n,...u[i]))}
  const alt=gl.getAttribLocation(pr,'a');gl.useProgram(NZ.p);gl.bindTexture(gl.TEXTURE_2D,tex.kxl);gl.bindBuffer(gl.ARRAY_BUFFER,NZ.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.disableVertexAttribArray(alt);[['P',3,0],['n',3,12],['t',2,24]].forEach(([n,k,w])=>{gl.enableVertexAttribArray(NZ[n]);gl.vertexAttribPointer(NZ[n],k,gl.FLOAT,false,32,w)});
  gl.uniform2f(NZ.ur,lw.width/devD(),lw.height/devD());gl.uniform1f(NZ.ud,DI);gl.uniform1f(NZ.ual,a);gl.uniform1f(NZ.uhe,he);gl.uniform1f(NZ.udr,dr);gl.enable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,v.length/8);gl.disable(gl.DEPTH_TEST);
  for(const n of['P','n','t'])gl.disableVertexAttribArray(NZ[n]);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,NZ.vb);gl.enableVertexAttribArray(alt);gl.vertexAttribPointer(alt,2,gl.FLOAT,false,0,0)}
let DD=1;const devD=()=>DD;
const auftragen=(g,o)=>{if(gl)g.drawImage(lw,0,0,o.W,o.H)};

/* ---- Handy: Platz und Aufbau ---- */
const hp=(o,x,y)=>[o.hx+(x-206)*o.hk,o.hy+(y-455)*o.hk];
const seitenort=(o)=>{const[x,y]=hp(o,SEITE[0]+SEITE[2]/2,SEITE[1]+SEITE[3]/2);return{x,y,z:0,b:SEITE[2]*o.hk}};
function handy(g,o,n,a,k=1,dy=0,glut=0){if(a<=0)return;g.save();g.globalAlpha=a;g.translate(o.hx,o.hy+dy);g.scale(o.hk*k,o.hk*k);if(glut>0){g.shadowColor=`rgba(212,160,80,${glut})`;g.shadowBlur=70*o.D}g.drawImage(B[n].c,-206,-455,412,910);g.restore()}
/* Teil eines zweiten Bildschirms aufdecken (Markierung, Notiz), Maße als Anteil der Seite */
function decke(g,o,n,[x,y,w,h],t){if(t<=0)return;const X=SEITE[0]+x*SEITE[2],Y=SEITE[1]+y*SEITE[3];g.save();g.translate(o.hx,o.hy);g.scale(o.hk,o.hk);g.translate(-206,-455);g.beginPath();g.rect(X-1,Y-1,(w*SEITE[2]+2)*t,h*SEITE[3]+2);g.clip();g.drawImage(B[n].c,0,0,412,910);g.restore();
  if(t<1){const px=X+w*SEITE[2]*t,[a,b]=hp(o,px,Y+h*SEITE[3]/2);spitze(g,a,b,h*SEITE[3]*o.hk*.9)}}
function spitze(g,x,y,r,a=1){r=Math.max(7,r);g.save();g.globalAlpha=a;const v=g.createRadialGradient(x,y,0,x,y,r*2.6);v.addColorStop(0,'rgba(255,246,222,.95)');v.addColorStop(.18,'rgba(232,186,104,.75)');v.addColorStop(1,'rgba(212,160,80,0)');g.fillStyle=v;g.beginPath();g.arc(x,y,r*2.6,0,TAU);g.fill();g.restore()}
const NOTIZ={hMit2:[.43,.69,.33,.04]};
/* das Handy entsteht um die liegende Seite herum */
function umDieSeite(g,o,f,leer){const a=ph(f,.1,.42);const k=misch(1.12,1,raus(teil(f,.1,.5))),[x,y]=[SEITE[0]-206,SEITE[1]-455].map((v)=>v*o.hk*k);
  g.save();g.beginPath();g.rect(-9,-9,o.W+18,o.H+18);g.roundRect(o.hx+x,o.hy+y,SEITE[2]*o.hk*k,SEITE[3]*o.hk*k,16*o.hk*k);g.clip('evenodd');   /* der Platz der Seite bleibt frei, bis das Blatt dort liegt */
  handy(g,o,leer,a,k,0,.28*Math.sin(klemm(f/.6)*PI));g.restore();return a}

/* ==== Szene 5, Scan: ein Blatt fällt auf den Tisch, der goldene Rahmen der App fängt es ein, das Licht macht ein sauberes PDF daraus ==== */
function scan(g,o,e){
  const{W,H,breit}=o,a=teil(e,...UZ.akt),tx=ph(e,...UZ.text),f=teil(e,...UZ.fen),T='s_mit';
  const mx=W/2,my=breit?H/2:H*.47,gross=Math.min(H*.86/HP,W*(breit?.4:.8)),lg=breit?1.04:.86,ziel=seitenort(o);
  const fall=teil(a,0,.36),s=raus(fall,2.6),glatt=weich(teil(a,.62,.84)),naht=ph(a,.78,1);
  const liegt=[.8,-.08,-.3],w=1-s;
  let q={t:T,x:mx-(breit?0:W*.035)+w*W*.32,y:misch(-H*.75,my+H*.03,s),z:misch(420,-gross*.16,s),b:misch(gross*lg,gross,glatt),dreh:[liegt[0]+w*2.7,liegt[1]-w*1.9,liegt[2]+w*2.2],bieg:[w*.22*Math.sin(fall*9),.035+w*.24,.7,fall*8]};
  q.x=misch(q.x,mx,glatt);q.y=misch(q.y,my,glatt);q.z*=1-glatt;q.dreh=q.dreh.map((v)=>v*(1-glatt));q.bieg=q.bieg.map((v,i)=>i<2?v*(1-glatt):v);
  /* mit dem Text rückt es auf den Platz, an dem es im Handy liegen wird */
  const mitText=breit?im(tx,[q.x,q.y,q.b],[o.hx,H/2,Math.min(gross*.94,W*.32)]):im(tx,[q.x,q.y,q.b],[W/2,(o.frei-26)/2,Math.min(gross,(o.frei-66)/HP)]),h=weich(teil(f,0,.42)),[x,y,b]=im(h,mitText,[ziel.x,ziel.y,ziel.b]);
  Object.assign(q,{x,y,b,foto:1,naht,licht:1-glatt*.999,rad:16*o.hk*Math.max(h,.35*glatt)});if(naht>=1)q.foto=0;
  /* Tisch im Lampenlicht */
  const tisch=ph(a,0,.3)*(1-ph(a,.6,.86));if(tisch>0){g.save();g.globalAlpha=tisch;g.translate(mx,my+gross*.18);g.scale(1,.5);const R=Math.max(gross*1.75,W*.34),v=g.createRadialGradient(-R*.12,-R*.2,0,0,0,R);v.addColorStop(0,'#4d3c27');v.addColorStop(.45,'#2b2219');v.addColorStop(1,'rgba(15,15,17,0)');g.fillStyle=v;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.restore()}
  umDieSeite(g,o,f,'hMit0');
  if(f<.56){anfang(o);q.a=ph(e,.07,.1)*(1-ph(f,.46,.56));blatt5(q);
    const sc=ph(fall,.45,1)*(1-glatt)*q.a;if(sc>0){g.save();g.globalAlpha=sc*.75;g.shadowColor='#000';g.shadowBlur=gross*.09*o.D;g.fillStyle='#000';g.beginPath();[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{const[X,Y]=ecke(o,q,u,v);const n=(1-s)*gross*.5+gross*.03;i?g.lineTo(X+n*.6,Y+n):g.moveTo(X+n*.6,Y+n)});g.fill();g.restore()}auftragen(g,o)}
  /* Rahmen: Farben, Punkte und Linie wie „Zuschnitt anpassen“ in der App */
  const ra=teil(a,.3,.6),weg=1-ph(a,.93,1)*1;if(ra>0&&weg>0){const E=[[0,0],[1,0],[1,1],[0,1]].map(([u,v],i)=>{const z=ecke(o,q,u,v),t=raus(teil(ra,i*.09,.66+i*.09),3.4),st=[[W*.5-Math.min(W*.46,H*.8),H*.06],[W*.5+Math.min(W*.46,H*.8),H*.06],[W*.5+Math.min(W*.46,H*.8),H*.94],[W*.5-Math.min(W*.46,H*.8),H*.94]][i];return[misch(st[0],z[0],t),misch(st[1],z[1],t)]});
    g.save();g.globalAlpha=ph(ra,0,.25)*weg;g.beginPath();E.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle='rgba(212,180,122,.12)';g.fill();const v=g.createLinearGradient(E[0][0],E[0][1],E[2][0],E[2][1]);v.addColorStop(0,'#B8924F');v.addColorStop(1,'#D4B47A');g.strokeStyle=v;g.lineWidth=2.4;g.lineJoin='round';const fest=Math.sin(teil(ra,.78,1)*PI);g.shadowColor='rgba(212,180,122,.9)';g.shadowBlur=(4+fest*34)*o.D;g.stroke();
    for(const[x,y]of E){g.beginPath();g.arc(x,y,(breit?14:11)+fest*4,0,TAU);g.fillStyle='#fff';g.shadowBlur=12*o.D;g.fill();g.shadowBlur=0;g.beginPath();g.arc(x,y,(breit?11:8.4)+fest*4,0,TAU);g.fillStyle='#B8924F';g.fill()}g.restore()}
  /* Lichtlinie des Scans */
  if(naht>0&&naht<1){const[x0,y0]=ecke(o,q,0,naht),[x1]=ecke(o,q,1,naht),an=Math.min(1,Math.sin(naht*PI)*4);g.save();g.globalAlpha=an;const v=g.createLinearGradient(0,y0-b*.26,0,y0);v.addColorStop(0,'rgba(226,170,80,0)');v.addColorStop(1,'rgba(226,170,80,.34)');g.fillStyle=v;g.fillRect(x0,y0-b*.26,x1-x0,b*.26);g.shadowColor='#E9B45A';g.shadowBlur=30*o.D;g.fillStyle='#FFF0CC';g.fillRect(x0-12,y0-1.5,x1-x0+24,3);g.restore()}
  if(f>.42){handy(g,o,'hMit0',ph(f,.42,.52));MARK.s_mit.forEach((m,i)=>decke(g,o,'hMit2',m,ph(f,.56+i*.14,.7+i*.14)));decke(g,o,'hMit2',NOTIZ.hMit2,ph(f,.86,1))}}

/* ==== Szene 6, Blättersturm: alle Blätter wirbeln durch den Raum, legen sich zu einem Stapel und fliegen in ihre Ordner ==== */
const SORTEN=['s_bio','s_che','s_eng','s_ges','s_mat','s_mit'],INS=[0,1,2,3,4,0];
function sturm(g,o,e){
  const{W,H,breit}=o,a=teil(e,...UZ.akt),tx=ph(e,...UZ.text),f=teil(e,...UZ.fen),n=breit?44:30,G=Math.min(W,H*1.3);
  const sx=misch(W/2,o.hx,tx),sy=breit?misch(H*.56,H*.54,tx):misch(H*.52,o.frei*.45,tx),sb=breit?Math.min(H*.5,W*.27):Math.min(W*.48,o.frei*.52);
  const pl=weich(teil(f,0,.24)),px5=misch(sx,o.hx,pl),py5=misch(sy,breit?H*.86:o.frei*.84,pl),pb=misch(sb,breit?o.hk*150:o.hk*130,pl);   /* mit dem Handy rückt der Stapel klein nach unten */
  /* Lichtkern im Wirbel */
  const kern=ph(a,.02,.3)*(1-ph(a,.62,1));if(kern>0){g.save();g.globalCompositeOperation='lighter';const v=g.createRadialGradient(W/2,H*.5,0,W/2,H*.5,G*.55);v.addColorStop(0,`rgba(226,170,86,${.3*kern})`);v.addColorStop(1,'rgba(226,170,86,0)');g.fillStyle=v;g.fillRect(0,0,W,H);g.restore()}
  const hz=ph(f,.0,.26);handy(g,o,'hOrdner',hz,misch(.94,1,raus(teil(f,0,.3))),(1-raus(teil(f,0,.3)))*H*.12);
  const treffer=[0,0,0,0,0],L=[];
  for(let i=0;i<n;i++){const z1=zf(i,3),z2=zf(i,5),z3=zf(i,7),z4=zf(i,11);
    const rein=raus(teil(a,z4*.14,.4+z4*.14),2.2),wi=i*2.39996+a*(5.2+z1*1.6)+(1-rein)*2.4,R=G*(.2+.36*z2)*misch(3.4,1,rein),hoch=(z3-.5)*H*1.25*(1-.25*a);
    let q={t:SORTEN[i%6],x:W/2+Math.cos(wi)*R,y:H*.5+hoch+Math.sin(wi*.7+i)*H*.05,z:Math.min(DI*.42,Math.sin(wi)*R*1.15-60),b:G*misch(.15,.21,z1),dreh:[Math.sin(wi*1.3+i)*.75-.15,-wi+PI/2+Math.sin(i+a*8)*.5,Math.sin(i*1.7+a*6)*.7],bieg:[.1*Math.sin(a*15+i),.13,z1*3,a*18+i*2],a:ph(rein,.04,.3)};
    q.dreh[1]=Math.atan2(Math.sin(q.dreh[1]),Math.cos(q.dreh[1]));
    /* Stapel: jedes Blatt landet mit eigenem kleinen Versatz */
    const j=n-1-i,ab=.5+i/n*.3,s=weich(teil(a,ab,ab+.2));
    if(s>0){const p={x:px5+(z1-.5)*pb*.07,y:py5-i*pb*.0042+(z2-.5)*pb*.03+pb*.09,z:i*pb*.0052,b:pb,dreh:[.78,.0,-.42+(z3-.5)*.17+(i===n-1?-.05:0)]};const bo=Math.sin(s*PI);
      q.x=misch(q.x,p.x,s);q.y=misch(q.y,p.y,s)-bo*H*.16;q.z=misch(q.z,p.z,s)+bo*120;q.b=misch(q.b,p.b,s);q.dreh=im(s,q.dreh,p.dreh);q.bieg=[misch(q.bieg[0],.0,s),misch(q.bieg[1],.012,s),q.bieg[2],q.bieg[3]];q.licht=1}
    /* in den Ordner: das oberste zuerst */
    const los=.24+j/n*.46,t=teil(f,los,los+.24);if(t>0){const k=INS[i%6],[zx,zy]=hp(o,...ORDNER[k]),u=weich(t),bo=Math.sin(u*PI);q.x=misch(q.x,zx,u)+bo*(z2-.5)*W*(breit?.16:.5);q.y=misch(q.y,zy,u)-bo*H*.2;q.z=misch(q.z,0,u)+bo*110;q.b=misch(q.b,17*o.hk,u);q.dreh=[misch(q.dreh[0],0,u)+bo*.6,bo*(z1-.5)*2.6,misch(q.dreh[2],0,u)+bo*(z3-.5)*2];q.bieg=[bo*.14,bo*.1,1,t*9];q.a=1-ph(t,.88,1);const tr=Math.sin(teil(f,los+.17,los+.3)*PI);treffer[k]=Math.max(treffer[k],tr)}
    q.i=i;q.liegt=s>0;L.push(q)}
  /* im Wirbel zählt die Tiefe, am Stapel die Reihenfolge der Blätter */
  anfang(o);const al=ph(e,.07,.1);for(const q of L)q.a*=al;const frei=L.filter((q)=>!q.liegt).sort((p,q)=>p.z-q.z);if(gl)gl.enable(gl.DEPTH_TEST);frei.forEach(blatt5);if(gl)gl.disable(gl.DEPTH_TEST);L.filter((q)=>q.liegt).forEach(blatt5);
  /* Ordner leuchten auf, wenn ein Blatt ankommt */
  g.save();g.translate(o.hx,o.hy);g.scale(o.hk,o.hk);g.translate(-206,-455);treffer.forEach((t,k)=>{if(t<=0)return;g.globalAlpha=t;g.strokeStyle='#D4B47A';g.lineWidth=1.6;g.shadowColor='rgba(212,170,95,.9)';g.shadowBlur=22*o.D;g.beginPath();g.roundRect(35,ORDNER[k][1]-42.2,342,84.4,16);g.stroke()});g.restore();
  auftragen(g,o)}

export const RAUM={netzMalen,EXTRA,HP,ORDNER,MARK,matrix,punkt,sicht,ecke,anfang,blatt5,auftragen,hp,handy,spitze,raus,teil,im,weit:()=>DI,tief:(an)=>{if(gl)gl[an?"enable":"disable"](gl.DEPTH_TEST)}},UNTERLAGEN={5:scan,6:sturm},unterlagenAn=()=>{glAn();glWach(lw,glAn)};
export{UZ};
