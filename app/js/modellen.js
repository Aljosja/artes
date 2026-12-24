// 3D-modellen van de PO: alleen op dit toestel, per werk-ID. Ze gaan nooit naar een server en niet in de back-up.
// Het bestand is te groot voor localStorage en staat daarom in IndexedDB, met een plaatje ervan voor de galerij en de sokkel.
const DB = 'mijn-museum-modellen', KAST = 'modellen', PLAATJES = 'plaatjes';
const plaatjes = new Map(); // werk-ID: plaatje met adres
let db = null;

const klaar = (r) => new Promise((goed, fout) => { r.onsuccess = () => goed(r.result); r.onerror = () => fout(r.error); r.onblocked = () => fout(new Error('bezet')); });
async function open() {
  if (db) return db;
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore(KAST); r.result.createObjectStore(PLAATJES); };
  db = await klaar(r);
  db.onversionchange = db.onclose = () => { db?.close(); db = null; };
  return db;
}
async function schrijf(doe) {
  const t = (await open()).transaction([KAST, PLAATJES], 'readwrite');
  doe(t.objectStore(KAST), t.objectStore(PLAATJES));
  await new Promise((goed, fout) => { t.oncomplete = goed; t.onerror = t.onabort = () => fout(t.error); });
}
function onthoud(id, p) {
  const oud = plaatjes.get(id);
  if (oud) setTimeout(() => URL.revokeObjectURL(oud.adres), 60000); // staat misschien nog in beeld
  if (p) plaatjes.set(id, { ...p, adres: URL.createObjectURL(p.plaatje) }); else plaatjes.delete(id);
}

/** Leest de plaatjes; de modellen zelf pas als ze nodig zijn. Zonder opslag werkt de rest van de app gewoon. */
export async function laadModellen() {
  const lees = (async () => {
    const k = (await open()).transaction(PLAATJES).objectStore(PLAATJES), [ids, lijst] = await Promise.all([klaar(k.getAllKeys()), klaar(k.getAll())]);
    ids.forEach((id, i) => onthoud(id, lijst[i]));
  })();
  await Promise.race([lees.catch(() => {}), new Promise((k) => setTimeout(k, 2000))]);
}

/** Zet bij elk beeld met een 3D-model het plaatje daarvan in de plaats van de afbeelding. */
export function metModellen(collectie) {
  if (!plaatjes.size) return collectie;
  return { ...collectie, werken: collectie.werken.map((w) => {
    const p = w.soort === 'beeld' && plaatjes.get(w.id);
    if (!p) return w;
    const { adres, breedte, hoogte, voet, uitsnijding } = p;
    return { ...w, model: true, afbeelding: { soort: 'model', breedte, hoogte, uitsnijding, thumb: adres, middel: adres, groot: adres, los: adres, uitsnede: { x: 0, y: 0, b: 1, h: 1, voet } } };
  }) };
}

/** Geeft null als het gelukt is, en anders een melding voor de PO. */
export async function bewaarModel(id, bestand) {
  let p;
  try {
    const kop = new Uint8Array(await bestand.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...kop) !== 'glTF') return 'Dit is geen 3D-model (GLB). Er is niets veranderd.';
    p = await (await import('./driedee.js')).maakPlaatje(bestand);
  } catch { return 'Dit 3D-model is niet te openen. Er is niets veranderd.'; }
  // Een kopie: het gekozen bestand kan later verplaatst of weggegooid zijn.
  try { const kopie = new Blob([await bestand.arrayBuffer()]); await schrijf((k, pl) => { k.put(kopie, id); pl.put(p, id); }); } catch { return 'Opslaan is niet gelukt op dit toestel'; }
  onthoud(id, p);
  return null;
}
export async function verwijderModel(id) {
  try { await schrijf((k, pl) => { k.delete(id); pl.delete(id); }); } catch { return 'Verwijderen is niet gelukt'; }
  onthoud(id, null);
  return null;
}
export async function bestandVan(id) {
  const b = await klaar((await open()).transaction(KAST).objectStore(KAST).get(id));
  if (!b) throw new Error('Geen 3D-model');
  return b;
}
