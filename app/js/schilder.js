// Schildert de zaal en de ezel in losse toetsen (stijl Zacht). Eén keer per maat, daarna hergebruikt.
const hex = (s) => s.split(' ').map((x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)));
const VERF = {
  licht: { muur: hex('#fffdf6 #fbf3e6 #f1ebec #e3e3ee #d3d9ea #c9cfe2'), plint: hex('#ffffff #e9e4f0 #d5d3e6'), vloer: hex('#f3d3a4 #e8bd8b #d9a67c #c7937c #b48a92 #a58aa6'), zon: hex('#fff0c4 #ffe3a6 #fbd6a0'), hout: hex('#e0a96a #c98a50 #a9693f #85506a #6a4a78'), schaduw: hex('#8f78a0 #7d6c9c #9a7f94') },
  donker: { muur: hex('#4a4d6c #3f4362 #353a58 #2c314d #262a44 #20243b'), plint: hex('#5b5c7c #494a69 #3c3e5b'), vloer: hex('#8a6460 #74525a #604555 #4e3a50 #3f3149 #342a42'), zon: hex('#c79a76 #a97d6c #94706a'), hout: hex('#d79a5e #b5774a #8e5846 #67435a #4a3659'), schaduw: hex('#241d38 #2b2240 #1e1a33') },
};
export const RICHEL = 236; // van de onderrand van het scherm tot de richel waar het werk op staat
const VLOER = 214, VOET = 161;

const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const rgb = (k, d) => `rgb(${k.map((v) => klem(v + d, 0, 255) | 0)})`;

function kwast(b, h, zaad) {
  const doek = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), x = doek.getContext('2d');
  doek.width = b * d; doek.height = h * d; x.scale(d, d); x.lineCap = 'round';
  const R = () => { zaad = (zaad * 1664525 + 1013904223) >>> 0; return zaad / 4294967296; };
  return {
    doek, x, R,
    kies: (a) => a[(R() * a.length) | 0],
    tint: (a, v) => a[klem(Math.round(v * (a.length - 1) + (R() - 0.5) * 1.7), 0, a.length - 1)],
    /** Eén toets: een paar haren naast elkaar, elk iets lichter of donkerder. */
    toets(px, py, hoek, l, w, kleur, krom = 0) {
      const n = Math.max(2, Math.round(w / 1.7)), dx = Math.cos(hoek), dy = Math.sin(hoek);
      x.lineWidth = (w / n) * 1.45;
      for (let i = 0; i < n; i++) {
        const o = (i / (n - 1) - 0.5) * w, s = (R() - 0.5) * l * 0.25, e = l / 2 + s, q = -l / 2 + s, ax = px - dy * o, ay = py + dx * o;
        x.strokeStyle = rgb(kleur, (i === 0 ? 13 : i === n - 1 ? -13 : 0) + (R() - 0.5) * 12);
        x.beginPath(); x.moveTo(ax + dx * q, ay + dy * q); x.quadraticCurveTo(ax - dy * krom, ay + dx * krom, ax + dx * e, ay + dy * e); x.stroke();
      }
    },
  };
}

