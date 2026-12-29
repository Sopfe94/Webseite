/* Verhalten der Lernpuls-Seiten: Menü, Bereichsleiste, Platzhalter, Pro-Video, Screenshots */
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

/* Funktionen: Leiste zeigt den Bereich, der gerade zu sehen ist */
const bereiche = $$('.gruppe');
const marken = $$('.sprung a');
function rollen() {
  kopf.classList.toggle('unten', scrollY > 8);
  if (!bereiche.length) return;
  let n = 0;
  bereiche.forEach((g, i) => { if (g.getBoundingClientRect().top < 240) n = i; });
  marken.forEach((a, i) => {
    if ((i === n) === a.classList.contains('an')) return;
    a.classList.toggle('an', i === n);
    if (i === n) a.closest('.sprung').scrollLeft = a.offsetLeft - 40;
  });
}
addEventListener('scroll', rollen, { passive: true });
rollen();

/* Video-Platzhalter: Bewegung einmal abspielen */
$$('.vp').forEach((p) => {
  let uhr;
  $('button', p).addEventListener('click', () => {
    p.classList.remove('spielt');
    void p.offsetWidth;
    p.classList.add('spielt');
    clearTimeout(uhr);
    uhr = setTimeout(() => p.classList.remove('spielt'), 6400);
  });
});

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
