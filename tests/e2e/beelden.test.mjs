import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, tik, tikTegel, terug, beeld } from './hulp.mjs';

let s;
const U = { x: 0.3, y: 0.1, b: 0.4, h: 0.8, voet: [0.2, 0.7] };
const maak = (id, titel, o, a) => ({ ...collectie().werken[0], id, titel, soort: 'beeld', datering: { tekst: '40 v.Chr.', jaar: -40 }, bezoeken: ['km-1'], afbeelding: { ...collectie().werken[0].afbeelding, breedte: 800, hoogte: 1200, ...a }, ...o });
const data = () => { const c = collectie(); c.werken = [maak('staand', 'Staand beeld', {}, { uitsnede: U }), maak('buste', 'Buste', {}, { uitsnede: { ...U, buste: true } }), maak('foto', 'Beeld zonder uitsnede'), { ...maak('leeg', 'Beeld zonder afbeelding'), afbeelding: undefined }, c.werken[1]]; c.werken[4].bezoeken = ['km-1']; return c; };
before(async () => { s = await server(bouw(await maakData(data()))); });
after(sluitBrowser);

const stand = (p) => p.evaluate(() => { const d = document.querySelectorAll('.dia')[1], l = d.querySelector('.los')?.getBoundingClientRect(), f = d.querySelector('.foto'); return { titel: d.werk.titel, opstelling: d.dataset.opstelling, foto: Number(getComputedStyle(f).opacity), los: l && { x: l.x, y: l.y, b: l.width, o: l.bottom }, sokkel: d.kader.sokkel, doek: d.querySelector('.doek').getBoundingClientRect().toJSON() }; });
const wacht = (p) => p.waitForTimeout(500);

test('S-801 een beeld staat uitgeknipt op een sokkel', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 0); await wacht(p); const t = await stand(p);
  assert.equal(t.opstelling, 'sokkel'); assert.equal(t.foto, 0); assert.ok(Math.abs(t.los.o - t.sokkel.top) < 6, JSON.stringify(t)); assert.ok(t.los.x >= 0 && t.los.x + t.los.b <= 390 && t.los.y > 0);
  assert.ok(Math.abs(t.sokkel.midden - (t.los.x + t.los.b * 0.45)) < 2); await p.klaar();
});
test('S-802 een buste krijgt een hogere sokkel', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 0); await wacht(p); const a = await stand(p); await veeg.links(p); await wacht(p); const b = await stand(p);
  assert.equal(b.titel, 'Buste'); assert.ok(b.sokkel.top < a.sokkel.top - 30); await p.klaar();
});
test('S-803 zonder uitsnede of afbeelding hangt het aan de wand', async () => {
  const p = await telefoon(s.url); for (const n of [2, 3]) { await tikTegel(p, n); await wacht(p); const t = await stand(p); assert.equal(t.opstelling, 'wand'); assert.equal(t.foto, 1); assert.ok(t.doek.x > 12 && t.doek.right < 378 && t.doek.y > 12); await terug(p); await wacht(p); } await p.klaar();
});
test('S-804 een uitsnede die niet laadt, geeft de wand', async () => {
  const p = await telefoon(s.url); await p.context().route(/-los\./, (r) => r.abort()); await tikTegel(p, 0); await p.waitForTimeout(900); const t = await stand(p);
  assert.equal(t.opstelling, 'wand'); assert.equal(t.foto, 1); assert.ok(t.doek.x > 12 && t.doek.right < 378); assert.doesNotMatch(await p.textContent('#melding'), /uitsnede/i); await p.context().unroute(/-los\./); await p.klaar();
});
test('S-805 volledig scherm toont de hele afbeelding en terug naar de sokkel', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 0); await wacht(p); const a = await stand(p); await tik(p, 195, 300); assert.equal((await beeld(p)).scherm, 'vol'); await wacht(p); const v = await stand(p); assert.equal(v.foto, 1); assert.equal(Math.round(v.doek.width), 390);
  await terug(p); await wacht(p); const t = await stand(p); assert.equal(t.foto, 0); assert.ok(Math.abs(t.los.o - a.los.o) < 1); await p.klaar();
});
test('S-806 schilderij en beeld wisselen elkaar af', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 4); await wacht(p); assert.equal((await stand(p)).opstelling, 'ezel'); for (const o of ['wand', 'wand', 'sokkel', 'sokkel']) { await veeg.rechts(p); await wacht(p); assert.equal((await stand(p)).opstelling, o); }
  await terug(p); await wacht(p); assert.equal((await beeld(p)).scherm, 'galerij'); assert.equal(await p.$eval('.tegel[data-n="0"] .kader', (k) => getComputedStyle(k).visibility), 'visible'); await p.klaar();
});
test('S-811 S-812 leesbare datering, en info noemt de weggehaalde achtergrond', async () => {
  const p = await telefoon(s.url); assert.equal((await p.textContent('.tegel[data-n="0"] small')).trim(), '40 v.Chr.'); await tikTegel(p, 0); await p.tap('#naar-info'); await wacht(p);
  assert.match(await p.textContent('#info'), /achtergrond weggehaald/); await terug(p); await wacht(p); await veeg.links(p); await veeg.links(p); await p.tap('#naar-info'); await wacht(p); assert.doesNotMatch(await p.textContent('#info'), /achtergrond weggehaald/); await p.klaar();
});
test('S-921 alle makers in de viewer, bij info en in het formulier', async () => {
  const c = collectie(); Object.assign(c.werken[0], { kunstenaar: { naam: 'Agesander' }, medekunstenaars: [{ naam: 'Athanadoros', geboren: 1900, overleden: 1940 }, { naam: 'Polydoros' }] }); c.werken[6].medekunstenaars = [{ naam: 'Nog Iemand' }];
  const t = await server(bouw(await maakData(c))), p = await telefoon(t.url); assert.match(await p.textContent('.geen-beeld'), /Levende Kunstenaar en Nog Iemand/);
  await tikTegel(p, 1); assert.match(await p.textContent('#bordje'), /Agesander, Athanadoros en Polydoros, mei 1888/);
  await p.tap('#naar-info'); await p.waitForTimeout(400); assert.equal(await p.textContent('#info .maker'), 'Agesander, Athanadoros (1900–1940) en Polydoros');
  await p.tap('#corrigeer'); await p.waitForTimeout(400); assert.ok((await p.$$eval('#formulier input', (i) => i.map((x) => x.value))).includes('Agesander, Athanadoros en Polydoros')); await p.klaar();
});
