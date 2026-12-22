# Delta-SRS: MVP Mijn Museum

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Mijn Museum maakt van museumfoto’s een eigen galerij, met goede afbeeldingen en betrouwbare gegevens. De MVP is geslaagd als de zes foto’s van deze levering als werken op de telefoon staan, en een volgende levering erbij kan zonder nieuwe bouw.

Notatie: \[?\] is nog niet vastgesteld. E = eis, S = scenario, B = besluit. PO = de eigenaar van de app.

## Scope

- **Wel:** foto’s uit de chat verwerken, galerij, viewer met info, Vraag aan Claude, favorieten, notities, back-up, snel zoeken, en installeren op Android.
- **Niet in de MVP:** iOS en alles in de tabel “Later”.
- **Nooit:** foto’s van de PO in git, EXIF of GPS in gepubliceerde bestanden, afbeeldingen van WikiArt, of notities, favorieten en bezoekdatums die het toestel verlaten zonder actie van de PO.

## Huidige situatie

Er is nog geen app. De repo `artes` is openbaar: alles wat erin komt, is voor iedereen te zien.

### Foto’s in deze levering

Zes schilderijen van Vincent van Gogh, volgens de PO alle zes gezien in het Kröller-Müller Museum. De bezoekdatum is bekend bij de PO en staat bewust niet in dit document.

| Foto | Titel | Datering op het bordje | Bijzonderheden |
| --- | --- | --- | --- |
| 1 | Treurende oude man (‘At Eternity’s Gate’) | mei 1890 | Schuin genomen |
| 2 | Landweg in de Provence bij nacht | circa 12-15 mei 1890 | Bordje rechts afgesneden, titel leesbaar |
| 3 | Het ravijn (Les Peiroulets) | december 1889 | Volgens het bordje de tweede versie |
| 4 | Dennenbomen bij zonsondergang | december 1889 | Ander werk half in beeld, staat ook op het bordje |
| 5 | Knotwilgen bij zonsondergang | maart 1888 | Bordje noemt nog twee andere werken |
| 6 | Caféterras bij nacht | geen bordje | Alleen op beeld herkend |

- **Bordjes:** er is geen aparte foto van een bordje. De inventarisnummers zijn niet leesbaar.
- **EXIF:** datum, plaats en toestel ontbreken. Er zit nog wel technische XMP in, dus alleen EXIF verwijderen is niet genoeg.
- **Eigenaar:** Kröller-Müller Museum, volgens Wikidata. Daar staan voor alle zes werken ook een inventarisnummer en een afbeelding op Commons. De licenties worden in F1 gecontroleerd.
- **Kwaliteit:** het schilderij op foto 5 is maar ongeveer 390 pixels breed.
- **Niet gedekt door deze foto’s:** een beeld, een apart bordje, een bruikleen, een werk zonder vrije afbeelding, een werk dat niet op Wikidata staat en een onherkenbaar werk. Die scenario’s hebben de markering “geen foto”.

### Wat er al is in andere repo’s

- **Installeerknop:** `orbis` is het voorbeeld. De knop verschijnt als Chrome kan installeren, is weg te klikken en verdwijnt na installeren.
- **Claude-knop:** Ereunate opent Claude met een ingevulde vraag. De PO heeft dit getest en het werkt.

### Toegang tot bronnen

Claude kan Wikidata, Wikimedia Commons en de API’s van Rijksmuseum, The Met, Art Institute of Chicago en Cleveland bereiken. De website van het Kröller-Müller Museum houdt automatische bezoekers tegen; dat wordt niet omzeild.

## MVP

De MVP bestaat uit vijf flows, elk met een eigen PR, in deze volgorde:

1. **F1 Foto’s verwerken:** de zes werken als collectiedata met afbeeldingen, plus een rapport. Dit gaat eerst, omdat herkennen en opzoeken het grootste risico is.
2. **F2 Galerij:** de app staat live en toont de werken, ook offline.
3. **F3 Werk bekijken:** viewer, info en Vraag aan Claude.
4. **F4 Persoonlijk en installeren:** favorieten, notities, back-up en installeerknop.
5. **F5 Snel zoeken:** direct zoeken in werken en notities. Dit komt na F4, omdat zoeken ook de notities doorzoekt.

### Later

