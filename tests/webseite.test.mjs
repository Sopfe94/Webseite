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
  browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
}
test.after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });
async function seite(weg, { breite = 390, hoehe = 844, modus = 'dark', offen = true, ruhig = false, vorher } = {}) {
  await start();
  const c = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: modus, reducedMotion: ruhig ? 'reduce' : 'no-preference' });
  c.setDefaultTimeout(6000);
  if (offen) await c.addInitScript(() => localStorage.setItem('ga_site_unlocked', '1'));
  /* Was rollt: auf der Startseite ab Tablet ein eigener Rahmen (body), sonst die Seite */
  await c.addInitScript(() => { window.roller = () => (getComputedStyle(document.body).overflowY === 'auto' ? document.body : document.scrollingElement); });
  const p = await c.newPage();
  p.fehler = [];
  p.on('pageerror', (e) => p.fehler.push(e.message));
  p.on('response', (r) => r.status() >= 400 && p.fehler.push(r.status() + ' ' + r.url()));
  await vorher?.(p);
  await p.goto(basis + weg);
  return p;
}
const DUNKEL = 'rgb(15, 15, 17)';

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

browserTest('keine Seite ist breiter als der Bildschirm, keine Fehler, immer dunkel, auch wenn das Gerät hell eingestellt ist', async () => {
  for (const s of SEITEN) for (const breite of [390, 820, 1024, 1310]) for (const modus of ['dark', 'light']) {
    const p = await seite(s, { breite, modus });
    const [zuBreit, bg] = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, getComputedStyle(document.body).backgroundColor]);
    assert.ok(zuBreit <= 0, `${s} ${breite}: ${zuBreit}px`);
    assert.equal(bg, DUNKEL, `${s} ${modus}`);
    assert.deepEqual(p.fehler, [], s);
    await p.context().close();
  }
});

/* [Breite, Höhe]: iPad mini, iPad, iPad Air, iPad Pro hoch und quer, Laptops, große Bildschirme */
const GROSS = [[700, 1000], [744, 1133], [768, 1024], [820, 1180], [834, 1194], [999, 1200], [1000, 700], [1024, 768], [1024, 1366], [1133, 744], [1180, 820], [1194, 834], [1280, 720], [1366, 1024], [1440, 900], [1500, 900], [1920, 1080], [2560, 1300]];

/* Wunsch: die Handys stehen groß im Einstieg, links, rechts und oben ganz im Bild, nur unten laufen sie aus dem Bereich.
   Am Handy liegen sie hinter dem Text und laufen dort ins Dunkle aus (siehe „Dahinter“) */
browserTest('Startseite: beide Handys sind groß und nur unten angeschnitten', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], ...GROSS]) {
    await p.setViewportSize({ width, height });
    const r = await p.evaluate(() => {
      const q = (s) => document.querySelector(s), held = q('.held').getBoundingClientRect(), kopf = q('.kopf').getBoundingClientRect(), zeilen = ['h1', '.lede', '.taten .btn:last-child'].map((s) => { const g = document.createRange(); g.selectNodeContents(q('.held ' + s)); return g.getBoundingClientRect(); });
      const rechts = Math.max(...zeilen.map((z) => z.right)), taten = q('.held .taten').getBoundingClientRect().bottom;
      return { schnitt: getComputedStyle(q('.held')).overflowY, breit: q('.held .hy.v').offsetWidth, handys: [...document.querySelectorAll('.held .hy')].map((e) => {
        const b = e.getBoundingClientRect(), rand = b.width * 0.03;
        return { links: b.left - rand >= 0, rechts: b.right + rand <= document.documentElement.clientWidth, oben: b.top - rand >= kopf.bottom, unten: innerWidth < 700 || b.bottom > held.bottom, frei: innerWidth < 700 || (innerWidth < 1000 ? b.top - rand > taten : b.left - rand > rechts) };
      }) };
    });
    const wo = `${width}x${height}`;
    for (const h of r.handys) assert.deepEqual(h, { links: true, rechts: true, oben: true, unten: true, frei: true }, wo);
    assert.equal(r.schnitt, 'hidden', wo);
    const mind = width < 700 ? Math.min(width * 0.58, 330) : width < 1000 ? Math.min(width * 0.43, 330) : width < 1180 ? width * 0.26 : 315;
    assert.ok(r.breit >= mind, `${wo}: vorderes Handy nur ${r.breit} px breit, mindestens ${mind}`);
  }
});

/* Freigegebener erster Entwurf: Größe und Lage beider Handys 1 zu 1 [Breite, links, oben], dazu die Höhe der Bühne */
browserTest('Startseite: Handys stehen wie im ersten Entwurf', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height, v, h, hoch] of [[820, 1180, [330, 40, 30], [290, 400, 110], 640], [1310, 820, [330, 32, 52], [292, 299, 170], 730], [1440, 900, [330, 32, 52], [292, 299, 170], 730], [1920, 1080, [330, 32, 52], [292, 299, 170], 730]]) {
    await p.setViewportSize({ width, height });
    const ist = await p.evaluate(() => { const m = (s) => { const e = document.querySelector('.held ' + s); return [e.offsetWidth, e.offsetLeft, e.offsetTop]; }; return [m('.hy.v'), m('.hy.h'), document.querySelector('.held .buehne').offsetHeight]; });
    assert.deepEqual(ist, [v, h, hoch], String(width));
  }
});

browserTest('Tablet und Desktop: Handys der Screenshots stehen im Seitenrand und berühren sich nicht', async () => {
  const p = await seite('/lp/screenshots', { ruhig: true });
  for (const [width, height] of GROSS) {
    await p.setViewportSize({ width, height });
    const [min, luecke, rand] = await p.evaluate(() => {
      const w = document.querySelector('main .w'), c = getComputedStyle(w), b = [...document.querySelectorAll('.galerie.handy .hy')].map((e) => { const r = e.getBoundingClientRect(), g = r.width * 11 / 390; return { l: r.left - g, r: r.right + g, t: r.top }; });
      const paare = b.slice(1).map((x, i) => [b[i], x]).filter(([a, x]) => a.t === x.t);
      return [Math.min(...b.map((x) => x.l)), Math.min(...paare.map(([a, x]) => x.l - a.r)), w.getBoundingClientRect().left + parseFloat(c.paddingLeft)];
    });
    assert.ok(min >= rand - 1, `${width}: ragt ${rand - min}px über den Rand`);
    assert.ok(luecke >= 20, `${width}: nur ${luecke}px Abstand`);
  }
});

browserTest('Alle Apps: kein Name ragt über seine Karte hinaus', async () => {
  for (const breite of [390, 820, 1024, 1310]) {
    const p = await seite('/', { breite });
    assert.deepEqual(await p.locator('.app h2').evaluateAll((a) => a.filter((h) => { const r = document.createRange(), k = h.closest('.app'); r.selectNodeContents(h); return r.getBoundingClientRect().right > k.getBoundingClientRect().right - parseFloat(getComputedStyle(k).paddingRight) + 1; }).map((h) => h.textContent)), [], String(breite));
    await p.context().close();
  }
});

