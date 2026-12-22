# Voortgang: Beweging

## Stand
Klaar: PR 6 gemerged, live en overgedragen naar `docs/domein/srs.md`. B-071 is besloten. De PO testte op de telefoon: goed, op twee punten na. Een schilderij zweefde over de galerij als je tijdens het sluiten scrolde; opgelost, S-714. En B-072 (uitzoomen gaat terug naar de ezel), gebouwd op branch `claude/uitzoomen-naar-ezel` en direct in de domein-SRS verwerkt. Beide in PR 8; wacht op merge.

## PR's
- Branch: `claude/beweging`. Review: `review-01.md`.
- Eisen: E-701 t/m E-705. Scenario's: S-701 t/m S-711, allemaal met test.
- Los te releasen: ja. Raakt `viewer.js`, `galerij.js`, `main.js` en `app.css`. Zelf corrigeren (andere feature) raakt vooral `info.js` en `opslag.js`.

Miste: hoe je nummers verdeelt als twee features tegelijk lopen (nu: deze begint bij E-701, S-701 en B-070).
