// Elk scenario uit de SRS heeft een test. Handmatige scenario's staan hier met reden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const HANDMATIG = ['S-315']; // de PO beoordeelt op de telefoon hoe soepel het voelt
test('elk scenario heeft een test', () => {
  // De domein-SRS, plus elke delta-SRS die nog niet is overgedragen.
  const delta = readdirSync('docs/features', { recursive: true }).filter((f) => f.endsWith('delta-srs.md')).map((f) => readFileSync(`docs/features/${f}`, 'utf8')).filter((t) => !/^Overgedragen op/m.test(t));
  const srs = [readFileSync('docs/domein/srs.md', 'utf8'), ...delta].join('\n');
  const namen = readdirSync('tests', { recursive: true }).filter((f) => f.endsWith('.test.mjs')).flatMap((f) => [...readFileSync(`tests/${f}`, 'utf8').matchAll(/test\('([^']*)'/g)].map((m) => m[1])).join(' ');
  assert.deepEqual([...srs.matchAll(/^\| (S-\d{3}) /gm)].map((m) => m[1]).filter((s) => !HANDMATIG.includes(s) && !namen.includes(s)), []);
});
