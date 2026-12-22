import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, swKlaar, tikTegel, terug, veeg, beeld, bezoeken } from './hulp.mjs';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);
const werken = async (p) => (await bezoeken(p)).flatMap((b) => b.werken);
// Resultaten hebben geen ondertitel; lees alleen de titels.
const titels = (p) => p.$$eval('.tegel b', (b) => b.map((x) => x.textContent).sort());

test('S-501 S-503 direct resultaten, ook zonder internet', async () => {
  const p = await telefoon(s.url); await swKlaar(p); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.bezoek');
  await p.tap('#zoek'); await p.keyboard.type('cafeteras'); assert.deepEqual(await titels(p), ['Caféterras bij nacht']);
  await p.fill('#zoek', 'zonsondergang'); assert.deepEqual(await titels(p), ['Dennenbomen bij zonsondergang', 'Knotwilgen bij zonsondergang']); await p.klaar();
});
test('S-502 een notitie is meteen te vinden', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 3); await p.tap('#naar-info'); await p.waitForTimeout(350); await p.fill('#notitie', 'Die cipres!'); await terug(p); await terug(p);
  await p.fill('#zoek', 'cipres'); assert.deepEqual(await titels(p), ['Landweg in de Provence bij nacht']); await p.klaar();
});
test('S-504 sluiten keert terug naar dezelfde zoekopdracht', async () => {
  const p = await telefoon(s.url); await p.fill('#zoek', 'zonsondergang'); const voor = await titels(p);
  await tikTegel(p, 0); const een = (await beeld(p)).titel; await veeg.links(p); assert.notEqual((await beeld(p)).titel, een); assert.ok(voor.includes((await beeld(p)).titel));
  await p.reload(); await p.waitForTimeout(400); await terug(p); assert.equal(await p.inputValue('#zoek'), 'zonsondergang'); assert.deepEqual(await titels(p), voor); await p.klaar();
});
test('S-505 niets gevonden, en leeg toont de galerij', async () => {
  const p = await telefoon(s.url), voor = await werken(p); await p.fill('#zoek', 'Rembrandt'); assert.match(await p.textContent('.uitleg'), /Niets gevonden/);
  await p.tap('#wis'); assert.deepEqual(await werken(p), voor); await p.klaar();
});
test('S-506 zoeken en filter samen, en een link naar een werk gaat voor', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['dennen', 'cafe'] } }); await p.tap('#filter'); await p.fill('#zoek', 'zonsondergang'); assert.deepEqual(await titels(p), ['Dennenbomen bij zonsondergang']);
  await p.evaluate(() => { location.hash = '#werk/ravijn'; }); await p.waitForTimeout(400); assert.equal((await beeld(p)).titel, 'Het ravijn (Les Peiroulets)'); await p.klaar();
});
