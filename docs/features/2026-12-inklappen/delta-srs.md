# Delta-SRS: Bezoeken inklappen

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd op verzoek van de PO in de chat, zonder aparte afstemronde.

De galerij wordt lang: ongeveer 13 schermen bij 67 werken. Met ingeklapte bezoeken blijft het overzicht op één scherm. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Nummers beginnen bij 901 en B-084.

## Wat verandert er

- **E-201:** de kop van een bezoek krijgt het aantal werken en is in te klappen (E-901).
- **E-302:** swipen gaat door de werken die in de galerij te zien zijn, dus niet door ingeklapte bezoeken (E-905).

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-901 | Tikken op de kop van een bezoek klapt het in of uit, met een vloeiende beweging. Ingeklapt blijft één regel over: museum, datum en aantal werken. Ook “Datum onbekend” is in te klappen. | Must |
| E-902 | De kop van een bezoek blijft tijdens het scrollen bovenaan staan. Halverwege inklappen brengt de PO bij die kop, met het volgende bezoek eronder. | Must |
| E-903 | Eén knop bovenaan klapt alle bezoeken in of uit. | Must |
| E-904 | De app onthoudt welke bezoeken zijn ingeklapt, alleen op het toestel. Een nieuw bezoek begint uitgeklapt. | Must |
| E-905 | Zoeken en het filter alleen favorieten tonen alle resultaten, ook uit ingeklapte bezoeken. Een link naar een werk in een ingeklapt bezoek klapt dat bezoek uit. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-901 (E-901) | De galerij | De PO op de kop van een bezoek tikt, en daarna nog een keer | Blijven eerst alleen museum, datum en aantal werken over, en staan daarna de werken er weer |
| S-902 (E-904) | Een ingeklapt bezoek | De PO de app opnieuw opent | Is dat bezoek nog ingeklapt en de rest niet |
| S-903 (E-902) | De PO is halverwege een bezoek | De PO op de kop bovenaan tikt | Staat die kop nog bovenaan, met het volgende bezoek eronder |
| S-904 (E-903) | Alle bezoeken uitgeklapt | De PO twee keer op de knop bovenaan tikt | Zijn eerst alle bezoeken ingeklapt en daarna weer uitgeklapt |
| S-905 (E-905) | Alle bezoeken ingeklapt | De PO zoekt of alleen favorieten toont | Staan alle resultaten er, en is daarna alles weer ingeklapt |
| S-906 (E-905) | Een ingeklapt bezoek | De PO in de viewer swipet, of een link opent naar een werk uit dat bezoek | Slaat swipen dat bezoek over, en klapt de link het uit |
| S-907 (E-904) | Een ingeklapt bezoek dat er een levering bij krijgt, en ingeklapte werken zonder datum | De nieuwe collectiedata verschijnt, of de PO de link met de bezoekdatum opent | Zijn de bezoeken met iets nieuws uitgeklapt |