| Onderdeel | Waarom later |
| --- | --- |
| Raster knijpen, vloeiend openen, veerphysics | Beter af te stellen als de basis op de telefoon is gebruikt |
| Zelf corrigeren in de app | Vraagt eerst een keuze over botsingen met nieuwe collectiedata |
| Groeperen op kunstenaar, museum of eeuw | Alle werken zijn nu van één kunstenaar, uit één museum en één eeuw |
| Kunstenaarspagina’s met portret | Zelfde reden |
| Tijdlijn | Heeft pas zin met meer spreiding in jaren en bezoeken |
| Deep zoom (IIIF) | Een afbeelding van 2400 pixels is een goed begin |
| AVIF | Alleen kleinere bestanden, geen zichtbaar verschil |
| iOS | De app hoeft voor nu alleen op Android te werken |
| URL’s voor kunstenaars en filters | Volgen de schermen waar ze bij horen |

## F1 Foto’s verwerken

Must = nodig voor de MVP. Should = belangrijk, maar de app werkt ook zonder.

### Eisen F1

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-101 | Claude verwerkt een levering uit de chat als de PO daarom vraagt. Een volgende levering vraagt geen wijziging van de app. | Must |
| E-102 | Foto’s komen nooit in git, ook niet in de geschiedenis. | Must |
| E-103 | Claude groepeert foto’s van hetzelfde werk, ook als het bordje op een aparte foto staat. | Must |
| E-104 | Claude leest het bordje. Onleesbare gegevens blijven leeg en worden niet geraden. | Must |
| E-105 | Andere werken op het bordje of half in beeld negeert Claude. | Must |
| E-106 | Claude zoekt per werk op: Q-nummer, kunstenaar met Q-nummer en levensjaren, datering, eigenaar, inventarisnummer, techniek en afmetingen. Eerst in Wikidata, anders bij het museum. De bron wordt vastgelegd. | Must |
| E-107 | Claude zoekt een vrije afbeelding: eerst op Wikimedia Commons, dan bij het museum. Alleen publiek domein, CC0 of CC BY. Nooit WikiArt. | Must |
| E-108 | Bij elke vrije afbeelding staan maker, bron, licentie en de link naar het origineel. | Must |
| E-109 | Claude vergelijkt de vrije afbeelding met de foto. Een andere versie van hetzelfde onderwerp wordt niet gebruikt. | Must |
| E-110 | Elk werk krijgt de status bevestigd of nakijken, met een reden. Zonder vrije afbeelding is een werk bevestigd als bordje en bron overeenkomen op titel en kunstenaar. Klopt het werk maar verschilt een detail, zoals de datering, dan geldt het bordje, is de status bevestigd en meldt het rapport het verschil. | Must |
| E-111 | De PO noemt bij een levering het museum en de datum. Die gelden voor alle foto’s, tenzij de PO per foto iets anders zegt. Ontbreekt er iets, dan kijkt Claude in de EXIF en vraagt het anders één keer. Wat dan nog ontbreekt, blijft leeg. Wijkt de EXIF af, dan geldt wat de PO zegt. Het museum komt in de collectiedata. De bezoekdatum niet: die geeft Claude mee in een link in de chat (E-210). | Must |
| E-112 | Eigenaar en gezien in zijn aparte gegevens. | Must |
| E-113 | Zonder vrije afbeelding gebruikt Claude een eigen opname, maar alleen als de kunstenaar meer dan 70 jaar geleden is overleden. Anders, of als dat onbekend is, komt er geen afbeelding, wel de gegevens en als het kan een link naar het museum. | Must |
| E-114 | Bestanden in de repo bevatten geen EXIF, GPS, XMP of bezoekdatum. Een controle houdt een commit tegen als dat wel zo is. | Must |
| E-115 | Afbeeldingen zijn er in groot (circa 2400 pixels, niet vergroot), middel en thumbnail, in WebP. | Must |
| E-116 | Verzoeken aan bronnen noemen het adres van de repo als contactinfo, gaan een voor een, en wachten bij een 429-fout voordat ze opnieuw proberen. | Must |
| E-117 | Elke levering eindigt met een rapport in de chat: wat is bevestigd, wat is nakijken en waarom, met de foto’s per werk. De reden staat ook in de collectiedata. | Must |
| E-118 | Elk werk heeft een werk-ID dat nooit verandert. Een al bekend werk krijgt een extra bezoek en komt er niet dubbel in. | Must |
| E-119 | Een eigen opname toont alleen het werk, rechtgezet en bijgesneden, en is in info herkenbaar als eigen opname. | Must |
| E-120 | De app toont de Nederlandse titel van het bordje. Is die er niet, dan de Nederlandse titel uit Wikidata of van het museum, en anders de titel in de taal van het bordje. Titels uit andere bronnen worden bewaard als alternatieve titel. | Must |
| E-121 | Geeft de PO in de chat een correctie, dan past Claude dat gegeven aan en legt in de collectiedata vast dat het van de PO komt. Latere leveringen veranderen dat gegeven niet. Lost de correctie de reden voor nakijken op, dan wordt het werk bevestigd met als reden “door de PO”. Anders blijft de status zoals hij was. | Must |
| E-122 | De PO kan in de chat vragen een werk te verwijderen. Claude haalt het werk en de afbeeldingen uit de app. Favoriet, notitie en bezoekdatum blijven onzichtbaar bewaard op het toestel. Komt het werk later terug, dan krijgt het hetzelfde werk-ID. | Must |

