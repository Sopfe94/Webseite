/* Szene 12 „Deine Daten gehören dir“, Flüssiges Gold: ein Strahl füllt eine Kugel, daraus lösen sich fünf Tropfen, fließen zurück und werden zum Schlüssel. Ein kleiner Tropfen bleibt bei uns. */
import { klemm, misch, ph, feder, PI, TAU, glWach } from './szenen.js';
const teil=(a,x,y)=>klemm((a-x)/(y-x)),raus=(t,n=3)=>1-Math.pow(1-t,n),serif=(n,i='')=>`${i}400 ${n}px "Instrument Serif",serif`;
const schein=(g,x,y,r,a,f='212,160,80')=>{if(a<=.003)return;const v=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=6;i++)v.addColorStop(i/6,`rgba(${f},${(a*Math.pow(1-i/6,2.2)).toFixed(4)})`);g.save();g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
/* großer Satz über der Handlung, bricht auf schmalen Geräten nicht um, sondern wird kleiner */
function satz(g,o,e,s,a,z,y,gold=0){const t=ph(e,...a)*(1-ph(e,...z));if(t<=0)return;const{W,D}=o;let n=Math.min(W*(o.breit?.052:.105),W>=700?72:46);g.save();g.globalAlpha*=t;g.font=serif(n,gold?'italic ':'');const b=g.measureText(s).width;if(b>W-36){n*=(W-36)/b;g.font=serif(n,gold?'italic ':'')}g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=gold?'#D4B47A':'#F3EEE6';g.shadowColor='rgba(15,15,17,.95)';g.shadowBlur=16*D;g.fillText(s,W/2,y+(1-ph(e,...a))*22);g.restore()}
const satzY=(o,n=0)=>(o.breit?o.H*.1:Math.max(46,o.H*.085))+n*Math.min(o.W*(o.breit?.052:.105),o.W>=700?72:46)*1.08;
const N=['Karteikarten','Lernstand','Unterlagen','Klausuren','Chats'],Z=8;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;
uniform vec2 R,M;uniform float S,T,sR,sY,sU,bR,wo,kk,kW,kZ,kG;uniform vec4 P[5];uniform vec4 Q;uniform vec3 kP,bP;
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float kap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float ka(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
/* Schlüssel liegt entlang x: Griff links, Bart rechts */
float schl(vec3 p){vec3 q=p+vec3(1.12,0.,0.);float w=atan(q.y,q.x),l=length(q.xy);float rg=length(vec2(l-.56,q.z))-.155;
 float d=smi(rg,kap(p,vec3(-.42,0.,0.),vec3(1.62,0.,0.),.115),.1);
 vec3 c=p+vec3(.34,0.,0.);d=smi(d,length(vec2(length(c.yz)-.13,c.x))-.075,.05);c.x-=.17;d=smi(d,length(vec2(length(c.yz)-.12,c.x))-.05,.04);
 d=smi(d,ka(p-vec3(1.42,-.27,0.),vec3(.115,.27,.075),.035),.05);d=smi(d,ka(p-vec3(1.06,-.2,0.),vec3(.1,.2,.075),.035),.05);d=smi(d,length(p-vec3(1.66,0.,0.))-.15,.05);return d;}
float map(vec3 p){float d=1e3;
 if(kk<.995){vec3 q=p-bP;d=length(q)-bR;d+=wo*bR*.075*(sin(q.x*2.1+T*31.)*sin(q.y*2.4-T*24.+.8)+.7*sin(q.z*2.3+q.y*1.7+T*27.));
  if(bR<.02)d=1e3;
  for(int i=0;i<5;i++)if(P[i].w>.01)d=smi(d,length(p-P[i].xyz)-P[i].w,.42);
  if(sR>.004){float y=clamp(p.y,sU,sY),r=sR*(1.+.35*sin(p.y*2.6+T*60.)+.18*sin(p.y*5.7+T*83.));vec3 s=vec3(p.x+.03*sin(p.y*2.+T*30.),p.y-y,p.z);d=smi(d,(length(s)-r)*.8,.36);}}
 if(kk>.001){vec3 q=p-kP;float c=cos(kZ),s=sin(kZ);q.xy=mat2(c,-s,s,c)*q.xy;c=cos(kW);s=sin(kW);q.yz=mat2(c,-s,s,c)*q.yz;float k=schl(q/kG)*kG;if(kk<.995){k+=(1.-kk)*.17;d=smi(d,k,.02+.6*(1.-kk));}else d=k;}
 return d;}
float tro(vec3 p){vec3 q=p-Q.xyz;float y=q.y/Q.w;q.y-=clamp(q.y,0.,Q.w*1.5);return length(q)-Q.w*(1.-.93*smoothstep(-.1,2.1,y));}
/* Studio: große Lichtflächen in schwarzem Raum */
vec3 raum(vec3 d,float a){float o=smoothstep(.25,.95,d.y)*(.55+.45*smoothstep(-.7,.5,d.x));float l=smoothstep(.22,.0,abs(d.x+.66-d.y*.25)-.07)*smoothstep(-.8,.1,d.y+.1)*smoothstep(-.6,.2,d.z+.3);float r=smoothstep(.05,.0,abs(d.x-.84)-.02)*smoothstep(-.9,.3,d.y+.2);float b=smoothstep(.55,-.05,abs(d.y+.18))*.16;float u=smoothstep(-.2,-1.,d.y)*.12;
 return vec3(1.,.97,.92)*(o*1.15+l*1.)+vec3(1.,.8,.55)*(r*1.1+b*.7+u)+.012;}
void main(){vec2 uv=(gl_FragCoord.xy-M)/S;vec3 ro=vec3(0.,0.,${Z}.),rd=normalize(vec3(uv,-${Z}.));float t=${Z}.-4.2,al=0.,nah=1e3;int m=0;float px=1./S;bool ja=false;
 for(int i=0;i<84;i++){vec3 p=ro+rd*t;float a=map(p),b=Q.w>.01?tro(p)*.6:1e3,d=min(a,b);nah=min(nah,d/(px*1.1));if(d<px*.35){ja=true;if(b<a)m=1;break;}t+=d*.82;if(t>${Z}.+4.2)break;}
 if(!ja&&nah>1.){gl_FragColor=vec4(0.);return;}al=ja?1.:1.-nah;if(!ja)t=min(t,${Z}.+1.);
 vec3 p=ro+rd*t;vec2 h=vec2(max(px*1.2,.0022),0.);vec3 n;if(!ja){al*=.5;}
 if(m==1)n=normalize(vec3(tro(p+h.xyy)-tro(p-h.xyy),tro(p+h.yxy)-tro(p-h.yxy),tro(p+h.yyx)-tro(p-h.yyx)));else n=normalize(vec3(map(p+h.xyy)-map(p-h.xyy),map(p+h.yxy)-map(p-h.yxy),map(p+h.yyx)-map(p-h.yyx)));
 float ao=1.;for(int i=1;i<4;i++){float s=float(i)*.13;ao-=max(0.,s-(m==1?tro(p+n*s):map(p+n*s)))*.75/float(i);}ao=clamp(ao,.25,1.);
 vec3 r=reflect(rd,n);float f=pow(1.-max(0.,dot(-rd,n)),5.);vec3 F=m==1?vec3(.78,.79,.82):vec3(1.,.70,.31);vec3 c=(raum(r,0.)*mix(F,vec3(1.),f)+F*F*(.05+.17*max(0.,dot(n,normalize(vec3(-.4,.8,.6))))))*ao;
 c=c*1.18;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));gl_FragColor=vec4(c*al,al);}`;
let w=null;function bau(c=document.createElement('canvas')){if(!w)glWach(c,()=>{w=bau(c)});const l=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false}),p=l.createProgram();for(const[t,q]of[[l.VERTEX_SHADER,VS],[l.FRAGMENT_SHADER,FS]]){const s=l.createShader(t);l.shaderSource(s,q);l.compileShader(s);if(!l.getShaderParameter(s,l.COMPILE_STATUS))console.error(l.getShaderInfoLog(s));l.attachShader(p,s)}l.linkProgram(p);l.useProgram(p);l.bindBuffer(l.ARRAY_BUFFER,l.createBuffer());l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);const a=l.getAttribLocation(p,'a');l.enableVertexAttribArray(a);l.vertexAttribPointer(a,2,l.FLOAT,false,0,0);const u={};return{c,l,u:(n)=>u[n]||(u[n]=l.getUniformLocation(p,n))}}
const EB=4.5,EH=2.75;
const lage=(o)=>{const b=o.b,h=Math.min(o.h,o.breit?560:o.h),kl=o.breit||o.W>=700?18:14,s=Math.min(b/EB,(h-kl*2.2)/EH);return{x:o.x,y:o.y-kl*.9,s,kl,b:EB*s,h:EH*s+kl*2.2}};
const TR=[1.66,-.98];                                                                     /* Platz des kleinen Tropfens im Schlussbild */
function gold(g,o,e){const{W,H,D}=o;if(!w)w=bau();const{c,l,u}=w,q=lage(o),fin=ph(e,.845,.893),hoch=W/H<1.05,s0=Math.min(W/(hoch?4.5:6.4),H/(hoch?5.6:5.1)),s=misch(s0,q.s,fin),mx=misch(W/2,q.x,fin),my=misch(H*(W/H<.75?.53:.56),q.y,fin),f=Math.min(D,W*H>7e5?1.25:1.6),BW=Math.round(W*f),BH=Math.round(H*f);
  if(c.width!==BW||c.height!==BH){c.width=BW;c.height=BH}l.viewport(0,0,BW,BH);
  /* Ablauf */
  const voll=ph(e,.1,.235),raus5=N.map((_,i)=>feder(klemm((e-.285-i*.026)/.07))),heim=ph(e,.525,.6),kk=ph(e,.605,.7),RX=hoch?1.42:2.25,RY=hoch?(W/H>.75?1.62:1.95):1.42,dreh=ph(e,.28,.6)*1.15,
  P=N.map((_,i)=>{const a=-PI/2+i*TAU/5+dreh+(1-raus5[i])*-.5+heim*1.5,z=raus5[i]*(1-heim);return[Math.cos(a)*RX*z,-Math.sin(a)*RY*z*.98+(hoch?.1:.12)*z,Math.sin(a*2)*.25*z,raus5[i]>.001&&heim<.999?.45*Math.min(1,raus5[i]*1.6)*(1-heim*.6):0]});
  const drau=P.reduce((a,p,i)=>a+raus5[i]*(1-heim),0)/5,bR=misch(.02,1.02,voll)*(1-.52*ph(e,.285,.37)*(1-heim))*(1-kk*.97),wo=misch(.4,1,ph(e,.1,.2))*(1+.8*(1-Math.abs(teil(e,.27,.42)*2-1)))*(1-kk);
  const sU=misch(5.4,0,raus(teil(e,.05,.1),1.6)),sY=misch(5.6,-.2,ph(e,.225,.27)),sR=e<.275?.12*ph(e,.05,.09)*(1-ph(e,.24,.27)*.7):0;
  /* der kleine Tropfen löst sich von der Schlüsselspitze */
  const ab=ph(e,.745,.8),K=1.02,kZ=misch(misch(-1.2,0,ph(e,.61,.74)),.16,fin)*1,kW=misch(-5.2,-.42,ph(e,.62,.8))+Math.sin(fin*PI)*.5,kx=misch(0,-.22,fin),ky=misch(0,.32,fin),spitze=[kx+1.42*K*Math.cos(kZ)+.27*Math.sin(kZ)*K,ky-.62*K+Math.sin(kZ)*1.3],T=[misch(misch(spitze[0],hoch?1.25:1.9,ab),TR[0],fin),misch(misch(spitze[1],hoch?-1.5:-1.25,ab),TR[1],fin),0,.2*ph(e,.725,.76)*misch(1,1.1,fin)];
  l.uniform2f(u('R'),BW,BH);l.uniform2f(u('M'),mx*f,BH-my*f);const F1=(n,v)=>l.uniform1f(u(n),v);F1('S',s*f);F1('T',e);F1('sR',sR);F1('sY',sY);F1('sU',Math.min(sU,sY));F1('bR',e<.1?.0:bR);F1('wo',wo);F1('kk',kk);F1('kW',kW);F1('kZ',-kZ);F1('kG',K);l.uniform3f(u('kP'),kx,ky,0);l.uniform3f(u('bP'),0,0,0);l.uniform4fv(u('P'),new Float32Array(P.flat()));l.uniform4f(u('Q'),...T);
  l.drawArrays(l.TRIANGLES,0,3);
  schein(g,mx,my,s*2.9,.2*ph(e,.1,.24)*(1-fin*.45));g.save();g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);g.restore();
  /* Namen an den Tropfen */
  const lb=(t,x,y,n,a,f1='#F3EEE6',fo=serif)=>{if(a<=.003)return;g.save();g.globalAlpha*=a;g.font=fo(n);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=f1;g.shadowColor='rgba(15,15,17,.9)';g.shadowBlur=9*D;const b=g.measureText(t).width/2+10;g.fillText(t,klemm(x,b,W-b),y);g.restore()},n1=W>=700?30:21;
  P.forEach((p,i)=>{const z=Z/(Z-p[2]);lb(N[i],mx+p[0]*s*z,my-p[1]*s*z+.45*s*z+n1*1.02,n1,ph(raus5[i],.96,1)*ph(e,.335,.36)*(1-ph(e,.505,.535)))});
  satz(g,o,e,'Alles, was du lernst.',[.3,.335],[.5,.53],satzY(o,.35));satz(g,o,e,'Wird zu deinem Schlüssel.',[.615,.65],[.715,.74],satzY(o,.35),1);satz(g,o,e,'Nur ein Tropfen bleibt bei uns.',[.755,.785],[.84,.86],satzY(o,.35));
  const a=ph(e,.875,.899);if(a>0){const y=q.y+EH*q.s/2+q.kl*1.1;lb('Dein Google Drive',q.x-q.s*.95,y,q.kl*1.45,a,'#D4B47A');lb('Unser Server',q.x+TR[0]*q.s,y,q.kl*1.45,a,'#C9C4BB')}}
export const GOLDSZENE={text:[.9,.945],zeichne:gold};
