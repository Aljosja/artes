import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stap } from '../app/js/veer.js';
import { rek } from '../app/js/zoom.js';
import { aantalKolommen } from '../app/js/raster.js';

const loop = (hz, demp, v = 0) => { let p = { x: 0, v }, top = 0; for (let t = 0; t < 1; t += 1 / hz) { p = stap(p.x, p.v, 100, 1 / hz, 17, demp); top = Math.max(top, p.x); } return { ...p, top }; };
test('E-703 een veer komt op zijn doel, gelijk bij elke beeldsnelheid', () => {
  for (const d of [0.85, 1]) for (const hz of [30, 60, 120]) assert.ok(Math.abs(loop(hz, d).x - 100) < 0.1, `${d} ${hz}`);
  assert.ok(loop(60, 1).top <= 100.001); assert.ok(loop(60, 0.85).top < 103);
  const a = stap(0, 500, 100, 0.032, 17, 0.85), h = stap(0, 500, 100, 0.016, 17, 0.85), b = stap(h.x, h.v, 100, 0.016, 17, 0.85); assert.ok(Math.abs(a.x - b.x) < 1e-6);
});
test('E-703 voorbij de rand gaat slepen steeds zwaarder', () => {
  const k = { x: 0, y: 0, b: 400, h: 400 }, s = { b: 400, h: 400 };
  assert.deepEqual(rek({ s: 2, x: -100, y: -50 }, k, s), { s: 2, x: -100, y: -50 });
  const r = rek({ s: 2, x: 100, y: -50 }, k, s); assert.ok(r.x > 0 && r.x < 60); assert.equal(r.y, -50);
});
test('E-704 aantal kolommen per breedte en stand', () => {
  assert.deepEqual([-9, -1, 0, 1, 2, 9].map((x) => aantalKolommen(390, x)), [1, 1, 2, 3, 4, 4]);
  assert.equal(aantalKolommen(800, 0), 3); assert.equal(aantalKolommen(1200, 0), 4); assert.equal(aantalKolommen(390, NaN), 2);
});
