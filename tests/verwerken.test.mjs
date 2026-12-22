import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verwerk, corrigeer, verwijder } from '../verwerken/samenvoegen.mjs';
import { rapport } from '../verwerken/rapport.mjs';
import { leeg, levering, bronVan, bordje, vrij, foto, vanGogh, KM } from './hulp.mjs';

const een = (w, c = leeg(), extra) => { const r = verwerk(c, levering([w], extra)); return { ...r, werk: r.collectie.werken.find((x) => x.id === r.regels[0].id) }; };

test('S-101 zes foto\'s geven zes werken en een rapport', () => {
  const w = Array.from({ length: 6 }, (_, i) => foto({ fotos: [String(i + 1)], bordje: bordje({ titel: 'Werk ' + i }), gevonden: bronVan({ q: 'Q' + i, titelNl: 'Werk ' + i, inventarisnummer: 'KM ' + i }) }));
  const r = verwerk(leeg(), levering(w));
  assert.equal(r.collectie.werken.length, 6);
  const t = rapport(r);
  assert.match(t, /6 bevestigd/); for (let i = 0; i < 6; i++) assert.match(t, new RegExp(`Werk ${i}.*foto ${i + 1}`));
});
test('S-102 een onleesbaar inventarisnummer komt uit de bron', () => {
  assert.equal(een(foto()).werk.inventarisnummer, 'KM 106.109');
  assert.equal(een(foto({ gevonden: bronVan({ inventarisnummer: null }) })).werk.inventarisnummer, undefined);
});
test('S-103 een afbeelding van een andere versie wordt niet gebruikt', () => {
  const { werk } = een(foto({ afbeelding: vrij({ komtOvereen: false }) }));
  assert.equal(werk.afbeelding, undefined);
});
test('S-104 S-105 andere werken op bordje of in beeld worden genegeerd', () => {
  const r = een(foto({ genegeerd: ['Ander werk'] }));
  assert.equal(r.collectie.werken.length, 1);
  assert.ok(!JSON.stringify(r.collectie).includes('Ander werk'));
});
test('S-106 zonder bordje bevestigd als het beeld overeenkomt', () => {
  const { werk } = een(foto({ bordje: null }));
  assert.equal(werk.status.waarde, 'bevestigd'); assert.match(werk.status.reden, /beeld/i);
});
test('S-107 museum in de collectiedata, datum alleen in de link', () => {
  const r = een(foto(), leeg(), { datum: '2001-02-03' });
  assert.equal(r.collectie.bezoeken[r.werk.bezoeken[0]].geziensIn, KM);
  assert.ok(!JSON.stringify(r.collectie).includes('2001'));
  assert.deepEqual(r.datums, { [r.werk.bezoeken[0]]: '2001-02-03' });
});
test('S-108 een apart bordje hoort bij hetzelfde werk', () => {
  const r = een(foto({ fotos: ['1', '2'] }));
  assert.equal(r.collectie.werken.length, 1); assert.match(rapport(r), /foto 1 en 2/);
});
test('S-109 eigenaar en gezien in verschillen bij een bruikleen', () => {
  const r = een(foto({ bordje: bordje({ eigenaar: 'Musée d’Orsay' }) }));
  assert.equal(r.werk.eigenaar, 'Musée d’Orsay'); assert.equal(r.collectie.bezoeken[r.werk.bezoeken[0]].geziensIn, KM);
});
test('E-112 één schrijfwijze voor hetzelfde museum', () => assert.equal(een(foto({ gevonden: bronVan({ eigenaar: KM.replace('-', ' ') }) })).werk.eigenaar, KM));
test('S-110 niet op Wikidata: gegevens van het museum, geen Q-nummer', () => {
  const { werk } = een(foto({ gevonden: bronVan({ bron: 'website van het museum', q: null }) }));
  assert.equal(werk.q, undefined); assert.equal(werk.techniek, 'olieverf op doek'); assert.equal(werk.bron, 'website van het museum');
});
const modern = { naam: 'Levende Kunstenaar', geboren: 1960, overleden: null };
test('S-111 levende kunstenaar: geen afbeelding, wel bevestigd en een link', () => {
  const { werk } = een(foto({ bordje: bordje({ titel: 'Zonder titel 4', kunstenaar: 'Levende Kunstenaar' }), gevonden: bronVan({ titelNl: 'Zonder titel 4', kunstenaar: modern }), afbeelding: { soort: 'eigen', komtOvereen: true } }));
  assert.equal(werk.afbeelding, undefined); assert.equal(werk.status.waarde, 'bevestigd'); assert.ok(werk.museumUrl);
});
test('S-112 onherkenbaar werk: nakijken, leeg, zonder afbeelding, met foto in het rapport', () => {
  const r = een({ fotos: ['7'], bordje: null, gevonden: null, afbeelding: { soort: 'eigen', komtOvereen: true } });
  assert.equal(r.werk.status.waarde, 'nakijken'); assert.equal(r.werk.titel, undefined); assert.equal(r.werk.afbeelding, undefined);
  assert.match(rapport(r), /1 nakijken[\s\S]*Onbekend werk.*foto 7/);
});
test('S-116 zelfde werk bij een later bezoek: één werk, twee bezoeken', () => {
  const a = een(foto()), b = een(foto(), a.collectie, { datum: '2002-05' });
  assert.equal(b.collectie.werken.length, 1); assert.equal(b.werk.id, a.werk.id); assert.equal(b.werk.bezoeken.length, 2);
});
test('S-117 zonder museum en datum blijven die leeg, met melding', () => {
  const r = een(foto(), leeg(), { geziensIn: null });
  assert.equal(r.collectie.bezoeken[r.werk.bezoeken[0]].geziensIn, undefined); assert.deepEqual(r.datums, {});
  assert.match(rapport(r), /museum.*niet bekend/i); assert.match(rapport(r), /bezoekdatum.*niet bekend/i);
});
test('S-118 de datum van de PO gaat voor de EXIF, met melding', () => {
  const r = een(foto({ exifDatum: '2001-02-04' }), leeg(), { datum: '2001-02-03' });
  assert.deepEqual(Object.values(r.datums), ['2001-02-03']); assert.match(rapport(r), /EXIF/);
  assert.deepEqual(Object.values(een(foto({ exifDatum: '2001-02-04' })).datums), ['2001-02-04']);
});
test('een foto met een eigen museum of datum krijgt een eigen bezoek', () => {
  const r = verwerk(leeg(), levering([foto(), foto({ bordje: bordje({ titel: 'B' }), gevonden: bronVan({ q: 'Q2', titelNl: 'B', inventarisnummer: 'B' }), geziensIn: 'Ander Museum', datum: '2001-01-01' })], { datum: '2001-02-03' }));
  assert.equal(Object.keys(r.collectie.bezoeken).length, 2); assert.equal(Object.keys(r.datums).length, 2);
});
test('S-120 titel van het bordje gaat voor, andere titel blijft bewaard', () => {
  const { werk } = een(foto({ bordje: bordje({ titel: 'Treurende oude man' }), gevonden: bronVan({ titelNl: 'Op de drempel van de eeuwigheid', titels: ['Sorrowing Old Man'] }) }));
  assert.equal(werk.titel, 'Treurende oude man'); assert.deepEqual(werk.alternatieveTitels, ['Op de drempel van de eeuwigheid', 'Sorrowing Old Man']);
});
test('S-121 datering van het bordje geldt en het rapport meldt het verschil', () => {
  const r = een(foto({ gevonden: bronVan({ datering: { tekst: 'november 1889', jaar: 1889 } }) }));
  assert.equal(r.werk.datering.tekst, 'december 1889'); assert.equal(r.werk.status.waarde, 'bevestigd');
  assert.match(rapport(r), /datering.*december 1889.*november 1889/i);
});
test('S-122 zonder bordje de Nederlandse titel uit de bron', () => {
  assert.equal(een(foto({ bordje: null, gevonden: bronVan({ titelNl: 'Caféterras bij nacht' }) })).werk.titel, 'Caféterras bij nacht');
  assert.equal(een(foto({ bordje: bordje({ titel: 'The Ravine', taal: 'en' }) })).werk.titel, 'Het ravijn (Les Peiroulets)');
  assert.equal(een(foto({ bordje: bordje({ titel: 'The Ravine', taal: 'en' }), gevonden: bronVan({ titelNl: null }) })).werk.titel, 'The Ravine');
});
test('S-123 een correctie van de PO blijft staan bij een latere levering', () => {
  const a = een(foto()); const c = corrigeer(a.collectie, a.werk.id, { titel: 'Mijn titel' });
  const b = een(foto(), c); assert.equal(b.werk.titel, 'Mijn titel'); assert.deepEqual(b.werk.correcties, ['titel']);
});
test('S-124 alleen een correctie die de twijfel oplost, bevestigt het werk', () => {
  const a = een({ fotos: ['1'], bordje: { titel: 'Landschap' }, gevonden: null, afbeelding: null });
  assert.equal(a.werk.status.waarde, 'nakijken');
  let c = corrigeer(a.collectie, a.werk.id, { datering: { tekst: '1900', jaar: 1900 } });
  assert.equal(c.werken[0].status.waarde, 'nakijken');
  c = corrigeer(c, a.werk.id, { kunstenaar: { naam: 'Iemand' } }, true);
  assert.deepEqual(c.werken[0].status, { waarde: 'bevestigd', reden: 'Door de PO' });
});
test('S-125 zelfde museum en datum geven op het toestel geen tweede bezoek', async () => {
  const { bezoekenVan } = await import('../app/js/bezoeken.js');
  const a = een(foto(), leeg(), { datum: '2001-02-03' }), b = een(foto(), a.collectie, { datum: '2001-02-03' });
  assert.equal(b.collectie.werken.length, 1);
  assert.equal(bezoekenVan(b.werk, b.collectie, { ...a.datums, ...b.datums }).length, 1);
  assert.equal(bezoekenVan(b.werk, b.collectie, { ...a.datums, [b.werk.bezoeken[1]]: '2002' }).length, 2);
});
test('S-126 zonder bordje en zonder vrije afbeelding: nakijken', () => {
  const { werk } = een(foto({ bordje: null, afbeelding: null }));
  assert.equal(werk.status.waarde, 'nakijken'); assert.match(werk.status.reden, /niets om mee te vergelijken/);
});
test('S-127 verwijderd werk komt terug met hetzelfde werk-ID', () => {
  const a = een(foto()), c = verwijder(a.collectie, a.werk.id);
  assert.equal(c.werken.length, 0);
  assert.equal(een(foto(), c).werk.id, a.werk.id);
  const ander = een(foto({ gevonden: bronVan({ q: 'Q9', inventarisnummer: 'KM 9' }) }), c);
  assert.notEqual(ander.werk.id, a.werk.id, 'een nieuw werk krijgt nooit het ID van een verwijderd werk');
});
test('een bordje dat niet bij de bron past, geeft nakijken', () => {
  assert.equal(een(foto({ bordje: bordje({ titel: 'Iets heel anders' }), afbeelding: null })).werk.status.waarde, 'nakijken');
  assert.equal(een(foto({ bordje: bordje({ kunstenaar: 'Paul Gauguin' }) })).werk.status.waarde, 'nakijken');
});
test('S-810 verboden licentie wordt geweigerd', () => {
  for (const licentie of ['CC BY-SA 4.0', 'CC BY-SA', 'CC BY-NC', 'cc-by-nd', 'CC BY-NC 2.0', 'Fair use', '']) assert.equal(een(foto({ afbeelding: vrij({ licentie }) })).werk.afbeelding, undefined, licentie);
  for (const licentie of ['Public domain', 'CC0', 'CC BY', 'CC BY 4.0', 'CC BY 3.0 nl', 'PDM']) assert.ok(een(foto({ afbeelding: vrij({ licentie }) })).werk.afbeelding, licentie);
  assert.equal(een(foto({ afbeelding: vrij({ link: 'https://www.wikiart.org/x' }) })).werk.afbeelding, undefined);
  assert.equal(vanGogh.overleden, 1890);
});
const oud = (o = {}, bordje = null) => foto({ bordje, gevonden: bronVan({ titelNl: 'Oud beeld', kunstenaar: undefined, soort: 'beeld', datering: { tekst: '1e eeuw', jaar: 1 }, ...o }), afbeelding: { soort: 'eigen', komtOvereen: true, foto: 'x', hoeken: [] } });
test('S-807 eigen opname van oud werk zonder bekende kunstenaar', () => {
  assert.equal(een(oud()).werk.afbeelding.soort, 'eigen'); assert.equal(een(oud()).werk.soort, 'beeld');
  assert.ok(een(oud({ datering: { tekst: '40 v.Chr.', jaar: -40 } })).werk.afbeelding); assert.ok(een(oud({ kunstenaar: { naam: 'Leochares' } })).werk.afbeelding);
});
test('S-813 oud werk zonder kunstenaar is bevestigd als titel of inventarisnummer klopt', () => {
  const status = (bordje, bron) => een(oud({ titelNl: 'Zeus', titels: ['Zeus'], kunstenaar: undefined, inventarisnummer: '257', ...bron }, bordje)).werk.status.waarde;
  assert.equal(status({ titel: 'Zeus' }), 'bevestigd'); assert.equal(status({ titel: 'Giove', inventarisnummer: '257' }), 'bevestigd'); assert.equal(status({ inventarisnummer: '257' }), 'bevestigd');
  assert.equal(status({ titel: 'Hera' }), 'nakijken'); assert.equal(status({ titel: 'Hera', inventarisnummer: '12' }), 'nakijken'); assert.equal(status(null), 'nakijken');
  assert.equal(status({ titel: 'Zeus' }, { datering: { tekst: '1850', jaar: 1850 } }), 'nakijken'); // niet oud, dus ook geen eigen opname
});
test('S-808 geen eigen opname als het werk niet zeker oud is', () => {
  for (const datering of [{ tekst: '1850', jaar: 1850 }, { tekst: '1800', jaar: 1800 }, { tekst: 'onbekend' }, undefined]) assert.equal(een(oud({ datering })).werk.afbeelding, undefined, datering?.tekst);
  assert.equal(een(oud({ datering: undefined, kunstenaar: { naam: 'X', overleden: 1999 } })).werk.afbeelding, undefined);
});
