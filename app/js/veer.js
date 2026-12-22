// Eén veermodel voor alles wat beweegt. Exact uitgerekend, dus gelijk bij elke beeldsnelheid.
// Een nieuw doel behoudt de huidige plaats en snelheid, zodat elke beweging halverwege op te pakken is.
export function stap(x, v, doel, dt, freq, demp) {
  const d = x - doel;
  if (demp >= 1) {
    const c = v + freq * d, e = Math.exp(-freq * dt);
    return { x: doel + (d + c * dt) * e, v: (v - freq * c * dt) * e };
  }
  const wd = freq * Math.sqrt(1 - demp * demp), e = Math.exp(-demp * freq * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt), b = (v + demp * freq * d) / wd;
  return { x: doel + e * (d * c + b * s), v: e * (v * c - (demp * freq * b + wd * d) * s) };
}

const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Vanaf hier zie je het verschil niet meer: pixels, of een schaal zonder eenheid.
const FIJN = { x: 0.3, y: 0.3, s: 0.0008, p: 0.002 };

/** Een veer over een paar waarden tegelijk, bijvoorbeeld { x, y, s }. toon krijgt elke tussenstand. */
export function maakVeer(begin, toon) {
  let w = { ...begin }, v = {}, doel = w, instel = {}, rij = 0, vorige = 0;
  const loop = (nu) => {
    const dt = Math.min(0.05, Math.max(0.001, (nu - vorige) / 1000)); vorige = nu;
    let stil = true; const n = {};
    for (const k in doel) {
      const r = stap(w[k], v[k] ?? 0, doel[k], dt, instel.freq ?? 17, instel.demp ?? 1);
      n[k] = r.x; v[k] = r.v;
      if (Math.abs(r.x - doel[k]) > FIJN[k] || Math.abs(r.v) > FIJN[k] * 20) stil = false;
    }
    if (stil) return einde();
    rij = requestAnimationFrame(loop); toon(w = n);
  };
  const einde = () => { rij = 0; v = {}; toon(w = doel); instel.klaar?.(); };
  const stop = () => { cancelAnimationFrame(rij); rij = 0; };
  return {
    stop,
    bezig: () => rij > 0,
    zet(n) { stop(); v = {}; toon(w = doel = { ...n }); },
    /** Veert naar een doel. klaar wordt alleen aangeroepen als de beweging niet wordt onderbroken. */
    naar(n, o = {}) {
      const liep = rij > 0; stop(); doel = { ...n }; instel = o;
      if (o.snelheid) v = { ...v, ...o.snelheid }; else if (!liep) v = {};
      if (rustig()) return einde();
      vorige = performance.now(); rij = requestAnimationFrame(loop);
    },
  };
}
