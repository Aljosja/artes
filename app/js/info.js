// Info: de gegevens over een werk, in een paneel vanaf de onderkant.
import { $, el, meld } from './dom.js';
import { bezoekenVan, datumTekst } from './bezoeken.js';
import { lees as persoonlijk, wijzig } from './opslag.js';
import { jaarTekst, makers } from './tekst.js';
import { vraagOver, claudeLink } from './vraag.js';
import { vraag as vraagZeker } from './corrigeren.js';

const link = (href, tekst) => el('a', { href, target: '_blank', rel: 'noopener' }, tekst);
const licentieNaam = (l) => (/^(public domain|pdm?)/i.test(l) ? 'publiek domein' : l);

function bron(w) {
  const a = w.afbeelding;
  if (!a) return el('p', { className: 'bron' }, 'Van dit werk is er geen vrije afbeelding.');
  if (a.soort === 'model') return el('p', { className: 'bron' }, 'Afbeelding: gemaakt van je eigen 3D-model.');
  const los = a.uitsnede ? ' Op de sokkel is de achtergrond weggehaald.' : '';
  if (a.soort === 'eigen') return el('p', { className: 'bron' }, `Afbeelding: eigen opname.${los}`);
  return el('p', { className: 'bron' }, `Afbeelding: ${a.maker}, `, a.licentieUrl ? link(a.licentieUrl, licentieNaam(a.licentie)) : licentieNaam(a.licentie), ', via ', link(a.link, a.bron), `.${los}`);
}

export function maakInfo({ huidig, bijCorrigeren, model }) {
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
      w.soort === 'beeld' && modelDeel(w),
      bron(w)].filter(Boolean));
  }

  /** 3D-model kiezen, vervangen of verwijderen; alleen bij een beeld. */
  function modelDeel(w) {
    const bestand = el('input', { type: 'file', id: 'model-bestand', accept: '.glb,model/gltf-binary,application/octet-stream', 'aria-label': '3D-model kiezen', hidden: true });
    const kies = el('button', { className: 'knop', id: 'model-kies', type: 'button', onclick: () => bestand.click() }, w.model ? 'Vervangen' : '3D-model kiezen');
    bestand.onchange = async () => {
      const [f] = bestand.files; if (!f) return;
      kies.disabled = true; kies.textContent = 'Bezig…';
      const fout = await model.bewaar(w, f);
      meld(fout ?? '3D-model opgeslagen op dit toestel');
      if (fout && kies.isConnected) { bestand.value = ''; kies.disabled = false; kies.textContent = w.model ? 'Vervangen' : '3D-model kiezen'; }
    };
    const weg = async () => { if (await vraagZeker('3D-model verwijderen?', 'Het verdwijnt van dit toestel. Terugzetten kan alleen met het bestand.', 'Verwijderen', 'Annuleren')) meld((await model.verwijder(w)) ?? '3D-model verwijderd'); };
    return el('section', { className: 'model-deel' }, el('h3', {}, '3D-model'),
      el('p', {}, w.model ? 'Tik op het beeld om het te draaien. Het model staat alleen op dit toestel en niet in de back-up. Bewaar het bestand dus zelf.' : 'Heb je een 3D-model (GLB)? Dan zie je dit beeld draaibaar. Het blijft alleen op dit toestel en komt niet in de back-up.'),
      el('div', { className: 'acties' }, kies, w.model && el('button', { className: 'knop', id: 'model-weg', type: 'button', onclick: weg }, 'Verwijderen')), bestand);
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
