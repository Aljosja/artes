# Delta-SRS: Tijdlijn

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd naar variant A uit het prototype, gekozen door de PO. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Keuzes: [besluiten.md](besluiten.md). Nummers beginnen bij 961.

## Huidige situatie

De galerij kan groeperen op bezoek, kunstenaar, museum of eeuw (E-951). Bij eeuw staan de werken op volgorde van jaar, maar je ziet niet hoe ze over de jaren verdeeld zijn, en naar een later jaar moet je ver scrollen.

## Wat verandert er

- **E-951:** Tijdlijn is een vijfde indeling, naast Eeuw.
- **E-704:** in de tijdlijn verandert knijpen niets, want er zijn geen kolommen.
- **Later:** het onderdeel “Tijdlijn” vervalt.

Niet in deze feature: een tijdlijn van de museumbezoeken, stromingen als ankers, en een schaal waarop elk jaar even lang is.

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-961 | De PO kiest Tijdlijn naast Eeuw. De werken staan dan langs een verticale lijn op ontstaansjaar, het oudste bovenaan. Alleen jaren met een werk staan op de lijn. Werken uit hetzelfde jaar staan bij elkaar. | Must |
| E-962 | De eeuwen zijn de ankers: hun kop blijft tijdens het scrollen bovenaan staan en is in te klappen. Zit er in een eeuw tien jaar of meer tussen twee werken, dan staat er hoeveel jaar later het volgende is. | Must |
| E-963 | Met een schuif aan de rechterkant gaat de PO snel naar een ander jaar. Bij de schuif staan de eeuwen; tijdens het slepen toont hij het jaar. Past de tijdlijn ongeveer op één scherm, dan is er geen schuif. | Must |
| E-964 | Werken zonder jaartal staan onderaan onder “Jaar onbekend”. Bij werk van vóór het jaar 1000 staat de tekst van de datering op de lijn, zoals “40 v.Chr.” of “2e eeuw”. | Must |
| E-965 | De werken staan er als kleine afbeelding, zonder titel. Een werk openen, swipen, sluiten, alleen favorieten en de markeringen voor favoriet en nakijken werken zoals in de rest van de galerij. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-961 (E-961) | De zes werken, uit 1888, 1889 en 1890, en een werk uit 2004 | De PO op Tijdlijn tikt en de app later opnieuw opent | Staan beide keren de jaren 1888, 1889, 1890 en 2004 op de lijn, met bij elk jaar de werken |
| S-962 (E-962) | Werken uit 1853 en 1888 | De PO de tijdlijn bekijkt | Staat er “35 jaar later” tussen |
| S-963 (E-962) | De tijdlijn, halverwege de 19e eeuw | De PO op de kop bovenaan tikt | Klapt die eeuw in, en staat de volgende eeuw eronder |
| S-964 (E-963) | Een lange tijdlijn | De PO de schuif naar beneden sleept | Ziet de PO het jaar bij de schuif, en staan de laatste werken in beeld |
| S-965 (E-963) | Een tijdlijn die op één scherm past | De PO hem opent | Is er geen schuif |
| S-966 (E-964) | Werken uit 40 v.Chr. en de 2e eeuw, en een werk zonder jaartal | De PO de tijdlijn bekijkt | Staan ze als “40 v.Chr.” en “2e eeuw” op de lijn, en het laatste onder “Jaar onbekend” |
| S-967 (E-965) | De tijdlijn | De PO een werk opent, swipet en sluit | Is het volgende werk het volgende op de lijn, en gaat het terug naar zijn plek |
| S-968 (E-965, E-704) | De tijdlijn met een favoriet en een werk op nakijken | De PO knijpt en daarna alleen favorieten toont | Verandert knijpen niets, zijn beide markeringen te zien, en staat daarna alleen de favoriet op de lijn |
