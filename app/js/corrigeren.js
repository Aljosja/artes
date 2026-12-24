// Het formulier om een werk en zijn bezoeken te corrigeren. Het ligt over info heen en is een eigen stap in de geschiedenis.
import { $, el, meld } from './dom.js';
import { MAANDEN, geldigeDatum } from './bezoeken.js';
import { VELDEN, waarde, corrigeerWerk, corrigeerBezoek, zetTwijfel } from './correcties.js';
import { lees, wijzig } from './opslag.js';

const MISLUKT = 'Opslaan is niet gelukt op dit toestel';

/** true, false, of null als de PO het venster sluit zonder te kiezen. */
export function vraag(kop, tekst, ja, nee) {
  const d = $('dialoog');
  return new Promise((klaar) => {
    let antwoord = null;
    const kies = (a) => () => { antwoord = a; d.close(); };
    d.replaceChildren(el('h2', { id: 'dialoog-kop' }, kop), el('p', {}, tekst), el('div', { className: 'acties' },
      el('button', { className: 'knop vol-knop', id: 'ja', type: 'button', onclick: kies(true) }, ja), el('button', { className: 'knop', id: 'nee', type: 'button', onclick: kies(false) }, nee)));
    d.onclose = () => klaar(antwoord);
    d.showModal();
  });
}

const invoer = (id, naam, value, eig = {}) => el('label', {}, naam, el('input', { id, value, autocomplete: 'off', ...eig }));
function datumVelden(i, datum) {
  const [j = '', m = '', d = ''] = datum.split('-');
  return el('div', { role: 'group', 'aria-label': 'Bezoekdatum' }, el('span', { className: 'label' }, 'Bezoekdatum'), el('div', { className: 'datum' },
    el('input', { id: `b${i}-dag`, value: d && String(+d), inputMode: 'numeric', placeholder: 'Dag', 'aria-label': 'Dag', autocomplete: 'off' }),
    el('select', { id: `b${i}-maand`, 'aria-label': 'Maand' }, el('option', { value: '' }, 'Maand'), MAANDEN.map((n, k) => el('option', { value: String(k + 1), selected: +m === k + 1 }, n))),
    el('input', { id: `b${i}-jaar`, value: j, inputMode: 'numeric', placeholder: 'Jaar', 'aria-label': 'Jaar', autocomplete: 'off' })),
    el('p', { className: 'hulp' }, 'Alleen maand en jaar, of alleen een jaar, mag ook.'));
}
/** De ingevulde datum, leeg als er niets staat, of null als hij niet bestaat. */
function leesDatum(i) {
  const [d, m, j] = ['dag', 'maand', 'jaar'].map((x) => $(`b${i}-${x}`).value.trim());
  if (!d && !m && !j) return '';
  if (d && (!m || !/^\d{1,2}$/.test(d))) return null;
  const s = [j, m && m.padStart(2, '0'), d && d.padStart(2, '0')].filter(Boolean).join('-');
  return j && geldigeDatum(s) ? s : null;
}

