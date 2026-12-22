// Verzonnen waarnemingen en bronnen voor de tests; geen echte bezoeken.
export const vanGogh = { naam: 'Vincent van Gogh', q: 'Q5582', geboren: 1853, overleden: 1890 };
export const KM = 'Kröller-Müller Museum';
export const leeg = () => ({ versie: 1, bezoeken: {}, werken: [], verwijderd: [] });
export const levering = (waarnemingen, extra = {}) => ({ geziensIn: KM, waarnemingen, ...extra });
export const bronVan = (o = {}) => ({
  bron: 'Wikidata', q: 'Q1', titelNl: 'Het ravijn (Les Peiroulets)', titels: ['The Ravine'], kunstenaar: vanGogh,
  datering: { tekst: 'december 1889', jaar: 1889 }, techniek: 'olieverf op doek', afmetingen: '72 × 92 cm',
  eigenaar: 'Kröller Müller Museum', inventarisnummer: 'KM 106.109', museumUrl: 'https://krollermuller.nl/x', ...o });
export const bordje = (o = {}) => ({ titel: 'Het ravijn (Les Peiroulets)', kunstenaar: 'Vincent van Gogh', datering: { tekst: 'december 1889', jaar: 1889 }, ...o });
export const vrij = (o = {}) => ({ soort: 'vrij', komtOvereen: true, licentie: 'Public domain', maker: 'Vincent van Gogh', bron: 'Wikimedia Commons', link: 'https://commons.wikimedia.org/wiki/File:X.jpg', bestand: 'File:X.jpg', ...o });
export const foto = (o = {}) => ({ fotos: ['1'], bordje: bordje(), gevonden: bronVan(), afbeelding: vrij(), ...o });
