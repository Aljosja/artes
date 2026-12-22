// Rekenen aan zoomen en schuiven. kader: { x, y, b, h } van het werk in rust; scherm: { b, h }.
export const RUST = { s: 1, x: 0, y: 0 };
export const MAX = 6;

/** Zoomt naar schaal s en houdt het punt onder de vinger op zijn plek. */
export function zoomOp(z, kader, punt, s) {
  const f = s / z.s, px = punt.x - kader.x, py = punt.y - kader.y;
  return { s, x: px - (px - z.x) * f, y: py - (py - z.y) * f };
}

/** Houdt het werk in beeld; helemaal uitgezoomd staat het weer op zijn plek. */
export function binnen(z, kader, scherm) {
  if (z.s <= 1.02) return RUST;
  const as = (o, lengte, v, t) => (lengte * z.s <= t ? (t - lengte * z.s) / 2 - o : Math.min(-o, Math.max(t - lengte * z.s - o, v)));
  return { s: Math.min(MAX, z.s), x: as(kader.x, kader.b, z.x, scherm.b), y: as(kader.y, kader.h, z.y, scherm.h) };
}

/** Tijdens het slepen mag het werk voorbij de rand, maar steeds zwaarder. */
export function rek(z, kader, scherm) {
  const g = binnen(z, kader, scherm), as = (v, b) => { const o = v - b; return b + (o * 0.5) / (1 + Math.abs(o) / 250); };
  return { s: z.s, x: as(z.x, g.x), y: as(z.y, g.y) };
}
