// De link waarmee Claude een bezoekdatum aan het toestel geeft. Alles staat achter het #,
// en dat deel van een adres stuurt een browser nooit naar een server.
import { geldigeDatum } from './bezoeken.js';

const ADRES = 'https://aljosja.github.io/artes/';
const VOOR = '#bezoek=';

function controlegetal(s) {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 46656;
  return h.toString(36).padStart(3, '0');
}

export function maakLink(datums, adres = ADRES) {
  const inhoud = Object.entries(datums).map(([id, d]) => `${id}:${d}`).join(',');
  return inhoud ? `${adres}${VOOR}${inhoud}~${controlegetal(inhoud)}` : null;
}

/** null: geen bezoeklink. false: beschadigd. Anders { bezoek-ID: datum }. */
export function leesLink(hash) {
  if (!hash.startsWith(VOOR)) return null;
  let tekst;
  try { tekst = decodeURIComponent(hash.slice(VOOR.length)); } catch { return false; }
  const [inhoud, getal, ...rest] = tekst.split('~');
  if (rest.length || !inhoud || getal !== controlegetal(inhoud)) return false;
  const uit = {};
  for (const deel of inhoud.split(',')) {
    const [id, datum] = deel.split(':');
    if (!/^[a-z0-9-]+$/.test(id) || !geldigeDatum(datum)) return false;
    uit[id] = datum;
  }
  return uit;
}