/** ruw en huidig geven de collectiedata zonder en met de correcties van de PO. */
export function maakCorrigeren({ ruw, huidig, bijOpslaan }) {
  const f = $('formulier');
  let werk = null, begin = '', bezoeken = [], vragend = false;

  const stand = () => [...f.querySelectorAll('input, select')].map((x) => x.value).join('\n');
  const isOpen = () => !!werk;
  const vuil = () => isOpen() && stand() !== begin;
  const dicht = () => { document.activeElement?.blur?.(); f.classList.remove('open'); f.inert = true; f.replaceChildren(); werk = null; $('info').inert = false; };

  function open(w) {
    werk = w;
    const { datums } = lees(), c = huidig();
    bezoeken = (w.bezoeken ?? []).map((id) => ({ id, geziensIn: c.bezoeken[id]?.geziensIn ?? '', datum: datums[id] ?? '', aantal: c.werken.filter((x) => x.bezoeken?.includes(id)).length }));
    f.replaceChildren(el('form', { noValidate: true, onsubmit: (e) => { e.preventDefault(); slaOp(); } },
      el('div', { className: 'formulier-kop' }, el('button', { id: 'formulier-terug', type: 'button', 'aria-label': 'Terug', onclick: () => history.back() }, $('dicht').querySelector('svg').cloneNode(true)), el('h2', {}, 'Corrigeren'), el('button', { className: 'knop vol-knop', id: 'opslaan' }, 'Opslaan')),
      el('fieldset', {}, el('legend', {}, 'Dit werk'), VELDEN.map(([v, naam]) => invoer(`v-${v}`, naam, waarde(w, v)))),
      bezoeken.map((b, i) => el('fieldset', {}, el('legend', {}, bezoeken.length > 1 ? `Bezoek ${i + 1}` : 'Bezoek'),
        el('p', { className: 'hulp' }, b.aantal > 1 ? `Geldt voor alle ${b.aantal} werken van dit bezoek.` : 'Bij dit bezoek hoort alleen dit werk.'),
        invoer(`b${i}-gezien`, 'Gezien in', b.geziensIn), datumVelden(i, b.datum),
        el('p', { className: 'fout', id: `b${i}-fout`, role: 'alert', hidden: true }, 'Deze datum bestaat niet. Vul minstens een jaar in.')))));
    begin = stand();
    f.inert = false; f.scrollTop = 0; f.classList.add('open'); $('info').inert = true; $('formulier-terug').focus({ preventScroll: true });
  }

  async function slaOp() {
    const velden = {}, perBezoek = [], w = werk;
    for (const [v] of VELDEN) { const nu = $(`v-${v}`).value.trim(); if (nu !== waarde(w, v)) velden[v] = nu; }
    let fout = null;
    for (const [i, b] of bezoeken.entries()) {
      const geziensIn = $(`b${i}-gezien`).value.trim(), datum = leesDatum(i), mis = $(`b${i}-fout`);
      mis.hidden = datum !== null; if (datum === null) fout ??= mis;
      const anders = { ...(geziensIn !== b.geziensIn && { geziensIn }), ...(datum !== b.datum && { datum }) };
      if (Object.keys(anders).length) perBezoek.push([b.id, anders]);
    }
    if (fout) return fout.scrollIntoView({ block: 'center' });
    const gewijzigd = Object.keys(velden).length, basis = ruw(), uitData = basis.werken.find((x) => x.id === w.id);
    if (!gewijzigd && !perBezoek.length) { dicht(); history.back(); return meld('Er is niets veranderd'); }
    if (!wijzig((p) => { if (gewijzigd) corrigeerWerk(p, uitData, velden); for (const [id, x] of perBezoek) corrigeerBezoek(p, basis, id, x); })) return meld(MISLUKT);
    dicht(); bijOpslaan(); history.back(); meld('Opgeslagen op dit toestel');
    if (uitData.status.waarde !== 'nakijken') return;
    const weg = await vraag('Is de twijfel weg?', `Dit werk stond op nakijken: ${uitData.status.reden}.`, 'Ja, bevestigen', 'Nee, nog nakijken');
    if (weg === null) return;
    if (!wijzig((p) => zetTwijfel(p, w.id, !weg))) return meld(MISLUKT);
    bijOpslaan();
  }

  /** De PO wil weg terwijl er nog iets niet is opgeslagen. */
  async function vraagWeg() {
    if (vragend) return;
    vragend = true;
    const weg = await vraag('Wijzigingen weggooien?', 'Je hebt nog niet opgeslagen.', 'Weggooien', 'Verder gaan');
    vragend = false;
    if (weg) { dicht(); history.back(); }
  }
  addEventListener('beforeunload', (e) => { if (vuil()) e.preventDefault(); });

  return { open, dicht, isOpen, vuil, vraagWeg };
}
