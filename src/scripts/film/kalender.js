/* Szene 4: Kalender leicht im Hintergrund, dann Text, dann das echte Fenster „Lernempfehlung“. Der Kalender liegt als Raum aus den echten Terminkacheln der App.
   Ablauf e 0..1: 0-.13 Handy geht, .09-.5 Kalender entsteht, .5-.6 Text, .62-.86 Fenster, danach steht alles */
import { klemm, misch, weich, ph, zf, PI, TAU, B, schnitt } from './szenen.js';
const KZ={weg:[0,.13],bau:[.09,.5],text:[.5,.6],fen:[.62,.86]};
const FEN={w:358,h:319.4,box:[35,142.7,58,64]};                         /* echtes Fenster aus der App, box = Datum-Feld darin */
const GO='212,180,122';
const raus=(t,p=3)=>1-Math.pow(1-klemm(t),p);
/* Hinter dem Text tritt der Kalender noch weiter zurück */
function hinterText(c,o,b){if(b<=0)return;c.save();c.globalCompositeOperation='destination-out';let v;if(o.breit){v=c.createLinearGradient(o.tx-210,0,o.tx-24,0)}else v=c.createLinearGradient(0,o.ty-60,0,o.ty+30);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${.86*b})`);c.fillStyle=v;c.fillRect(0,0,o.W,o.H);c.restore()}

/* Echte Terminkacheln der App (JAN / 14) liegen als Boden im Raum, Woche für Woche landen sie, das Fenster steigt aus dem Prüfungstag auf ==== */
const boden=document.createElement('canvas'),KW=58,KH=64,NEIG=.62;let kacheln=null,stand='',schein=null;
/* weicher goldener Schein des Fensters, einmal klein gezeichnet (spart Rechenzeit je Bild) */
const glanz=()=>{if(!schein){schein=document.createElement('canvas');schein.width=229;schein.height=210;const g=schein.getContext('2d');g.shadowColor='rgb(212,170,95)';g.shadowBlur=26;g.shadowOffsetX=400;g.fillStyle='#000';g.beginPath();g.roundRect(25-400,25,179,160,12);g.fill()}return schein};
const kachel=(r,s)=>{if(!kacheln){kacheln=[];for(let i=0;i<77;i++)kacheln.push(schnitt(B.kacheln,(i%7)*64+3,Math.floor(i/7)*70+3,KW,KH,18))}return kacheln[(r+4)*7+s]};
/* kleinere Fassungen, damit Schrift in der Ferne sauber bleibt */
const halb=(q)=>{if(!q.halb){const c=document.createElement('canvas');c.width=Math.ceil(q.c.width/2);c.height=Math.ceil(q.c.height/2);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q.c,0,0,c.width,c.height);q.halb={c}}return q.halb};
function raum(z,o,e){
  const{W,H,D,breit}=o,m=klemm((e-KZ.bau[0])/(KZ.bau[1]-KZ.bau[0])),tx=ph(e,...KZ.text),f=klemm((e-KZ.fen[0])/(KZ.fen[1]-KZ.fen[0]));
  const s0=breit?Math.min(W*.095,H*.2):W*.158,d0=9.5,F=s0*d0,zx=breit?o.fx:W/2,zy=breit?H*.56:misch(H*.5,o.frei*.58,tx),fahrt=misch(3.6,0,weich(klemm(e/.6)));
  /* Boden um NEIG gekippt; V zeigt auf dem Boden vom Betrachter weg, h steht senkrecht darauf */
  const pr=(X,V,h,u,w,phi)=>{const y=V*Math.cos(NEIG)+h*Math.sin(NEIG)+w*Math.cos(phi),t=V*Math.sin(NEIG)-h*Math.cos(NEIG)+w*Math.sin(phi)+d0+fahrt;const q=F/t;return[zx+(X+u)*q,zy-y*q,t]};
  const c=boden.getContext('2d'),neu=[W,H,D,breit,m,tx,fahrt,zx,zy].join(),alt=stand===neu;stand=neu;   /* steht der Boden still, bleibt sein Bild */
  const hb=.455,vb=hb*KH/KW,ra=18/KW*hb*2;
  const umriss=(c,P)=>{c.beginPath();let erst=1;for(const[eu,ev,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){const w=(a+i/5)*PI/2,[x,y]=P(eu*(hb-ra)+Math.cos(w)*ra,ev*(vb-ra)+Math.sin(w)*ra);erst?c.moveTo(x,y):c.lineTo(x,y);erst=0}c.closePath()};
  const lege=(c,r,s)=>{const zu=zf(r*13+s+60,3),q=klemm((m-Math.max(0,r+2)*.055-zu*.16-Math.abs(s-3)*.02)/.27);if(q<=0)return null;const w=raus(q,2.8),phi=NEIG-(1-w)*1.5,X=(s-3)*(1+(1-w)*.7),V=(2-r)*1.13,h=(1-w)*(2.4+zu*2.4),P=(u,v)=>pr(X,V,h,u,v,phi);return P(0,-vb)[2]<1.7?null:{P,q,b:kachel(r,s)}};
  const male=(c,k)=>{const{P}=k,br=(P(hb,-vb)[0]-P(-hb,-vb)[0])*D;let b=k.b;while(b.c.width>br*1.5&&b.c.width>40)b=halb(b);const n=6,fx=b.c.width,fh=b.c.height/n;for(let i=0;i<n;i++){const v0=vb-2*vb*i/n,v1=vb-2*vb*(i+1)/n,[l0,y0]=P(-hb,v0),[r0]=P(hb,v0),[l1,y1]=P(-hb,v1),[r1]=P(hb,v1);if(y1-y0<.05)continue;c.save();c.transform((r0-l0+r1-l1)/2/fx,0,(l1+r1-l0-r0)/2/fh,(y1-y0)/fh,(l0+r0)/2-(r0-l0+r1-l1)/4,y0);c.drawImage(b.c,0,i*fh,fx,fh,0,0,fx,fh+(i<n-1?.7*fh/(y1-y0):0));c.restore()}};
  if(!alt){if(boden.width!==z.canvas.width||boden.height!==z.canvas.height){boden.width=z.canvas.width;boden.height=z.canvas.height}
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,boden.width,boden.height);
  for(let r=-4;r<7;r++)for(let s=0;s<7;s++){const k=lege(c,r,s);if(!k||(r===2&&s===3))continue;c.setTransform(D,0,0,D,0,0);c.globalAlpha=klemm(k.q*4);male(c,k);const li=Math.sin(klemm((k.q-.6)/.4)*PI);if(li>0){umriss(c,k.P);c.globalAlpha=li*.8;c.strokeStyle='#D4B47A';c.lineWidth=1.5;c.stroke()}}
  /* hinten verschwindet der Boden im Dunkel */
  c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='destination-out';const ho=pr(0,(2+3.6)*1.13,0,0,0,NEIG)[1],hu=pr(0,1.5*1.13,0,0,0,NEIG)[1],nv=c.createLinearGradient(0,ho,0,hu);nv.addColorStop(0,'rgba(0,0,0,1)');nv.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=nv;c.fillRect(0,0,W,Math.max(hu,1));c.globalCompositeOperation='source-over'}
  z.save();z.setTransform(1,0,0,1,0,0);z.globalAlpha=misch(.68,.46,tx)*misch(1,.85,f);z.drawImage(boden,0,0);z.restore();hinterText(z,o,tx);
  const li=ph(m,.92,1)*misch(.5,1,ph(f,0,.3))*(1-.55*ph(f,.6,1)),kz=lege(z,2,3);
  if(kz){const an=ph(m,.88,1);z.save();z.globalAlpha=klemm(kz.q*4)*misch(misch(.68,.46,tx),1,an);if(an>0){umriss(z,kz.P);z.fillStyle='#242427';z.shadowColor=`rgba(${GO},${.9*an})`;z.shadowBlur=38*o.D;z.fill();z.shadowBlur=0}male(z,kz);if(an>0){umriss(z,kz.P);z.globalAlpha=an;z.strokeStyle='#E3C48A';z.lineWidth=2;z.stroke()}z.restore()}
  if(li>0){const b=s0*.4,zo=pr(0,vb,0,0,0,NEIG)[1],hh=zo-H*.02;z.save();z.globalCompositeOperation='lighter';const v=z.createLinearGradient(0,zo,0,zo-hh);v.addColorStop(0,`rgba(226,178,96,${.26*li})`);v.addColorStop(1,'rgba(226,178,96,0)');z.fillStyle=v;z.beginPath();z.moveTo(zx-b,zo);z.lineTo(zx-b*1.9,zo-hh);z.lineTo(zx+b*1.9,zo-hh);z.lineTo(zx+b,zo);z.closePath();z.fill();
    for(let j=0;j<26;j++){const t=(zf(j,4)+e*3.2*(.5+zf(j,8)))%1,x=zx+(zf(j,5)-.5)*b*2*(1+t*.9),y=zo-t*hh;z.globalAlpha=Math.sin(t*PI)*li*.8;z.fillStyle='#F3DCA8';z.beginPath();z.arc(x,y,.7+zf(j,6)*1.5,0,TAU);z.fill()}z.restore()}
  if(f<=0)return;
  const s=weich(klemm(f/.9)),k=misch(.2,1,s),y=misch(zy,o.fy,raus(f/.9,2.2)),kx=Math.max(.04,Math.sin(misch(.12,PI/2,raus(f/.8,2))));
  z.save();z.globalAlpha=ph(f,0,.16);z.translate(misch(zx,o.fx,s),y);z.scale(o.fk*k,o.fk*k*kx);{const al=z.globalAlpha;z.globalAlpha=al*misch(.8,.3,s);z.drawImage(glanz(),-FEN.w/2-50,-FEN.h/2-50,FEN.w+100,FEN.h+100);z.globalAlpha=al}z.drawImage(B.fenster.c,-FEN.w/2,-FEN.h/2,FEN.w,FEN.h);z.restore()}

export{KZ,FEN,raum as kalenderRaum};
