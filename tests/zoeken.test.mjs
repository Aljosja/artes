import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoek, bijna } from '../app/js/zoeken.js';
import { collectie } from './e2e/collectie.mjs';

const w = collectie().werken, ids = (q, o) => zoek(w, q, o).map((x) => x.id);
test('S-501 accent en tikfout', () => { for (const q of ['cafeteras', 'CAFÉTERRAS', 'cafetreras', 'caf', 'cafeterras nacht']) assert.equal(ids(q)[0], 'cafe', q); });
test('S-502 E-502 alle velden', () => {
  assert.deepEqual(ids('cipres', { notities: { landweg: 'Die hoge cipres!' } }), ['landweg']);
  assert.deepEqual(ids('drempel'), ['oude-man']); assert.equal(ids('gogh').length, 6); assert.equal(ids('olieverf').length, 6); assert.deepEqual(ids('iemand'), ['modern']);
  assert.deepEqual(ids('stedelijk', { geziensIn: (x) => (x.id === 'cafe' ? ['Stedelijk Museum'] : []) }), ['cafe']);
});
test('S-503 S-505', () => { assert.deepEqual(ids('zonsondergang').sort(), ['dennen', 'knotwilgen']); assert.deepEqual(ids('Rembrandt'), []); assert.deepEqual(ids(' ! '), []); });
test('E-503 tikfout pas vanaf vier letters, exact bovenaan', () => {
  assert.deepEqual(ids('vas'), []); assert.deepEqual(ids('vaaas'), ['zonder-maker']);
  assert.deepEqual(zoek([{ id: 1, titel: 'De kaart' }, { id: 2, titel: 'De paard' }, { id: 3, titel: 'Een kaarten' }, { id: 4, titel: 'De paart' }], 'paart').map((x) => x.id), [4, 1, 2, 3]);
  for (const [a, b, u] of [['maan', 'maan', true], ['maan', 'mana', true], ['maan', 'man', true], ['maan', 'maand', true], ['maan', 'maar', true], ['maan', 'boon', false], ['maan', 'mn', false]]) assert.equal(bijna(a, b), u, a + b);
});
