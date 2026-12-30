/* Szene 8: KI-Klausuren mit der echten Klausur der App (PDF, leer und von der KI korrigiert): Papierflieger (flieger.js), blaue Antworten, Rotstift,
   die eingekreiste 2 wird zum Notenring unter „Deine Versuche“. Ablauf e 0..1 wie Szene 5 bis 7 (UZ), alles liegt im Raum (unterlagen.js) */
import { klemm, misch, weich, ph, PI, TAU } from './szenen.js';
import { RAUM, UNTERLAGEN, UZ } from './unterlagen.js';
import { FLIEGER } from './flieger.js';
const{EXTRA,HP,matrix,punkt,sicht,anfang,blatt5,auftragen,hp,handy,spitze,raus,teil,weit}=RAUM;
/* Maße im Bild der Klausur: 1406 x 1988, das Blatt ist 1660 hoch, darunter liegt Frage 4 von der zweiten Seite */
const BB=1406,BH=1988,SH=1660,GANZ=[0,0,BB,SH];
const BLAU=[[140,655,300,42],[140,981,660,42],[140,1338,34,38]],ROT={satz:[140,798,660,56],p1:[1150,556,66,54],p2:[1104,884,114,52],h3:[1134,1178,42,42],m3:[92,1332,40,44],h4:[1134,1684,42,42],m4:[92,1800,40,42]};
const ZWEI_ROT='M159 -23Q155 -25 147.5 -30.5Q140 -36 132.5 -43.5Q125 -51 122 -57Q119 -62 122.5 -75.0Q126 -88 130 -88Q133 -86 140.0 -95.0Q147 -104 154.0 -114.5Q161 -125 161 -127Q162 -131 166.5 -133.5Q171 -136 175 -139Q180 -147 188.5 -155.5Q197 -164 202 -170Q210 -180 231.0 -200.0Q252 -220 272 -241Q293 -264 309.0 -281.5Q325 -299 326 -306Q326 -306 329.5 -309.5Q333 -313 338 -316Q343 -319 351.5 -326.0Q360 -333 366 -339Q368 -347 377.5 -361.5Q387 -376 397 -386Q405 -398 412.0 -412.5Q419 -427 421 -434Q424 -445 421.0 -447.5Q418 -450 396 -457Q372 -465 343.5 -463.5Q315 -462 280 -437Q266 -434 254.5 -429.0Q243 -424 235 -425Q231 -427 226.0 -434.0Q221 -441 215 -447L205 -468L236 -485Q277 -511 310.5 -521.0Q344 -531 372 -522Q383 -522 392.0 -519.5Q401 -517 401 -517Q409 -518 421.0 -508.5Q433 -499 444.5 -485.0Q456 -471 462 -457Q478 -433 472.5 -406.5Q467 -380 442 -343Q437 -337 420.0 -318.0Q403 -299 381.5 -275.5Q360 -252 342.5 -234.0Q325 -216 320 -211Q313 -208 296.5 -190.5Q280 -173 261.5 -152.5Q243 -132 230.5 -116.5Q218 -101 220 -101Q219 -97 223.0 -97.5Q227 -98 236 -101Q251 -106 275.5 -111.0Q300 -116 326.0 -119.5Q352 -123 371.5 -124.0Q391 -125 394 -122Q396 -117 397.5 -118.5Q399 -120 399 -120Q401 -127 424.5 -124.0Q448 -121 467 -115Q478 -112 484.5 -110.0Q491 -108 491 -104Q491 -104 493.5 -99.5Q496 -95 502 -88Q518 -75 506.0 -71.0Q494 -67 454 -74Q428 -74 411 -71Q407 -69 394.0 -69.0Q381 -69 369 -68Q351 -70 333.0 -66.5Q315 -63 290 -55Q281 -52 262.0 -46.0Q243 -40 221.0 -34.0Q199 -28 181.5 -25.0Q164 -22 159 -23Z';
const PR=new Path2D(ZWEI_ROT);
const KREIS={nach:[87,569.4,120]};   /* Plätze im Handy 412 x 910 */
EXTRA.push('kxl','kxf');
function schein(g,x,y,r,a,f='226,170,86'){if(a<=.003||r<=0)return;g.save();g.globalCompositeOperation='lighter';const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${f},${a})`);v.addColorStop(.35,`rgba(${f},${a*.42})`);v.addColorStop(1,`rgba(${f},0)`);g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const spaet=(f)=>teil(f,.1,1);
const auftritt=(o,f)=>({a:ph(f,.0,.26),k:misch(.94,1,raus(teil(f,0,.3))),dy:(1-raus(teil(f,0,.3)))*o.H*.12});
const daneben=(o,tx,y0=.5)=>o.breit?{x:misch(o.W/2,o.hx,tx),y:o.H/2}:{x:o.W/2,y:misch(o.H*y0,(o.frei-20)/2,tx)};

/* Ausschnitt r der Klausur auf dem Blatt q (q.R = Bereich, den q zeigt). lz hebt ihn an */
function stueck(q,r,n='kxf',ti=0,a=1,lz=0){if(a<=0||r[2]<=.5||r[3]<=.5)return;const R=q.R||GANZ,k=q.b/R[2],p=punkt(matrix(q.dreh),(r[0]+r[2]/2-R[0]-R[2]/2)*k,(r[1]+r[3]/2-R[1]-R[3]/2)*k,lz);
  blatt5({...q,bieg:0,t:n,ti,au:[r[0]/BB,r[1]/BH,r[2]/BB,r[3]/BH],x:q.x+p[0],y:q.y+p[1],z:q.z+p[2],b:r[2]*k,hp:r[3]/r[2],a:(q.a===undefined?1:q.a)*a,rad:0})}
const auf=(q,r,t)=>stueck(q,[r[0],r[1],r[2]*klemm(t),r[3]]);                       /* von links nach rechts geschrieben */
function ort(o,q,x,y,lz=0){const R=q.R||GANZ,k=q.b/R[2],p=punkt(matrix(q.dreh),(x-R[0]-R[2]/2)*k,(y-R[1]-R[3]/2)*k,lz);return sicht(o,q.x+p[0],q.y+p[1],q.z+p[2])}
function schatten(g,o,q,a,n=.03){if(a<=0)return;const E=[[0,0],[BB,0],[BB,SH],[0,SH]].map(([x,y])=>ort(o,q,x,y));g.save();g.globalAlpha=a;g.shadowColor='#000';g.shadowBlur=q.b*.09*o.D;g.fillStyle='#000';g.beginPath();E.forEach(([x,y],i)=>i?g.lineTo(x+q.b*n*.6,y+q.b*n):g.moveTo(x+q.b*n*.6,y+q.b*n));g.fill();g.restore()}

/* ---- Füllhalter, die Spitze liegt bei 0,0 ---- */
function stift(g,o,x,y,s,w,a,hoch=0){if(a<=0)return;const form=()=>{g.beginPath();g.moveTo(-9,-46);g.lineTo(-14,-120);g.lineTo(-15,-330);g.quadraticCurveTo(-14,-352,0,-354);g.quadraticCurveTo(14,-352,15,-330);g.lineTo(14,-120);g.lineTo(9,-46);g.closePath()};
  g.save();g.globalAlpha=a*.42;g.translate(x-4000,y);g.rotate(w+.1);g.scale(s,s);g.shadowColor='#000';g.shadowBlur=(26+hoch*30)*s*o.D;g.shadowOffsetX=(4000+s*(14+hoch*50))*o.D;g.shadowOffsetY=s*(12+hoch*50)*o.D;g.fillStyle='#000';form();g.fill();g.restore();   /* nur der weiche Schatten, die Form selbst liegt außerhalb */
  
  g.save();g.globalAlpha=a;g.translate(x,y-hoch*s*50);g.rotate(w);g.scale(s,s);let v=g.createLinearGradient(-9,0,9,0);v.addColorStop(0,'#8F6B30');v.addColorStop(.4,'#FBE7B8');v.addColorStop(1,'#A67C39');g.fillStyle=v;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-3,-14,-9.5,-34);g.lineTo(-8,-48);g.lineTo(8,-48);g.lineTo(9.5,-34);g.quadraticCurveTo(3,-14,0,0);g.fill();g.strokeStyle='#4b3510';g.lineWidth=1;g.beginPath();g.moveTo(0,-2);g.lineTo(0,-28);g.stroke();g.fillStyle='#4b3510';g.beginPath();g.arc(0,-30,2.2,0,TAU);g.fill();
  v=g.createLinearGradient(-15,0,15,0);v.addColorStop(0,'#0c0c0e');v.addColorStop(.22,'#55555d');v.addColorStop(.36,'#26262b');v.addColorStop(.8,'#121215');v.addColorStop(1,'#2d2d33');g.fillStyle=v;form();g.fill();
  v=g.createLinearGradient(-15,0,15,0);v.addColorStop(0,'#7d5c28');v.addColorStop(.3,'#F6DDA6');v.addColorStop(.6,'#C79C52');v.addColorStop(1,'#7d5c28');g.fillStyle=v;g.fillRect(-9.6,-50,19.2,5);g.fillRect(-14.4,-126,28.8,8);g.fillRect(-15,-214,30,4);g.beginPath();g.roundRect(9,-322,5,100,2.5);g.fill();g.restore()}
/* Schlüsselbilder [Zeit, Werte...], weich dazwischen */
const gang=(K,a)=>{let i=0;while(i<K.length-2&&a>K[i+1][0])i++;const u=weich(teil(a,K[i][0],K[i+1][0]));return K[i].slice(1).map((v,j)=>misch(v,K[i+1][j+1],u))};
const ganz=(g,o,a)=>{g.save();g.globalAlpha=a;auftragen(g,o);g.restore()};             /* als ein Bild ausblenden, sonst scheinen die Ausschnitte durch */


function rotstift(g,o,e){const{W,H,breit}=o,a=teil(e,...UZ.akt),tx=ph(e,.49,.58),f=teil(e,...UZ.fen),h=auftritt(o,spaet(f)),wo=daneben(o,tx,.48);
  const b0=breit?Math.min(H*.86/(SH/BB),W*.42):Math.min(W*.84,H*.72/(SH/BB)),b1=breit?Math.min(H*.78/(SH/BB),W*.3):Math.min(W*.7,(o.frei-54)/(SH/BB)),nah=breit?Math.min(2.1,W*.62/(b0*.66)):2.05;
  /* Kamera: Zeit, Punkt auf dem Blatt, Nähe, Neigung */
  const K=[[.2,703,830,1,.62,-.1,-.16],[.36,703,830,1,.5,-.05,-.1],[.43,430,690,nah,.56,-.22,-.1],[.5,450,960,nah,.56,-.1,-.06],[.55,430,800,nah,.6,.2,-.12],[.67,470,820,nah,.58,-.14,-.07],[.71,1080,610,nah,.56,-.24,-.05],[.76,1070,900,nah,.54,-.2,-.03],[.8,1040,1190,nah,.52,-.12,-.03],[.845,330,1330,nah,.55,.16,-.08],[.91,900,1420,1.25,.4,-.12,-.05],[1,703,830,1,.26,-.2,-.03]];
  const[fx,fy,zo,rx,ry,rz]=gang(K,Math.max(a,.2)),da=1,w=0;
  const q={x:wo.x,y:wo.y,z:0,b:misch(b0*zo,b1,tx)*misch(.12,1,da),dreh:[rx*(1-tx*.6)+w*3.4,ry+w*2.2,rz+w*1.8],licht:.55,R:GANZ};
  const p=punkt(matrix(q.dreh),(fx-703)*q.b/BB,(fy-SH/2)*q.b/BB,0);q.x-=p[0];q.y-=p[1];q.z-=p[2];
  const zeit={b:[teil(a,.42,.465),teil(a,.475,.53),teil(a,.532,.542)],satz:teil(a,.56,.665),p1:teil(a,.69,.72),p2:teil(a,.745,.78),h3:teil(a,.795,.812),m3:teil(a,.838,.858),z:teil(a,.885,.935),k:teil(a,.94,1)};
  const weg=1-ph(f,0,.16);q.y+=(1-weg)*H*.1;q.z-=(1-weg)*500;
  if(f>0)handy(g,o,f<.62?'hKlNach0':'hKlNach',h.a,h.k,h.dy,.3*Math.sin(klemm(f/.6)*PI));
  if(a<.385)FLIEGER(g,o,a,q,{schatten,schein});
  else if(weg>0){schatten(g,o,q,.7*weg);anfang(o);stueck(q,[0,0,BB,SH],'kxl');
    BLAU.forEach((r,i)=>auf(q,r,zeit.b[i]));auf(q,ROT.satz,zeit.satz);auf(q,ROT.p1,zeit.p1);auf(q,ROT.p2,zeit.p2);auf(q,ROT.h3,zeit.h3);auf(q,ROT.m3,zeit.m3);ganz(g,o,weg)}
  /* die Antworten entstehen in blauem Licht */
  BLAU.forEach((r,i)=>{const t=zeit.b[i];if(t>0&&t<1){const[x,y]=ort(o,q,r[0]+r[2]*t,r[1]+r[3]*.5);schein(g,x,y,q.b*.07,.9,'110,150,255')}});
  /* Note: der Stift schreibt die 2 und kreist sie ein, der Kreis wird zum Ring der App */
  const zug=weich(teil(f,.04,.46)),mo=weich(teil(f,.16,.46)),NX=1110,NY=1515;
  if(zeit.z>0&&f<.7){const A=ort(o,q,NX,NY),B2=ort(o,q,NX+100,NY),k0=Math.hypot(B2[0]-A[0],B2[1]-A[1])/100,w0=Math.atan2(B2[1]-A[1],B2[0]-A[0]);
    const[zx,zy]=hp(o,KREIS.nach[0],KREIS.nach[1]);g.save();
    const x=misch(A[0],zx,zug),y=misch(A[1],zy,zug)-Math.sin(zug*PI)*H*.08,k=misch(k0,o.hk*1.2*50.4/50.4/2.857,zug);
    g.translate(x,y);g.rotate(w0*(1-zug));g.scale(k,k);g.globalAlpha=1-ph(f,.6,.66);
    /* Zahl */
    g.save();g.beginPath();g.rect(-120,-130,240*zeit.z,260);g.clip();g.globalAlpha*=1-mo;g.fillStyle='#C81C1C';g.scale(.36,.36);g.translate(-300,265);g.fill(PR);g.restore();
    if(zeit.k>0){const n=90,R=120;g.lineWidth=misch(9,20,mo);g.lineCap=mo>.5?'butt':'round';g.lineJoin='round';const ro=[200,28,28],go=[204,170,108];g.strokeStyle=`rgb(${ro.map((c,i)=>Math.round(misch(c,go[i],mo))).join()})`;g.shadowColor='rgba(212,180,122,.7)';g.shadowBlur=mo*14*o.D;
      if(mo>0){g.save();g.globalAlpha*=mo;g.shadowBlur=0;g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=20;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.restore()}
      g.beginPath();for(let i=0;i<=n;i++){const u=i/n*zeit.k,wi=misch(-1.9+u*TAU*1.07,-PI/2+u*TAU*.9,mo),r=R*(1+(1-mo)*(.07*Math.sin(2*wi+1)+.07*u-.02));i?g.lineTo(Math.cos(wi)*r*misch(1.06,1,mo),Math.sin(wi)*r):g.moveTo(Math.cos(wi)*r*misch(1.06,1,mo),Math.sin(wi)*r)}g.stroke()}
    if(mo>0){g.shadowBlur=0;g.globalAlpha*=mo;g.scale(2.857,2.857);g.textAlign='center';g.fillStyle='#F3EEE6';g.font='700 34px "Space Grotesk"';g.fillText('2',0,6);g.font='600 7.5px "Space Grotesk"';g.fillStyle='#D4B47A';if('letterSpacing' in g)g.letterSpacing='.75px';g.fillText('NOTE',.4,24)}
    g.restore()}
  /* der Stift folgt der Schrift */
  if(a>.5&&f<=0&&tx<1){const Z=[[.545,140,830],[.56,140,836],...[...Array(9)].map((_,i)=>[.56+(i+1)/9*.105,140+(i+1)/9*650,836]),[.69,1155,590],[.72,1212,600],[.745,1108,905],[.78,1214,915],[.795,1138,1200],[.812,1174,1184],[.838,96,1352],[.858,130,1336],[.885,NX-55,NY-60],[.935,NX+60,NY+75],[.94,NX-40,NY-115]];
    let x,y,hoch=0;if(a>=.94){const wi=-1.9+zeit.k*TAU*1.07,r=120*(1+.07*Math.sin(2*wi+1)+.07*zeit.k-.02);x=NX+Math.cos(wi)*r*1.06;y=NY+Math.sin(wi)*r;hoch=0}else{[x,y]=gang(Z,a);const luft=[[.665,.69],[.72,.745],[.78,.795],[.812,.838],[.858,.885],[.935,.94],[.5,.56]].find(([p,r])=>a>p&&a<r);if(luft)hoch=Math.sin(teil(a,...luft)*PI);else{y+=Math.sin(a*900)*7;x+=Math.cos(a*700)*3}}
    const[X,Y]=ort(o,q,x,y),s=q.b/BB*misch(1.25,1.6,ph(a,.88,.96)),al=ph(a,.51,.555)*(1-tx);stift(g,o,X+(1-ph(a,.51,.56))*W*.5+tx*W*.3,Y-(1-ph(a,.51,.56))*H*.4-tx*H*.3,s,.72+Math.sin(a*60)*.03,al,hoch)}

}
UNTERLAGEN[8]=rotstift;