test('die Webseite kennt keinen hellen Modus mehr', () => {
  for (const s of SEITEN) {
    const h = html(s);
    assert.doesNotMatch(h, /prefers-color-scheme|-hell\.|classList\.toggle\('hell'/, s);
    assert.match(h, /<meta name="color-scheme" content="dark"/, s);
  }
  const alle = fs.readdirSync(datei('/').replace(/index\.html$/, ''), { recursive: true }).map(String);
  assert.deepEqual(alle.filter((f) => /-hell\./.test(f)), []);
  for (const f of alle.filter((f) => /\.css$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(datei('/').replace(/index\.html$/, ''), f), 'utf8'), /\.hell\b|color-scheme:light/);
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
  await p.waitForFunction(() => roller().scrollTop > 100);
});

/* Funktionen: ein Scroll-Film mit zwölf Szenen. [Sprungmarke, Überschrift] in der Reihenfolge des Films */
const SZENEN = [['karteikarten', 'Karteikarten'], ['lernen', 'Lernen und wiederholen'], ['tagesziel', 'Tagesziel und Streak'], ['fragen', 'Auswahlfragen'], ['kalender', 'Kalender und Lernempfehlungen'], ['unterlagen', 'Unterlagen'], ['ordnen', 'Organisiere deine Unterlagen'], ['assistent', 'Lern-Assistent'], ['klausuren', 'KI-Klausuren'], ['gruppen', 'Netzwerk und Gruppen'], ['duelle', 'Duelle'], ['daten', 'Deine Daten gehören dir']];
const filmDa = (p) => p.waitForFunction(() => document.querySelector('.film3.da'), null, { timeout: 20000 });
/* Welche Texte sind gerade zu lesen */
const zuLesen = (p) => p.evaluate(() => [...document.querySelectorAll('.texte .txt')].filter((e) => +getComputedStyle(e).opacity > 0.9).map((e) => e.querySelector('h2').textContent));
const zeigt = (p, titel) => p.waitForFunction((t) => { const l = [...document.querySelectorAll('.texte .txt')].filter((e) => +getComputedStyle(e).opacity > 0.01); return l.length === 1 && +getComputedStyle(l[0]).opacity > 0.99 && l[0].querySelector('h2').textContent === t; }, titel, { timeout: 15000 });
/* Anteil heller Punkte auf der Leinwand: 0 heißt, es ist nichts gezeichnet */
const gemalt = (p) => p.evaluate(() => { const c = document.querySelector('#bild'), k = document.createElement('canvas'); k.width = k.height = 80; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 80, 80); const d = g.getImageData(0, 0, 80, 80).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n / 6400; });

test('Funktionen: alle zwölf Texte stehen in der richtigen Reihenfolge im HTML, Untermenü und Platzhalter sind weg', () => {
  const h = html('/lp/funktionen');
  assert.deepEqual([...h.matchAll(/<div class="txt[^>]*><h2>([^<]+)/g)].map((m) => m[1]), SZENEN.map((s) => s[1]));
  assert.doesNotMatch(h, /class="sprung"|Karten und Lernen|Unterlagen und KI|Zusammen lernen|Platzhalter/);
  for (const f of alle(DIST).filter((f) => /\.(css|js)$/.test(f))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /\.sprung|\.vp\b/, f);
});

browserTest('Funktionen: der Film beginnt mit Logo und Überschrift, direkt unter dem Kopf', async () => {
  for (const [breite, hoehe] of [[390, 760], [820, 1100], [1440, 900]]) {
    const p = await seite('/lp/funktionen', { breite, hoehe });
    await filmDa(p);
    const r = await p.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(), l = b('.leinwand'); return { oben: l.top - b('#kopf').bottom, unten: l.bottom - innerHeight, h1: b('h1').bottom < innerHeight && +getComputedStyle(document.querySelector('.anfang')).opacity }; });
    assert.ok(Math.abs(r.oben) <= 1 && Math.abs(r.unten) <= 1 && r.h1 === 1, `${breite}: ${JSON.stringify(r)}`);
    assert.ok(await gemalt(p) > 0.02, `${breite}: kein Logo`);
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Funktionen: jede Sprungmarke zeigt ihre Szene mit ihrem Text', async () => {
  for (const [breite, hoehe] of [[390, 760], [1440, 900]]) {
    const p = await seite('/lp/funktionen', { breite, hoehe });
    await filmDa(p);
    for (const [id, titel] of SZENEN) {
      await p.evaluate((i) => { location.hash = i; }, id);
      await zeigt(p, titel);
      assert.ok(await gemalt(p) > 0.03, `${breite} ${id}: Leinwand leer`);
    }
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Funktionen: beim Scrollen kommen alle Szenen der Reihe nach, danach „Kostenlos starten“', async () => {
  for (const ruhig of [false, true]) {
    const p = await seite('/lp/funktionen', { hoehe: 760, ruhig });
    await filmDa(p);
    const folge = await p.evaluate(async () => {
      const f = document.querySelector('.film3'), h = f.offsetHeight - innerHeight, r = [];
      for (let i = 0; i <= 200; i++) {
        roller().scrollTo({ top: h * i / 200, behavior: 'instant' });
        await new Promise((ok) => setTimeout(ok, 60));
        for (const e of document.querySelectorAll('.texte .txt')) if (+getComputedStyle(e).opacity > 0.6 && r.at(-1) !== e.querySelector('h2').textContent) r.push(e.querySelector('h2').textContent);
      }
      return r;
    });
    assert.deepEqual(folge, SZENEN.map((s) => s[1]), ruhig ? 'ruhig' : 'bewegt');
    await p.evaluate(() => roller().scrollTo({ top: roller().scrollHeight, behavior: 'instant' }));
    await p.waitForFunction(() => { const b = document.querySelector('.schluss .btn').getBoundingClientRect(); return b.top > 90 && b.bottom < innerHeight; });
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Funktionen: kein Text ragt aus dem Bild, auch auf kleinen und niedrigen Bildschirmen', async () => {
  for (const [breite, hoehe] of [[320, 568], [375, 667], [844, 390], [744, 1133], [1024, 768], [1366, 640]]) {
    const p = await seite('/lp/funktionen', { breite, hoehe });
    await filmDa(p);
    const r = await p.evaluate(() => { const l = document.querySelector('.leinwand').getBoundingClientRect(); return [...document.querySelectorAll('.texte .txt')].map((e) => { e.style.transform = 'none'; const q = e.getBoundingClientRect(); return [e.querySelector('h2').textContent, Math.round(q.top - l.top), Math.round(l.bottom - q.bottom), Math.round(q.left), Math.round(innerWidth - q.right)]; }).filter((x) => x.slice(1).some((n) => n < 0)); });
    assert.deepEqual(r, [], `${breite}x${hoehe}`);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.context().close();
  }
});

browserTest('Funktionen: Handy quer zeigt Bild und Text nebeneinander, Logo und Überschrift passen ganz ins Bild', async () => {
  for (const [breite, hoehe] of [[844, 390], [667, 375], [932, 430]]) {
    const p = await seite('/lp/funktionen', { breite, hoehe });
    await filmDa(p);
    const a = await p.evaluate(() => {
      const c = document.querySelector('#bild'), b = c.getBoundingClientRect(), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let oben = 1e9, unten = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x += 3) if (d[(y * c.width + x) * 4 + 3] > 60) { oben = Math.min(oben, y); unten = y; }
      const f = c.height / b.height; return { oben: oben / f, unten: b.top + unten / f, h1: document.querySelector('h1').getBoundingClientRect().top, ende: document.querySelector('.anfang .lede').getBoundingClientRect().bottom };
    });
    assert.ok(a.oben > 4 && a.unten < a.h1 && a.ende < hoehe, `${breite}: ${JSON.stringify(a)}`);
    for (const [id, titel] of SZENEN) {
      await p.evaluate((i) => { location.hash = i; }, id);
      await zeigt(p, titel);
      const r = await p.evaluate((t) => { const e = [...document.querySelectorAll('.texte .txt')].find((x) => x.querySelector('h2').textContent === t), q = e.getBoundingClientRect(), l = document.querySelector('.leinwand').getBoundingClientRect(); return { neben: q.right < innerWidth * 0.53 || q.left > innerWidth * 0.47, drin: q.top >= l.top && q.bottom <= l.bottom }; }, titel);
      assert.deepEqual(r, { neben: true, drin: true }, `${breite} ${id}`);
    }
    assert.equal(await p.locator('.film3.ohne').count(), 0);
    await p.context().close();
  }
});

browserTest('Funktionen: Links der Startseite führen nach dem Entsperren zur richtigen Szene', async () => {
  const p = await seite('/lp/funktionen#kalender', { offen: false });
  await entsperren(p);
  await zeigt(p, 'Kalender und Lernempfehlungen');
  assert.deepEqual(p.fehler, []);
});

/* Ohne JavaScript, ohne WebGL oder ohne Bilder: die Texte stehen als Liste untereinander */
const alsListe = (p) => p.evaluate(() => { const t = [...document.querySelectorAll('.texte .txt')].map((e) => ({ o: getComputedStyle(e).opacity, r: e.getBoundingClientRect() })); return { sichtbar: t.every((x) => x.o === '1'), unter: t.slice(1).every((x, i) => x.r.top >= t[i].r.bottom), hoch: document.querySelector('.film3').offsetHeight / innerHeight < 12, h1: document.querySelector('h1').getBoundingClientRect().bottom <= t[0].r.top }; });
const LISTE = { sichtbar: true, unter: true, hoch: true, h1: true };

browserTest('Funktionen: ohne WebGL oder ohne Bilder stehen alle Texte lesbar untereinander', async () => {
  for (const was of ['webgl', 'bilder']) {
    const p = await seite('/lp/funktionen', { vorher: async (q) => {
      if (was === 'webgl') await q.addInitScript(() => { const a = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : a.call(this, t, ...r); }; });
      else await q.route('**/film/**', (r) => r.abort());
    } });
    await p.waitForFunction(() => document.querySelector('.film3.ohne'), null, { timeout: 15000 });
    assert.deepEqual(await alsListe(p), LISTE, was);
    await p.context().close();
  }
});

browserTest('Funktionen: ohne JavaScript stehen alle Texte lesbar untereinander', async () => {
  const k = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 760 } });
  const p = await k.newPage();
  await p.route('**/lp/funktionen', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace('<html lang="de"', '<html class="gate-unlocked" lang="de"').replace('class="gated"', '') }); });
  await p.goto(basis + '/lp/funktionen');
  assert.deepEqual(await alsListe(p), LISTE);
  await k.close();
});

