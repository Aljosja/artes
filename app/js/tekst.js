// Tekst vergelijken zonder hoofdletters, accenten en leestekens.
export const plat = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const woorden = (s) => plat(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const zelfde = (a, b) => woorden(a).join(' ') === woorden(b).join(' ');
