/* Tagesziel und Streak: Zählwerk. Die Flamme ist der Shader der App (59-ki-dashboard), 1:1 übernommen */
import { klemm, misch, weich, ph, PI, B, funkenregen, glWach } from './szenen.js';
const FS='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n'+
'uniform vec2 uRes;uniform float uT,uI,uL;uniform vec3 uF[3];uniform int uN;\n'+
'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n'+
'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}\n'+
'float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*noise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return v;}\n'+
'vec3 ramp(float h){vec3 c=mix(vec3(.55,.06,.0),vec3(1.,.42,.04),smoothstep(.2,.55,h));c=mix(c,vec3(1.,.78,.25),smoothstep(.5,.85,h));return mix(c,vec3(1.,.96,.82),smoothstep(.85,1.15,h));}\n'+
'void main(){\n'+
' vec2 fc=gl_FragCoord.xy;float t=uT;\n'+
' vec4 fl=vec4(0.);float glow=0.,near=0.;\n'+
' for(int k=0;k<3;k++){if(k>=uN)break;\n'+
'  vec3 f=uF[k];float S=f.z;vec2 p=(fc-f.xy)/S;float ph=float(k)*7.3;\n'+
'  glow+=exp(-length(p*vec2(.9,.7))*1.7);\n'+
'  near=max(near,exp(-length((fc-f.xy)/uRes.y*vec2(.8,.45))*1.5));\n'+
'  if(p.y<-.1||p.y>1.4||abs(p.x)>1.)continue;\n'+
'  float h=clamp(p.y,0.,1.4);\n'+
'  float n1=fbm(vec2(p.x*2.2+ph,p.y*1.5-t*1.5));\n'+
'  float n2=fbm(vec2(p.x*5.+ph,p.y*3.4-t*2.9));\n'+
'  float x=p.x+(n1-.5)*.85*h+sin(t*1.4+ph)*.05*h;\n'+
'  float w=.24*pow(max(1.-h*.82,.02),1.25);\n'+
'  float body=1.-smoothstep(w*.5,w,abs(x));\n'+
'  float top=1.-smoothstep(.45+.4*n2,1.0+.1*n1,h);\n'+
'  float heat=body*top*(.62+.75*n2)*(1.1-h*.35);\n'+
'  heat=max(heat,body*smoothstep(.12,0.,h)*.9);\n'+
'  float a=smoothstep(.1,.42,heat);\n'+
'  vec3 c=ramp(heat);\n'+
'  vec4 cur=vec4(c*a,a);fl=cur+fl*(1.-cur.a);}\n'+
' vec2 uv=fc/uRes.y;\n'+
' float s=fbm(uv*vec2(1.7,1.4)+vec2(-t*.04,-t*.13)+1.8*fbm(uv*1.3+vec2(t*.03,-t*.09)));\n'+
' float dens=smoothstep(.36,.82,s);\n'+
' float fill=.3+.7*near;\n'+
' float sm=dens*fill*smoothstep(.02,.3,uI)*(.3+.7*uI)*mix(.42,.34,uL);\n'+
' vec3 sc=mix(vec3(.68,.66,.64),vec3(.3,.27,.25),uL)+vec3(.55,.2,.02)*glow*.35*(1.-uL*.4);\n'+
' vec4 o=vec4(sc*sm,sm);\n'+
' float ga=glow*.2*(.3+.7*uI);o=o+vec4(vec3(1.,.5,.12)*ga,ga*.6)*(1.-o.a);\n'+
' o=fl+o*(1.-fl.a);\n'+
' o.rgb=min(o.rgb,vec3(o.a));\n'+
' gl_FragColor=o;}\n';
/* freie Flamme: dieselbe Rechnung, nur ohne Qualm und mit rundem Fuß (in der App rundet die Maske der Karte ab) */
const FREI=FS.replace(' vec2 uv=fc/uRes.y;\n',' if(uN==1&&uI<0.){vec2 p=(fc-uF[0].xy)/uF[0].z;float k=1.;if(p.y<.16)k=1.-smoothstep(.72,1.,length(vec2(p.x/.25,(p.y-.16)/.2)));gl_FragColor=fl*k;return;}\n vec2 uv=fc/uRes.y;\n');
const teil=(a,x,y)=>klemm((a-x)/(y-x)),raus=(t,n=3)=>1-Math.pow(1-t,n);
const fc=document.createElement('canvas');let gl=null,U={};const BW=520,BH=900;fc.width=BW;fc.height=BH;
function an(){gl=fc.getContext('webgl',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true});if(!gl)return;const pr=gl.createProgram();for(const[a,q]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FREI]]){const s=gl.createShader(a);gl.shaderSource(s,q);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.log('Error',gl.getShaderInfoLog(s));gl.attachShader(pr,s)}gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const n of['uRes','uT','uI','uL','uF','uN'])U[n]=gl.getUniformLocation(pr,n);gl.enable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0)}
glWach(fc,an);
function male(x,y,w,h,t,i,f){gl.viewport(x,y,w,h);gl.scissor(x,y,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.uRes,w,h);gl.uniform1f(U.uT,t);gl.uniform1f(U.uI,i);gl.uniform1f(U.uL,0);gl.uniform3fv(U.uF,new Float32Array([...f,0,0,1,0,0,1]));gl.uniform1i(U.uN,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
/* Flamme mit Fuß bei x/y, Höhe S. */
function flamme(g,x,y,S,t,a=1){if(!gl||a<=.003||S<2)return;const h=Math.min(BH,Math.max(120,Math.ceil(S*1.3*(devicePixelRatio>1?1.5:1)))),w=Math.min(BW,Math.ceil(h*.62)),s=h/1.36;male(0,0,w,h,t,-1,[w/2,h*.04,s]);const f=S/s;g.save();g.globalAlpha*=a;g.drawImage(fc,2,BH-h+2,w-4,h-4,x+(2-w/2)*f,y+(2-h*.96)*f,(w-4)*f,(h-4)*f);g.restore()}
function schein(g,x,y,r,a,f='255,140,40'){if(a<=.003||r<=0)return;const v=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=6;i++)v.addColorStop(i/6,`rgba(${f},${(a*Math.pow(1-i/6,2.2)).toFixed(4)})`);g.save();g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
/* Feuer aus drei Flammen, die mittlere ist die der App */
function feuer(g,x,y,S,t,a,n=1){if(n>0){flamme(g,x-S*.11*n,y-S*.01,S*misch(.4,.7,n),t+4,a*n);flamme(g,x+S*.12*n,y-S*.01,S*misch(.4,.62,n),t+9.4,a*n)}flamme(g,x,y,S,t,a)}
const serif=(n)=>`400 ${n}px "Instrument Serif",serif`,mono=(n)=>`400 ${n}px "Space Mono",monospace`;
function gesperrt(g,s,x,y,sp,wie='left'){const l=[...s],w=l.reduce((n,c)=>n+g.measureText(c).width+sp,0)-sp;if(wie==='center')x-=w/2;if(wie==='right')x-=w;g.textAlign='left';for(const c of l){g.fillText(c,x,y);x+=g.measureText(c).width+sp}return w}
/* ---- Handy: echte Startseite, Zahlen und Flamme laufen. Maße in der Aufnahme gemessen ---- */
const KX=27,KY=233.4,KB=358,KH=142.8,maske=document.createElement('canvas');
const platzF=(o)=>[o.hx+(KX+KB/2-206)*o.hk,o.hy+(KY+KH+3-455)*o.hk,KH*.72*.9*o.hk];
function handy(g,o,a,z,t,feuer=1,dy=0){if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(o.hx,o.hy+dy);g.scale(o.hk,o.hk);g.translate(-206,-455);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=40*o.D;g.drawImage(B.hTz.c,0,0,412,910);g.shadowBlur=0;g.shadowColor='transparent';
  const p=z.karten/20;
  if(feuer>0&&gl){const f=1.5,w=Math.round(KB*f),h=Math.round(KH*f);if(w>BW){fc.width=w}male(0,0,w,h,t,p,[w/2,-4*f,h*(.22+.5*p)*.9]);if(maske.width!==w||maske.height!==h){maske.width=w;maske.height=h}const m=maske.getContext('2d');m.globalCompositeOperation='copy';
    /* Maske der App: runder Fuß der Flamme und weicher Rand des Qualms */
    const e=(x,y,rx,ry,v)=>{m.save();m.translate(x,y);m.scale(rx,ry);const q=m.createRadialGradient(0,0,0,0,0,1);q.addColorStop(v,'#000');q.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=q;m.fillRect(-9,-9,18,18);m.restore();m.globalCompositeOperation='source-over'};e(w*.5,h*.66,50*f,h*.34,.84);e(w*.5,h*.48,w*.48,h*.52,.15);m.globalCompositeOperation='source-in';m.drawImage(fc,0,fc.height-h,w,h,0,0,w,h);
    g.save();g.globalAlpha*=feuer;g.drawImage(maske,KX,KY,KB,KH);g.restore();
    const q=B.hTz.c,s=q.width/412;g.save();g.globalCompositeOperation='lighten';g.drawImage(q,KX*s,KY*s,KB*s,KH*s,KX,KY,KB,KH);g.restore()}
  g.fillStyle='#D4B47A';g.textBaseline='alphabetic';g.font=serif(34);g.textAlign='right';g.fillText(Math.round(p*100)+' %',KX+KB,KY+48.2);
  if(p>0){const v=g.createLinearGradient(KX,0,KX+KB*p,0);v.addColorStop(0,'#D4B47A');v.addColorStop(1,'#F0DDB4');g.fillStyle=v;g.beginPath();g.roundRect(KX,KY+66,KB*p,3,1.5);g.fill()}
  g.fillStyle='#F3EEE6';g.font=serif(42);g.fillText(z.karten,KX+34.3,KY+117.4);g.fillStyle='#D4B47A';g.font=serif(34);g.fillText(z.tage,KX+242.500,KY+115.8);g.restore()}
/* Schluss aller drei: die große Flamme zieht in die Tagesziel-Karte ein */
function einzug(g,o,e,z,t,von){const r=ph(e,.77,.9),da=ph(e,.76,.86),[zx,zy,zs]=platzF(o),im=ph(e,.875,.915);handy(g,o,da,z,t,im,(1-raus(da))*60);if(im<1){const x=misch(von[0],zx,r),y=misch(von[1],zy,r)-Math.sin(r*PI)*o.H*.06,s=misch(von[2],zs*1.0,r);schein(g,x,y-s*.4,s*1.5,.34*(1-im));feuer(g,x,y,s,t,1-im,1-ph(r,.1,.8))}}
/* ==== Zählwerk: Klappziffern wie am Bahnhof. Erst die 20 Karten, dann springt der Streak und fängt Feuer ==== */
const ZK=[.14,.47],ZT=[.555,.625],zif={};
function blattZ(n,gold,h){const k=[n,gold,h].join();if(zif[k])return zif[k];const w=Math.round(h*.7),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,h);if(gold){v.addColorStop(0,'#F0DDB4');v.addColorStop(.5,'#D9B878');v.addColorStop(1,'#B8924F')}else{v.addColorStop(0,'#FFFFFF');v.addColorStop(.5,'#F6F3EC');v.addColorStop(1,'#E9E3D7')}
  g.fillStyle=v;g.beginPath();g.roundRect(0,0,w,h,h*.06);g.fill();g.fillStyle=gold?'#1B150B':'#17171A';g.font=serif(h*.94);g.textAlign='center';g.textBaseline='alphabetic';g.fillText(n,w/2,h*.8);return zif[k]={c,w,h}}
/* halbes Blatt, um die Mittelachse geklappt: w 0 liegt oben, PI/2 steht nach vorn, PI liegt unten */
function halb(g,q,oben,w,b,h,licht){const H2=h/2;if(w===0||w===PI){g.drawImage(q.c,0,oben?0:q.h/2,q.w,q.h/2,-b/2,oben?-H2:0,b,H2);if(licht!==0){g.fillStyle=licht>0?`rgba(255,255,255,${licht})`:`rgba(0,0,0,${-licht})`;g.fillRect(-b/2,oben?-H2:0,b,H2)}return}const n=26,c=Math.cos(w),s=Math.sin(w),d=h*4.2;for(let i=0;i<n;i++){const u0=i/n*H2,u1=(i+1)/n*H2,m=(u0+u1)/2,f=1/(1-m*s/d),y0=-u0*c/(1-u0*s/d),y1=-u1*c/(1-u1*s/d),sy=oben?(H2-u1)/h:(H2+u0)/h;const a=Math.min(y0,y1),l=Math.abs(y1-y0);if(l<.02)continue;g.drawImage(q.c,0,sy*q.h,q.w,(u1-u0)/h*q.h,-b/2*f,a-.4,b*f,l+.8)}
  if(licht!==0){g.fillStyle=licht>0?`rgba(255,255,255,${licht})`:`rgba(0,0,0,${-licht})`;const f=1/(1-H2*s/d),y=-H2*c*f;g.beginPath();g.moveTo(-b/2,0);g.lineTo(b/2,0);g.lineTo(b/2*f,y);g.lineTo(-b/2*f,y);g.closePath();g.fill()}}
function ziffer(g,x,y,b,h,alt,neu,t,ga,gn,D){const R=Math.min(720,Math.round(h*D)),A=blattZ(alt,ga,R),N=blattZ(neu,gn,R);g.save();g.translate(x,y);
  g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=h*.09*D;g.shadowOffsetY=h*.05*D;g.fillStyle='#0b0b0c';g.beginPath();g.roundRect(-b/2-h*.028,-h/2-h*.028,b+h*.056,h*1.056,h*.075);g.fill();g.restore();
  const w=weich(t)*PI;halb(g,t>0?N:A,true,0,b,h,t>0&&t<1?-.2*(1-t):0);halb(g,t>=1?N:A,false,PI,b,h,t>0&&t<1?-.22*Math.sin(t*PI*.5):0);
  if(t>0&&t<1)w<PI/2?halb(g,A,true,w,b,h,-.3*Math.sin(w)):halb(g,N,false,w,b,h,.14*Math.sin(w));
  g.fillStyle='rgba(10,10,11,.85)';g.fillRect(-b/2-1,-h*.006,b+2,h*.012);for(const s of[-1,1]){g.fillStyle='#8d7343';g.beginPath();g.roundRect(s*(b/2+h*.006)-h*.016,-h*.05,h*.032,h*.1,h*.012);g.fill()}g.restore()}
function zaehlwerk(g,o,e,t){const{W,H,D,breit}=o,z=stand(e),h0=Math.min(H*(breit?.47:.44),W*(breit?.42:.6)),h=h0,b=h*.7,ab=h*.09,ax=(b+ab)/2,cy=H*(breit?.55:.53),rein=raus(teil(e,.05,.13),3),weg=e<.86?1:0,fall=Math.pow(teil(e,.735,.815),2);
  const feu=raus(teil(e,.6,.68),2),S=h*1.42,fy=cy+h*.42;
  if(e<.77&&feu>0){schein(g,W/2,cy-h*.2,Math.max(W,H)*.55,.4*feu);for(const[x,s,q]of[[-.92,.8,4],[.95,.84,9],[-.46,.9,13],[.5,.88,17],[0,1,0]])flamme(g,W/2+b*x,fy,S*s*misch(.3,1,feu),t+q,Math.min(1,feu*2)*(x?1-ph(e,.74,.768):1))}
  if(weg>0){g.save();g.globalAlpha=weg;g.translate(W/2,cy+(1-rein)*H*.9+fall*H*1.1);const kip=(1-rein)*.5;g.transform(1,kip*.12,0,1,0,0);
    const x=misch(0,20,teil(e,...ZK)),n=Math.min(20,Math.floor(x)),f=n>=20?0:x-n,d=e<ZK[1]?teil(f,.25,1):0,gt=teil(e,...ZT);
    if(e<ZT[0]-.06){const m=Math.min(20,n+1),z1=Math.floor(n/10),z2=Math.floor(m/10);ziffer(g,-ax,0,b,h,z1,z2,z1===z2?0:d,false,false,D);ziffer(g,ax,0,b,h,n%10,m%10,n===m?0:d,false,false,D)}
    else{/* Wechsel von 20 Karten zu 11 Tagen, dann auf 12 */const w1=teil(e,ZT[0]-.06,ZT[0]-.015),w2=teil(e,ZT[0]-.045,ZT[0]);ziffer(g,-ax,0,b,h,2,1,w1,false,true,D);if(gt<=0)ziffer(g,ax,0,b,h,0,1,w2,false,true,D);else ziffer(g,ax,0,b,h,1,2,gt,true,true,D)}
    /* Fortschrittslinie und Beschriftung wie in der App */
    const L=b*2+ab,y=h*.62,tg=ph(e,ZT[0]-.07,ZT[0]-.02);g.fillStyle='#29282a';g.beginPath();g.roundRect(-L/2,y,L,4,2);g.fill();const p=z.karten/20;if(p>0){const v=g.createLinearGradient(-L/2,0,-L/2+L*p,0);v.addColorStop(0,'#D4B47A');v.addColorStop(1,'#F0DDB4');g.fillStyle=v;g.shadowColor='#E9B45A';g.shadowBlur=10*D;g.beginPath();g.roundRect(-L/2,y,L*p,4,2);g.fill();g.shadowBlur=0}
    const fz=Math.max(13,h*.05);g.font=mono(fz);g.textBaseline='alphabetic';g.shadowColor='rgba(15,15,17,.95)';g.shadowBlur=8*D;g.save();g.globalAlpha*=1-tg;g.fillStyle='#ADA79D';gesperrt(g,'VON 20 KARTEN HEUTE',0,y+fz*2.3,fz*.14,'center');g.restore();g.globalAlpha*=tg;g.fillStyle='#F0DDB4';gesperrt(g,'TAGE IN FOLGE',0,y+fz*2.3,fz*.14,'center');g.restore()}
  const st=teil(e,ZT[1]-.02,ZT[1]+.07);if(st>0&&st<1)funkenregen(g,W/2,cy+h*.1,st,46,Math.max(W,H)*.5,71,'255,196,110');
  if(e>=.77)einzug(g,o,e,z,t,[W/2,fy,S])}
function stand(e){const x=teil(e,...ZK)*20;return{karten:Math.min(20,Math.floor(x+.35)),tage:e>=(ZT[0]+ZT[1])/2?12:11}}
an();
export const TZ={zeichne:zaehlwerk,text:[.9,.965]};