### Scenario’s F1

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-101 (E-101, E-117) | De zes foto’s van deze levering | De PO zegt “verwerk deze foto’s” | Zijn er zes werken en een rapport in de chat, zonder wijziging in de code van de app |
| S-102 (E-104, E-106) | Foto 3, met onleesbaar inventarisnummer | Claude het werk verwerkt | Komt het nummer uit Wikidata of van het museum, niet uit een gok |
| S-103 (E-109) | Foto 3, de tweede versie volgens het bordje | Claude ook een afbeelding van een andere versie vindt | Gebruikt Claude alleen de afbeelding die met de foto overeenkomt |
| S-104 (E-105) | Foto 5, met drie werken op het bordje | Claude het werk verwerkt | Ontstaat alleen Knotwilgen bij zonsondergang |
| S-105 (E-105) | Foto 4, met een tweede schilderij half in beeld | Claude het werk verwerkt | Ontstaat alleen Dennenbomen bij zonsondergang |
| S-106 (E-104, E-110) | Foto 6, zonder bordje | Claude het werk herkent, in een bron vindt en de afbeelding overeenkomt | Is de status bevestigd, met als reden dat het beeld overeenkomt |
| S-107 (E-111) | De zes foto’s, zonder datum of GPS | De PO één museum en één datum noemt | Staat bij alle zes werken het museum in de collectiedata, en staat de datum alleen op het toestel |
| S-108 (E-103) | Een werk en een aparte foto van het bordje (geen foto) | Claude de levering verwerkt | Ontstaat één werk met de gegevens van het bordje |
| S-109 (E-112) | Een bordje dat een andere eigenaar noemt (geen foto) | Claude het werk verwerkt | Zijn eigenaar en gezien in verschillend ingevuld |
| S-110 (E-106) | Een werk dat niet op Wikidata staat, maar wel op de museumsite (geen foto) | Claude het werk verwerkt | Komen de gegevens van het museum en is het Q-nummer leeg |
| S-111 (E-107, E-110, E-113) | Een werk van een levende kunstenaar, zonder vrije afbeelding, met bordje en bron die overeenkomen (geen foto) | Claude het werk verwerkt | Komt er geen afbeelding, wel de gegevens en een link naar het museum, en is de status bevestigd |
| S-112 (E-104, E-110, E-113, E-117) | Een onherkenbaar werk (geen foto) | Claude het werk verwerkt | Is de status nakijken, blijven onbekende gegevens leeg, komt er geen afbeelding en noemt het rapport om welke foto het gaat |
| S-113 (E-102, E-114) | Een originele foto, een afbeelding met EXIF, GPS of XMP, of collectiedata met een bezoekdatum | Die gecommit dreigt te worden | Houdt de controle de commit tegen |
| S-114 (E-108, E-115) | Een vrije afbeelding van 1800 pixels met CC BY | Claude die opslaat | Zijn er drie formaten in WebP, is groot niet groter dan 1800 pixels, en zijn maker, bron, licentie en link vastgelegd |
| S-115 (E-116) | Een bron die een 429-fout geeft | Claude gegevens opvraagt | Wacht Claude en probeert het opnieuw. Lukt het niet, dan staat dat in het rapport |
| S-116 (E-118) | Een werk dat al in de collectie staat | De PO het bij een later bezoek weer fotografeert | Blijft het één werk, met hetzelfde werk-ID en twee bezoeken |
| S-117 (E-111) | Een levering zonder museum, datum of EXIF | De PO ook na één vraag niets noemt | Blijven bezoekdatum en gezien in leeg, en meldt het rapport dat |
| S-118 (E-111) | EXIF met een andere datum dan de PO noemt | Claude de levering verwerkt | Geldt de datum van de PO en meldt het rapport het verschil |
| S-119 (E-113, E-119) | Een schuin gefotografeerd werk zonder vrije afbeelding, van een kunstenaar die in 1890 overleed (geen foto) | Claude het werk verwerkt | Toont de app een rechte eigen opname, zonder lijst of muur |
| S-120 (E-120) | Foto 1, met “Treurende oude man” op het bordje | Wikidata de titel “Op de drempel van de eeuwigheid” geeft | Toont de app de titel van het bordje en blijft de andere titel bewaard |
| S-121 (E-110, E-117) | Foto 4, met “december 1889” op het bordje | Wikidata november 1889 geeft, maar titel, kunstenaar en beeld kloppen | Geldt de datering van het bordje, is de status bevestigd en meldt het rapport het verschil |
| S-122 (E-120) | Foto 6, zonder bordje | Claude het werk in Wikidata of bij het museum vindt | Toont de app de Nederlandse titel uit die bron |
| S-123 (E-121) | Een werk waarvan de PO in de chat de titel heeft gecorrigeerd | Hetzelfde werk in een latere levering zit | Blijft de titel van de PO staan |
| S-124 (E-121) | Een werk op nakijken omdat de kunstenaar onbekend is | De PO eerst het jaartal corrigeert en later de kunstenaar noemt | Blijft het werk eerst op nakijken, en wordt het daarna bevestigd met als reden “door de PO” |
| S-125 (E-118) | Een werk dat al in de collectie staat | De PO het nog een keer aanlevert met hetzelfde museum en dezelfde datum | Verandert er niets: geen tweede werk en geen tweede bezoek |
| S-126 (E-110) | Een werk dat Claude herkent, zonder bordje en zonder vrije afbeelding (geen foto) | Claude het werk verwerkt | Is de status nakijken, met als reden dat er niets was om mee te vergelijken |
| S-127 (E-122) | Een werk met een favoriet en een notitie | De PO het laat verwijderen en later opnieuw aanlevert | Is het werk eerst weg uit de app, en komt het daarna terug met favoriet en notitie |

