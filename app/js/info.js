// Info: de gegevens over een werk, in een paneel vanaf de onderkant.
import { $, el, meld } from './dom.js';
import { bezoekenVan, datumTekst } from './bezoeken.js';
import { lees as persoonlijk, wijzig } from './opslag.js';
import { jaarTekst, makers } from './tekst.js';
import { vraagOver, claudeLink } from './vraag.js';

const link = (href, tekst) => el('a', { href, target: '_blank', rel: 'noopener' }, tekst);
const licentieNaam = (l) => (/^(public domain|pdm?)/i.test(l) ? 'publiek domein' : l);

function bron(w) {
  const a = w.afbeelding;
  if (!a) return el('p', { className: 'bron' }, 'Van dit werk is er geen vrije afbeelding.');
  const los = a.uitsnede ? ' Op de sokkel is de achtergrond weggehaald.' : '';
  if (a.soort === 'eigen') return el('p', { className: 'bron' }, `Afbeelding: eigen opname.${los}`);
  return el('p', { className: 'bron' }, `Afbeelding: ${a.maker}, `, a.licentieUrl ? link(a.licentieUrl, licentieNaam(a.licentie)) : licentieNaam(a.licentie), ', via ', link(a.link, a.bron), `.${los}`);
}

export function maakInfo({ huidig, bijCorrigeren }) {
  const paneel = $('info'), inhoud = $('info-inhoud'), greep = $('greep');

  function vul(w) {
    const bezoeken = bezoekenVan(w, huidig(), persoonlijk().datums).map((b) => [b.geziensIn, b.datum && datumTekst(b.datum)].filter(Boolean).join(', ')).filter(Boolean);
    const verder = [w.q && link(`https://www.wikidata.org/wiki/${w.q}`, 'Wikidata'), w.museumUrl && link(w.museumUrl, 'Museumpagina')].filter(Boolean);
    const rijen = [['Datering', w.datering?.tekst], ['Techniek', w.techniek], ['Afmetingen', w.afmetingen], ['Ook bekend als', w.alternatieveTitels?.join('; ')], ['Gezien in', bezoeken.length && bezoeken.map((b) => el('div', {}, b))], ['Eigenaar', w.eigenaar], ['Inventarisnr.', w.inventarisnummer], ['Meer weten', verder.length && verder]];
    const vraag = vraagOver(w), wie = makers(w);
    inhoud.replaceChildren(...[
      w.status.waarde === 'nakijken' && el('p', { className: 'reden' }, el('strong', {}, 'Nakijken. '), `${w.status.reden}.`),
      el('h2', {}, w.titel ?? 'Onbekend werk'),
      wie.length && el('p', { className: 'maker' }, ...wie.flatMap((k, i) => [i ? (i === wie.length - 1 ? ' en ' : ', ') : '', k.naam, k.geboren && el('span', {}, ` (${jaarTekst(k.geboren)}${k.overleden ? `–${jaarTekst(k.overleden)}` : ''})`)])),
      vraag && el('div', { className: 'acties' }, el('a', { className: 'knop vol-knop', href: claudeLink(vraag), target: '_blank', rel: 'noopener' }, 'Vraag aan Claude'),
        el('button', { className: 'knop', id: 'kopieer', type: 'button', onclick: () => navigator.clipboard.writeText(vraag).then(() => meld('Vraag gekopieerd'), () => meld('Kopiëren is niet gelukt')) }, 'Kopieer vraag')),
      el('label', { className: 'notitie' }, 'Notitie', el('textarea', { id: 'notitie', value: persoonlijk().notities[w.id] ?? '', oninput: (e) => bewaarNotitie(w.id, e.target.value) })),
      el('dl', {}, rijen.filter(([, v]) => v).flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, ...[v].flat())])),
      el('div', { className: 'acties' }, el('button', { className: 'knop', id: 'corrigeer', type: 'button', onclick: bijCorrigeren }, 'Corrigeren')),
      bron(w)].filter(Boolean));
  }

  // Elke letter wordt meteen bewaard.
  function bewaarNotitie(id, tekst) {
    if (!wijzig((p) => { if (tekst.trim()) p.notities[id] = tekst; else delete p.notities[id]; })) meld('Opslaan is niet gelukt op dit toestel');
  }

  const isOpen = () => paneel.classList.contains('open');
  const dicht = () => { document.activeElement?.blur?.(); paneel.classList.remove('open'); $('dek').classList.remove('open'); paneel.style.transform = ''; paneel.inert = true; };
  $('dek').onclick = () => history.back();

  /* omlaag vegen aan de greep sluit */
  let y0 = null, dy = 0;
  greep.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; greep.setPointerCapture(e.pointerId); paneel.style.transition = 'none'; });
  greep.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); paneel.style.transform = `translateY(${dy}px)`; });
  const los = () => { if (y0 === null) return; y0 = null; paneel.style.transition = ''; if (dy > 80) history.back(); else paneel.style.transform = ''; };
  greep.addEventListener('pointerup', los); greep.addEventListener('pointercancel', los);
  greep.addEventListener('click', () => { if (dy < 6) history.back(); });

  return { isOpen, dicht, vul, open(w) { vul(w); paneel.inert = false; inhoud.scrollTop = 0; paneel.classList.add('open'); $('dek').classList.add('open'); greep.focus({ preventScroll: true }); } };
}
