// Verzonnen collectie en datums voor de tests.
const VG = { naam: 'Vincent van Gogh', q: 'Q5582', geboren: 1853, overleden: 1890 }, KM = 'Kröller-Müller Museum';
const ok = { waarde: 'bevestigd', reden: 'Bordje, bron en beeld komen overeen' };
const vg = (id, titel, jaar, b, h, kleur, o = {}) => ({ id, titel, kunstenaar: VG, datering: { tekst: `mei ${jaar}`, jaar }, techniek: 'olieverf op doek', afmetingen: '72 × 92 cm', eigenaar: 'Kröller Müller Museum', inventarisnummer: 'KM 1', q: 'Q1', museumUrl: 'https://krollermuller.nl/x', status: ok, bezoeken: ['km-1'],
  afbeelding: { soort: 'vrij', breedte: b, hoogte: h, kleur, maker: 'Vincent van Gogh', bron: 'Wikimedia Commons', licentie: 'Public domain', link: 'https://commons.wikimedia.org/wiki/File:X.jpg' }, ...o });

export const collectie = () => ({ versie: 1, verwijderd: [{ id: 'weg', titel: 'Weg' }],
  bezoeken: { 'km-1': { geziensIn: KM }, 'km-2': { geziensIn: KM }, 'ander-1': { geziensIn: 'Ander Museum' }, 'onbekend-1': {} },
  werken: [
    vg('cafe', 'Caféterras bij nacht', 1888, 960, 1200, '#27427d', { bezoeken: ['km-1', 'km-2'] }),
    vg('ravijn', 'Het ravijn (Les Peiroulets)', 1889, 1200, 940, '#7a93a0'),
    vg('landweg', 'Landweg in de Provence bij nacht', 1890, 960, 1210, '#2f6b8c'),
    vg('oude-man', 'Treurende oude man', 1890, 940, 1200, '#4b76a8', { alternatieveTitels: ['Op de drempel van de eeuwigheid'] }),
    vg('knotwilgen', 'Knotwilgen bij zonsondergang', 1888, 1200, 1110, '#d9a92f'),
    vg('dennen', 'Dennenbomen bij zonsondergang', 1889, 940, 1200, '#c98a35'),
    { id: 'modern', titel: 'Grote compositie', kunstenaar: { naam: 'Levende Kunstenaar', geboren: 1960 }, datering: { tekst: '2004', jaar: 2004 }, eigenaar: 'Iemand Anders', status: ok, bezoeken: ['ander-1'], museumUrl: 'https://example.org/x' },
    { id: 'onbekend-werk', status: { waarde: 'nakijken', reden: 'Het werk is niet herkend en er is geen bordje' }, bezoeken: ['onbekend-1'] },
    { id: 'zonder-maker', titel: 'Vaas', status: ok, bezoeken: ['onbekend-1'] },
  ] });
export const DATUMS = { 'km-1': '2001-02-03', 'km-2': '2000-05', 'ander-1': '2002-06-07' };
