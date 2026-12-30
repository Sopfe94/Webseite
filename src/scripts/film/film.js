/* Scroll-Film der Funktionen-Seite: Ablauf, Übergänge und Bühne. Ort c 0..13 wächst mit dem Scrollen, je Szene 1 */
import { klemm, misch, weich, ph, feder, zf, GOLD, PI, TAU, MASS, B, schnitt, laden, tq, mal, klapp, lernen, zack, KONFETTI_ENDE, konfetti, AUSWAHL, DEHNUNG, FILM, szene, wach, glWach } from './szenen.js';
import { TZ } from './tagesziel.js';
import { KZ, FEN, kalenderRaum } from './kalender.js';
import { UNTERLAGEN, unterlagenAn, UZ } from './unterlagen.js';
import { assistentAn } from './assistent.js';
import './klausur.js';   /* trägt Szene 8 in UNTERLAGEN ein */
import { GOLDSZENE } from './gold.js';
const q$=(s)=>[...document.querySelectorAll(s)],sek=document.querySelector('.film3');
const lw=document.querySelector('#bild'),g=lw.getContext('2d'),gw=document.querySelector('#funken');
/* Im HTML stehen die Texte in der Reihenfolge der Szenen, der Film zählt sie nach data-n */
const texte=q$('.texte .txt').sort((a,b)=>a.dataset.n-b.dataset.n),tb=document.querySelector('.texte'),anf=document.querySelector('.anfang'),weg=q$('.weg3 i'),still=matchMedia('(prefers-reduced-motion: reduce)'),neben=matchMedia('(min-width:1000px),(min-width:600px) and (max-height:500px)');
let W=0,H=0,D=1,breit=false,T=[],ist=null,zeit=0,alt='',LOGO=null;
const NN=140,schau=new Map();
/* „Organisiere deine Unterlagen“ (Text 10) ist Szene 6 */
const FOLGE=[0,1,2,3,4,9,5,6,7,8],TI=(i)=>FOLGE[i],NR=(n)=>FOLGE.indexOf(n)+1;     /* Szene -> Text und Text -> Szene */
/* ---- Bühne: jede Szene hat ihren Platz (breit abwechselnd rechts und links, schmal über dem Text) ---- */
function platz(){
  const b=lw.parentElement;W=b.clientWidth;H=b.clientHeight;D=Math.min(2,devicePixelRatio||1);breit=neben.matches;
  for(const c of[lw,gw]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  const cw=Math.min(W,1180)-40;schau.clear();T=[{k:Math.min(W*.72,560,H)/LOGO.w,x:W/2,y:H*(breit?.29:.28),cx:LOGO.w/2,cy:LOGO.h/2}];
  FILM.forEach((z,i)=>{const f=breit?z.f:z.n,th=texte[TI(i)].offsetHeight+(W>=700?76:50),aw=breit?cw*.6:W-24,ah=breit?H-36:H-th+(z.voll?34:-26);
    const k=Math.min(aw/f[2],ah/f[3],breit?.96:1.5);T.push({k,x:breit?W/2+(TI(i)%2?-1:1)*cw*.2:W/2,y:breit?H/2:(z.voll?8+f[3]*k/2:ah/2+4),cx:f[0],cy:f[1]})});alt=''}
const auf=(c,t,d,dx=0,dy=0)=>c.setTransform(d*t.k,0,0,d*t.k,d*(t.x-t.cx*t.k+dx),d*(t.y-t.cy*t.k+dy));
const px=(t,x,y)=>[t.x+(x-t.cx)*t.k,t.y+(y-t.cy)*t.k];
const S=(i)=>FILM[i-1];
/* schmal: die Kamera fährt während der Handlung mit, damit das Wichtige über dem Text bleibt */
let ganz=0;
const K=(i,a)=>{const k=i&&!breit&&S(i).kam;let t=k?{...T[i],cy:T[i].cy+k[0]*ph(a,k[1],k[2])}:T[i];
  /* ganz: beim Entstehen ist das ganze Handy zu sehen, erst mit dem Text fährt die Kamera heran */
  if(i&&!breit&&ganz&&S(i).ganz){const k0=Math.min((H-44)/918,(W-40)/412);t={k:misch(t.k,k0,ganz),x:t.x,y:misch(t.y,H/2+8,ganz),cx:t.cx,cy:misch(t.cy,455,ganz)}}return t};
/* Momentaufnahme einer Szene in Bühnengröße, für Splitter und Funken */
function foto(name,mal2){let f=schau.get(name);if(!f){f={d:Math.min(D,1.5)};f.c=document.createElement('canvas');f.c.width=Math.round(W*f.d);f.c.height=Math.round(H*f.d);const c=f.c.getContext('2d');mal2(c,f.d);if(schau.size>5)schau.delete(schau.keys().next().value);schau.set(name,f)}return f}
const logo=(c,d,a=1)=>{c.save();auf(c,T[0],d);c.globalAlpha=a;c.drawImage(LOGO.c,0,0,LOGO.w,LOGO.h);c.restore()};
const fotoEnde=(i)=>i===0?foto('logo',(c,d)=>logo(c,d)):i===2?foto('tz',(c,d)=>{c.setTransform(d,0,0,d,0,0);TZ.zeichne(c,{...oZ(),D:d},1,3.1)}):foto('e'+i,(c,d)=>{if(i===8){c.setTransform(d,0,0,d,0,0);return UNTERLAGEN[8](c,{...o5(8),D:d},1)}auf(c,K(i,1),d);szene(c,S(i),i===2?.7:1)});
const rahmenNur=(i)=>S(i).voll&&i>1;
const fotoStart=(i)=>foto('s'+i,(c,d)=>{auf(c,T[i],d);rahmenNur(i)?mal(c,{s:B.rahmen,x:206,y:455}):szene(c,S(i),0)});

/* ---- Teile fliegen an ihren Platz ---- */
function zusammen(c,i,e,art){const z=S(i),l=z.t(0),n=l.length;
  if(z.voll)mal(c,{s:B.rahmen,x:206,y:455});if(e>.93&&z.voll)mal(c,{s:B[z.voll],x:206,y:455,a:ph(e,.93,1)});
  z.vor&&z.vor(c,0);
  if(art==='blaetter')for(let j=0;j<7;j++){const t=klemm((e-j*.06)/.5);if(t>0&&t<1){const w=(1-t)*(j%2?1:-1);mal(c,{s:B.seite,x:206+w*620+Math.sin(t*7+j)*70,y:455-(1-t)*780*zf(j,3)+Math.sin(t*9+j)*30,r:w*2.2+Math.sin(t*8)*.3,ry:(1-t)*5+j,k:misch(1.1,.96,t),a:Math.min(1,t*5)*(1-ph(t,.8,1))})}}
  l.forEach((p,j)=>{const a0=p.a===undefined?1:p.a;if(a0<=0)return;if(p.s.h>300&&!p.papier){const t=ph(e,.12,.5);return mal(c,{...p,a:t,k:misch(.86,1,t)})}const zu=zf(j,2),m={...p};let t;
    if(p.dom){t=klemm((e-.1-p.dom*.14)/.36);const s=feder(t);m.y-=(1-s)*620;m.rx=(1-weich(t))*2.6;m.a=a0*klemm(t*5);m.k=misch(1.5,1,s)}
    else if(p.papier){t=klemm((e-.42)/.4);m.a=weich(t);m.k=misch(1.12,1,weich(t))}
    else if(p.eck){t=klemm((e-.1-j*.03)/.55);const s=feder(t);m.x+=(p.x<206?-1:1)*(1-s)*640;m.y+=(p.y<455?-1:1)*(1-s)*420;m.r=(1-s)*4;m.a=klemm(t*5)}
    else if(art==='blasen'){t=klemm((e-.1-j*.1)/.4);const s=feder(t);m.k=misch(.1,1,s);m.y+=(1-s)*160;m.a=klemm(t*4)}
    else if(art==='perlen'){t=klemm((e-.02-j*.028)/.36);const s=weich(t),L=1000-j*4;m.x+=(1-s)*(L-p.x+206);m.y=misch(455+zack((t*2+j*.07)%1)*110,p.y,Math.pow(s,2.2));m.r=Math.sin(t*PI)*.25;m.k=misch(.7,1,s)+Math.sin(t*PI)*.12;m.a=klemm(t*8);m.glut=Math.sin(t*PI)*24}
    else{const w=Math.atan2(p.y-455,p.x-206)+(zu-.5)*1.7,weit=560+zf(j,4)*520,ab=zu*.42;t=klemm((e-ab)/.56);const s=feder(t);m.x+=Math.cos(w)*weit*(1-s);m.y+=Math.sin(w)*weit*(1-s)*1.05;m.r=(zf(j,5)-.5)*5*(1-s);m.ry=(1-weich(t))*(zf(j,6)-.5)*7;m.k=misch(.5+zf(j,7)*2,1,s);m.a=klemm(t*6);m.glut=Math.sin(klemm((t-.62)/.38)*PI)*26}
    mal(c,m)});
  /* kleiner Lichtring, wenn alles sitzt */
  const r=klemm((e-.8)/.2);if(z.voll&&r>0&&r<1){c.save();c.globalAlpha=Math.sin(r*PI)*.7;c.strokeStyle='#F0DDB4';c.lineWidth=3;c.shadowColor=GOLD;c.shadowBlur=30;c.beginPath();c.roundRect(-4,-4,420,918,70);c.stroke();c.restore()}}

/* ==== Splitter ==== */
function netzVon(x,y,w,h,saat){const r=w/h,n=r>2.5?[14,5]:r>1.1?[10,7]:[7,10],P=[],D3=[];for(let j=0;j<=n[1];j++)for(let i=0;i<=n[0];i++){const rand=i===0||j===0||i===n[0]||j===n[1],o=rand?0:.62;P.push([x+w*(i+(zf(i+j*31,saat)-.5)*o)/n[0],y+h*(j+(zf(i+j*31,saat+7)-.5)*o)/n[1]])}
  for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const a=P[j*(n[0]+1)+i],b=P[j*(n[0]+1)+i+1],c=P[(j+1)*(n[0]+1)+i],d=P[(j+1)*(n[0]+1)+i+1];(i+j)%2?D3.push([a,b,c],[b,d,c]):D3.push([a,b,d],[a,d,c])}
  return D3.map((t)=>{const m=[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3];return{m,t:t.map((p)=>[p[0]-m[0],p[1]-m[1]]),g:Math.sqrt(Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1])))}})}
