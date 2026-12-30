/* Bausteine und Szenen des Scroll-Films. Maße: Handy 412 x 910, darin liegt der Bildschirm bei 11/11 */
const klemm=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),misch=(a,b,t)=>a+(b-a)*t,weich=(x)=>x*x*(3-2*x),ph=(t,a,b)=>weich(klemm((t-a)/(b-a)));
const feder=(x)=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);                     /* schießt leicht über */
const zf=(i,n=1)=>{const v=Math.sin((i+1)*12.9898*n+n*4.137)*43758.5453;return v-Math.floor(v)};  /* fester Zufall */
const GOLD='#D4B47A',PI=Math.PI,TAU=PI*2;
/* Bildteile in public/film: [Breite, Höhe] im Maß des Handys */
const MASS={"hTz":[412,910],"kacheln":[448,770],"fenster":[358,319.4],"rahmen":[412,910],"editor":[412,910],"kalender":[412,910],"unterlagen":[412,910],"assistent":[412,910],"gruppe":[412,910],"chat":[412,910],"duell":[412,910],"sieg":[412,910],"editorvoll":[412,910],"assistentleer":[412,910],"chatleer":[412,910],"frage":[412,910],"frage0":[412,910],"kv":[360,238],"kr":[360,238],"k1":[210,138],"k2":[210,138],"k3":[210,138],"nein":[170,54],"neind":[170,54],"ja":[156,54],"t3":[200,216],"t4":[200,216],"t5":[200,216],"t6":[200,216],"blatt":[340,440],"q1":[288,66],"q2":[288,66],"q3":[288,66],"q4":[288,66],"seite":[340,480],"leer":[340,480],"robo":[176,176],"fuchs":[176,176],"panda":[176,176],"coin":[64,64],"krone":[140,100],"ki":[44,45],"hOrdner":[412,910],"hMit0":[412,910],"hMit2":[412,910],"s_bio":[595,842],"s_mit":[595,842],"s_eng":[595,842],"s_mat":[595,842],"s_ges":[595,842],"s_che":[595,842],"hChat0":[412,910],"hChat1":[412,910],"hChat2":[412,910],"hKlNach":[412,910],"hKlNach0":[412,910],"kxl":[1406,1988],"kxf":[1406,1988]};
const B={};                                                                                        /* Bilder: {c,w,h,r} */
function schnitt(q,x,y,w,h,r=0){const f=q.c.width/q.w,c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*f));c.height=Math.max(1,Math.round(h*f));const g=c.getContext('2d');g.scale(f,f);if(r){g.beginPath();g.roundRect(0,0,w,h,r);g.clip()}g.drawImage(q.c,-x,-y,q.w,q.h);return{c,w,h,r}}
function laden(mass){return Promise.all(Object.entries(mass).map(([n,[w,h]])=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');if(/^(robo|fuchs|panda)$/.test(n)){x.beginPath();x.arc(c.width/2,c.height/2,c.width*.496,0,TAU);x.clip()}x.drawImage(i,0,0);B[n]={c,w,h,r:w===412?67:n[0]==='k'&&w>200?20:/^(robo|fuchs|panda|coin)$/.test(n)?999:/^(nein|neind|ja)$/.test(n)?99:n[0]==='t'?44:10};ok()};i.onerror=no;i.src='/film/'+n+'.webp'})))}
/* Teil eines Bildschirms, das an seinem echten Platz liegt. q: Koordinaten im 320er Bild, e: im 390er Editor */
const lager={};
const tq=(n,x,y,w,h,r=12)=>{const k=[n,x,y].join();const X=11+x*1.21875,Y=55+y*1.21875,W=w*1.21875,H=h*1.21875;return{s:lager[k]||(lager[k]=schnitt(B[n],X,Y,W,H,r)),x:X+W/2,y:Y+H/2}};
const te=(n,x,y,w,h,r=12)=>{const k=[n,x,y].join();return{s:lager[k]||(lager[k]=schnitt(B[n],11+x,55+y,w,h,r)),x:11+x+w/2,y:55+y+h/2}};
const st=(n,x,y,m={})=>({s:B[n],x,y,...m});
function mal(g,p){
  const a=p.a===undefined?1:p.a;if(a<=.003)return;const f=1/(1-(p.z||0)/1500),k=(p.k||1)*f;if(f<=0||k<=0)return;
  g.save();g.globalAlpha*=klemm(a);g.translate(206+(p.x-206)*f,455+(p.y-455)*f);if(p.r)g.rotate(p.r);
  g.scale(k*Math.max(.02,Math.abs(Math.cos(p.ry||0))),k*Math.max(.02,Math.abs(Math.cos(p.rx||0))));
  if(p.glut){g.shadowColor=p.gf||'rgba(212,180,122,.8)';g.shadowBlur=p.glut}
  g.drawImage(p.s.c,-p.s.w/2,-p.s.h/2,p.s.w,p.s.h);g.restore()}
/* echte Drehung um die Hochachse: Streifen mit Fluchtpunkt */
function klapp(g,vorn,hinten,x,y,k,w){const c=Math.cos(w),s=c>=0?vorn:hinten,d=1500,n=56,sn=Math.sin(w)*(c>=0?1:-1),co=Math.abs(c),bw=s.c.width/n,W=s.w/n;g.save();g.translate(x,y);g.scale(k,k);if(co>.997){g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);return g.restore()}
  const px=(u)=>u*co/(1+u*sn/d);for(let i=0;i<n;i++){const u=-s.w/2+i*W,m=1/(1+(u+W/2)*sn/d),x0=px(u),x1=px(u+W);g.drawImage(s.c,i*bw,0,bw,s.c.height,x0,-s.h/2*m,x1-x0+.6,s.h*m)}g.restore()}
function finger(g,x,y,t){if(t<=0||t>=1)return;const an=ph(t,0,.35),dr=ph(t,.38,.5)*(1-ph(t,.6,.72)),weg=ph(t,.75,1);g.save();g.globalAlpha*=an*(1-weg);g.translate(x+(1-an)*150,y+(1-an)*190);
  const r=24-dr*6;const v=g.createRadialGradient(0,0,2,0,0,r);v.addColorStop(0,'rgba(255,244,220,.95)');v.addColorStop(1,'rgba(212,180,122,.55)');g.fillStyle=v;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
  const w=klemm((t-.48)/.34);if(w>0&&w<1){g.globalAlpha*=1-w;g.strokeStyle='#F0DDB4';g.lineWidth=3;g.beginPath();g.arc(0,0,24+w*70,0,TAU);g.stroke()}g.restore()}
function funkenregen(g,x,y,t,n,weit,saat=1,farbe='240,221,180'){if(t<=0||t>=1)return;g.save();g.lineCap='round';for(let i=0;i<n;i++){const w=zf(i,saat)*TAU,v=(.35+zf(i,saat+1)*.65)*weit,q=1-Math.pow(1-t,3),q0=1-Math.pow(1-Math.max(0,t-.05),3),fx=x+Math.cos(w)*v*q,fy=y+Math.sin(w)*v*q+t*t*160;
  g.strokeStyle=`rgba(${farbe},${((1-t)*(.4+zf(i,saat+2)*.6)).toFixed(3)})`;g.lineWidth=1+zf(i,saat+3)*3;g.beginPath();g.moveTo(x+Math.cos(w)*v*q0,y+Math.sin(w)*v*q0+t*t*150);g.lineTo(fx,fy);g.stroke()}g.restore()}
const muenzen=(g,t,n=22)=>{for(let i=0;i<n;i++){const q=klemm((t-zf(i,5)*.45)/.55);if(q<=0||q>=1)continue;mal(g,{s:B.coin,x:206+(zf(i,6)-.5)*620,y:-90+q*q*1150,r:q*5*(zf(i,7)-.5),ry:q*14+i,k:.5+zf(i,8)*.6,a:Math.min(1,(1-q)*5)})}};
/* wackeln beim Aufprall */
const NAV=(n)=>tq(n,8,625,304,58,26),KOPF=(n)=>[tq(n,10,7,112,38,4),tq(n,271,8,39,38,10)];

/* ---- Szenen: f/n = Ausschnitt breit/schmal [x,y,Breite,Höhe], t = Teile, x = Zusatz, voll = fertiger Bildschirm ---- */
const HF=[206,455,430,930];
const editor={f:HF,n:[206,425,412,520],voll:'editor',t:(a)=>{const o=ph(a,.62,.9),k=1+o*.2,c={x:206,y:55+365*1.21875};const v=[...KOPF('editor'),...[[24,82,32,31],[69,82,32,31],[106,82,31,31],[150,82,69,31],[223,82,47,31],[24,130,124,32],[153,130,65,32],[222,130,31,32]].map((r)=>tq('editor',...r)),tq('editor',85,178,152,32,19),tq('editor',98,476,124,33,19),tq('editor',120,534,79,27,16),NAV('editor')];
  const karte=tq('editor',12,266,296,198,18),ti=tq('editorvoll',40,282,240,30,2),bi=tq('editorvoll',78,323,166,126,9);karte.karte=1;
  const e1=feder(klemm(a/.32)),e2=feder(klemm((a-.22)/.38));karte.k=k;karte.glut=o*60;karte.gf='rgba(212,160,70,.75)';ti.k=k*misch(1.8,1,e1);ti.a=klemm(a*9);ti.x-=(1-e1)*520;ti.r=(1-e1)*-.5;ti.y=c.y+(ti.y-c.y)*k;bi.k=k*misch(.3,1,e2);bi.a=klemm((a-.22)*9);bi.x+=(1-e2)*560;bi.y=c.y+(bi.y-c.y)*k-(1-e2)*420;bi.r=(1-e2)*2.4;return[...v,karte,ti,bi]}};
const lernen={f:[206,455,470,560],n:[206,455,430,450],t:(a)=>{const w=ph(a,.06,.32),kn=feder(klemm((a-.32)/.16)),dr=ph(a,.575,.6),weg=ph(a,.72,1),l=[];const kp=lernen.lage(a);
    if(w<=0||w>=1)l.push({s:w<.5?B.kv:B.kr,x:206,y:kp.y,k:kp.k,a:kp.a,r:kp.r,glut:dr*70*(1-weg),gf:'rgba(224,80,72,.9)'});
    if(kn>0){const d=dr*(1-ph(a,.64,.7));l.push({s:dr>.5?B.neind:B.nein,x:114,y:600+(1-kn)*160,k:1-d*.1,a:klemm(kn*2)*(1-ph(a,.74,.9)),glut:dr*30*(1-weg),gf:'rgba(224,80,72,.9)'},{s:B.ja,x:294,y:600+(1-kn)*160,a:klemm(kn*2)*(1-ph(a,.62,.76)*.999)})}return l},
  lage:(a)=>{const weg=ph(a,.72,1);return{y:400-weg*30,k:1.08-weg*.34,a:1-weg,r:-weg*.05}},
  x:(g,a)=>{const w=ph(a,.06,.32),kp=lernen.lage(a);if(w>0&&w<1)klapp(g,B.kv,B.kr,206,kp.y-Math.sin(w*PI)*(innerWidth<1000?-16:30),kp.k*(1+Math.sin(w*PI)*(innerWidth<1000?.03:.12)),w*PI);finger(g,114,606,(a-.44)/.3)}};
const flaeche=()=>{if(lager.fl)return lager.fl;const q=B.frage,f=q.c.width/q.w,c=document.createElement('canvas');c.width=358*f;c.height=477*f;const g=c.getContext('2d');g.scale(f,f);g.beginPath();g.roundRect(0,0,358,477,18);g.clip();g.drawImage(q.c,-27,-306,q.w,q.h);
  for(let y=70;y<460;y+=56)g.drawImage(q.c,27*f,(55+324)*f,358*f,56*f,0,y,358,56);g.drawImage(q.c,27*f,(55+324)*f,358*f,40*f,0,30,358,40);g.drawImage(q.c,27*f,(306+455)*f,358*f,22*f,0,455,358,22);return lager.fl={c,w:358,h:477,r:18}};
/* Antwortzeile ohne die Griffe der Auswahl: rechtes Ende kommt von einer nicht ausgewählten Zeile gleicher Farbe */
const zeile=(n,y,y2)=>{const k='z'+n+y;if(lager[k])return lager[k];const a=te(n,46,y-1,300,43,11).s;if(y2===undefined)return lager[k]=a;const b=te(n,46,y2-1,300,43,11).s,f=a.c.width/300,c=document.createElement('canvas');c.width=a.c.width;c.height=a.c.height;const g=c.getContext('2d');g.drawImage(b.c,0,0);g.drawImage(a.c,16*f,6*f,220*f,31*f,16*f,6*f,220*f,31*f);return lager[k]={c,w:300,h:43,r:11}};
const frage={f:HF,n:[206,330,412,520],kam:[205,.05,.4],voll:'frage',t:(a)=>{const r1=a>.2,r2=a>.55,e=(y)=>(t)=>1+Math.sin(klemm((a-y)/.12)*PI)*.07;
  const l=[te('frage',30,34,38,38),te('frage',85,34,38,38),te('frage',129,34,38,38),te('frage',184,34,66,38),te('frage',256,34,83,38),te('frage',345,34,40,38),te('frage',30,93,150,38),te('frage',186,93,79,38),te('frage',271,93,38,38),te('frage',326,93,38,38),{s:flaeche(),x:206,y:544.5}];
  const chip=te('frage',89,205,211,26,13),erk=te('frage',56,162,187,31,16),ras=te('frage',251,165,84,26,13);
  if(r1)l.push(chip);else{const c=te('frage0',93,239,204,26,13);c.y=chip.y;c.x=chip.x;c.k=1.04;l.push(c)}
  if(r2)l.push({...erk,k:e(.58)()},ras);else{const c=te('frage0',34,162,322,31,16);l.push(c)}
  l.push(te('frage',47,279,298,42,10));
  [[384,418,1,.2],[460,494,0],[522,556,1,.55],[584,619,0]].forEach(([y,y0,ok,wann])=>{const Y=55+y-1+21.5,g={s:zeile('frage',y,y===522?384:undefined),x:207,y:Y},r={s:zeile('frage0',y0,y0===619?418:undefined),x:207,y:Y};const an=ok&&a>wann;l.push(an?{...g,k:e(wann)(),glut:26*(1-ph(a,wann+.05,wann+.25)),gf:'rgba(150,210,170,.9)'}:r)});l.push(NAV('frage'));return l},
  x:(g,a)=>{finger(g,160,461,(a-.05)/.32);finger(g,190,599,(a-.4)/.32)}};

/* Klausurblatt, gemeinsam für alle drei */

/* ==== Entwurf 1: Bildschirme aus echten Teilen ==== */

/* ==== Entwurf 2: große Zeichen, die aus Funken entstehen ==== */
const netz=[['robo',206,250],['panda',30,590],['fuchs',382,590]];
const gruppeO={f:[206,435,560,640],n:[206,435,520,600],t:(a)=>{const l=netz.map(([n,x,y],i)=>st(n,x,y+Math.sin(a*9+i*2)*7,{k:.92,glut:30}));[[25,207,269,69,330,440,.12],[25,285,165,51,110,360,.36],[124,416,170,58,250,700,.6]].forEach(([x,y,w,h,X,Y,ab])=>{const t=feder(klemm((a-ab)/.18));if(t>0)l.push({...tq('chat',x,y,w,h,14),x:X,y:Y,k:misch(.2,1.2,t),a:klemm(t*3)})});return l},
  vor:(g,a)=>{g.save();g.strokeStyle='rgba(212,180,122,.55)';g.lineWidth=2.5;for(let i=0;i<3;i++){const p=netz[i],q=netz[(i+1)%3];g.beginPath();g.moveTo(p[1],p[2]);g.lineTo(q[1],q[2]);g.stroke();for(let j=0;j<3;j++){const t=(a*2.4+j/3)%1;g.fillStyle='#F0DDB4';g.shadowColor=GOLD;g.shadowBlur=16;g.beginPath();g.arc(misch(p[1],q[1],t),misch(p[2],q[2],t),5,0,TAU);g.fill()}}g.restore()}};
const block=(g,x,y,w,h,o,u,n)=>{const v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,o);v.addColorStop(1,u);g.fillStyle=v;g.beginPath();g.roundRect(x,y,w,h,[12,12,4,4]);g.fill();g.fillStyle=n==='1'?'#1E1B16':'#F3EEE6';g.textAlign='center';g.font='400 58px "Instrument Serif",serif';g.fillText(n,x+w/2,y+62)};
const duellO={f:[206,440,480,620],n:[206,440,470,540],t:(a)=>{const s=ph(a,.05,.5),l=[st('robo',310,560-s*190,{k:.86,glut:s*50}),st('panda',104,560-s*80,{k:.78})],c=klemm((a-.5)/.2);if(c>0){const q=c<.7?Math.pow(c/.7,2):1-Math.sin((c-.7)/.3*PI)*.06;l.push(st('krone',310,misch(-120,264,q),{k:.95,r:(1-c)*2,a:klemm(c*4),glut:30}))}return l},
  vor:(g,a)=>{const s=ph(a,.05,.5);block(g,20,700-40-s*80,168,40+s*80,'#6d6962','#3a3835','2');block(g,224,700-40-s*190,172,40+s*190,'#D4B47A','#8f7038','1')},x:(g,a)=>{funkenregen(g,310,280,klemm((a-.64)/.3),50,330,9);muenzen(g,klemm((a-.55)/.6),18)}};

/* ==== Entwurf 3: die Pulslinie arbeitet mit ==== */
const zack=(t)=>{const p=[[0,0],[.3,0],[.36,-.16],[.41,0],[.45,.2],[.5,-1],[.55,.62],[.6,0],[.68,-.2],[.75,0],[1,0]];for(let i=1;i<p.length;i++)if(t<=p[i][0])return misch(p[i-1][1],p[i][1],(t-p[i-1][0])/(p[i][0]-p[i-1][0]));return 0};

/* ---- Aktuelle Version: Netzwerk und Duelle aus „Funken“, Nachrichten ohne Kasten drumherum, Konfetti statt Münzen ---- */
/* echte Nachricht aus der App freistellen. bl: Blase [x,y,b,h,Ecken], av: Profilbild [x,y,r], na: Name und Uhrzeit [x,y,b,h], alles im Ausschnitt r */
function nachricht(r,bl,av,na){const k='frei'+r.join();if(lager[k])return lager[k];const q=tq('chat',...r,0).s,f=q.c.width/q.w,c=document.createElement('canvas');c.width=q.c.width;c.height=q.c.height;const g=c.getContext('2d',{willReadFrequently:true});
  const [x,y,w,h]=na.map((v)=>Math.round(v*f)),d=q.c.getContext('2d').getImageData(x,y,w,h),p=d.data,hell=(i)=>Math.max(p[i],p[i+1],p[i+2]);let m=60;for(let i=0;i<p.length;i+=4)m=Math.max(m,hell(i));
  for(let i=0;i<p.length;i+=4){p[i+3]=Math.round(klemm((hell(i)-30)/(m-30))*255);p[i]=p[i+1]=p[i+2]=m}g.putImageData(d,x,y);                      /* nur die Schrift bleibt, der Grund wird durchsichtig */
  g.scale(f,f);const teil=(form)=>{g.save();g.beginPath();form();g.clip();g.drawImage(q.c,0,0,q.w,q.h);g.restore()};teil(()=>g.roundRect(...bl));if(av)teil(()=>g.arc(...av,0,TAU));
  return lager[k]={c,w:q.w,h:q.h,r:0}}
const POST=[[[25,207,269,69],[39.6,23.9,287.3,59,[16,16,16,4]],[15.5,70,13.2],[38,4,62,14.5],330,449,.12],[[25,285,165,51],[39.6,22.9,159,38,[16,16,16,4]],[15.7,47.500,13.2],[38,3.5,62,14.5],110,360,.36],[[124,416,170,58],[.6,28.4,206.2,41.2,[16,16,4,16]],null,[0,10.5,34,13],250,686,.6]];
const gruppeA={...gruppeO,t:(a)=>{const l=gruppeO.t(0);netz.forEach((q,i)=>{l[i].y=q[2]+Math.sin(a*9+i*2)*7});POST.forEach(([r,bl,av,na,x,y,ab])=>{const t=feder(klemm((a-ab)/.18));if(t>0)l.push({s:nachricht(r,bl,av,na),x,y,k:misch(.2,1.2,t),a:klemm(t*3)})});return l}};
const duellA={...duellO,x:(g,a)=>funkenregen(g,310,280,klemm((a-.64)/.3),50,330,9)};
/* Konfetti der App (kkmDuelConfetti und dlFall in 50-modal-lernen): 70 Teilchen, dieselben Werte, s = Sekunden seit dem Sieg */
const KONFETTI=['#D4B47A','#B8924F','#9BCBA8','#E8907C','#F0DDB4'],KONFETTI_ENDE=6.9;
function konfetti(g,W,H,s){if(s<=0||s>=KONFETTI_ENDE)return;g.save();g.globalAlpha=.9;for(let i=0;i<70;i++){const t=(s-((i*7)%25)/10)/(2.4+((i*13)%20)/10);if(t<=0||t>=1)continue;g.save();g.translate((i*37)%100/100*W+4,-13+t*1.1*H);g.rotate((i*29%180)*(1-t)*PI/180);g.fillStyle=KONFETTI[i%5];g.beginPath();g.roundRect(-4,-7,8,14,2);g.fill();g.restore()}g.restore()}

/* Aktuelle Version: wächst Szene für Szene. Je Eintrag: Übergang (1 Splitter, 2 Funken, 3 Puls) in die Szene hinein, Szene selbst */
const AUSWAHL=[{ueber:1,szene:editor},{ueber:1,szene:lernen},{ueber:'handy',szene:{...frage,ganz:true}},{ueber:'kalender',szene:{f:[206,455,620,560],n:[206,455,560,520],t:()=>[]}},{ueber:'scan',szene:{f:[206,455,620,560],n:[206,455,560,520],t:()=>[]}},{ueber:'sturm',szene:{f:[206,455,620,560],n:[206,455,560,520],t:()=>[]}},{ueber:'netz',szene:{f:[206,455,620,560],n:[206,455,560,520],t:()=>[]}},{ueber:'klausur',szene:{f:[206,455,620,560],n:[206,455,560,520],t:()=>[]}},{ueber:2,szene:gruppeA},{ueber:2,szene:duellA}];
/* Szene 4 läuft von P 3.72 bis 4.72 (kalender.js), 5 bis 5.72 und 6 bis 6.72 (unterlagen.js), 7 bis 7.72 (assistent.js), 8 bis 8.72 (klausur.js), 9 und 10 laufen wie in „Funken“ */
const DEHNUNG=[{ab:2.72,bis:3.18,plus:.75},{ab:3.72,bis:4.72,plus:2.6},{ab:4.72,bis:5.72,plus:4.4},{ab:5.72,bis:6.72,plus:4.4},{ab:6.72,bis:7.72,plus:5},{ab:7.72,bis:8.72,plus:5}];   /* Szene 3 bekommt mehr Scrollweg, damit man die Teile fliegen sieht */
const FILM=AUSWAHL.map((x)=>x.szene);
/* fertige Szene zeichnen (ohne Auftritt und Abgang) */
function szene(g,z,a,ohneKarte){if(z.voll){mal(g,{s:B[z.voll],x:206,y:455})}z.vor&&z.vor(g,a);let l=z.t(a);if(ohneKarte){l=l.slice(0,-3);g.fillStyle='#161618';g.beginPath();g.roundRect(22,376,368,246,20);g.fill()}for(const p of l)mal(g,p);z.x&&z.x(g,a)}
/* Das Gerät darf die Grafik im Hintergrund wegnehmen: danach neu einrichten und einmal neu zeichnen */
const wach={neu:0};
function glWach(c,an){c.addEventListener('webglcontextlost',(e)=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>{an();wach.neu++})}
export { AUSWAHL, B, DEHNUNG, FILM, GOLD, KONFETTI_ENDE, MASS, PI, TAU, feder, funkenregen, glWach, klapp, klemm, konfetti, laden, lager, lernen, mal, misch, ph, schnitt, szene, tq, wach, weich, zack, zf };