## F2 Galerij

### Eisen F2

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-201 | De galerij toont alle werken in een raster met thumbnails, gegroepeerd per bezoek, nieuwste eerst. Een werk met meer bezoeken staat onder elk bezoek. Werken zonder bezoekdatum staan onderaan onder “Datum onbekend”. | Must |
| E-202 | Afbeeldingen laden zonder dat het raster verspringt. | Must |
| E-203 | Werken met status nakijken zijn herkenbaar in de galerij. | Must |
| E-204 | De app, collectiedata en thumbnails werken offline. | Must |
| E-205 | Nieuwe collectiedata of een nieuwe versie verschijnt uiterlijk bij de tweede keer openen met internet. Oude cachebestanden worden opgeruimd. | Must |
| E-206 | De app staat op GitHub Pages onder `/artes/`, alleen de gebouwde app. Na een levering wordt de app opnieuw gepubliceerd. De werken verschijnen dan vanzelf. De bezoekdatum komt via een link (E-210). | Must |
| E-207 | De app heeft een licht en een donker kleurenschema en volgt het toestel. | Should |
| E-208 | Een werk zonder afbeelding krijgt een vlak met titel en kunstenaar, in de galerij en in de viewer. | Must |
| E-209 | De app heeft een eenvoudig eigen logo (SVG) en de iconen die Android voor een app nodig heeft: 192, 512 en maskable. | Must |
| E-210 | Na een levering geeft Claude in de chat een link met de bezoekdatum. Tikt de PO erop, dan bewaart de app de datum bij die werken, alleen op het toestel. De datum wordt nooit naar een server gestuurd en verdwijnt na het opslaan uit de adresbalk. | Must |