const kasten=(i,ende=0)=>{const t=K(i,ende);if(i===0){const[a,b]=px(T[0],0,0);return[a,b,LOGO.w*T[0].k,LOGO.h*T[0].k]}const z=S(i),r=z.voll?[0,0,412,910]:i===2?[12,270,388,260]:i===7?[36,235,340,440]:[z.f[0]-z.f[2]/2,z.f[1]-z.f[3]/2,z.f[2],z.f[3]],[a,b]=px(t,r[0],r[1]);return[a,b,r[2]*t.k,r[3]*t.k]};
function stueck(c,f,d,dx){const x0=Math.min(d.t[0][0],d.t[1][0],d.t[2][0]),y0=Math.min(d.t[0][1],d.t[1][1],d.t[2][1]),w=Math.max(d.t[0][0],d.t[1][0],d.t[2][0])-x0,h=Math.max(d.t[0][1],d.t[1][1],d.t[2][1])-y0;
  let sx=(d.m[0]+x0)*f.d,sy=(d.m[1]+y0)*f.d,sw=w*f.d,sh=h*f.d,X=x0,Y=y0,BW=w,BH=h;                 /* nur was in der Aufnahme liegt (Safari malt sonst nichts) */
  if(sx<0){X-=sx/f.d;BW+=sx/f.d;sw+=sx;sx=0}if(sy<0){Y-=sy/f.d;BH+=sy/f.d;sh+=sy;sy=0}if(sx+sw>f.c.width){const u=sx+sw-f.c.width;sw-=u;BW-=u/f.d}if(sy+sh>f.c.height){const u=sy+sh-f.c.height;sh-=u;BH-=u/f.d}
  if(sw>1&&sh>1)c.drawImage(f.c,sx,sy,sw,sh,X,Y,BW,BH)}
