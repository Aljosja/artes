// Tekent 3D-modellen: een plaatje voor de galerij en de sokkel, en het draaibare model op volledig scherm.
// Wordt pas geladen als er een model is. three.js staat in vendor/, zie scripts/drie.mjs.
import { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Box3, Vector3, DirectionalLight, NeutralToneMapping, OrbitControls, GLTFLoader, RoomEnvironment } from './vendor/three.js';

const HOEK = 28, OMHOOG = 5, MAAT = 1200; // beeldhoek en kijkhoogte in graden, plaatje in pixels
const rad = (g) => (g * Math.PI) / 180;

async function bouw(bestand) {
  const { scene: beeld } = await new GLTFLoader().parseAsync(await bestand.arrayBuffer(), '');
  const doos = new Box3().setFromObject(beeld), straal = doos.getSize(new Vector3()).length() / 2;
  if (doos.isEmpty() || !(straal > 0) || !Number.isFinite(straal)) throw new Error('Leeg model');
  const tekenaar = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  tekenaar.toneMapping = NeutralToneMapping;
  const toneel = new Scene(), licht = new PMREMGenerator(tekenaar), kamer = new RoomEnvironment();
  const omgeving = licht.fromScene(kamer, 0.03); licht.dispose(); kamer.dispose();
  toneel.environment = omgeving.texture; toneel.environmentIntensity = 0.75;
  const zon = new DirectionalLight(0xfff1dd, 1.6); zon.position.set(-1.5, 2.5, 2); // zelfde kant als het licht in de zaal
  toneel.add(beeld, zon);
  const midden = doos.getCenter(new Vector3()), afstand = straal / Math.sin(rad(HOEK / 2));
  const camera = new PerspectiveCamera(HOEK, 1, straal / 100, afstand * 6);
  camera.position.set(0, Math.sin(rad(OMHOOG)), Math.cos(rad(OMHOOG))).multiplyScalar(afstand).add(midden);
  camera.lookAt(midden);
  // Hoe ver het rond de draaias uitsteekt.
  let breed = 0; const q = new Vector3();
  beeld.traverse((o) => { const p = o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); breed = Math.max(breed, Math.hypot(q.x - midden.x, q.z - midden.z)); } });
  return { tekenaar, toneel, camera, midden, afstand, breed, hoog: doos.getSize(q).y / 2, weg() {
    toneel.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { for (const t of Object.values(m)) if (t?.isTexture) { t.source.data?.close?.(); t.dispose(); } m.dispose(); } });
    omgeving.dispose(); tekenaar.dispose(); tekenaar.forceContextLoss(); tekenaar.domElement.remove();
  } };
}

/** Het model van voren, zonder achtergrond en strak bijgesneden, met de plek van de voet. */
export async function maakPlaatje(bestand) {
  const s = await bouw(bestand);
  try {
    s.tekenaar.setSize(MAAT, MAAT, false); s.tekenaar.render(s.toneel, s.camera);
    const d = Object.assign(document.createElement('canvas'), { width: MAAT, height: MAAT }), x = d.getContext('2d', { willReadFrequently: true });
    x.drawImage(s.tekenaar.domElement, 0, 0);
    const { data } = x.getImageData(0, 0, MAAT, MAAT);
    let l = MAAT, r = -1, t = MAAT, o = -1;
    const vol = (px, py) => data[(py * MAAT + px) * 4 + 3] > 60;
    for (let py = 0; py < MAAT; py++) for (let px = 0; px < MAAT; px++) if (vol(px, py)) { l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); o = py; }
    if (r < 0) throw new Error('Niets te zien');
    const b = r - l + 1, h = o - t + 1;
    let v0 = r, v1 = l; // de voet: het onderste stukje van het beeld
    for (let py = Math.max(t, Math.round(o - h * 0.06)); py <= o; py++) for (let px = l; px <= r; px++) if (vol(px, py)) { v0 = Math.min(v0, px); v1 = Math.max(v1, px); }
    const uit = Object.assign(document.createElement('canvas'), { width: b, height: h });
    uit.getContext('2d').drawImage(d, l, t, b, h, 0, 0, b, h);
    const plaatje = await new Promise((k) => uit.toBlob(k, 'image/webp', 0.92));
    if (!plaatje) throw new Error('Geen plaatje');
    return { plaatje, breedte: b, hoogte: h, voet: [(v0 - l) / b, (v1 + 1 - l) / b], uitsnijding: { x: l / MAAT, y: t / MAAT, b: b / MAAT, h: h / MAAT } };
  } finally { s.weg(); }
}

