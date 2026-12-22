import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, vinger, knijpUit, tik, tikTegel, terug, beeld } from './hulp.mjs';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);

/** Legt elk beeld vast waar het schilderij is. */
const film = (p) => p.evaluate(() => { globalThis.F = []; globalThis.klaar = false; (function r() { const d = document.querySelectorAll('.dia')[1]?.querySelector('.doek'), v = document.getElementById('viewer'); if (d && getComputedStyle(v).visibility === 'visible') { const q = d.getBoundingClientRect(); F.push({ x: q.x, y: q.y, b: q.width, titel: d.closest('.dia').werk?.titel }); } if (!globalThis.klaar) requestAnimationFrame(r); })(); });
const beelden = (p) => p.evaluate(() => { globalThis.klaar = true; return F; });
const plek = (p, n) => p.$eval(`.tegel[data-n="${n}"] .kader`, (k) => { const r = k.getBoundingClientRect(); return { x: r.x, y: r.y, b: r.width, zichtbaar: getComputedStyle(k).visibility }; });
const dichtbij = (a, b, m = 12) => assert.ok(Math.abs(a.x - b.x) < m && Math.abs(a.y - b.y) < m && Math.abs(a.b - b.b) < m, `${JSON.stringify(a)} ligt niet bij ${JSON.stringify(b)}`);
const kolommen = (p) => p.$$eval('.bezoek:nth-child(2) .kolommen > div', (k) => k.length);
const knijp = (p, van, naar, y = 420, na = 500) => vinger(p, Array.from({ length: 13 }, (_, i) => { const h = van + ((naar - van) * i) / 12; return [{ x: 195 - h, y, id: 1 }, { x: 195 + h, y, id: 2 }]; }), na);

