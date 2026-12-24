// Verdeelt de collectie over groepen: per bezoek, kunstenaar, museum of eeuw. De tijdlijn heeft de eeuwen als groepen.
import { bezoekenVan, datumTekst } from './bezoeken.js';
import { plat, makers, jaarTekst, levensjaren } from './tekst.js';

export const INDELINGEN = [['bezoek', 'Bezoek'], ['kunstenaar', 'Kunstenaar'], ['museum', 'Museum'], ['eeuw', 'Eeuw'], ['tijdlijn', 'Tijdlijn']];

/** Per bezoek, nieuwste eerst. Zonder datum onderaan. */
export function groepen(collectie, datums) {
  const uit = new Map();
  for (const werk of collectie.werken) for (const b of bezoekenVan(werk, collectie, datums)) {
    const sleutel = b.datum ? `${b.datum}|${plat(b.geziensIn)}` : '';
    if (!uit.has(sleutel)) uit.set(sleutel, { geziensIn: b.geziensIn, datum: b.datum, ids: [], werken: [] });
    const g = uit.get(sleutel);
    if (!g.ids.includes(b.id)) g.ids.push(b.id);
    if (!g.werken.includes(werk)) g.werken.push(werk);
  }
  return [...uit.values()].sort((a, b) => (a.datum && b.datum ? b.datum.localeCompare(a.datum) : a.datum ? -1 : b.datum ? 1 : 0));
}

const dagnaam = (d) => (d.length === 10 ? new Date(d + 'T12:00').toLocaleDateString('nl', { weekday: 'long' }) + ' ' : '');
/** 1888 valt in eeuw 19, 1900 ook; 40 v.Chr. in eeuw -1. Een jaar 0 bestaat niet. */
const eeuwVan = (jaar) => (jaar ? Math.sign(jaar) * Math.ceil(Math.abs(jaar) / 100) : null);
const eeuwGrens = (e) => (e > 0 ? `${e * 100 - 99}–${e * 100}` : `${-e * 100}–${-e * 100 - 99} v.Chr.`);
const opJaar = (a, b) => (a.datering?.jaar || Infinity) - (b.datering?.jaar || Infinity) || 0;
const meesteEerst = (a, b) => b.werken.length - a.werken.length || a.naam.localeCompare(b.naam, 'nl');

const EEUW = { onbekend: 'Jaar onbekend', bij: (w) => { const e = eeuwVan(w.datering?.jaar); return e ? [{ naam: `${Math.abs(e)}e eeuw${e < 0 ? ' v.Chr.' : ''}`, sub: eeuwGrens(e), e, kort: `${Math.abs(e)}e${e < 0 ? ' v.Chr.' : ''}` }] : []; }, groepen: (a, b) => a.e - b.e, werken: opJaar };
/** Per indeling: onder welke koppen een werk hoort, en de volgorde van de groepen en de werken. */
const SOORTEN = {
  kunstenaar: { onbekend: 'Kunstenaar onbekend', bij: (w) => makers(w).map((k) => ({ naam: k.naam, sub: levensjaren(k) })), groepen: meesteEerst, werken: opJaar },
  museum: { onbekend: 'Museum onbekend', bij: (w, musea) => musea(w).map((naam) => ({ naam })), groepen: meesteEerst },
  eeuw: EEUW, tijdlijn: EEUW,
};

/** De groepen voor de galerij. sleutels: waaraan de app onthoudt of een groep is ingeklapt. */
export function groepeer(collectie, datums, indeling = 'bezoek') {
  const bezoeken = groepen(collectie, datums), soort = SOORTEN[indeling];
  if (!soort) return bezoeken.map((b) => ({ ...b, naam: b.datum ? b.geziensIn ?? 'Museum onbekend' : 'Datum onbekend', sub: b.datum ? dagnaam(b.datum) + datumTekst(b.datum) : 'Van deze werken is niet bekend wanneer je ze zag', sleutels: b.datum ? b.ids : ['zonder-datum'] }));
  const uit = new Map(), onbekend = { naam: soort.onbekend, sub: '', werken: [], sleutels: [`${indeling}:`] };
  const musea = (w) => bezoekenVan(w, collectie, datums).map((b) => b.geziensIn).filter(Boolean);
  // In de volgorde van de bezoeken, dus het laatste bezoek eerst.
  for (const werk of new Set(bezoeken.flatMap((b) => b.werken))) {
    const bij = soort.bij(werk, musea);
    if (!bij.length) onbekend.werken.push(werk);
    for (const { naam, sub, e, kort } of bij) {
      const sleutel = plat(naam);
      if (!uit.has(sleutel)) uit.set(sleutel, { naam, sub: '', e, kort, werken: [], sleutels: [`${indeling}:${sleutel}`] });
      const g = uit.get(sleutel);
      g.sub ||= sub ?? '';
      if (!g.werken.includes(werk)) g.werken.push(werk);
    }
  }
  const lijst = [...uit.values()].sort(soort.groepen);
  if (onbekend.werken.length) lijst.push(onbekend);
  if (soort.werken) for (const g of lijst) g.werken.sort(soort.werken);
  return lijst;
}
