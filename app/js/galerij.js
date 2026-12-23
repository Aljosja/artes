import { $, el } from './dom.js';
import { groepen } from './groepen.js';
import { aantalKolommen, leesStand } from './raster.js';
import { korteDatering, makersTekst } from './tekst.js';
import { zoek } from './zoeken.js';
import { datumTekst, bezoekenVan } from './bezoeken.js';

const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);
const kolomTal = () => aantalKolommen(innerWidth, leesStand());
const dagnaam = (d) => (d.length === 10 ? new Date(d + 'T12:00').toLocaleDateString('nl', { weekday: 'long' }) + ' ' : '');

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
  t.hoogte = 1 / verhouding(werk);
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
export const herschik = () => document.querySelectorAll('.kolommen').forEach((h) => verdeel([...h.querySelectorAll('.tegel')].sort((a, b) => a.dataset.n - b.dataset.n), h));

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
  let n = kolomTal();
  addEventListener('resize', () => { if (n !== kolomTal()) f(); n = kolomTal(); });
}