browserTest('Funktionen: verliert der Browser die Grafik im Hintergrund, zeichnet der Film danach weiter', async () => {
  const p = await seite('/lp/funktionen', { hoehe: 760, vorher: (q) => q.addInitScript(() => {
    window.gls = new Set(); const a = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...r) { const g = a.call(this, t, ...r); if (/webgl/.test(t) && g) window.gls.add(g); return g; };
  }) });
  await filmDa(p);
  for (const id of ['unterlagen', 'daten']) {
    await p.evaluate((i) => { location.hash = i; }, id);
    await zeigt(p, SZENEN.find((s) => s[0] === id)[1]);
  }
  const vorher = await gemalt(p);
  await p.evaluate(async () => { const l = [...window.gls].map((g) => g.getExtension('WEBGL_lose_context')); l.forEach((x) => x.loseContext()); await new Promise((r) => setTimeout(r, 300)); l.forEach((x) => x.restoreContext()); await new Promise((r) => setTimeout(r, 300)); });
  await p.evaluate(() => { location.hash = 'unterlagen'; });
  await zeigt(p, 'Unterlagen');
  assert.ok(await gemalt(p) > 0.05, 'Unterlagen leer');
  await p.evaluate(() => { location.hash = 'daten'; });
  await zeigt(p, 'Deine Daten gehören dir');
  const nachher = await gemalt(p);
  assert.ok(Math.abs(nachher - vorher) < 0.02, `Gold vorher ${vorher}, nachher ${nachher}`);
  assert.equal(await p.locator('.film3.ohne').count(), 0);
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

browserTest('Code-Eingabe ist auch auf niedrigem Bildschirm ganz erreichbar', async () => {
  const p = await seite('/lp', { offen: false, breite: 844, hoehe: 320 });
  await p.mouse.move(400, 160);
  await p.mouse.wheel(0, 600);
  await p.waitForFunction(() => document.querySelector('#site-gate-btn').getBoundingClientRect().bottom <= innerHeight);
});

/* Der Test-Browser kennt kein H.264: play() wird nachgestellt und merkt sich, ob der Ton aus war. ablehnen: wie im Stromsparmodus */
const spieler = (ablehnen) => (p) => p.addInitScript((nein) => {
  window.plays = [];
  HTMLMediaElement.prototype.play = function () {
    window.plays.push(this.muted);
    if (nein && !window.darf) return Promise.reject(new DOMException('nein', 'NotAllowedError'));
    setTimeout(() => this.dispatchEvent(new Event('playing')));
    return Promise.resolve();
  };
}, ablehnen);
const filmStand = (p) => p.evaluate(() => ({ plays: window.plays, knopf: !document.querySelector('#profilm button').hidden, leiste: document.querySelector('#profilm video').controls }));

browserTest('Pro-Video: Tastatur bleibt beim Video, danach kommt der Knopf zurück', async () => {
  const p = await seite('/lp/preise', { vorher: spieler(true) });
  await p.waitForFunction(() => window.plays.length === 1);
  await p.evaluate(() => { window.darf = true; });
  await p.locator('#profilm button').focus();
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'VIDEO');
  await p.evaluate(() => document.querySelector('#profilm video').dispatchEvent(new Event('ended')));
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'BUTTON');
});

browserTest('Pro-Video startet beim Aufrufen der Preise-Seite von allein, ohne Ton und mit Bedienleiste', async () => {
  for (const [breite, hoehe] of [[390, 664], [820, 1180], [1180, 700], [1440, 900]]) {
    const p = await seite('/lp/preise', { breite, hoehe, vorher: spieler(false) });
    await p.waitForFunction(() => document.querySelector('#profilm video').controls);
    assert.deepEqual(await filmStand(p), { plays: [true], knopf: false, leiste: true }, `${breite}`);
    /* nach dem Ende läuft es nur auf Knopfdruck noch einmal, dann mit Ton */
    await p.evaluate(() => document.querySelector('#profilm video').dispatchEvent(new Event('ended')));
    assert.equal((await filmStand(p)).knopf, true);
    await p.locator('#profilm button').click();
    await p.waitForFunction(() => document.querySelector('#profilm video').controls);
    assert.deepEqual((await filmStand(p)).plays, [true, false], `${breite}`);
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Pro-Video: lehnt das Gerät den Selbststart ab, bleibt der Knopf; er startet mit Ton', async () => {
  const p = await seite('/lp/preise', { vorher: spieler(true) });
  await p.waitForFunction(() => window.plays.length === 1);
  await p.waitForTimeout(100);
  assert.deepEqual(await filmStand(p), { plays: [true], knopf: true, leiste: false });
  await p.evaluate(() => { window.darf = true; });
  await p.locator('#profilm button').click();
  await p.waitForFunction(() => document.querySelector('#profilm video').controls);
  assert.deepEqual((await filmStand(p)).plays, [true, false]);
  assert.deepEqual(p.fehler, []);
});

browserTest('Pro-Video startet nicht bei reduzierter Bewegung und nicht hinter der Code-Sperre, aber gleich danach', async () => {
  const r = await seite('/lp/preise', { ruhig: true, vorher: spieler(false) });
  await r.waitForTimeout(400);
  assert.deepEqual(await filmStand(r), { plays: [], knopf: true, leiste: false });
  const p = await seite('/lp/preise', { offen: false, vorher: spieler(false) });
  await p.waitForTimeout(400);
  assert.deepEqual((await filmStand(p)).plays, []);
  await p.evaluate(() => { document.body.classList.remove('gated'); document.documentElement.classList.add('gate-unlocked'); });
  await p.waitForFunction(() => window.plays.length === 1);
});

test('Preise: Pro kostet 3,99 € im Monat, der Knopf heißt „Mit Pro starten“ und führt in die App', () => {
  const pro = html('/lp/preise').split('class="plan"')[2];
  assert.match(pro, /<p class="preis">3,99\s€ <small>im Monat<\/small><\/p>/);
  assert.match(pro, /<a class="btn[^"]*" href="\/lernpuls">Mit Pro starten<\/a>/);
  assert.doesNotMatch(html('/lp/preise'), /Preis folgt|Pro anfragen/);
  assert.match(html('/lp/faq'), /3,99\s€ im Monat/);
});

/* Die Webseite gilt für die Zeit nach der Beta-Phase */
test('keine Seite erwähnt eine Beta-Phase oder eine Freischaltung von Hand', () => {
  for (const s of SEITEN) assert.doesNotMatch(html(s), /\bbeta\b|beta-|testphase|persönlich frei/i, s);
});

/* „Auf jedem Gerät“: Oberfläche läuft an wie beim Öffnen der App */
const werte = (p) => p.evaluate(() => {
  const t = (s) => document.querySelector('.live ' + s).textContent.trim(), b = (s) => { const i = document.querySelector('.live ' + s); return Math.round(i.getBoundingClientRect().width / i.parentNode.getBoundingClientRect().width * 100); };
  return [t('.z-prozent'), t('.z-karten'), t('.z-tage'), b('.z-ziel i'), t('.st1 b'), b('.st1 i'), t('.st2 b'), b('.st2 i')];
});
const FERTIG = ['70 %', '14', '5', 70, '20%', 20, '50%', 50];
const fertig = (p) => p.waitForFunction(() => document.querySelector('.live .z-ziel i').style.width === '70%' && document.querySelector('.live .st2 i').style.width === '50%');
const hin = (p) => p.evaluate(() => document.querySelector('.tb').scrollIntoView({ block: 'center' }));

browserTest('Auf jedem Gerät: Zahlen und Balken laufen beim Hinscrollen hoch, bei jedem neuen Hinscrollen wieder', async () => {
  for (const [breite, hoehe] of [[390, 844], [1024, 768], [1440, 900]]) {
    const p = await seite('/lp', { breite, hoehe });
    const NULL = ['0 %', '0', '1', 0, '0%', 0, '0%', 0];
    assert.deepEqual(await werte(p), NULL, `${breite} vorher`);
    for (let i = 0; i < 2; i++) {
      await hin(p);
      await p.waitForFunction(() => { const n = parseInt(document.querySelector('.live .z-prozent').textContent, 10); return n > 5 && n < 68; });
      await fertig(p);
      assert.deepEqual(await werte(p), FERTIG, String(breite));
      await p.evaluate(() => roller().scrollTo(0, 0));
      await p.waitForFunction(() => document.querySelector('.live .z-prozent').textContent === '0 %');
    }
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Auf jedem Gerät: die Flamme ist da und bewegt sich, mit „Bewegung reduzieren“ steht sie still', async () => {
  for (const ruhig of [false, true]) {
    const p = await seite('/lp', { breite: 1024, hoehe: 768, ruhig });
    await hin(p);
    await fertig(p);
    assert.deepEqual(await werte(p), FERTIG);
    await p.waitForTimeout(700);
    const k = await p.locator('.tb .live canvas').boundingBox(), clip = { x: k.x + k.width / 2 - 25, y: k.y + k.height * 0.4, width: 50, height: k.height * 0.6 };
    const a = await p.screenshot({ clip });
    await p.waitForTimeout(300);
    const b = await p.screenshot({ clip });
    assert.equal(a.equals(b), ruhig, `ruhig: ${ruhig}`);
    /* orange Bildpunkte: die Flamme ist wirklich gezeichnet */
    const orange = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data; let n = 0; for (let j = 0; j < d.length; j += 4) if (d[j] > 200 && d[j + 1] > 70 && d[j + 2] < 120) n++; return n; }, b.toString('base64'));
    assert.ok(orange > 60, `${orange} orange Bildpunkte`);
    await p.context().close();
  }
});

