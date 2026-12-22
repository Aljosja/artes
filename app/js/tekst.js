// Tekst vergelijken zonder hoofdletters, accenten en leestekens.
export const plat = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const woorden = (s) => plat(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const zelfde = (a, b) => woorden(a).join(' ') === woorden(b).join(' ');

/** Een jaar als tekst; negatief is vóór onze jaartelling. */
export const jaarTekst = (j) => (j < 0 ? `${-j} v.Chr.` : j < 1000 ? `${j} n.Chr.` : String(j));
/** De korte datering: het jaartal, of bij heel oud werk de tekst, want daar is een los jaartal schijnprecisie. */
export const korteDatering = (d) => (d?.jaar >= 1000 ? String(d.jaar) : d?.jaar ? d.tekst || jaarTekst(d.jaar) : null);
