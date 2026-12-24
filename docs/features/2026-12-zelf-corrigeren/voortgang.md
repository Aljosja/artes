# Voortgang: Zelf corrigeren in de app

## Stand
F6 is gemerged (PR 7) en live. De PO probeert het nog op de telefoon. Overgedragen naar `docs/domein/srs.md`.

- Leidend is nu de domein-SRS. De versie in Claude Docs was het afstemdocument.
- Prototype (variant 1, B-058): https://claude.ai/artifact/MpktXrHWeAeThHDW8udEHt.

## PR's
### F6 Zelf corrigeren
- Branch: `claude/nifty-ptolemy-aqprym`. Review: `review-01.md`.
- Eisen: E-601 t/m E-605, E-607, E-608 en de gewijzigde eisen. Scenario's: S-601 t/m S-625 (S-608 vervallen).
- Collectiedata: `correctieTelling` telt correcties in de chat, zodat de app ziet welke correctie de laatste is. Nu nog nergens gevuld.
- PR: https://github.com/Aljosja/artes/pull/7. B-061 t/m B-063 zijn besloten zoals gebouwd.
- Samengevoegd met Beweging (PR 6): conflicten in `main.js` en `viewer.js` opgelost, met een test op de combinatie.
- Los te releasen: ja.

- Terugblik op de werkwijze: `docs/experiment/briefing-delta-srs.md`.

Miste: een echte telefoon om de terugknop en het toetsenbord op te testen; een regel voor twee leveringen op dezelfde dag; een seintje dat Beweging intussen naar `main` ging en dezelfde bestanden raakte.
