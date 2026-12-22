import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maakBackup, leesBackup, voegSamen } from '../app/js/backup.js';

const leeg = { favorieten: [], notities: {}, datums: {} }, vol = { favorieten: ['a', 'b'], notities: { a: 'Mooi' }, datums: { 'm-1': '2001-02-03' } };
test('S-404 back-up op een leeg toestel zet alles terug', () => assert.deepEqual(voegSamen(leeg, leesBackup(maakBackup(vol))), vol));
test('S-408 S-410 notities onder elkaar, nooit dubbel', () => {
  const een = voegSamen({ ...leeg, notities: { a: 'Eigen' }, favorieten: ['c'] }, vol);
  assert.equal(een.notities.a, 'Eigen\n\nMooi'); assert.deepEqual(een.favorieten, ['c', 'a', 'b']); assert.deepEqual(voegSamen(een, vol), een);
  assert.equal(voegSamen(vol, een).notities.a, 'Eigen\n\nMooi', 'de langere tekst die alles bevat');
});
test('B-041 een datum op het toestel blijft staan', () => assert.equal(voegSamen({ ...leeg, datums: { 'm-1': '2002' } }, vol).datums['m-1'], '2002'));
test('S-405 verkeerde of beschadigde bestanden', () => {
  const g = JSON.parse(maakBackup(vol));
  for (const x of ['', '{', '[]', 'null', '{}', maakBackup(vol).slice(0, -5), ...[{ app: 'x' }, { versie: 2 }, { favorieten: 'a' }, { favorieten: [1] }, { notities: { a: 1 } }, { notities: [] }, { datums: { a: 'gisteren' } }, { datums: null }].map((f) => JSON.stringify({ ...g, ...f }))]) assert.equal(leesBackup(x), null, x);
});
