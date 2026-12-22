// Installeerknop: alleen als de browser installeren aanbiedt, en weg te klikken.
import { $ } from './dom.js';

const SLEUTEL = 'mijn-museum-installeren';
let aanbod = null;
const weggeklikt = () => { try { return localStorage.getItem(SLEUTEL) === 'weg'; } catch { return false; } };
const toon = () => { $('installeren').hidden = !aanbod || weggeklikt() || matchMedia('(display-mode: standalone)').matches; };

export function startInstalleren() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aanbod = e; toon(); });
  addEventListener('appinstalled', () => { aanbod = null; toon(); });
  $('installeer').onclick = async () => { const a = aanbod; aanbod = null; toon(); await a?.prompt(); };
  $('installeren-weg').onclick = () => { try { localStorage.setItem(SLEUTEL, 'weg'); } catch { /* dan alleen nu */ } aanbod = null; toon(); };
}