test('Auf jedem Gerät: ohne JavaScript stehen die fertigen Werte da', () => {
  const live = html('/lp').match(/<div class="live"[\s\S]*?<canvas/)[0] + html('/lp').split('<div class="live"')[1];
  for (const w of ['70 %', '>14<', '>5<', '20%', '50%']) assert.ok(live.includes(w), w);
});

browserTest('Auf jedem Gerät: das Handy davor verdeckt das Tagesziel nicht', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], ...GROSS]) {
    await p.setViewportSize({ width, height });
    const luft = await p.evaluate(() => { const h = document.querySelector('.geraete .hy').getBoundingClientRect(); return h.top - h.width * 11 / 390 - document.querySelector('.live .fuss').getBoundingClientRect().bottom; });
    assert.ok(luft >= 4, `${width}: ${luft}`);
  }
});

/* Safari auf dem iPhone zeichnet die goldene Füllung nicht, wenn der Balken unter 1 px hoch ist */
browserTest('Auf jedem Gerät: die Balken sind auch am Handy mindestens 1 px hoch', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const width of [320, 390, 430, 820]) {
    await p.setViewportSize({ width, height: 844 });
    const h = await p.evaluate(() => [...document.querySelectorAll('.live .z-ziel i, .live .st i')].map((i) => parseFloat(getComputedStyle(i).height)));
    assert.ok(h.length === 4 && h.every((x) => x >= 1), `${width}: ${h}`);
  }
});

browserTest('schmale Handys: die große Überschrift der Startseite bricht kein Wort auseinander', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const width of [320, 344, 360, 390]) {
    await p.setViewportSize({ width, height: 740 });
    const kaputt = await p.evaluate(() => {
      const t = document.querySelector('.held h1').firstChild, aus = [];
      for (const m of t.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if (r.getClientRects().length > 1) aus.push(m[0]); }
      return aus;
    });
    assert.deepEqual(kaputt, [], String(width));
  }
});

browserTest('Startseite: unter den Handys läuft eine gerade goldene Linie über die ganze Breite, ohne Schein nach oben', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[390, 844], [820, 1180], [1440, 900]]) {
    await p.setViewportSize({ width, height });
    const l = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.held'), '::after'); return { inhalt: c.content, breite: parseFloat(c.width), hoehe: parseFloat(c.height), unten: c.bottom, schatten: c.boxShadow, gold: c.backgroundImage.includes('240, 221, 180') }; });
    /* direkt über der Linie ist es am rechten Rand so dunkel wie darunter: kein Schein, keine Kante */
    const b = await p.evaluate(() => document.querySelector('.held').getBoundingClientRect().bottom + roller().scrollTop);
    const bild = await p.screenshot({ fullPage: true, clip: { x: width - 6, y: b - 8, width: 4, height: 4 } });
    const rgb = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const x = Object.assign(document.createElement('canvas'), { width: 4, height: 4 }).getContext('2d'); x.drawImage(i, 0, 0); return [...x.getImageData(1, 1, 1, 1).data].slice(0, 3); }, bild.toString('base64'));
    assert.ok(rgb.every((c, i) => Math.abs(c - [15, 15, 17][i]) <= 4), `${width}: Schein über der Linie ${rgb}`);
    assert.ok(l.hoehe > 0 && l.hoehe <= 2, `${width}: ${l.hoehe}`);
    assert.deepEqual({ ...l, hoehe: 0 }, { inhalt: '""', breite: width, hoehe: 0, unten: '0px', schatten: 'none', gold: true }, String(width));
  }
});

/* „Lernpuls Pro“: Startbild des Pro-Videos als echte Oberfläche */
test('Lernpuls Pro auf der Startseite: Button zur Preise-Seite, kein Start-Button', () => {
  const h = html('/lp');
  assert.match(h, /<a class="btn" href="\/lp\/preise">Zum Pro-Bereich<\/a>/);
  assert.doesNotMatch(h, /class="play"/);
  assert.equal((h.match(/Mehr Werkzeuge\./g) || []).length, 1);
});

browserTest('Lernpuls Pro: Handy oben und seitlich ganz im Bild, Text und Button frei, ab Tablet rechts daneben', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], [699, 900], ...GROSS]) {
    await p.setViewportSize({ width, height });
    const r = await p.evaluate(() => {
      const k = (e) => { const { left, right, top, bottom } = e.getBoundingClientRect(); return { left, right, top, bottom }; }, q = (s) => k(document.querySelector('.profilm ' + s));
      const text = (s) => { const g = document.createRange(); g.selectNodeContents(document.querySelector('.profilm ' + s)); return k(g); };
      return { bild: k(document.querySelector('.profilm')), handy: q('.ph .v'), h2: text('h2'), satz: text('p'), knopf: q('.btn'), schrift: parseFloat(getComputedStyle(document.querySelector('.profilm p')).fontSize) };
    });
    const { bild, handy, h2, satz, knopf } = r, m = `${width}: ${JSON.stringify(r)}`;
    assert.ok(handy.left > bild.left + 4 && handy.right < bild.right - 4 && handy.top > bild.top + 4 && (width < 700 || handy.bottom > bild.bottom), m);
    assert.ok(h2.bottom <= satz.top + 6 && satz.bottom < knopf.top && knopf.bottom < bild.bottom - 8 && knopf.bottom - knopf.top >= 44, m);
    for (const t of [h2, satz, knopf]) assert.ok(t.right < bild.right - 4 && t.left > bild.left + 4 && (width < 700 || t.left > handy.right), m);
    if (width < 700) assert.ok(h2.top > handy.top + (handy.right - handy.left) * 0.8, m);
    assert.ok(r.schrift >= 15, m);
  }
});

