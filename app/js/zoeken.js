// Snel zoeken: elk woord uit de zoekopdracht moet ergens in het werk staan, met hoogstens één tikfout per woord.
import { plat, woorden, makersTekst } from './tekst.js';

/** Is het verschil hoogstens één letter te veel, te weinig, anders of verwisseld? */
export function bijna(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

/** 0: begin van een woord, 1: ergens in een woord, 2: met een tikfout, Infinity: niet gevonden. */
function afstand(q, tekst, lijst) {
  if (lijst.some((w) => w.startsWith(q))) return 0;
  if (tekst.includes(q)) return 1;
  // Ook tijdens het typen: vergelijk met het begin van langere woorden.
  if (q.length >= 4 && lijst.some((w) => w.length >= 4 && [q.length - 1, q.length, q.length + 1].some((n) => n <= w.length && bijna(q, w.slice(0, n))))) return 2;
  return Infinity;
}

export function zoek(werken, opdracht, { notities = {}, geziensIn = () => [] } = {}) {
  const q = woorden(opdracht);
  if (!q.length) return [];
  return werken.map((werk) => {
    const maak = (v) => ({ tekst: plat(v.filter(Boolean).join(' \n ')), lijst: woorden(v.filter(Boolean).join(' ')) });
    const titel = maak([werk.titel, ...(werk.alternatieveTitels ?? [])]);
    const rest = maak([makersTekst(werk), ...geziensIn(werk), werk.eigenaar, werk.techniek, notities[werk.id]]);
    let fout = 0, plek = 0;
    for (const w of q) {
      const t = afstand(w, titel.tekst, titel.lijst), r = afstand(w, rest.tekst, rest.lijst);
      fout = Math.max(fout, Math.min(t, r)); plek += t <= r ? 0 : 1;
    }
    return { werk, fout, plek };
  }).filter((x) => x.fout < Infinity).sort((a, b) => a.fout - b.fout || a.plek - b.plek).map((x) => x.werk);
}
