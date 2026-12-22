# Mijn Museum

PWA voor kunstwerken die ik in musea heb gezien. Interface in het Nederlands.

## Principe
Leg alleen vast wat AI niet kan weten: domeinkennis, keuzes en waarom, kaders en afspraken.

## Bronnen van waarheid
- docs/domein/begrippenlijst.md: leidend voor alle woorden in SRS, code en UI.
- docs/domein/srs.md: wat de app nu doet (bestaat pas na de eerste oplevering).
- docs/features/<feature>/delta-srs.md: wat een feature verandert. Tijdens de feature leidend.
- docs/features/<feature>/besluiten.md: keuzes met status. Lees dit voordat je iets aanneemt.
- docs/features/<feature>/voortgang.md: stand per PR, kort, overschrijven.

## Werkregels
- Geen aannames over functioneel gedrag: eerst besluiten.md, de rest voorleggen.
- Statussen: Besloten (werkgroep of PO), Voorleggen aan PO, Vervangen door B-xxx.
- Voorleggen aan PO altijd met minstens twee opties en wat elke optie raakt (eisen, scenario's, besluiten).
- Eén PR per flow. Een nieuwe PR pas na review en akkoord op de vorige. Merge pas na akkoord van de PO.
- Elke sessie eindigt met voortgang.md bijgewerkt, inclusief een regel "Miste:" (wat ontbrak in de bestanden).