const pfad=(c,t)=>{c.beginPath();c.moveTo(t[0][0],t[0][1]);c.lineTo(t[1][0],t[1][1]);c.lineTo(t[2][0],t[2][1]);c.closePath()};
const netze={};
function splitter(c,i,q,nurFallen){
  const key=[i,W,H].join(),n=netze[key]||(netze[key]={a:netzVon(...kasten(i,1),i+1),b:nurFallen?null:netzVon(...kasten(i+1),i+20)});const fa=fotoEnde(i),fb=nurFallen?null:fotoStart(i+1),m=i%4,G=Math.min(W,H);
  const A=T[i],Z=T[i+1],mx=(A.x+Z.x)/2,my=H*.48;
  const reihe2=[...Array(NN).keys()];
  for(const j of reihe2){const a=n.a[j],b=nurFallen?a:n.b[(j*37+11)%NN],z1=zf(j,11),z2=zf(j,12),z3=zf(j,13);
    const dx=a.m[0]-A.x,dy=a.m[1]-A.y,ab=(m===2?klemm((a.m[0]-A.x)/600+.5)*.4:Math.hypot(dx,dy)/G*.18+z1*.24),u=klemm((q-ab*.8)/(1-.34));
    if(u<=0){c.save();c.translate(a.m[0],a.m[1]);pfad(c,a.t);c.clip();stueck(c,fa,a);c.restore();continue}
    const w=Math.atan2(dy,dx)+(z1-.5)*.9,r=G*(.3+z2*.75);let x,y,s,al=1;
    if(nurFallen){const U=u;x=a.m[0]+Math.cos(w)*r*.8*U;y=a.m[1]+Math.sin(w)*r*.35*U+U*U*H*1.05;s=1+U*1.2*z3;al=1-ph(U,.7,1)}
    else{const e=weich(u),e1=1-Math.pow(1-u,2.4);let hx=a.m[0]+Math.cos(w)*r*1.1,hy=a.m[1]+Math.sin(w)*r*.8;
      if(m===1){const o=w+u*5;hx=mx+Math.cos(o)*r;hy=my+Math.sin(o)*r*.7}
      if(m===2){hx=mx+(z1-.5)*W*.5;hy=my+Math.sin(z2*6+u*8)*G*.4}
      if(m===3){hx=a.m[0]*.4+b.m[0]*.6+(z1-.5)*G*.5;hy=-G*(.05+z2*.35)}
      const o=1-e;x=o*misch(a.m[0],hx,e1)+e*misch(hx,b.m[0],e);y=o*misch(a.m[1],hy,e1)+e*misch(hy,b.m[1],e);s=1+Math.sin(u*PI)*(z3*z3*2.6)}
    const dreh=Math.sin(u*PI*.5),off=nurFallen?u:Math.sin(u*PI),rot=(z2-.5)*(nurFallen?7*u:9*off),kipp=Math.cos((nurFallen?u*9:off*(3+z1*7))*(z3>.5?1:-1)),gold=nurFallen?Math.min(1,u*4)*.5:ph(u,.02,.2)*(1-ph(u,.72,.98));
    const g1=a.g,g2=b.g,gr=misch(g1,g2,weich(u)),erst=nurFallen||u<.5,d=erst?a:b,k=s*gr/d.g,f=erst?fa:fb;
    c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(rot);c.scale(k*(Math.abs(kipp)<.06?.06:kipp),k);pfad(c,d.t);c.save();c.clip();const bild=nurFallen?1:erst?1-ph(u,.3,.5):ph(u,.5,.75);if(bild>0){c.globalAlpha=al*bild;stueck(c,f,d)}c.restore();
    if(gold>0){const hell=.5+.5*Math.abs(kipp);c.globalAlpha=al*gold*(.35+z1*.5);c.fillStyle=`rgb(${Math.round(150+90*hell)},${Math.round(112+92*hell)},${Math.round(58+80*hell)})`;c.fill();c.globalAlpha=al*gold;c.strokeStyle='#FFF0CC';c.lineWidth=1/k;c.stroke()}c.restore()}
}
function blitz(c,x,y,q,gr){if(q<=0||q>=1)return;c.save();c.globalCompositeOperation='lighter';const r=gr*(.2+q*1.1),h=c.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,`rgba(255,232,186,${(.75*(1-q)).toFixed(3)})`);h.addColorStop(.35,`rgba(212,160,80,${(.28*(1-q)).toFixed(3)})`);h.addColorStop(1,'rgba(212,160,80,0)');c.fillStyle=h;c.fillRect(0,0,W,H);c.strokeStyle=`rgba(255,235,196,${(1-q).toFixed(3)})`;c.lineWidth=2.5*(1-q)+.4;c.beginPath();c.arc(x,y,gr*q*1.1,0,TAU);c.stroke();c.restore()}
const roh=(c)=>c.setTransform(D,0,0,D,0,0);
/* Karte löst sich aus dem Handy, wächst und wendet sich zur Frage (Szene 1 zu 2) */
function karteHeraus(q){const e=weich(klemm(q/.9)),f=foto('ohne',(c,d)=>{auf(c,T[1],d);szene(c,S(1),1,true)});g.save();roh(g);g.globalAlpha=1-ph(q,.05,.6);g.drawImage(f.c,0,ph(q,0,.7)*H*.16,W,H);g.restore();
  const[ax,ay]=px(T[1],206,55+365*1.21875),kp=lernen.lage(0),[bx,by]=px(T[2],206,kp.y),k=misch(T[1].k*1.2,T[2].k*kp.k,e)*(1+Math.sin(e*PI)*.25);
  roh(g);klapp(g,tq('editorvoll',12,266,296,198,18).s,B.kv,misch(ax,bx,e),misch(ay,by,e)-Math.sin(e*PI)*H*(breit?.1:-.05),k,e*PI)}
