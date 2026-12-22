// Elk scenario uit de delta-SRS heeft een test. Handmatige scenario's staan hier met reden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const HANDMATIG = ['S-315']; // de PO beoordeelt op de telefoon hoe soepel het voelt
test('elk scenario heeft een test', () => {
  const srs = readFileSync('docs/features/2026-12-mvp/delta-srs.md', 'utf8');
  const namen = readdirSync('tests', { recursive: true }).filter((f) => f.endsWith('.test.mjs')).flatMap((f) => [...readFileSync(`tests/${f}`, 'utf8').matchAll(/test\('([^']*)'/g)].map((m) => m[1])).join(' ');
  assert.deepEqual([...srs.matchAll(/^\| (S-\d{3}) /gm)].map((m) => m[1]).filter((s) => !HANDMATIG.includes(s) && !namen.includes(s)), []);
});
