import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pasToe, corrigeerWerk, corrigeerBezoek, zetTwijfel, jaarUit } from '../app/js/correcties.js';
import { maakBackup, leesBackup, voegSamen } from '../app/js/backup.js';
import { vraagOver } from '../app/js/vraag.js';
import { verwerk, corrigeer, corrigeerMuseum, verwijder } from '../verwerken/samenvoegen.mjs';
import { keur } from '../verwerken/controle.mjs';
import { leeg, levering, bronVan, foto } from './hulp.mjs';

const nieuw = (o = {}) => ({ favorieten: [], notities: {}, datums: {}, ...o });
const basis = (o) => verwerk(leeg(), levering([foto(o)])).collectie;
const een = (c, p) => pasToe(c, p).werken[0];
const met = (c, velden, p = nieuw()) => { corrigeerWerk(p, c.werken[0], velden); return p; };

test('S-605 een levering die een leeg gegeven aanvult, laat de correctie staan', () => {
  const c = basis({ gevonden: bronVan({ afmetingen: null }) }), p = met(c, { afmetingen: '10 × 20 cm' });
  const later = verwerk(c, levering([foto()])).collectie; assert.equal(later.werken[0].afmetingen, '72 × 92 cm');
  assert.equal(een(later, p).afmetingen, '10 × 20 cm');
});
test('S-606 de laatste correctie geldt, ook als de chat de oude waarde teruggeeft', () => {
  const c = basis(), p = met(c, { datering: '1900', eigenaar: 'Iemand' });
  assert.equal(een(c, p).datering.tekst, '1900');
  let later = corrigeer(c, c.werken[0].id, { datering: { tekst: 'mei 1901', jaar: 1901 } });
  assert.equal(een(later, p).datering.tekst, 'mei 1901'); assert.equal(een(later, p).eigenaar, 'Iemand', 'andere correcties blijven');
  later = corrigeer(later, c.werken[0].id, { eigenaar: c.werken[0].eigenaar }); assert.equal(een(later, p).eigenaar, c.werken[0].eigenaar);
  corrigeerWerk(p, later.werken[0], { datering: '1902' }); assert.equal(een(later, p).datering.tekst, '1902', 'daarna geldt de app weer');
});
test('S-606 ook voor gezien in, en de controle laat de telling toe', () => {
  const c = basis(), id = c.werken[0].bezoeken[0], p = nieuw(); corrigeerBezoek(p, c, id, { geziensIn: 'Fout Museum' });
  assert.equal(pasToe(c, p).bezoeken[id].geziensIn, 'Fout Museum');
  const later = corrigeerMuseum(c, id, 'Goed Museum'); assert.equal(pasToe(later, p).bezoeken[id].geziensIn, 'Goed Museum');
  const oordeel = (x) => keur('data/collectie.json', Buffer.from(JSON.stringify(x)));
  assert.deepEqual(oordeel(later), []); later.bezoeken[id].correctieTelling = 20010203; assert.notDeepEqual(oordeel(later), []);
});
test('S-617 leeggemaakt blijft leeg, ook na een levering', () => {
  const c = basis(), p = met(c, { techniek: '', titel: '' }); const w = een(verwerk(c, levering([foto()])).collectie, p);
  assert.equal(w.techniek, undefined); assert.equal(w.titel, undefined); assert.equal(vraagOver(w), null);
});
test('S-620 correcties komen terug met het werk, en de chat gaat daarna nog steeds voor', () => {
  let c = basis(); const { id } = c.werken[0]; c = corrigeer(c, id, { titel: 'Uit de chat' });
  const p = met(c, { titel: 'Mijn titel' }), weg = verwijder(c, id); assert.deepEqual(pasToe(weg, p).werken, []);
  const terug = verwerk(weg, levering([foto()])).collectie; assert.equal(een(terug, p).titel, 'Mijn titel');
  assert.equal(een(corrigeer(terug, id, { titel: 'Nieuw' }), p).titel, 'Nieuw');
});
test('S-616 een andere kunstenaar heeft geen levensjaren, dezelfde naam weer wel', () => {
  const c = basis(), p = met(c, { kunstenaar: 'Iemand' }); assert.deepEqual(een(c, p).kunstenaar, { naam: 'Iemand' });
  corrigeerWerk(p, c.werken[0], { kunstenaar: 'Vincent van Gogh' }); assert.equal(een(c, p).kunstenaar.geboren, 1853);
});
test('S-624 het eerste jaartal uit de datering', () => {
  const c = basis(); assert.match(vraagOver(een(c, met(c, { datering: '1888-1890' }))), /\(1888\)/);
  assert.doesNotMatch(vraagOver(een(c, met(c, { datering: 'onbekend' }))), /\(\d{4}\)/);
  assert.equal(jaarUit('12345, circa 1650'), 1650);
});
test('S-604 de oude titel wordt een alternatieve titel', () => {
  const c = basis(), oud = c.werken[0].titel, p = met(c, { titel: 'The Ravine' }); let w = een(c, p);
  assert.equal(w.titel, 'The Ravine'); assert.deepEqual(w.alternatieveTitels, [oud]);
  corrigeerWerk(p, c.werken[0], { titel: 'Kloof' }); w = een(c, p); assert.deepEqual(w.alternatieveTitels, [oud, 'The Ravine']);
  assert.equal(c.werken[0].titel, oud, 'de collectiedata zelf verandert niet');
});
test('S-607 S-619 bevestigen en terug naar nakijken met de oude reden', () => {
  const c = basis({ gevonden: null, afbeelding: null }), p = nieuw(), { id, status } = c.werken[0]; assert.equal(status.waarde, 'nakijken');
  zetTwijfel(p, id, false); assert.deepEqual(een(c, p).status, { waarde: 'bevestigd', reden: 'Door de PO' });
  zetTwijfel(p, id, true); assert.deepEqual(een(c, p).status, status);
});
const vol = () => { const c = basis(), p = met(c, { titel: 'Mijn titel', techniek: '' }, nieuw({ datums: { a: '' } })); corrigeerBezoek(p, c, c.werken[0].bezoeken[0], { geziensIn: 'Mijn Museum' }); zetTwijfel(p, c.werken[0].id, false); return p; };
test('S-609 een back-up zet correcties terug', () => assert.deepEqual(voegSamen(nieuw(), leesBackup(maakBackup(vol()))), vol()));
test('S-610 een back-up zonder correcties blijft bruikbaar', () => {
  const oud = JSON.stringify({ app: 'mijn-museum', versie: 1, favorieten: ['x'], notities: {}, datums: { a: '2001' } });
  const r = voegSamen(vol(), leesBackup(oud)); assert.deepEqual(r.correcties, vol().correcties); assert.deepEqual(r.favorieten, ['x']); assert.equal(r.datums.a, '', 'een leeggemaakte datum blijft leeg');
});
test('S-614 bij verschil blijft de correctie op het toestel, per gegeven', () => {
  const c = basis(), hier = met(c, { titel: 'Hier' }), daar = met(c, { titel: 'Daar', eigenaar: 'Iemand' }), { id } = c.werken[0]; zetTwijfel(hier, id, true); zetTwijfel(daar, id, false);
  const r = voegSamen(hier, leesBackup(maakBackup(daar))).correcties.werken[id];
  assert.equal(r.titel.nu, 'Hier'); assert.equal(r.eigenaar.nu, 'Iemand'); assert.equal(r.bevestigd, false);
});
test('S-405 een back-up met beschadigde correcties verandert niets', () => {
  const g = JSON.parse(maakBackup(vol()));
  for (const x of [1, null, [], {}, { werken: {} }, { werken: { a: 1 }, bezoeken: {} }, { werken: { a: { titel: 'x' } }, bezoeken: {} }, { werken: { a: { titel: { nu: 1, telling: 0 } } }, bezoeken: {} }, { werken: { a: { status: { nu: 'x', telling: 0 } } }, bezoeken: {} }, { werken: { a: { bevestigd: 'ja' } }, bezoeken: {} }, { werken: {}, bezoeken: { a: { nu: 'x' } } }]) assert.equal(leesBackup(JSON.stringify({ ...g, correcties: x })), null, JSON.stringify(x));
});
