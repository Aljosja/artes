import { $, el } from './dom.js';
import { groepen } from './groepen.js';
import { zoek } from './zoeken.js';
import { datumTekst, bezoekenVan } from './bezoeken.js';

const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);
const aantalKolommen = () => (innerWidth >= 1000 ? 4 : innerWidth >= 700 ? 3 : 2);
const dagnaam = (d) => (d.length === 10 ? new Date(d + 'T12:00').toLocaleDateString('nl', { weekday: 'long' }) + ' ' : '');

export function geenBeeld(werk) {
  return el('span', { className: 'geen-beeld' }, werk.titel ?? 'Onbekend werk', werk.kunstenaar && el('i', {}, werk.kunstenaar.naam));
}

const hartje = () => { const s = $('hart').querySelector('svg').cloneNode(true); s.setAttribute('class', 'hartje'); return s; };

function tegel(werk, n, favoriet) {
  const a = werk.afbeelding;
  return el('button', { className: 'tegel', type: 'button', 'data-n': n, 'aria-label': [werk.titel ?? 'Onbekend werk', werk.kunstenaar?.naam, favoriet && 'favoriet'].filter(Boolean).join(', ') },
    el('span', { className: 'kader', style: { aspectRatio: String(verhouding(werk)), backgroundColor: a?.kleur ?? '' } },
      werk.status.waarde === 'nakijken' && el('span', { className: 'nakijken' }, 'Nakijken'),
      a ? el('img', { src: a.thumb, alt: '', decoding: 'async' }) : geenBeeld(werk)),
    a && el('b', {}, werk.titel ?? 'Onbekend werk'),
    el('small', {}, String(werk.datering?.jaar ?? 'Jaar onbekend'), favoriet && hartje()));
}

/** Hangt werken in kolommen; elk volgend werk komt in de kortste kolom. */
function hang(werken, van, favorieten) {
  const kolommen = Array.from({ length: aantalKolommen() }, () => ({ hoogte: 0, tegels: [] }));
  for (const [i, w] of werken.entries()) {
    const k = kolommen.reduce((a, b) => (b.hoogte < a.hoogte - 0.001 ? b : a));
    k.tegels.push(tegel(w, van + i, favorieten.includes(w.id))); k.hoogte += 1 / verhouding(w) + 0.38;
  }
  return el('div', { className: 'kolommen' }, kolommen.map((k) => el('div', {}, k.tegels)));
}

const uitleg = (kop, tekst) => el('div', { className: 'uitleg' }, el('strong', {}, kop), tekst);

/** Tekent de galerij en geeft de werken terug in de volgorde waarin ze hangen. */
export function teken(collectie, persoonlijk, { alleenFavorieten = false, opdracht = '' } = {}) {
  const { favorieten, datums } = persoonlijk, lijst = [];
  const g = groepen(alleenFavorieten ? { ...collectie, werken: collectie.werken.filter((w) => favorieten.includes(w.id)) } : collectie, datums);
  if (opdracht.trim()) {
    // Eén keer per werk, het beste resultaat eerst; anders in de volgorde van de galerij.
    const werken = zoek([...new Set(g.flatMap((b) => b.werken))], opdracht, { notities: persoonlijk.notities, geziensIn: (w) => bezoekenVan(w, collectie, datums).map((b) => b.geziensIn) });
    $('lijst').replaceChildren(werken.length ? el('section', { className: 'bezoek' }, el('h2', { className: 'gevonden', role: 'status' }, `${werken.length} gevonden`), hang(werken, 0, favorieten)) : uitleg('Niets gevonden', `Geen ${alleenFavorieten ? 'favoriet' : 'werk'} past bij “${opdracht.trim()}”.`));
    return werken;
  }
  $('lijst').replaceChildren(...(g.length ? g.map((b) => el('section', { className: 'bezoek' },
    el('h2', {}, b.datum ? b.geziensIn ?? 'Museum onbekend' : 'Datum onbekend'),
    el('p', {}, b.datum ? dagnaam(b.datum) + datumTekst(b.datum) : 'Van deze werken is niet bekend wanneer je ze zag'),
    hang(b.werken, lijst.push(...b.werken) - b.werken.length, favorieten))) : [alleenFavorieten ? uitleg('Nog geen favorieten', 'Tik bij een werk op het hartje, dan staat het hier.') : uitleg('Nog geen werken', 'Geef Claude je museumfoto’s in de chat. Na het verwerken hangen ze hier.')]));
  return lijst;
}

/** Tekent opnieuw als het aantal kolommen verandert, bijvoorbeeld bij kantelen. */
export function bijKolommen(f) {
  let n = aantalKolommen();
  addEventListener('resize', () => { if (n !== aantalKolommen()) { n = aantalKolommen(); f(); } });
}
