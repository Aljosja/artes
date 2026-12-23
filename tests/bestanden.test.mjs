import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { formaten, rechtzetten } from '../verwerken/afbeelding.mjs';
import { maakHaler, commons } from '../verwerken/bronnen.mjs';
import { keur } from '../verwerken/controle.mjs';

const vlak = (w, h, kl = '#3366aa') => sharp({ create: { width: w, height: h, channels: 3, background: kl } });
const metExif = () => vlak(60, 40).withExif({ IFD0: { Make: 'Test' }, IFD3: { GPSLatitudeRef: 'N' } });

test('S-114 drie formaten in WebP, niet vergroot en zonder metadata', async () => {
  const f = await formaten(await vlak(1800, 1200).withExif({ IFD0: { Make: 'Test' } }).jpeg().toBuffer());
  assert.deepEqual(Object.keys(f.bestanden), ['groot', 'middel', 'thumb']);
  const m = await sharp(f.bestanden.groot).metadata();
  assert.equal(m.format, 'webp'); assert.equal(m.width, 1800); assert.equal(m.exif, undefined);
  assert.equal(f.breedte, 1800); assert.match(f.kleur, /^#[0-9a-f]{6}$/);
  assert.equal((await sharp((await formaten(await vlak(3000, 4000).png().toBuffer())).bestanden.groot).metadata()).height, 2400);
});
test('S-119 een schuine eigen opname wordt recht en zonder muur', async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#fff"/><polygon points="100,60 320,40 300,260 90,220" fill="#c00000"/></svg>';
  const uit = await rechtzetten(await sharp(Buffer.from(svg)).png().toBuffer(), [[100, 60], [320, 40], [300, 260], [90, 220]]);
  const { data, info } = await sharp(uit).raw().toBuffer({ resolveWithObject: true });
  let wit = 0; for (let i = 0; i < data.length; i += info.channels) if (data[i + 1] > 90) wit++;
  assert.ok(wit / (info.width * info.height) < 0.02, 'nog muur te zien'); assert.ok(info.width > 180 && info.height > 140);
});
test('S-115 bij een 429-fout wachten en opnieuw proberen, één voor één', async () => {
  const wachten = [], kop = []; let n = 0, bezig = 0, top = 0;
  const haal = maakHaler({ pauze: 5, slaap: async (ms) => { wachten.push(ms); }, fetch: async (u, o) => { top = Math.max(top, ++bezig); kop.push(o.headers['User-Agent']); await 0; bezig--; return ++n === 1 ? new Response('', { status: 429, headers: { 'retry-after': '7' } }) : new Response('goed'); } });
  const [a, b] = await Promise.all([haal('https://a.test/'), haal('https://a.test/2')]);
  assert.equal(await a.text(), 'goed'); assert.equal(await b.text(), 'goed');
  assert.ok(wachten.some((w) => w >= 7000)); assert.equal(top, 1);
  assert.ok(kop.every((k) => k.includes('https://github.com/Aljosja/artes')));
  const nooit = maakHaler({ pauze: 0, pogingen: 3, slaap: async () => {}, fetch: async () => new Response('', { status: 429 }) });
  await assert.rejects(nooit('https://a.test/'), /429/);
});
test('S-113 de controle keurt foto\'s, metadata en bezoekdatums af', async () => {
  const webp = await vlak(60, 40).webp().toBuffer();
  assert.deepEqual(keur('data/img/x-thumb.webp', webp), []);
  assert.match(keur('data/img/x.webp', await metExif().webp().toBuffer())[0], /EXIF/);
  assert.match(keur('data/img/x.webp', await vlak(60, 40).withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"/>').webp().toBuffer())[0], /XMP/);
  assert.match(keur('IMG_1234.jpg', await vlak(9, 9).jpeg().toBuffer())[0], /WebP/);
  assert.match(keur('verstopt.txt', await vlak(9, 9).jpeg().toBuffer())[0], /WebP/);
  assert.match(keur('app/icon.png', await metExif().png().toBuffer())[0], /EXIF/);
  const c = (o) => Buffer.from(JSON.stringify({ versie: 1, bezoeken: { 'm-1': { geziensIn: 'M' } }, werken: [], verwijderd: [], ...o }));
  assert.deepEqual(keur('data/collectie.json', c()), []);
  assert.ok(keur('data/collectie.json', c({ bezoeken: { 'm-1': { geziensIn: 'M', datum: '2001-02-03' } } })).length);
  assert.ok(keur('data/collectie.json', c({ bezoeken: { 'm-1': { geziensIn: 'M op 3 februari 2001' } } })).length);
  assert.ok(keur('data/collectie.json', c({ bezoeken: { 'm-2001-02-03': { geziensIn: 'M' } } })).length);
});
test('S-113 een commit met een foto wordt echt tegengehouden', async () => {
  const d = mkdtempSync(join(tmpdir(), 'museum-')), git = (...a) => execFileSync('git', a, { cwd: d, stdio: 'pipe' });
  git('init', '-q'); git('config', 'user.email', 't@example.com'); git('config', 'user.name', 't'); git('config', 'commit.gpgsign', 'false');
  for (const m of ['verwerken', '.githooks']) cpSync(new URL('../' + m, import.meta.url), join(d, m), { recursive: true });
  git('config', 'core.hooksPath', '.githooks');
  writeFileSync(join(d, 'goed.txt'), 'x'); git('add', '-A'); git('commit', '-qm', 'goed');
  mkdirSync(join(d, 'data')); writeFileSync(join(d, 'data/foto.jpg'), await vlak(9, 9).jpeg().toBuffer()); git('add', '-f', '-A');
  const r = spawnSync('git', ['commit', '-qm', 'fout'], { cwd: d, encoding: 'utf8' });
  assert.notEqual(r.status, 0); assert.match(r.stderr + r.stdout, /foto\.jpg/);
});
test('E-116 Commons: een vaste breedte, of het origineel als dat al past', async () => {
  for (const [b, h, breedte] of [[5000, 3000, 3840], [2538, 1998, 1920], [3000, 4000, 1920], [1500, 1500, null], [2400, 1800, null], [900, 700, null]]) {
    const a = await commons('File:X.jpg', async (u) => { const w = new URL(u).searchParams.get('iiurlwidth'); return { json: async () => ({ query: { pages: { 1: { title: 'File:X.jpg', imageinfo: [{ width: b, height: h, url: 'origineel', ...(w && { thumburl: w }) }] } } } }) }; });
    assert.equal(a.url, breedte ? String(breedte) : 'origineel', `${b}x${h}`);
  }
});
