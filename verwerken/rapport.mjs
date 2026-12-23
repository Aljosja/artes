// Het rapport voor in de chat. Komt niet in de repo.
import { makersTekst } from '../app/js/tekst.js';
const fotos = (f) => `foto ${f.length > 1 ? f.slice(0, -1).join(', ') + ' en ' + f.at(-1) : f[0]}`;

export function rapport({ collectie, regels }) {
  const van = (r) => collectie.werken.find((w) => w.id === r.id);
  const deel = (waarde) => regels.filter((r) => van(r).status.waarde === waarde);
  const regel = (r) => {
    const w = van(r), maker = w.kunstenaar ? `, ${makersTekst(w)}` : '';
    const kop = `- ${w.titel ?? 'Onbekend werk'}${maker} (${fotos(r.fotos)}): ${w.status.reden}.${r.nieuw ? '' : ' Stond al in de collectie.'}${w.afbeelding ? w.afbeelding.soort === 'eigen' ? ' Met een eigen opname.' : '' : ' Zonder afbeelding.'}`;
    return [kop, ...r.meldingen.map((m) => `  - ${m}.`)].join('\n');
  };
  const blok = (waarde) => { const d = deel(waarde); return d.length ? `**${d.length} ${waarde}**\n${d.map(regel).join('\n')}` : ''; };
  return [blok('bevestigd'), blok('nakijken')].filter(Boolean).join('\n\n');
}
