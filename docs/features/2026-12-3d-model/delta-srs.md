# Delta-SRS: 3D-model op het toestel

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd op verzoek van de PO in de chat. De PO koos weergave, plek van inladen en back-up; zie [besluiten.md](besluiten.md).

Een beeld onder auteursrecht heeft in de app geen afbeelding (B-004). De PO kan er een eigen 3D-model bij zetten dat alleen op het toestel staat. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Nummers beginnen bij 941 en B-088.

## Wat verandert er

- **E-303:** bij een beeld met 3D-model komt op volledig scherm het draaibare model in plaats van de afbeelding (E-943).
- **E-302:** staat het 3D-model op volledig scherm, dan draait vegen het model. Swipen naar een ander werk kan weer op de sokkel (E-943).
- **E-802 en E-803:** een beeld met 3D-model staat op de sokkel en in de galerij met het plaatje van het model (E-942).
- **E-404:** het 3D-model gaat niet mee in de back-up (E-944).

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-941 | Bij info van een beeld kan de PO een 3D-model kiezen, vervangen en verwijderen. Het is een GLB-bestand. Bij elk ander werk staat dit er niet. | Must |
| E-942 | Een beeld met een 3D-model staat in de viewer op de sokkel en in de galerij als plaatje van het model, van voren gezien. Had het beeld al een afbeelding, dan komt die terug na het verwijderen. | Must |
| E-943 | Eén tik, knijpen of dubbeltikken op het beeld toont het 3D-model op volledig scherm. Met één vinger draait het, met twee vingers zoomt en schuift het, en dubbeltikken zet het terug. De terugknop brengt het terug op de sokkel. | Must |
| E-944 | Het 3D-model staat alleen op het toestel: niet in de repo, niet in de back-up en nooit verstuurd. Info zegt dat, en ook dat de PO het bestand zelf moet bewaren. | Must |
| E-945 | Een bestand dat geen bruikbaar 3D-model is, verandert niets en geeft een duidelijke melding. Lukt opslaan of tonen niet, dan zegt de app dat ook. | Must |
| E-946 | Het 3D-model werkt zonder internet. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-941 (E-941, E-942) | Een beeld zonder afbeelding | De PO bij info een 3D-model kiest en info sluit | Staat het beeld op de sokkel, en als plaatje in de galerij |
| S-942 (E-941) | Een schilderij | De PO info opent | Staat er niets over een 3D-model |
| S-943 (E-943) | Een beeld met 3D-model op de sokkel | De PO erop tikt, veegt en daarna op de terugknop drukt | Draait het model op volledig scherm, blijft hetzelfde werk open, en staat het beeld daarna weer op de sokkel |
| S-944 (E-944) | Een beeld met 3D-model | De PO een back-up maakt en info bekijkt | Staat het model niet in de back-up, en zegt info dat het alleen op dit toestel staat |
| S-945 (E-945) | Een bestand dat geen 3D-model is | De PO het kiest | Komt er een melding en verandert er niets |
| S-946 (E-946) | Een beeld met 3D-model | De PO de app opnieuw opent zonder internet | Staat het beeld er nog en is het te draaien |
| S-947 (E-941, E-942) | Een beeld met een eigen afbeelding en een 3D-model | De PO het model verwijdert | Is de afbeelding met bronvermelding terug |
| S-948 (E-302, E-943) | Een schilderij naast een beeld met 3D-model | De PO op de sokkel swipet | Komt het schilderij op de ezel |
