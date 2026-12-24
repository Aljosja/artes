import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groepen, groepeer } from '../app/js/groepen.js';
import { jaren } from '../app/js/tijdlijn.js';
import { maakLink, leesLink } from '../app/js/bezoeklink.js';
import { geldigeDatum, datumTekst } from '../app/js/bezoeken.js';

const c = { bezoeken: { a: { geziensIn: 'M' }, b: { geziensIn: 'M' }, c: {} }, werken: [{ id: '1', bezoeken: ['a', 'b'] }, { id: '2', bezoeken: ['b'] }, { id: '3', bezoeken: ['c'] }] };
const kort = (g) => g.map((x) => [x.datum, x.werken.map((w) => w.id).join('')]);

test('S-201 S-202 S-209 groepen per bezoek, nieuwste eerst, zonder datum onderaan', () => {
  assert.deepEqual(kort(groepen(c, { a: '2001', b: '2001-05-02' })), [['2001-05-02', '12'], ['2001', '1'], [undefined, '3']]);
  assert.deepEqual(kort(groepen(c, { a: '2001-01-01', b: '2001-01-01' })), [['2001-01-01', '12'], [undefined, '3']]);
  assert.deepEqual(kort(groepen(c, {})), [[undefined, '123']]);
});
test('S-212 S-213 de bezoeklink werkt heen en terug en keurt schade af', () => {
  const d = { 'km-1': '2001-02-03', 'km-2': '2000-05' }, l = maakLink(d), hash = l.slice(l.indexOf('#'));
  assert.ok(l.startsWith('https://aljosja.github.io/artes/#')); assert.deepEqual(leesLink(hash), d);
  assert.deepEqual(leesLink(encodeURI(hash).replace('~', '%7E')), d);
  for (let n = 9; n < hash.length; n++) assert.equal(leesLink(hash.slice(0, n)), false, hash.slice(0, n));
  assert.equal(leesLink(hash.replace('2001', '2002')), false); assert.equal(leesLink('#werk/x'), null); assert.equal(leesLink(''), null);
});
test('datums', () => {
  for (const d of ['2001', '2001-02', '2000-02-29']) assert.ok(geldigeDatum(d), d);
  for (const d of ['2001-02-29', '2001-13', '01-02-2001', '', undefined]) assert.ok(!geldigeDatum(d), String(d));
  assert.equal(datumTekst('2001-02-03'), '3 februari 2001'); assert.equal(datumTekst('2001-05'), 'mei 2001');
});

const G = { bezoeken: { a: { geziensIn: 'M' }, b: { geziensIn: 'M' }, c: { geziensIn: 'N' }, d: {} }, werken: [
  { id: '1', bezoeken: ['a', 'b'], eigenaar: 'E', kunstenaar: { naam: 'Piet', geboren: 1850, overleden: 1900 }, datering: { jaar: 1888 } },
  { id: '2', bezoeken: ['c', 'a'], kunstenaar: { naam: 'Piet' }, medekunstenaars: [{ naam: 'Anna', geboren: 1840 }], datering: { jaar: 1601 } },
  { id: '3', bezoeken: ['d'], datering: { jaar: -40 } }, { id: '4', bezoeken: ['c'], kunstenaar: { naam: 'Zed' }, datering: { jaar: 1600 } }, { id: '5', bezoeken: ['b'], kunstenaar: { naam: 'Zed' } }, { id: '6', bezoeken: ['b'], kunstenaar: { naam: 'Zed' }, datering: { jaar: 1900 } }] };
const namen = (op, datums = {}) => groepeer(G, datums, op).map((g) => [g.naam, g.werken.map((w) => w.id).join('')]);
test('S-952 S-953 op kunstenaar: meeste werken eerst, oudste werk eerst, elke maker, onbekend onderaan', () => {
  assert.deepEqual(namen('kunstenaar'), [['Zed', '465'], ['Piet', '21'], ['Anna', '2'], ['Kunstenaar onbekend', '3']]);
  assert.deepEqual(groepeer(G, {}, 'kunstenaar').map((g) => g.sub), ['', '1850–1900', 'geboren in 1840', '']);
});
test('S-954 op museum: gezien in telt, elk werk één keer, laatste bezoek eerst', () => {
  assert.deepEqual(namen('museum', { a: '2001', b: '2003', c: '2002' }), [['M', '1562'], ['N', '24'], ['Museum onbekend', '3']]);
});
test('S-955 op tijdlijn: oudste eerst, de eeuwgrens klopt', () => {
  assert.deepEqual(namen('tijdlijn'), [['1e eeuw v.Chr.', '3'], ['16e eeuw', '4'], ['17e eeuw', '2'], ['19e eeuw', '16'], ['Jaar onbekend', '5']]);
  assert.deepEqual(groepeer(G, {}, 'tijdlijn').map((g) => g.sub), ['100–1 v.Chr.', '1501–1600', '1601–1700', '1801–1900', '']);
});
test('S-962 S-966 de jaren op de tijdlijn', () => {
  const w = (tekst, jaar) => ({ datering: { tekst, jaar } }), kort = (l) => jaren(l).map((j) => [j.naam, j.werken.length, j.gat]);
  assert.deepEqual(kort([w('40 v.Chr.', -40), w('2e eeuw', 101), w('1888-1890', 1888), w('mei 1888', 1888), w('1897', 1897), w('1907', 1907), {}, { datering: {} }]), [['40 v.Chr.', 1, undefined], ['2e eeuw', 1, 141], ['1888', 2, 1787], ['1897', 1, undefined], ['1907', 1, 10], ['', 2, undefined]]);
});
