// Prüft die gebaute Seite (dist/). Vorher: npm run build
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SEITEN = ['/', '/impressum', '/datenschutz', '/lp', '/lp/funktionen', '/lp/screenshots', '/lp/preise', '/lp/faq', '/lp/mission', '/lp/kontakt'];
const LP = SEITEN.filter((s) => s.startsWith('/lp'));
/* Ziele, die vercel.json an andere Projekte weiterleitet */
const EXTERN = ['/lernpuls'];
const datei = (url) => {
  const p = path.join(DIST, decodeURIComponent(url.split(/[?#]/)[0]));
  return fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
};
const html = (s) => fs.readFileSync(datei(s), 'utf8');
const alle = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? alle(path.join(dir, e.name)) : [path.join(dir, e.name)]));

test('jede Seite hat genau eine h1, einen Titel und eine Beschreibung', () => {
  for (const s of SEITEN) {
    const h = html(s);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, s);
    assert.match(h, /<title>[^<]+<\/title>/, s);
    assert.match(h, /<meta name="description" content="[^"]+/, s);
  }
});

test('alle internen Links, Sprungmarken und Dateien gibt es', () => {
  for (const s of SEITEN) {
    for (const [, u] of html(s).matchAll(/(?:href|src|poster)="(\/[^"]*|#[^"]*)"/g)) {
      const [weg, marke] = (u[0] === '#' ? s + u : u).split('#');
      if (EXTERN.includes(weg)) continue;
      assert.ok(fs.existsSync(datei(weg)), `${s}: ${u}`);
      if (marke) assert.ok(html(weg).includes(`id="${marke}"`), `${s}: ${u}`);
    }
    assert.doesNotMatch(html(s), /href="#"/, s);
  }
});

test('altes Design ist weg: kein Violett, kein Cyan, keine Schriften von Google', () => {
  for (const f of alle(DIST).filter((f) => /\.(html|css|js)$/.test(f))) {
    const t = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(t, /7C3AED|06B6D4|A78BFA|124, ?58, ?237|fonts\.g(oogleapis|static)/i, f);
    assert.doesNotMatch(t, /Learnspace|September 2026/, f);
    assert.doesNotMatch(t, /\p{Emoji_Presentation}|\uFE0F/u, f);
  }
});

test('Alle Apps zeigt Lernpuls und das Eltern Panel, sonst nichts', () => {
  const h = html('/');
  assert.deepEqual([...h.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]), ['Lernpuls', 'Eltern Panel']);
  assert.doesNotMatch(h, /Tankbuch|Pflanzen|href="\/tb/);
});

test('Rechtstexte sind wortgleich geblieben', () => {
  const soll = JSON.parse(fs.readFileSync(new URL('rechtstexte.json', import.meta.url), 'utf8'));
  const glatt = (t) => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  for (const n in soll) assert.ok(glatt(html('/' + n)).includes(glatt(soll[n])), n);
});

/* ---- ab hier im echten Browser ---- */
let chromium;
for (const von of [import.meta.url, '/']) {
  try { chromium = createRequire(von)('playwright').chromium; break; } catch {}
}
const TYP = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
let browser, server, basis;
const browserTest = (name, fn) => test(name, { skip: chromium ? false : 'Playwright fehlt' }, fn);
async function start() {
  if (browser) return;
  server = http.createServer((q, r) => {
    const f = datei(q.url);
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  }).listen(0);
  basis = `http://localhost:${server.address().port}`;
  browser = await chromium.launch();
}
test.after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });
async function seite(weg, { breite = 390, hoehe = 844, modus = 'dark', offen = true, ruhig = false } = {}) {
  await start();
  const c = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: modus, reducedMotion: ruhig ? 'reduce' : 'no-preference' });
  c.setDefaultTimeout(6000);
  if (offen) await c.addInitScript(() => localStorage.setItem('ga_site_unlocked', '1'));
  const p = await c.newPage();
  p.fehler = [];
  p.on('pageerror', (e) => p.fehler.push(e.message));
  p.on('response', (r) => r.status() >= 400 && p.fehler.push(r.status() + ' ' + r.url()));
  await p.goto(basis + weg);
  return p;
}
const BG = { dark: 'rgb(15, 15, 17)', light: 'rgb(245, 241, 233)' };

browserTest('gesperrte Seite zeigt nur die Code-Eingabe, falscher Code meldet sich', async () => {
  for (const s of ['/', '/lp']) {
    const p = await seite(s, { offen: false });
    assert.equal(await p.locator('main').isVisible(), false);
    assert.equal(await p.locator('footer').isVisible(), false);
    await p.fill('#site-gate-input', '0000');
    await p.keyboard.press('Enter');
    await p.getByText('Falscher Code.').waitFor();
    assert.equal(await p.locator('main').isVisible(), false);
    await p.context().close();
  }
});

browserTest('keine Seite ist breiter als der Bildschirm, keine Fehler, Hell und Dunkel folgen dem Gerät', async () => {
  for (const s of SEITEN) for (const breite of [390, 820, 1024, 1310]) for (const modus of ['dark', 'light']) {
    const p = await seite(s, { breite, modus });
    const [zuBreit, bg] = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, getComputedStyle(document.body).backgroundColor]);
    assert.ok(zuBreit <= 0, `${s} ${breite}: ${zuBreit}px`);
    assert.equal(bg, BG[modus], `${s} ${modus}`);
    assert.deepEqual(p.fehler, [], s);
    await p.context().close();
  }
});

