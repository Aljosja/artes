# Review F3 Werk bekijken

Zelf gedaan door Claude, tegen E-301 t/m E-313 en S-301 t/m S-317.

1. **Eisen en scenario's:** alles gebouwd. Elk scenario heeft een test, behalve S-315: die beoordeelt de PO op de telefoon. S-313 is getest in F4 en F5, waar de lijsten komen.
2. **Gedrag buiten de delta-SRS:** omhoog vegen op de ezel opent info (extra gebaar, de knop blijft). Op volledig scherm toont een werk zonder afbeelding niets extra's, dus daar doet een tik niets.
3. **Los live:** ja.
4. **Woorden:** volgens de begrippenlijst.

Gemeten met een vier keer vertraagde processor: scrollen en zoomen mediaan 17 ms per beeld, swipen hoogstens 33 ms, openen hoogstens één beeld van 100 ms.

| Ernst | Waar | Bevinding | Stand |
|---|---|---|---|
| Belangrijk | app/js/viewer.js | Chrome negeerde een tik op een knop vlak na een veeg. | Opgelost, gevonden en getest in F4 (S-401) |
