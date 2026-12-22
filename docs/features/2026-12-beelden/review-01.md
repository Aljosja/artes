# Review Beelden

Zelf gedaan door Claude, tegen E-801 t/m E-807 en S-801 t/m S-812.

1. **Eisen en scenario's:** gebouwd; elk scenario heeft een test die vooraf faalde. E-807 is een werkafspraak voor Claude en heeft geen test.
2. **Gedrag buiten de delta-SRS:** afmetingen worden nu omgerekend naar centimeters en tonen ook alleen een hoogte; levensjaren komen er alleen in als het jaar echt bekend is. Beide gelden voor nieuwe leveringen.
3. **Los live:** ja. Zonder beelden in de collectie verandert er niets zichtbaars.
4. **Woorden:** beeld, buste, uitsnede, sokkel en wand staan in de begrippenlijst.

Proef buiten de repo met vier echte beelden uit de Vaticaanse Musea, van Wikidata tot scherm: alle vier herkend, uitgeknipt en op de sokkel.

| Ernst | Waar | Bevinding | Stand |
|---|---|---|---|
| Belangrijk | verwerken/samenvoegen.mjs | CC BY-SA en CC BY-NC zonder versienummer werden toegelaten. In de collectie kwam dat niet voor. | Opgelost, S-810 |
| Belangrijk | verwerken/bronnen.mjs | Dateringen vóór Christus gingen fout. | Opgelost, S-811 |
| Belangrijk | app/js/viewer.js | Een tik op een beeld gaf een iets ingezoomd volledig scherm. | Opgelost, S-805 |
| Klein | verwerken/bronnen.mjs | Bij meer makers wisselt welke Wikidata het eerst geeft. | Open, staat in voortgang.md |
