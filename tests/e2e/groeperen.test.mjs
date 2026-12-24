import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, tikTegel, terug, beeld, bezoeken } from './hulp.mjs';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);

const kies = (p, naam) => p.getByRole('group', { name: 'Groeperen op' }).getByRole('button', { name: naam }).tap();
const koppen = async (p) => (await bezoeken(p)).map((b) => b.kop);
const dicht = (p) => p.$$eval('.bezoek', (b) => b.map((x) => x.classList.contains('dicht')));

test('S-951 S-952 de galerij per kunstenaar, ook na opnieuw openen', async () => {
  const p = await telefoon(s.url); assert.equal((await koppen(p)).at(-1), 'Datum onbekend'); await kies(p, 'Kunstenaar');
  const b = await bezoeken(p); assert.deepEqual(b.map((x) => x.kop), ['Vincent van Gogh', 'Levende Kunstenaar', 'Kunstenaar onbekend']); assert.equal(b[0].sub, '1853–1890');
  assert.deepEqual([b[0].werken[0], b[0].werken.length], ['Caféterras bij nacht', 6]);
  await p.reload(); await p.waitForSelector('.bezoek'); assert.equal((await koppen(p))[0], 'Vincent van Gogh'); assert.equal(await p.locator('#groeperen [aria-pressed=true]').textContent(), 'Kunstenaar');
  for (const k of await p.locator('#groeperen button').all()) { const r = await k.boundingBox(); assert.ok(r.height >= 44 && r.width >= 44 && r.x >= 0 && r.x + r.width <= 390); }
  await kies(p, 'Museum'); assert.deepEqual(await koppen(p), ['Kröller-Müller Museum', 'Ander Museum', 'Museum onbekend']); await kies(p, 'Tijdlijn'); assert.deepEqual(await koppen(p), ['19e eeuw', '21e eeuw', 'Jaar onbekend']);
  await kies(p, 'Bezoek'); assert.equal((await koppen(p)).length, 4); await p.klaar();
});
test('S-956 per indeling onthouden wat is ingeklapt', async () => {
  const p = await telefoon(s.url); await kies(p, 'Kunstenaar'); await p.locator('.bezoek h2 button').first().tap(); await p.waitForTimeout(600); assert.deepEqual(await dicht(p), [true, false, false]);
  await kies(p, 'Museum'); assert.deepEqual(await dicht(p), [false, false, false]); await kies(p, 'Kunstenaar'); assert.deepEqual(await dicht(p), [true, false, false]); await kies(p, 'Bezoek'); assert.deepEqual(await dicht(p), [false, false, false, false]);
  await kies(p, 'Tijdlijn'); await p.tap('#alles'); await p.waitForTimeout(600); assert.deepEqual(await dicht(p), [true, true, true]); await p.goto('about:blank'); await p.goto(s.url + '#werk/dennen'); await p.waitForTimeout(700); assert.match((await beeld(p)).titel, /Dennenbomen/); await terug(p); assert.deepEqual(await dicht(p), [false, true, true]); await p.klaar();
});
test('S-957 swipen volgt de gekozen indeling', async () => {
  const p = await telefoon(s.url); await kies(p, 'Kunstenaar'); const w = (await bezoeken(p)).flatMap((b) => b.werken), volgorde = await p.$$eval('.tegel', (t) => t.sort((a, b) => a.volgorde - b.volgorde).map((x) => x.werk.titel));
  assert.equal(w.length, 9); await tikTegel(p, 5); assert.equal((await beeld(p)).titel, volgorde[5]); await veeg.links(p); assert.equal((await beeld(p)).titel, 'Grote compositie'); await terug(p); assert.equal((await koppen(p))[1], 'Levende Kunstenaar');
  assert.ok(await p.locator('.tegel[data-n="6"]').evaluate((t) => { const r = t.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; })); await p.klaar();
});
test('S-958 favorieten op de tijdlijn, en bij zoeken geen indeling', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['modern'] } }); await kies(p, 'Tijdlijn'); await p.tap('#filter'); assert.deepEqual(await koppen(p), ['21e eeuw']); assert.ok(await p.isVisible('#groeperen')); await p.tap('#filter');
  await p.fill('#zoek', 'ravijn'); assert.ok(await p.isHidden('#groeperen')); assert.match((await p.locator('.gevonden').textContent()), /1 gevonden/); await p.fill('#zoek', ''); assert.equal((await koppen(p))[0], '19e eeuw'); await p.klaar();
});
test('S-959 een gecorrigeerde kunstenaar krijgt een eigen groep', async () => {
  const p = await telefoon(s.url, { persoonlijk: { correcties: { werken: { ravijn: { kunstenaar: { nu: 'Émile Bernard', telling: 0 } } }, bezoeken: {} } } }); await kies(p, 'Kunstenaar'); const b = await bezoeken(p); const e = b.find((x) => x.kop === 'Émile Bernard'); assert.deepEqual(e?.werken, ['Het ravijn (Les Peiroulets)']); assert.equal(b[0].werken.length, 5); await p.klaar();
});