### Scenario’s F2

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-201 (E-201, E-202) | De zes werken, liggend en staand | De PO de galerij opent | Staan ze onder hun bezoek en verspringt er niets tijdens het laden |
| S-202 (E-201) | Een werk zonder bezoekdatum | De PO de galerij opent | Staat het onderaan onder “Datum onbekend” |
| S-203 (E-203, E-208) | Een werk met status nakijken, zonder afbeelding | De PO de galerij opent | Toont het vlak titel, kunstenaar en de markering nakijken. Zonder titel staat er “Onbekend werk” |
| S-204 (E-204) | De app is eerder met internet geopend | De PO hem zonder internet opent | Werkt de galerij met alle thumbnails |
| S-205 (E-205) | Er is een nieuwe levering gepubliceerd | De PO de app voor de tweede keer met internet opent | Staan de nieuwe werken erin |
| S-206 (E-206) | Een nieuwe versie | Die wordt gepubliceerd | Is de app bereikbaar onder `/artes/` en staan er alleen gebouwde bestanden online |
| S-207 (E-207) | Een toestel in donkere modus | De PO de app opent | Is de app donker |
| S-208 (E-201) | Een lege collectie | De PO de galerij opent | Staat er een korte uitleg |
| S-209 (E-201) | Een werk met twee bezoeken | De PO de galerij opent | Staat het werk onder beide bezoeken |
| S-210 (E-209) | Een Android-toestel | De PO de app installeert | Staat het eigen logo op het beginscherm, zonder afgesneden randen |
| S-211 (E-208) | Een werk zonder afbeelding | De PO erop tikt | Opent de viewer met het vlak, en is info gewoon te openen |
| S-212 (E-210, E-201) | De zes werken staan onder “Datum onbekend” | De PO op de link in de chat tikt | Staan ze onder het museum en de bezoekdatum, ook als de PO de app later vanaf het beginscherm opent |
| S-213 (E-210) | Een link die al is gebruikt, of een beschadigde link | De PO erop tikt | Komt er geen dubbel bezoek. Een beschadigde link geeft een melding en verandert niets |
| S-214 (E-210, E-205) | Een app die de nieuwe werken nog niet heeft geladen | De PO op de link tikt | Bewaart de app de datum, en verschijnt die zodra de werken er zijn |

## F3 Werk bekijken

### Eisen F3

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-301 | Tikken op een werk opent de viewer op volledig scherm. Het werk staat op een schildersezel in een geschilderde zaal. Eerst verschijnt de thumbnail, dan de grote afbeelding. | Must |
| E-302 | Swipen gaat naar het volgende of vorige werk, in de volgorde van de galerij. Geopend vanuit alleen favorieten of een zoekresultaat gaat swipen alleen door de werken in die lijst. | Must |
| E-303 | Eén tik op het schilderij toont het op volledig scherm, zonder ezel, zaal en knoppen. Knijpen en dubbeltikken zoomt in de grote afbeelding; ook dan verdwijnen ezel en zaal. | Must |
| E-304 | Omlaag vegen of de terugknop sluit de viewer en keert terug naar dezelfde plek in de galerij of de lijst waaruit het werk geopend is. Op volledig scherm gaat de eerste keer terug naar de ezel. | Must |
| E-305 | Info toont kunstenaar, titel, datering, techniek, afmetingen, eigenaar, alle bezoeken (gezien in en bezoekdatum), inventarisnummer, links naar Wikidata en de museumpagina, en de bronvermelding. Lege gegevens worden weggelaten. | Must |
| E-306 | Bij status nakijken toont info de reden. | Must |
| E-307 | Bij een bruikleen toont info zowel gezien in als eigenaar. | Must |
| E-308 | Elk werk heeft een eigen URL. Een onbekende URL opent de galerij. | Must |
| E-309 | Vraag aan Claude opent `https://claude.ai/new?q=` met een vraag waarin titel, kunstenaar en jaartal staan. Ernaast staat “Kopieer vraag”. Bij een werk zonder titel ontbreken beide knoppen. | Should |
| E-310 | Vraag aan Claude stuurt nooit notities, favorieten, gezien in of bezoekdatum mee. | Must |
| E-311 | Bekeken grote afbeeldingen blijven offline beschikbaar. | Should |
| E-312 | Raakvlakken zijn minimaal 44 pixels. Als het toestel om minder beweging vraagt, zijn er geen bewegende overgangen. | Must |
| E-313 | Scrollen door de galerij, swipen, zoomen en overgangen voelen soepel op de telefoon van de PO. De maatstaf is de beleving van Woordweb (etymos) en Wereldkaart (orbis). De PO beoordeelt dit in een test. | Should |