browserTest('Lernpuls Pro: Zahlen, Balken und Flamme laufen beim Hinscrollen an, der Button führt zu den Preisen', async () => {
  for (const [breite, hoehe] of [[390, 844], [820, 1180], [1440, 900]]) {
    const p = await seite('/lp', { breite, hoehe });
    const stand = () => p.evaluate(() => { const t = (s) => document.querySelector('.profilm ' + s), i = t('.z-ziel i'); return [t('.z-prozent').textContent, t('.z-karten').textContent, t('.z-tage').textContent, i.style.width]; });
    assert.deepEqual(await stand(), ['0 %', '0', '1', '0%'], `${breite} vorher`);
    for (let i = 0; i < 2; i++) {
      await p.evaluate(() => document.querySelector('.profilm').scrollIntoView({ block: 'end' }));
      await p.waitForFunction(() => { const n = parseInt(document.querySelector('.profilm .z-prozent').textContent, 10); return n > 5 && n < 68; });
      await p.waitForFunction(() => document.querySelector('.profilm .z-ziel i').style.width === '70%');
      assert.deepEqual(await stand(), ['70 %', '14', '5', '70%'], String(breite));
      if (i) break;
      await p.evaluate(() => roller().scrollTo(0, 0));
      await p.waitForFunction(() => document.querySelector('.profilm .z-prozent').textContent === '0 %');
    }
    await p.waitForTimeout(700);
    const k = await p.locator('.profilm canvas').boundingBox(), clip = { x: k.x + k.width * 0.4, y: k.y + k.height * 0.35, width: k.width * 0.2, height: k.height * 0.6 };
    const a = await p.screenshot({ clip });
    await p.waitForTimeout(300);
    assert.ok(!a.equals(await p.screenshot({ clip })), `${breite}: Flamme steht still`);
    assert.deepEqual(p.fehler, []);
    await p.locator('.profilm .btn').click();
    await p.waitForURL(/\/lp\/preise/);
    await p.context().close();
  }
});

/* Safari verrechnet sich beim gekippten Handy und meldet je nach Breite nur 93 bis 96 % sichtbar, dann blieb alles bei 0 %.
   Deshalb darf nichts beobachtet werden, das in einem gekippten Teil steckt */
browserTest('Anlaufen hängt nie an einem gekippten Element', async () => {
  const p = await seite('/lp');
  await p.addInitScript(() => { window.ziele = []; const o = IntersectionObserver.prototype.observe; IntersectionObserver.prototype.observe = function (e) { window.ziele.push(e); return o.call(this, e); }; });
  await p.reload();
  const r = await p.evaluate(() => window.ziele.map((e) => { for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).transform !== 'none') return e.className + ' in ' + x.className; return ''; }));
  assert.ok(r.length >= 7, String(r.length));
  assert.deepEqual(r.filter(Boolean), []);
});

/* Auch bei jeder Breite wirklich nachsehen */
browserTest('Lernpuls Pro: läuft bei jeder Breite an', async () => {
  const p = await seite('/lp');
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], ...GROSS]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => roller().scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForFunction(() => document.querySelector('.profilm .z-prozent').textContent === '0 %');
    await p.evaluate(() => document.querySelector('.profilm .ziel').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForFunction(() => parseInt(document.querySelector('.profilm .z-prozent').textContent, 10) > 0, null, { timeout: 4000 }).catch(() => assert.fail(`${width}: läuft nicht an`));
  }
});

/* „Mehr als nur Karteikarten.“: links das Menü mit fünf Bereichen, rechts fünf Handys */
test('Bereiche: Überschrift, fünf Bereiche und ihre Funktionen stehen im HTML', () => {
  const h = html('/lp'), t = h.slice(h.indexOf('teil bereiche'), h.indexOf('</section>', h.indexOf('teil bereiche')));
  assert.match(t, /<h2>Mehr als nur <em>Karteikarten\.<\/em><\/h2>/);
  assert.doesNotMatch(h, /Von der Karte bis zur Klausur/);
  assert.deepEqual([...t.matchAll(/<button[^>]*>([^<]+)</g)].map((m) => m[1]), ['Lernen', 'Unterlagen', 'KI', 'Planen', 'Zusammen']);
  assert.deepEqual([...t.matchAll(/<b>([^<]+)<\/b><span>[^<]+/g)].map((m) => m[1]), ['Karteikarten', 'Auswahlfragen', 'Tagesziel und Streak', 'Scanner', 'Ordner', 'PDF-Viewer', 'Lern-Assistent', 'KI-Klausuren', 'Kalender', 'Lernempfehlungen', 'Gruppen', 'Chat', 'Duelle']);
});

const vorne = (p) => p.evaluate(() => {
  const v = document.querySelector('.bereiche'), li = [...v.querySelectorAll('.liste>li')], pl = [...v.querySelectorAll('.pl')], n = pl.findIndex((e) => e.dataset.p === '0');
  pl[n].scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = pl[n].getBoundingClientRect();
  return { offen: li.flatMap((l, i) => (l.querySelector('.fk').checkVisibility({ visibilityProperty: true }) ? [i] : [])), knopf: li.flatMap((l, i) => (l.querySelector('button').getAttribute('aria-expanded') === 'true' ? [i] : [])), vorne: n, oben: pl.findIndex((e) => e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) };
});
const nur = (n) => ({ offen: [n], knopf: [n], vorne: n, oben: n });

browserTest('Bereiche: Menü oder Handy antippen holt den Bereich nach vorne, genau einer ist offen', async () => {
  for (const [breite, hoehe] of [[390, 844], [820, 1180], [1440, 900]]) {
    const p = await seite('/lp', { breite, hoehe, ruhig: true });
    assert.deepEqual(await vorne(p), nur(0), String(breite));
    for (const n of [3, 4, 1]) {
      await p.locator('.bereiche .liste button').nth(n).click();
      assert.deepEqual(await vorne(p), nur(n), String(breite));
    }
    /* das nächste Handy an seinem sichtbaren rechten Rand antippen */
    const r = await p.locator('.bereiche .pl[data-p="1"] .hy').boundingBox();
    await p.mouse.click(r.x + r.width - (breite < 700 ? 3 : 24), r.y + r.height / 2);
    assert.deepEqual(await vorne(p), nur(2), String(breite));
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Bereiche: Wischen über die Handys geht einen Bereich weiter und zurück', async () => {
  const p = await seite('/lp', { ruhig: true });
  await vorne(p);
  const r = await p.locator('.handys5').boundingBox();
  for (const [weg, n] of [[-60, 1], [-60, 2], [60, 1], [60, 0], [60, 4]]) {
    await p.mouse.move(r.x + 80, r.y + 150); await p.mouse.down(); await p.mouse.move(r.x + 80 + weg, r.y + 152, { steps: 3 }); await p.mouse.up();
    assert.deepEqual(await vorne(p), nur(n));
  }
});

browserTest('Bereiche: Menü links, Handys rechts daneben ganz im Bild, beim Wechseln springt nichts', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], [699, 900], ...GROSS]) {
    await p.setViewportSize({ width, height });
    const hoehen = new Set();
    for (let n = 0; n < 5; n++) {
      const r = await p.evaluate((n) => {
        const v = document.querySelector('.bereiche'); v.querySelectorAll('.liste button')[n].click();
        const hy = [...v.querySelectorAll('.pl')].map((e) => e.getBoundingClientRect()), rand = v.querySelector('.hy').offsetWidth * 0.03, l = v.querySelector('.liste').getBoundingClientRect().right;
        const text = Math.max(...[...v.querySelectorAll('.liste button,.liste .an b,.liste .an span')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().right; }));
        return { frei: Math.min(...hy.map((h) => h.left)) - rand - l, rechts: innerWidth - Math.max(...hy.map((h) => h.right)) - rand, text: l - text, h2: Math.min(...hy.map((h) => h.top)) - rand - v.querySelector('h2').getBoundingClientRect().bottom, quer: document.documentElement.scrollWidth - innerWidth, knopf: Math.min(...[...v.querySelectorAll('.liste button')].map((b) => b.offsetHeight)), hoehe: v.offsetHeight };
      }, n);
      assert.ok(r.frei > 0 && r.rechts > 0 && r.text >= -0.5 && r.quer <= 0 && r.knopf >= 44 && (width >= 700 || r.h2 > 0), `${width}/${n}: ${JSON.stringify(r)}`);
      hoehen.add(r.hoehe);
    }
    assert.equal(hoehen.size, 1, `${width}: Höhe springt ${[...hoehen]}`);
  }
});