browserTest('Alle Apps: kein Name ragt über seine Karte hinaus', async () => {
  for (const breite of [390, 820, 1024, 1310]) {
    const p = await seite('/', { breite });
    assert.deepEqual(await p.locator('.app h2').evaluateAll((a) => a.filter((h) => { const r = document.createRange(), k = h.closest('.app'); r.selectNodeContents(h); return r.getBoundingClientRect().right > k.getBoundingClientRect().right - parseFloat(getComputedStyle(k).paddingRight) + 1; }).map((h) => h.textContent)), [], String(breite));
    await p.context().close();
  }
});

browserTest('Wechsel zwischen Hell und Dunkel wirkt sofort, auch auf die App-Bilder', async () => {
  const p = await seite('/lp');
  const sichtbar = () => p.locator('.held .hy.v .s img:visible').evaluateAll((a) => a.map((i) => i.getAttribute('src')));
  assert.deepEqual(await sichtbar(), ['/lp-bilder/h-start-dunkel.webp']);
  await p.emulateMedia({ colorScheme: 'light' });
  await p.waitForFunction((bg) => getComputedStyle(document.body).backgroundColor === bg, BG.light);
  assert.deepEqual(await sichtbar(), ['/lp-bilder/h-start-hell.webp']);
});

browserTest('das Handy-Menü führt auf jede Seite und ist danach zu', async () => {
  const p = await seite('/lp');
  for (const s of [...LP.slice(1), '/lp']) {
    await p.click('#menue');
    await p.locator('.blatt nav').getByRole('link').nth(LP.indexOf(s)).click();
    await p.waitForURL((u) => u.pathname.replace(/\/$/, '') === s);
    assert.equal(await p.locator('.blatt').isVisible(), false);
    assert.equal(await p.locator('.blatt nav a[aria-current=page]').getAttribute('href'), s);
  }
  await p.click('#menue');
  await p.keyboard.press('Escape');
  await p.locator('.blatt').waitFor({ state: 'hidden' });
  await p.click('#menue');
  await p.setViewportSize({ width: 1310, height: 800 });
  await p.mouse.wheel(0, 600);
  await p.waitForFunction(() => scrollY > 100);
});

browserTest('Sprungmarken landen sichtbar unter Kopf und Bereichsleiste', async () => {
  for (const breite of [390, 1310]) for (const id of ['karteikarten', 'kalender', 'gruppen']) {
    const p = await seite('/lp/funktionen#' + id, { breite });
    await p.waitForFunction((i) => { const t = document.getElementById(i).getBoundingClientRect().top, l = document.querySelector('.sprung').getBoundingClientRect().bottom; return t >= l && t < l + 90; }, id, { timeout: 4000 });
    await p.context().close();
  }
  const p = await seite('/lp/funktionen');
  await p.locator('.sprung a').nth(2).click();
  await p.waitForFunction(() => document.querySelectorAll('.sprung a')[2].classList.contains('an'));
});

browserTest('neun Video-Platzhalter, Antippen spielt die Bewegung einmal', async () => {
  const p = await seite('/lp/funktionen');
  assert.equal(await p.locator('.vp').count(), 9);
  const v = p.locator('.vp').first();
  await v.locator('button').click();
  assert.match(await v.getAttribute('class'), /spielt/);
  await p.waitForFunction(() => !document.querySelector('.vp.spielt'), null, { timeout: 8000 });
});

browserTest('Screenshots schalten zwischen Handy und Tablet um', async () => {
  const p = await seite('/lp/screenshots');
  await p.getByRole('button', { name: 'Tablet' }).click();
  assert.equal(await p.locator('.galerie.tablet').isVisible(), true);
  assert.equal(await p.locator('.galerie.handy').isVisible(), false);
});

/* Der echte Code steht nirgends im Klartext: hier liefert die Prüfsumme den richtigen Wert */
async function entsperren(p) {
  await p.evaluate(() => {
    const soll = document.documentElement.innerHTML.match(/CODE_HASH = '([0-9a-f]{64})'/)[1];
    crypto.subtle.digest = async () => new Uint8Array(soll.match(/../g).map((x) => parseInt(x, 16))).buffer;
  });
  await p.fill('#site-gate-input', '1');
  await p.click('#site-gate-btn');
  await p.locator('main').waitFor();
}

browserTest('nach dem Entsperren landet die Seite an der Sprungmarke', async () => {
  const p = await seite('/lp/funktionen#kalender', { offen: false });
  await entsperren(p);
  await p.waitForFunction(() => { const t = document.getElementById('kalender').getBoundingClientRect().top; return t > 100 && t < 240; });
});

browserTest('nach dem Entsperren ist der erste Bereich markiert', async () => {
  const p = await seite('/lp/funktionen', { offen: false });
  await entsperren(p);
  await p.waitForFunction(() => document.querySelectorAll('.sprung a')[0].classList.contains('an'));
});

browserTest('Code-Eingabe ist auch auf niedrigem Bildschirm ganz erreichbar', async () => {
  const p = await seite('/lp', { offen: false, breite: 844, hoehe: 320 });
  await p.mouse.move(400, 160);
  await p.mouse.wheel(0, 600);
  await p.waitForFunction(() => document.querySelector('#site-gate-btn').getBoundingClientRect().bottom <= innerHeight);
});

browserTest('Pro-Video: Tastatur bleibt beim Video, danach kommt der Knopf zurück', async () => {
  const p = await seite('/lp/preise');
  await p.evaluate(() => { HTMLMediaElement.prototype.play = async () => {}; });
  await p.locator('#profilm button').focus();
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'VIDEO');
  await p.evaluate(() => document.querySelector('#profilm video').dispatchEvent(new Event('ended')));
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'BUTTON');
});

browserTest('mit „Bewegung reduzieren“ verschwindet der Play-Knopf nicht', async () => {
  const p = await seite('/lp/funktionen', { ruhig: true });
  await p.locator('.vp button').first().click();
  assert.equal(await p.locator('.vp .play').first().evaluate((e) => getComputedStyle(e).opacity), '1');
});