/** Toont het draaibare model in houder. Het begint precies waar het plaatje staat (kader). */
export async function toon3d(houder, bestand, u, kader, gestopt = () => false) {
  const s = await bouw(bestand), { tekenaar, toneel, camera, afstand } = s, doek = tekenaar.domElement;
  if (gestopt()) { s.weg(); return null; }
  const b = houder.clientWidth, h = houder.clientHeight, schaal = kader.h / u.h; // zo groot is het hele plaatje op dit scherm
  tekenaar.setPixelRatio(Math.min(devicePixelRatio, 2)); tekenaar.setSize(b, h);
  camera.aspect = b / h;
  // Zodra het draait, schuift het naar het midden en past het van alle kanten op het scherm.
  const begin = (h * Math.tan(rad(HOEK / 2))) / schaal, ruim = 1.02 / Math.sqrt(afstand ** 2 - s.breed ** 2), past = Math.max((s.breed * ruim) / camera.aspect, s.hoog * ruim * 1.1);
  function stelIn(deel) {
    const t = begin * (past / begin) ** deel;
    camera.fov = (2 * Math.atan(t) * 180) / Math.PI;
    camera.setViewOffset(b, h, (u.x + u.b / 2 - 0.5) * schaal * (1 - deel), (u.y + u.h / 2 - 0.5) * schaal * (1 - deel), b, h); camera.updateProjectionMatrix();
  }
  stelIn(0);
  Object.assign(doek, { tabIndex: -1 }); doek.setAttribute('role', 'img'); doek.setAttribute('aria-label', 'Draaibaar 3D-model');
  houder.replaceChildren(doek);
  const stuur = new OrbitControls(camera, doek);
  stuur.target.copy(s.midden); stuur.minDistance = afstand * 0.12; stuur.maxDistance = afstand * 1.6;
  const soepel = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  stuur.enableDamping = soepel; stuur.update(); stuur.saveState();
  const teken = () => { tekenaar.render(toneel, camera); houder.dataset.hoek = Math.round((stuur.getAzimuthalAngle() * 180) / Math.PI); };
  stuur.addEventListener('change', teken); teken();
  let loopt = true, sinds = 0, klaar = false;
  stuur.addEventListener('start', () => { sinds ||= performance.now(); });
  (function kijk() {
    if (!loopt) return;
    if (sinds && !klaar) { const x = soepel ? Math.min(1, (performance.now() - sinds) / 350) : 1; stelIn(x * x * (3 - 2 * x)); klaar = x === 1; teken(); }
    stuur.update(); requestAnimationFrame(kijk);
  })();
  const terug = () => { stuur.enableDamping = false; stuur.update(); stuur.reset(); stuur.enableDamping = soepel; }; // zonder na te draaien
  // dubbeltikken zet het model terug
  let tik = null, neer = null;
  doek.addEventListener('pointerdown', (e) => { neer = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
  doek.addEventListener('pointerup', (e) => {
    if (!neer || Math.hypot(e.clientX - neer.x, e.clientY - neer.y) > 8) { tik = null; return; }
    if (tik && e.timeStamp - tik < 300) { tik = null; terug(); } else tik = e.timeStamp;
  });
  return { stop() { loopt = false; stuur.dispose(); setTimeout(s.weg, 320); } };
}
