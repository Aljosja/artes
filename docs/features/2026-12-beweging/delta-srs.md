# Delta-SRS: Beweging

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd op verzoek van de PO in de chat, zonder aparte afstemronde.

Openen, swipen, zoomen en bladeren door het raster voelen als één doorlopende beweging. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Nummers beginnen bij 700, omdat een andere feature tegelijk loopt.

## Wat verandert er

- **E-201:** het aantal kolommen in de galerij is voortaan te kiezen (E-704).
- **E-304:** blijft gelden; sluiten krijgt er een beweging bij (E-701, E-702).
- **Knijpen in de galerij** vergroot niet langer de hele pagina, zoals de browser dat doet, maar verandert het raster.

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-701 | Tikken op een werk laat het vanaf zijn plek in de galerij naar de ezel groeien. Bij sluiten gaat het terug naar zijn plek, ook als de PO intussen naar een ander werk swipete. Staat het werk niet meer in de lijst, dan vervaagt het. | Must |
| E-702 | Bij omlaag vegen op de ezel volgt het schilderij de vinger en wordt de galerij zichtbaar. Laat de PO te vroeg los, dan veert het terug op de ezel. | Must |
| E-703 | Swipen, zoomen en verschuiven houden na het loslaten hun snelheid en veren naar hun plek. De PO kan een beweging halverwege oppakken. | Should |
| E-704 | Knijpen in de galerij verandert het aantal kolommen, op een telefoon van één tot vier. Het werk onder de vingers blijft daar. Bij smalle kolommen vallen titel en jaartal weg. | Must |
| E-705 | De app onthoudt het gekozen aantal kolommen, alleen op het toestel. | Should |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-701 (E-701) | De galerij | De PO op een werk tikt | Begint het schilderij op zijn plek in de galerij en eindigt het op de ezel |
| S-702 (E-701) | De viewer, geopend op het eerste werk | De PO naar het volgende werk swipet en sluit | Beweegt dat werk naar zijn eigen plek in de galerij |
| S-703 (E-701) | Het filter alleen favorieten | De PO in de viewer het hartje weghaalt en sluit | Vervaagt het werk en is de galerij te bedienen |
| S-704 (E-701) | Een werk dat nog aan het openen of sluiten is | De PO meteen terug drukt, of meteen een ander werk opent | Klopt het scherm, en is er geen werk verdwenen uit de galerij |
| S-705 (E-702) | Een werk op de ezel | De PO het een stukje omlaag sleept en loslaat | Volgt het de vinger, schijnt de galerij door en veert het terug |
| S-706 (E-703) | Een ingezoomd werk | De PO het een zet geeft en loslaat | Glijdt het door en blijft het binnen beeld |
| S-707 (E-703) | Een werk dat na een swipe nog beweegt | De PO het vastpakt en verder swipet | Gaat het zonder sprong verder vanaf waar het was |
| S-708 (E-704) | De galerij met twee kolommen | De PO uit elkaar en weer dicht knijpt | Zijn er eerst minder en dan meer kolommen, van één tot vier, en opent er geen werk |
| S-709 (E-704) | Een werk onder de vingers | De PO knijpt | Blijft dat werk in beeld |
| S-710 (E-705) | De PO koos drie kolommen | De PO de app opnieuw opent | Zijn er weer drie kolommen |
| S-711 (E-701 t/m E-704) | Een toestel dat om minder beweging vraagt | De PO opent, swipet, sluit en knijpt | Staat alles meteen op zijn plek |
