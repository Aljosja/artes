// Bezoeken: het museum komt uit de collectiedata, de bezoekdatum alleen van het toestel.
import { zelfde } from './tekst.js';

export const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

/** Een dag (2001-02-03), maand (2001-02) of jaar (2001) die echt bestaat. */
export function geldigeDatum(s) {
  const m = /^(\d{4})(?:-(\d\d)(?:-(\d\d))?)?$/.exec(s ?? '');
  if (!m || +m[1] < 1900) return false;
  if (m[2] && (+m[2] < 1 || +m[2] > 12)) return false;
  return !m[3] || (+m[3] > 0 && +m[3] <= new Date(Date.UTC(+m[1], +m[2], 0)).getUTCDate());
}

export function datumTekst(s) {
  const [j, m, d] = s.split('-');
  return [d && +d, m && MAANDEN[m - 1], j].filter(Boolean).join(' ');
}

/** Alle bezoeken van een werk. Hetzelfde museum op dezelfde datum telt één keer. */
export function bezoekenVan(werk, collectie, datums) {
  const uit = [];
  for (const id of werk.bezoeken ?? []) {
    const geziensIn = collectie.bezoeken[id]?.geziensIn, datum = datums[id];
    if (datum && uit.some((b) => b.datum === datum && zelfde(b.geziensIn, geziensIn))) continue;
    uit.push({ id, geziensIn, datum });
  }
  return uit;
}
