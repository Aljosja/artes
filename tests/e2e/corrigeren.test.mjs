import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, swKlaar, tikTegel, terug, beeld } from './hulp.mjs';

// Volgorde in de galerij: 0 modern, 1 cafe, 2 ravijn, 3 landweg, 4 oude man, 5 knotwilgen, 6 dennen, 7 cafe, 8 onbekend, 9 vaas
let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);
const formulier = async (p, n) => { if (n != null) { await tikTegel(p, n); await p.tap('#naar-info'); await p.waitForTimeout(350); } await p.tap('#corrigeer'); await p.waitForSelector('#formulier.open'); };
const opslaan = async (p) => { await p.tap('#opslaan'); await p.waitForTimeout(350); };
const info = (p) => p.innerText('#info-inhoud');
const opslag = (p) => p.evaluate(() => localStorage.getItem('mijn-museum'));

test('S-601 S-603 corrigeren zonder internet, blijft bewaard en gaat nergens heen', async () => {
  const p = await telefoon(s.url); await swKlaar(p); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.bezoek');
  await formulier(p, 5); await p.fill('#v-techniek', 'aquarel'); await opslaan(p); assert.match(await info(p), /aquarel/);
  await p.context().setOffline(false); const n = s.verzoeken.length; await p.reload(); await p.waitForTimeout(500); assert.match(await info(p), /aquarel/);
  assert.ok(s.verzoeken.slice(n).every((u) => !/aquarel/.test(decodeURIComponent(u)))); await terug(p); await terug(p); assert.equal((await beeld(p)).scherm, 'galerij'); await p.klaar();
});
test('S-602 S-616 S-617 aanvullen, leegmaken en een andere kunstenaar', async () => {
  const p = await telefoon(s.url); await formulier(p, 0); await p.fill('#v-afmetingen', '10 × 20 cm'); await opslaan(p); assert.match(await info(p), /Afmetingen\s*10 × 20 cm/);
  await terug(p); await terug(p); await formulier(p, 1); await p.fill('#v-techniek', ''); await p.fill('#v-kunstenaar', 'Iemand <b>'); await opslaan(p);
  const t = await info(p); assert.doesNotMatch(t, /Techniek|1853/); assert.match(t, /Iemand <b>/);
  await terug(p); assert.match(await p.textContent('#bordje'), /Iemand/); await p.klaar();
});
test('S-615 S-624 de vraag aan Claude gebruikt de correctie, zonder museum', async () => {
  const p = await telefoon(s.url); await formulier(p, 9); await p.fill('#v-titel', 'Kan'); await p.fill('#v-datering', '1888-1890'); await p.fill('#b0-gezien', 'Geheim Museum'); await opslaan(p);
  await terug(p); assert.equal(decodeURIComponent((await p.getAttribute('#vraag', 'href')).split('?q=')[1]), 'Vertel me meer over *Kan* (1888). Mijn vraag: ');
  assert.match(await p.textContent('.dia:nth-child(2) .geen-beeld'), /Kan/, 'ook op de ezel'); await p.klaar();
});
test('S-618 weggaan zonder opslaan vraagt eerst', async () => {
  const p = await telefoon(s.url), voor = await opslag(p); await formulier(p, 1); await p.fill('#v-titel', 'Half'); await terug(p);
  assert.match(await p.textContent('#dialoog'), /weggooien/); await p.tap('#nee'); await p.waitForTimeout(200); assert.equal(await p.inputValue('#v-titel'), 'Half');
  await p.tap('#formulier-terug'); await p.waitForTimeout(200); await p.tap('#ja'); await p.waitForTimeout(400);
  assert.equal((await beeld(p)).scherm, 'info'); assert.ok(await p.isHidden('#formulier')); assert.match(await info(p), /Caféterras bij nacht/); assert.equal(await opslag(p), voor);
  await terug(p); assert.equal((await beeld(p)).scherm, 'ezel'); await terug(p); assert.equal((await beeld(p)).scherm, 'galerij'); await p.klaar();
});
test('S-618 zonder wijziging gaat het formulier gewoon dicht, en een link gooit niets weg', async () => {
  const p = await telefoon(s.url); await formulier(p, 1); await terug(p); assert.ok(await p.isHidden('#formulier')); assert.equal((await beeld(p)).scherm, 'info');
  await formulier(p); await p.fill('#v-titel', 'Half'); await p.evaluate(() => { location.hash = '#werk/ravijn'; }); await p.waitForTimeout(500);
  assert.ok(await p.isVisible('#formulier')); assert.equal(await p.inputValue('#v-titel'), 'Half'); await opslaan(p); assert.match(await info(p), /^Half/); await p.klaar();
});
test('S-607 S-619 S-625 de vraag of de twijfel weg is', async () => {
  const p = await telefoon(s.url); await formulier(p, 8); await opslaan(p); assert.ok(await p.isHidden('#dialoog')); assert.doesNotMatch(await opslag(p), /correcties/);
  await formulier(p); await p.fill('#v-datering', '1900'); await opslaan(p); await p.tap('#nee'); await p.waitForTimeout(200); assert.match(await info(p), /Nakijken\. Het werk is niet herkend/);
  await formulier(p); await p.fill('#v-kunstenaar', 'Iemand'); await opslaan(p); await p.tap('#ja'); await p.waitForTimeout(200); assert.doesNotMatch(await info(p), /Nakijken/);
  await formulier(p); await p.fill('#v-titel', 'Iets'); await opslaan(p); await p.keyboard.press('Escape'); await p.waitForTimeout(300); assert.doesNotMatch(await info(p), /Nakijken/, 'zonder antwoord verandert de status niet'); assert.equal((await beeld(p)).scherm, 'info');
  await formulier(p); await p.fill('#v-titel', 'Anders'); await opslaan(p); await p.tap('#nee'); await p.waitForTimeout(200); assert.match(await info(p), /Nakijken\. Het werk is niet herkend/);
  await terug(p); await terug(p); assert.equal(await p.$$eval('.nakijken', (x) => x.length), 1); await p.klaar();
});
test('S-623 lukt opslaan niet, dan blijft alles staan', async () => {
  const p = await telefoon(s.url); await formulier(p, 1); await p.fill('#v-titel', 'Nieuw'); await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('vol'); }; }); await opslaan(p);
  assert.match(await p.textContent('#melding'), /niet gelukt/); assert.ok(await p.isVisible('#formulier')); assert.equal(await p.inputValue('#v-titel'), 'Nieuw'); await p.klaar();
});
test('S-312 het formulier heeft raakvlakken van 44 pixels en past op een smal scherm', async () => {
  const p = await telefoon(s.url, { viewport: { width: 320, height: 600 } }); await formulier(p, 1);
  assert.deepEqual(await p.$$eval('#formulier button, #formulier input, #formulier select', (k) => k.filter((x) => { const r = x.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }).map((x) => x.id)), []);
  assert.ok(await p.evaluate(() => { const f = document.getElementById('formulier'); return f.scrollWidth <= f.clientWidth; })); await p.klaar();
});
