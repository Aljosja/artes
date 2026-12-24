import { $, el, meld } from './dom.js';
import { teken, herschik, bijKolommen, maakIndelingen, wissel, wisselAlles, maakZichtbaar } from './galerij.js';
import { lees, wijzig, bijWijziging } from './opslag.js';
import { leesLink } from './bezoeklink.js';
import { maakViewer } from './viewer.js';
import { maakInfo } from './info.js';
import { maakBackup, leesBackup, voegSamen } from './backup.js';
import { pasToe } from './correcties.js';
import { maakCorrigeren } from './corrigeren.js';
import { startInstalleren } from './installeren.js';
import { startRaster } from './raster.js';
import { startSchuif } from './tijdlijn.js';
import { startBijwerken } from './bijwerken.js';
import { laadModellen, metModellen, bewaarModel, verwijderModel } from './modellen.js';

function verwerkBezoeklink() {
  const datums = leesLink(location.hash);
  if (datums === null) return false;
  history.replaceState(null, '', location.pathname);
  if (!datums) meld('Deze link is beschadigd. Er is niets veranderd.');
  else meld(wijzig((p) => Object.assign(p.datums, datums)) ? 'Bezoekdatum opgeslagen op dit toestel' : 'Opslaan is niet gelukt op dit toestel');
  return true;
}

startInstalleren();
verwerkBezoeklink();
let viewer;
try {
  const ruw = await (await fetch('data/collectie.json')).json(); // zoals Claude haar maakte
  await laadModellen();
  const eigen = () => metModellen(pasToe(ruw, lees())); // met de correcties en 3D-modellen van de PO
  let collectie = eigen(), lijst = [];
  const filter = $('filter'), veld = $('zoek');
  veld.value = sessionStorage.getItem('mijn-museum-zoek') ?? '';
  let alleenFavorieten = sessionStorage.getItem('mijn-museum-filter') === 'ja';
  const schuif = startSchuif();
  const indeling = maakIndelingen(() => ververs());
  const ververs = () => { collectie = eigen(); filter.setAttribute('aria-pressed', alleenFavorieten); lijst = teken(collectie, lees(), { alleenFavorieten, opdracht: veld.value, indeling: indeling() }); schuif($('lijst').classList.contains('tijdlijn')); $('wis').hidden = !veld.value; };
  // Alleen voor deze keer: blijft staan als Android de app even afsluit, niet bij opnieuw openen.
  const zetFilter = (aan) => { alleenFavorieten = aan; sessionStorage.setItem('mijn-museum-filter', aan ? 'ja' : ''); ververs(); };
  const zetZoek = (tekst) => { if (veld.value !== tekst) veld.value = tekst; sessionStorage.setItem('mijn-museum-zoek', tekst); ververs(); };
  veld.oninput = () => zetZoek(veld.value);
  veld.onkeydown = (e) => { if (e.key === 'Enter') veld.blur(); }; // toetsenbord weg, resultaten vrij
  $('wis').onclick = () => { zetZoek(''); veld.focus(); };
  filter.onclick = () => zetFilter(!alleenFavorieten);
  const tegel = (n) => document.querySelector(`.tegel[data-n="${n}"]`);
  const corrigeren = maakCorrigeren({ ruw: () => ruw, huidig: () => collectie, bijOpslaan: () => naAanpassen() });
  const naAanpassen = () => { collectie = eigen(); if (viewer.isOpen()) viewer.ververs(collectie.werken); else ververs(); };
  const model = Object.fromEntries(Object.entries({ bewaar: bewaarModel, verwijder: verwijderModel }).map(([k, f]) => [k, async (w, bestand) => { const fout = await f(w.id, bestand); if (!fout) naAanpassen(); return fout; }]));
  /** Brengt een werk in de galerij in beeld en geeft de plek van het schilderij. */
  const zoekPlek = (werk, n) => {
    const t = tegel(lijst[n]?.id === werk.id ? n : lijst.findIndex((w) => w.id === werk.id));
    t?.scrollIntoView({ block: 'nearest' });
    return t?.querySelector('.kader');
  };
  viewer = maakViewer({
    info: maakInfo({ huidig: () => collectie, bijCorrigeren: () => viewer.naarCorrigeren(), model }),
    corrigeren,
    zoekPlek,
    bijSluiten(werk, n) {
      ververs(); // hartje, notitie of filter kan veranderd zijn
      const plek = zoekPlek(werk, n);
      plek?.closest('.tegel').focus({ preventScroll: true });
      return plek;
    },
  });
  ververs();
  document.querySelector('footer').hidden = false;
  $('alles').onclick = () => { lijst = wisselAlles(); };
  $('lijst').addEventListener('click', (e) => { const k = e.target.closest('.bezoek-kop')?.parentNode; if (k?.groep) lijst = wissel(k); });
  $('lijst').addEventListener('click', (e) => { const t = e.target.closest('.tegel'); if (t) viewer.open(lijst, Number(t.dataset.n), t.querySelector('.kader')); });
  startRaster($('galerij'), $('lijst'), herschik);

  const naam = () => { try { return decodeURIComponent(/^#werk\/(.+)$/.exec(location.hash)?.[1] ?? ''); } catch { return ''; } };
  /** Een eigen URL per werk: eerst de galerij, daarna het werk erop, zodat terug naar de galerij gaat. */
  function volgAdres() {
    if (verwerkBezoeklink()) return ververs();
    if (corrigeren.vuil()) { history.back(); return meld('Sla eerst je correctie op, of ga terug'); }
    const id = naam();
    if (alleenFavorieten) zetFilter(false);
    if (veld.value) zetZoek(''); // een link moet elk werk kunnen tonen
    lijst = maakZichtbaar(id);
    const n = lijst.findIndex((w) => w.id === id);
    history.replaceState(null, '', location.pathname);
    viewer.volg(null, lijst);
    if (n >= 0) viewer.open(lijst, n);
  }
  if (history.state?.werk && lijst.some((w) => w.id === history.state.werk)) viewer.volg(history.state, lijst);
  else if (location.hash) volgAdres();
  addEventListener('popstate', (e) => { if (e.state?.werk && !lijst.some((w) => w.id === e.state.werk) && !viewer.isOpen()) lijst = maakZichtbaar(e.state.werk); if (e.state || !location.hash) viewer.volg(e.state, lijst); });
  addEventListener('hashchange', () => { if (!history.state && location.hash) volgAdres(); });

  $('exporteer').onclick = () => {
    const d = new Date(), dag = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
    const url = URL.createObjectURL(new Blob([maakBackup(lees())], { type: 'application/json' }));
    el('a', { href: url, download: `mijn-museum-backup-${dag}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  $('importeer').onclick = () => $('bestand').click();
  $('bestand').onchange = async (e) => {
    const [bestand] = e.target.files; if (!bestand) return;
    const erbij = leesBackup(await bestand.text().catch(() => '')); e.target.value = '';
    if (!erbij) return meld('Dit is geen geldige back-up. Er is niets veranderd.');
    meld(wijzig((p) => Object.assign(p, voegSamen(p, erbij))) ? 'Back-up geïmporteerd' : 'Opslaan is niet gelukt op dit toestel');
    ververs();
  };

  bijKolommen(ververs); bijWijziging(ververs);
  viewer.voorbereiden(lijst);
} catch {
  $('lijst').textContent = 'De collectie kon niet worden geladen. Open de app nog een keer met internet.';
}
startBijwerken(() => !viewer?.isOpen());
navigator.storage?.persist?.().catch(() => {});
