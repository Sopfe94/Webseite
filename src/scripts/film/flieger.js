/* Szene 8, Anfang: ein Papierflieger kommt herein und faltet sich zur leeren Klausur auf, die am Ende genau dort liegt, wo der Stift gleich schreibt (q) */
import { klemm, misch, ph, PI } from './szenen.js';
import { RAUM } from './unterlagen.js';
const{matrix,sicht,anfang,auftragen,teil,netzMalen}=RAUM;
const SHH=1660/1406,GR=PI/180;                                          /* Blatt der Klausur, Höhe zu Breite */
/* ==== Papierflieger: das echte Faltmuster. Alle Knicke laufen durch die Spitze (Mitte der Oberkante) ==== */
const RU=9*GR,W2=22.5*GR,W1=45*GR,ST=[0,RU,W2,PI/2-54*GR,W1,W1+RU,67.5*GR,PI/2-RU,PI/2],EPS=.0022;
/* k1 Ecken zur Mitte, k2 Kanten zur Mitte, k3 Rumpf und Flügel: 0 flach, 1 gefaltet */
function knick([x,y,z],w,al,h=0){const s=Math.sin(w),c=Math.cos(w),l=x*s+y*c,t=x*c-y*s;if(Math.abs(t)<1e-7&&Math.abs(z)<1e-7)return[x,y,z];const t2=t*Math.cos(al)-z*Math.sin(al),z2=t*Math.sin(al)+z*Math.cos(al);return[l*s+t2*c,l*c-t2*s,z2+h*Math.min(1,Math.abs(t)*9)]}
function rand(w){return Math.tan(w)*SHH<=.5?[Math.tan(w)*SHH,SHH]:[.5,w>=PI/2-1e-6?0:.5/Math.tan(w)]}
const KE=Math.atan(.5/SHH);
function netz(k1,k2,k3){const L=[];for(let i=0;i<ST.length-1;i++){const a=ST[i],b=ST[i+1],m=(a+b)/2,P=[rand(a)];if(KE>a+1e-4&&KE<b-1e-4)P.push([.5,SHH]);P.push(rand(b));
  const f1=m>W1,f2=m>W2&&m<67.5*GR,g=f1?PI/2-m:m,ge=f2?W1-g:g,fl=ge>RU;
  const ab=(p)=>{let q=[p[0],p[1],0];if(f1)q=knick(q,W1,k1*PI,EPS*k1);if(f2)q=knick(q,W2,k2*PI,EPS*3*k2);if(k3>0){if(fl)q=knick(q,RU,k3*96*GR);q=knick(q,0,-k3*86*GR)}return q};
  for(let j=0;j<P.length-1;j++)for(const s of[1,-1]){const d=[[0,0],P[j],P[j+1]];if(s<0)d.reverse();                     /* Drehsinn gleich lassen */
    L.push({P:d.map((p)=>{const q=ab(p);return[q[0]*s,q[1]-SHH/2,q[2]]}),uv:d.map(([x,y])=>[.5+x*s,y/SHH])})}}
  return L}
const ein=(v)=>{const l=Math.hypot(...v)||1;return v.map((x)=>x/l)},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pk=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mi=(a,b,t)=>a.map((v,i)=>misch(v,b[i],t));
const lage=(y,z)=>{y=ein(y);z=ein(z.map((v,i)=>v-y[i]*pk(y,z)));const x=kr(y,z);return[...x,...y,...z]};
const bogen=(K,u)=>{const n=K.length-1,f=klemm(u)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,p=(j)=>K[Math.max(0,Math.min(n,j))],[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))};
function flieger(g,o,a,q,h){const{W,H,breit}=o,G=Math.min(W,H*1.25),mx=W/2,my=H*.5;
  const K=[[mx+W*.75,my-H*.42,-1500],[mx+W*.2,my-H*.36,-900],[mx-W*(breit?.3:.34),my-H*.12,-300],[mx-W*(breit?.24:.26),my+H*.24,60],[mx+W*.02,my+H*.26,120],[mx+W*.03,my+H*.02,0]];
  const u=teil(a,.0,.21),flug=(t)=>bogen(K,1-Math.pow(1-t,1.35)),p=flug(u),v=flug(Math.min(1,u+.012)),v0=flug(Math.max(0,u-.012));
  let d=v.map((x,i)=>x-v0[i]);d=ein(mi(ein(d),[0,-1,0],ph(u,.8,1)));
  const quer=(flug(Math.min(1,u+.05))[0]-2*p[0]+flug(Math.max(0,u-.05))[0])/G,oben=mi([klemm(quer*2.4+.5)*2-1,-1,.75],[0,0,1],ph(u,.62,.97)),F=lage(d.map((x)=>-x),oben);
  const k3=1-ph(a,.2,.255),k2=1-ph(a,.25,.305),k1=1-ph(a,.3,.355),e=ph(a,.21,.385),M=lage(mi(F.slice(3,6),matrix(q.dreh).slice(3,6),e),mi(F.slice(6),matrix(q.dreh).slice(6),e));
  const b=misch(q.b*(breit?.62:.6),q.b,ph(a,.2,.36)),wipp=(1-e)*Math.sin(a*70)*G*.006,O=[misch(p[0],q.x,e),misch(p[1],q.y,e)+wipp,misch(p[2],q.z,e)+Math.sin(e*PI)*G*.12];
  /* goldene Flugspur */
  const sp=1-ph(a,.2,.27);if(u>0&&sp>0){g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.strokeStyle='#E3BC78';g.shadowColor='#E9B45A';g.shadowBlur=12*o.D;const n=64,laen=.62;let alt=null;for(let i=0;i<=n;i++){const t=u-laen*(1-i/n)*Math.min(1,u*2+.2)-.02;if(t<0){alt=null;continue}const c=flug(t),[x,y]=sicht(o,c[0],c[1],c[2]);if(alt){g.globalAlpha=sp*Math.pow(i/n,1.8)*.85;g.lineWidth=misch(.6,2.6,i/n)*(1200/(1200-c[2]));g.beginPath();g.moveTo(...alt);g.lineTo(x,y);g.stroke()}alt=[x,y]}g.restore()}
  h.schein(g,mx,my,Math.min(W,H)*.75,.2*Math.sin(teil(a,.12,.42)*PI));h.schatten(g,o,q,ph(a,.33,.385)*.7);
  anfang(o);netzMalen(netz(k1,k2,k3),M,O,b,ph(a,0,.02),misch(1.1,.55,ph(a,.34,.385)),ph(a,.235,.285));auftragen(g,o)}

export{flieger as FLIEGER};
