// Verdeelt de collectie over bezoeken, nieuwste eerst. Zonder datum onderaan.
import { bezoekenVan } from './bezoeken.js';
import { plat } from './tekst.js';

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
