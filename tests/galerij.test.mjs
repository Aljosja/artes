import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groepen } from '../app/js/groepen.js';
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
