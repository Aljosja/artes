// Bouwt de app: node scripts/bouw.mjs [datamap] [doelmap]
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const [data = 'data', doel = 'dist'] = process.argv.slice(2);
const hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16);

rmSync(doel, { recursive: true, force: true });
cpSync('app', doel, { recursive: true });
mkdirSync(join(doel, 'data')); mkdirSync(join(doel, 'img'));

const c = JSON.parse(readFileSync(join(data, 'collectie.json'), 'utf8'));
for (const w of c.werken) if (w.afbeelding) for (const f of ['thumb', 'middel', 'groot', ...(w.afbeelding.uitsnede ? ['los'] : [])]) {
  const bron = join(data, 'img', `${w.id}-${f}.webp`);
  if (!existsSync(bron)) throw new Error(`Afbeelding ontbreekt: ${bron}`);
  const b = readFileSync(bron), naam = `img/${w.id}-${f}.${hash(b).slice(0, 8)}.webp`;
  writeFileSync(join(doel, naam), b); w.afbeelding[f] = naam;
}
writeFileSync(join(doel, 'data/collectie.json'), JSON.stringify({ bezoeken: c.bezoeken, werken: c.werken }));

const alle = readdirSync(doel, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(doel, join(f.parentPath, f.name)).split(sep).join('/')).sort();
const offline = alle.filter((p) => p !== 'sw.js' && !p.endsWith('.txt') && !/^img\/.*-(groot|middel|los)\./.test(p));
const lijst = Object.fromEntries(offline.map((p) => [p, hash(readFileSync(join(doel, p)))]));
const groot = alle.filter((p) => /^img\/.*-(groot|middel|los)\./.test(p));
const sw = readFileSync('app/sw.js', 'utf8');
const uit = sw.replace(/const BESTANDEN = \{\};.*/, `const BESTANDEN = ${JSON.stringify(lijst)};`).replace(/const GROOT = \[\];.*/, `const GROOT = ${JSON.stringify(groot)};`).replace("const VERSIE = '0';", `const VERSIE = '${hash(JSON.stringify(lijst) + sw)}';`);
writeFileSync(join(doel, 'sw.js'), uit);
console.log(`${c.werken.length} werken, ${alle.length} bestanden in ${doel}/`);
