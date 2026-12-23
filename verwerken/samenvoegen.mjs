// Voegt waarnemingen uit een levering samen met de collectiedata. Zonder netwerk en zonder bestanden.
import { woorden, zelfde, makers, makersTekst } from '../app/js/tekst.js';

const JAAR = () => new Date().getFullYear();
const VELDEN = ['titel', 'kunstenaar', 'medekunstenaars', 'datering', 'techniek', 'afmetingen', 'eigenaar', 'inventarisnummer', 'q', 'museumUrl', 'soort', 'bron'];
export const CORRIGEERBAAR = VELDEN.filter((v) => v !== 'bron');
const DOOR_PO = 'Door de PO';

const schoon = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)));
const kopie = (o) => structuredClone(o);
const slug = (s) => woorden(s).join('-').replace(/[^a-z0-9-]/g, '').slice(0, 60).replace(/^-+|-+$/g, '');

export function licentieToegestaan(l) {
  return /^(public domain|publiek domein|pdm?\b|cc0|cc[ -]by([ -]\d(\.\d)?( (?!sa|nc|nd)[a-z]{2})?)?$)/i.test((l ?? '').trim());
}

const zelfdeKunstenaar = (a, b) => zelfde(a, b) || (!!woorden(a).length && woorden(a).at(-1) === woorden(b).at(-1));

/** Noemt het bordje minstens één van de makers uit de bron? */
const noemtMaker = (tekst, bron) => makers(bron).some((k) => [tekst, ...tekst.split(/,|&|\/|\s(?:en|and|und|et|e)\s/)].some((n) => zelfdeKunstenaar(n, k.naam)));

function bruikbareAfbeelding(a, wie, jaar) {
  if (!a?.komtOvereen) return null;
  if (a.soort === 'vrij') return licentieToegestaan(a.licentie) && !/wikiart/i.test(`${a.link} ${a.bron}`) ? a : null;
  // Een eigen opname mag alleen als alle makers meer dan 70 jaar geleden zijn overleden.
  // Is dat van iemand niet bekend, dan moet het werk zelf van vóór 1800 zijn.
  if (wie.some((k) => k.overleden && JAAR() - k.overleden <= 70)) return null;
  if (wie.length && wie.every((k) => k.overleden)) return a;
  return Number.isFinite(jaar) && jaar < 1800 ? a : null;
}

function bepaalStatus({ bordje, gevonden, afbeelding }) {
  const nakijken = (reden) => ({ waarde: 'nakijken', reden }), bevestigd = (reden) => ({ waarde: 'bevestigd', reden });
  if (!gevonden) return nakijken(bordje ? 'Het werk van het bordje is in geen enkele bron gevonden' : 'Het werk is niet herkend en er is geen bordje');
  if (bordje?.kunstenaar && gevonden.kunstenaar && !noemtMaker(bordje.kunstenaar, gevonden)) return nakijken(`Het bordje noemt ${bordje.kunstenaar}, de bron ${makersTekst(gevonden)}`);
  if (afbeelding?.soort === 'vrij') return bevestigd(bordje ? 'Bordje, bron en beeld komen overeen' : 'Het beeld komt overeen met de afbeelding uit de bron');
  // Oud werk zonder kunstenaar: een eigen opname is er dan alleen als het van vóór 1800 is.
  const gelijkeTitel = !!bordje?.titel && [gevonden.titelNl, ...(gevonden.titels ?? [])].some((t) => t && zelfde(t, bordje.titel));
  if (bordje && afbeelding?.soort === 'eigen' && !bordje.kunstenaar && !gevonden.kunstenaar) {
    if (gelijkeTitel) return bevestigd('Bordje en bron komen overeen op titel');
    if (bordje.inventarisnummer && gevonden.inventarisnummer && zelfde(bordje.inventarisnummer, gevonden.inventarisnummer)) return bevestigd('Bordje en bron komen overeen op inventarisnummer');
  }
  if (!bordje?.titel) return nakijken('Er was niets om mee te vergelijken: geen bordje en geen vrije afbeelding');
  if (!bordje.kunstenaar || !gevonden.kunstenaar) return nakijken('De kunstenaar is niet bekend');
  return gelijkeTitel ? bevestigd('Bordje en bron komen overeen op titel en kunstenaar') : nakijken('De titel op het bordje is anders dan in de bron');
}