### Scenario’s F3

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-301 (E-301, E-303) | De galerij | De PO op Caféterras bij nacht tikt en knijpt | Staat het werk eerst op de ezel, en vult het bij inzoomen het scherm, zonder ezel en zaal |
| S-302 (E-302, E-304) | De viewer op het tweede werk | De PO naar het derde swipet en omlaag veegt | Is de galerij terug op de plek van het derde werk |
| S-303 (E-302) | De viewer op het laatste werk | De PO verder swipet | Veert het werk terug |
| S-304 (E-303, E-304) | Een ingezoomd werk | De PO omlaag veegt | Verschuift het beeld en blijft de viewer open |
| S-305 (E-305) | Het ravijn (Les Peiroulets) | De PO info opent | Staan alle bekende gegevens en de bronvermelding er, zonder lege regels |
| S-306 (E-306) | Een werk met status nakijken | De PO info opent | Staat de reden erbij |
| S-307 (E-307) | Een bruikleen (geen foto) | De PO info opent | Staan gezien in en eigenaar er allebei |
| S-308 (E-308) | Een link naar een werk dat niet bestaat | De PO die opent | Verschijnt de galerij |
| S-309 (E-309, E-310) | Caféterras bij nacht, met een notitie en een bezoek | De PO op Vraag aan Claude of Kopieer vraag tikt | Is de vraag “Vertel me meer over *Caféterras bij nacht* van Vincent van Gogh (1888). Mijn vraag: “, zonder notitie of bezoek |
| S-310 (E-309) | Een werk zonder jaartal of kunstenaar | De PO op Vraag aan Claude tikt | Valt dat deel weg en blijft de zin lopen |
| S-311 (E-311) | Een eerder bekeken werk | De PO het zonder internet opent | Verschijnt de grote afbeelding. Bij een niet eerder bekeken werk blijft de thumbnail staan, met een melding |
| S-312 (E-312) | Een toestel dat om minder beweging vraagt | De PO een werk opent en sluit | Zijn er geen bewegende overgangen en zijn alle knoppen minimaal 44 pixels |
| S-313 (E-302, E-304) | Het filter alleen favorieten, met twee favorieten | De PO de eerste opent, swipet en omlaag veegt | Verschijnt de tweede favoriet, en daarna de lijst met favorieten |
| S-314 (E-309) | Een werk zonder titel | De PO de viewer en info opent | Ontbreken Vraag aan Claude en Kopieer vraag |
| S-315 (E-313) | De app op de telefoon van de PO, met Woordweb en Wereldkaart ernaast | De PO scrollt, een werk opent, swipet en zoomt | Vindt de PO het net zo soepel |
| S-316 (E-303) | Een werk op de ezel | De PO één keer op het schilderij tikt | Vult het schilderij het scherm, zonder ezel, zaal en knoppen, en is het te zoomen |
| S-317 (E-302, E-304) | Een werk op volledig scherm | De PO naar het volgende werk swipet en twee keer op de terugknop drukt | Blijft het volgende werk op volledig scherm, komt daarna de ezel en dan de galerij |

## F4 Persoonlijk en installeren

### Eisen F4

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-401 | De PO maakt een werk favoriet met een hartje en kan filteren op alleen favorieten. | Must |
| E-402 | De PO schrijft een notitie per werk. Die wordt automatisch opgeslagen. | Must |
| E-403 | Favorieten, notities en bezoekdatums staan alleen op het toestel, gekoppeld aan het werk-ID. Nieuwe collectiedata verandert ze niet. | Must |
| E-404 | De PO kan een back-up van favorieten, notities en bezoekdatums exporteren en importeren als JSON. Import voegt samen. Verschillen twee notities bij hetzelfde werk, dan blijven beide staan. Staat de ene tekst al in de andere, dan komt hij er niet nog een keer bij. Hebben back-up en toestel een andere datum voor hetzelfde bezoek, dan blijft de datum op het toestel staan. Een ongeldig bestand verandert niets. | Must |
| E-405 | De app toont op Android een installeerknop als de browser dat toestaat. De PO kan hem wegklikken en dat wordt onthouden. Draait de app al geïnstalleerd, dan verschijnt er niets. | Should |