function uebergang1(i,q){
  if(i===1)return karteHeraus(q);
  if(i===0){roh(g);if(q<.1){const t=q/.1,b=[Math.sin(t*40)*3*t,Math.cos(t*33)*3*t];g.save();g.translate(b[0],b[1]);auf(g,T[0],D,b[0],b[1]);g.shadowColor='rgba(230,180,90,.9)';g.shadowBlur=60*t;g.drawImage(LOGO.c,0,0,LOGO.w,LOGO.h);g.restore();return}
    const u=(q-.1)/.9;splitter(g,0,klemm(u/.93));blitz(g,T[0].x,T[0].y,klemm(u/.42),Math.max(W,H)*.6);if(u>.9){auf(g,T[1],D);g.globalAlpha=ph(u,.9,1);szene(g,S(1),0);g.globalAlpha=1}return}
  if(i===2){roh(g);g.save();auf(g,T[3],D,0,(1-feder(klemm(q/.4)))*H*.9);if(q<.42)mal(g,{s:B.rahmen,x:206,y:455});g.restore();if(q>=.12){auf(g,T[3],D,0,(1-feder(klemm(q/.4)))*H*.9);zusammen(g,3,(q-.12)/.88,'flug')}return}
  const voll=rahmenNur(i+1),ende=voll?.62:.94;roh(g);
  if(q<ende)splitter(g,i,klemm(q/ende));
  auf(g,T[i+1],D);if(voll){if(q>ende-.06){g.globalAlpha=ph(q,ende-.06,ende);zusammen(g,i+1,klemm((q-.5)/.5),S(i+1).art);g.globalAlpha=1}}else if(q>ende-.08){g.globalAlpha=ph(q,ende-.08,ende);szene(g,S(i+1),0);g.globalAlpha=1}
  if(i<8)return;const[x,y]=px(T[9],206,455);roh(g);blitz(g,x,y,klemm((q-.78)/.22),H*.5)}

/* ==== Funken (WebGL-Punkte) ==== */
let gl=null,pr=null,un={},puffer=null,geladen='';const NP=matchMedia('(max-width:699px)').matches?9000:14000;
function glStart(){gl=gw.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!gl)return;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 a,b;attribute vec3 ca,cb;attribute vec4 s;uniform vec2 r;uniform vec4 m;uniform float q,d,form;varying vec4 f;
  void main(){float u=smoothstep(0.,1.,clamp(q*1.5-s.x*.5,0.,1.));float w=sin(u*3.14159);vec2 p=mix(a,b,u);float R=min(r.x,r.y);float z=1.;vec2 o;float t=q*5.;
   if(form<.5){float an=s.y*6.2832+t*.6+s.z*5.;float ra=R*(.06+.5*s.z);o=vec2(cos(an)*ra,sin(an)*ra*.72);z=.7+s.w;}
   else if(form<1.5){float an=s.y*12.566;float se=s.z<.5?0.:3.14159;float x=(s.y-.5)*1.25;float h=an+t+se;float quer=s.w>.72?(s.x*2.-1.):1.;o=vec2(x*R,cos(h)*R*.17*quer);o=vec2(o.x*.88-o.y*.47,o.x*.47+o.y*.88);z=1.+sin(h)*.6*quer;}
   else if(form<2.5){float th=s.y*6.2832+t*.7;float ph=acos(2.*s.z-1.);vec3 k=vec3(sin(ph)*cos(th),cos(ph),sin(ph)*sin(th));o=k.xy*R*.36;z=1.+k.z*.7;}
   else{float x=(s.y-.5)*1.7;float y=s.z-.5;o=vec2(x*R,y*R*.62+sin(x*7.+t*1.4)*R*.07+cos(y*9.+t)*R*.05);z=.8+.7*sin(x*7.+t*1.4)*.5+.3;}
   vec2 c=mix(m.xy,m.zw,u);p=mix(p,c+o,pow(w,.7)*.93);float an=s.y*6.2832+u*4.;p+=vec2(cos(an),sin(an))*w*R*.05*s.w;
   gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=d*mix(1.7,(1.+2.6*s.w*s.w)*z,w)+.4;
   vec3 k=mix(ca,cb,u);k=mix(k,vec3(.93,.74,.42),w*.55);f=vec4(k*(.55+.55*z*mix(1.,.9,w)),1.);}`));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec4 f;uniform float al;void main(){float r=length(gl_PointCoord-.5);float k=smoothstep(.5,.12,r)*al;gl_FragColor=vec4(f.rgb*k,k*.35);}`));
  gl.linkProgram(pr);gl.useProgram(pr);for(const n of['r','m','q','d','form','al'])un[n]=gl.getUniformLocation(pr,n);puffer=gl.createBuffer();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);geladen=''}