function maakWerk(w) {
  const b = w.bordje ?? {}, g = w.gevonden ?? {}, meldingen = [];
  const nederlands = b.titel && (b.taal ?? 'nl') === 'nl';
  const titel = nederlands ? b.titel : g.titelNl || b.titel || g.titels?.[0];
  const uitBron = g.kunstenaar && (!b.kunstenaar || noemtMaker(b.kunstenaar, g));
  const kunstenaar = uitBron ? schoon(g.kunstenaar) : b.kunstenaar ? { naam: b.kunstenaar } : null, medekunstenaars = uitBron ? g.medekunstenaars?.map(schoon) : null;
  const afbeelding = bruikbareAfbeelding(w.afbeelding, makers({ kunstenaar, medekunstenaars }), b.datering?.tekst ? b.datering.jaar : g.datering?.jaar);
  if (w.afbeelding?.soort === 'vrij' && !afbeelding) meldingen.push(w.afbeelding.komtOvereen ? `De licentie van de afbeelding is niet toegestaan (${w.afbeelding.licentie || 'onbekend'})` : 'De gevonden afbeelding is van een andere versie');
  if (b.datering?.tekst && g.datering?.tekst && !zelfde(b.datering.tekst, g.datering.tekst)) meldingen.push(`Datering verschilt: het bordje zegt ${b.datering.tekst}, de bron ${g.datering.tekst}. Het bordje geldt`);
  for (const [v, naam] of [['eigenaar', 'Eigenaar'], ['inventarisnummer', 'Inventarisnummer']]) if (b[v] && g[v] && !zelfde(b[v], g[v])) meldingen.push(`${naam} verschilt: het bordje zegt ${b[v]}, de bron ${g[v]}. Het bordje geldt`);
  const alternatieveTitels = [...new Set([b.titel, g.titelNl, ...(g.titels ?? [])])].filter((t) => t && !zelfde(t, titel));
  return {
    meldingen,
    werk: schoon({
      titel, alternatieveTitels, kunstenaar, medekunstenaars, datering: b.datering ?? g.datering, techniek: b.techniek ?? g.techniek, afmetingen: b.afmetingen ?? g.afmetingen,
      eigenaar: b.eigenaar ?? g.eigenaar, inventarisnummer: b.inventarisnummer ?? g.inventarisnummer, q: g.q, museumUrl: g.museumUrl, soort: w.soort ?? g.soort, bron: g.bron ?? (w.bordje ? 'bordje' : null),
      status: bepaalStatus({ bordje: w.bordje, gevonden: w.gevonden, afbeelding }), afbeelding: afbeelding && schoon({ ...afbeelding, komtOvereen: undefined }),
    }),
  };
}

function isZelfdeWerk(a, b) {
  if (a.q && b.q) return a.q === b.q;
  if (a.inventarisnummer && b.inventarisnummer && a.eigenaar && b.eigenaar) return zelfde(a.inventarisnummer, b.inventarisnummer) && zelfde(a.eigenaar, b.eigenaar);
  return !!(a.titel && b.titel && a.kunstenaar && b.kunstenaar) && zelfde(a.titel, b.titel) && zelfde(a.kunstenaar.naam, b.kunstenaar.naam);
}

function nieuwId(basis, bezet) {
  let id = basis, n = 1;
  while (bezet.has(id)) id = `${basis}-${++n}`;
  return id;
}

