import { $, el } from './dom.js';
import { groepeer, INDELINGEN } from './groepen.js';
import { aantalKolommen, leesStand } from './raster.js';
import { korteDatering, makersTekst } from './tekst.js';
import { zoek } from './zoeken.js';
import { bezoekenVan } from './bezoeken.js';
import { langsLijn } from './tijdlijn.js';
import { isIngeklapt, onthoud, klap } from './inklappen.js';

const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);
const kolomTal = () => aantalKolommen(innerWidth, leesStand());

const SLEUTEL = 'mijn-museum-indeling';
/** De gekozen indeling staat alleen op dit toestel. */
const leesIndeling = () => { try { const i = localStorage.getItem(SLEUTEL)?.replace('eeuw', 'tijdlijn'); return INDELINGEN.some(([n]) => n === i) ? i : 'bezoek'; } catch { return 'bezoek'; } };
const bewaarIndeling = (i) => { try { localStorage.setItem(SLEUTEL, i); } catch { /* dan alleen nu */ } };
export function maakIndelingen(bijKiezen) {
  let nu = leesIndeling();
  const knoppen = INDELINGEN.map(([id, naam]) => { const k = el('button', { type: 'button' }, naam); k.onclick = () => { if (nu === id) return; nu = id; bewaarIndeling(id); toon(); bijKiezen(); }; return [id, k]; });
  const toon = () => knoppen.forEach(([id, k]) => k.setAttribute('aria-pressed', id === nu));
  $('groeperen').append(...knoppen.map(([, k]) => k)); toon();
  return () => nu;
}

export function geenBeeld(werk) {
  return el('span', { className: 'geen-beeld' }, werk.titel ?? 'Onbekend werk', werk.kunstenaar && el('i', {}, makersTekst(werk)));
}

const hartje = () => { const s = $('hart').querySelector('svg').cloneNode(true); s.setAttribute('class', 'hartje'); return s; };

function tegel(werk, n, favoriet) {
  const a = werk.afbeelding;
  const t = el('button', { className: 'tegel', type: 'button', 'data-n': n, 'aria-label': [werk.titel ?? 'Onbekend werk', makersTekst(werk), favoriet && 'favoriet'].filter(Boolean).join(', ') },
    el('span', { className: 'kader', style: { aspectRatio: String(verhouding(werk)), backgroundColor: a?.kleur ?? '' } },
      werk.status.waarde === 'nakijken' && el('span', { className: 'nakijken' }, 'Nakijken'),
      a ? el('img', { src: a.thumb, alt: '', decoding: 'async' }) : geenBeeld(werk)),
    a && el('b', {}, werk.titel ?? 'Onbekend werk'),
    el('small', {}, korteDatering(werk.datering) ?? 'Jaar onbekend', favoriet && hartje()));
  t.hoogte = 1 / verhouding(werk); t.werk = werk; t.volgorde = n;
  return t;
}

/** Verdeelt tegels over kolommen; elke volgende tegel komt in de kortste kolom. */
function verdeel(tegels, houder = el('div', { className: 'kolommen' })) {
  const n = kolomTal(), smal = innerWidth / n < 150, kolommen = Array.from({ length: n }, () => ({ hoogte: 0, tegels: [] }));
  for (const t of tegels) {
    const k = kolommen.reduce((a, b) => (b.hoogte < a.hoogte - 0.001 ? b : a));
    k.tegels.push(t); k.hoogte += t.hoogte + (smal ? 0.08 : 0.38);
  }
  houder.classList.toggle('smal', smal);
  houder.replaceChildren(...kolommen.map((k) => el('div', {}, k.tegels)));
  return houder;
}
const hang = (werken, van, favorieten) => verdeel(werken.map((w, i) => tegel(w, van + i, favorieten.includes(w.id))));

/** Hangt de bestaande tegels opnieuw, na een ander aantal kolommen. */
export const herschik = () => document.querySelectorAll('.kolommen').forEach((h) => verdeel([...h.querySelectorAll('.tegel')].sort((a, b) => a.volgorde - b.volgorde), h));

const uitleg = (kop, tekst) => el('div', { className: 'uitleg' }, el('strong', {}, kop), tekst);

