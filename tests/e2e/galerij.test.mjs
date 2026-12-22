import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import sharp from 'sharp';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, swKlaar, nieuweVersie, bezoeken, DATUMS } from './hulp.mjs';
import { maakLink } from '../../app/js/bezoeklink.js';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(async () => { await sluitBrowser(); s.stop(); });

test('S-201 S-202 S-203 S-209 galerij per bezoek, zonder verspringen', async () => {
  const p = await telefoon();
  await p.addInitScript(() => { globalThis.sprong = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { sprong += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(s.url); await p.waitForSelector('.bezoek'); await p.waitForLoadState('networkidle');
  const b = await bezoeken(p);
  assert.deepEqual(b.map((x) => x.kop), ['Ander Museum', 'Kröller-Müller Museum', 'Kröller-Müller Museum', 'Datum onbekend']);
  assert.equal(b[1].sub, 'zaterdag 3 februari 2001'); assert.equal(b[1].werken.length, 6);
  assert.deepEqual(b[2], { kop: 'Kröller-Müller Museum', sub: 'mei 2000', werken: ['Caféterras bij nacht'] });
  assert.deepEqual(b[3].werken, ['Onbekend werk', 'Vaas']);
  assert.equal(await p.$$eval('.nakijken', (n) => n.length), 1);
  assert.match(await p.textContent('.bezoek .geen-beeld'), /Grote compositie.*Levende Kunstenaar/);
  assert.ok(await p.evaluate(() => sprong) < 0.01); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.klaar();
});
test('S-204 galerij en thumbnails zonder internet', async () => {
  const p = await telefoon(s.url); await swKlaar(p);
  await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.bezoek');
  await p.waitForFunction(() => [...document.querySelectorAll('.kader img')].every((i) => i.complete && i.naturalWidth));
  assert.equal(await p.$$eval('.kader img', (i) => i.length), 7);
  await p.klaar();
});
test('S-205 S-206 nieuwe levering bij de tweede keer openen, oude cache weg', async () => {
  const c = collectie(), t = await server(bouw(await maakData(c))), p = await telefoon(t.url); await swKlaar(p);
  await p.evaluate(() => caches.open('andere-app'));
  c.werken.push({ ...c.werken[0], id: 'nieuw', titel: 'Nieuw werk', bezoeken: ['km-1'] });
  t.map = bouw(await maakData(c)); t.verzoeken.length = 0;
  await p.reload(); await p.waitForSelector('.bezoek');
  await nieuweVersie(p, 'Nieuw werk'); assert.equal(await p.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('mijn-museum-app-')).length), 1);
  assert.ok(!t.verzoeken.some((v) => v.includes('ravijn-thumb')), 'ongewijzigde thumbnails worden niet opnieuw opgehaald');
  await p.reload(); await p.waitForSelector('.bezoek');
  assert.ok((await bezoeken(p)).some((b) => b.werken.includes('Nieuw werk')));
  assert.ok((await p.evaluate(() => caches.keys())).includes('andere-app'), 'caches van andere apps blijven staan');
  await p.klaar(); t.stop();
});
test('S-206 alleen gebouwde bestanden online, zonder verwijderde werken', async () => {
  const f = readdirSync(s.map); assert.deepEqual(f.filter((x) => !['css', 'data', 'fonts', 'img', 'js', 'index.html', 'sw.js', 'manifest.webmanifest', 'logo.svg'].includes(x) && !x.startsWith('icoon-')), []);
  assert.ok(!(await (await fetch(s.url + 'data/collectie.json')).text()).includes('"weg"'));
});
test('S-207 donker toestel, donkere app', async () => {
  for (const [colorScheme, kleur] of [['dark', 'rgb(27, 28, 30)'], ['light', 'rgb(255, 255, 255)']]) {
    const p = await telefoon(s.url, { colorScheme }); assert.equal(await p.evaluate(() => getComputedStyle(document.body).backgroundColor), kleur); await p.klaar();
  }
});
test('S-208 een lege collectie geeft uitleg', async () => {
  const t = await server(bouw(await maakData({ versie: 1, bezoeken: {}, werken: [], verwijderd: [] }))), p = await telefoon(t.url);
  assert.match(await p.textContent('.uitleg'), /Nog geen werken/); await p.klaar(); t.stop();
});
test('S-210 iconen voor Android, belangrijke delen in de veilige zone', async () => {
  const m = await (await fetch(s.url + 'manifest.webmanifest')).json();
  assert.deepEqual(m.icons.map((i) => i.sizes + (i.purpose ?? '')), ['192x192', '512x512', '512x512maskable']);
  for (const i of m.icons) assert.equal((await sharp(Buffer.from(await (await fetch(s.url + i.src)).arrayBuffer())).metadata()).width, parseInt(i.sizes));
  // Buiten de cirkel van 80% staan alleen achtergrond en vloer.
  const { data, info } = await sharp(Buffer.from(await (await fetch(s.url + m.icons[2].src)).arrayBuffer())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const kleuren = new Set();
  for (let y = 0; y < 512; y += 4) for (let x = 0; x < 512; x += 4) if (Math.hypot(x - 256, y - 256) > 205) { const i = (y * 512 + x) * info.channels; kleuren.add(data[i] >> 4); }
  assert.ok(kleuren.size <= 3, [...kleuren].join());
});
test('S-212 S-107 de link zet de datum op het toestel en nergens anders', async () => {
  const p = await telefoon(s.url, { datums: {} });
  assert.deepEqual((await bezoeken(p)).map((b) => b.kop), ['Datum onbekend']);
  s.verzoeken.length = 0;
  await p.goto(maakLink(DATUMS, s.url)); await p.waitForFunction(() => document.querySelectorAll('.bezoek').length === 4);
  assert.equal(await p.evaluate(() => location.hash), ''); assert.match(await p.textContent('#melding'), /opgeslagen/);
  assert.ok(!s.verzoeken.some((v) => v.includes('2001')));
  const later = await p.context().newPage(); await later.goto(s.url); await later.waitForSelector('.bezoek');
  assert.equal((await bezoeken(later))[0].kop, 'Ander Museum');
  await p.klaar();
});
test('S-213 link twee keer of beschadigd', async () => {
  const p = await telefoon(maakLink(DATUMS, s.url)), voor = await bezoeken(p);
  await p.goto(maakLink(DATUMS, s.url)); await p.waitForTimeout(100); assert.deepEqual(await bezoeken(p), voor);
  await p.goto(maakLink({ 'km-1': '1999' }, s.url).slice(0, -1)); await p.waitForFunction(() => /beschadigd/.test(document.getElementById('melding').textContent));
  assert.deepEqual(await bezoeken(p), voor); await p.klaar();
});
test('S-214 datum voor werken die er nog niet zijn', async () => {
  const c = collectie(), zonder = { ...c, bezoeken: {}, werken: [] }, t = await server(bouw(await maakData(zonder))), p = await telefoon(maakLink(DATUMS, t.url), { datums: {} });
  await swKlaar(p); t.map = bouw(await maakData(c)); await p.reload();
  await nieuweVersie(p, 'Caf'); await p.reload();
  await p.waitForSelector('.bezoek'); assert.equal((await bezoeken(p))[0].kop, 'Ander Museum');
  await p.klaar(); t.stop();
});
