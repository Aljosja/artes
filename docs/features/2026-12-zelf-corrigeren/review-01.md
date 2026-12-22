# Review F6 Zelf corrigeren

Zelf gedaan door Claude, tegen `delta-srs.md` en B-043 t/m B-060.

1. **Eisen en scenario's:** alles gebouwd, elk scenario heeft een test. `tests/dekking.test.mjs` controleert nu ook een delta-SRS die nog niet is overgedragen.
2. **Gedrag buiten de delta-SRS:** drie punten, voorgelegd en door de PO besloten zoals gebouwd (B-061, B-062 en B-063). Klein: een link naar een ander werk opent niet zolang er een correctie openstaat die niet is opgeslagen; de app meldt dat.
3. **Los live:** ja. Zonder correcties werkt de app zoals voorheen, en bestaande gegevens en back-ups blijven bruikbaar.
4. **Randgevallen:** correcties uit de chat gaan alleen voor als ze met `levering.mjs corrigeer` of `corrigeer-museum` zijn vastgelegd, niet met de hand. Dat staat nu in de skill verwerk-levering.
5. **Niet getest:** een echte Android-telefoon, vooral de terugknop in de geïnstalleerde app.

Geen blokkerende bevindingen.
