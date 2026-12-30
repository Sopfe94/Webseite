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

/* Übersicht: gewähltes Thema und sein Handy nach vorne holen */
const themen = $$('.vorn .liste li');
const handys = $$('.vorn .pl');
function nachVorne(n) {
  themen.forEach((l, i) => { l.classList.toggle('an', i === n); $('button', l).setAttribute('aria-expanded', i === n); });
  handys.forEach((h, i) => { h.dataset.p = (i - n + 3) % 3; });
}
themen.forEach((l, i) => $('button', l).addEventListener('click', () => nachVorne(i)));
handys.forEach((h, i) => h.addEventListener('click', () => nachVorne(i)));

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