export function schilderZaal(b, h, modus) {
  const k = kwast(b, h, 7), { x, R } = k, V = VERF[modus], y0 = h - VLOER, cx = b / 2;
  const licht = (px, py) => Math.min(1, Math.hypot((px - cx) / (b * 0.72), (py - h * 0.3) / (h * 0.52)));
  const zonvlek = (px, py) => { const v = py - y0, u = px - (cx - 39) - v * 0.9; return v > 22 && v < 150 && ((u > -120 && u < -34) || (u > -18 && u < 68)); };
  x.fillStyle = rgb(V.muur[2], 0); x.fillRect(0, 0, b, y0);
  x.fillStyle = rgb(V.vloer[2], 0); x.fillRect(0, y0, b, VLOER);
  for (let i = 0; i < (b * y0) / 60; i++) { const px = R() * (b + 20) - 10, py = R() * (y0 + 4) - 4; k.toets(px, py, -0.75 + (R() - 0.5) * 0.9, 12 + R() * 12, 5 + R() * 4, k.tint(V.muur, licht(px, py)), (R() - 0.5) * 3); }
  for (let i = 0; i < (b * VLOER) / 46; i++) { const py = y0 + 3 + R() * VLOER, px = R() * (b + 20) - 10, d = (py - y0) / VLOER; k.toets(px, py, (R() - 0.5) * 0.16, 14 + R() * 16, 3.5 + d * 4.5, zonvlek(px, py) && R() < 0.78 ? k.kies(V.zon) : k.tint(V.vloer, 0.15 + d * 0.65), (R() - 0.5) * 2); }
  for (let px = -6; px < b + 10; px += 7) k.toets(px + R() * 4, y0 - 4 + (R() - 0.5) * 2, (R() - 0.5) * 0.12, 15 + R() * 9, 8, k.kies(V.plint));
  return k.doek;
}

export function schilderEzel(b, h, kader, modus) {
  const k = kwast(b, h, 99), { x, R } = k, V = VERF[modus];
  const c = b / 2, y = h - RICHEL, top = Math.max(14, kader.y - 58), voet = h - VOET, s = Math.min(b * 0.36, 150), l = Math.min(kader.b * 0.94, b - 40) / 2;
  for (let i = 0; i < 80; i++) { const a = R() * 6.283, q = Math.sqrt(R()); k.toets(c + 16 + Math.cos(a) * q * (s + 26), voet + 1 + Math.sin(a) * q * 9, (R() - 0.5) * 0.15, 14 + R() * 12, 4, k.kies(V.schaduw)); }
  // Balken: van, naar, breedte en hoe donker.
  for (const [x0, y0, x1, y1, w, ton] of [[c + 2, top + 30, c + 20, voet - 26, 8, 0.95], [c - 9, top + 16, c - s, voet, 13, 0.35], [c + 9, top + 16, c + s, voet, 13, 0.45], [c - s * 0.88, y + 45, c + s * 0.88, y + 45, 9, 0.5], [c, top, c, y + 48, 15, 0.4], [c - 25, kader.y - 6, c + 25, kader.y - 6, 12, 0.3], [c - l, y + 8, c + l, y + 8, 16, 0.25]]) {
    const L = Math.hypot(x1 - x0, y1 - y0), hoek = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(hoek), ny = Math.cos(hoek), liggend = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    x.lineCap = 'butt'; x.strokeStyle = rgb(V.hout[Math.round(ton * 4)], 0); x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.lineCap = 'round';
    for (let i = 0; i < (L * w) / 30; i++) { const u = R(), o = (R() - 0.5) * (w - 3), donker = (liggend ? ny * o : nx * o) / w + 0.5; k.toets(x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o, hoek + (R() - 0.5) * 0.3, Math.min(L * 0.5, 9 + R() * 10), 3.6, k.tint(V.hout, klem(ton * 0.55 + donker * 0.62 - 0.08, 0, 1))); }
  }
  for (const [ky, r] of [[kader.y - 22, 5], [y + 45, 5.5]]) for (const [o, m, t] of [[0, 1, 3], [-1.5, 0.42, 0]]) { x.fillStyle = rgb(V.hout[t], 0); x.beginPath(); x.arc(c + o, ky + o, r * m, 0, 7); x.fill(); }
  return k.doek;
}

/* sokkel voor een beeld, en een lijst voor een beeld zonder uitsnede */
const STEEN = { licht: hex('#fffaf0 #f3ebe4 #e0d7dc #c3b9cd #9d92b3'), donker: hex('#a7a0b2 #87819a #6b6785 #514e6e #3a3856') };

