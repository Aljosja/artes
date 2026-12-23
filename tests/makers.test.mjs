import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verwerk, corrigeer } from '../verwerken/samenvoegen.mjs';
import { rapport } from '../verwerken/rapport.mjs';
import { wikidata } from '../verwerken/bronnen.mjs';
import { vraagOver } from '../app/js/vraag.js';
import { makersTekst } from '../app/js/tekst.js';
import { zoek } from '../app/js/zoeken.js';
import { pasToe, corrigeerWerk, waarde } from '../app/js/correcties.js';
import { leeg, levering, bronVan, bordje, foto } from './hulp.mjs';

const A = { naam: 'Agesander', q: 'Q983432' }, B = { naam: 'Athanadoros', q: 'Q182235' }, C = { naam: 'Polydoros', q: 'Q2102799' };
const eigen = { soort: 'eigen', komtOvereen: true, foto: 'x', hoeken: [] };
const drie = (o = {}, b = null) => { const r = verwerk(leeg(), levering([foto({ bordje: b, afbeelding: eigen, gevonden: bronVan({ titelNl: 'Laocoöngroep', titels: [], kunstenaar: A, medekunstenaars: [B, C], datering: { tekst: '40 v.Chr.', jaar: -40 }, ...o }) })])); return { ...r, werk: r.collectie.werken[0] }; };

test('S-921 alle makers in tekst, vraag, zoeken en rapport', () => {
  const r = drie(), w = r.werk; assert.equal(makersTekst(w), 'Agesander, Athanadoros en Polydoros'); assert.equal(makersTekst({ kunstenaar: A, medekunstenaars: [B] }), 'Agesander en Athanadoros'); assert.equal(makersTekst({}), '');
  assert.match(vraagOver(w), /van Agesander, Athanadoros en Polydoros \(/); assert.match(rapport(r), /Athanadoros en Polydoros/);
  for (const q of ['agesander', 'polydoros']) assert.equal(zoek([w], q).length, 1, q);
});
test('S-921 Wikidata: elke maker één keer, in vaste volgorde, zonder twijfelgevallen', async () => {
  const rij = (k, o = {}) => Object.fromEntries(Object.entries({ i: 'http://www.wikidata.org/entity/Q9', nl: 'Beeld', k: 'http://www.wikidata.org/entity/' + k.q, kn: k.naam, ...o }).map(([n, value]) => [n, { value }]));
  const haal = async (rijen) => (await wikidata(['Q9'], async () => ({ json: async () => ({ results: { bindings: rijen } }) }))).Q9;
  for (const volgorde of [[C, A, B, A], [B, C, A]]) { const w = await haal(volgorde.map((k) => rij(k))); assert.equal(makersTekst(w), 'Agesander, Athanadoros en Polydoros'); }
  assert.equal(makersTekst(await haal([rij(A, { volg: '2' }), rij(C, { volg: '1' })])), 'Polydoros en Agesander');
  assert.equal(makersTekst(await haal([rij(A, { twijfel: 'true' }), rij(C, { twijfel: 'false' })])), 'Polydoros');
  const een = await haal([rij(A)]); assert.equal(een.kunstenaar.naam, 'Agesander'); assert.equal(een.medekunstenaars, undefined);
});
test('S-922 eigen opname: de regel geldt voor alle makers', () => {
  const met = (x, y, jaar) => drie({ kunstenaar: { ...A, ...x }, medekunstenaars: [{ ...B, ...y }], datering: { tekst: String(jaar), jaar } }).werk.afbeelding;
  assert.equal(met({ overleden: 1930 }, { overleden: 1990 }, 1920), undefined); assert.equal(met({ overleden: 1990 }, { overleden: 1930 }, 1920), undefined);
  assert.equal(met({ overleden: 1930 }, {}, 1920), undefined); assert.ok(met({ overleden: 1930 }, { overleden: 1940 }, 1920)); assert.ok(met({}, {}, 1700)); assert.ok(drie().werk.afbeelding);
});
test('S-923 corrigeren gaat over alle makers samen', () => {
  const { collectie } = drie(), w = collectie.werken[0], p = { favorieten: [], notities: {}, datums: {} }; assert.equal(waarde(w, 'kunstenaar'), 'Agesander, Athanadoros en Polydoros');
  corrigeerWerk(p, w, { kunstenaar: 'Hagesandros' }); assert.equal(makersTekst(pasToe(collectie, p).werken[0]), 'Hagesandros');
  corrigeerWerk(p, w, { kunstenaar: 'Agesander, Athanadoros en Polydoros' }); assert.equal(pasToe(collectie, p).werken[0].medekunstenaars.length, 2);
  const chat = corrigeer(collectie, w.id, { kunstenaar: { naam: 'Hagesandros' } }); assert.equal(makersTekst(chat.werken[0]), 'Hagesandros');
  const later = verwerk(chat, levering([foto({ bordje: null, afbeelding: eigen, gevonden: bronVan({ titelNl: 'Laocoöngroep', kunstenaar: A, medekunstenaars: [B, C] }) })])).collectie; assert.equal(makersTekst(later.werken[0]), 'Hagesandros');
});
test('S-924 één van de makers op het bordje is genoeg', () => {
  for (const kunstenaar of ['Polydoros', 'Agesander en Polydoros', 'Athanadoros, Agesander']) { const { werk } = drie({}, bordje({ titel: 'Laocoöngroep', kunstenaar })); assert.equal(werk.status.waarde, 'bevestigd', kunstenaar); assert.equal(makersTekst(werk), 'Agesander, Athanadoros en Polydoros'); }
  assert.equal(drie({}, bordje({ titel: 'Laocoöngroep', kunstenaar: 'Leochares' })).werk.status.waarde, 'nakijken');
});
