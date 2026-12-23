// Verwerkt een levering. Werkwijze: .claude/skills/verwerk-levering/SKILL.md
//   node verwerken/levering.mjs zoek Q24022746             kandidaten voor een vrije afbeelding
//   node verwerken/levering.mjs verwerk .werk/levering.json
//   node verwerken/levering.mjs corrigeer <werk-ID> '{"titel":"..."}' [--lost-op]
//   node verwerken/levering.mjs corrigeer-museum <bezoek-ID> 'Naam museum'
//   node verwerken/levering.mjs uitknippen <werk-ID> [--buste] [--onder 0.93] [--erbij '0.3,0.92 0.7,0.92 0.7,0.98'] [--weg]
//   node verwerken/levering.mjs afbeelding <werk-ID> [File:...]   vrije afbeelding opnieuw ophalen, zo groot mogelijk
//   node verwerken/levering.mjs verwijder <werk-ID>
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { haal, wikidata, commons, commonsVoor } from './bronnen.mjs';
import { verwerk, corrigeer, corrigeerMuseum, verwijder, licentieToegestaan } from './samenvoegen.mjs';
import { formaten, rechtzetten } from './afbeelding.mjs';
import { zonderAchtergrond, maakUitsnede, metVlak } from './uitknippen.mjs';
import { rapport } from './rapport.mjs';
import { maakLink } from '../app/js/bezoeklink.js';

const PAD = 'data/collectie.json', IMG = 'data/img';
const lees = () => (existsSync(PAD) ? JSON.parse(readFileSync(PAD, 'utf8')) : { versie: 1, bezoeken: {}, werken: [], verwijderd: [] });
const schrijf = (c) => { mkdirSync(IMG, { recursive: true }); writeFileSync(PAD, JSON.stringify(c, null, 2) + '\n'); };

async function verwerkLevering(bestand) {
  const invoer = JSON.parse(readFileSync(bestand, 'utf8')), storingen = new Map();
  const gevonden = await wikidata(invoer.waarnemingen.map((w) => w.q).filter(Boolean));
  const waarnemingen = [];
  for (const w of invoer.waarnemingen) {
    let afbeelding = null;
    if (w.commons) try { afbeelding = { ...(await commons(w.commons)), komtOvereen: w.komtOvereen === true, bestandOpSchijf: w.opSchijf }; } catch (e) { storingen.set(w, `De afbeelding kon niet worden opgezocht (${e.message})`); }
    else if (w.vrij) afbeelding = { ...w.vrij, soort: 'vrij', komtOvereen: w.komtOvereen === true }; // rechtstreeks van een museum
    else if (w.eigen) afbeelding = { soort: 'eigen', komtOvereen: true, bron: 'Eigen opname', ...w.eigen };
    waarnemingen.push({ ...w, gevonden: w.q || w.museum ? { ...gevonden[w.q], ...w.museum } : null, afbeelding });
  }
  const r = verwerk(lees(), { ...invoer, waarnemingen });
  for (const [i, regel] of r.regels.entries()) {
    const werk = r.collectie.werken.find((x) => x.id === regel.id), a = werk.afbeelding, storing = storingen.get(invoer.waarnemingen[i]);
    if (storing) regel.meldingen.push(storing);
    if (!a || a.kleur) continue; // geen afbeelding, of al eerder opgeslagen
    try {
      const bron = a.soort === 'eigen' ? await rechtzetten(readFileSync(a.foto), a.hoeken) : a.bestandOpSchijf ? readFileSync(a.bestandOpSchijf) : Buffer.from(await (await haal(a.url)).arrayBuffer());
      const f = await formaten(bron);
      mkdirSync(IMG, { recursive: true });
      for (const [naam, b] of Object.entries(f.bestanden)) writeFileSync(`${IMG}/${werk.id}-${naam}.webp`, b);
      werk.afbeelding = { soort: a.soort, breedte: f.breedte, hoogte: f.hoogte, kleur: f.kleur, bron: a.bron, ...(a.soort === 'vrij' && { maker: a.maker, licentie: a.licentie, ...(a.licentieUrl && { licentieUrl: a.licentieUrl }), link: a.link }) };
    } catch (e) { delete werk.afbeelding; regel.meldingen.push(`De afbeelding kon niet worden opgehaald (${e.message})`); }
  }
  schrijf(r.collectie);
  const link = maakLink(r.datums);
  console.log(rapport(r) + (link ? `\n\nLink voor de bezoekdatum (alleen in de chat, nooit in de repo):\n${link}` : ''));
}

