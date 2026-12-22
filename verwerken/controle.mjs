// Houdt een commit tegen met een foto, met metadata in een afbeelding of met een bezoekdatum.
//   (geen optie)     wat klaarstaat voor de commit
//   --alles          alle bestanden in de laatste commit
//   --geschiedenis   alle bestanden in alle commits van deze branch
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const git = (...a) => execFileSync('git', a, { maxBuffer: 1 << 30 });

function soort(b) {
  const t = b.toString('latin1', 0, 16);
  if (b[0] === 0xff && b[1] === 0xd8) return 'JPEG';
  if (t.startsWith('RIFF') && t.slice(8, 12) === 'WEBP') return 'WebP';
  if (t.startsWith('\x89PNG')) return 'PNG';
  if (t.slice(4, 8) === 'ftyp' && /hei|hev|mif|avi/.test(t.slice(8, 12))) return 'HEIC';
  if (t.startsWith('II*\0') || t.startsWith('MM\0*')) return 'TIFF';
  return t.startsWith('GIF8') ? 'GIF' : null;
}
function metadata(b, type) {
  const uit = new Set();
  if (type === 'WebP') for (let i = 12; i + 8 <= b.length; i += 8 + b.readUInt32LE(i + 4) + (b.readUInt32LE(i + 4) & 1)) { const n = b.toString('latin1', i, i + 4); if (n === 'EXIF') uit.add('EXIF'); if (n === 'XMP ') uit.add('XMP'); }
  if (type === 'PNG') for (let i = 8; i + 8 <= b.length; i += 12 + b.readUInt32BE(i)) { const n = b.toString('latin1', i + 4, i + 8); if (n === 'eXIf') uit.add('EXIF'); if (/^[iz]?[tT]..t$/.test(n) && /XML:com\.adobe\.xmp|Raw profile/.test(b.toString('latin1', i + 8, i + 60))) uit.add('XMP'); }
  return [...uit];
}
const DATUM = /\b(19|20)\d\d\b/;

function keurCollectie(tekst) {
  const c = JSON.parse(tekst), fout = [];
  for (const [id, b] of Object.entries(c.bezoeken ?? {})) {
    if (!/^[a-z][a-z-]*(?:-\d{1,3})$/.test(id)) fout.push(`bezoek-ID ${id} kan een datum bevatten`);
    if (Object.keys(b).some((k) => k !== 'geziensIn' && k !== 'correctieTelling') || (b.correctieTelling !== undefined && !(Number.isInteger(b.correctieTelling) && b.correctieTelling < 1000)) || DATUM.test(b.geziensIn ?? '')) fout.push(`bezoek ${id} bevat meer dan het museum`);
  }
  if (/"(bezoekdatum|datum|notitie|favoriet)[a-z]*"\s*:/i.test(tekst)) fout.push('persoonlijke gegevens in de collectiedata');
  return fout;
}

export function keur(pad, inhoud) {
  const type = soort(inhoud), fout = [];
  if (type === 'WebP' && !pad.startsWith('data/img/')) fout.push('WebP hoort alleen in data/img/');
  else if (type === 'PNG' && !pad.startsWith('app/')) fout.push('PNG mag alleen als icoon in app/, werken zijn WebP');
  else if (type && type !== 'WebP' && type !== 'PNG') fout.push(`${type} mag niet in de repo, alleen WebP. Is dit een foto?`);
  if (type) fout.push(...metadata(inhoud, type).map((m) => `bevat ${m}`));
  if (pad === 'data/collectie.json') fout.push(...keurCollectie(inhoud.toString()));
  if (!type && !pad.startsWith('tests/') && /#bezoek=[a-z0-9-]+:\d{4}/.test(inhoud.toString('latin1'))) fout.push('bevat een link met een bezoekdatum');
  return fout;
}

function bestanden(keuze) {
  const lijst = (b) => b.toString().split('\0').filter(Boolean);
  if (keuze === '--alles') return lijst(git('ls-tree', '-rz', '--name-only', 'HEAD')).map((p) => [p, git('show', `HEAD:${p}`)]);
  if (keuze === '--geschiedenis') {
    const gezien = new Map();
    for (const c of git('rev-list', 'HEAD').toString().trim().split('\n')) for (const r of lijst(git('ls-tree', '-rz', c))) { const [kop, pad] = r.split('\t'); gezien.set(kop.split(' ')[2] + pad, [pad, kop.split(' ')[2]]); }
    return [...gezien.values()].map(([p, h]) => [p, git('cat-file', 'blob', h)]);
  }
  return lijst(git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')).map((p) => [p, git('show', `:${p}`)]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const fout = bestanden(process.argv[2]).flatMap(([p, b]) => keur(p, b).map((f) => `  ${p}: ${f}`));
  if (fout.length) { console.error(`Tegengehouden door de controle:\n${fout.join('\n')}`); process.exit(1); }
}
