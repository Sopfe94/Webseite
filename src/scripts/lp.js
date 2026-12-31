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
  kopf.classList.toggle('unten', scrollY > 8);
}
addEventListener('scroll', rollen, { passive: true });
rollen();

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

/* Preise: Pro-Video */
const film = $('#profilm');
if (film) {
  const v = $('video', film);
  const start = $('button', film);
  const zeige = (laeuft) => { v.controls = laeuft; start.hidden = laeuft; };
  start.addEventListener('click', () => { zeige(true); v.focus(); v.play().catch(() => zeige(false)); });
  v.addEventListener('ended', () => {
    const amVideo = document.activeElement === v;
    zeige(false);
    if (amVideo) start.focus();
  });
}