const punkte=new Map();
function punkteVon(name,f){const key=[name,W,H].join();if(punkte.has(key))return punkte.get(key);const c=document.createElement('canvas'),k=Math.min(1,460/Math.max(W,H));c.width=Math.round(W*k);c.height=Math.round(H*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(f.c,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data,l=[];
  for(let i=0;i<c.width*c.height;i++)if(d[i*4+3]>90){const he=Math.max(d[i*4],d[i*4+1],d[i*4+2]);const n=he>150?3:he>60?2:1;for(let j=0;j<n;j++)l.push(i)}
  const o=new Float32Array(NP*5);for(let j=0;j<NP;j++){const i=l.length?l[Math.floor(zf(j,3)*l.length)]:0,he=Math.max(d[i*4],d[i*4+1],d[i*4+2],1),h=Math.max(.3,he/255);o[j*5]=(i%c.width+zf(j,4))/k;o[j*5+1]=(Math.floor(i/c.width)+zf(j,5))/k;for(let e=0;e<3;e++)o[j*5+2+e]=he<70?[.42,.34,.21][e]:d[i*4+e]/he*h}
  if(punkte.size>12)punkte.delete(punkte.keys().next().value);punkte.set(key,o);return o}
let saat=null;
function funken(i,q,fb,nb,al){if(!gl)return;const key=[i,W,H].join();
  if(geladen!==key){geladen=key;const a=punkteVon(i===2?'tz':'e'+i,fotoEnde(i)),b=punkteVon(nb,fb);if(!saat){saat=new Float32Array(NP*4);for(let j=0;j<NP*4;j++)saat[j]=zf(j,9)}
    const o=new Float32Array(NP*14);for(let j=0;j<NP;j++){o.set(a.subarray(j*5,j*5+5),j*14);o.set(b.subarray(j*5,j*5+5),j*14+5);o.set(saat.subarray(j*4,j*4+4),j*14+10)}
    gl.bindBuffer(gl.ARRAY_BUFFER,puffer);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);let of=0;for(const[n,l]of[['a',2],['ca',3],['b',2],['cb',3],['s',4]]){const p=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,l,gl.FLOAT,false,56,of);of+=l*4}}
  gl.viewport(0,0,gw.width,gw.height);gl.uniform2f(un.r,W,H);gl.uniform4f(un.m,i===2?oZ().hx:T[i].x,breit?H/2:H*.42,T[i+1].x,breit?H/2:H*.42);gl.uniform1f(un.q,q);gl.uniform1f(un.d,D);gl.uniform1f(un.form,i===0?0:[2,1,3,0][(i>7?i-1:i)%4]);gl.uniform1f(un.al,al!==undefined?al:ph(q,0,.07)*(1-ph(q,.9,1)));
  gl.drawArrays(gl.POINTS,0,NP)}
const zer=()=>foto('z3',(c,d)=>{auf(c,T[3],d);zusammen(c,3,.44,'flug')});
function uebergang2(i,q){
  const drei=i===2,qs=drei?klemm(q/.58):q;
  if(i===0){roh(g);logo(g,D,1-ph(qs,0,.1));roh(g);blitz(g,T[0].x,T[0].y,klemm(q/.3),Math.max(W,H)*.5)}
  else if(i===8){const k=1-ph(qs,0,.13);if(k>0){roh(g);g.save();UNTERLAGEN[8](g,o5(8),1);g.restore();if(k<1){g.save();roh(g);g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H);g.restore()}}}
  else if(!drei){auf(g,K(i,1),D);g.globalAlpha=1-ph(qs,0,.13);if(g.globalAlpha>0)szene(g,S(i),1);g.globalAlpha=1}
  if(drei){funken(i,qs,zer(),'z3');if(q>.46){auf(g,T[3],D);g.globalAlpha=ph(q,.46,.58);zusammen(g,3,misch(.44,1,klemm((q-.58)/.42)),'flug');g.globalAlpha=1}return}
  funken(i,qs,foto('a'+(i+1),(c,d)=>{auf(c,T[i+1],d);szene(c,S(i+1),0)}),'a'+(i+1));
  if(qs>.84){auf(g,T[i+1],D);g.globalAlpha=ph(qs,.84,1);szene(g,S(i+1),0);g.globalAlpha=1}}

/* ---- Szene 3: Funken bilden nur das leere Handy, dann fliegen alle Teile von außerhalb der Bühne ein ---- */
const handyFoto=()=>foto('h3',(c,d)=>{const g0=ganz;ganz=1;auf(c,K(3,0),d);ganz=g0;c.fillStyle='#6b5836';for(let y=26;y<900;y+=13)for(let x=26;x<396;x+=13){c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill()}
  c.strokeStyle='#E3C48A';c.lineWidth=11;c.beginPath();c.roundRect(5,5,402,900,64);c.stroke();c.lineWidth=5;c.beginPath();c.roundRect(150,22,112,31,16);c.stroke()});
