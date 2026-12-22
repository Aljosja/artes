import { $, meld } from './dom.js';
import { teken, bijKolommen } from './galerij.js';
import { lees, wijzig, bijWijziging } from './opslag.js';
import { leesLink } from './bezoeklink.js';
import { maakViewer } from './viewer.js';
import { maakInfo } from './info.js';
import { startBijwerken } from './bijwerken.js';

function verwerkBezoeklink() {
  const datums = leesLink(location.hash);
  if (datums === null) return false;
  history.replaceState(null, '', location.pathname);
  if (!datums) meld('Deze link is beschadigd. Er is niets veranderd.');
  else meld(wijzig((p) => Object.assign(p.datums, datums)) ? 'Bezoekdatum opgeslagen op dit toestel' : 'Opslaan is niet gelukt op dit toestel');
  return true;
}

verwerkBezoeklink();
let viewer;
try {
  const collectie = await (await fetch('data/collectie.json')).json();
  let lijst = [];
  const ververs = () => { lijst = teken(collectie, lees()); };
  const tegel = (n) => document.querySelector(`.tegel[data-n="${n}"]`);
  viewer = maakViewer({
    info: maakInfo(collectie, lees),
    bijSluiten(n) { const t = tegel(n); t?.scrollIntoView({ block: 'nearest' }); t?.focus({ preventScroll: true }); },
  });
  ververs();
  $('lijst').addEventListener('click', (e) => { const t = e.target.closest('.tegel'); if (t) viewer.open(lijst, Number(t.dataset.n)); });

  const naam = () => { try { return decodeURIComponent(/^#werk\/(.+)$/.exec(location.hash)?.[1] ?? ''); } catch { return ''; } };
  /** Een eigen URL per werk: eerst de galerij, daarna het werk erop, zodat terug naar de galerij gaat. */
  function volgAdres() {
    if (verwerkBezoeklink()) return ververs();
    const n = lijst.findIndex((w) => w.id === naam());
    history.replaceState(null, '', location.pathname);
    viewer.volg(null, lijst);
    if (n >= 0) viewer.open(lijst, n);
  }
  if (history.state?.werk && lijst.some((w) => w.id === history.state.werk)) viewer.volg(history.state, lijst);
  else if (location.hash) volgAdres();
  addEventListener('popstate', (e) => { if (e.state || !location.hash) viewer.volg(e.state, lijst); });
  addEventListener('hashchange', () => { if (!history.state && location.hash) volgAdres(); });

  bijKolommen(ververs); bijWijziging(ververs);
  (globalThis.requestIdleCallback ?? setTimeout)(viewer.voorbereiden);
} catch {
  $('lijst').textContent = 'De collectie kon niet worden geladen. Open de app nog een keer met internet.';
}
startBijwerken(() => !viewer?.isOpen());
navigator.storage?.persist?.().catch(() => {});
