// De tijdlijn: per jaar een rij kleine werken langs een lijn, en een schuif om snel naar een jaar te gaan.
import { $, el } from './dom.js';
import { korteDatering } from './tekst.js';

const LEEG = 10; // vanaf zoveel jaar noemen we het gat

/** Verdeelt werken, oudste eerst, in jaren. gat: hoeveel jaar na het vorige werk, als dat veel is. */
export function jaren(werken) {
  const uit = [];
  for (const w of werken) {
    const naam = korteDatering(w.datering) ?? '', jaar = w.datering?.jaar, vorige = uit.at(-1);
    if (vorige?.naam === naam) { vorige.werken.push(w); continue; }
    const gat = jaar && vorige?.jaar ? jaar - vorige.jaar : 0;
    uit.push({ naam, jaar, werken: [w], ...(gat >= LEEG && { gat }) });
  }
  return uit;
}

/** Hangt de tegels van één eeuw langs de lijn. */
export function langsLijn(werken, maakTegel) {
  let n = 0;
  return el('div', { className: 'jaren' }, jaren(werken).flatMap((j) => [
    j.gat && el('p', { className: 'gat' }, `${j.gat} jaar later`),
    el('div', { className: j.naam ? 'jaar' : 'jaar zonder' }, el('b', { className: 'op' }, j.naam),
      el('div', { className: 'rij smal' }, j.werken.map((w) => { const t = maakTegel(w, n++); t.style.width = `${Math.round(Math.min(180, Math.max(60, 88 / t.hoogte)))}px`; return t; }))),
  ].filter(Boolean)));
}

/** De schuif aan de rand. Geeft een functie die hem bijwerkt nadat de galerij opnieuw is getekend. */
export function startSchuif() {
  const schuif = $('schuif'), greep = el('b'), bel = el('output'), KOP = 78;
  let aan = false, sleept = false, labels = [];
  const ver = () => document.documentElement.scrollHeight - innerHeight;
  const secties = () => [...document.querySelectorAll('.bezoek')];
  function plaats() {
    if (!aan) return;
    const v = ver();
    schuif.hidden = v < innerHeight * 0.6;
    if (schuif.hidden) return;
    // Bovenaan begint de schuif onder de knoppen. Tijdens het slepen blijft hij staan, anders schuift hij onder de vinger weg.
    if (!sleept) schuif.style.top = `${Math.max(KOP, $('lijst').getBoundingClientRect().top + 28)}px`;
    const H = schuif.clientHeight, p = Math.min(1, Math.max(0, scrollY / v)), y = secties().slice(0, labels.length).map((s) => Math.min(1, s.offsetTop / v) * H);
    greep.style.top = bel.style.top = `${p * H}px`;
    // Eeuwen die dicht op elkaar vallen, schuiven uit elkaar maar blijven op de schuif.
    y.forEach((_, i) => { if (i) y[i] = Math.max(y[i], y[i - 1] + 18); });
    for (let i = y.length - 1; i >= 0; i--) y[i] = Math.min(y[i], i === y.length - 1 ? H : y[i + 1] - 18);
    labels.forEach((l, i) => { l.style.top = `${y[i]}px`; });
    if (sleept) bel.textContent = [...document.querySelectorAll('.jaar')].find((j) => j.getBoundingClientRect().bottom > 90)?.querySelector('.op').textContent || 'Onbekend';
  }
  let rij = 0;
  const straks = () => { rij ||= requestAnimationFrame(() => { rij = 0; plaats(); }); };
  const naar = (e) => { const r = schuif.getBoundingClientRect(); scrollTo({ top: Math.min(1, Math.max(0, (e.clientY - r.y) / r.height)) * ver(), behavior: 'instant' }); straks(); };
  schuif.onpointerdown = (e) => { if (sleept || !e.isPrimary) return; schuif.setPointerCapture(e.pointerId); sleept = true; schuif.classList.add('vast-gepakt'); naar(e); };
  schuif.onpointermove = (e) => { if (sleept && e.isPrimary) naar(e); };
  schuif.onpointerup = schuif.onpointercancel = (e) => { if (!e.isPrimary) return; sleept = false; schuif.classList.remove('vast-gepakt'); straks(); };
  addEventListener('scroll', straks, { passive: true }); addEventListener('resize', straks);
  new ResizeObserver(straks).observe($('lijst')); // ook bij in- en uitklappen
  return (tonen) => {
    aan = tonen; schuif.hidden = !tonen;
    labels = tonen ? secties().map((s) => s.kort).filter(Boolean).map((k) => el('i', {}, k)) : [];
    schuif.replaceChildren(...labels, greep, bel);
    plaats();
  };
}