function fernStart3(p,j){const t=K(3,0),w=Math.hypot(p.s.w,p.s.h)*.5*1.7+60,R=Math.hypot(W,H)*.5/t.k+w,wi=j*2.39996+.6;   /* goldener Winkel: gleichmäßig aus allen Richtungen */
  return{x:(W/2-t.x)/t.k+t.cx+Math.cos(wi)*R,y:(H/2-t.y)/t.k+t.cy+Math.sin(wi)*R,w}}
function teileFern(c,e){const l=S(3).t(0),n=l.length;mal(c,{s:B.rahmen,x:206,y:455});if(e>.94)mal(c,{s:B.frage,x:206,y:455,a:ph(e,.94,1)});
  l.forEach((p,j)=>{const gross=p.s.h>300,ab=gross?0:.06+((j*7)%n)/n*.46,t=klemm((e-ab)/.42);if(t<=0)return;const s=fernStart3(p,j),q=1-Math.pow(1-t,2.6),b=Math.sin(q*PI)*(j%2?1:-1)*150,L=Math.hypot(s.x-p.x,s.y-p.y);
    mal(c,{...p,x:misch(s.x,p.x,q)-(s.y-p.y)/L*b,y:misch(s.y,p.y,q)+(s.x-p.x)/L*b,r:(1-q)*(j%2?1:-1)*(gross?.5:1.6),k:misch(gross?1:1.7,1,q),glut:gross?0:Math.sin(klemm((t-.6)/.4)*PI)*24})});
  const r=klemm((e-.88)/.12);if(r>0&&r<1){c.save();c.globalAlpha=Math.sin(r*PI)*.7;c.strokeStyle='#F0DDB4';c.lineWidth=3;c.shadowColor=GOLD;c.shadowBlur=30;c.beginPath();c.roundRect(-4,-4,420,918,70);c.stroke();c.restore()}}
function uebergangHandy(i,q){const qs=klemm(q/.46),k=1-ph(qs,0,.13);if(k>0){roh(g);g.save();g.globalAlpha=k;TZ.zeichne(g,oZ(),1,uhr);g.restore()}ganz=1;funken(i,qs,handyFoto(),'h3');auf(g,K(3,0),D);
  if(q<.46){g.globalAlpha=ph(qs,.8,1);if(g.globalAlpha>0)mal(g,{s:B.rahmen,x:206,y:455});g.globalAlpha=1}else teileFern(g,(q-.46)/.5)}

/* ---- Ablauf ---- */
const UE={1:uebergang1,2:uebergang2,handy:uebergangHandy},ZAHL=()=>FILM.length,ENDE=()=>ZAHL()+1+TL+DEHNUNG.reduce((s,d)=>s+d.plus,0),LANG=()=>ENDE()+GL,VS=(s)=>{let c=0;if(s>ENDE())return GV+(s-ENDE())/GL;if(s>TV){if(s<TV+TL)return TV+(s-TV)/TL;s-=TL;c=1}return c+VP(s)},VP=(s)=>{for(const d of DEHNUNG){if(s<=d.ab)return s;const l=d.bis-d.ab;if(s<d.bis+d.plus)return d.ab+(s-d.ab)*l/(l+d.plus);s-=d.plus}return s},VON=.72,DAU=.46;
/* Szene 4: Handy blendet aus, Kalender entsteht leicht im Hintergrund, Text, echtes Fenster */
function kalO(){const th=tb.offsetHeight,cw=Math.min(W,1180)-40;if(breit){const r=texte[3].getBoundingClientRect(),l=lw.getBoundingClientRect();const k=Math.min(cw*.46/FEN.w,(H-60)/FEN.h,1.42);return{W,H,D,breit,fx:W/2-cw*.25,fy:H/2,fk:k,tx:r.left-l.left,ty:0,frei:H}}
  const ah=H-th+(W>=700?0:14),k=Math.min((W-32)/FEN.w,(ah-22)/FEN.h,1.5);return{W,H,D,breit,fx:W/2,fy:ah/2+6,fk:k,tx:0,ty:H-th+(W>=700?46:42),frei:ah}}
const KP=3.72;
function kalSzene(e){roh(g);g.save();kalenderRaum(g,kalO(),e);g.restore();const h=1-ph(e,...KZ.weg);if(h>0){auf(g,K(3,1),D);g.save();g.globalAlpha=h;const k=1-.1*(1-h);g.translate(206,455);g.scale(k,k);g.translate(-206,-455);szene(g,S(3),1);g.restore()}
  let gr=0;texte.forEach((t,n)=>{const o=n===2?1-ph(e,0,.09):n===3?ph(e,...KZ.text):0;gr=Math.max(gr,o);t.style.opacity=o;t.style.transform=`translateY(${((1-o)*(n===3?26:-18)).toFixed(1)}px)`});tb.style.setProperty('--grund',Math.max(Math.min(1,gr*2.4),1-ph(e,.11,.16)));
  anf.style.opacity=0;weg.forEach((t,j)=>t.classList.toggle('an',j===(e>.3?4:3)))}
/* Szene 5 Scan, 6 Blättersturm, 7 Gedankennetz und 8 KI-Klausuren: Platz des Handys neben (breit) oder über dem Text */
const TX={4:3,5:4,6:9,7:5,8:6};                                                               /* Szene -> Text */
function o5(n){const cw=Math.min(W,1180)-40;if(breit){const r=texte[TX[n]].getBoundingClientRect(),l=lw.getBoundingClientRect(),li=r.left-l.left<W/2,k=Math.min((H-36)/910,.96);return{W,H,D,breit,hx:W/2+(li?1:-1)*cw*.24,hy:H/2,hk:k,frei:H}}
  const frei=H-tb.offsetHeight+(W>=700?30:34),gross=W>=700,k=gross?Math.min((frei-8)/(n===8?665:600),1.3):Math.min((W-24)/412,1),y0=gross?-8/k:n===8?330:n>5?150:186;return{W,H,D,breit,hx:W/2,hy:(455-y0)*k,hk:k,frei}}   /* iPhone: das Handy steht groß im Bild, oben läuft es aus */
