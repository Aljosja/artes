import { $, el } from './dom.js';
import { groepen } from './groepen.js';
import { datumTekst } from './bezoeken.js';

const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);
const aantalKolommen = () => (innerWidth >= 1000 ? 4 : innerWidth >= 700 ? 3 : 2);
const dagnaam = (d) => (d.length === 10 ? new Date(d + 'T12:00').toLocaleDateString('nl', { weekday: 'long' }) + ' ' : '');

export function geenBeeld(werk) {
  return el('span', { className: 'geen-beeld' }, werk.titel ?? 'Onbekend werk', werk.kunstenaar && el('i', {}, werk.kunstenaar.naam));
}

function tegel(werk, n) {
  const a = werk.afbeelding;
  return el('button', { className: 'tegel', type: 'button', 'data-n': n, 'aria-label': [werk.titel ?? 'Onbekend werk', werk.kunstenaar?.naam].filter(Boolean).join(', ') },
    el('span', { className: 'kader', style: { aspectRatio: String(verhouding(werk)), backgroundColor: a?.kleur ?? '' } },
      werk.status.waarde === 'nakijken' && el('span', { className: 'nakijken' }, 'Nakijken'),
      a ? el('img', { src: a.thumb, alt: '', decoding: 'async' }) : geenBeeld(werk)),
    a && el('b', {}, werk.titel ?? 'Onbekend werk'),
    el('small', {}, String(werk.datering?.jaar ?? 'Jaar onbekend')));
}

/** Hangt werken in kolommen; elk volgend werk komt in de kortste kolom. */
function hang(werken, van) {
  const kolommen = Array.from({ length: aantalKolommen() }, () => ({ hoogte: 0, tegels: [] }));
  for (const [i, w] of werken.entries()) {
    const k = kolommen.reduce((a, b) => (b.hoogte < a.hoogte - 0.001 ? b : a));
    k.tegels.push(tegel(w, van + i)); k.hoogte += 1 / verhouding(w) + 0.38;
  }
  return el('div', { className: 'kolommen' }, kolommen.map((k) => el('div', {}, k.tegels)));
}

const uitleg = (kop, tekst) => el('div', { className: 'uitleg' }, el('strong', {}, kop), tekst);

/** Tekent de galerij en geeft de werken terug in de volgorde waarin ze hangen. */
export function teken(collectie, persoonlijk) {
  const g = groepen(collectie, persoonlijk.datums), lijst = [];
  $('lijst').replaceChildren(...(g.length ? g.map((b) => el('section', { className: 'bezoek' },
    el('h2', {}, b.datum ? b.geziensIn ?? 'Museum onbekend' : 'Datum onbekend'),
    el('p', {}, b.datum ? dagnaam(b.datum) + datumTekst(b.datum) : 'Van deze werken is niet bekend wanneer je ze zag'),
    hang(b.werken, lijst.push(...b.werken) - b.werken.length))) : [uitleg('Nog geen werken', 'Geef Claude je museumfoto’s in de chat. Na het verwerken hangen ze hier.')]));
  return lijst;
}

/** Tekent opnieuw als het aantal kolommen verandert, bijvoorbeeld bij kantelen. */
export function bijKolommen(f) {
  let n = aantalKolommen();
  addEventListener('resize', () => { if (n !== aantalKolommen()) { n = aantalKolommen(); f(); } });
}