test('S-701 openen groeit vanaf de tegel naar de ezel', async () => {
  const p = await telefoon(s.url); await p.evaluate(() => document.querySelector('.tegel[data-n="1"]').scrollIntoView({ block: 'center' })); const t = await plek(p, 1); await film(p); await tikTegel(p, 1); await p.waitForTimeout(300);
  const f = await beelden(p); dichtbij(f[0], t, 40); assert.ok(f.some((q) => q.b > t.b + 30 && q.b < 330), 'tussenstappen'); assert.equal(Math.round(f.at(-1).b), 346);
  assert.equal((await plek(p, 1)).zichtbaar, 'visible'); await p.klaar();
});
test('S-702 sluiten beweegt naar de plek van het laatste werk', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await veeg.links(p); await film(p); await p.evaluate(() => history.back()); await p.waitForTimeout(800);
  const f = await beelden(p); assert.equal(f.at(-1).titel, 'Het ravijn (Les Peiroulets)'); dichtbij(f.at(-1), await plek(p, 2)); assert.equal((await plek(p, 2)).zichtbaar, 'visible');
  assert.equal(await p.$eval('#viewer', (v) => getComputedStyle(v).visibility), 'hidden'); await p.klaar();
});
test('S-703 zonder plek in de lijst vervaagt het werk', async () => {
  const p = await telefoon(s.url, { persoonlijk: { favorieten: ['dennen', 'cafe'] } }); await p.tap('#filter'); await tikTegel(p, 0); await p.tap('#hart'); await terug(p); await p.waitForTimeout(300);
  assert.equal(await p.$eval('#viewer', (v) => getComputedStyle(v).visibility), 'hidden'); await p.tap('#filter'); await tikTegel(p, 3); assert.equal((await beeld(p)).scherm, 'ezel'); await p.klaar();
});
test('S-704 onderbreken bij openen en sluiten', async () => {
  const p = await telefoon(s.url), heel = async () => assert.deepEqual(await p.$$eval('.kader', (k) => k.filter((x) => getComputedStyle(x).visibility !== 'visible').length), 0);
  await p.tap('.tegel[data-n="1"]'); await p.waitForTimeout(60); await p.evaluate(() => history.back()); await p.waitForTimeout(800); assert.equal((await beeld(p)).scherm, 'galerij'); await heel();
  await tikTegel(p, 1); await p.evaluate(() => history.back()); await p.waitForTimeout(90); await p.evaluate(() => document.querySelector('.tegel[data-n="2"]').click()); await p.waitForTimeout(800);
  const b = await beeld(p); assert.equal(b.scherm, 'ezel'); assert.equal(b.titel, 'Het ravijn (Les Peiroulets)'); assert.equal(b.b, 346); await terug(p); await p.waitForTimeout(400); await heel(); await p.klaar();
});
test('S-705 een stukje omlaag slepen volgt de vinger en veert terug', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await p.waitForTimeout(300); const cdp = p.cdp = await p.context().newCDPSession(p), stuur = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 200, y, id: 1 }] : [] });
  const y0 = await p.$eval('.dia:nth-child(2) .doek', (d) => d.getBoundingClientRect().y); await stuur('touchStart', 200); for (let y = 210; y <= 290; y += 10) { await stuur('touchMove', y); await p.waitForTimeout(30); } await p.waitForTimeout(150);
  const m = await p.evaluate(() => ({ y: document.querySelector('.dia:nth-child(2) .doek').getBoundingClientRect().y, zaal: Number(getComputedStyle(document.getElementById('zaal')).opacity) })); assert.ok(m.y > y0 + 60); assert.ok(m.zaal < 0.95 && m.zaal > 0.1, m.zaal);
  await stuur('touchEnd'); await p.waitForTimeout(700); const b = await beeld(p); assert.equal(b.scherm, 'ezel'); assert.equal(b.b, 346); assert.equal(await p.$eval('#zaal', (z) => getComputedStyle(z).opacity), '1'); await p.klaar();
});
test('S-706 een zet glijdt door en blijft binnen beeld', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await knijpUit(p); await film(p); const van = await p.evaluate(() => F.at(-1)?.y ?? document.querySelector('.dia:nth-child(2) .doek').getBoundingClientRect().y);
  await vinger(p, Array.from({ length: 6 }, (_, i) => [{ x: 200, y: 450 - i * 22, id: 1 }]), 700); const f = await beelden(p); assert.ok(van - f.at(-1).y > 125, `${van} ${f.at(-1).y}`);
  for (let i = 0; i < 4; i++) await vinger(p, Array.from({ length: 6 }, (_, k) => [{ x: 100, y: 150 + k * 90, id: 1 }]), 500);
  const r = await p.$eval('.dia:nth-child(2) .doek', (d) => { const q = d.getBoundingClientRect(); return { l: q.left, b: q.top, r: q.right, o: q.bottom }; }); assert.ok(r.b <= 0.5 && r.l <= 0.5 && r.r >= 389.5 && r.o >= 759.5, JSON.stringify(r)); await p.klaar();
});
test('S-707 een lopende swipe is op te pakken', async () => {
  const p = await telefoon(s.url), lijn = (x, X) => Array.from({ length: 7 }, (_, i) => [{ x: x + ((X - x) * i) / 6, y: 330, id: 1 }]); await tikTegel(p, 1);
  await vinger(p, lijn(300, 150), 40); await vinger(p, lijn(300, 150), 700); assert.equal((await beeld(p)).titel, 'Landweg in de Provence bij nacht');
  assert.ok(Math.abs((await p.$eval('.dia:nth-child(2) .doek', (d) => d.getBoundingClientRect().x)) - 22) < 1); assert.equal(await p.$$eval('.dia', (d) => d.length), 3); await p.klaar();
});
test('S-708 knijpen verandert het raster en opent niets', async () => {
  const p = await telefoon(s.url); assert.equal(await kolommen(p), 2);
  await knijp(p, 50, 130); assert.equal(await kolommen(p), 1); await knijp(p, 50, 150); assert.equal(await kolommen(p), 1);
  await knijp(p, 130, 60); assert.equal(await kolommen(p), 2); await knijp(p, 150, 20); await knijp(p, 150, 20); assert.equal(await kolommen(p), 4);
  assert.equal((await beeld(p)).scherm, 'galerij'); assert.ok(await p.isHidden('.tegel[data-n="1"] b')); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await p.evaluate(() => visualViewport.scale), 1); await tikTegel(p, 1); assert.equal((await beeld(p)).titel, 'Caféterras bij nacht'); await p.klaar();
});
test('S-709 het werk onder de vingers blijft in beeld', async () => {
  const p = await telefoon(s.url); await p.evaluate(() => document.querySelector('.tegel[data-n="6"]').scrollIntoView({ block: 'center' })); const m = await p.$eval('.tegel[data-n="6"] .kader', (k) => { const r = k.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await vinger(p, Array.from({ length: 13 }, (_, i) => [{ x: m.x, y: m.y - 40 - i * 6, id: 1 }, { x: m.x, y: m.y + 40 + i * 6, id: 2 }]), 600); assert.equal(await kolommen(p), 1);
  const na = await p.$eval('.tegel[data-n="6"] .kader', (k) => { const r = k.getBoundingClientRect(); return { boven: r.top, onder: r.bottom }; }); assert.ok(na.boven < m.y && na.onder > m.y, JSON.stringify({ m, na })); await p.klaar();
});
test('S-710 het aantal kolommen blijft bewaard', async () => {
  const p = await telefoon(s.url); await knijp(p, 130, 60); assert.equal(await kolommen(p), 3); await p.reload(); await p.waitForSelector('.bezoek'); assert.equal(await kolommen(p), 3);
  assert.ok(!(await p.evaluate(() => localStorage.getItem('mijn-museum'))).includes('raster')); await p.klaar();
});
test('S-711 minder beweging: alles staat meteen goed', async () => {
  const p = await telefoon(s.url, { reducedMotion: 'reduce' }); await film(p); await tikTegel(p, 1); await veeg.links(p); await tik(p); await p.evaluate(() => history.go(-2)); await p.waitForTimeout(200); const f = await beelden(p);
  const maten = new Set(f.map((q) => Math.round(q.b))); assert.ok(maten.size <= 2, [...maten].join()); assert.equal((await beeld(p)).scherm, 'galerij');
  await knijp(p, 130, 60, 420, 30); assert.equal(await p.$$eval('.tegel', (t) => t.filter((x) => x.style.transform).length), 0); assert.equal(await kolommen(p), 3); await p.klaar();
});
const knijpKlein = (p) => vinger(p, Array.from({ length: 13 }, (_, i) => [{ x: 60 + i * 10, y: 330, id: 1 }, { x: 330 - i * 10, y: 330, id: 2 }]), 700);
const dubbel = async (p) => { await p.touchscreen.tap(195, 330); await p.waitForTimeout(80); await p.touchscreen.tap(195, 330); await p.waitForTimeout(700); };
test('S-712 uitzoomen brengt terug naar de ezel na knijpen of dubbeltikken', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1);
  for (const [groot, klein] of [[knijpUit, knijpKlein], [dubbel, dubbel], [knijpUit, dubbel]]) {
    await groot(p); assert.equal((await beeld(p)).scherm, 'vol'); await klein(p); const b = await beeld(p); assert.equal(b.scherm, 'ezel'); assert.equal(b.b, 346);
  }
  await terug(p); assert.equal((await beeld(p)).scherm, 'galerij'); await p.klaar();
});
test('S-713 na één tik blijft uitzoomen op volledig scherm', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await tik(p); await knijpUit(p); await knijpKlein(p); assert.equal((await beeld(p)).scherm, 'vol');
  await dubbel(p); await dubbel(p); assert.equal((await beeld(p)).scherm, 'vol'); await terug(p); assert.equal((await beeld(p)).scherm, 'ezel');
  await knijpUit(p); await knijpKlein(p); assert.equal((await beeld(p)).scherm, 'ezel'); await p.klaar();
});
test('S-714 scrollen tijdens het sluiten: het schilderij scrolt mee en zweeft niet', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 1); await p.tap('#naar-info'); await p.waitForTimeout(400); await terug(p);
  await p.evaluate(() => { globalThis.G = []; const v = document.getElementById('viewer'); addEventListener('popstate', () => { const t0 = performance.now(); (function r() {
    const t = performance.now() - t0, d = document.querySelectorAll('.dia')[1]?.querySelector('.doek');
    if (d && getComputedStyle(v).visibility === 'visible') { const a = d.getBoundingClientRect(), b = document.querySelector('.tegel[data-n="1"] .kader').getBoundingClientRect(); G.push({ t, y: a.y - b.y, scroll: scrollY }); }
    if (t > 60 && t < 1400) scrollBy(0, 5); // meet na het verplaatsen, zoals een vinger die blijft scrollen
    if (t < 1500) requestAnimationFrame(r); })(); }, { once: true }); history.back(); });
  await p.waitForTimeout(1900); const G = await p.evaluate(() => globalThis.G), na = G.filter((q) => q.scroll > 0);
  assert.ok(na.length > 3, 'er is gescrold tijdens het sluiten'); assert.ok(G.at(-1).t < 900, `nog los van de galerij na ${Math.round(G.at(-1).t)} ms`);
  for (let i = 1; i < na.length; i++) assert.ok(Math.abs(na[i].y) <= Math.abs(na[i - 1].y) + 1.5, `raakt achter: ${na.map((q) => Math.round(q.y))}`);
  assert.equal(await p.$$eval('.kader', (k) => k.filter((x) => getComputedStyle(x).visibility !== 'visible').length), 0); await p.klaar();
});
