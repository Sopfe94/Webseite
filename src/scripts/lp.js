/* Verhalten der Lernpuls-Seiten: Menü, Pro-Video, Screenshots */
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

const kopf = $('#kopf');
const knopf = $('#menue');
function menue(auf) {
  kopf.classList.toggle('auf', auf);
  knopf.setAttribute('aria-expanded', auf);
  knopf.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü öffnen');
}
const offen = () => kopf.classList.contains('auf');
knopf.addEventListener('click', () => menue(!offen()));
document.addEventListener('click', (e) => {
  if (offen() && !e.target.closest('#menue') && (!e.target.closest('.blatt') || e.target.closest('a'))) menue(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && offen()) { menue(false); knopf.focus(); }
});
/* Zurück im Browser zeigt die Seite sonst mit offenem Menü */
addEventListener('pagehide', () => menue(false));

/* Kopf bekommt beim Scrollen eine Linie */
function rollen() {
  kopf.classList.toggle('unten', (scrollY || document.body.scrollTop) > 8);
}
addEventListener('scroll', rollen, { passive: true, capture: true });
rollen();

/* Übersicht ab Tablet: Bereiche rasten ein (global.css), links zeigt ein Punkt je Bereich, wo man ist */
const punkte = $$('.punkte a');
if (punkte.length) {
  const bereiche = $$('main>section'), html = document.documentElement;
  const rastet = matchMedia('(min-width:700px) and (min-height:560px)'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  /* ab Tablet rollt body als fester Rahmen, nicht die Seite */
  const rahmen = document.body, fuss = $('footer');
  let sperre = 0, jetzt = 0, faehrtBis = 0, ruhe;
  const hoehe = (i) => Math.min(bereiche[i].getBoundingClientRect().top + rahmen.scrollTop - kopf.offsetHeight, rahmen.scrollHeight - rahmen.clientHeight);
  const hier = () => { const y = rahmen.scrollTop, h = bereiche.map((_, i) => Math.abs(hoehe(i) - y)); return h.indexOf(Math.min(...h)); };
  const zeigen = () => {
    const n = hier();
    if (n === jetzt) return;
    jetzt = n;
    punkte.forEach((p, i) => { p.classList.toggle('an', i === n); if (i === n) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
  };
  const gehen = (i, art = ruhig.matches ? 'instant' : 'smooth') => {
    faehrtBis = art === 'smooth' ? performance.now() + 700 : 0;
    rahmen.scrollTo({ top: hoehe(Math.max(0, Math.min(i, bereiche.length - 1))), behavior: art });
  };
  /* Nach dem Drehen oder Ändern der Fenstergröße auf demselben Bereich bleiben */
  const messen = () => {
    const n = jetzt;
    html.style.setProperty('--fuss', fuss.getBoundingClientRect().height + 'px');
    clearTimeout(ruhe);
    ruhe = setTimeout(() => {
      /* Wer gerade weiterrollt, wird nicht zurückgeholt: erst danach prüfen */
      if (performance.now() < faehrtBis) return messen();
      if (rastet.matches && Math.abs(rahmen.scrollTop - hoehe(hier())) > 1) gehen(n, 'instant');
    }, 120);
  };
  punkte[0].setAttribute('aria-current', 'true');
  punkte.forEach((p, i) => p.addEventListener('click', (e) => { e.preventDefault(); gehen(i); }));
  rahmen.addEventListener('scroll', zeigen, { passive: true });
  addEventListener('resize', messen);
  html.style.setProperty('--fuss', fuss.getBoundingClientRect().height + 'px');
  zeigen();
  /* Tasten erreichen den Rahmen nicht von selbst, solange nichts darin angewählt ist */
  addEventListener('keydown', (e) => {
    if (!rastet.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offen() || (e.key === ' ' && e.target.closest('a,button'))) return;
    const zu = { ArrowDown: jetzt + 1, PageDown: jetzt + 1, ' ': jetzt + (e.shiftKey ? -1 : 1), ArrowUp: jetzt - 1, PageUp: jetzt - 1, Home: 0, End: bereiche.length - 1 }[e.key];
    if (zu === undefined) return;
    e.preventDefault();
    gehen(zu);
  });
  /* Eine Raste am Mausrad ist zu kurz, der Browser spränge zurück: hier geht jede Raste einen Bereich weiter. Trackpad und Finger rasten von selbst ein */
  addEventListener('wheel', (e) => {
    if (!rastet.matches || e.ctrlKey || e.deltaX || !e.wheelDeltaY || e.wheelDeltaY % 120 || e.wheelDeltaY === -3 * e.deltaY || e.target.closest('.blatt')) return;
    e.preventDefault();
    if (e.timeStamp < sperre) return;
    sperre = e.timeStamp + 700;
    gehen(hier() + Math.sign(e.deltaY));
  }, { passive: false });
}

/* Übersicht: gewählten Bereich und sein Handy nach vorne holen, durch Tippen auf Menü oder Handy oder durch Wischen */
const buehne = $('.handys5');
if (buehne) {
  const themen = $$('.bereiche .liste>li');
  const handys = $$('.pl', buehne);
  let vorn = 0, start = null, gewischt = false;
  const nachVorne = (z) => {
    vorn = (z + 5) % 5;
    themen.forEach((l, i) => { l.classList.toggle('an', i === vorn); $('button', l).setAttribute('aria-expanded', i === vorn); });
    handys.forEach((h, i) => { const d = (i - vorn + 5) % 5; h.dataset.p = d; h.style.setProperty('--n', d); });
  };
  themen.forEach((l, i) => $('button', l).addEventListener('click', () => nachVorne(i)));
  handys.forEach((h, i) => h.addEventListener('click', () => { if (!gewischt) nachVorne(i); }));
  buehne.addEventListener('pointerdown', (e) => { start = [e.clientX, e.clientY]; gewischt = false; });
  addEventListener('pointerup', (e) => {
    if (!start) return;
    const x = e.clientX - start[0], y = e.clientY - start[1];
    start = null;
    if (Math.abs(x) > 30 && Math.abs(x) > Math.abs(y)) { gewischt = true; nachVorne(vorn + (x < 0 ? 1 : -1)); }
  });
  addEventListener('pointercancel', () => { start = null; });
}

/* Screenshots: Handy oder Tablet */
$$('[data-ger]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-ger]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.galerie').forEach((g) => { g.hidden = !g.classList.contains(b.dataset.ger); });
}));

/* Preise: Pro-Video. Startet von allein, sobald es zu sehen ist (auch nach der Code-Eingabe). Ohne Ton, anders erlaubt es kein Browser;
   lehnt das Gerät auch das ab, bleibt der Knopf. Der Knopf startet immer mit Ton. */
const film = $('#profilm');
if (film) {
  const v = $('video', film);
  const start = $('button', film);
  const zeige = (laeuft) => { v.controls = laeuft; start.hidden = laeuft; };
  start.addEventListener('click', () => { v.muted = false; zeige(true); v.focus(); v.play().catch(() => zeige(false)); });
  v.addEventListener('ended', () => {
    const amVideo = document.activeElement === v;
    zeige(false);
    if (amVideo) start.focus();
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    v.addEventListener('playing', () => {
      const amKnopf = document.activeElement === start;
      zeige(true);
      if (amKnopf) v.focus();
    }, { once: true });
    new IntersectionObserver((e, io) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      if (start.hidden) return; // schon von Hand gestartet
      v.muted = true;
      v.play().catch(() => {});
    }).observe(film);
  }
}
