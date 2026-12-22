export const $ = (id) => document.getElementById(id);

/** Maakt een element. Tekst gaat er altijd als tekst in, nooit als HTML. */
export function el(naam, eig = {}, ...kinderen) {
  const e = document.createElement(naam);
  for (const [k, v] of Object.entries(eig)) if (v != null && v !== false) k === 'style' ? Object.assign(e.style, v) : k in e && k !== 'role' ? (e[k] = v) : e.setAttribute(k, v === true ? '' : v);
  e.append(...kinderen.flat().filter((x) => x != null && x !== false));
  return e;
}

let klok;
export function meld(tekst) {
  const m = $('melding');
  m.textContent = tekst; m.classList.add('zichtbaar');
  clearTimeout(klok); klok = setTimeout(() => m.classList.remove('zichtbaar'), 3500);
}
