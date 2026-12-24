# Delta-SRS: Groeperen op kunstenaar, museum of eeuw

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd op verzoek van de PO in de chat. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Keuzes: [besluiten.md](besluiten.md). Nummers beginnen bij 951 en B-093.

## Huidige situatie

De galerij groepeert alleen op bezoek, nieuwste eerst (E-201). De collectie telt 70 werken van 35 kunstenaars, uit vier musea en vijf eeuwen. Van Gogh heeft er 30, de meeste anderen één.

## Wat verandert er

- **E-201:** groeperen per bezoek blijft hoe de galerij begint, maar is niet meer de enige indeling.
- **E-901 t/m E-905:** inklappen geldt voor elke groep, niet alleen voor een bezoek.
- **Later:** het onderdeel “Groeperen op kunstenaar, museum of eeuw” vervalt.

Niet in deze feature: kunstenaarspagina’s, portretten, eigen links per groep en de tijdlijn.

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-951 | De PO kiest boven de galerij met één tik hoe de werken gegroepeerd zijn: bezoek, kunstenaar, museum of eeuw. De app onthoudt de keuze, alleen op het toestel. De eerste keer is dat bezoek. | Must |
| E-952 | Bij kunstenaar staat een werk met meer makers onder elke maker. De kop toont de levensjaren die bekend zijn. De kunstenaar met de meeste werken staat bovenaan, bij gelijk aantal op alfabet. Binnen een kunstenaar staat het oudste werk eerst. | Must |
| E-953 | Bij museum telt gezien in, niet de eigenaar. Het museum met de meeste werken staat bovenaan, bij gelijk aantal op alfabet. Een werk staat één keer onder een museum, ook na meer bezoeken, en onder elk museum waar de PO het zag. Binnen een museum staat het laatste bezoek eerst. | Must |
| E-954 | Bij eeuw telt het jaartal van de datering. De oudste eeuw en het oudste werk staan eerst. Een eeuw loopt van bijvoorbeeld 1801 tot en met 1900, en dat staat in de kop. | Must |
| E-955 | Werken zonder kunstenaar, museum of jaartal staan onderaan in een eigen groep, met “onbekend” in de naam. | Must |
| E-956 | Groepen volgen de correcties van de PO. Inklappen, swipen en alleen favorieten werken in elke indeling. De app onthoudt per indeling wat is ingeklapt. Bij zoeken is er geen indeling te kiezen. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-951 (E-951) | De galerij per bezoek | De PO op Kunstenaar tikt en de app later opnieuw opent | Staan de werken beide keren per kunstenaar |
| S-952 (E-952, E-955) | Zes werken van Van Gogh, één van een ander, en twee zonder kunstenaar | De PO op kunstenaar groepeert | Staat Van Gogh met zijn levensjaren bovenaan, het oudste werk eerst, en “Kunstenaar onbekend” onderaan |
| S-953 (E-952) | Een werk met twee makers | De PO op kunstenaar groepeert | Staat het onder allebei |
| S-954 (E-953) | Een werk dat de PO twee keer in hetzelfde museum zag, met een andere eigenaar | De PO op museum groepeert | Staat het één keer onder dat museum, en niet onder de eigenaar |
| S-955 (E-954) | Werken uit 40 v.Chr., 1600, 1601 en 1888, en een zonder jaartal | De PO op eeuw groepeert | Staan ze onder de 1e eeuw v.Chr., de 16e, de 17e en de 19e eeuw, en onderaan “Jaar onbekend” |
| S-956 (E-956) | Van Gogh ingeklapt bij kunstenaar | De PO naar museum en weer terug gaat | Is bij museum alles uitgeklapt en Van Gogh daarna nog ingeklapt |
| S-957 (E-956) | De galerij per kunstenaar | De PO een werk opent, swipet en sluit | Komt het volgende werk uit die volgorde, en is de galerij terug op die plek |
| S-958 (E-956) | De galerij per eeuw, met een favoriet | De PO alleen favorieten toont, en daarna zoekt | Staat de favoriet onder zijn eeuw, en is bij zoeken de keuze van de indeling weg |
| S-959 (E-956) | De galerij per kunstenaar | De PO de kunstenaar van een werk corrigeert | Staat het werk onder de nieuwe naam |
