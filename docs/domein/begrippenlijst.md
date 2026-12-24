# Begrippenlijst

Leidend voor alle woorden in SRS, code en UI. Per begrip: naam, betekenis, en wat het níet is.

| Begrip | Betekenis | Niet te verwarren met |
| --- | --- | --- |
| Werk | Een schilderij of beeld dat de PO in een museum heeft gezien. Komt één keer voor in de collectie. | Foto (daarvan kunnen er meer zijn per werk) |
| Foto | Een opname die de PO zelf in het museum maakte en in de chat geeft. Komt nooit in git. | Vrije afbeelding; eigen opname |
| Bordje | De tekst van het museum bij een werk. Kan op de foto van het werk staan, op een aparte foto, of ontbreken. Eén bordje kan meer werken noemen. | Citaat of zaaltekst op de muur |
| Fotogroep | Alle foto's uit één levering die bij hetzelfde werk horen, inclusief een aparte foto van het bordje. | Levering |
| Levering | De foto's die de PO in één keer laat verwerken. | Fotogroep; bezoek |
| Collectie | Alle werken in Mijn Museum samen. | De collectie van een museum (zie eigenaar) |
| Collectiedata | De gegevens over werken die Claude maakt en de app toont, inclusief gezien in. Staat in de openbare repo en bevat nooit een bezoekdatum. | Persoonlijke gegevens |
| Kunstenaar | De maker van een werk. | Eigenaar |
| Titel | De naam van het werk zoals de app die toont. | Alternatieve titel |
| Alternatieve titel | Een andere naam voor hetzelfde werk, uit een andere taal of bron. Wordt bewaard en is te vinden met zoeken. | Titel |
| Datering | Wanneer het werk is gemaakt, als tekst ("circa 12-15 mei 1890") plus een jaartal om op te sorteren. | Bezoekdatum |
| Eigenaar | De instelling of persoon van wie het werk is. | Gezien in |
| Gezien in | Het museum waar de PO het werk zag. | Eigenaar |
| Bezoek | Eén keer dat de PO een werk zag: gezien in plus bezoekdatum. | Levering |
| Bezoekdatum | De dag, maand of het jaar van een bezoek, zo precies als bekend. | Datering; datum van de levering |
| Bruikleen | Gezien in en eigenaar verschillen, omdat het werk tijdelijk of langdurig is uitgeleend. | Verkeerd ingevuld museum |
| Inventarisnummer | Het nummer van de eigenaar voor het werk, bijvoorbeeld KM 106.109. | Q-nummer |
| Q-nummer | Het nummer van een werk of kunstenaar in Wikidata. | Inventarisnummer; werk-ID |
| Werk-ID | Het vaste kenmerk van een werk in Mijn Museum. Verandert nooit, ook niet als titel of Q-nummer wijzigt. | Q-nummer |
| Vrije afbeelding | Een afbeelding van het werk van Wikimedia Commons of een museum, met een toegestane licentie. | Eigen opname |
| Eigen opname | Een foto van de PO die is rechtgezet, bijgesneden tot alleen het werk en ontdaan van metadata. | Foto (het origineel); vrije afbeelding |
| Metadata | Verborgen gegevens in een afbeeldingsbestand, zoals EXIF, GPS en XMP. | Collectiedata |
| Licentie | De voorwaarde waaronder een afbeelding gebruikt mag worden. Toegestaan: publiek domein, CC0 en CC BY. | Bronvermelding |
| Bronvermelding | Maker, bron, licentie en link van een afbeelding, zichtbaar bij het werk. | Licentie |
| Status | Hoe zeker de herkenning van een werk is: bevestigd of nakijken, altijd met een reden. | Status van een besluit |
| Bevestigd | Zeker is welk werk het is: titel, kunstenaar en beeld kloppen met een betrouwbare bron, of een correctie van de PO nam de twijfel weg, in de chat of in de app. Een klein verschil in bijvoorbeeld de datering mag. | Alle gegevens zijn gecontroleerd |
| Nakijken | Er is twijfel over het werk of een van de gegevens; de PO moet kijken. | Fout |
| Rapport | Het overzicht na een levering: wat is bevestigd, wat is nakijken, en waarom. | Collectiedata |
| Persoonlijke gegevens | Favorieten, notities, bezoekdatums, correcties uit de app en 3D-modellen. Staan alleen op het toestel van de PO. | Collectiedata |
| Favoriet | Een werk dat de PO een hartje gaf. | |
| Notitie | Vrije tekst van de PO bij een werk. | Vraag aan Claude |
| Correctie | Een gegeven dat de PO verbetert, aanvult of leegmaakt. In de chat legt Claude het vast in de collectiedata; in de app blijft het op het toestel. Latere leveringen veranderen het niet. | Notitie |
| Back-up | Een JSON-bestand met de persoonlijke gegevens, zonder de 3D-modellen. | Collectiedata |
| Galerij | Het raster met thumbnails van alle werken. | Viewer |
| Groep | Werken die in de galerij bij elkaar staan onder één kop: een bezoek, kunstenaar, museum (gezien in), of op de tijdlijn een eeuw. De keuze daartussen heet de indeling. | Fotogroep |
| Tijdlijn | De indeling van de galerij waarin de werken langs een lijn op ontstaansjaar staan. | De bezoeken op datum |
| Viewer | Het scherm waarin de PO één werk bekijkt: op de ezel of op volledig scherm. | Info |
| Beeld | Een ruimtelijk werk, zoals een standbeeld, buste of reliëf. | Afbeelding |
| Buste | Een beeld van alleen hoofd en borst. | Beeld van een heel figuur |
| 3D-model | Een GLB-bestand van een beeld dat de PO zelf bij info kiest. Staat alleen op het toestel van de PO, niet in de back-up. | Uitsnede; vrije afbeelding |
| Uitsnede | De afbeelding van een beeld zonder achtergrond. | Eigen opname (die is bijgesneden, met achtergrond) |
| Sokkel | De eerste weergave in de viewer voor een beeld met uitsnede of 3D-model. | Ezel; wand |
| Wand | De eerste weergave in de viewer voor een beeld zonder uitsnede en zonder 3D-model: de afbeelding hangt ingelijst in de zaal. | Ezel; sokkel |
| Ezel | De eerste weergave in de viewer voor een schilderij of ander plat werk: het werk op een geschilderde schildersezel in een zaal, met knoppen. | Volledig scherm |
| Volledig scherm | De weergave in de viewer met alleen het werk, zonder ezel, zaal en knoppen. | Viewer |
| Info | De gegevens over een werk, te openen vanuit de viewer. | Bordje |
| Alleen favorieten | Het filter dat in de galerij en bij het zoeken alleen favorieten toont. | Zoeken |
| Zoeken | Werken vinden door te typen, ook in notities. | Alleen favorieten |
| Vraag aan Claude | De knop die Claude opent met een ingevulde vraag over het werk. | Notitie |
