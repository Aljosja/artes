// Bezoeken in- en uitklappen. Welke zijn ingeklapt, staat alleen op dit toestel.
import { maakVeer } from './veer.js';

const SLEUTEL = 'mijn-museum-ingeklapt', ZONDER_DATUM = 'zonder-datum';
const lees = () => { try { return new Set(JSON.parse(localStorage.getItem(SLEUTEL)) ?? []); } catch { return new Set(); } };
const bewaar = (s) => { try { localStorage.setItem(SLEUTEL, JSON.stringify([...s])); } catch { /* dan alleen nu */ } };
const sleutels = (groep) => (groep.datum ? groep.ids : [ZONDER_DATUM]);

/** Komt er een bezoek bij in de groep, dan klapt die weer uit: er is iets nieuws te zien. */
export const isIngeklapt = (groep) => { const s = lees(); return sleutels(groep).every((k) => s.has(k)); };
export function onthoud(groepen, dicht) {
  const s = lees();
  for (const k of groepen.flatMap(sleutels)) s[dicht ? 'add' : 'delete'](k);
  bewaar(s);
}

/** Zet een bezoek open of dicht. Alleen wat op het scherm te zien is beweegt mee, dus een lang bezoek klapt net zo snel. */
export function klap(sectie, dicht, bewegen = true) {
  const inhoud = sectie.querySelector('.inhoud'), kop = sectie.querySelector('.bezoek-kop'), hing = sectie.veer?.bezig();
  sectie.veer?.stop();
  const vanaf = hing ? inhoud.offsetHeight : 0;
  sectie.classList.toggle('dicht', dicht); sectie.querySelector('h2 button').setAttribute('aria-expanded', !dicht);
  const klaar = () => { inhoud.hidden = dicht; inhoud.style.height = inhoud.firstChild.style.transform = ''; inhoud.classList.remove('beweegt'); };
  if (!bewegen) return klaar();
  inhoud.hidden = false; inhoud.classList.add('beweegt');
  // De kop kan bovenaan blijven hangen terwijl het bezoek al half voorbij is. Dan eerst terug naar het begin, zonder dat het beeld verspringt.
  const voorbij = dicht ? Math.max(0, kop.offsetTop - sectie.offsetTop) : 0;
  inhoud.style.height = '';
  const hoogte = inhoud.offsetHeight;
  if (voorbij) { inhoud.firstChild.style.transform = `translateY(${-voorbij}px)`; scrollBy({ top: -voorbij, behavior: 'instant' }); }
  const zicht = Math.min(hoogte - voorbij, Math.max(0, innerHeight - inhoud.getBoundingClientRect().top));
  sectie.veer = maakVeer({ y: 0 }, ({ y }) => { inhoud.style.height = `${Math.max(0, y)}px`; });
  sectie.veer.zet({ y: hing ? Math.min(vanaf, zicht) : dicht ? zicht : 0 });
  sectie.veer.naar({ y: dicht ? 0 : zicht }, { freq: 16, klaar });
}