const secties = () => [...document.querySelectorAll('.bezoek')].filter((s) => s.groep);
/** Nummert de werken die te zien zijn; door die lijst swipet de viewer. */
function nummer() {
  const lijst = [];
  for (const t of [...document.querySelectorAll('.tegel')].sort((a, b) => a.volgorde - b.volgorde)) {
    if (t.closest('.dicht')) delete t.dataset.n; else t.dataset.n = lijst.push(t.werk) - 1;
  }
  const knop = $('alles'), open = secties().some((s) => !s.classList.contains('dicht'));
  knop.hidden = secties().length < 2; knop.classList.toggle('uit', !open); knop.setAttribute('aria-label', open ? 'Alles inklappen' : 'Alles uitklappen');
  return lijst;
}
/** Klapt één groep in of uit en geeft de nieuwe lijst. */
export function wissel(sectie, dicht = !sectie.classList.contains('dicht')) { onthoud([sectie.groep], dicht); klap(sectie, dicht); return nummer(); }
export function wisselAlles() {
  const alle = secties(), dicht = alle.some((s) => !s.classList.contains('dicht'));
  onthoud(alle.map((s) => s.groep), dicht);
  for (const s of alle) if (s.classList.contains('dicht') !== dicht) klap(s, dicht, s.getBoundingClientRect().top < innerHeight);
  return nummer();
}
/** Klapt de groep uit waarin een werk verborgen zit. */
export function maakZichtbaar(id) {
  const s = secties().find((x) => x.groep.werken.some((w) => w.id === id));
  if (s?.classList.contains('dicht')) { onthoud([s.groep], false); klap(s, false, false); }
  return nummer();
}

function sectie(b, van, favorieten, inTeKlappen, lijn) {
  const pijl = () => { const v = $('alles').querySelector('svg').cloneNode(true); v.lastElementChild.remove(); v.firstElementChild.setAttribute('d', 'M6 9.5l6 6 6-6'); return v; };
  const s = el('section', { className: 'bezoek' },
    el('div', { className: 'bezoek-kop' }, el('div', {}, el('h2', {}, inTeKlappen ? el('button', { type: 'button' }, b.naam) : b.naam),
      el('p', {}, b.sub)),
    el('span', { className: 'aantal' }, `${b.werken.length} ${b.werken.length === 1 ? 'werk' : 'werken'}`), inTeKlappen && pijl()),
    el('div', { className: 'inhoud' }, lijn ? langsLijn(b.werken, (w, i) => tegel(w, van + i, favorieten.includes(w.id))) : hang(b.werken, van, favorieten)));
  s.kort = b.kort;
  if (inTeKlappen) { s.groep = b; klap(s, isIngeklapt(b), false); }
  return s;
}

/** Tekent de galerij en geeft de werken terug in de volgorde waarin ze hangen. */
export function teken(collectie, persoonlijk, { alleenFavorieten = false, opdracht = '', indeling = 'bezoek' } = {}) {
  const { favorieten, datums } = persoonlijk;
  const g = groepeer(alleenFavorieten ? { ...collectie, werken: collectie.werken.filter((w) => favorieten.includes(w.id)) } : collectie, datums, indeling);
  $('lijst').classList.toggle('tijdlijn', indeling === 'tijdlijn' && !opdracht.trim() && !!g.length);
  $('groeperen').hidden = !!opdracht.trim() || !g.length;
  if (opdracht.trim()) {
    // Eén keer per werk, het beste resultaat eerst; anders in de volgorde van de galerij.
    const werken = zoek([...new Set(g.flatMap((b) => b.werken))], opdracht, { notities: persoonlijk.notities, geziensIn: (w) => bezoekenVan(w, collectie, datums).map((b) => b.geziensIn) });
    $('lijst').replaceChildren(werken.length ? el('section', { className: 'bezoek' }, el('h2', { className: 'gevonden', role: 'status' }, `${werken.length} gevonden`), hang(werken, 0, favorieten)) : uitleg('Niets gevonden', `Geen ${alleenFavorieten ? 'favoriet' : 'werk'} past bij “${opdracht.trim()}”.`));
    nummer();
    return werken;
  }
  let van = 0;
  $('lijst').replaceChildren(...(g.length ? g.map((b) => sectie(b, (van += b.werken.length) - b.werken.length, favorieten, !alleenFavorieten, indeling === 'tijdlijn')) : [alleenFavorieten ? uitleg('Nog geen favorieten', 'Tik bij een werk op het hartje, dan staat het hier.') : uitleg('Nog geen werken', 'Geef Claude je museumfoto’s in de chat. Na het verwerken hangen ze hier.')]));
  return nummer();
}

/** Tekent opnieuw als het aantal kolommen verandert, bijvoorbeeld bij kantelen. */
export function bijKolommen(f) {
  let n = kolomTal();
  addEventListener('resize', () => { if (n !== kolomTal()) f(); n = kolomTal(); });
}