/* Freigegebene Handy-Fassung „Dahinter“: die Bilder liegen hinter dem Text und laufen nach unten ins Dunkle aus */
const HANDY = [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], [699, 900], [667, 375]];
browserTest('Dahinter: am Handy liegen die Bilder hinter dem Text, ab 700 px bleibt alles wie vorher', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [...HANDY, [700, 1000], [820, 1180], [1310, 820]]) {
    await p.setViewportSize({ width, height });
    const r = await p.evaluate(() => {
      const k = (s) => document.querySelector(s).getBoundingClientRect(), maske = (s) => getComputedStyle(document.querySelector(s)).maskImage !== 'none';
      const b = [...document.querySelectorAll('.held .btn')].map((e) => e.getBoundingClientRect());
      return { held: k('.held .hy.v').bottom > k('.held h1').bottom && k('.held .buehne').top < k('.held h1').top, geraet: k('.ger .geraete').top < k('.ger h2').top && k('.ger .geraete').bottom > k('.ger h2').top && k('.ger .geraete').left < k('.ger h2').right, pro: k('.profilm .ph .v').top < k('.profilm h2').top && k('.profilm .ph .v').left < k('.profilm h2').right && k('.profilm .ph .v').bottom > k('.profilm h2').top, maske: maske('.held .buehne') && maske('.ger .geraete'), knoepfe: b[0].top === b[1].top && b[0].right < b[1].left && b[1].right <= innerWidth - 16, quer: document.documentElement.scrollWidth <= innerWidth };
    });
    if (width < 700) assert.deepEqual(r, { held: true, geraet: true, pro: true, maske: true, knoepfe: true, quer: true }, String(width));
    else assert.ok(!r.maske && !r.geraet && r.quer, `${width}: ${JSON.stringify(r)}`);
  }
});

browserTest('Dahinter: der Text bleibt vor den Bildern gut lesbar', async () => {
  const p = await seite('/lp', { ruhig: true });
  await p.addStyleTag({ content: '.kopf{position:static!important}' });
  for (const [width, height] of HANDY.slice(0, 6)) {
    await p.setViewportSize({ width, height });
    await p.waitForFunction(() => [...document.images].every((i) => i.complete));
    for (const [s, mind] of [['.held h1', 3], ['.held .lede', 4.5], ['.ger h2', 3], ['.ger .lede', 4.5], ['.profilm h2', 3], ['.profilm p', 4.5]]) {
      await p.locator(s).evaluate((e) => { e.scrollIntoView({ block: 'center', behavior: 'instant' }); });
      await p.waitForTimeout(60);
      /* Schrift ausblenden und den Hintergrund genau unter den Zeilen messen */
      const [clip, farbe] = await p.locator(s).evaluate((e) => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(), c = getComputedStyle(e).color; e.style.opacity = 0; return [{ x: b.x, y: b.y, width: b.width, height: b.height }, c.match(/[\d.]+/g).slice(0, 3).map(Number)]; });
      const bild = (await p.screenshot({ clip })).toString('base64');
      const zuHell = await p.locator(s).evaluate(async (e, [bild, farbe, mind]) => {
        e.style.opacity = ''; const i = new Image(); i.src = 'data:image/png;base64,' + bild; await i.decode();
        const x = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, i.width, i.height).data, L = (r, g, b) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, j) => a + v * [0.2126, 0.7152, 0.0722][j], 0), t = L(...farbe) + 0.05;
        let n = 0; for (let j = 0; j < d.length; j += 4) if (t / (L(d[j], d[j + 1], d[j + 2]) + 0.05) < mind) n++;
        return n / (d.length / 4);
      }, [bild, farbe, mind]);
      assert.ok(zuHell < 0.01, `${width} ${s}: ${(zuHell * 100).toFixed(1)} % der Fläche zu hell`);
    }
  }
});

test('Startseite: Überschrift und Text im Einstieg', () => {
  const h = html('/lp');
  assert.match(h, /<h1>Alles zum Lernen\. <em>An einem Ort\.<\/em><\/h1>/);
  assert.match(h, /<\/h1><p class="lede">Scannen, fragen, üben, duellieren: Lernpuls begleitet dich vom ersten Arbeitsblatt bis zur Klausur, und deine Daten bleiben in deinem Google Drive\.<\/p>/);
});

browserTest('Startseite: beide Sätze der Überschrift stehen je in einer eigenen Zeile', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [...HANDY, ...GROSS]) {
    await p.setViewportSize({ width, height });
    const z = await p.evaluate(() => { const h = document.querySelector('.held h1'); return [h.firstChild, h.querySelector('em').firstChild].map((n) => { const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, n.data.trimEnd().length); return [...new Set([...g.getClientRects()].map((r) => Math.round(r.top)))]; }); });
    assert.ok(z[0].length === 1 && z[1].length === 1 && z[1][0] > z[0][0], `${width}: ${JSON.stringify(z)}`);
  }
});

/* [Breite, Höhe] = sichtbare Fläche in Safari auf dem iPad quer, mit Tableiste und Lesezeichen */
browserTest('Bereiche: auf dem iPad quer passen Überschrift, alle fünf Bereiche und große Handys ganz ins Bild', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[1000, 640], [1024, 640], [1133, 620], [1180, 680], [1194, 700], [1309, 700]]) {
    await p.setViewportSize({ width, height });
    for (let n = 0; n < 5; n++) {
      const r = await p.evaluate((n) => {
        const v = document.querySelector('.bereiche'), k = (e) => e.getBoundingClientRect(), text = (e) => { const g = document.createRange(); g.selectNodeContents(e); return k(g); };
        v.querySelectorAll('.liste button')[n].click();
        const kopf = document.querySelector('.kopf').offsetHeight; roller().scrollTo({ top: k(v.querySelector('h2')).top + roller().scrollTop - kopf - 16, behavior: 'instant' });
        const hy = [...v.querySelectorAll('.pl')].map(k), h2 = text(v.querySelector('h2')), menue = [...v.querySelectorAll('.liste button')].map(text), fk = [...v.querySelectorAll('.liste>li.an .fk b,.liste>li.an .fk span')].map(text), links = Math.min(...hy.map((h) => h.left));
        return { oben: Math.min(h2.top, ...hy.map((h) => h.top)) - kopf, unten: innerHeight - Math.max(k(v.querySelector('.liste')).bottom, ...hy.map((h) => h.bottom), ...fk.map((f) => f.bottom)), einzeilig: h2.height < 100, h2: links - h2.right, mitte: Math.min(...fk.map((f) => f.left)) - Math.max(...menue.map((m) => m.right)), rechts: links - Math.max(...fk.map((f) => f.right)), handy: v.querySelector('.pl').offsetWidth };
      }, n);
      assert.ok(r.oben >= 0 && r.unten >= 4 && r.einzeilig && r.h2 > 8 && r.mitte > 20 && r.rechts > 12 && r.handy >= 185, `${width}x${height}/${n}: ${JSON.stringify(r)}`);
    }
  }
});