### Scenario’s F4

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-401 (E-401) | Twee favorieten | De PO filtert op alleen favorieten | Staan alleen die twee er. Zonder favorieten staat er een korte uitleg |
| S-402 (E-402) | Een werk zonder notitie | De PO tekst typt en de app meteen sluit | Staat de notitie er bij de volgende keer openen |
| S-403 (E-403) | Een favoriet met notitie | Een nieuwe levering de titel van dat werk wijzigt | Blijven hartje en notitie bij het werk |
| S-404 (E-404) | Een back-up en een leeg toestel | De PO de back-up importeert | Zijn alle favorieten, notities en bezoekdatums terug |
| S-405 (E-404) | Een verkeerd of beschadigd bestand | De PO het importeert | Komt er een duidelijke melding en verandert er niets |
| S-406 (E-405) | Chrome op Android, app niet geïnstalleerd | De PO de app opent | Verschijnt de installeerknop, en is hij weg na installeren |
| S-407 (E-405) | De app is geopend vanaf het beginscherm | De PO de galerij bekijkt | Verschijnt er geen installeerknop |
| S-408 (E-404) | Een werk met een notitie, en een back-up met een andere notitie bij dat werk | De PO de back-up importeert | Staan beide notities onder elkaar |
| S-409 (E-405) | De PO heeft de installeerknop weggeklikt | De PO de app opnieuw opent | Blijft de knop weg |
| S-410 (E-404) | Een back-up die al eerder is geïmporteerd | De PO hem nog een keer importeert | Staat er geen notitie dubbel |
| S-411 (E-404) | Een bezoek met een datum op het toestel, en een back-up met een andere datum voor dat bezoek | De PO de back-up importeert | Blijft de datum op het toestel staan |

## F5 Snel zoeken

### Eisen F5

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-501 | Zoeken toont direct resultaten tijdens het typen, ook offline. Staat het filter alleen favorieten aan, dan zoekt de app alleen in de favorieten. | Must |
| E-502 | Zoeken kijkt in titel, alternatieve titels, kunstenaar, gezien in, eigenaar, techniek en notities. | Must |
| E-503 | Zoeken negeert hoofdletters en accenten, en verdraagt één tikfout in woorden van vier letters of meer. Exacte resultaten staan bovenaan. | Must |
| E-504 | Een resultaat opent de viewer. Sluiten keert terug naar dezelfde zoekopdracht. | Must |
| E-505 | Zonder resultaat staat er een korte melding. Een leeg zoekveld toont de galerij. | Must |

### Scenario’s F5

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-501 (E-501, E-503) | De zes werken, zonder internet | De PO “cafeteras” typt | Staat Caféterras bij nacht er, ondanks het ontbrekende accent en de tikfout |
| S-502 (E-502) | Een notitie met het woord “cipres” | De PO “cipres” typt | Staat dat werk bij de resultaten |
| S-503 (E-502) | De zes werken | De PO “zonsondergang” typt | Staan Dennenbomen en Knotwilgen bij zonsondergang er |
| S-504 (E-504) | Resultaten voor “zonsondergang” | De PO een werk opent en weer sluit | Staan de zoekopdracht en de resultaten er nog |
| S-505 (E-505) | De zes werken | De PO “Rembrandt” typt en daarna alles wist | Verschijnt eerst een melding dat er niets is gevonden, en daarna de galerij |
| S-506 (E-501, E-401) | Het filter alleen favorieten staat aan, en één favoriet is Dennenbomen bij zonsondergang | De PO “zonsondergang” typt | Staat alleen dat werk er, en niet Knotwilgen bij zonsondergang |

## Open vragen

Er zijn geen open vragen meer over eisen, flows, datamodel of MVP. In F2 wordt op de telefoon van de PO getest of de link uit de chat dezelfde opslag gebruikt als de geïnstalleerde app \[?\].

## Besluiten

Zie [besluiten.md](besluiten.md).
