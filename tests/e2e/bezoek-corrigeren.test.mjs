import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, tikTegel, terug, beeld, bezoeken, DATUMS } from './hulp.mjs';
import { maakLink } from '../../app/js/bezoeklink.js';

let s;
before(async () => { s = await server(bouw(await maakData(collectie()))); });
after(sluitBrowser);
const formulier = async (p, n) => { if (n != null) { await tikTegel(p, n); await p.tap('#naar-info'); await p.waitForTimeout(350); } await p.tap('#corrigeer'); await p.waitForSelector('#formulier.open'); };
const opslaan = async (p) => { await p.tap('#opslaan'); await p.waitForTimeout(350); };
const datum = async (p, i, d, m, j) => { await p.fill(`#b${i}-dag`, d); await p.selectOption(`#b${i}-maand`, m); await p.fill(`#b${i}-jaar`, j); };

test('S-611 S-612 een vergeten museum en datum geldt voor het hele bezoek, een link gaat daarna voor', async () => {
  const p = await telefoon(s.url); await formulier(p, 9); assert.match(await p.textContent('#formulier'), /alle 2 werken/);
  await p.fill('#b0-gezien', 'Vergeten Museum'); await datum(p, 0, '4', '5', '2003'); await opslaan(p); await terug(p); await terug(p);
  const b = (await bezoeken(p))[0]; assert.equal(b.kop, 'Vergeten Museum'); assert.equal(b.sub, 'zondag 4 mei 2003'); assert.deepEqual(b.werken, ['Onbekend werk', 'Vaas']);
  await p.goto('about:blank'); await p.goto(maakLink({ 'onbekend-1': '2004' }, s.url)); await p.waitForSelector('.bezoek'); assert.equal((await bezoeken(p))[0].sub, '2004'); await p.klaar();
});
test('S-613 museum en datum corrigeren verandert alle zes werken', async () => {
  const p = await telefoon(s.url); await formulier(p, 2); assert.equal(await p.inputValue('#b0-jaar'), '2001'); await p.fill('#b0-gezien', 'Nieuw Museum'); await datum(p, 0, '', '', '2010'); await opslaan(p); await terug(p); await terug(p);
  const b = await bezoeken(p); assert.deepEqual([b[0].kop, b[0].sub, b[0].werken.length], ['Nieuw Museum', '2010', 6]); assert.equal(b[2].kop, 'Kröller-Müller Museum', 'een ander bezoek verandert niet');
  await formulier(p, 0); assert.equal(await p.inputValue('#b1-maand'), '5'); await datum(p, 0, '', '', ''); await opslaan(p); await terug(p); await terug(p); assert.equal((await bezoeken(p)).at(-1).werken.length, 8); await p.klaar();
});
test('S-621 een datum die niet bestaat wordt niet opgeslagen', async () => {
  const p = await telefoon(s.url); await formulier(p, 9);
  for (const d of [['31', '2', '2003'], ['', '2', ''], ['3', '', '2003'], ['x', '2', '2003']]) { await datum(p, 0, ...d); await opslaan(p); assert.ok(await p.isVisible('#b0-fout'), d.join()); }
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('mijn-museum')).datums), DATUMS);
  await datum(p, 0, '', '2', '2003'); await opslaan(p); assert.match(await p.innerText('#info-inhoud'), /Gezien in\s*februari 2003/); await p.klaar();
});
test('S-622 S-604 zoeken na een correctie', async () => {
  const p = await telefoon(s.url), titels = () => p.$$eval('.tegel b', (b) => b.map((x) => x.textContent)); await p.fill('#zoek', 'gogh'); const voor = await titels(); assert.equal(voor.length, 6);
  await formulier(p, 0); await p.fill('#v-kunstenaar', 'Rembrandt'); await p.fill('#v-titel', 'Nachtwacht'); await opslaan(p); await terug(p); await terug(p);
  assert.equal((await beeld(p)).scherm, 'galerij'); assert.equal(await p.inputValue('#zoek'), 'gogh'); assert.deepEqual((await titels()).sort(), voor.slice(1).sort()); // de kolommen verschuiven
  for (const q of ['nachtwacht', voor[0], 'rembrandt']) { await p.fill('#zoek', q); assert.equal((await titels())[0], 'Nachtwacht', q); } await p.klaar();
});
test('S-613 S-701 na een bezoekcorrectie gaat het werk naar zijn nieuwe plek en verdwijnt er niets', async () => {
  const p = await telefoon(s.url); await formulier(p, 0); await datum(p, 0, '', '', '1999'); await p.fill('#v-titel', 'Verhuisd'); await opslaan(p); await terug(p); await terug(p); await p.waitForTimeout(700);
  assert.equal((await bezoeken(p)).find((b) => b.sub === '1999').werken[0], 'Verhuisd');
  assert.deepEqual(await p.$$eval('.kader', (k) => k.filter((x) => x.style.visibility === 'hidden').length), 0); assert.equal(await p.$$eval('.dia', (d) => d.length), 0); assert.match(await p.evaluate(() => document.activeElement.textContent), /Verhuisd/);
  await tikTegel(p, 1); assert.equal((await beeld(p)).scherm, 'ezel'); await p.klaar();
});
