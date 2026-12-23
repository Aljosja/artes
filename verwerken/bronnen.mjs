// Gegevens en vrije afbeeldingen opzoeken, netjes: één verzoek tegelijk, met pauzes en contactinfo.
import { jaarTekst } from '../app/js/tekst.js';
const CONTACT = 'MijnMuseum/0.1 (https://github.com/Aljosja/artes)';
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

export function maakHaler({ fetch = globalThis.fetch, slaap = wacht, pauze = 1500, pogingen = 6 } = {}) {
  let rij = Promise.resolve();
  const haal = async (url, opties = {}) => {
    for (let n = 1; ; n++) {
      const r = await fetch(url, { ...opties, headers: { 'User-Agent': CONTACT, ...opties.headers } });
      if (r.ok) { await slaap(pauze); return r; }
      if ((r.status !== 429 && r.status < 500) || n >= pogingen) throw new Error(`${r.status} van ${new URL(url).host}`);
      const gevraagd = Number(r.headers.get('retry-after'));
      await slaap(Math.max(gevraagd ? gevraagd * 1000 + 1000 : 0, 5000 * 2 ** (n - 1)));
    }
  };
  return (url, opties) => { const p = rij.then(() => haal(url, opties)); rij = p.catch(() => {}); return p; };
}
export const haal = maakHaler();

const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
// Wikidata telt met een jaar nul: -0039 is 40 v.Chr.
const jaar = (t) => { if (!/^-?\d/.test(t ?? '')) return null; const j = Number(t.slice(0, t.indexOf('-', 1))); return j <= 0 ? j - 1 : j; };
function datering(tijd, precisie) {
  if (!tijd) return null;
  const j = jaar(tijd), [m, d] = tijd.slice(tijd.indexOf('-', 1) + 1).slice(0, 5).split('-').map(Number), p = Number(precisie);
  if (j === null) return null;
  if (p === 7) { const e = Math.ceil(Math.abs(j) / 100); return { tekst: `${e}e eeuw${j < 0 ? ' v.Chr.' : ''}`, jaar: j < 0 ? -e * 100 : (e - 1) * 100 + 1 }; }
  if (p < 9) return { tekst: `omstreeks ${jaarTekst(j)}`, jaar: j };
  if (j < 1000) return { tekst: jaarTekst(j), jaar: j };
  return { tekst: [p >= 11 && d, p >= 10 && MAAND[m - 1], j].filter(Boolean).join(' '), jaar: j };
}
/** Alleen een jaar dat echt bekend is; bij “ergens in die eeuw” blijft het leeg. */
const opJaar = (t, precisie) => (Number(precisie) >= 9 ? jaar(t) : null);
/** Meters naar centimeters; Wikidata rekent elke eenheid om naar meters. */
const cm = (s) => String(Math.round(Number(s) * 1000) / 10).replace('.', ',');

