import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vraagOver, claudeLink } from '../app/js/vraag.js';
import { zoomOp, binnen, RUST } from '../app/js/zoom.js';

const vg = { naam: 'Vincent van Gogh' };
test('S-309 S-310 S-314 de vraag aan Claude', () => {
  const v = vraagOver({ titel: 'Caféterras bij nacht', kunstenaar: vg, datering: { jaar: 1888 }, bezoeken: ['geheim-1'], notitie: 'geheim' });
  assert.equal(v, 'Vertel me meer over *Caféterras bij nacht* van Vincent van Gogh (1888). Mijn vraag: ');
  assert.equal(decodeURIComponent(claudeLink(v).split('?q=')[1]), v);
  assert.equal(vraagOver({ titel: 'Vaas' }), 'Vertel me meer over *Vaas*. Mijn vraag: ');
  assert.equal(vraagOver({ titel: 'Vaas', datering: { jaar: 1888 } }), 'Vertel me meer over *Vaas* (1888). Mijn vraag: ');
  assert.equal(vraagOver({ kunstenaar: vg }), null);
});
test('S-303 S-304 zoomen houdt het punt vast en het werk in beeld', () => {
  const k = { x: 20, y: 100, b: 350, h: 440 }, s = { b: 390, h: 760 }, p = { x: 200, y: 300 }, z = zoomOp(RUST, k, p, 3);
  assert.ok(Math.abs(k.x + z.x + (p.x - k.x) * 3 - p.x) < 1e-9);
  const w = binnen({ s: 3, x: 900, y: -9000 }, k, s);
  assert.equal(k.x + w.x, 0); assert.equal(k.y + w.y + k.h * 3, s.h);
  assert.equal(binnen({ s: 0.9, x: 5, y: 5 }, k, s), RUST);
});
