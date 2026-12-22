# Review F2 Galerij

Zelf gedaan door Claude, tegen E-201 t/m E-210 en S-201 t/m S-214. S-211 is getest in F3, waar de viewer komt.

1. **Eisen en scenario's:** alles gebouwd, elk scenario heeft een test in een nagebootste telefoon.
2. **Gedrag buiten de delta-SRS:** geen.
3. **Los live:** ja. Tikken op een werk doet nog niets.
4. **Woorden:** volgens de begrippenlijst.

| Ernst | Waar | Bevinding | Stand |
|---|---|---|---|
| Belangrijk | app/js/bijwerken.js | Chrome stelde de controle op een nieuwe versie soms uit; een levering verscheen dan pas bij de derde keer openen. | Opgelost, getest in S-205 |
| Belangrijk | app/sw.js | Een oude versie kon een net opgeruimde cache opnieuw aanmaken. | Opgelost, getest in S-205 |
| Belangrijk | app/js/bezoeklink.js | Niet te testen zonder telefoon: gebruikt de link vanuit de Claude-app dezelfde opslag als de geïnstalleerde app? | Open, PO test |
| Klein | .github/workflows/pages.yml | Kan pas draaien als de PO GitHub Pages op "GitHub Actions" zet. | Open, PO |
