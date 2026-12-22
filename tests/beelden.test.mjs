import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { maakUitsnede, metVlak } from '../verwerken/uitknippen.mjs';
import { wikidata } from '../verwerken/bronnen.mjs';
import { jaarTekst } from '../app/js/tekst.js';
import { vraagOver } from '../app/js/vraag.js';

test('S-809 alleen het beeld blijft over, met de plek van de voet', async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="800"><rect x="100" y="80" width="200" height="560" fill="#ddd"/><rect x="150" y="640" width="100" height="80" fill="#ccc"/><rect x="370" y="20" width="12" height="90" fill="#a00"/></svg>';
  const { uitsnede: u, bestand } = await maakUitsnede(await sharp(Buffer.from(svg)).png().toBuffer());
  const bij = (a, b) => assert.ok(Math.abs(a - b) < 0.012, `${a} ${b}`);
  bij(u.x, 0.25); bij(u.y, 0.1); bij(u.b, 0.5); bij(u.h, 0.8); bij(u.voet[0], 0.25); bij(u.voet[1], 0.75); assert.equal(u.buste, undefined);
  const m = await sharp(bestand).metadata(); assert.equal(m.format, 'webp'); assert.ok(m.hasAlpha); assert.equal(m.exif, undefined);
  const kort = await maakUitsnede(await sharp(Buffer.from(svg)).png().toBuffer(), { onder: 0.5, buste: true }); bij(kort.uitsnede.h, 0.4); assert.equal(kort.uitsnede.buste, true);
  await assert.rejects(maakUitsnede(await sharp({ create: { width: 50, height: 50, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer()), /geen beeld/i);
});
test('S-809 een weggevallen voetstuk komt terug, zonder de rest van de achtergrond', async () => {
  const plaat = (binnen) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="400">${binnen}</svg>`)).png().toBuffer();
  const beeld = '<rect x="80" y="40" width="40" height="280" fill="#ddd"/>';
  const { uitsnede: u } = await maakUitsnede(await metVlak(await plaat(beeld), await plaat(`<rect width="200" height="400" fill="#345"/>${beeld}`), [[0.25, 0.8], [0.75, 0.8], [0.75, 0.9], [0.25, 0.9]]));
  for (const [a, b] of [[u.x, 0.25], [u.b, 0.5], [u.h, 0.8], [u.voet[0], 0], [u.voet[1], 1]]) assert.ok(Math.abs(a - b) < 0.012, `${a} ${b}`);
});
const uitBron = async (o) => (await wikidata(['Q9'], async () => ({ json: async () => ({ results: { bindings: [Object.fromEntries(Object.entries({ i: 'http://www.wikidata.org/entity/Q9', nl: 'Beeld', ...o }).map(([k, value]) => [k, { value }]))] } }) }))).Q9;
test('S-811 oude dateringen zijn leesbaar', async () => {
  const d = async (dt, dp) => (await uitBron({ dt, dp })).datering;
  // Wikidata telt met een jaar nul: -0039 is 40 v.Chr.
  assert.deepEqual(await d('-0039-01-01T00:00:00Z', '9'), { tekst: '40 v.Chr.', jaar: -40 });
  assert.deepEqual(await d('0101-01-01T00:00:00Z', '7'), { tekst: '2e eeuw', jaar: 101 }); assert.deepEqual(await d('0200-01-01T00:00:00Z', '7'), { tekst: '2e eeuw', jaar: 101 });
  assert.deepEqual(await d('-0149-01-01T00:00:00Z', '7'), { tekst: '2e eeuw v.Chr.', jaar: -200 });
  assert.deepEqual(await d('0020-01-01T00:00:00Z', '9'), { tekst: '20 n.Chr.', jaar: 20 }); assert.deepEqual(await d('1889-12-01T00:00:00Z', '10'), { tekst: 'december 1889', jaar: 1889 }); assert.deepEqual(await d('1880-01-01T00:00:00Z', '8'), { tekst: 'omstreeks 1880', jaar: 1880 });
  assert.equal(jaarTekst(-40), '40 v.Chr.'); assert.equal(jaarTekst(1889), '1889');
  assert.match(vraagOver({ titel: 'Beeld', datering: { jaar: -40 } }), /\(40 v\.Chr\.\)/); assert.match(vraagOver({ titel: 'Beeld', datering: { tekst: '2e eeuw', jaar: 101 } }), /\(2e eeuw\)/);
});
test('E-805 Wikidata zegt of het een beeld is; een onbekende maker is geen naam', async () => {
  assert.equal((await uitBron({ beeld: 'true' })).soort, 'beeld'); assert.equal((await uitBron({ beeld: 'false' })).soort, undefined);
  const maker = async (o) => (await uitBron({ k: 'http://www.wikidata.org/entity/Q1', kn: 'Leochares', ...o })).kunstenaar;
  assert.equal((await maker({ dood: '-0400-01-01T00:00:00Z', doodp: '7' })).overleden, null); assert.equal((await maker({ dood: '1890-07-29T00:00:00Z', doodp: '11' })).overleden, 1890);
  assert.equal((await uitBron({ k: 'http://www.wikidata.org/.well-known/genid/abc' })).kunstenaar, undefined);
  assert.equal((await uitBron({ h: '2.08', b: '0.655' })).afmetingen, '208 × 65,5 cm'); assert.equal((await uitBron({ h: '2.08' })).afmetingen, 'hoogte 208 cm');
});
