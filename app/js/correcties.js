// Correcties van de PO in de app: alleen op dit toestel, over de collectiedata heen gelegd.
// Vorm: { werken: { werk-ID: { gegeven: { nu, telling }, bevestigd } }, bezoeken: { bezoek-ID: { nu, telling } } }.
// De telling is hoe vaak Claude het gegeven toen in de chat had gecorrigeerd. Staat er nu een hogere in de
// collectiedata, dan is de chat de laatste correctie en geldt die. Een levering verandert de telling niet.
import { makersTekst } from './tekst.js';
export const VELDEN = [['titel', 'Titel'], ['kunstenaar', 'Kunstenaar'], ['datering', 'Datering'], ['techniek', 'Techniek'], ['afmetingen', 'Afmetingen'], ['eigenaar', 'Eigenaar'], ['inventarisnummer', 'Inventarisnr.']];
const NAMEN = VELDEN.map(([v]) => v);

/** Een gegeven zoals het in het formulier staat: altijd tekst, leeg als het ontbreekt. */
export const waarde = (werk, veld) => (veld === 'kunstenaar' ? makersTekst(werk) : veld === 'datering' ? werk.datering?.tekst : werk[veld]) ?? '';
export const jaarUit = (tekst) => { const m = /(?<!\d)\d{4}(?!\d)/.exec(tekst); return m ? Number(m[0]) : undefined; };

const telling = (werk, veld) => werk.correctieTelling?.[veld] ?? 0;
const geldt = (c, nu) => !!c && nu <= c.telling;

function pasWerkToe(werk, c) {
  if (!c) return werk;
  const uit = { ...werk };
  for (const v of NAMEN) if (geldt(c[v], telling(werk, v))) {
    const { nu } = c[v];
    if (v === 'kunstenaar') delete uit.medekunstenaars;
    uit[v] = !nu ? undefined : v === 'kunstenaar' ? { naam: nu } : v === 'datering' ? { tekst: nu, jaar: jaarUit(nu) } : nu;
  }
  if (uit.titel !== werk.titel) uit.alternatieveTitels = [...new Set([werk.titel, ...(werk.alternatieveTitels ?? [])])].filter((t) => t && t !== uit.titel);
  if (c.bevestigd && werk.status.waarde === 'nakijken') uit.status = { waarde: 'bevestigd', reden: 'Door de PO' };
  return uit;
}

/** De collectie zoals de PO haar ziet. De collectiedata zelf blijft zoals ze is. */
export function pasToe(collectie, { correcties } = {}) {
  if (!correcties) return collectie;
  const bezoeken = Object.fromEntries(Object.entries(collectie.bezoeken).map(([id, b]) => {
    const c = correcties.bezoeken[id];
    return [id, geldt(c, b.correctieTelling ?? 0) ? { ...b, geziensIn: c.nu || undefined } : b];
  }));
  return { ...collectie, bezoeken, werken: collectie.werken.map((w) => pasWerkToe(w, correcties.werken[w.id])) };
}

const zorgVoor = (p) => (p.correcties ??= { werken: {}, bezoeken: {} });

/** Legt gewijzigde gegevens vast. werk komt uit de collectiedata; wat daaraan gelijk is, is geen correctie meer. */
export function corrigeerWerk(p, werk, velden) {
  const c = { ...zorgVoor(p).werken[werk.id] };
  for (const [v, nu] of Object.entries(velden)) if (nu === waarde(werk, v)) delete c[v]; else c[v] = { nu, telling: telling(werk, v) };
  p.correcties.werken[werk.id] = c;
}

/** Een lege bezoekdatum blijft als lege tekst staan, zodat een back-up hem niet terugzet. */
export function corrigeerBezoek(p, collectie, id, { geziensIn, datum }) {
  const b = collectie.bezoeken[id] ?? {};
  if (geziensIn != null) {
    const c = zorgVoor(p).bezoeken;
    if (geziensIn === (b.geziensIn ?? '')) delete c[id]; else c[id] = { nu: geziensIn, telling: b.correctieTelling ?? 0 };
  }
  if (datum != null) p.datums[id] = datum;
}

export function zetTwijfel(p, id, twijfel) {
  const { werken } = zorgVoor(p);
  werken[id] = { ...werken[id], bevestigd: !twijfel };
}

/* back-up */
const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const isCorrectie = (x) => isObject(x) && typeof x.nu === 'string' && Number.isInteger(x.telling) && x.telling >= 0;
export function geldigeCorrecties(c, isId) {
  return isObject(c) && isObject(c.werken) && isObject(c.bezoeken)
    && Object.entries(c.bezoeken).every(([id, x]) => isId(id) && isCorrectie(x))
    && Object.entries(c.werken).every(([id, w]) => isId(id) && isObject(w) && Object.entries(w).every(([v, x]) => (v === 'bevestigd' ? typeof x === 'boolean' : NAMEN.includes(v) && isCorrectie(x))));
}

/** Per gegeven samen; bij verschil blijft wat op het toestel staat. */
export function voegCorrectiesSamen(hier, erbij) {
  if (!hier || !erbij) return hier ?? erbij;
  const werken = { ...erbij.werken };
  for (const [id, w] of Object.entries(hier.werken)) werken[id] = { ...werken[id], ...w };
  return { werken, bezoeken: { ...erbij.bezoeken, ...hier.bezoeken } };
}
