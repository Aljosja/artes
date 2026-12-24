import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { collectie, maakData, bouw, server, telefoon, sluitBrowser, veeg, tik, dubbeltik, tikTegel, terug, beeld, swKlaar } from './hulp.mjs';

/** Een los blok als GLB, 1 breed, 2 hoog en 0,5 diep. */
function blok() {
  const p = [], n = [], i = [];
  for (const [as, zin] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const u = (as + 1) % 3, v = (as + 2) % 3, van = p.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], m = [0, 0, 0]; q[as] = zin; q[u] = a; q[v] = b; m[as] = zin; p.push(q[0] * 0.5, q[1], q[2] * 0.25); n.push(...m); }
    i.push(...(zin > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => k + van));
  }
  const bin = Buffer.concat([Buffer.from(new Float32Array([...p, ...n]).buffer), Buffer.from(new Uint16Array(i).buffer)]);
  const json = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.7, 0.3, 0.2, 1] } }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }], buffers: [{ byteLength: bin.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 288 }, { buffer: 0, byteOffset: 288, byteLength: 288 }, { buffer: 0, byteOffset: 576, byteLength: 72 }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 24, type: 'VEC3', min: [-0.5, -1, -0.25], max: [0.5, 1, 0.25] }, { bufferView: 1, componentType: 5126, count: 24, type: 'VEC3' }, { bufferView: 2, componentType: 5123, count: 36, type: 'SCALAR' }] });
  const j = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4)), deel = (b, t) => { const k = Buffer.alloc(8); k.writeUInt32LE(b.length, 0); k.write(t, 4, 'latin1'); return Buffer.concat([k, b]); };
  const kop = Buffer.alloc(12), rest = Buffer.concat([deel(j, 'JSON'), deel(bin, 'BIN\0')]); kop.write('glTF'); kop.writeUInt32LE(2, 4); kop.writeUInt32LE(12 + rest.length, 8);
  return Buffer.concat([kop, rest]);
}
const GLB = { name: 'blok.glb', mimeType: 'application/octet-stream', buffer: blok() };

let s;
const data = () => {
  const c = collectie(), [a, b] = c.werken;
  c.werken = [{ id: 'nacht', titel: 'Beeld zonder afbeelding', soort: 'beeld', kunstenaar: a.kunstenaar, datering: { tekst: '1880', jaar: 1880 }, status: a.status, bezoeken: ['km-1'] },
    { ...a, id: 'met', titel: 'Beeld met afbeelding', soort: 'beeld', datering: { tekst: '1881', jaar: 1881 }, bezoeken: ['km-1'] }, { ...b, bezoeken: ['km-1'] }];
  return c;
};
before(async () => { s = await server(bouw(await maakData(data()))); });
after(sluitBrowser);

const wacht = (p, ms = 500) => p.waitForTimeout(ms);
const stand = (p) => p.evaluate(() => { const d = document.querySelectorAll('.dia')[1], l = d.querySelector('.los')?.getBoundingClientRect(), h = document.getElementById('driedee'); return { titel: d.werk.titel, opstelling: d.dataset.opstelling, los: l && { x: l.x, y: l.y, b: l.width, h: l.height, o: l.bottom }, top: d.kader.sokkel?.top, draait: h.classList.contains('klaar'), hoek: Number(h.dataset.hoek) }; });
const melding = (p, t) => p.waitForFunction((x) => document.getElementById('melding').textContent.includes(x), t);
async function kies(p, n, bestand = GLB, tekst = 'opgeslagen') {
  await tikTegel(p, n); await p.tap('#naar-info'); await wacht(p); await p.setInputFiles('#model-bestand', bestand); await melding(p, tekst);
}
const draait = (p) => p.waitForSelector('#driedee.klaar');

