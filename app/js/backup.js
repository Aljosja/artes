// Back-up van de persoonlijke gegevens: maken, controleren en samenvoegen.
import { geldigeDatum } from './bezoeken.js';
import { geldigeCorrecties, voegCorrectiesSamen } from './correcties.js';

const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const isId = (x) => typeof x === 'string' && /^[a-z0-9][a-z0-9-]*$/i.test(x);

export const maakBackup = ({ favorieten, notities, datums, correcties }) => JSON.stringify({ app: 'mijn-museum', versie: 1, favorieten, notities, datums, correcties }, null, 2);

/** Geeft de gegevens uit een back-up, of null als er iets niet klopt. */
export function leesBackup(tekst) {
  let b;
  try { b = JSON.parse(tekst); } catch { return null; }
  if (!isObject(b) || b.app !== 'mijn-museum' || b.versie !== 1 || !Array.isArray(b.favorieten) || !isObject(b.notities) || !isObject(b.datums)) return null;
  const goed = b.favorieten.every(isId) && Object.entries(b.notities).every(([id, t]) => isId(id) && typeof t === 'string') && Object.entries(b.datums).every(([id, d]) => isId(id) && (d === '' || geldigeDatum(d))) && (b.correcties === undefined || geldigeCorrecties(b.correcties, isId));
  return goed ? { favorieten: b.favorieten, notities: b.notities, datums: b.datums, ...(b.correcties && { correcties: b.correcties }) } : null;
}

function samenNotitie(hier = '', erbij = '') {
  const a = hier.trim(), b = erbij.trim();
  if (a.includes(b)) return hier;
  return b.includes(a) ? erbij : `${a}\n\n${b}`;
}

/** Voegt een back-up samen met wat er al staat. Bij twee datums of correcties voor hetzelfde gegeven blijft die op het toestel staan. */
export function voegSamen(hier, erbij) {
  const notities = { ...hier.notities }, correcties = voegCorrectiesSamen(hier.correcties, erbij.correcties);
  for (const [id, t] of Object.entries(erbij.notities)) notities[id] = samenNotitie(notities[id], t);
  return { favorieten: [...new Set([...hier.favorieten, ...erbij.favorieten])], notities, datums: { ...erbij.datums, ...hier.datums }, ...(correcties && { correcties }) };
}
