import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, knijpUit, vinger, tikTegel, terug, beeld } from './hulp.mjs';

let s, lang;
/** Een collectie die over veel jaren loopt. */
function veelJaren() {
  const c = collectie(), kopie = (id, tekst, jaar) => ({ ...c.werken[1], id, titel: `Werk ${id}`, datering: { tekst, jaar } });
  c.werken.push(kopie('romeins', '40 v.Chr.', -40), kopie('tweede', '2e eeuw', 101), kopie('oud', '1853', 1853), ...Array.from({ length: 24 }, (_, i) => kopie(`j${i}`, String(1600 + i * 4), 1600 + i * 4)));
  return c;
}
before(async () => { [s, lang] = await Promise.all([collectie(), veelJaren()].map(async (c) => server(bouw(await maakData(c))))); });
after(sluitBrowser);

const kies = async (p) => { await p.locator('#groeperen button', { hasText: 'Tijdlijn' }).tap(); };
const lijn = (p) => p.$$eval('.jaar', (r) => r.map((x) => [x.querySelector('.op').textContent, x.querySelectorAll('.tegel').length]));
const koppen = (p) => p.$$eval('.bezoek h2', (h) => h.map((x) => x.textContent));

test('S-961 S-965 de werken op ontstaansjaar, ook na opnieuw openen', async () => {
  const p = await telefoon(s.url, { viewport: { width: 360, height: 1200 } }); await kies(p);
  const goed = async () => { assert.deepEqual(await lijn(p), [['1888', 2], ['1889', 2], ['1890', 2], ['2004', 1], ['', 2]]); assert.deepEqual(await koppen(p), ['19e eeuw', '21e eeuw', 'Jaar onbekend']); };
  await goed(); await p.reload(); await p.waitForSelector('.jaar'); await goed(); assert.ok(await p.isHidden('#schuif'));
  for (const k of await p.locator('#groeperen button').all()) { const r = await k.boundingBox(); assert.ok(r.height >= 44 && r.width >= 44 && r.x >= 0 && r.x + r.width <= 360, JSON.stringify(r)); }
  assert.deepEqual(await p.$$eval('#groeperen button', (k) => k.map((x) => x.textContent)), ['Bezoek', 'Kunstenaar', 'Museum', 'Tijdlijn']);
  await p.locator('#groeperen button', { hasText: 'Museum' }).tap(); assert.equal(await p.locator('.jaar').count(), 0); assert.equal(await p.locator('.kolommen').count(), 3);
  // Wie eerder Eeuw had gekozen, krijgt de tijdlijn.
  await p.evaluate(() => localStorage.setItem('mijn-museum-indeling', 'eeuw')); await p.reload(); await p.waitForSelector('.bezoek'); assert.equal(await p.locator('#groeperen [aria-pressed=true]').textContent(), 'Tijdlijn'); await goed(); await p.klaar();
});
test('S-962 S-966 lege periodes en heel oud werk', async () => {
  const p = await telefoon(lang.url); await kies(p); const l = await lijn(p), gaten = await p.$$eval('.gat', (g) => g.map((x) => x.textContent));
  assert.deepEqual(l.slice(0, 3), [['40 v.Chr.', 1], ['2e eeuw', 1], ['1600', 1]]); assert.deepEqual(gaten, ['35 jaar later']); assert.equal((await koppen(p)).at(-1), 'Jaar onbekend'); await p.klaar();
});
test('S-963 een eeuw inklappen halverwege', async () => {
  const p = await telefoon(lang.url); await kies(p); const kop = p.locator('.bezoek', { hasText: '17e eeuw' }).locator('h2 button');
  await p.evaluate(() => scrollTo(0, [...document.querySelectorAll('.bezoek')].find((b) => /17e/.test(b.textContent)).offsetTop + 700)); await p.waitForTimeout(100);
  const y = (await kop.boundingBox()).y; assert.ok(y > -5 && y < 40, String(y)); await kop.tap(); await p.waitForTimeout(700);
  assert.ok(await p.locator('.bezoek', { hasText: '19e eeuw' }).evaluate((b) => { const r = b.getBoundingClientRect(); return r.top > 0 && r.top < 300; })); await p.klaar();
});
test('S-964 de schuif gaat snel naar een ander jaar', async () => {
  const p = await telefoon(lang.url); await kies(p); await p.waitForTimeout(100); assert.ok(await p.isVisible('#schuif')); const r = await p.locator('#schuif').boundingBox(), x = r.x + r.width / 2;
  assert.ok(r.width >= 44 && r.y >= 0 && r.y + r.height <= 760, JSON.stringify(r)); assert.deepEqual(await p.$$eval('#schuif i', (i) => i.map((e) => e.textContent)), ['1e v.Chr.', '2e', '16e', '17e', '19e', '21e']);
  const hart = await p.locator('#filter').boundingBox(); assert.ok(r.y > hart.y + hart.height, 'de schuif ligt niet over de knoppen');
  await vinger(p, [[{ x, y: r.y + 20, id: 1 }], [{ x, y: r.y + r.height / 2, id: 1 }]], 0).catch(() => {}); assert.ok(await p.evaluate(() => scrollY > 300));
  const q = await p.locator('#schuif').boundingBox(), cdp = p.cdp, stuur = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y == null ? [] : [{ x, y, id: 1 }] });
  await stuur('touchStart', q.y + q.height / 2); await stuur('touchMove', q.y + q.height * 0.55); await p.waitForTimeout(250);
  const jaar = await p.locator('#schuif output').textContent(), boven = await p.evaluate(() => [...document.querySelectorAll('.jaar')].find((j) => j.getBoundingClientRect().bottom > 90).querySelector('.op').textContent);
  assert.equal(jaar, boven); assert.equal(await p.locator('#schuif output').evaluate((o) => getComputedStyle(o).opacity), '1');
  await stuur('touchMove', q.y + q.height); await p.waitForTimeout(60); assert.ok(await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 2)); await stuur('touchEnd'); await p.waitForTimeout(300);
  assert.equal(await p.locator('#schuif output').evaluate((o) => getComputedStyle(o).opacity), '0'); await p.fill('#zoek', 'ravijn'); assert.ok(await p.isHidden('#schuif')); await p.klaar();
});
test('S-967 openen, swipen en sluiten volgt de lijn', async () => {
  const p = await telefoon(s.url); await kies(p); await tikTegel(p, 1); assert.equal((await beeld(p)).titel, 'Knotwilgen bij zonsondergang'); await veeg.links(p); const t = (await beeld(p)).titel; assert.match(t, /ravijn/); await terug(p); await p.waitForTimeout(400);
  const plek = await p.locator('.tegel[data-n="2"]').boundingBox(); assert.ok(plek.height > 60 && plek.y >= 0 && plek.y < 760); assert.equal(await p.evaluate(() => document.activeElement.dataset.n), '2'); await p.klaar();
});
test('S-968 knijpen doet niets, markeringen en favorieten wel', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['dennen'] } }); await kies(p); assert.equal(await p.locator('.tegel .hartje').count(), 1); assert.ok(await p.locator('.tegel .hartje').isVisible()); assert.ok(await p.locator('.tegel .nakijken').isVisible());
  const w = () => p.locator('.tegel').first().evaluate((t) => t.offsetWidth), b = await w(); await knijpUit(p); assert.equal(await w(), b); assert.equal(await p.evaluate(() => localStorage.getItem('mijn-museum-raster')), null);
  await p.tap('#filter'); assert.deepEqual(await lijn(p), [['1889', 1]]); await p.klaar();
});
