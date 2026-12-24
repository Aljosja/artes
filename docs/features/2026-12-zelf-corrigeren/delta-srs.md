# Delta-SRS: Zelf corrigeren in de app

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

De PO past een fout gegeven bij een werk zelf aan in de app, zonder de chat. Alle vragen zijn besloten (B-043 t/m B-063); de PO gaf akkoord in december 2026.

Notatie: E = eis, S = scenario, B = besluit, PO = de eigenaar van de app.

## Huidige situatie

- **Corrigeren kan alleen in de chat.** Claude past de collectiedata in de openbare repo aan en legt vast welk gegeven van de PO komt (E-121, B-024).
- **De app kan niets in de repo zetten.** Zij leest de collectiedata en bewaart zelf alleen favorieten, notities en bezoekdatums op het toestel (E-403).
- **Een latere levering overschrijft geen ingevuld gegeven.** Zij vult alleen lege gegevens aan. Een ingevuld gegeven verandert dus alleen door een correctie in de chat.
- **Een bezoek hoort bij meer werken.** Alle zes werken delen één bezoek. Een ander museum of een andere datum geldt dan voor alle zes.

## Scope

- **Wel:** gegevens van een bestaand werk corrigeren vanuit info, en het museum en de bezoekdatum van een bezoek aanvullen of corrigeren.
- **Niet:** een afbeelding vervangen, een werk toevoegen of verwijderen. Dat blijft via de chat gaan.
- **Blijft:** corrigeren in de chat (E-121).

## Eisen

Het scherm volgt variant 1 uit het prototype (B-058). E-606 en S-608 (markeren en terugzetten) zijn vervallen door B-047.

### Nieuw

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-601 | De PO opent vanuit info één formulier om een werk te corrigeren. Te corrigeren zijn titel, kunstenaar, datering, techniek, afmetingen, eigenaar en inventarisnummer. Een leeg gegeven is in te vullen, en een ingevuld gegeven is leeg te maken. | Must |
| E-602 | Een correctie uit de app staat alleen op het toestel, gekoppeld aan het werk-ID of het bezoek, en verlaat het toestel alleen in een back-up of in een vraag die de PO zelf verstuurt. | Must |
| E-603 | De app toont het gecorrigeerde gegeven overal: in de galerij, de viewer, info en bij het zoeken. Dit werkt ook offline. | Must |
| E-604 | Een levering verandert een correctie niet, ook niet als het gegeven is leeggemaakt. Corrigeert de PO daarna hetzelfde gegeven in de chat, dan geldt de correctie uit de chat. Dat geldt ook voor een bezoekdatum uit een link. | Must |
| E-605 | Staat een werk in de collectiedata op nakijken, dan vraagt de app na elke opgeslagen correctie bij dat werk of de twijfel weg is. Bij ja wordt het werk bevestigd met als reden “door de PO”. Bij nee staat het op nakijken met de oude reden, ook als het eerder in de app was bevestigd. Sluit de PO de vraag zonder te kiezen, dan verandert de status niet (B-063). | Must |
| E-607 | De PO kan in de app gezien in en de bezoekdatum van een bezoek aanvullen, corrigeren en leegmaken, ook als ze uit de collectiedata of een link komen. Dit geldt voor alle werken van dat bezoek, en de app zegt dat erbij. Een andere levering met hetzelfde museum en dezelfde datum is een ander bezoek (B-062). Een bezoekdatum is een dag, een maand of een jaar. Een datum die niet bestaat, wordt niet opgeslagen. | Must |
| E-608 | Een correctie wordt pas bewaard met Opslaan. Alleen gegevens die zijn veranderd, worden een correctie. Gaat de PO weg zonder op te slaan, dan vraagt de app of de wijzigingen weg mogen. Lukt opslaan niet, dan meldt de app dat. | Must |

### Gewijzigd

| ID | Wat verandert |
| --- | --- |
| E-122 | Bij het verwijderen van een werk blijven ook de correcties onzichtbaar bewaard op het toestel. |
| E-201 | De galerij groepeert op gezien in en bezoekdatum zoals de PO ze heeft gecorrigeerd. Zonder bezoekdatum staat een werk onder “Datum onbekend”. |
| E-305 | Info toont gecorrigeerde gegevens, zonder markering, en geeft toegang tot het corrigeren. Bij een gecorrigeerde kunstenaar vervallen de levensjaren. |
| E-309 | Vraag aan Claude gebruikt de gecorrigeerde titel, kunstenaar en datering. Het jaartal is het eerste jaartal in de gecorrigeerde datering. |
| E-403 | Correcties uit de app, ook van gezien in, komen bij de persoonlijke gegevens. |
| E-404 | De back-up bevat ook de correcties. Een back-up van vóór deze feature blijft bruikbaar. Verschillen twee correcties voor hetzelfde gegeven, dan blijft die op het toestel staan, ook als het gegeven daar is leeggemaakt. |
| E-502 | Zoeken gebruikt het gecorrigeerde gegeven. De titel uit de collectiedata wordt een alternatieve titel en blijft vindbaar; een eerdere titel uit de app niet (B-061). |
| Grenzen | Ook correcties uit de app verlaten het toestel nooit zonder actie van de PO. |

