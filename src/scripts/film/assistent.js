/* Szene 7: Lern-Assistent. Die Unterlagen fliegen aus ihren Ordnern in das KI-Logo, daraus wächst ein Netz aus ihrem Wissen, bei einer Frage leuchtet der Weg zur Antwort auf.
   Ablauf e 0..1 wie Szene 5 und 6 (UZ): Handlung, Text, echte App-Oberfläche. Blätter und Logo liegen im Raum (unterlagen.js) */
import { klemm, misch, weich, ph, feder, zf, PI, TAU, B, schnitt, lager, funkenregen } from './szenen.js';
import { RAUM, UNTERLAGEN, UZ } from './unterlagen.js';
const{HP,ORDNER,MARK,matrix,punkt,sicht,ecke,anfang,blatt5,auftragen,hp,handy,spitze,raus,teil,im,weit,tief,EXTRA}=RAUM;
const LOGO=40.5/40;
const BLASE=[34,397.95,302.7,148],ICH=[153,344.95,225,43];   /* echte Plätze im Handy 412 x 910 */
EXTRA.push('kiF','kante');
export const assistentAn=()=>{B.kiF=schnitt(B.ki,2,2,40,40.5);const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),v=x.createLinearGradient(0,0,64,64);v.addColorStop(0,'#E8C98F');v.addColorStop(.5,'#8F7038');v.addColorStop(1,'#D4B47A');x.fillStyle=v;x.fillRect(0,0,64,64);B.kante={c,w:64,h:64}};
function schein(g,x,y,r,a,f='226,170,86'){if(a<=.003||r<=0)return;g.save();g.globalCompositeOperation='lighter';const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${f},${a})`);v.addColorStop(.35,`rgba(${f},${a*.42})`);v.addColorStop(1,`rgba(${f},0)`);g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}

/* ---- KI-Logo als Platte mit goldener Kante. Von hinten zeigt sie dieselbe Seite ---- */
function platte(x,y,z,b,[rx,ry,rz],a=1){if(a<=.004||b<2)return;const m=matrix([rx,ry,rz]),d=b*.1,n=11,vorn=m[8]>=0,s=vorn?1:-1,dr=vorn?[rx,ry,rz]:[-rx,ry+PI,-rz];
  for(let i=0;i<n;i++){const p=punkt(m,0,0,s*(-d/2+d*i/n));blatt5({t:'kante',x:x+p[0],y:y+p[1],z:z+p[2],b,hp:LOGO,dreh:dr,rad:b*.25,licht:.8,a})}
  const p=punkt(m,0,0,s*d/2);blatt5({t:'kiF',x:x+p[0],y:y+p[1],z:z+p[2],b,hp:LOGO,dreh:dr,rad:b*.25,licht:.35,a})}

/* ---- gemeinsamer Anfang, a 0..0.38 ---- */
const SORTEN=['s_bio','s_che','s_eng','s_ges','s_mat','s_mit'],AUS=[0,1,2,3,4,0];
function mitte(o){const{W,H,breit}=o;return{x:W/2,y:breit?H/2:H*.46,b:breit?Math.min(H*.36,W*.24):Math.min(W*.46,H*.36)}}
function einsaugen(g,o,a,tx){const{W,H,breit}=o,m=mitte(o),n=breit?26:18,G=Math.min(W,H*1.3),da=feder(teil(a,.03,.15)),L=[];let voll=0;
  for(let i=0;i<n;i++){const los=i/n*.17,t=teil(a,los,los+.17);voll+=ph(t,.86,1)/n;if(t<=0||t>=1)continue;const z1=zf(i,3),z2=zf(i,5),[sx,sy]=hp(o,...ORDNER[AUS[i%6]]),u=weich(t);
    const r0=Math.hypot(sx-m.x,sy-m.y),w=Math.atan2(sy-m.y,sx-m.x)+u*(3.6+z1*2.4),r=r0*(1-u)+Math.sin(u*PI)*G*(.16+z2*.24),b=misch(17*o.hk,G*(breit?.17:.24),ph(t,0,.4))*misch(1,.1,ph(t,.62,1));
    L.push({t:SORTEN[i%6],x:m.x+Math.cos(w)*r,y:m.y+Math.sin(w)*r*.8,z:Math.sin(w*1.3+i)*r*.7*(1-ph(t,.8,1)),b,dreh:[Math.sin(t*7+i)*.8,Math.sin(t*6+i*2)*1.1,t*5*(z2-.5)*2],bieg:[.12*Math.sin(t*14+i),.1,z1*3,t*12],a:ph(t,0,.12)*(1-ph(t,.95,1))})}
  const knall=teil(a,.33,.46),puls=Math.sin(teil(a,.3,.42)*PI);
  const ruhe=misch(1,.42,ph(a,.4,.56))*(1-tx);schein(g,m.x,m.y,m.b*(1.5+voll*1.1+puls*1.6),(.16*da+voll*.3+puls*.34)*ruhe);
  L.sort((p,q)=>p.z-q.z);tief(true);const dr=[.16*(1-ph(a,.28,.38))*Math.sin(a*30+1),-1.2*(1-raus(teil(a,.03,.24)))+TAU*ph(a,.25,.38),0];
  return{m,da,voll,knall,puls,dr,L}}
/* Lichtstoß, wenn alles gelesen ist */
function stoss(g,o,m,t){if(t<=0||t>=1)return;const q=raus(t),R=Math.hypot(o.W,o.H)*.6*q;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(1-t)*.9;g.strokeStyle='#F0DDB4';g.lineWidth=1.5+7*(1-t);g.beginPath();g.arc(m.x,m.y,m.b*.6+R,0,TAU);g.stroke();g.restore();funkenregen(g,m.x,m.y,t*.98+.01,o.breit?90:54,Math.min(o.W*.7,o.H*.7),21)}
/* Chat im Handy: die Antwort schreibt sich Zeile für Zeile. t: 0 „schreibt …“, 1 fertig */
const REIHE=[0,1,2,4,5],ZH=20.9;let farbe=null;
function chat(g,o,a,k,dy,t,glut=0){if(a<=0)return;handy(g,o,t>0?'hChat2':t<0?'hChat0':'hChat1',a,k,dy,glut);if(t<=0)return;
  if(!farbe){const c=B.hChat2.c,f=c.width/412,p=c.getContext('2d').getImageData(Math.round((BLASE[0]+BLASE[2]-9)*f),Math.round((BLASE[1]+BLASE[3]/2)*f),1,1).data;farbe=`rgb(${p[0]},${p[1]},${p[2]})`}
  g.save();g.globalAlpha=a;g.translate(o.hx,o.hy+dy);g.scale(o.hk*k,o.hk*k);g.translate(-206,-455);g.fillStyle=farbe;const s=t*REIHE.length;let kopf=null;
  REIHE.forEach((r,i)=>{const q=klemm(s-i),y=BLASE[1]+11+r*ZH,x0=BLASE[0]+9,w=BLASE[2]-18;if(q<1)g.fillRect(x0+w*q,y,w*(1-q),ZH);if(q>0&&q<1)kopf=[x0+w*q,y+ZH/2]});g.restore();
  if(kopf){const[x,y]=hp(o,...kopf);spitze(g,x,y,ZH*o.hk*.32,a)}}
const auftritt=(o,f)=>({a:ph(f,.0,.26),k:misch(.94,1,raus(teil(f,0,.3))),dy:(1-raus(teil(f,0,.3)))*o.H*.12});
/* Platz neben oder über dem Text, sobald er da ist */
const daneben=(o,tx)=>o.breit?{x:misch(o.W/2,o.hx,tx),y:o.H/2}:{x:o.W/2,y:misch(o.H*.46,(o.frei-20)/2,tx)};

/* ==== Gedankennetz ==== */
const WORT=[['Mitochondrien',-.36,-.5,.72],['Energie',.56,.02,.74],['Kraftwerke',-.2,.56,.74],['Zellkern',-.86,.06,-.1],['Erbinformation',.5,.8,-.24],['Membran',.84,-.42,-.1],['Zellwand',.2,-.6,-.75],['Vakuole',-.74,.62,-.35],['Chloroplasten',.62,-.68,-.6],['Zellplasma',-.62,-.72,-.5],['Teilung',.9,.42,-.3]];
let NETZ=null;
function netzAn(n){if(NETZ&&NETZ.n===n)return NETZ;const P=[{x:0,y:0,z:0,r:0,el:-1,d:0},...WORT.map(([w,x,y,z])=>({w,x,y,z}))];for(let i=0;P.length<n;i++){const y=1-2*(i+.5)/(n-12),q=Math.sqrt(1-y*y),w=i*2.39996,r=.42+.62*zf(i,3);P.push({x:Math.cos(w)*q*r,y:y*r,z:Math.sin(w)*q*r})}
  P.forEach((p)=>p.r=Math.hypot(p.x,p.y,p.z));const ab=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z),K=[];
  const O=P.map((_,i)=>i).sort((i,j)=>P[i].r-P[j].r);O.slice(1).forEach((i)=>{let be=null,bd=9;for(const j of O){if(P[j].r>=P[i].r)break;const d=ab(P[i],P[j])+(j===0?.12:0);if(d<bd){bd=d;be=j}}P[i].el=be;P[i].d=P[be].d+1;K.push([be,i,1])});
  P.forEach((p,i)=>{let be=-1,bd=.62;P.forEach((q,j)=>{if(j<=i||q.el===i||p.el===j)return;const d=ab(p,q);if(d<bd){bd=d;be=j}});if(be>0&&i)K.push([i,be,0])});return NETZ={n,P,K}}
function gedanken(g,o,e){const{W,H,breit}=o,a=teil(e,...UZ.akt),tx=ph(e,.49,.58),f=teil(e,...UZ.fen),N=netzAn(breit?96:64),s=einsaugen(g,o,a,tx),h=auftritt(o,f);
  const wo=daneben(o,tx),Rk=breit?misch(H*.4,Math.min(H*.37,W*.2),tx):misch(Math.min(W*.42,H*.36),Math.min(W*.4,(o.frei-84)*.42),tx),sx=misch(breit?1.55:1.02,breit?1.12:1.05,tx),sy=breit?1:misch(Math.min(1.35,H*.37/Rk),1,tx);
  const wx=teil(a,.34,.72),dreh=(1-weich(teil(a,.34,.94)))*-2.6,cw=Math.cos(dreh),sw=Math.sin(dreh),nk=.16*Math.sin(a*5),zu=teil(f,.18,.6),weg=1-ph(f,.05,.3)*.55;
  const kb=misch(s.m.b,Rk*.4,weich(teil(a,.38,.56)))*s.da;
  if(f>0)chat(g,o,h.a,h.k,h.dy,f<.36?-1:teil(f,.52,.95),.3*Math.sin(klemm(f/.6)*PI));
  wo.y+=breit?H*.045:misch(H*.05,22,tx);
  /* Punkte im Bild */
  const D=2.9,S=N.P.map((p,i)=>{const t=raus(teil(wx,p.r*.62,p.r*.62+.34),2.4),x=p.x*cw+p.z*sw,z=-p.x*sw+p.z*cw,y=p.y+z*nk*.4,k=D/(D-z*t);let X=wo.x+x*t*Rk*sx*k,Y=wo.y+y*t*Rk*sy*k,al=t<=0?0:klemm(t*3)*misch(.28,1,klemm((z+1)/1.7));
    if(zu>0){const q=weich(teil(zu,zf(i,9)*.4,.6+zf(i,9)*.4)),[bx,by]=hp(o,BLASE[0]+20+zf(i,5)*(BLASE[2]-50),BLASE[1]+14+zf(i,7)*(BLASE[3]-28));X=misch(X,bx,q)+Math.sin(q*PI)*Rk*.25*(zf(i,4)-.5);Y=misch(Y,by,q)-Math.sin(q*PI)*Rk*.2;al=misch(al,1,q)*(1-ph(q,.9,1))}return{X,Y,k,al,z,t}});
  /* die Frage und ihr Weg */
  const fr=teil(a,.7,.8),wg=teil(a,.8,.98),PF=[0,1,2,3],an=(i)=>i===0?1:i<=3?ph(wg,(i-1)*.3,(i-1)*.3+.2):0,still=1-.62*ph(a,.78,.9);
  g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
  N.K.forEach(([i,j,haupt],n)=>{const p=S[i],q=S[j],al=Math.min(p.al,q.al)*still*weg*(1-zu*1.6);if(al<=.01)return;g.strokeStyle=haupt?'#D4A95F':'#8a7a5e';g.globalAlpha=al*(haupt?.62:.34);g.lineWidth=(haupt?1.5:.9)*(p.k+q.k)/2;g.beginPath();g.moveTo(p.X,p.Y);g.lineTo(q.X,q.Y);g.stroke();
    if(haupt&&n%2===0){const t=(a*7+zf(n,6)*3)%1,x=misch(p.X,q.X,t),y=misch(p.Y,q.Y,t);g.globalAlpha=al*Math.sin(t*PI);g.fillStyle='#FFF0CC';g.beginPath();g.arc(x,y,2.1*q.k,0,TAU);g.fill()}});
  S.forEach((p,i)=>{if(!i||p.al<=.01)return;const w=i<=11,l=an(i),al=p.al*misch(still,1,l),r=(w?4.2:2.3)*p.k*(1+l*.9)*(1-zu*.55);if(l>0)spitze(g,p.X,p.Y,r*1.7*l,al);g.globalAlpha=al*.34*(1-l);g.fillStyle='#E2AA56';g.beginPath();g.arc(p.X,p.Y,r*2.7,0,TAU);g.fill();g.globalAlpha=al;g.fillStyle=l>0?'#FFF3D6':'#F0DDB4';g.beginPath();g.arc(p.X,p.Y,r,0,TAU);g.fill()});
  if(wg>0&&zu<.5){for(let n=0;n<3;n++){const p=S[PF[n]],q=S[PF[n+1]],t=ph(wg,n*.3,n*.3+.24);if(t<=0)continue;const x=misch(p.X,q.X,t),y=misch(p.Y,q.Y,t);g.globalAlpha=1-ph(f,.02,.24);if(f>=.24)continue;g.strokeStyle='#FFE2A8';g.lineWidth=3.4;g.shadowColor='#E9B45A';g.shadowBlur=22*o.D;g.beginPath();g.moveTo(p.X,p.Y);g.lineTo(x,y);g.stroke();g.shadowBlur=0;if(t<1)spitze(g,x,y,9)}}
  g.restore();
  /* Begriffe */
  const sg=breit?30:21;g.save();g.textAlign='center';g.textBaseline='alphabetic';const LAGE=[{w:'Logo',x:wo.x,y:wo.y+6,br:kb/2,gr:kb*1.25,al:1}];S.forEach((p,i)=>{if(!i||i>11)return;const l=an(i),gr=sg*(.62+.38*p.k)*(1+l*.22);g.font=`400 ${gr.toFixed(1)}px "Instrument Serif",serif`;const w=WORT[i-1][0],br=g.measureText(w).width/2,x=klemm(p.X,br+10,W-br-10),y=p.Y-13*p.k;let al=p.al*misch(still*.92,1,l)*ph(p.t,.6,1)*(1-ph(f,.0,.2));
    for(const q of LAGE){const dx=br+q.br+6-Math.abs(x-q.x),dy=(gr+q.gr)*.4-Math.abs(y-q.y);if(dx>0&&dy>0)al*=1-klemm(Math.min(dx/16,dy/7))*q.al/Math.max(.2,q.al)}   /* Begriffe schreiben nicht übereinander, der wichtigere bleibt, und nicht hinter das Logo */
    if(al<=.02)return;LAGE.push({w,x,y,br,gr,al});g.globalAlpha=al;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(15,15,17,.85)';g.fillStyle=l>.5?'#FFE9BF':'#F3EEE6';g.strokeText(w,x,y);g.fillText(w,x,y)});g.restore();
  /* Logo in der Mitte */
  if(f<.5){const l=zu>0?1-ph(f,.1,.34):1;anfang(o);tief(true);s.L.forEach(blatt5);platte(wo.x,wo.y,0,kb*misch(.6,1,l),s.dr);tief(false);g.save();g.globalAlpha=l;auftragen(g,o);g.restore()}
  stoss(g,o,s.m,s.knall);
  /* die echte Sprechblase der App stellt die Frage */
  if(fr>0){const q=feder(fr),[zx,zy]=hp(o,ICH[0]+ICH[2]/2,ICH[1]+ICH[3]/2),h2=weich(teil(f,.06,.34)),k0=breit?1.5:1.3,x=misch(wo.x+(breit?Rk*.2:0),zx,h2),y=misch(breit?44:misch(48,36,tx),zy,h2),k=misch(k0*misch(.5,1,q),o.hk,h2);const b=lager.ich||(lager.ich=schnitt(B.hChat2,...ICH,15));
    g.save();g.globalAlpha=klemm(fr*3)*(1-ph(f,.36,.4));g.translate(x,y);g.scale(k,k);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=26*o.D;g.drawImage(b.c,-b.w/2,-b.h/2,b.w,b.h);g.restore()}}

UNTERLAGEN[7]=gedanken;