function untSzene(n,e){roh(g);const k=1-ph(e,...UZ.weg);
  if(k>0){g.save();n===5?kalenderRaum(g,kalO(),1):UNTERLAGEN[n-1](g,o5(n-1),1);g.restore();if(k<1){g.save();roh(g);g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H);g.restore()}}
  if(e>.05){g.save();UNTERLAGEN[n](g,o5(n),e);g.restore()}
  let gr=0;texte.forEach((t,j)=>{const da=j===TX[n],o=j===TX[n-1]?1-ph(e,0,.08):da?ph(e,...UZ.text):0;gr=Math.max(gr,o);t.style.opacity=o;t.style.transform=`translateY(${((1-o)*(da?26:-18)).toFixed(1)}px)`});tb.style.setProperty('--grund',Math.max(Math.min(1,gr*2.4),1-ph(e,.085,.12)));
  anf.style.opacity=0;weg.forEach((t,j)=>t.classList.toggle('an',j===(e>.2?n:n-1)))}
/* Tagesziel und Streak: eigene Strecke zwischen P 2.72 und dem Übergang zu den Auswahlfragen. Der Ort c zählt sie mit (2.72 bis 3.72), P überspringt sie */
const TV=2.72,TL=4.6,TT=10,PvonC=(c)=>c<=TV?c:c<=TV+1?TV:c-1;let uhr=3.1;
function oZ(){const cw=Math.min(W,1180)-40;if(breit)return{W,H,D,breit,hx:W/2+cw*.24,hy:H/2,hk:Math.min((H-36)/910,.96),frei:H};
  const frei=H-tb.offsetHeight+(W>=700?30:34),gross=W>=700,k=gross?Math.min((frei-8)/600,1.3):Math.min((W-24)/412,1),y0=gross?-8/k:95;return{W,H,D,breit,hx:W/2,hy:(455-y0)*k,hk:k,frei}}
function tzSzene(e){if(e<.07){g.save();auf(g,K(2,1),D);szene(g,S(2),misch(.66,1,ph(e,0,.065)));g.restore()}roh(g);if(e>.05){g.save();TZ.zeichne(g,oZ(),e,uhr);g.restore()}
  let gr=0;texte.forEach((t,n)=>{const da=n===TT,o=n===1?1-ph(e,0,.05):da?ph(e,...TZ.text):0;gr=Math.max(gr,o);t.style.opacity=o;t.style.transform=`translateY(${((1-o)*(da?26:-18)).toFixed(1)}px)`});tb.style.setProperty('--grund',Math.min(1,gr*2.4));
  anf.style.opacity=0;weg.forEach((t,j)=>t.classList.toggle('an',j===(e>.2?2:1)))}
/* Szene 12: Flüssiges Gold. Eigene Strecke hinter den Duellen, Ort c 12 bis 13. Die letzten 5 % bleibt das Schlussbild stehen */
const GV=12,GL=5.4,GT=11;
function goldO(){const cw=Math.min(W,1180)-40;if(breit){const r=texte[GT].getBoundingClientRect(),l=lw.getBoundingClientRect(),li=r.left-l.left<W/2;return{W,H,D,breit,x:W/2+(li?1:-1)*cw*.24,y:H/2,b:cw*.54,h:H-40,frei:H}}
  const frei=H-tb.offsetHeight+(W>=700?46:34);return{W,H,D,breit,x:W/2-(W>=700?0:6),y:frei/2+4,b:W-(W>=700?90:36),h:frei-26,frei}}
function goldSzene(e){const k=1-ph(e,0,.06);if(k>0){g.save();auf(g,K(10,1),D);szene(g,S(10),1);roh(g);konfetti(g,W,innerHeight,kz);g.restore();if(k<1){g.save();roh(g);g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H);g.restore()}}roh(g);if(e>.05){g.save();GOLDSZENE.zeichne(g,goldO(),e);g.restore()}
  let gr=0;texte.forEach((t,n)=>{const da=n===GT,o=n===8?1-ph(e,0,.05):da?ph(e,...GOLDSZENE.text):0;gr=Math.max(gr,o);t.style.opacity=o;t.style.transform=`translateY(${((1-o)*(da?26:-18)).toFixed(1)}px)`});tb.style.setProperty('--grund',Math.min(1,gr*2.4));
  anf.style.opacity=0;weg.forEach((t,j)=>t.classList.toggle('an',j===(e>.2?11:10)))}
