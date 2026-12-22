// Vraag aan Claude: alleen titel, kunstenaar en jaartal. Nooit notities, favorieten of bezoeken.
import { korteDatering } from './tekst.js';
export function vraagOver({ titel, kunstenaar, datering }) {
  if (!titel) return null;
  return `Vertel me meer over *${titel}*${kunstenaar?.naam ? ` van ${kunstenaar.naam}` : ''}${korteDatering(datering) ? ` (${korteDatering(datering)})` : ''}. Mijn vraag: `;
}
export const claudeLink = (vraag) => 'https://claude.ai/new?q=' + encodeURIComponent(vraag);
