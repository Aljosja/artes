import { $, meld } from './dom.js';
import { teken, bijKolommen } from './galerij.js';
import { lees, wijzig, bijWijziging } from './opslag.js';
import { leesLink } from './bezoeklink.js';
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
try {
  const collectie = await (await fetch('data/collectie.json')).json();
  const ververs = () => teken(collectie, lees());
  ververs();
  bijKolommen(ververs); bijWijziging(ververs);
  addEventListener('hashchange', () => { if (verwerkBezoeklink()) ververs(); });
} catch {
  $('lijst').textContent = 'De collectie kon niet worden geladen. Open de app nog een keer met internet.';
}
startBijwerken(() => true);
navigator.storage?.persist?.().catch(() => {});
