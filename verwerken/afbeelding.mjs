// Afbeeldingen voor de app: drie formaten in WebP, zonder metadata en nooit vergroot.
import sharp from 'sharp';

const FORMATEN = { groot: [2400, 84], middel: [1200, 80], thumb: [640, 78] };

export async function formaten(bron) {
  const recht = await sharp(bron).rotate().toColourspace('srgb').png({ compressionLevel: 1 }).toBuffer();
  const bestanden = {};
  for (const [naam, [zijde, quality]] of Object.entries(FORMATEN)) bestanden[naam] = await sharp(recht).resize(zijde, zijde, { fit: 'inside', withoutEnlargement: true }).webp({ quality, effort: 6 }).toBuffer();
  const m = await sharp(bestanden.groot).metadata();
  const px = await sharp(recht).removeAlpha().resize(1, 1, { fit: 'fill' }).raw().toBuffer();
  return { bestanden, breedte: m.width, hoogte: m.height, kleur: '#' + [...px.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('') };
}

function los(A, b) { // Gauss-eliminatie, 8 onbekenden
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/** Zet een schuin gefotografeerd werk recht. hoeken: linksboven, rechtsboven, rechtsonder, linksonder. */
export async function rechtzetten(bron, hoeken) {
  const { data, info } = await sharp(bron).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const afstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), [lb, rb, ro, lo] = hoeken;
  const w = Math.round((afstand(lb, rb) + afstand(lo, ro)) / 2), h = Math.round((afstand(lb, lo) + afstand(rb, ro)) / 2);
  const naar = [[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]], A = [], b = [];
  naar.forEach(([x, y], i) => { const [u, v] = hoeken[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v); });
  const c = los(A, b), uit = Buffer.alloc(w * h * 3), klem = (v, m) => Math.max(0, Math.min(m, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = c[6] * x + c[7] * y + 1, u = klem((c[0] * x + c[1] * y + c[2]) / d, info.width - 1.001), v = klem((c[3] * x + c[4] * y + c[5]) / d, info.height - 1.001);
    const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, i = (y0 * info.width + x0) * 3, j = i + info.width * 3;
    for (let k = 0; k < 3; k++) uit[(y * w + x) * 3 + k] = (data[i + k] * (1 - fx) + data[i + 3 + k] * fx) * (1 - fy) + (data[j + k] * (1 - fx) + data[j + 3 + k] * fx) * fy;
  }
  return sharp(uit, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
}
