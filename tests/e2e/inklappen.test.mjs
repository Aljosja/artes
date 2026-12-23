import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, tikTegel, terug, beeld, swKlaar, nieuweVersie, DATUMS } from './hulp.mjs';
import { maakLink } from '../../app/js/bezoeklink.js';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);

const kop = (p, n) => p.locator('.bezoek').nth(n).locator('h2 button');
const klap = async (p, n) => { await kop(p, n).tap(); await p.waitForTimeout(700); };
/** Per bezoek: het aantal werken dat echt te zien is. */
const zichtbaar = (p) => p.$$eval('.bezoek', (b) => b.map((x) => [...x.querySelectorAll('.tegel')].filter((t) => t.checkVisibility() && t.getBoundingClientRect().height > 0).length));

test('S-901 een bezoek klapt in tot één regel en weer uit', async () => {
  const p = await telefoon(s.url); assert.deepEqual(await zichtbaar(p), [1, 6, 1, 2]);
  assert.equal(await kop(p, 1).getAttribute('aria-expanded'), 'true');
  const hoogte = () => p.locator('.bezoek').nth(1).evaluate((b) => b.offsetHeight), hoog = await hoogte();
  await kop(p, 1).tap(); await p.waitForTimeout(90); const onderweg = await hoogte(); await p.waitForTimeout(600);
  assert.ok(onderweg < hoog && onderweg > await hoogte(), 'het klapt met een beweging'); assert.ok(await hoogte() < 90, String(await hoogte()));
  assert.deepEqual(await zichtbaar(p), [1, 0, 1, 2]); assert.equal(await kop(p, 1).getAttribute('aria-expanded'), 'false');
  assert.match(await p.locator('.bezoek').nth(1).innerText(), /Kröller-Müller Museum[\s\S]*3 februari 2001[\s\S]*6 werken/); assert.match(await p.locator('.bezoek').nth(0).innerText(), /1 werk(?!en)/);
  await klap(p, 3); assert.deepEqual(await zichtbaar(p), [1, 0, 1, 0]);
  await klap(p, 1); assert.deepEqual(await zichtbaar(p), [1, 6, 1, 0]); assert.equal(await hoogte(), hoog); await p.klaar();
});
test('S-902 de app onthoudt wat is ingeklapt', async () => {
  const p = await telefoon(s.url); await klap(p, 0); await p.reload(); await p.waitForSelector('.bezoek'); assert.deepEqual(await zichtbaar(p), [0, 6, 1, 2]);
  await tikTegel(p, 0); assert.equal((await beeld(p)).titel, 'Caféterras bij nacht'); await terug(p); assert.deepEqual(await zichtbaar(p), [0, 6, 1, 2]); await p.klaar();
});
test('S-903 halverwege inklappen brengt je bij de kop', async () => {
  const p = await telefoon(s.url), y = (n) => p.locator('.bezoek').nth(n).evaluate((b) => Math.round(b.getBoundingClientRect().y)), kopY = () => kop(p, 1).evaluate((k) => Math.round(k.getBoundingClientRect().y));
  await p.evaluate(() => scrollTo(0, document.querySelectorAll('.bezoek')[1].offsetTop + 500)); await p.waitForTimeout(100);
  const boven = await kopY(); assert.ok(boven >= 0 && boven < 30, `de kop blijft bovenaan: ${boven}`);
  await kop(p, 1).tap(); await p.waitForTimeout(60); assert.ok(Math.abs(await kopY() - boven) < 25, 'de kop springt niet'); await p.waitForTimeout(700);
  assert.deepEqual(await zichtbaar(p), [1, 0, 1, 2]); assert.ok(await y(1) >= -2 && await y(2) < 760 && await y(2) > await y(1), `${await y(1)} ${await y(2)}`); await p.klaar();
});
test('S-904 één knop klapt alles in en uit', async () => {
  const p = await telefoon(s.url); await klap(p, 2); assert.equal(await p.getAttribute('#alles', 'aria-label'), 'Alles inklappen');
  await p.tap('#alles'); await p.waitForTimeout(700); assert.deepEqual(await zichtbaar(p), [0, 0, 0, 0]); assert.equal(await p.getAttribute('#alles', 'aria-label'), 'Alles uitklappen');
  assert.ok(await p.locator('.bezoek').last().evaluate((b) => b.getBoundingClientRect().bottom < innerHeight), 'alle bezoeken passen op één scherm');
  await p.tap('#alles'); await p.waitForTimeout(700); assert.deepEqual(await zichtbaar(p), [1, 6, 1, 2]); await p.klaar();
});
test('S-905 zoeken en favorieten tonen ook ingeklapte bezoeken', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['dennen'] } }); await p.tap('#alles'); await p.waitForTimeout(700);
  await p.fill('#zoek', 'ravijn'); assert.deepEqual(await zichtbaar(p), [1]); assert.ok(await p.isHidden('#alles')); await tikTegel(p, 0); assert.match((await beeld(p)).titel, /ravijn/); await terug(p); await p.fill('#zoek', '');
  await p.tap('#filter'); assert.deepEqual(await zichtbaar(p), [1]); assert.ok(await p.isHidden('#alles')); await p.tap('#filter'); assert.deepEqual(await zichtbaar(p), [0, 0, 0, 0]); await p.klaar();
});
test('S-906 swipen slaat een ingeklapt bezoek over, een link klapt het uit', async () => {
  const p = await telefoon(s.url); await klap(p, 1); await tikTegel(p, 0); await veeg.links(p); assert.equal((await beeld(p)).titel, 'Caféterras bij nacht'); await terug(p);
  await p.goto('about:blank'); await p.goto(s.url + '#werk/dennen'); await p.waitForTimeout(700); assert.match((await beeld(p)).titel, /Dennenbomen/); await terug(p); assert.deepEqual(await zichtbaar(p), [1, 6, 1, 2]); await p.klaar();
});
test('S-907 een bezoek met iets nieuws is uitgeklapt', async () => {
  const p = await telefoon(s.url, { datums: { ...DATUMS, 'ander-1': undefined } }); await p.tap('#alles'); await p.waitForTimeout(700); assert.deepEqual(await zichtbaar(p), [0, 0, 0]);
  await p.goto('about:blank'); await p.goto(maakLink(DATUMS, s.url)); await p.waitForFunction(() => document.querySelectorAll('.bezoek').length === 4); assert.deepEqual(await zichtbaar(p), [1, 0, 0, 0]); await p.klaar();
  const c = collectie(); c.bezoeken['km-3'] = c.bezoeken['km-1']; const t = await server(bouw(await maakData(c))), q = await telefoon(t.url, { datums: { ...DATUMS, 'km-3': DATUMS['km-1'] } }); await klap(q, 1); await swKlaar(q);
  Object.assign(c.werken[8], { bezoeken: ['km-3'], titel: 'Nieuwe vaas' }); t.map = bouw(await maakData(c)); await q.reload(); await nieuweVersie(q, 'Nieuwe vaas'); await q.reload(); await q.waitForSelector('.bezoek'); assert.deepEqual(await zichtbaar(q), [1, 7, 1, 1]); await q.klaar();
});