### Begrippen die mee veranderen

- **Correctie:** een gegeven dat de PO verbetert, aanvult of leegmaakt, in de chat of in de app. De zin “Zelf corrigeren in de app kan niet” vervalt.
- **Persoonlijke gegevens** en **Back-up:** ook met correcties uit de app.
- **Bevestigd:** ook als de PO in de app aangeeft dat de twijfel weg is.

### Flow

**F6 Zelf corrigeren:** alle eisen in dit document, in één PR (B-060). Werk en bezoek delen hetzelfde formulier en dezelfde opslag.

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-601 (E-601, E-603, E-305) | Knotwilgen bij zonsondergang, zonder internet | De PO vanuit info de techniek corrigeert | Staat de nieuwe techniek in info, ook na opnieuw openen |
| S-602 (E-601) | Een werk zonder afmetingen | De PO de afmetingen invult | Staan ze in info |
| S-603 (E-602, E-403) | Een correctie in de app | De PO de app gebruikt met internet | Gaat de correctie niet vanzelf ergens heen en blijft de collectiedata gelijk |
| S-604 (E-603, E-502) | Een werk met een gecorrigeerde titel | De PO op de nieuwe en daarna op de oude titel zoekt | Verschijnt het werk beide keren, met de nieuwe titel |
| S-605 (E-604) | Een in de app ingevuld gegeven dat in de collectiedata leeg was | Een latere levering dat gegeven aanvult | Blijft de correctie van de PO staan |
| S-606 (E-604) | Een datering, gecorrigeerd in de app | De PO later in de chat een andere datering geeft | Toont de app de datering uit de chat |
| S-607 (E-605) | Een werk op nakijken omdat de kunstenaar onbekend is | De PO het jaartal corrigeert en “nee” kiest, en later de kunstenaar invult en “ja” kiest | Blijft het werk eerst op nakijken en is het daarna bevestigd |
| S-609 (E-404) | Een back-up met correcties en een leeg toestel | De PO de back-up importeert | Zijn de correcties terug |
| S-610 (E-404) | Een back-up van vóór deze feature | De PO hem importeert | Werkt dat zoals voorheen en blijven correcties op het toestel staan |
| S-611 (E-607, E-201) | Drie werken uit één levering, zonder museum en bezoekdatum | De PO beide bij één werk aanvult | Staan alle drie onder dat museum en die datum |
| S-612 (E-607, E-604) | Een bezoekdatum die de PO in de app aanvulde | De PO daarna op een link uit de chat tikt met een andere datum voor dat bezoek | Geldt de datum uit de link |
| S-613 (E-607) | De zes werken van één bezoek, met een museum uit de collectiedata en een datum uit de link | De PO bij één werk het museum en de datum corrigeert | Staan alle zes onder het nieuwe museum en de nieuwe datum |
| S-614 (E-404) | Een correctie op het toestel en een andere in de back-up, voor hetzelfde gegeven | De PO de back-up importeert | Blijft de correctie op het toestel staan |
| S-615 (E-309, E-310) | Een werk met een gecorrigeerde titel en een aangevuld museum | De PO op Vraag aan Claude tikt | Staat de nieuwe titel in de vraag en het museum niet |
| S-616 (E-305) | Een werk van Vincent van Gogh (1853–1890) | De PO een andere kunstenaar invult | Toont info de nieuwe naam zonder levensjaren |
| S-617 (E-601, E-305) | Een werk met een foute techniek | De PO de techniek leegmaakt | Staat er geen techniek meer in info, ook niet na een levering die haar noemt |
| S-618 (E-608) | Een aangepaste titel die nog niet is opgeslagen | De PO op de terugknop drukt | Vraagt de app of de wijziging weg mag. Bij ja blijft de oude titel staan, bij nee gaat de PO verder |
| S-619 (E-605) | Een werk dat de PO per ongeluk heeft bevestigd | De PO nog iets corrigeert en “nee” kiest | Staat het werk weer op nakijken met de oude reden |
| S-620 (E-122) | Een werk met een gecorrigeerde titel | De PO het in de chat laat verwijderen en later opnieuw aanlevert | Komt het terug met de gecorrigeerde titel |
| S-621 (E-607) | Een bezoek zonder bezoekdatum | De PO eerst 31 februari invult en daarna alleen een maand en jaar | Komt er eerst een melding en wordt er niets opgeslagen. Daarna staat de maand bij het bezoek |
| S-622 (E-603, E-504) | Een werk, geopend vanuit een zoekresultaat op kunstenaar | De PO de kunstenaar corrigeert en de viewer sluit | Staat de zoekopdracht er nog, en het werk alleen als het er nog bij past |
| S-623 (E-608) | Een toestel dat het opslaan weigert | De PO op Opslaan tikt | Komt er een melding en blijft staan wat de PO heeft ingevuld |
| S-624 (E-309) | Een datering, gecorrigeerd naar “1888-1890” | De PO op Vraag aan Claude tikt | Staat 1888 in de vraag |
| S-625 (E-608, E-605) | Een werk op nakijken | De PO op Opslaan tikt zonder iets te veranderen | Komt er geen correctie en geen vraag over de twijfel |