browserTest('Bereiche: auf niedrigen Monitoren bleibt die Anordnung vom Computer, mit Abstand zum Menü und zum nächsten Bereich', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[1310, 620], [1366, 600], [1366, 650], [1366, 739], [1366, 740], [1440, 700], [1440, 800], [1536, 730], [1920, 858], [1440, 860], [1440, 880], [1440, 900], [1920, 950]]) {
    await p.setViewportSize({ width, height });
    for (let n = 0; n < 5; n++) {
      const r = await p.evaluate((n) => {
        const v = document.querySelector('.bereiche'), k = (e) => e.getBoundingClientRect(), text = (e) => { const g = document.createRange(); g.selectNodeContents(e); return k(g); };
        const knoepfe = [...v.querySelectorAll('.liste button')]; knoepfe[n].click();
        const kopf = document.querySelector('.kopf').offsetHeight; roller().scrollTo({ top: k(v).top + roller().scrollTop - kopf, behavior: 'instant' });
        const hy = [...v.querySelectorAll('.pl')].map(k), h2 = text(v.querySelector('h2')), fk = [...v.querySelectorAll('.liste>li.an .fk b,.liste>li.an .fk span')], l = k(v.querySelector('.liste'));
        return { oben: Math.min(h2.top, ...hy.map((h) => h.top)) - kopf, unten: innerHeight - Math.max(l.bottom, ...hy.map((h) => h.bottom)), darunter: Math.min(...fk.map((e) => text(e).top)) - text(knoepfe[n]).bottom, passt: l.bottom - k(v.querySelectorAll('.liste>li')[4]).bottom, h2: Math.min(...hy.map((h) => h.left)) - h2.right, knopf: Math.min(...knoepfe.map((b) => b.offsetHeight)), schrift: Math.min(...fk.map((e) => parseFloat(getComputedStyle(e).fontSize))), handy: v.querySelector('.pl').offsetWidth };
      }, n);
      assert.ok(r.oben >= 32 && r.unten >= 32 && r.darunter >= 0 && r.passt >= -0.5 && r.h2 > 8 && r.knopf >= 44 && r.schrift >= 15 && r.handy >= 165, `${width}x${height}/${n}: ${JSON.stringify(r)}`);
    }
  }
});

browserTest('Auf jedem Gerät: am Computer und auf dem iPad quer passt der ganze Bereich ins Bild, Text links, Geräte rechts', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [[1000, 640], [1024, 640], [1133, 620], [1180, 680], [1194, 700], [1280, 620], [1309, 700], [1310, 700], [1366, 650], [1440, 800], [1920, 950], [2560, 1300]]) {
    await p.setViewportSize({ width, height });
    const r = await p.evaluate(() => {
      const k = (s) => document.querySelector(s).getBoundingClientRect(), text = (s) => { const g = document.createRange(); g.selectNodeContents(document.querySelector(s)); return g.getBoundingClientRect(); };
      const hy = k('.ger .geraete .hy'), tb = k('.ger .tb'), h2 = text('.ger h2'), lede = text('.ger .lede'), rand = hy.width * 11 / 390;
      return { hoch: Math.max(hy.bottom + rand, tb.bottom, lede.bottom) - Math.min(tb.top, h2.top), platz: innerHeight - document.querySelector('.kopf').offsetHeight, frei: tb.left - Math.max(h2.right, lede.right), rechts: innerWidth - hy.right - rand, tablet: tb.width };
    });
    assert.ok(r.hoch + 40 <= r.platz && r.frei >= 30 && r.rechts > 10 && r.tablet >= 600, `${width}x${height}: ${JSON.stringify(r)}`);
  }
});

/* Einrasten auf Tablet und Computer: jeder Bereich füllt genau die Fläche unter dem Kopf [Breite, sichtbare Höhe] */
const RASTEN = [[744, 1050], [820, 1040], [834, 1100], [1024, 1270], [1024, 640], [1133, 620], [1180, 680], [1194, 700], [1280, 620], [1366, 650], [1366, 900], [1440, 800], [1536, 730], [1920, 950], [2560, 1300]];
browserTest('Einrasten: jeder Bereich der Startseite rastet unter dem Kopf ein und passt ganz ins Bild', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of RASTEN) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(60);
    const r = await p.evaluate(async () => {
      const kopf = document.querySelector('.kopf').offsetHeight, b = [...document.querySelectorAll('main>section')], aus = [];
      for (const [i, s] of b.entries()) {
        /* absichtlich 40 px daneben: der Browser muss selbst einrasten */
        roller().scrollTo({ top: s.getBoundingClientRect().top + roller().scrollTop - kopf + (i ? -40 : 40), behavior: 'instant' });
        await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
        const k = s.getBoundingClientRect(), teile = [...s.querySelectorAll(i ? 'h2,p,.btn,.pl,.tb,.hy,.film,.liste' : 'h1,p,.btn')].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((e) => e.getBoundingClientRect());
        aus.push({ i, daneben: Math.round((i === b.length - 1 ? document.querySelector('footer').getBoundingClientRect().bottom - innerHeight : k.top - kopf) * 10) / 10, oben: Math.min(...teile.map((t) => t.top)) - kopf, unten: innerHeight - Math.max(...teile.map((t) => t.bottom)), voll: i === b.length - 1 || Math.abs(k.height - (innerHeight - kopf)) <= 1, punkt: [...document.querySelectorAll('.punkte a')].map((e) => (e.classList.contains('an') ? 1 : 0)).join('') });
      }
      return aus;
    });
    assert.equal(r.length, 5);
    for (const x of r) assert.ok(Math.abs(x.daneben) <= 1 && x.oben >= 16 && x.unten >= 8 && x.voll && x.punkt === '00000'.split('').map((_, i) => (i === x.i ? 1 : 0)).join(''), `${width}x${height}: ${JSON.stringify(x)}`);
  }
});

/* Safari auf dem iPad klappt seine Leiste beim Scrollen ein: sichtbar ist dann mehr als 100svh. Chromium kennt das nicht, deshalb steht svh hier fest auf der kleinen Höhe */
browserTest('Einrasten: klappt Safari seine Leiste ein, füllt jeder Bereich weiter das ganze Bild und nichts vom Nachbarn ist zu sehen', async () => {
  const p = await seite('/lp', { breite: 1180, hoehe: 680, ruhig: true });
  for (const [width, klein, gross] of [[1180, 680, 750], [1024, 640, 705], [820, 1040, 1110], [1366, 900, 970]]) {
    await p.setViewportSize({ width, height: klein });
    await p.reload();
    await p.evaluate(async (klein) => {
      for (const l of document.querySelectorAll('link[rel=stylesheet]')) { const t = document.createElement('style'); t.textContent = (await (await fetch(l.href)).text()).replaceAll('100svh', `${klein}px`); l.replaceWith(t); }
      for (const t of document.querySelectorAll('style')) if (t.textContent.includes('100svh')) t.textContent = t.textContent.replaceAll('100svh', `${klein}px`);
    }, klein);
    for (const [von, bis] of [[klein, gross], [gross, klein]]) for (let n = 0; n < 5; n++) {
      await p.setViewportSize({ width, height: von });
      await p.waitForTimeout(60);
      await p.evaluate((n) => { const s = document.querySelectorAll('main>section')[n]; roller().scrollTo({ top: s.getBoundingClientRect().top + roller().scrollTop - 84, behavior: 'instant' }); }, n);
      await p.waitForTimeout(60);
      await p.setViewportSize({ width, height: bis });
      await p.waitForTimeout(350);
      const r = await p.evaluate((n) => {
        const b = [...document.querySelectorAll('main>section')], k = (e) => e.getBoundingClientRect(), kopf = document.querySelector('.kopf').offsetHeight;
        return { oben: Math.abs(k(b[n]).top - kopf), vorher: n ? k(b[n - 1]).bottom - kopf : 0, unten: Math.abs((n < 4 ? k(b[n]) : k(document.querySelector('footer'))).bottom - innerHeight), an: [...document.querySelectorAll('.punkte a')].findIndex((e) => e.classList.contains('an')) };
      }, n);
      assert.ok(r.oben <= 1 && r.vorher <= 1 && r.unten <= 1 && r.an === n, `${width}: ${von} zu ${bis}, Bereich ${n}: ${JSON.stringify(r)}`);
    }
  }
  assert.deepEqual(p.fehler, []);
});

