// Gegevens en vrije afbeeldingen opzoeken, netjes: één verzoek tegelijk, met pauzes en contactinfo.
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
const jaar = (t) => (t ? Number(t.slice(0, t.indexOf('-', 1))) : null);
function datering(tijd, precisie) {
  if (!tijd) return null;
  const [j, m, d] = tijd.slice(0, 10).split('-').map(Number), p = Number(precisie);
  if (p < 9) return { tekst: `omstreeks ${j}`, jaar: j };
  return { tekst: [p >= 11 && d, p >= 10 && MAAND[m - 1], j].filter(Boolean).join(' '), jaar: j };
}
const getal = (s) => (s ? String(Number(s)).replace('.', ',') : null);

/** Gegevens van werken uit Wikidata, per Q-nummer. */
export async function wikidata(qs, ophalen = haal) {
  if (!qs.length) return {};
  const vraag = `SELECT * WHERE { VALUES ?i {${qs.map((q) => 'wd:' + q).join(' ')}}
    OPTIONAL{?i rdfs:label ?nl. FILTER(lang(?nl)="nl")} OPTIONAL{?i rdfs:label ?en. FILTER(lang(?en)="en")}
    OPTIONAL{?i wdt:P170 ?k. OPTIONAL{?k rdfs:label ?kn. FILTER(lang(?kn)="nl")} OPTIONAL{?k rdfs:label ?ke. FILTER(lang(?ke)="en")} OPTIONAL{?k wdt:P569 ?geb} OPTIONAL{?k wdt:P570 ?dood}}
    OPTIONAL{?i p:P571/psv:P571 [wikibase:timeValue ?dt; wikibase:timePrecision ?dp]}
    OPTIONAL{?i wdt:P195 ?c. ?c rdfs:label ?cn. FILTER(lang(?cn)="nl")}
    OPTIONAL{?i wdt:P217 ?inv} OPTIONAL{?i wdt:P2048 ?h} OPTIONAL{?i wdt:P2049 ?b}
    OPTIONAL{?i wdt:P186 ?m. ?m rdfs:label ?mn. FILTER(lang(?mn)="nl")}
    OPTIONAL{?i wdt:P973 ?url} }`;
  const r = await ophalen('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(vraag));
  const uit = {};
  for (const rij of (await r.json()).results.bindings) {
    const v = (n) => rij[n]?.value, q = v('i').split('/').pop(), w = (uit[q] ??= { bron: 'Wikidata', q, titelNl: v('nl') ?? null, titels: v('en') ? [v('en')] : [], materialen: new Set(), urls: new Set() });
    if (v('k')) w.kunstenaar ??= { naam: v('kn') ?? v('ke'), q: v('k').split('/').pop(), geboren: jaar(v('geb')), overleden: jaar(v('dood')) };
    w.datering ??= datering(v('dt'), v('dp')); w.eigenaar ??= v('cn'); w.inventarisnummer ??= v('inv');
    if (v('h') && v('b')) w.afmetingen ??= `${getal(v('h'))} × ${getal(v('b'))} cm`;
    if (v('mn')) w.materialen.add(v('mn')); if (v('url')) w.urls.add(v('url'));
  }
  for (const w of Object.values(uit)) {
    const m = [...w.materialen], drager = m.filter((x) => !/verf|inkt|krijt|potlood/.test(x)), verf = m.filter((x) => /verf|inkt|krijt|potlood/.test(x));
    w.techniek = verf.length && drager.length ? `${verf.join(' en ')} op ${drager.join(' op ').replace('schildersdoek', 'doek')}` : m.join(', ') || null;
    w.museumUrl = [...w.urls].find((u) => !/vggallery|vangoghworldwide|wikiart|google/.test(u) && /^https?:/.test(u)) ?? null;
    delete w.materialen; delete w.urls;
  }
  return uit;
}

const kaal = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const COMMONS = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata';
const alsAfbeelding = (p) => {
  const i = p.imageinfo?.[0]; if (!i) return null;
  const m = (n) => kaal(i.extmetadata?.[n]?.value);
  return { soort: 'vrij', bestand: p.title, licentie: m('LicenseShortName'), licentieUrl: i.extmetadata?.LicenseUrl?.value, maker: m('Artist') || 'onbekend', bron: 'Wikimedia Commons', link: i.descriptionurl, breedte: i.width, hoogte: i.height, url: i.thumburl ?? i.url };
};

/** Eén bestand op Commons, met een adres om het groot genoeg op te halen. */
export async function commons(bestand, ophalen = haal) {
  const vraag = async (extra) => Object.values((await (await ophalen(`${COMMONS}${extra}&titles=${encodeURIComponent(bestand)}`)).json()).query.pages)[0];
  const a = alsAfbeelding(await vraag(''));
  if (!a) throw new Error(`Niet gevonden op Commons: ${bestand}`);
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
