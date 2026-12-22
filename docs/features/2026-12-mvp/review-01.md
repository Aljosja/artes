# Review F1 Foto's verwerken

Zelf gedaan door Claude, tegen E-101 t/m E-122 en S-101 t/m S-127.

1. **Eisen en scenario's:** alles gebouwd, elk scenario heeft een test. Scenario's zonder voorbeeldfoto zijn getest met verzonnen gegevens.
2. **Gedrag buiten de delta-SRS:** geen.
3. **Los live:** ja, er verandert niets zichtbaars: dit is de verwerking plus de collectiedata van zes werken.
4. **Woorden:** volgens de begrippenlijst.

| Ernst | Waar | Bevinding | Stand |
|---|---|---|---|
| Belangrijk | verwerken/bronnen.mjs | Wikimedia houdt het ophalen van originelen tegen en vraagt om vaste breedtes. | Opgelost, met test |
| Klein | data/collectie.json | Het ravijn is 1920 pixels breed in plaats van circa 2400: dat is de grootste vaste breedte die Wikimedia ervan geeft. | Geaccepteerd |
| Klein | data/collectie.json | Vier museumlinks zijn oude adressen van het Kröller-Müller. Niet te controleren: de site houdt automatische bezoekers tegen. | Open, PO test |
| Klein | data/collectie.json | Commons noemt bij Dennenbomen een uploader ("GoldenArtists") als maker van de afbeelding. Overgenomen zoals de bron het zegt. | Geaccepteerd |