/* Rollt die Seite selbst, klappt Safari auf dem iPad mitten im Wischen seine Leiste ein, rechnet alles neu und das Einrasten bleibt hängen (WebKit 266835) */
browserTest('Einrasten: die Seite selbst rollt nie, nur der Rahmen darin, am Handy rollt sie wie immer', async () => {
  const p = await seite('/lp', { breite: 1180, hoehe: 680 });
  await p.mouse.move(590, 340);
  for (const [width, height, fest] of [[1180, 680, true], [820, 1040, true], [1440, 800, true], [390, 844, false], [932, 430, false]]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => roller().scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForTimeout(750);
    await p.mouse.wheel(0, 120);
    await p.waitForFunction(() => roller().scrollTop > 60);
    const r = await p.evaluate(() => ({ seite: scrollY, ueber: document.documentElement.scrollHeight - innerHeight, linie: document.querySelector('.kopf').classList.contains('unten'), kopf: document.querySelector('.kopf').getBoundingClientRect().top }));
    assert.ok(fest ? r.seite === 0 && r.ueber <= 0 : r.seite > 60 && r.ueber > 500, `${width}: ${JSON.stringify(r)}`);
    assert.ok(r.linie && r.kopf === 0, `${width}: Kopf ${JSON.stringify(r)}`);
  }
});

browserTest('Einrasten: Mausrad und Pfeiltaste gehen je einen Bereich weiter, ein Punkt springt direkt hin', async () => {
  for (const [breite, hoehe] of [[1440, 800], [1180, 680]]) {
    const p = await seite('/lp', { breite, hoehe });
    const bei = (n) => p.waitForFunction((n) => { const s = document.querySelectorAll('main>section')[n]; return Math.abs(s.getBoundingClientRect().top - document.querySelector('.kopf').offsetHeight) <= 1 && document.querySelectorAll('.punkte a')[n].classList.contains('an'); }, n);
    await bei(0);
    await p.mouse.move(breite / 2, hoehe / 2);
    for (const n of [1, 2, 3]) { await p.mouse.wheel(0, 120); await bei(n); await p.waitForTimeout(500); await bei(n); }
    await p.mouse.wheel(0, -120); await bei(2); await p.waitForTimeout(500);
    await p.keyboard.press('ArrowDown'); await bei(3); await p.waitForTimeout(500);
    for (const [t, n] of [['PageUp', 2], ['Space', 3], ['Home', 0], ['PageDown', 1]]) { await p.keyboard.press(t); await bei(n); await p.waitForTimeout(500); }
    await p.locator('.punkte a').nth(1).click(); await bei(1);
    await p.waitForTimeout(500);
    for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(900); }
    assert.ok(await p.evaluate(() => Math.abs(document.querySelector('footer').getBoundingClientRect().bottom - innerHeight) <= 1), 'am Ende ist der Fuß ganz zu sehen');
    assert.deepEqual(p.fehler, []);
    await p.context().close();
  }
});

browserTest('Einrasten: Punkte stehen links neben dem Inhalt, sehen aus wie auf der Funktionen-Seite, am Handy gibt es beides nicht', async () => {
  const p = await seite('/lp', { ruhig: true });
  for (const [width, height] of [...RASTEN, [390, 844], [699, 900], [844, 390], [932, 430]]) {
    await p.setViewportSize({ width, height });
    const r = await p.evaluate(() => { const n = document.querySelector('.punkte'), i = [...n.querySelectorAll('i')].map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }), b = n.getBoundingClientRect(); return { da: n.checkVisibility(), rast: getComputedStyle(document.body).scrollSnapType, i, links: b.left, frei: Math.min(...[...document.querySelectorAll('main h1,main h2,main .liste')].map((e) => e.getBoundingClientRect().left)) - Math.max(...[...n.querySelectorAll('i')].map((e) => e.getBoundingClientRect().right)) }; });
    if (width < 700 || height < 560) assert.ok(!r.da && r.rast === 'none', `${width}: ${JSON.stringify(r)}`);
    else { assert.ok(r.da && r.rast === 'y mandatory' && r.links >= 0 && r.frei >= 8, `${width}: ${JSON.stringify(r)}`); assert.deepEqual(r.i, [[4, 20], [4, 4], [4, 4], [4, 4], [4, 4]]); }
  }
});

browserTest('„Kostenlos starten“ steht ohne Card frei auf dem Hintergrund', async () => {
  for (const weg of ['/lp', '/lp/funktionen', '/lp/screenshots', '/lp/faq', '/lp/mission']) {
    const p = await seite(weg, { ruhig: true });
    const r = await p.evaluate(() => { const e = document.querySelector('.schluss'), c = getComputedStyle(e); return { bild: c.backgroundImage, farbe: c.backgroundColor, schatten: c.boxShadow, rand: c.borderTopWidth, h2: !!e.querySelector('h2'), text: !!e.querySelector('p'), knopf: !!e.querySelector('a.btn') }; });
    assert.deepEqual(r, { bild: 'none', farbe: 'rgba(0, 0, 0, 0)', schatten: 'none', rand: '0px', h2: true, text: true, knopf: true }, weg);
    await p.context().close();
  }
});

browserTest('Profilbilder: überall der Buchstabe in Farbwelten wie in der App, keine Tierfiguren und keine graue Fläche mehr', async () => {
  /* [Bild, x, y, Farbwelt]: Punkt links neben dem Buchstaben, wo nur die Farbwelt liegt */
  const kopf = (o, n, x, y) => n.split(' ').map((d) => [`${o}/${d}.webp`, x, y, 'gold']);
  const PUNKTE = [
    ...kopf('lp-bilder', 'h-editor-dunkel h-explorer-dunkel h-fragen-dunkel h-gruppe-dunkel h-kalender-dunkel h-klausur-dunkel h-lernen-dunkel h-start-dunkel', 36, 52),
    ...kopf('lp-bilder', 't-editor-dunkel t-explorer-dunkel t-gruppe-dunkel t-kalender-dunkel t-klausur-dunkel t-start-dunkel t-start-leer-dunkel', 41, 942),
    ...kopf('lp-bilder', 'pro-start-leer', 46, 224),
    ...kopf('film', 'editor editorvoll kalender gruppe chat chatleer', 66, 173), ...kopf('film', 'hKlNach hKlNach0 hOrdner hTz', 79, 208),
    ['film/max.webp', 60, 177, 'gold'], ['film/lena.webp', 60, 177, 'salbei'], ['film/tom.webp', 60, 177, 'nacht'],
    ['lp-bilder/h-duell-dunkel.webp', 55, 184, 'gold'], ['lp-bilder/h-duell-dunkel.webp', 544, 184, 'salbei'], ['film/duell.webp', 90, 334, 'gold'], ['film/duell.webp', 686, 334, 'salbei'],
    ['lp-bilder/h-sieg-dunkel.webp', 255, 269, 'gold'], ['lp-bilder/h-sieg-dunkel.webp', 180, 681, 'salbei'], ['film/chat.webp', 95, 754, 'salbei'], ['film/chat.webp', 95, 900, 'nacht'],
  ];
  assert.deepEqual(['robo', 'panda', 'fuchs'].filter((n) => fs.existsSync(datei(`/film/${n}.webp`))), []);
  const p = await seite('/lp');
  const farben = await p.evaluate((l) => Promise.all(l.map(async ([n, x, y]) => {
    const i = new Image(); i.src = '/' + n; await i.decode();
    const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(i, -x, -y); return [...g.getImageData(0, 0, 1, 1).data];
  })), PUNKTE);
  const ist = { gold: ([r, g, b]) => r > 150 && r > g && g > b + 25, salbei: ([r, g, b]) => g > 130 && g > r + 15 && g > b, nacht: ([r, g, b]) => b > 60 && b > r + 25 && b > g + 25 && r > 15 };
  PUNKTE.forEach(([n, x, y, f], i) => assert.ok(ist[f](farben[i]), `${n} bei ${x},${y}: ${farben[i]} ist nicht ${f}`));
  await p.context().close();
});
