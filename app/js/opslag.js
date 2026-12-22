// Persoonlijke gegevens: alleen op dit toestel, gekoppeld aan het werk-ID of het bezoek-ID.
// Correcties komen er pas bij als de PO iets corrigeert, zie correcties.js.
// localStorage schrijft meteen weg, dus er gaat niets verloren als de app direct daarna sluit.
const SLEUTEL = 'mijn-museum';
const leeg = () => ({ favorieten: [], notities: {}, datums: {} });

export function lees() {
  try { return { ...leeg(), ...JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') }; } catch { return leeg(); }
}

/** Past de gegevens aan en bewaart ze. Geeft false als het toestel dat weigert. */
export function wijzig(aanpassen) {
  const p = lees();
  aanpassen(p);
  try { localStorage.setItem(SLEUTEL, JSON.stringify(p)); return true; } catch { return false; }
}

export const bijWijziging = (f) => addEventListener('storage', (e) => { if (e.key === SLEUTEL) f(); });
