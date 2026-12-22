import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, swKlaar, nieuweVersie, tikTegel, terug, veeg, beeld, bezoeken } from './hulp.mjs';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);
const opslag = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('mijn-museum')));
const werken = async (p) => (await bezoeken(p)).flatMap((b) => b.werken);

test('S-401 S-313 favorieten en filter', async () => {
  const p = await telefoon(s.url); await p.tap('#filter'); assert.match(await p.textContent('.uitleg'), /Nog geen favorieten/); await p.tap('#filter');
  for (const n of [3, 5]) { await tikTegel(p, n); await p.tap('#hart'); assert.equal(await p.getAttribute('#hart', 'aria-pressed'), 'true'); await terug(p); }
  assert.equal(await p.$$eval('.hartje', (h) => h.length), 2);
  await p.tap('#filter'); assert.deepEqual((await werken(p)).sort(), ['Knotwilgen bij zonsondergang', 'Landweg in de Provence bij nacht']);
  await tikTegel(p, 0); const eerste = (await beeld(p)).titel; await veeg.links(p); const tweede = (await beeld(p)).titel; await veeg.links(p); assert.equal((await beeld(p)).titel, tweede); assert.notEqual(eerste, tweede);
  await p.tap('#hart'); await terug(p); assert.deepEqual(await werken(p), [eerste]); await p.klaar();
});
test('S-402 een notitie is meteen bewaard', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await p.tap('#naar-info'); await p.waitForTimeout(350);
  await p.tap('#notitie'); await p.keyboard.type('Mooi blauw'); const q = await p.context().newPage(); await p.close();
  await q.goto(s.url); await q.waitForSelector('.bezoek'); await tikTegel(q, 1); await q.tap('#naar-info'); assert.equal(await q.inputValue('#notitie'), 'Mooi blauw');
  await q.fill('#notitie', ' '); assert.deepEqual((await opslag(q)).notities, {}); await q.context().close();
});
test('S-403 een nieuwe levering laat hartje en notitie staan', async () => {
  const c = collectie(), t = await server(bouw(await maakData(c))), p = await telefoon(t.url, { persoonlijk: { favorieten: ['cafe', 'verwijderd-werk'], notities: { cafe: 'Mooi' } } }), voor = await opslag(p);
  await swKlaar(p); c.werken[0].titel = 'Andere titel'; t.map = bouw(await maakData(c)); await p.reload(); await nieuweVersie(p, 'Andere titel'); await p.reload(); await p.waitForSelector('.bezoek');
  await tikTegel(p, 1); assert.equal((await beeld(p)).titel, 'Andere titel'); assert.equal(await p.getAttribute('#hart', 'aria-pressed'), 'true');
  await p.tap('#naar-info'); assert.equal(await p.inputValue('#notitie'), 'Mooi'); assert.deepEqual(await opslag(p), voor); await p.klaar();
});
test('S-404 S-405 S-408 S-410 back-up heen en terug', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['cafe'], notities: { cafe: 'Mooi' } } });
  const [d] = await Promise.all([p.waitForEvent('download'), p.tap('#exporteer')]); assert.match(d.suggestedFilename(), /^mijn-museum-backup-\d{4}-\d\d-\d\d\.json$/);
  const b = readFileSync(await d.path()), was = await opslag(p); await p.klaar();
  const kies = async (q, buffer, tekst) => { await q.setInputFiles('#bestand', { name: 'x.json', mimeType: 'application/json', buffer }); await q.waitForFunction((t) => document.getElementById('melding').textContent.includes(t), tekst); };
  const q = await telefoon(s.url, { datums: {} }); await kies(q, Buffer.from('{"stuk"'), 'geen geldige back-up'); assert.deepEqual(await opslag(q), { favorieten: [], notities: {}, datums: {} });
  await kies(q, b, 'geïmporteerd'); assert.deepEqual(await opslag(q), was); assert.equal((await bezoeken(q))[0].kop, 'Ander Museum'); await q.klaar();
  const r = await telefoon(s.url, { persoonlijk: { notities: { cafe: 'Eigen' } } }); await kies(r, b, 'geïmporteerd'); await r.evaluate(() => { document.getElementById('melding').textContent = ''; }); await kies(r, b, 'geïmporteerd');
  assert.equal((await opslag(r)).notities.cafe, 'Eigen\n\nMooi'); await r.klaar();
});
const bied = (p) => p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { globalThis.gevraagd = true; }; dispatchEvent(e); });
test('S-406 S-409 installeerknop, weg na installeren of wegklikken', async () => {
  const p = await telefoon(s.url); assert.ok(await p.isHidden('#installeren')); await bied(p); assert.ok(await p.isVisible('#installeer')); await p.tap('#installeer'); assert.ok(await p.evaluate(() => gevraagd)); assert.ok(await p.isHidden('#installeren'));
  await bied(p); await p.evaluate(() => dispatchEvent(new Event('appinstalled'))); assert.ok(await p.isHidden('#installeren'));
  await bied(p); await p.tap('#installeren-weg'); await p.reload(); await p.waitForSelector('.bezoek'); await bied(p); assert.ok(await p.isHidden('#installeren')); await p.klaar();
});
test('S-407 geïnstalleerd: geen installeerknop', async () => {
  const p = await telefoon(null); await p.addInitScript(() => { const m = matchMedia.bind(window); window.matchMedia = (q) => (q.includes('standalone') ? { matches: true } : m(q)); });
  await p.goto(s.url); await p.waitForSelector('.bezoek'); await bied(p); assert.ok(await p.isHidden('#installeren')); await p.klaar();
});