function zeichne(c){const P=PvonC(c);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,lw.width,lw.height);ganz=0;if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
  /* P 0..10: Logo, dann je Szene Übergang und Handlung */
  if(c>=TV-1e-9&&c<=TV+1)return tzSzene(klemm(c-TV));
  if(c>=GV)return goldSzene(klemm((c-GV)/.95));
  if(P>KP&&P<=KP+5)return P<=KP+1?kalSzene(klemm(P-KP)):(()=>{const n=klemm(Math.ceil(P-KP+3-1e-9),5,8);return untSzene(n,klemm(P-KP-n+4))})();
  let i=0,q=0,a=0;if(P<1.18){q=klemm((P-.14)/1.04)}else{i=klemm(Math.floor(P-.18),1,ZAHL());const t=P-i;if(t>VON&&i<ZAHL()&&!(i===3))q=klemm((t-VON)/DAU);else a=klemm((t-.18)/.52);if(i===2)a=Math.min(a,.66)}   /* Die Karte löst sich erst in der nächsten Szene auf */
  if(q===0&&i>0&&S(i).ganz)ganz=1-ph(P,i+.18,i+.3);
  if(q>0)UE[AUSWAHL[i].ueber](i,q);else if(i===0){roh(g);logo(g,D)}else{auf(g,K(i,a),D);szene(g,S(i),a);}
  let gr=0;texte.forEach((e,n)=>{const tz=n===TT,j=tz?2:NR(n),z=FILM[j-1],o=n===GT?0:tz||(n===1&&P>TV)?(tz&&P>TV?1-ph(P,TV,TV+.1):0):(j>ZAHL()?0:1)*ph(P,j+(z&&z.ganz?.17:.1),j+(z&&z.ganz?.28:.2))*(j<ZAHL()&&!(j===3&&P<KP+1)?1-ph(P,j+.72,j+.82):1);gr=Math.max(gr,o);e.style.opacity=o;e.style.transform=`translateY(${((1-o)*(P<j+.5?26:-18)).toFixed(1)}px)`});tb.style.setProperty('--grund',Math.min(1,gr*2.4));
  const o=1-ph(P,.08,.24);anf.style.opacity=o;anf.style.transform=`translateY(${(1-o)*40}px)`;
  const n=Math.min(ZAHL(),Math.floor(P+.22));weg.forEach((e,j)=>e.classList.toggle('an',j===(n>2?n:n-1)));if(i===10&&q===0){roh(g);konfetti(g,W,innerHeight,kz)}}
const weit=()=>{const t=parseFloat(getComputedStyle(lw.parentElement).top),r=sek.getBoundingClientRect(),h=r.height-lw.parentElement.offsetHeight;return[(t-r.top)/h,h,r.top+scrollY-t]};
const SIEG=11.54;let sieg=null,kz=0;
let da=false,aus=false;
function lauf(z){if(!W)return;const dt=Math.min(50,z-zeit);zeit=z;let soll=da?VS(klemm(weit()[0])*LANG()):0;   /* bis alle Bilder da sind, bleibt das Logo stehen */
  if(still.matches){if(soll>GV+.25)soll=GV+1;else{const tz=soll>=3.15&&soll<3.95,d=soll>=3.95?1:0;if(tz)soll=TV+1;else{soll=soll<.6?0:klemm(Math.round(PvonC(soll)),1,ZAHL());if(!d)soll=Math.min(soll,2);soll+=soll>3?.72:soll>0?.62:0;soll+=d}}ist=soll;uhr=3.1}else uhr=z/1000
  ist=ist===null||Math.abs(soll-ist)>1.5?soll:ist+(soll-ist)*(1-Math.exp(-dt/95));if(Math.abs(soll-ist)<.0006)ist=soll;
  /* Konfetti fällt wie in der App von selbst, sobald die Krone sitzt */
  if(ist<SIEG||still.matches){sieg=null;kz=0}else{if(sieg===null)sieg=z;kz=Math.min(KONFETTI_ENDE,(z-sieg)/1000)}const key=[ist.toFixed(4),kz,wach.neu].join();const brennt=!still.matches&&ist>TV+.05&&ist<TV+1.1;                         /* die Flamme brennt weiter, auch wenn nicht gescrollt wird */
  if(key!==alt||brennt){alt=key;zeichne(ist)}}
/* Kein WebGL, ein Bild fehlt oder das Zeichnen scheitert: die Texte stehen als Liste da */
function ohne(e){aus=true;console.warn('Film aus:',e);sek.classList.add('ohne');for(const t of[...texte,anf])t.removeAttribute('style')}
const takt=(z)=>{if(aus)return;try{lauf(z)}catch(e){return ohne(e)}requestAnimationFrame(takt)};
(async()=>{
  const bilder=laden(MASS);bilder.catch(()=>{});
  const l=new Image();await new Promise((ok,no)=>{l.onload=ok;l.onerror=no;l.src='/logo/lernpuls-logo-dunkel.svg'});/* nur der gezeichnete Teil des Logos, ohne den leeren Rand der Datei */
  const v0=document.createElement('canvas');v0.width=2400;v0.height=1200;const y=v0.getContext('2d',{willReadFrequently:true});y.drawImage(l,0,0,2400,1200);const d=y.getImageData(0,0,2400,1200).data;let x0=2400,x1=0,y0=1200,y1=0;for(let j=0;j<1200;j+=2)for(let i=0;i<2400;i+=2)if(d[(j*2400+i)*4+3]>40){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}
  const c=document.createElement('canvas'),e=8;c.width=x1-x0+2*e;c.height=y1-y0+2*e;c.getContext('2d').drawImage(v0,-x0+e,-y0+e);LOGO={c,w:400,h:400*c.height/c.width};
  glStart();if(!gl)throw Error('kein WebGL');glWach(gw,glStart);
  platz();new ResizeObserver(platz).observe(lw.parentElement);requestAnimationFrame(takt);
  await Promise.all([bilder,...['400 60px "Instrument Serif"','italic 400 60px "Instrument Serif"','400 15px "Space Mono"'].map((f)=>document.fonts.load(f).catch(()=>{}))]);
  B.fenster=schnitt(B.fenster,0,0,FEN.w,FEN.h,24);assistentAn();unterlagenAn();
  await document.fonts.ready;platz();ist=null;da=true;sek.classList.add('da');
})().catch(ohne);