/** Haalt de vrije afbeelding opnieuw op, bijvoorbeeld na een storing. Nooit kleiner dan wat er al is. */
async function ververs(id, bestand) {
  const c = lees(), werk = c.werken.find((w) => w.id === id), oud = werk?.afbeelding;
  if (!oud || oud.soort !== 'vrij') throw new Error(`Geen werk met een vrije afbeelding: ${id}`);
  if (oud.uitsnede) throw new Error('Dit beeld is uitgeknipt; haal eerst de uitsnede weg met uitknippen --weg');
  const a = await commons(bestand ?? decodeURIComponent(/\/wiki\/(File:.+)$/.exec(oud.link)?.[1] ?? '').replaceAll('_', ' '));
  if (!licentieToegestaan(a.licentie)) throw new Error(`Licentie niet toegestaan: ${a.licentie}`);
  const f = await formaten(Buffer.from(await (await haal(a.url)).arrayBuffer()));
  if (f.breedte <= oud.breedte) return console.log(`Niet groter: ${oud.breedte} blijft staan (gevonden: ${f.breedte}).`);
  for (const [naam, b] of Object.entries(f.bestanden)) writeFileSync(`${IMG}/${id}-${naam}.webp`, b);
  werk.afbeelding = { soort: 'vrij', breedte: f.breedte, hoogte: f.hoogte, kleur: f.kleur, bron: a.bron, maker: bestand ? a.maker : oud.maker, licentie: a.licentie, ...(a.licentieUrl && { licentieUrl: a.licentieUrl }), link: a.link };
  schrijf(c); console.log(`${id}: van ${oud.breedte}x${oud.hoogte} naar ${f.breedte}x${f.hoogte}.`);
}

/** Zet een beeld op de sokkel. Bekijk het resultaat altijd; met --weg hangt het weer aan de wand. */
async function knipUit(id, opties) {
  const c = lees(), werk = c.werken.find((w) => w.id === id), pad = `${IMG}/${id}-los.webp`;
  if (!werk?.afbeelding) throw new Error(`Geen werk met een afbeelding: ${id}`);
  if (opties.includes('--weg')) { delete werk.afbeelding.uitsnede; rmSync(pad, { force: true }); schrijf(c); return console.log('Uitsnede weggehaald.'); }
  if (werk.soort !== 'beeld') throw new Error(`Dit werk is geen beeld: ${id}`);
  const onder = opties.includes('--onder') ? Number(opties[opties.indexOf('--onder') + 1]) : 1;
  if (!(onder > 0 && onder <= 1)) throw new Error('--onder is een getal tussen 0 en 1');
  const erbij = opties.includes('--erbij') ? opties[opties.indexOf('--erbij') + 1].trim().split(/\s+/).map((p) => p.split(',').map(Number)) : null;
  if (erbij && !(erbij.length > 2 && erbij.every((p) => p.length === 2 && p.every((v) => v >= 0 && v <= 1)))) throw new Error('--erbij is een lijst van minstens drie punten "x,y" tussen 0 en 1');
  const groot = `${IMG}/${id}-groot.webp`, los = await zonderAchtergrond(groot);
  const { bestand, uitsnede } = await maakUitsnede(erbij ? await metVlak(los, readFileSync(groot), erbij) : los, { onder, buste: opties.includes('--buste') });
  writeFileSync(pad, bestand); werk.afbeelding.uitsnede = uitsnede; schrijf(c);
  console.log(`Uitgeknipt: ${pad}. Bekijk hem voordat je hem vastlegt.`);
}

const [opdracht, a, b, c] = process.argv.slice(2);
try { execFileSync('git', ['config', 'core.hooksPath', '.githooks']); } catch { /* geen git */ }
if (opdracht === 'zoek') for (const k of await commonsVoor(a)) console.log(`${licentieToegestaan(k.licentie) ? 'mag ' : 'NIET'} ${k.licentie} ${k.breedte}x${k.hoogte} ${k.bestand}`);
else if (opdracht === 'verwerk') await verwerkLevering(a);
else if (opdracht === 'corrigeer') { schrijf(corrigeer(lees(), a, JSON.parse(b), c === '--lost-op')); console.log('Correctie vastgelegd.'); }
else if (opdracht === 'corrigeer-museum') { schrijf(corrigeerMuseum(lees(), a, b)); console.log('Correctie vastgelegd, voor alle werken van dit bezoek.'); }
else if (opdracht === 'uitknippen') await knipUit(a, process.argv.slice(4));
else if (opdracht === 'afbeelding') await ververs(a, b);
else if (opdracht === 'verwijder') { schrijf(verwijder(lees(), a)); for (const f of ['groot', 'middel', 'thumb', 'los']) rmSync(`${IMG}/${a}-${f}.webp`, { force: true }); console.log('Werk verwijderd.'); }
else { console.error('Gebruik: levering.mjs zoek | verwerk | corrigeer | corrigeer-museum | uitknippen | afbeelding | verwijder'); process.exit(1); }
