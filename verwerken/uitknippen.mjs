// Knipt een beeld uit zijn achtergrond, voor op de sokkel.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const MAP = '.werk/knip', PAKKET = '@imgly/background-removal-node';

/** Haalt de achtergrond weg. Het model is groot en alleen hier nodig; daarom staat het niet in package.json. */
export async function zonderAchtergrond(pad) {
  if (!existsSync(`${MAP}/node_modules/${PAKKET}`)) throw new Error(`Eerst installeren: npm i --prefix ${MAP} ${PAKKET}@1.4.5`);
  const { removeBackground } = await import(pathToFileURL(createRequire(resolve(MAP, 'x.js')).resolve(PAKKET)).href);
  const png = await sharp(readFileSync(pad)).resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
  const uit = await removeBackground(new Blob([png], { type: 'image/png' }), { publicPath: pathToFileURL(resolve(MAP, 'node_modules', PAKKET, 'dist')).href + '/', model: 'medium', output: { format: 'image/png' } });
  return Buffer.from(await uit.arrayBuffer());
}

/** Zet een vlak terug dat het model ten onrechte weghaalde, meestal het voetstuk. punten: hoekpunten als delen van de afbeelding. */
export async function metVlak(png, origineel, punten) {
  const { width: w, height: h } = await sharp(png).metadata();
  const vorm = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${punten.map(([x, y]) => `${x * w},${y * h}`).join(' ')}"/></svg>`);
  const vlak = await sharp(origineel).resize(w, h, { fit: 'fill' }).ensureAlpha().composite([{ input: vorm, blend: 'dest-in' }]).png().toBuffer();
  return sharp(png).composite([{ input: vlak }]).png().toBuffer();
}

const VAST = 150; // vanaf deze dekking hoort een punt bij het beeld

/** Houdt van een afbeelding met doorzichtige achtergrond alleen het grootste vlak over: het beeld.
 *  onder: waar het beeld ophoudt, als deel van de hoogte, om een rommelig voetstuk eraf te halen.
 *  Plaats en maat zijn delen van de hele afbeelding; voet is het deel van de breedte van het beeld dat op de sokkel rust. */
export async function maakUitsnede(png, { onder = 1, buste = false } = {}) {
  const { data: d, info: { width: w, height: h } } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const eind = Math.round(h * onder), n = w * eind, groep = new Int32Array(n), stapel = new Int32Array(n);
  let telling = 0, beste = 0, meeste = 0;
  const buren = (p, r = 1) => { const x = p % w; return [x >= r ? p - r : -1, x < w - r ? p + r : -1, p - w * r, p + w * r].filter((q) => q >= 0 && q < n); };
  for (let i = 0; i < n; i++) {
    if (groep[i] || d[i * 4 + 3] < VAST) continue;
    let t = 0, c = 0; stapel[t++] = i; groep[i] = ++telling;
    while (t) { const p = stapel[--t]; c++; for (const q of buren(p)) if (!groep[q] && d[q * 4 + 3] >= VAST) { groep[q] = telling; stapel[t++] = q; } }
    if (c > meeste) { meeste = c; beste = telling; }
  }
  if (meeste < n * 0.01) throw new Error('Er is geen beeld gevonden in deze afbeelding');
  let l = w, r = 0, b = eind, o = 0;
  for (let i = 0; i < n; i++) {
    if (groep[i] === beste) { const x = i % w, y = (i / w) | 0; l = Math.min(l, x); r = Math.max(r, x); b = Math.min(b, y); o = Math.max(o, y); }
    else if (!buren(i).concat(buren(i, 2)).some((q) => groep[q] === beste)) d[i * 4 + 3] = 0; // de zachte rand blijft
  }
  const bb = r - l + 1, hh = o - b + 1; let vl = r, vr = l;
  for (let y = Math.floor(o - hh * 0.1) + 1; y <= o; y++) for (let x = l; x <= r; x++) if (groep[y * w + x] === beste) { vl = Math.min(vl, x); vr = Math.max(vr, x); }
  const bestand = await sharp(d, { raw: { width: w, height: h, channels: 4 } }).extract({ left: l, top: b, width: bb, height: hh }).resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 84, effort: 6 }).toBuffer();
  const f = (v) => Math.round(v * 1e4) / 1e4;
  return { bestand, uitsnede: { x: f(l / w), y: f(b / h), b: f(bb / w), h: f(hh / h), voet: [f((vl - l) / bb), f((vr + 1 - l) / bb)], ...(buste && { buste: true }) } };
}
