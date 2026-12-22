// Houdt de app, de collectiedata en de thumbnails offline beschikbaar.
// Het buildscript vult BESTANDEN (pad: hash). Op dit adres staan meer apps, dus we raken alleen eigen caches aan.
const BESTANDEN = {}; // GEVULD DOOR scripts/bouw.mjs
const GROOT = []; // grote afbeeldingen: pas bewaard als ze bekeken zijn
const VERSIE = '0';
const VOOR = 'mijn-museum-app-', CACHE = VOOR + VERSIE;
const CACHE_GROOT = 'mijn-museum-groot';
const adres = (p) => new URL(p, registration.scope).href;

const hash = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');

async function vul() {
  const nieuw = await caches.open(CACHE), oud = [];
  for (const n of await caches.keys()) if (n.startsWith(VOOR) && n !== CACHE) oud.push(await caches.open(n));
  await Promise.all(Object.entries(BESTANDEN).map(async ([pad, h]) => {
    const u = adres(pad);
    for (const c of oud) { const r = await c.match(u); if (r && r.headers.get('x-hash') === h) return nieuw.put(u, r); }
    const r = await fetch(u, { cache: 'reload' }), inhoud = await r.arrayBuffer();
    // Tijdens het publiceren kan een oud bestand meekomen; dan de volgende keer opnieuw.
    if (!r.ok || (await hash(inhoud)) !== h) throw new Error('nog niet compleet: ' + pad);
    return nieuw.put(u, new Response(inhoud, { headers: { 'content-type': r.headers.get('content-type') ?? '', 'x-hash': h } }));
  }));
}

addEventListener('install', (e) => e.waitUntil(vul().then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(VOOR) && n !== CACHE) await caches.delete(n);
  const groot = await caches.open(CACHE_GROOT), blijft = new Set(GROOT.map(adres));
  for (const v of await groot.keys()) if (!blijft.has(v.url)) await groot.delete(v);
  await clients.claim();
})()));

addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  const pad = e.request.mode === 'navigate' ? 'index.html' : u.pathname.slice(new URL(registration.scope).pathname.length);
  if (GROOT.includes(pad)) return e.respondWith((async () => {
    const c = await caches.open(CACHE_GROOT), al = await c.match(u.href);
    if (al) return al;
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.put(u.href, r.clone()).catch(() => {}));
    return r;
  })());
  // caches.match met cacheName maakt een al opgeruimde cache niet opnieuw aan, caches.open wel.
  if (pad in BESTANDEN) e.respondWith((async () => (await caches.match(adres(pad), { cacheName: CACHE })) ?? (await caches.match(adres(pad))) ?? fetch(e.request))());
});