test('S-941 een 3D-model kiezen zet het beeld op de sokkel en in de galerij', async () => {
  const p = await telefoon(s.url); assert.equal(await p.$('.tegel[data-n="0"] img'), null); await kies(p, 0);
  assert.equal(await p.textContent('#model-kies'), 'Vervangen'); await terug(p); await wacht(p);
  const t = await stand(p); assert.equal(t.opstelling, 'sokkel'); assert.ok(Math.abs(t.los.o - t.top) < 6, JSON.stringify(t)); assert.ok(Math.abs(t.los.h / t.los.b - 2) < 0.15, JSON.stringify(t)); assert.ok(t.los.x >= 0 && t.los.x + t.los.b <= 390);
  await terug(p); await wacht(p); assert.match(await p.getAttribute('.tegel[data-n="0"] img', 'src'), /^blob:/); await p.klaar();
});
test('S-942 bij een schilderij staat niets over een 3D-model', async () => {
  const p = await telefoon(s.url); await tikTegel(p, 2); await p.tap('#naar-info'); await wacht(p); assert.doesNotMatch(await p.textContent('#info'), /3D/); await p.klaar();
});
test('S-943 tikken, draaien en terug naar de sokkel', async () => {
  const p = await telefoon(s.url); await kies(p, 0); await terug(p); await wacht(p); const a = await stand(p);
  await tik(p, 195, a.los.y + a.los.h / 2); await draait(p); assert.equal((await beeld(p)).scherm, 'vol'); assert.equal((await stand(p)).hoek, 0);
  await veeg.links(p); const b = await stand(p); assert.ok(Math.abs(b.hoek) > 20, JSON.stringify(b)); assert.equal(b.titel, a.titel);
  await dubbeltik(p, 195, 400); assert.ok(Math.abs((await stand(p)).hoek) < 2);
  await terug(p); await p.waitForSelector('#viewer.open:not(.vol)'); await wacht(p); const c = await stand(p); assert.equal((await beeld(p)).scherm, 'ezel'); assert.equal(c.draait, false); assert.ok(Math.abs(c.los.o - a.los.o) < 1);
  await terug(p); await p.waitForSelector('#viewer:not(.open)', { state: 'attached' }); await p.klaar();
});
test('S-944 het model staat niet in de back-up en info zegt dat', async () => {
  const p = await telefoon(s.url), voor = s.verzoeken.length; await kies(p, 0); assert.match(await p.textContent('#info'), /alleen op dit toestel en niet in de back-up/); await terug(p); await terug(p); await wacht(p);
  const [d] = await Promise.all([p.waitForEvent('download'), p.tap('#exporteer')]); const b = await (await d.createReadStream()).toArray(); assert.doesNotMatch(Buffer.concat(b).toString(), /model|blob|glTF/i);
  assert.ok(s.verzoeken.slice(voor).every((u) => !/glb|model\b/i.test(u))); await p.klaar();
});
test('S-945 een verkeerd of kapot bestand verandert niets', async () => {
  const p = await telefoon(s.url); await kies(p, 0, { ...GLB, buffer: Buffer.from('geen model') }, 'geen 3D-model');
  await p.setInputFiles('#model-bestand', { ...GLB, buffer: GLB.buffer.subarray(0, 200) }); await melding(p, 'niet te openen'); assert.equal(await p.textContent('#model-kies'), '3D-model kiezen');
  await terug(p); await wacht(p); assert.equal((await stand(p)).opstelling, 'wand'); await p.klaar();
});
test('S-946 het model is er na opnieuw openen nog, ook zonder internet', async () => {
  const p = await telefoon(s.url); await swKlaar(p); await kies(p, 0); await p.context().setOffline(true); await p.goto(s.url); await p.waitForSelector('.tegel[data-n="0"] img');
  await tikTegel(p, 0); await wacht(p); const t = await stand(p); assert.equal(t.opstelling, 'sokkel'); await tik(p, 195, t.los.y + t.los.h / 2); await draait(p); await p.context().setOffline(false); await p.klaar();
});
test('S-947 na verwijderen is de eigen afbeelding terug', async () => {
  const p = await telefoon(s.url); await kies(p, 1); assert.match(await p.textContent('#info .bron'), /eigen 3D-model/); await p.tap('#model-weg'); await wacht(p); await p.tap('#nee'); await wacht(p); assert.equal(await p.textContent('#model-kies'), 'Vervangen');
  await p.tap('#model-weg'); await wacht(p); await p.tap('#ja'); await melding(p, 'verwijderd'); assert.match(await p.textContent('#info .bron'), /Vincent van Gogh/); await terug(p); await wacht(p); assert.equal((await stand(p)).opstelling, 'wand');
  await terug(p); await wacht(p); assert.match(await p.getAttribute('.tegel[data-n="1"] img', 'src'), /webp$/); await p.klaar();
});
test('S-948 op de sokkel swipen gaat naar het volgende werk, en volledig scherm sluit het model af', async () => {
  const p = await telefoon(s.url); await kies(p, 1); await terug(p); await wacht(p); await veeg.links(p); await wacht(p); assert.equal((await stand(p)).opstelling, 'ezel');
  await tik(p); assert.equal((await beeld(p)).scherm, 'vol'); await veeg.rechts(p); await draait(p); assert.equal((await stand(p)).titel, 'Beeld met afbeelding'); await p.keyboard.press('ArrowRight'); await wacht(p); const t = await stand(p); assert.equal(t.draait, false); assert.equal(t.opstelling, 'ezel'); await p.klaar();
});