/** Gegevens van werken uit Wikidata, per Q-nummer. */
export async function wikidata(qs, ophalen = haal) {
  if (!qs.length) return {};
  const vraag = `SELECT * WHERE { VALUES ?i {${qs.map((q) => 'wd:' + q).join(' ')}}
    OPTIONAL{?i rdfs:label ?nl. FILTER(lang(?nl)="nl")} OPTIONAL{?i rdfs:label ?en. FILTER(lang(?en)="en")}
    OPTIONAL{?i p:P170 ?ks. ?ks a wikibase:BestRank; ps:P170 ?k. OPTIONAL{?ks pq:P1545 ?volg} BIND(EXISTS{?ks pq:P1480|pq:P1773|pq:P1774|pq:P1775|pq:P1776|pq:P1777|pq:P1778|pq:P1779|pq:P1780|pq:P5102 ?x} AS ?twijfel) OPTIONAL{?k rdfs:label ?kn. FILTER(lang(?kn)="nl")} OPTIONAL{?k rdfs:label ?ke. FILTER(lang(?ke)="en")} OPTIONAL{?k p:P569 [a wikibase:BestRank; psv:P569 [wikibase:timeValue ?geb; wikibase:timePrecision ?gebp]]} OPTIONAL{?k p:P570 [a wikibase:BestRank; psv:P570 [wikibase:timeValue ?dood; wikibase:timePrecision ?doodp]]}}
    OPTIONAL{?i p:P571/psv:P571 [wikibase:timeValue ?dt; wikibase:timePrecision ?dp]}
    OPTIONAL{?i wdt:P195 ?c. ?c rdfs:label ?cn. FILTER(lang(?cn)="nl")}
    OPTIONAL{?i wdt:P217 ?inv} OPTIONAL{?i p:P2048 [a wikibase:BestRank; psn:P2048/wikibase:quantityAmount ?h]} OPTIONAL{?i p:P2049 [a wikibase:BestRank; psn:P2049/wikibase:quantityAmount ?b]}
    BIND(EXISTS{?i wdt:P31/wdt:P279* wd:Q860861} AS ?beeld)
    OPTIONAL{?i wdt:P186 ?m. ?m rdfs:label ?mn. FILTER(lang(?mn)="nl")}
    OPTIONAL{?i wdt:P973 ?url} }`;
  const r = await ophalen('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(vraag));
  const uit = {};
  for (const rij of (await r.json()).results.bindings) {
    const v = (n) => rij[n]?.value, q = v('i').split('/').pop(), w = (uit[q] ??= { bron: 'Wikidata', q, titelNl: v('nl') ?? null, titels: v('en') ? [v('en')] : [], materialen: new Set(), urls: new Set(), makers: new Map() });
    const wie = v('k')?.split('/').pop();
    if ((v('kn') ?? v('ke')) && !w.makers.has(wie)) w.makers.set(wie, { volg: Number(v('volg')) || 1e6, twijfel: v('twijfel') === 'true', k: { naam: v('kn') ?? v('ke'), q: wie, geboren: opJaar(v('geb'), v('gebp')), overleden: opJaar(v('dood'), v('doodp')) } });
    w.datering ??= datering(v('dt'), v('dp')); w.eigenaar ??= v('cn'); w.inventarisnummer ??= v('inv');
    if (v('h')) w.afmetingen ??= v('b') ? `${cm(v('h'))} × ${cm(v('b'))} cm` : `hoogte ${cm(v('h'))} cm`;
    if (v('beeld') === 'true') w.soort = 'beeld';
    if (v('mn')) w.materialen.add(v('mn')); if (v('url')) w.urls.add(v('url'));
  }
  for (const w of Object.values(uit)) {
    const m = [...w.materialen], drager = m.filter((x) => !/verf|inkt|krijt|potlood/.test(x)), verf = m.filter((x) => /verf|inkt|krijt|potlood/.test(x));
    w.techniek = verf.length && drager.length ? `${verf.join(' en ')} op ${drager.join(' op ').replace('schildersdoek', 'doek')}` : m.join(', ') || null;
    w.museumUrl = [...w.urls].find((u) => !/vggallery|vangoghworldwide|wikiart|google/.test(u) && /^https?:/.test(u)) ?? null;
    // “Toegeschreven aan” of “werkplaats van” telt alleen als er geen zekere maker is. Wikidata geeft geen volgorde, dus die kiezen we zelf.
    const wie = [...w.makers.values()].sort((a, b) => a.twijfel - b.twijfel || a.volg - b.volg || a.k.naam.localeCompare(b.k.naam)), zeker = wie.filter((m) => !m.twijfel);
    if (wie.length) w.kunstenaar = wie[0].k;
    if (zeker.length > 1) w.medekunstenaars = zeker.slice(1).map((m) => m.k);
    delete w.materialen; delete w.urls; delete w.makers;
  }
  return uit;
}

const kaal = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const COMMONS = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata';
const alsAfbeelding = (p) => {
  const i = p.imageinfo?.[0]; if (!i) return null;
  const m = (n) => kaal(i.extmetadata?.[n]?.value);
  return { soort: 'vrij', bestand: p.title, licentie: m('LicenseShortName'), licentieUrl: i.extmetadata?.LicenseUrl?.value, maker: (m('Artist') || 'onbekend').replace(/^(.+?)\s*\1$/, '$1').replace(/^unknown (artist|author)$/i, 'onbekend'), bron: 'Wikimedia Commons', link: i.descriptionurl, breedte: i.width, hoogte: i.height, url: i.thumburl ?? i.url };
};

/** Eén bestand op Commons, met een adres om het groot genoeg op te halen. */
export async function commons(bestand, ophalen = haal) {
  const vraag = async (extra) => Object.values((await (await ophalen(`${COMMONS}${extra}&titles=${encodeURIComponent(bestand)}`)).json()).query.pages)[0];
  const a = alsAfbeelding(await vraag(''));
  if (!a) throw new Error(`Niet gevonden op Commons: ${bestand}`);
  // Past het origineel al binnen onze grootste maat, neem dat dan: verkleinen kost alleen scherpte.
  if (Math.max(a.breedte, a.hoogte) <= 2400) return a;
  // Wikimedia vraagt om vaste breedtes en houdt het ophalen van originelen tegen.
  // Neem de kleinste die 2400 pixels op de lange zijde haalt, anders de grootste die er is.
  const kan = [1280, 1920, 3840].filter((b) => b < a.breedte);
  const breedte = kan.find((b) => b * Math.max(1, a.hoogte / a.breedte) >= 2400) ?? kan.at(-1);
  return breedte ? { ...a, url: alsAfbeelding(await vraag(`&iiurlwidth=${breedte}`)).url } : a;
}

/** Kandidaten op Commons die aan een Q-nummer hangen. */
export async function commonsVoor(q, ophalen = haal) {
  const r = await ophalen(`${COMMONS}&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(`haswbstatement:P6243=${q}|P180=${q}`)}`);
  return Object.values((await r.json()).query?.pages ?? {}).map(alsAfbeelding).filter(Boolean);
}
