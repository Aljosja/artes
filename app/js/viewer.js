// De viewer: een werk op de ezel, op volledig scherm, zoomen, swipen en sluiten.
// Elke stap is een stap in de geschiedenis (galerij, ezel, volledig scherm, info), zodat de terugknop vanzelf klopt.
import { $, el, meld } from './dom.js';
import { geenBeeld } from './galerij.js';
import { schilderZaal, schilderEzel, RICHEL } from './schilder.js';
import { lees, wijzig } from './opslag.js';
import { RUST, MAX, zoomOp, binnen } from './zoom.js';
import { vraagOver, claudeLink } from './vraag.js';

const TUSSEN = 20, DUBBELTIK = 260;
const donker = matchMedia('(prefers-color-scheme: dark)');
const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);

export function maakViewer({ info, corrigeren, bijSluiten }) {
  const viewer = $('viewer'), baan = $('baan');
  let lijst = [], nu = 0, z = RUST, dias = [], open = false, terugNaar = null, uitgesteld;

  const scherm = () => ({ b: viewer.clientWidth, h: viewer.clientHeight });
  const modus = () => (donker.matches ? 'donker' : 'licht');
  const vol = () => viewer.classList.contains('vol');
  const werk = () => lijst[nu];

  /* plaats van het werk op de ezel en op volledig scherm */
  function kaderVan(w, opVol = vol()) {
    const { b, h } = scherm(), r = verhouding(w);
    if (opVol) { const kb = Math.min(b, h * r); return { b: kb, h: kb / r, x: (b - kb) / 2, y: (h - kb / r) / 2 }; }
    const kb = Math.max(60, Math.min(b - 44, 620, (h - RICHEL - 62) * r));
    return { b: kb, h: kb / r, x: (b - kb) / 2, y: h - RICHEL - kb / r };
  }

  /* zaal en ezel: één keer schilderen per maat */
  let zaalSleutel = ''; const ezels = new Map();
  function zaal() {
    const { b, h } = scherm(), s = [b, h, modus()].join();
    if (s === zaalSleutel || !b) return;
    zaalSleutel = s; ezels.clear(); $('zaal').replaceChildren(schilderZaal(b, h, modus()));
  }
  function ezel(w) {
    const { b, h } = scherm(), k = kaderVan(w, false), s = [k.b | 0, k.y | 0].join();
    if (!ezels.has(s)) { if (ezels.size > 9) ezels.delete(ezels.keys().next().value); ezels.set(s, schilderEzel(b, h, k, modus())); }
    const bron = ezels.get(s), c = el('canvas', { className: 'ezel', width: bron.width, height: bron.height });
    c.getContext('2d').drawImage(bron, 0, 0);
    return c;
  }

  /* drie dia's: vorige, huidige, volgende */
  function maakDia(n) {
    const w = lijst[n], d = el('div', { className: 'dia' });
    if (!w) return Object.assign(d, { leeg: true });
    d.werk = w;
    d.doek = el('div', { className: 'doek', style: { backgroundColor: w.afbeelding?.kleur ?? '' } }, w.afbeelding ? el('img', { src: w.afbeelding.thumb, alt: w.titel ?? 'Onbekend werk', draggable: false }) : geenBeeld(w));
    d.append(d.doek); plaats(d);
    return d;
  }
  function plaats(d) {
    if (d.leeg) return;
    d.kader = kaderVan(d.werk);
    Object.assign(d.doek.style, { left: d.kader.x + 'px', top: d.kader.y + 'px', width: d.kader.b + 'px', height: d.kader.h + 'px', transform: '' });
  }
  const metEzel = (d) => { if (!d.leeg && !d.querySelector('.ezel')) d.prepend(ezel(d.werk)); };
  function laag(d, formaat) {
    const a = d.werk?.afbeelding;
    if (!a || d.doek.querySelector(`[data-f=${formaat}]`)) return Promise.resolve();
    const i = el('img', { alt: '', draggable: false }); i.dataset.f = formaat; i.src = a[formaat];
    return i.decode().then(() => { d.doek.append(i); requestAnimationFrame(() => i.classList.add('zichtbaar')); });
  }
  function laadHuidige() {
    const d = dias[1], w = d.werk;
    laag(d, 'middel').catch(() => {}).then(() => laag(d, 'groot')).catch(() => { if (open && werk() === w) meld(navigator.onLine ? 'De grote afbeelding laden lukt niet' : 'Geen internet: je ziet de kleine versie'); });
    clearTimeout(uitgesteld);
    uitgesteld = setTimeout(() => dias.forEach((x) => { metEzel(x); if (!x.leeg) laag(x, 'middel').catch(() => {}); }), 350);
  }

  const zetBaan = (dx, rustig) => dias.forEach((d, i) => { d.classList.toggle('rustig', !!rustig); d.style.transform = `translate3d(${(i - 1) * (scherm().b + TUSSEN) + dx}px,0,0)`; });
  const zetWerk = (rustig) => { const { doek } = dias[1]; doek.classList.toggle('rustig', !!rustig); doek.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.s})`; viewer.classList.toggle('ingezoomd', z.s > 1.02); };

  function bouw() {
    zaal(); z = RUST; viewer.classList.remove('ingezoomd');
    dias = [nu - 1, nu, nu + 1].map(maakDia); metEzel(dias[1]);
    baan.replaceChildren(...dias); zetBaan(0); bijschrift(); laadHuidige();
  }
  function bijschrift() {
    const w = werk(), vraag = vraagOver(w);
    $('bordje').replaceChildren(el('b', {}, w.titel ?? 'Onbekend werk'), el('span', {}, [w.kunstenaar?.naam, w.datering?.tekst].filter(Boolean).join(', ') || 'Nakijken'));
    $('vraag').hidden = !vraag; if (vraag) $('vraag').href = claudeLink(vraag);
    toonHart();
  }

  const toonHart = () => $('hart').setAttribute('aria-pressed', lees().favorieten.includes(werk().id));
  $('hart').onclick = () => {
    const { id } = werk();
    if (!wijzig((p) => { p.favorieten = p.favorieten.includes(id) ? p.favorieten.filter((x) => x !== id) : [...p.favorieten, id]; })) meld('Opslaan is niet gelukt op dit toestel');
    toonHart();
  };

  function schuif(r) {
    const n = nu + r;
    if (!r || n < 0 || n >= lijst.length) return zetBaan(0, true);
    dias[1].doek.style.transform = ''; nu = n; z = RUST; viewer.classList.remove('ingezoomd');
    const nieuw = maakDia(n + r);
    if (r > 0) { dias.shift().remove(); dias.push(nieuw); baan.append(nieuw); } else { dias.pop().remove(); dias.unshift(nieuw); baan.prepend(nieuw); }
    nieuw.style.transform = `translate3d(${r * (scherm().b + TUSSEN)}px,0,0)`;
    metEzel(dias[1]); void baan.offsetWidth; zetBaan(0, true); bijschrift(); laadHuidige();
    history.replaceState(stand(), '', adres());
  }

  /* volledig scherm */
  const stand = (extra) => ({ werk: werk().id, vol: vol(), info: info.isOpen(), corrigeren: corrigeren.isOpen(), ...extra });
  const adres = () => '#werk/' + encodeURIComponent(werk().id);
  function wisselVol(aan) {
    if (aan === vol()) return;
    const d = dias[1], oud = d.kader, oz = z;
    viewer.classList.toggle('vol', aan); dias.forEach(plaats);
    // Het werk blijft eerst staan waar het stond en beweegt dan naar zijn nieuwe plek.
    z = { s: (oud.b * oz.s) / d.kader.b, x: oud.x + oz.x - d.kader.x, y: oud.y + oz.y - d.kader.y };
    d.doek.classList.remove('rustig'); d.doek.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.s})`; void d.doek.offsetWidth;
    z = aan ? binnen(z, d.kader, scherm()) : RUST; zetWerk(true);
  }
  function naarVol() { if (!vol() && werk().afbeelding) { wisselVol(true); history.pushState(stand(), '', adres()); } }

  /* gebaren */
  const vingers = new Map(); let g = null, tik = null, tikKlok;
  const punt = (e) => { const r = viewer.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const twee = () => { const [a, b] = [...vingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  const sleep = (dy) => { baan.style.transition = dy ? 'none' : ''; baan.style.transform = dy ? `translateY(${dy}px) scale(${1 - Math.min(0.14, dy / 2400)})` : ''; };
  const opWerk = (p) => { const k = dias[1].kader; return p.x >= k.x && p.x <= k.x + k.b && p.y >= k.y && p.y <= k.y + k.h; };

  viewer.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button, a')) return;
    viewer.setPointerCapture(e.pointerId); vingers.set(e.pointerId, punt(e));
    if (vingers.size === 1) g = { soort: '', ...punt(e), z, tijd: e.timeStamp, dx: 0, dy: 0 };
    if (vingers.size === 2 && werk().afbeelding) { zetBaan(0, g?.soort === 'opzij'); sleep(0); clearTimeout(tikKlok); tik = null; g = { soort: 'knijp', m: twee() }; }
  });
  viewer.addEventListener('pointermove', (e) => {
    if (!g || !vingers.has(e.pointerId)) return;
    vingers.set(e.pointerId, punt(e));
    if (g.soort === 'knijp') {
      if (vingers.size < 2) return;
      const m = twee(); z = { ...z, x: z.x + m.x - g.m.x, y: z.y + m.y - g.m.y };
      z = zoomOp(z, dias[1].kader, m, Math.min(MAX, Math.max(0.8, (z.s * m.d) / g.m.d))); g.m = m; return zetWerk();
    }
    const p = punt(e); g.dx = p.x - g.x; g.dy = p.y - g.y;
    if (!g.soort && Math.hypot(g.dx, g.dy) > 7) g.soort = z.s > 1.02 ? 'verschuif' : Math.abs(g.dx) > Math.abs(g.dy) ? 'opzij' : g.dy > 0 ? 'omlaag' : 'omhoog';
    if (g.soort === 'verschuif') { z = { s: z.s, x: g.z.x + g.dx, y: g.z.y + g.dy }; zetWerk(); }
    if (g.soort === 'opzij') zetBaan((!nu && g.dx > 0) || (nu === lijst.length - 1 && g.dx < 0) ? g.dx * 0.3 : g.dx);
    if (g.soort === 'omlaag') sleep(Math.max(0, g.dy));
  });
  function los(e) {
    if (!vingers.delete(e.pointerId) || !g) return;
    const { soort, dx, dy, tijd } = g, p = punt(e), af = e.type === 'pointercancel', duur = Math.max(1, e.timeStamp - tijd); g = null;
    if (soort === 'knijp') {
      if (!vol() && z.s > 1.02) naarVol(); else { z = binnen(z, dias[1].kader, scherm()); zetWerk(true); }
      const [rest] = vingers.values(); if (rest) g = { soort: z.s > 1.02 ? 'verschuif' : 'klaar', ...rest, z, tijd: e.timeStamp, dx: 0, dy: 0 };
    } else if (soort === 'verschuif') { z = binnen(z, dias[1].kader, scherm()); zetWerk(true); }
    else if (soort === 'opzij') schuif(!af && (Math.abs(dx) > scherm().b * 0.28 || (Math.abs(dx) > 24 && Math.abs(dx) / duur > 0.35)) ? -Math.sign(dx) : 0);
    else if (soort === 'omlaag') { sleep(0); if (!af && (dy > 110 || (dy > 30 && dy / duur > 0.5))) history.back(); }
    else if (soort === 'omhoog') { if (!af && dy < -50 && !vol()) toonInfo(); }
    else if (!soort && !af && (vol() || opWerk(p))) tikOp(p, e.timeStamp);
  }
  // Anders ziet Chrome een veeg ook als scrollen en negeert hij vlak daarna een tik op een knop.
  viewer.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  viewer.addEventListener('pointerup', los); viewer.addEventListener('pointercancel', los);

  function tikOp(p, tijd) {
    if (!werk().afbeelding) return;
    clearTimeout(tikKlok);
    if (tik && tijd - tik.tijd < DUBBELTIK + 40 && Math.hypot(p.x - tik.x, p.y - tik.y) < 40) { tik = null; return dubbeltik(p); }
    tik = { ...p, tijd };
    // Even wachten: misschien wordt het een dubbeltik.
    if (!vol()) tikKlok = setTimeout(() => { tik = null; if (open) naarVol(); }, DUBBELTIK);
  }
  function dubbeltik(p) {
    if (z.s > 1.02) z = RUST;
    else {
      const k = dias[1].kader, u = (p.x - k.x) / k.b, v = (p.y - k.y) / k.h; // zelfde plek op het werk
      naarVol(); const n = dias[1].kader, q = { x: n.x + u * n.b, y: n.y + v * n.h };
      z = binnen(zoomOp(RUST, n, q, 2.6), n, scherm());
    }
    zetWerk(true);
  }
  viewer.addEventListener('wheel', (e) => {
    e.preventDefault(); if (!werk().afbeelding) return;
    if (e.deltaY < 0) naarVol(); if (!vol()) return;
    z = binnen(zoomOp(z, dias[1].kader, punt(e), Math.min(MAX, Math.max(1, z.s * Math.exp(-e.deltaY / 400)))), dias[1].kader, scherm()); zetWerk();
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!open || e.target.matches?.('textarea, input, select') || $('dialoog').open) return;
    if (e.key === 'Escape') history.back();
    else if (info.isOpen()) return;
    else if (e.key === 'ArrowRight') schuif(1); else if (e.key === 'ArrowLeft') schuif(-1);
    else if (e.key === 'Enter' && !e.target.closest?.('button, a')) naarVol();
  });

  /* info */
  function toonInfo() { if (info.isOpen()) return; info.open(werk()); viewer.inert = true; history.pushState(stand(), '', adres()); }
  $('bordje').onclick = $('naar-info').onclick = toonInfo;
  $('dicht').onclick = () => history.back();
  function naarCorrigeren() { corrigeren.open(werk()); history.pushState(stand(), '', adres()); }

  function maat() { if (!open) return; if (info.isOpen()) { zaalSleutel = ''; return; } bouw(); }
  let gemeten = ''; new ResizeObserver(() => { const s = Object.values(scherm()).join(); if (s !== gemeten) { gemeten = s; maat(); } }).observe(viewer);
  donker.addEventListener('change', maat);

  function toon(id, werken, n) {
    lijst = werken; nu = n ?? Math.max(0, werken.findIndex((w) => w.id === id));
    open = true; viewer.classList.remove('vol'); viewer.classList.add('open'); viewer.inert = false; document.documentElement.classList.add('vast'); $('galerij').inert = true;
    gemeten = Object.values(scherm()).join(); bouw(); $('dicht').focus({ preventScroll: true });
  }
  function verberg() {
    if (!open) return;
    open = false; clearTimeout(tikKlok); clearTimeout(uitgesteld); if (corrigeren.isOpen()) corrigeren.dicht(); info.dicht();
    viewer.classList.remove('open', 'vol', 'ingezoomd'); viewer.inert = true; document.documentElement.classList.remove('vast'); $('galerij').inert = false;
    bijSluiten(werk(), nu);
  }

  return {
    isOpen: () => open,
    voorbereiden: zaal,
    naarCorrigeren,
    /** Toont de gecorrigeerde werken; de volgorde blijft gelijk tot de viewer sluit. */
    ververs(werken) {
      lijst = lijst.map((w) => werken.find((x) => x.id === w.id) ?? w);
      if (!open) return;
      bijschrift(); info.vul(werk()); zaalSleutel = ''; // de rest tekent opnieuw als info sluit
    },
    /** Opent werk n uit de lijst, vanuit de galerij of een andere lijst. */
    open(werken, n) { toon(null, werken, n); history.pushState(stand(), '', adres()); },
    /** Zet het scherm gelijk met de geschiedenis: na de terugknop, vooruit of herladen. */
    volg(s, werken) {
      if (corrigeren.isOpen()) {
        if (s?.corrigeren) return;
        // Terug met iets dat nog niet is opgeslagen: blijf staan en vraag het eerst.
        if (corrigeren.vuil()) { history.forward(); return corrigeren.vraagWeg(); }
        corrigeren.dicht();
      }
      if (!s?.werk || !werken.some((w) => w.id === s.werk)) return verberg();
      if (!open) toon(s.werk, werken);
      if (!s.info && info.isOpen()) { info.dicht(); viewer.inert = false; $('naar-info').focus({ preventScroll: true }); if (!zaalSleutel) bouw(); }
      wisselVol(!!s.vol);
      if (s.info && !info.isOpen()) { info.open(werk()); viewer.inert = true; }
      if (s.corrigeren) corrigeren.open(werk());
      history.replaceState(stand(), '', adres()); // na swipen hoort hier het huidige werk
    },
  };
}
