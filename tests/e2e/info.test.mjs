import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, swKlaar, tik, tikTegel, terug, beeld } from './hulp.mjs';

// Volgorde in de galerij: 0 modern, 1 cafe, 2 ravijn, 3 landweg, 4 oude man, 5 knotwilgen, 6 dennen, 7 cafe, 8 onbekend, 9 vaas
let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);

const info = async (p) => { await p.tap('#naar-info'); await p.waitForTimeout(400); return p.innerText('#info-inhoud'); };
test('S-305 info met alle gegevens en zonder lege regels', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); const t = await info(p);
  for (const x of ['Vincent van Gogh (1853–1890)', 'mei 1888', 'olieverf op doek', '72 × 92 cm', 'Kröller-Müller Museum, 3 februari 2001', 'Kröller-Müller Museum, mei 2000', 'KM 1', 'Wikidata', 'Museumpagina', 'publiek domein', 'Wikimedia Commons']) assert.ok(t.includes(x), x);
  await terug(p); assert.equal((await beeld(p)).scherm, 'ezel');
  await terug(p); await tikTegel(p, 9); const v = await info(p); assert.doesNotMatch(v, /Techniek|Datering|Gezien in|Eigenaar|undefined|null/); await p.klaar();
});
test('S-306 S-314 S-211 nakijken zonder afbeelding en titel', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 8); assert.equal((await beeld(p)).titel, 'Onbekend werk'); assert.ok(await p.isHidden('#vraag'));
  await tik(p); assert.equal((await beeld(p)).scherm, 'ezel');
  const t = await info(p); assert.match(t, /Nakijken\. Het werk is niet herkend/); assert.doesNotMatch(t, /Vraag aan Claude|Kopieer/); await p.klaar();
});
test('S-307 bruikleen: gezien in en eigenaar', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 0); const t = await info(p); assert.match(t, /Ander Museum, 7 juni 2002/); assert.match(t, /Iemand Anders/); await p.klaar();
});
test('S-308 eigen URL per werk, onbekende URL geeft de galerij', async () => {
  const p = await telefoon(s.url + '#werk/landweg'); await p.waitForTimeout(300); assert.equal((await beeld(p)).titel, 'Landweg in de Provence bij nacht');
  await p.reload(); await p.waitForTimeout(500); assert.equal((await beeld(p)).titel, 'Landweg in de Provence bij nacht');
  await terug(p); assert.equal((await beeld(p)).scherm, 'galerij');
  for (const h of ['#werk/bestaat-niet', '#werk/%E0%A4%A', '#iets']) { await p.goto('about:blank'); await p.goto(s.url + h); await p.waitForSelector('.bezoek'); assert.equal((await beeld(p)).scherm, 'galerij', h); }
  await p.klaar();
});
test('S-309 Vraag aan Claude en Kopieer vraag, zonder bezoek', async () => {
  const p = await telefoon(s.url, { permissions: ['clipboard-read', 'clipboard-write'] }); await tikTegel(p, 1);
  const v = 'Vertel me meer over *Caféterras bij nacht* van Vincent van Gogh (1888). Mijn vraag: ';
  assert.equal(await p.getAttribute('#vraag', 'href'), 'https://claude.ai/new?q=' + encodeURIComponent(v));
  await info(p); await p.tap('#kopieer'); await p.waitForTimeout(100); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), v); await p.klaar();
});
test('S-311 bekeken werk offline groot, ander werk met melding', async () => {
  const p = await telefoon(s.url); await swKlaar(p); await tikTegel(p, 1);
  const groot = () => p.waitForFunction(() => document.querySelectorAll('.dia')[1].querySelector('[data-f=groot].zichtbaar'), null, { timeout: 4000 });
  await groot(); await terug(p); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.bezoek');
  await tikTegel(p, 1); await groot(); await terug(p);
  await tikTegel(p, 5); await p.waitForFunction(() => /kleine versie/.test(document.getElementById('melding').textContent));
  assert.ok(await p.evaluate(() => document.querySelectorAll('.dia')[1].querySelector('img').naturalWidth > 0)); await p.klaar();
});
test('S-312 minder beweging en raakvlakken van 44 pixels', async () => {
  const p = await telefoon(s.url, { reducedMotion: 'reduce' }), klein = () => p.$$eval('button, a', (k) => k.filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.width < 43.9 || r.height < 43.9); }).map((x) => x.textContent || x.id));
  assert.deepEqual(await klein(), []); await tikTegel(p, 1);
  assert.deepEqual(await p.$$eval('#viewer, #baan, .dia, .doek, #info', (e) => [...new Set(e.map((x) => getComputedStyle(x).transitionDuration))]), ['0s']);
  await info(p); assert.deepEqual(await klein(), []); await p.klaar();
});
test('terug, vooruit en herladen op volledig scherm blijven kloppen', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await tik(p); await p.reload(); await p.waitForTimeout(600); assert.equal((await beeld(p)).scherm, 'vol');
  await terug(p); assert.equal((await beeld(p)).scherm, 'ezel'); await terug(p); assert.equal((await beeld(p)).scherm, 'galerij');
  await p.goForward(); await p.waitForTimeout(400); assert.equal((await beeld(p)).scherm, 'ezel');
  await info(p); await p.tap('#dek', { position: { x: 200, y: 20 } }); await p.waitForTimeout(400); assert.equal((await beeld(p)).scherm, 'ezel'); await p.klaar();
});
