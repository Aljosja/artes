// Bouwt de app met een verzonnen collectie en opent hem in een nagebootste telefoon.
import sharp from 'sharp';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

import { collectie, DATUMS } from './collectie.mjs';
export { collectie, DATUMS };
const { chromium } = createRequire(import.meta.url)('playwright');
export async function maakData(c, map = mkdtempSync(join(tmpdir(), 'museum-data-'))) {
  mkdirSync(join(map, 'img'), { recursive: true });
  writeFileSync(join(map, 'collectie.json'), JSON.stringify(c));
  await Promise.all(c.werken.filter((w) => w.afbeelding).flatMap((w) => [['thumb', 0.4], ['middel', 0.7], ['groot', 1]].map(async ([f, s]) => {
    const b = Math.round(w.afbeelding.breedte * s), h = Math.round(w.afbeelding.hoogte * s);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}"><rect width="100%" height="100%" fill="${w.afbeelding.kleur}"/><circle cx="50%" cy="35%" r="20%" fill="#f2c84b"/></svg>`;
    writeFileSync(join(map, 'img', `${w.id}-${f}.webp`), await sharp(Buffer.from(svg)).webp().toBuffer());
  })));
  await Promise.all(c.werken.filter((w) => w.afbeelding?.uitsnede).map(async (w) => writeFileSync(join(map, 'img', `${w.id}-los.webp`), await sharp({ create: { width: 200, height: 400, channels: 4, background: '#e8e0d8' } }).webp().toBuffer())));
  return map;
}
export function bouw(data, doel = mkdtempSync(join(tmpdir(), 'museum-app-'))) { execFileSync('node', ['scripts/bouw.mjs', data, doel]); return doel; }

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain' };
/** Serveert zoals GitHub Pages, onder /artes/. */
export function server(map) {
  const s = { map, verzoeken: [] };
  const h = createServer((q, r) => {
    s.verzoeken.push(q.url);
    const p = new URL(q.url, 'http://x').pathname, f = p.startsWith('/artes/') && join(s.map, p.slice(7) || 'index.html');
    if (!f || !existsSync(f) || !extname(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[extname(f)], 'cache-control': 'max-age=600' }); r.end(readFileSync(f));
  });
  return new Promise((k) => servers.push(() => { h.closeAllConnections(); h.close(); }) && h.listen(0, '127.0.0.1', () => k(Object.assign(s, { url: `http://127.0.0.1:${h.address().port}/artes/`, stop: () => { h.closeAllConnections(); h.close(); } }))));
}

let browser; const servers = [];
export async function telefoon(url, { datums = DATUMS, persoonlijk = {}, ...opties } = {}) {
  browser ??= await chromium.launch();
  const c = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, locale: 'nl-NL', ...opties });
  const p = await c.newPage(), fouten = [];
  p.on('pageerror', (e) => fouten.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && fouten.push(m.text()));
  if (datums) {
    await c.addInitScript(([d, x]) => { if (location.protocol !== 'about:' && !localStorage.getItem('gezaaid')) { localStorage.setItem('gezaaid', '1'); localStorage.setItem('mijn-museum', JSON.stringify({ favorieten: [], notities: {}, datums: d, ...x })); } }, [datums, persoonlijk]);
  }
  if (url) { await p.goto(url); await p.waitForSelector('.bezoek, .uitleg'); }
  return Object.assign(p, { fouten, klaar: async () => { await c.close(); if (fouten.length) throw new Error('Fouten op de pagina: ' + fouten.join('; ')); } });
}
export const sluitBrowser = async () => { servers.forEach((stop) => stop()); await browser?.close(); browser = null; };
export const swKlaar = (p) => p.evaluate(async () => { await navigator.serviceWorker.ready; while (!navigator.serviceWorker.controller) await new Promise((r) => setTimeout(r, 50)); });
/** Wacht tot de nieuwe versie met deze tekst in de collectiedata klaarstaat. */
export const nieuweVersie = (p, tekst) => p.evaluate(async (t) => { for (;;) { const r = await navigator.serviceWorker.getRegistration(), d = await caches.match(new URL('data/collectie.json', location.href)); if (d && (await d.text()).includes(t) && r.active?.state === 'activated' && !r.installing && !r.waiting) return; await new Promise((k) => setTimeout(k, 50)); } }, tekst);
export const bezoeken = (p) => p.$$eval('.bezoek', (s) => s.map((x) => ({ kop: x.querySelector('h2').textContent, sub: x.querySelector('p').textContent, werken: [...x.querySelectorAll('.tegel')].map((t) => t.querySelector('b')?.textContent ?? t.querySelector('.geen-beeld').firstChild.textContent) })));
export const tekst = (p, s) => p.textContent(s);

/* gebaren met echte aanraakgebeurtenissen */
export async function vinger(p, stappen, na = 450) {
  const cdp = (p.cdp ??= await p.context().newCDPSession(p)), stuur = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints, timestamp: (tijd += 0.016) });
  // Vaste tijdstippen: anders bepaalt de drukte op de testmachine hoe snel de vinger ging.
  let tijd = Date.now() / 1000;
  await stuur('touchStart', stappen[0]);
  for (const s of stappen.slice(1)) { await stuur('touchMove', s); await p.waitForTimeout(12); }
  await stuur('touchEnd', []); await p.waitForTimeout(na);
}
const lijn = (x, y, X, Y, n = 8) => Array.from({ length: n + 1 }, (_, i) => [{ x: x + ((X - x) * i) / n, y: y + ((Y - y) * i) / n, id: 1 }]);
export const veeg = { links: (p) => vinger(p, lijn(300, 330, 80, 335)), rechts: (p) => vinger(p, lijn(80, 330, 300, 335)), omlaag: (p) => vinger(p, lijn(200, 250, 205, 520)) };
export const knijpUit = (p) => vinger(p, Array.from({ length: 9 }, (_, i) => [{ x: 180 - i * 10, y: 330, id: 1 }, { x: 210 + i * 10, y: 330, id: 2 }]));
export const tik = async (p, x = 195, y = 330, na = 700) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(na); };
/** Twee tikken vlak na elkaar, met vaste tijdstippen zoals bij vinger. */
export async function dubbeltik(p, x, y, na = 700) {
  const cdp = (p.cdp ??= await p.context().newCDPSession(p)), t = Date.now() / 1000;
  for (const [type, na0] of [['touchStart', 0], ['touchEnd', 0.03], ['touchStart', 0.12], ['touchEnd', 0.15]]) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [{ x, y, id: 1 }] : [], timestamp: t + na0 });
  await p.waitForTimeout(na);
}
export const tikTegel = async (p, n) => { await p.tap(`.tegel[data-n="${n}"]`); await p.waitForTimeout(400); };
export const terug = async (p) => { await p.goBack(); await p.waitForTimeout(400); };
/** Wat er nu te zien is. */
export const beeld = (p) => p.evaluate(() => {
  const v = document.getElementById('viewer');
  if (!v.classList.contains('open')) return { scherm: 'galerij' };
  const r = document.querySelectorAll('.dia')[1].querySelector('.doek').getBoundingClientRect(), info = document.getElementById('info').classList.contains('open');
  return { scherm: info ? 'info' : v.classList.contains('vol') ? 'vol' : 'ezel', titel: document.querySelector('#bordje b').textContent, b: Math.round(r.width), h: Math.round(r.height), ezel: getComputedStyle(document.getElementById('zaal')).visibility };
});
