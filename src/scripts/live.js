/* Tablet und Pro-Bild auf der Übersicht: laufen an wie die Startseite der App beim Öffnen.
   Zeiten, Ease-out und Flamme (WebGL-Shader) unverändert aus der App übernommen. */
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uT,uI;uniform vec3 uF[3];uniform int uN;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*noise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return v;}
vec3 ramp(float h){vec3 c=mix(vec3(.55,.06,.0),vec3(1.,.42,.04),smoothstep(.2,.55,h));c=mix(c,vec3(1.,.78,.25),smoothstep(.5,.85,h));return mix(c,vec3(1.,.96,.82),smoothstep(.85,1.15,h));}
void main(){
 vec2 fc=gl_FragCoord.xy;float t=uT;
 vec4 fl=vec4(0.);float glow=0.,near=0.;
 for(int k=0;k<3;k++){if(k>=uN)break;
  vec3 f=uF[k];float S=f.z;vec2 p=(fc-f.xy)/S;float ph=float(k)*7.3;
  glow+=exp(-length(p*vec2(.9,.7))*1.7);
  near=max(near,exp(-length((fc-f.xy)/uRes.y*vec2(.8,.45))*1.5));
  if(p.y<-.1||p.y>1.4||abs(p.x)>1.)continue;
  float h=clamp(p.y,0.,1.4);
  float n1=fbm(vec2(p.x*2.2+ph,p.y*1.5-t*1.5));
  float n2=fbm(vec2(p.x*5.+ph,p.y*3.4-t*2.9));
  float x=p.x+(n1-.5)*.85*h+sin(t*1.4+ph)*.05*h;
  float w=.24*pow(max(1.-h*.82,.02),1.25);
  float body=1.-smoothstep(w*.5,w,abs(x));
  float top=1.-smoothstep(.45+.4*n2,1.0+.1*n1,h);
  float heat=body*top*(.62+.75*n2)*(1.1-h*.35);
  heat=max(heat,body*smoothstep(.12,0.,h)*.9);
  float a=smoothstep(.1,.42,heat);
  vec3 c=ramp(heat);
  vec4 cur=vec4(c*a,a);fl=cur+fl*(1.-cur.a);}
 vec2 uv=fc/uRes.y;
 float s=fbm(uv*vec2(1.7,1.4)+vec2(-t*.04,-t*.13)+1.8*fbm(uv*1.3+vec2(t*.03,-t*.09)));
 float dens=smoothstep(.36,.82,s);
 float fill=.3+.7*near;
 float sm=dens*fill*smoothstep(.02,.3,uI)*(.3+.7*uI)*.42;
 vec3 sc=vec3(.68,.66,.64)+vec3(.55,.2,.02)*glow*.35;
 vec4 o=vec4(sc*sm,sm);
 float ga=glow*.2*(.3+.7*uI);o=o+vec4(vec3(1.,.5,.12)*ga,ga*.6)*(1.-o.a);
 o=fl+o*(1.-fl.a);
 o.rgb=min(o.rgb,vec3(o.a));
 gl_FragColor=o;}
`;

const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

function starte(live) {
  const $ = (s) => live.querySelector(s);
  let prozent = 70;
  /* Safari misst gekippte Teile falsch: beim Pro-Bild wird statt des Handys eine gerade Marke an gleicher Stelle beobachtet */
  const film = live.closest('.profilm');

  /* Hochzählen: startet, sobald das Teil ganz zu sehen ist, und beginnt von vorn, wenn das Gerät aus dem Bild war */
  function lauf(el, zeige) {
    let raf = 0, an = false;
    zeige(ruhig.matches ? 1 : 0);
    new IntersectionObserver(([e]) => {
      if (an || !e.isIntersecting || ruhig.matches) return;
      an = true;
      const start = performance.now();
      const schritt = (jetzt) => {
        const t = Math.min(1, Math.max(0, (jetzt - start) / 1800));
        zeige(1 - (1 - t) ** 3);
        if (t < 1) raf = requestAnimationFrame(schritt);
      };
      raf = requestAnimationFrame(schritt);
    }, { threshold: 0.95 }).observe(film ? film.querySelector('.start') : el);
    const zurueck = () => { cancelAnimationFrame(raf); an = false; zeige(ruhig.matches ? 1 : 0); };
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) zurueck(); }).observe(film || live);
    ruhig.addEventListener('change', () => { if (ruhig.matches) zurueck(); });
  }
  lauf($('.ziel'), (f) => {
    prozent = f * 70;
    $('.z-prozent').textContent = Math.round(prozent) + ' %';
    $('.z-ziel i').style.width = prozent + '%';
    $('.z-karten').textContent = Math.round(f * 14);
    $('.z-tage').textContent = Math.max(1, Math.round(f * 5));
  });
  live.querySelectorAll('.st').forEach((k) => lauf(k, (f) => {
    const w = f * k.dataset.ziel;
    k.querySelector('b').textContent = Math.round(w) + '%';
    k.querySelector('i').style.width = w + '%';
  }));

  /* Flamme und Qualm, größer mit dem Prozentwert */
  function flamme(cv) {
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    const U = {};
    function aufbau() {
      const prog = gl.createProgram();
      for (const [art, text] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const s = gl.createShader(art);
        gl.shaderSource(s, text);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const al = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(al);
      gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uT', 'uI', 'uF', 'uN'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
      return true;
    }
    let da = aufbau(), sicht = false, raf = 0, t = Math.random() * 20, cur = prozent / 100, zuletzt = 0, bild = '';
    const los = () => { if (da && sicht && !raf) { zuletzt = performance.now(); raf = requestAnimationFrame(zeichne); } };
    function zeichne(jetzt) {
      raf = 0;
      if (!da || !sicht) return;
      raf = requestAnimationFrame(zeichne);
      const dt = Math.min(0.05, Math.max(0, (jetzt - zuletzt) / 1000));
      zuletzt = jetzt;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      /* so fein wie in der App (Karte 870 breit), auch wenn das Tablet hier kleiner ist */
      const dpr = Math.min(1.5, devicePixelRatio || 1) * Math.max(1, Math.min(1.5, 870 / w));
      const still = ruhig.matches;
      cur = still ? prozent / 100 : cur + (prozent / 100 - cur) * Math.min(1, dt * 4);
      if (!still) t += dt;
      const neu = [w, h, dpr, cur].join();
      if (still && neu === bild) return;
      bild = neu;
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uRes, W, H);
      gl.uniform1f(U.uT, t);
      gl.uniform1f(U.uI, cur);
      gl.uniform3fv(U.uF, new Float32Array([W / 2, (-4 * H) / 142.8, H * (0.22 + 0.5 * cur) * 0.9, 0, 0, dpr, 0, 0, dpr]));
      gl.uniform1i(U.uN, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); da = false; });
    cv.addEventListener('webglcontextrestored', () => { da = aufbau(); bild = ''; los(); });
    new IntersectionObserver(([e]) => { sicht = e.isIntersecting; los(); }).observe(film || cv);
  }
  flamme($('canvas'));
}
document.querySelectorAll('.live').forEach(starte);
