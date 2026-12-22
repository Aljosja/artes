// Offline en bijwerken. Een nieuwe versie wordt op de achtergrond opgehaald en verschijnt bij de volgende keer openen.
export function startBijwerken(magHerladen) {
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller;
  let nieuw = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { nieuw = had; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    if (had) r.update().catch(() => {}); // de browser stelt zijn eigen controle soms uit
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      // Android houdt een app vaak open; terugkeren telt dan als opnieuw openen.
      if (nieuw && magHerladen()) location.reload(); else r.update().catch(() => {});
    });
  }).catch(() => {});
}
