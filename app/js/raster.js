// Het raster van de galerij: hoeveel kolommen, en knijpen om dat te veranderen.
import { maakVeer } from './veer.js';

const SLEUTEL = 'mijn-museum-raster';
const basis = (breedte) => (breedte >= 1000 ? 4 : breedte >= 700 ? 3 : 2);

/** stand: hoeveel kolommen meer (+) of minder (-) dan gewoon bij deze breedte. */
export const aantalKolommen = (breedte, stand) => { const b = basis(breedte); return Math.min(b + 2, Math.max(b - 1, b + (Math.trunc(stand) || 0))); };
export const leesStand = () => { try { return Number(localStorage.getItem(SLEUTEL)) || 0; } catch { return 0; } };
const bewaarStand = (s) => { try { localStorage.setItem(SLEUTEL, String(s)); } catch { /* dan alleen nu */ } };

/** Laat tegels vanaf hun oude plek naar hun nieuwe plek veren. */
function verhuis(wissel, anker, midden) {
  const tegels = [...document.querySelectorAll('.tegel[data-n]')], oud = new Map(tegels.map((t) => [t, t.getBoundingClientRect()]));
  const k = anker?.querySelector('.kader').getBoundingClientRect(), v = k && Math.min(1, Math.max(0, (midden.y - k.y) / k.height));
  tegels.forEach((t) => { t.style.transform = ''; });
  wissel();
  if (k) { const n = anker.querySelector('.kader').getBoundingClientRect(); scrollBy({ top: n.y + v * n.height - midden.y, behavior: 'instant' }); }
  const zichtbaar = (r) => r.bottom > -100 && r.top < innerHeight + 100;
  return tegels.map((t) => ({ t, a: oud.get(t), b: t.getBoundingClientRect() })).filter(({ a, b }) => zichtbaar(a) || zichtbaar(b));
}

/** Knijpen in de galerij. herschik hangt de tegels opnieuw in het gevraagde aantal kolommen. */
export function startRaster(galerij, lijst, herschik) {
  let g = null, onderweg = [];
  const midden = (T) => ({ x: (T[0].clientX + T[1].clientX) / 2, y: (T[0].clientY + T[1].clientY) / 2 });
  const afstand = (T) => Math.hypot(T[0].clientX - T[1].clientX, T[0].clientY - T[1].clientY) || 1;
  const verhuisVeer = maakVeer({ p: 1 }, ({ p }) => { for (const { t, a, b } of onderweg) t.style.transform = p === 1 ? '' : `translate(${(a.x - b.x) * (1 - p)}px,${(a.y - b.y) * (1 - p)}px) scale(${1 + (a.width / b.width - 1) * (1 - p)})`; });
  const geefVeer = maakVeer({ s: 1 }, ({ s }) => { lijst.style.transform = s === 1 ? '' : `scale(${s})`; });

  function verander(richting, m) {
    const nu = aantalKolommen(innerWidth, leesStand()), nieuw = aantalKolommen(innerWidth, nu - basis(innerWidth) + richting);
    if (nieuw === nu || !document.querySelector('.kolommen')) return false; // in de tijdlijn zijn geen kolommen
    const anker = document.elementFromPoint(m.x, m.y)?.closest('.tegel');
    verhuisVeer.stop();
    onderweg = verhuis(() => { geefVeer.zet({ s: 1 }); bewaarStand(nieuw - basis(innerWidth)); herschik(); }, anker, m);
    verhuisVeer.zet({ p: 0 }); verhuisVeer.naar({ p: 1 }, { freq: 15 });
    return true;
  }

  galerij.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 2) return;
    const m = midden(e.touches), r = lijst.getBoundingClientRect();
    g = { d: afstand(e.touches), vorige: 0 };
    lijst.style.transformOrigin = `${m.x - r.x}px ${m.y - r.y}px`;
  }, { passive: true });
  galerij.addEventListener('touchmove', (e) => {
    if (!g || e.touches.length < 2) return;
    if (e.cancelable) e.preventDefault();
    const f = afstand(e.touches) / g.d, richting = f > 1 ? -1 : 1, ver = Math.max(f, 1 / f);
    // De eerste stap gaat snel; voor nog een stap in dezelfde richting moet je echt verder knijpen.
    if (ver > (g.vorige === richting ? 1.9 : 1.3) && verander(richting, midden(e.touches))) { g.d = afstand(e.touches); g.vorige = richting; return; }
    geefVeer.zet({ s: 1 + Math.max(-0.12, Math.min(0.12, (f - 1) * 0.25)) });
  }, { passive: false });
  const los = (e) => {
    if (!g) return;
    if (e.cancelable) e.preventDefault(); // anders telt het loslaten als een tik op een werk
    if (e.touches.length === 0) g = null;
    geefVeer.naar({ s: 1 });
  };
  galerij.addEventListener('touchend', los, { passive: false }); galerij.addEventListener('touchcancel', los);
}
