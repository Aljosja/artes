// De viewer: een werk op de ezel (een beeld op een sokkel of aan de wand), op volledig scherm, zoomen, swipen en sluiten.
// Elke stap is een stap in de geschiedenis (galerij, ezel, volledig scherm, info), zodat de terugknop vanzelf klopt.
import { $, el, meld } from './dom.js';
import { geenBeeld } from './galerij.js';
import { schilderZaal, schilderEzel, schilderSokkel, schilderLijst, RICHEL } from './schilder.js';
import { lees, wijzig } from './opslag.js';
import { RUST, MAX, zoomOp, binnen, rek } from './zoom.js';
import { maakVeer } from './veer.js';
import { vraagOver, claudeLink } from './vraag.js';
import { makersTekst } from './tekst.js';
import { bestandVan } from './modellen.js';

const TUSSEN = 20, DUBBELTIK = 260;
const donker = matchMedia('(prefers-color-scheme: dark)');
const verhouding = (w) => (w.afbeelding ? w.afbeelding.breedte / w.afbeelding.hoogte : 1);

export function maakViewer({ info, corrigeren, zoekPlek, bijSluiten }) {
  const viewer = $('viewer'), baan = $('baan');
  let lijst = [], nu = 0, dias = [], weg = [], open = false, uitgesteld;

  const scherm = () => ({ b: viewer.clientWidth, h: viewer.clientHeight });
  const modus = () => (donker.matches ? 'donker' : 'licht');
  const vol = () => viewer.classList.contains('vol');
  const werk = () => lijst[nu];

  /* ezel, sokkel of wand */
  const zonderLos = new Set(); // uitsneden die nu niet te laden zijn
  const opstelling = (w) => (w.soort !== 'beeld' ? 'ezel' : w.afbeelding?.uitsnede && !zonderLos.has(w.id) ? 'sokkel' : 'wand');

  /* plaats van het werk in de zaal en op volledig scherm */
  function kaderVan(w, opVol = vol()) {
    const { b, h } = scherm(), r = verhouding(w);
    if (opVol) { const kb = Math.min(b, h * r); return { b: kb, h: kb / r, x: (b - kb) / 2, y: (h - kb / r) / 2 }; }
    const o = opstelling(w), u = w.afbeelding?.uitsnede;
    if (o === 'sokkel') {
      // De maat volgt het uitgeknipte beeld; de rest van de afbeelding is hier onzichtbaar en mag buiten het scherm vallen.
      const q = (u.b * r) / u.h, ruim = Math.max(60, h - RICHEL - 40), hb = Math.min(ruim * (u.buste ? 0.62 : 1), Math.min(b - (u.buste ? 150 : 40), 620) / q), bb = hb * q;
      const top = h - RICHEL - Math.max(0, Math.min(130, (ruim - hb) * 0.6)), kh = hb / u.h, x = (b - bb) / 2, y = top - hb + 4;
      return { b: kh * r, h: kh, x: x - u.x * kh * r, y: y - u.y * kh, beeld: { b: bb, h: hb, x, y }, sokkel: { midden: x + (bb * (u.voet[0] + u.voet[1])) / 2, breed: bb * (u.voet[1] - u.voet[0]), top } };
    }
    if (o === 'wand') {
      const ruim = h - RICHEL - 24, kb = Math.max(60, Math.min(b - 84, 620, (ruim - 72) * r));
      return { b: kb, h: kb / r, x: (b - kb) / 2, y: 72 + Math.max(0, ruim - 72 - kb / r) / 2 };
    }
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
  function schilder(w) {
    const { b, h } = scherm(), k = kaderVan(w, false), o = opstelling(w), s = [o, k.b | 0, k.y | 0, k.sokkel?.midden | 0].join();
    if (!ezels.has(s)) { if (ezels.size > 9) ezels.delete(ezels.keys().next().value); ezels.set(s, o === 'sokkel' ? schilderSokkel(b, h, k.sokkel, modus()) : o === 'wand' ? schilderLijst(b, h, k, modus()) : schilderEzel(b, h, k, modus())); }
    return ezels.get(s);
  }
  function ezel(w) {
    const bron = schilder(w), c = el('canvas', { className: 'ezel', width: bron.width, height: bron.height });
    c.getContext('2d').drawImage(bron, 0, 0);
    return c;
  }

  /* drie dia's: vorige, huidige, volgende */
  function maakDia(n) {
    const w = lijst[n], d = el('div', { className: 'dia' });
    d.n = n;
    if (!w) return Object.assign(d, { leeg: true });
    d.werk = w;
    d.foto = el('div', { className: w.model ? 'foto model' : 'foto', style: { backgroundColor: w.afbeelding?.kleur ?? '' } }, w.afbeelding ? el('img', { src: w.afbeelding.thumb, alt: w.titel ?? 'Onbekend werk', draggable: false }) : geenBeeld(w));
    d.doek = el('div', { className: 'doek' }, d.foto);
    d.append(d.doek); plaats(d);
    if (opstelling(w) === 'sokkel') uitgeknipt(d);
    return d;
  }
  /** Legt de uitsnede over de afbeelding, precies op zijn plek. Lukt dat niet, dan gaat het beeld naar de wand. */
  function uitgeknipt(d) {
    const { uitsnede: u, los } = d.werk.afbeelding, i = el('img', { className: 'los', alt: '', draggable: false, style: { left: u.x * 100 + '%', top: u.y * 100 + '%', width: u.b * 100 + '%', height: u.h * 100 + '%' } });
    i.src = los;
    i.decode().then(() => { d.doek.append(i); void i.offsetWidth; d.classList.add('uitgeknipt'); }, () => {
      zonderLos.add(d.werk.id); if (!d.isConnected) return;
      d.querySelector('.ezel')?.remove();
      if (d !== dias[1] || !open) return plaats(d);
      const oud = d.kader; plaats(d); metEzel(d);
      if (!vol()) { vanaf(oud, d.kader); naarWerk(RUST); }
    });
  }
  function plaats(d) {
    if (d.leeg) return;
    d.kader = kaderVan(d.werk); d.dataset.opstelling = opstelling(d.werk);
    Object.assign(d.doek.style, { left: d.kader.x + 'px', top: d.kader.y + 'px', width: d.kader.b + 'px', height: d.kader.h + 'px', transform: '' });
  }
  const metEzel = (d) => { if (!d.leeg && !d.querySelector('.ezel')) d.prepend(ezel(d.werk)); };
  const w3d = (d) => !!d.werk?.model; // heeft maar één plaatje
  function laag(d, formaat) {
    const a = d.werk?.afbeelding;
    if (!a || w3d(d) || d.foto.querySelector(`[data-f=${formaat}]`)) return Promise.resolve();
    const i = el('img', { alt: '', draggable: false }); i.dataset.f = formaat; i.src = a[formaat];
    return i.decode().then(() => { d.foto.append(i); requestAnimationFrame(() => i.classList.add('zichtbaar')); });
  }
  function laadHuidige() {
    const d = dias[1], w = d.werk;
    laag(d, 'middel').catch(() => {}).then(totRust).then(() => laag(d, 'groot')).catch(() => { if (open && werk() === w) meld(navigator.onLine ? 'De grote afbeelding laden lukt niet' : 'Geen internet: je ziet de kleine versie'); });
    clearTimeout(uitgesteld);
    uitgesteld = setTimeout(() => dias.forEach((x) => { metEzel(x); if (!x.leeg) laag(x, 'middel').catch(() => {}); }), 350);
  }

  /* beweging: de baan met dia's (bx) en het werk zelf (z), allebei aan een veer */
  let bx = 0, z = RUST, doel = RUST, snel = null;
  const stapB = () => scherm().b + TUSSEN;
  const baanVeer = maakVeer({ x: 0 }, ({ x }) => { bx = x; for (const d of [...dias, ...weg]) d.style.transform = `translate3d(${(d.n - nu) * stapB() + x}px,0,0)`; });
  const werkVeer = maakVeer(RUST, (w) => { z = w; if (dias[1]) dias[1].doek.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.s})`; });
  const ingezoomd = (s) => viewer.classList.toggle('ingezoomd', s > 1.02);
  const zetWerk = (w) => { doel = w; ingezoomd(w.s); werkVeer.zet(w); };
  const naarWerk = (w, o) => { doel = w; ingezoomd(w.s); werkVeer.naar(w, o); };
  const naarBaan = (o) => baanVeer.naar({ x: 0 }, { demp: 0.88, ...o, klaar() { weg.forEach((d) => d.remove()); weg = []; } });
  /** De grote afbeelding is zwaar; die wacht tot er niets beweegt. */
  const totRust = () => new Promise((k) => { (function kijk() { if (vingers.size || werkVeer.bezig() || baanVeer.bezig()) setTimeout(kijk, 60); else k(); })(); });

  /* het werk hangt tijdens openen en sluiten niet ook nog in de galerij */
  let plek = null;
  const toonPlek = () => { if (plek) plek.style.visibility = ''; plek = null; };
  const verstopPlek = (k) => { toonPlek(); plek = k ?? null; if (plek) plek.style.visibility = 'hidden'; };
  const opPlek = (k, kader) => { const q = k.getBoundingClientRect(); return { s: q.width / kader.b, x: q.x - kader.x, y: q.y - kader.y }; };

  function bouw() {
    zaal(); toonPlek(); weg = [];
    dias = [nu - 1, nu, nu + 1].map(maakDia); metEzel(dias[1]);
    baan.replaceChildren(...dias); baanVeer.zet({ x: 0 }); zetWerk(RUST); bijschrift(); laadHuidige(); volg3d();
  }
  function bijschrift() {
    const w = werk(), vraag = vraagOver(w);
    $('bordje').replaceChildren(el('b', {}, w.titel ?? 'Onbekend werk'), el('span', {}, [makersTekst(w), w.datering?.tekst].filter(Boolean).join(', ') || 'Nakijken'));
    $('vraag').hidden = !vraag; if (vraag) $('vraag').href = claudeLink(vraag);
    toonHart();
  }

  const toonHart = () => $('hart').setAttribute('aria-pressed', lees().favorieten.includes(werk().id));
  $('hart').onclick = () => {
    const { id } = werk();
    if (!wijzig((p) => { p.favorieten = p.favorieten.includes(id) ? p.favorieten.filter((x) => x !== id) : [...p.favorieten, id]; })) meld('Opslaan is niet gelukt op dit toestel');
    toonHart();
  };

  function schuif(r, snelheid = 0) {
    const n = nu + r, o = { snelheid: { x: snelheid } };
    if (!r || n < 0 || n >= lijst.length) return naarBaan(o);
    toonPlek(); zetWerk(RUST); nu = n;
    // Wat uit beeld schuift, blijft hangen tot de baan stilstaat; kom je terug, dan is het er nog.
    const i = weg.findIndex((d) => d.n === n + r), nieuw = i < 0 ? maakDia(n + r) : weg.splice(i, 1)[0];
    if (r > 0) { weg.push(dias.shift()); dias.push(nieuw); } else { weg.push(dias.pop()); dias.unshift(nieuw); }
    baan.append(weg.at(-1)); baan.insertBefore(nieuw, r > 0 ? dias[1].nextSibling : dias[1]);
    metEzel(dias[1]); baanVeer.zet({ x: bx + r * stapB() }); naarBaan(o); bijschrift(); laadHuidige(); volg3d();
    history.replaceState(stand(), '', adres());
  }

  /* volledig scherm */
  let viaZoom = false; // op volledig scherm gekomen door te zoomen, niet met één tik
  const stand = (extra) => ({ werk: werk().id, vol: vol(), zoom: viaZoom, info: info.isOpen(), corrigeren: corrigeren.isOpen(), ...extra });
  const adres = () => '#werk/' + encodeURIComponent(werk().id);
  /** Laat het werk staan waar het stond, ook al is zijn plek in rust veranderd. */
  const vanaf = (oud, nieuw) => zetWerk({ s: (oud.b * z.s) / nieuw.b, x: oud.x + z.x - nieuw.x, y: oud.y + z.y - nieuw.y });
  function wisselVol(aan) {
    if (aan === vol()) return;
    const d = dias[1], oud = d.kader;
    viewer.classList.toggle('vol', aan); dias.forEach(plaats);
    // Het werk blijft eerst staan waar het stond en beweegt dan naar zijn nieuwe plek.
    vanaf(oud, d.kader);
    naarWerk(aan && viaZoom ? binnen(z, d.kader, scherm()) : RUST, { snelheid: snel }); snel = null; volg3d();
  }
  /* het draaibare model, alleen op volledig scherm */
  let stop3d = null;
  function volg3d() {
    stop3d?.(); stop3d = null;
    const w = werk(), d = dias[1], houder = $('driedee');
    if (!open || !vol() || !w.model) return;
    let weg3d = false, toneel;
    stop3d = () => { weg3d = true; houder.classList.remove('klaar'); toneel?.stop(); };
    totRust().then(async () => {
      if (weg3d) return;
      const { toon3d } = await import('./driedee.js');
      const t = weg3d ? null : await toon3d(houder, await bestandVan(w.id), w.afbeelding.uitsnijding, d.kader, () => weg3d);
      if (weg3d) return t?.stop();
      toneel = t; houder.classList.add('klaar');
    }).catch(() => { if (!weg3d) meld('Het 3D-model tonen lukt niet op dit toestel'); });
  }
  for (const s of ['pointerdown', 'wheel']) $('driedee').addEventListener(s, (e) => e.stopPropagation());

  function naarVol(zoom = false) { if (werk().model) zoom = false; if (!vol() && werk().afbeelding) { viaZoom = zoom; wisselVol(true); history.pushState(stand(), '', adres()); } }

  /** Wie door te zoomen op volledig scherm kwam, gaat na helemaal uitzoomen terug naar de ezel. */
  function uitgezoomd() {
    if (!vol() || !viaZoom) return false;
    viaZoom = false; history.back(); return true;
  }

  /* gebaren */
  const vingers = new Map(); let g = null, tik = null, tikKlok;
  const punt = (e) => { const r = viewer.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const twee = () => { const [a, b] = [...vingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  /** Snelheid van de vinger in pixels per seconde; nul als hij stilhield. */
  function vaart(e) {
    const s = g.spoor.filter((q) => e.timeStamp - q.t < 90), a = s[0], b = s.at(-1), t = s.length > 1 ? b.t - a.t : 0;
    return t < 8 || e.timeStamp - b.t > 60 ? { x: 0, y: 0 } : { x: ((b.x - a.x) / t) * 1000, y: ((b.y - a.y) / t) * 1000 };
  }
  /** Hoeveel van de zaal nog te zien is tijdens het omlaag slepen; daarachter hangt de galerij. */
  function schijnDoor(deel) {
    if (deel === null) { viewer.classList.remove('sleept'); viewer.style.removeProperty('--door'); return; }
    viewer.classList.add('sleept'); viewer.style.setProperty('--door', 1 - deel);
  }
  const opWerk = (p) => { const k = dias[1].kader.beeld ?? dias[1].kader; return p.x >= k.x && p.x <= k.x + k.b && p.y >= k.y && p.y <= k.y + k.h; };

  viewer.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button, a')) return;
    viewer.setPointerCapture(e.pointerId); vingers.set(e.pointerId, punt(e));
    if (vingers.size === 1) {
      // Een lopende beweging stopt onder de vinger en gaat vandaar verder.
      const liep = baanVeer.bezig() && Math.abs(bx) > 1; baanVeer.stop(); werkVeer.stop();
      g = { soort: liep ? 'opzij' : '', ...punt(e), z, bx, naar: doel, dx: 0, dy: 0, spoor: [] };
      if (liep && z !== doel) naarWerk(doel);
    }
    if (vingers.size === 2 && werk().afbeelding) { naarBaan(); schijnDoor(null); clearTimeout(tikKlok); tik = null; werkVeer.stop(); g = { soort: 'knijp', m: twee() }; }
  });
  viewer.addEventListener('pointermove', (e) => {
    if (!g || !vingers.has(e.pointerId)) return;
    vingers.set(e.pointerId, punt(e));
    if (g.soort === 'knijp') {
      if (vingers.size < 2) return;
      const m = twee();
      const f = Math.min(MAX, Math.max(0.8, (z.s * m.d) / g.m.d)); zetWerk(zoomOp({ s: z.s, x: z.x + m.x - g.m.x, y: z.y + m.y - g.m.y }, dias[1].kader, m, f)); g.m = m; return;
    }
    const p = punt(e); g.dx = p.x - g.x; g.dy = p.y - g.y; g.spoor.push({ t: e.timeStamp, ...p });
    if (!g.soort && Math.hypot(g.dx, g.dy) > 7) {
      g.soort = z.s > 1.02 ? 'verschuif' : Math.abs(g.dx) > Math.abs(g.dy) ? 'opzij' : g.dy > 0 ? 'omlaag' : 'omhoog';
      if (g.soort === 'opzij' || g.soort === 'omhoog') naarWerk(g.naar);
      if (g.soort === 'omlaag' && !vol()) verstopPlek(zoekPlek(werk(), nu));
    }
    if (g.soort === 'verschuif') zetWerk(rek({ s: g.z.s, x: g.z.x + g.dx, y: g.z.y + g.dy }, dias[1].kader, scherm()));
    if (g.soort === 'opzij') { const x = g.bx + g.dx, rand = (!nu && x > 0) || (nu === lijst.length - 1 && x < 0); baanVeer.zet({ x: rand ? x * 0.3 : x }); }
    if (g.soort === 'omlaag') {
      const dy = Math.max(0, g.dy), k = zoomOp(g.z, dias[1].kader, g, g.z.s * (1 - Math.min(0.3, dy / 1300)));
      zetWerk({ s: k.s, x: k.x + g.dx, y: k.y + dy }); if (!vol()) schijnDoor(Math.min(0.85, dy / 420));
    }
  });
  function los(e) {
    if (!vingers.delete(e.pointerId) || !g) return;
    const { soort, dx, dy, naar } = g, p = punt(e), af = e.type === 'pointercancel', k = dias[1].kader, v = soort === 'knijp' || af ? { x: 0, y: 0 } : vaart(e), oudBx = g.bx; g = null;
    if (soort === 'knijp') {
      if (!vol() && z.s > 1.02) naarVol(true); else if (z.s > 1.02 || !uitgezoomd()) naarWerk(binnen(z, k, scherm()));
      const [rest] = vingers.values(); if (rest) { werkVeer.stop(); g = { soort: z.s > 1.02 ? 'verschuif' : 'klaar', ...rest, z, bx, naar: doel, dx: 0, dy: 0, spoor: [] }; }
    } else if (soort === 'verschuif') {
      const rem = (q) => Math.max(-2500, Math.min(2500, q)), vrij = { s: z.s, x: z.x + rem(v.x) * 0.2, y: z.y + rem(v.y) * 0.2 }, w = binnen(vrij, k, scherm());
      // Komt het tegen de rand, dan een strakkere veer, anders schiet het er ver voorbij.
      naarWerk(w, { snelheid: { x: rem(v.x), y: rem(v.y) }, freq: w.x === vrij.x && w.y === vrij.y ? 11 : 20 });
    }
    else if (soort === 'opzij') {
      // Een vlotte veeg bladert altijd die kant op, ook als de baan nog onderweg was.
      const verder = oudBx + dx + v.x * 0.2, veeg = Math.abs(v.x) > 350 && Math.abs(dx) > 24 && Math.sign(dx) === Math.sign(v.x);
      schuif(af ? 0 : veeg ? -Math.sign(v.x) : Math.abs(verder) > scherm().b * 0.28 ? -Math.sign(verder) : 0, v.x);
    } else if (soort === 'omlaag') {
      if (!af && v.y > -200 && (dy > 110 || (dy > 30 && v.y > 500))) { snel = v; history.back(); } else { schijnDoor(null); naarWerk(RUST, { snelheid: v, demp: 0.8, klaar: toonPlek }); }
    } else if (soort === 'klaar') naarWerk(binnen(z, k, scherm()));
    else {
      if (z !== naar) naarWerk(naar, { klaar: toonPlek });
      if (soort === 'omhoog') { if (!af && dy < -50 && !vol()) toonInfo(); } else if (!af && (vol() || opWerk(p))) tikOp(p, e.timeStamp);
    }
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
    if (doel.s > 1.02) { if (!uitgezoomd()) naarWerk(RUST); return; }
    const k = dias[1].kader, u = (p.x - k.x) / k.b, v = (p.y - k.y) / k.h; // zelfde plek op het werk
    naarVol(true); if (werk().model) return;
    const n = dias[1].kader, q = { x: n.x + u * n.b, y: n.y + v * n.h };
    naarWerk(binnen(zoomOp(RUST, n, q, 2.6), n, scherm()));
  }
  viewer.addEventListener('wheel', (e) => {
    e.preventDefault(); if (!werk().afbeelding) return;
    if (e.deltaY < 0) naarVol(true); if (!vol() || werk().model) return;
    zetWerk(binnen(zoomOp(z, dias[1].kader, punt(e), Math.min(MAX, Math.max(1, z.s * Math.exp(-e.deltaY / 400)))), dias[1].kader, scherm()));
    if (e.deltaY > 0 && z.s <= 1.02) uitgezoomd();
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

  let rondAf = null;
  function toon(id, werken, n, vanaf) {
    rondAf?.();
    lijst = werken; nu = n ?? Math.max(0, werken.findIndex((w) => w.id === id));
    open = true; zonderLos.clear(); viewer.inert = false; $('galerij').inert = true;
    gemeten = Object.values(scherm()).join(); bouw();
    if (vanaf) { zetWerk(opPlek(vanaf, dias[1].kader)); verstopPlek(vanaf); }
    void viewer.offsetWidth; viewer.classList.add('open'); document.documentElement.classList.add('vast');
    if (vanaf) naarWerk(RUST, { demp: 0.92, freq: 15, klaar: toonPlek });
    $('dicht').focus({ preventScroll: true });
  }
  function verberg() {
    if (!open) return;
    open = false; volg3d(); clearTimeout(tikKlok); clearTimeout(uitgesteld); if (corrigeren.isOpen()) corrigeren.dicht(); info.dicht(); vingers.clear(); g = tik = null;
    viewer.classList.remove('open', 'sleept'); viewer.classList.add('sluit'); viewer.inert = true; document.documentElement.classList.remove('vast'); $('galerij').inert = false;
    const { doek, kader } = dias[1], k = bijSluiten(werk(), nu), snelheid = snel; snel = null; plek = null;
    let klok;
    rondAf = () => {
      rondAf = null; clearTimeout(klok); viewer.style.top = ''; werkVeer.stop(); baanVeer.stop(); toonPlek(); schijnDoor(null);
      viewer.classList.remove('sluit', 'vol', 'ingezoomd'); baan.replaceChildren(); dias = []; weg = [];
    };
    naarBaan();
    // De galerij is al te bedienen: de viewer hangt nu aan de pagina, zodat het werk met het scrollen meegaat.
    viewer.style.top = scrollY + 'px';
    if (!k) { doek.classList.add('vervaagt'); klok = setTimeout(rondAf, 220); return; }
    verstopPlek(k); naarWerk(opPlek(k, kader), { freq: 15, snelheid, klaar: rondAf });
  }

  return {
    isOpen: () => open,
    naarCorrigeren,
    /** Toont de gecorrigeerde werken; de volgorde blijft gelijk tot de viewer sluit. */
    ververs(werken) {
      lijst = lijst.map((w) => werken.find((x) => x.id === w.id) ?? w);
      if (!open) return;
      bijschrift(); info.vul(werk()); zaalSleutel = '';
      if (!info.isOpen()) bouw(); // anders tekent de rest opnieuw als info sluit
    },
    /** Schildert alvast de zaal en de eerste ezels, telkens als het toestel niets te doen heeft. */
    voorbereiden(werken) {
      const wacht = globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 50)), rij = werken.slice(0, 6);
      wacht(function volgende() { if (open) return; zaal(); const w = rij.shift(); if (w && scherm().b) { schilder(w); wacht(volgende); } });
    },
    /** Opent werk n uit de lijst. vanaf: het schilderij in de galerij waar het uit groeit. */
    open(werken, n, vanaf) { toon(null, werken, n, vanaf); history.pushState(stand(), '', adres()); },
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
      viaZoom = !!(s.vol && s.zoom); wisselVol(!!s.vol);
      if (s.info && !info.isOpen()) { info.open(werk()); viewer.inert = true; }
      if (s.corrigeren) corrigeren.open(werk());
      history.replaceState(stand(), '', adres()); // na swipen hoort hier het huidige werk
    },
  };
}
