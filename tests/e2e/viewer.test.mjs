import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, knijpUit, tik, tikTegel, terug, beeld } from './hulp.mjs';

// Volgorde in de galerij: 0 modern, 1 cafe, 2 ravijn, 3 landweg, 4 oude man, 5 knotwilgen, 6 dennen, 7 cafe, 8 onbekend, 9 vaas
let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);

test('S-301 openen op de ezel en inzoomen vult het scherm', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1);
  const a = await beeld(p); assert.equal(a.titel, 'Caféterras bij nacht'); assert.equal(a.scherm, 'ezel'); assert.equal(a.ezel, 'visible');
  await p.waitForFunction(() => document.querySelectorAll('.dia')[1].querySelector('[data-f=groot].zichtbaar'));
  await knijpUit(p); const b = await beeld(p); assert.equal(b.scherm, 'vol'); assert.ok(b.b > 390 * 1.5, b.b); assert.equal(b.ezel, 'hidden');
  await p.klaar();
});
test('S-302 swipen en omlaag vegen, terug op de juiste plek', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 5); await veeg.links(p); assert.equal((await beeld(p)).titel, 'Dennenbomen bij zonsondergang');
  await veeg.omlaag(p); assert.equal((await beeld(p)).scherm, 'galerij'); assert.equal(await p.evaluate(() => location.hash), '');
  assert.ok(await p.$eval('.tegel[data-n="6"]', (t) => { const r = t.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= -1; }));
  await p.klaar();
});
test('S-303 aan het einde veert het werk terug', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 9); await veeg.links(p);
  assert.equal((await beeld(p)).titel, 'Vaas'); assert.match(await p.$eval('.dia:nth-child(2)', (d) => d.style.transform), /translate3d\(0px/); await p.klaar();
});
test('S-304 ingezoomd omlaag vegen verschuift alleen', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await knijpUit(p); await veeg.omlaag(p);
  assert.equal((await beeld(p)).scherm, 'vol'); await p.klaar();
});
test('S-316 één tik toont volledig scherm, dubbeltik zoomt', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await tik(p);
  const v = await beeld(p); assert.equal(v.scherm, 'vol'); assert.equal(v.b, 390);
  assert.equal(await p.$eval('#dicht', (e) => getComputedStyle(e).visibility), 'hidden');
  await tik(p, 195, 330, 80); await tik(p); assert.ok((await beeld(p)).b > 900);
  await tik(p, 195, 330, 80); await tik(p); assert.equal((await beeld(p)).b, 390);
  await terug(p); await tik(p, 195, 330, 80); await tik(p); assert.ok((await beeld(p)).b > 900, 'dubbeltik op de ezel zoomt meteen');
  await terug(p); assert.equal((await beeld(p)).scherm, 'ezel'); await tik(p, 5, 600); assert.equal((await beeld(p)).scherm, 'ezel', 'naast het werk gebeurt niets'); await p.klaar();
});
test('S-317 volledig scherm: swipen blijft vol, terug via de ezel', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await tik(p); await veeg.links(p);
  let b = await beeld(p); assert.equal(b.scherm, 'vol'); assert.equal(b.titel, 'Het ravijn (Les Peiroulets)');
  await terug(p); b = await beeld(p); assert.equal(b.scherm, 'ezel'); assert.equal(b.titel, 'Het ravijn (Les Peiroulets)');
  await terug(p); assert.equal((await beeld(p)).scherm, 'galerij');
  await tikTegel(p, 1); await tik(p); await veeg.omlaag(p); assert.equal((await beeld(p)).scherm, 'ezel'); await veeg.omlaag(p); assert.equal((await beeld(p)).scherm, 'galerij'); await p.klaar();
});
