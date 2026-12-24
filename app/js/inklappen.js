// Groepen in de galerij in- en uitklappen. Welke zijn ingeklapt, staat alleen op dit toestel.
import { maakVeer } from './veer.js';

const SLEUTEL = 'mijn-museum-ingeklapt';
const lees = () => { try { return new Set(JSON.parse(localStorage.getItem(SLEUTEL)) ?? []); } catch { return new Set(); } };
const bewaar = (s) => { try { localStorage.setItem(SLEUTEL, JSON.stringify([...s])); } catch { /* dan alleen nu */ } };

/** Komt er een bezoek bij in de groep, dan klapt die weer uit: er is iets nieuws te zien. */
export const isIngeklapt = (groep) => { const s = lees(); return groep.sleutels.every((k) => s.has(k)); };
export function onthoud(groepen, dicht) {
  const s = lees();
  for (const k of groepen.flatMap((g) => g.sleutels)) s[dicht ? 'add' : 'delete'](k);
  bewaar(s);
}

/** Zet een groep open of dicht. Alleen wat op het scherm te zien is beweegt mee, dus een lang bezoek klapt net zo snel. */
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
