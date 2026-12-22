# Besluiten: Zelf corrigeren in de app

Statussen: Besloten (werkgroep of PO), Voorleggen aan PO, Vervangen door B-xxx.

| B-nummer | Besluit of vraag | Opties | Status | Gevolg (eisen, scenario's) |
| --- | --- | --- | --- | --- |
| B-043 | Waar komt een correctie uit de app terecht? | Alleen op het toestel, en in de back-up. Niet gekozen: een knop die de correcties klaarzet voor de chat, of rechtstreeks in de openbare repo. | Besloten (PO, ronde 1) | E-602, E-403, E-404, S-603, S-609 |
| B-044 | Welke gegevens kan de PO corrigeren? | Titel, kunstenaar, datering, techniek, afmetingen, eigenaar en inventarisnummer. Museum en bezoekdatum alleen als ze ontbreken, bijvoorbeeld omdat de PO ze bij de levering vergat; dat laatste is verruimd door B-049. | Besloten (PO, ronde 1) | E-601, E-607, E-201, E-305, S-601, S-602, S-611 |
| B-045 | Wat geldt als de PO hetzelfde gegeven eerst in de app en later in de chat corrigeert? | De laatste correctie, dus die uit de chat. Niet gekozen: altijd de app, of de PO laten kiezen. | Besloten (PO, ronde 1) | E-604, S-606, S-612 |
| B-046 | Wat doet een correctie in de app met een werk op nakijken? | De app vraagt of de twijfel weg is; bij ja wordt het werk bevestigd, "door de PO". Sluit aan op B-027. | Besloten (PO, ronde 1) | E-605, S-607 |
| B-047 | Is een correctie zichtbaar en terug te draaien? | Geen markering; terug alleen door opnieuw te typen. | Besloten (PO, ronde 1) | E-305; E-606 en S-608 vervallen |
| B-048 | Voor welke werken geldt een aangevuld of gecorrigeerd museum of bezoekdatum? | Voor alle werken van dat bezoek. | Besloten (PO, ronde 2) | E-607, E-201, S-611, S-613 |
| B-049 | Kan de PO museum en bezoekdatum later aanpassen? | Ja, ook een museum uit de collectiedata of een datum uit de link. Verruimt B-044, dat alleen aanvullen toestond. | Besloten (PO, ronde 2) | E-607, E-604, S-612, S-613 |
| B-050 | Back-up en toestel hebben een andere correctie voor hetzelfde gegeven. Welke blijft? | Die op het toestel, net als bij bezoekdatums (B-041). | Besloten (PO, ronde 2) | E-404, S-614 |
| B-051 | Gaat een gecorrigeerde titel, kunstenaar of datering mee in Vraag aan Claude? | Ja, de vraag gebruikt wat op het scherm staat. Museum en bezoekdatum gaan nooit mee (B-017). | Besloten (PO, ronde 2) | E-602, E-309, E-310, S-615 |
| B-052 | Wat gebeurt er met de levensjaren als de PO de kunstenaar corrigeert? | Ze verdwijnen uit info; ze horen bij iemand anders. | Besloten (PO, ronde 2) | E-305, S-616 |
| B-053 | Mag de PO een gegeven leegmaken? | Ja, het verdwijnt dan uit info; zonder titel staat er "Onbekend werk". | Besloten (PO, ronde 3) | E-601, E-604, E-607, E-305, S-617 |
| B-054 | Hoe slaat de PO een correctie op? | Met een knop Opslaan; bij weggaan vraagt de app of de wijzigingen weg mogen. | Besloten (PO, ronde 3) | E-608, E-605, S-618, S-623, S-625 |
| B-055 | Hoe draait de PO een onterechte bevestiging terug? | Bij elke volgende correctie vraagt de app het opnieuw; bij nee staat het werk weer op nakijken met de oude reden. | Besloten (PO, ronde 3) | E-605, S-619 |
| B-056 | Wat gebeurt er met correcties als een werk wordt verwijderd en later terugkomt? | Ze blijven bewaard en komen terug, net als favoriet en notitie (B-030). | Besloten (PO, ronde 3) | E-122, S-620 |
| B-057 | Ziet de PO het scherm als prototype vóór het akkoord? | Ja, klikbaar en los van de app: https://claude.ai/artifact/MpktXrHWeAeThHDW8udEHt. De prototypecode wordt niet gebruikt voor de app. | Besloten (PO, ronde 3) | Werkwijze; zie B-058 |
| B-058 | Welke variant uit het prototype? | Variant 1: één formulier met alle gegevens, via een knop Corrigeren in info. Niet gekozen: per gegeven tikken en aanpassen. | Besloten (PO, na ronde 3) | E-601, E-605, E-608 |
| B-059 | Welk jaartal gaat mee in Vraag aan Claude na een correctie van de datering? | Het eerste jaartal in de tekst; zonder jaartal valt het weg. | Besloten (PO, na ronde 3) | E-309, S-624 |
| B-060 | In hoeveel PR's bouwen we deze feature? | Eén flow (F6 Zelf corrigeren) met één PR: werk en bezoek delen hetzelfde formulier en dezelfde opslag. Niet gekozen: werk en bezoek apart. | Besloten (PO, na ronde 3) | Werkwijze; alle eisen in één PR |
| B-061 | De PO corrigeert een titel twee keer in de app. Welke oude titels worden een alternatieve titel? | A. Alleen de titel uit de collectiedata (gebouwd: zo blijft een eigen tikfout niet in info staan). B. Elke eerdere titel, ook die uit de app, zoals bij correcties in de chat. | Voorleggen aan PO (tijdens de bouw) | E-502, S-604 |
| B-062 | Twee leveringen hebben hetzelfde museum en dezelfde datum. De galerij toont ze als één groep. Voor welke werken geldt een correctie van museum of datum? | A. Alleen de werken uit dezelfde levering; het formulier noemt het aantal (gebouwd: twee bezoeken die door een tikfout gelijk worden, zijn dan weer te scheiden). B. Alle werken in die groep. | Voorleggen aan PO (tijdens de bouw) | E-607, E-201, S-611, S-613 |
| B-063 | De PO sluit de vraag "Is de twijfel weg?" zonder te kiezen, bijvoorbeeld met de terugknop. Wat gebeurt er met de status? | A. Niets, de correctie is wel opgeslagen en de status blijft zoals hij was (gebouwd). B. Telt als nee. | Voorleggen aan PO (tijdens de bouw) | E-605, S-607, S-619 |