/** levering: { geziensIn, datum, waarnemingen }. Geeft collectie, datums (nooit in de repo) en regels voor het rapport. */
export function verwerk(oud, levering) {
  const collectie = kopie(oud), datums = {}, regels = [], bezoeken = new Map();
  for (const w of levering.waarnemingen) {
    const { werk: nieuw, meldingen } = maakWerk(w);
    const geziensIn = w.geziensIn ?? levering.geziensIn ?? null, vanPo = w.datum ?? levering.datum, datum = vanPo ?? w.exifDatum ?? null;
    if (nieuw.eigenaar && zelfde(nieuw.eigenaar, geziensIn)) nieuw.eigenaar = geziensIn; // één schrijfwijze per museum
    if (vanPo && w.exifDatum && !w.exifDatum.startsWith(vanPo) && !vanPo.startsWith(w.exifDatum)) meldingen.push(`De EXIF noemt een andere datum (${w.exifDatum}). De datum van de PO geldt`);
    const sleutel = `${geziensIn}|${datum}`;
    if (!bezoeken.has(sleutel)) {
      const basis = slug(geziensIn) || 'onbekend';
      let n = 1; while (collectie.bezoeken[`${basis}-${n}`]) n++;
      const id = `${basis}-${n}`;
      collectie.bezoeken[id] = schoon({ geziensIn });
      bezoeken.set(sleutel, id);
      if (datum) datums[id] = datum;
    }
    const bezoek = bezoeken.get(sleutel);

    let werk = collectie.werken.find((x) => isZelfdeWerk(x, nieuw)), nieuwWerk = false;
    if (!werk) {
      const i = collectie.verwijderd.findIndex((x) => isZelfdeWerk(x, nieuw));
      const terug = i >= 0 ? collectie.verwijderd.splice(i, 1)[0] : null;
      const bezet = new Set([...collectie.werken, ...collectie.verwijderd].map((x) => x.id));
      werk = { id: terug?.id ?? nieuwId(slug(nieuw.titel) || 'onbekend-werk', bezet), ...nieuw, ...(terug?.correctieTelling && { correctieTelling: terug.correctieTelling }), bezoeken: terug?.bezoeken ?? [] };
      collectie.werken.push(werk); nieuwWerk = true;
    } else {
      // Een bekend werk houdt zijn gegevens; alleen wat nog ontbrak komt erbij.
      if (nieuw.medekunstenaars && !(werk.kunstenaar == null || (nieuw.kunstenaar.q && werk.kunstenaar.q === nieuw.kunstenaar.q))) delete nieuw.medekunstenaars; // die horen bij de andere maker
      for (const v of [...VELDEN, 'alternatieveTitels', 'afbeelding']) if (werk[v] == null && nieuw[v] != null && !werk.correcties?.includes(v)) werk[v] = nieuw[v];
      if (werk.status.waarde === 'nakijken' && nieuw.status.waarde === 'bevestigd') werk.status = nieuw.status;
    }
    if (!werk.bezoeken.includes(bezoek)) werk.bezoeken.push(bezoek);
    if (!geziensIn) meldingen.push('Het museum van dit bezoek is niet bekend');
    if (!datum) meldingen.push('De bezoekdatum is niet bekend');
    regels.push({ id: werk.id, fotos: w.fotos, nieuw: nieuwWerk, meldingen });
  }
  return { collectie, datums, regels };
}

/** Correctie van de PO. lostOp: de correctie neemt de reden voor nakijken weg. */
export function corrigeer(oud, id, velden, lostOp = false) {
  const collectie = kopie(oud), werk = collectie.werken.find((w) => w.id === id);
  if (!werk) throw new Error(`Onbekend werk: ${id}`);
  for (const [v, waarde] of Object.entries(velden)) {
    if (!CORRIGEERBAAR.includes(v)) throw new Error(`Dit gegeven is niet te corrigeren: ${v}`);
    if (v === 'titel' && werk.titel && !zelfde(werk.titel, waarde)) werk.alternatieveTitels = [...new Set([werk.titel, ...(werk.alternatieveTitels ?? [])])];
    if (v === 'kunstenaar' && !velden.medekunstenaars) delete werk.medekunstenaars; // een correctie gaat over alle makers samen
    werk[v] = waarde;
    werk.correcties = [...new Set([...(werk.correcties ?? []), v])];
    // Hieraan ziet de app dat deze correctie nieuwer is dan die op het toestel.
    werk.correctieTelling = { ...werk.correctieTelling, [v]: (werk.correctieTelling?.[v] ?? 0) + 1 };
  }
  if (lostOp && werk.status.waarde === 'nakijken') werk.status = { waarde: 'bevestigd', reden: DOOR_PO };
  return collectie;
}

/** Correctie van de PO op het museum van een bezoek; geldt voor alle werken van dat bezoek. */
export function corrigeerMuseum(oud, id, geziensIn) {
  const collectie = kopie(oud), b = collectie.bezoeken[id];
  if (!b) throw new Error(`Onbekend bezoek: ${id}`);
  collectie.bezoeken[id] = schoon({ geziensIn, correctieTelling: (b.correctieTelling ?? 0) + 1 });
  return collectie;
}

/** Haalt een werk uit de app. Genoeg blijft bewaard om het later hetzelfde werk-ID te geven. */
export function verwijder(oud, id) {
  const collectie = kopie(oud), i = collectie.werken.findIndex((w) => w.id === id);
  if (i < 0) throw new Error(`Onbekend werk: ${id}`);
  const [w] = collectie.werken.splice(i, 1);
  collectie.verwijderd.push(schoon({ id: w.id, titel: w.titel, kunstenaar: w.kunstenaar, q: w.q, inventarisnummer: w.inventarisnummer, eigenaar: w.eigenaar, correctieTelling: w.correctieTelling, bezoeken: w.bezoeken }));
  return collectie;
}