function vlak(k, x0, y0, b, h, toon, dicht = 26) {
  const { x, R } = k; x.save(); x.beginPath(); x.rect(x0, y0, b, h); x.clip();
  x.fillStyle = rgb(k.S[Math.round(toon(0.5, 0.5) * 4)], 0); x.fillRect(x0, y0, b, h);
  for (let i = 0; i < (b * h) / dicht; i++) { const u = R(), v = R(); k.toets(x0 + u * b, y0 + v * h, (h > b ? 1.45 : 0.05) + (R() - 0.5) * 0.7, 9 + R() * 11, 4 + R() * 2.5, k.tint(k.S, klem(toon(u, v), 0, 1)), (R() - 0.5) * 2); }
  x.restore();
}

/** Sokkel onder een beeld. midden en breed: waar de voet van het beeld staat. top: bovenkant van de sokkel. */
export function schilderSokkel(b, h, { midden, breed, top }, modus) {
  const k = kwast(b, h, 41), { x, R } = k, V = VERF[modus]; k.S = STEEN[modus];
  const voet = h - VOET, w = klem(breed + 14, 84, b - 24), s = w - 18, l = midden - w / 2, hoog = voet - top;
  for (let i = 0; i < 130; i++) { const u = R(); k.toets(midden + 10 + (u - 0.36) * (w + 60), voet + 1 + (R() - 0.5) * 15, (R() - 0.5) * 0.15, 14 + R() * 14, 4.5, k.kies(V.schaduw)); }
  const rond = (u, v) => 0.12 + u * 0.55 + v * 0.1;
  vlak(k, l + 9, top + 12, s, hoog - 24, rond);
  // schaduw van de plaat op de schacht
  for (let px = l + 10; px < l + 9 + s; px += 6) k.toets(px, top + 18, (R() - 0.5) * 0.2, 12, 5, k.tint(k.S, 0.55 + ((px - l) / w) * 0.4));
  vlak(k, l, top, w, 14, (u) => 0.02 + u * 0.4, 14);
  vlak(k, l - 1, voet - 14, w + 2, 15, (u) => 0.1 + u * 0.55, 14);
  // licht op de bovenrand, en de schaduw van het beeld zelf
  for (let px = l + 5; px < l + w - 4; px += 8) k.toets(px, top + 1.5, 0, 12, 3, k.S[0]);
  for (let i = 0; i < breed / 3; i++) k.toets(midden + 5 + (R() - 0.5) * breed * 0.95, top + 2 + R() * 3, 0, 12, 3, k.tint(k.S, 0.85));
  return k.doek;
}

/** Lijst rond een foto die aan de wand hangt. */
export function schilderLijst(b, h, r, modus) {
  const k = kwast(b, h, 17), { x, R } = k, V = VERF[modus], d = 13;
  for (let i = 0; i < (r.b + r.h) / 2.2; i++) { const u = R(), onder = R() < r.b / (r.b + r.h); k.toets(onder ? r.x + u * r.b + 8 : r.x + r.b + d + 5 + R() * 5, onder ? r.y + r.h + d + 5 + R() * 6 : r.y + u * r.h + 8, onder ? 0 : 1.57, 16, 5, k.tint(V.muur, 0.95)); }
  for (const [px, py, bb, hh, ton] of [[r.x - d, r.y - d, r.b + 2 * d, d, 0.12], [r.x - d, r.y, d, r.h, 0.25], [r.x + r.b, r.y, d, r.h, 0.55], [r.x - d, r.y + r.h, r.b + 2 * d, d, 0.62]]) {
    x.save(); x.beginPath(); x.rect(px, py, bb, hh); x.clip(); x.fillStyle = rgb(V.hout[Math.round(ton * 4)], 0); x.fillRect(px, py, bb, hh);
    const lig = bb > hh; for (let i = 0; i < (bb * hh) / 16; i++) { const v = R(); k.toets(px + (lig ? R() : v) * bb, py + (lig ? v : R()) * hh, lig ? 0 : 1.57, 12 + R() * 10, 3.4, k.tint(V.hout, klem(ton + (v - 0.5) * 0.5, 0, 1))); }
    x.restore();
  }
  return k.doek;
}
