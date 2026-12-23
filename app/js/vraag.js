// Vraag aan Claude: alleen titel, kunstenaar en jaartal. Nooit notities, favorieten of bezoeken.
import { korteDatering, makersTekst } from './tekst.js';
export function vraagOver(werk) {
  const { titel, datering } = werk, makers = makersTekst(werk);
  if (!titel) return null;
  return `Vertel me meer over *${titel}*${makers ? ` van ${makers}` : ''}${korteDatering(datering) ? ` (${korteDatering(datering)})` : ''}. Mijn vraag: `;
}
export const claudeLink = (vraag) => 'https://claude.ai/new?q=' + encodeURIComponent(vraag);
