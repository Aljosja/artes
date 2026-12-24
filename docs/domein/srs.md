# SRS: Mijn Museum

Wat de app nu doet. Leidend voor bestaand gedrag; een nieuwe feature beschrijft in een delta-SRS alleen wat hiervan verandert. Woorden: [begrippenlijst.md](begrippenlijst.md). Keuzes en waarom: [besluiten.md](besluiten.md).

Mijn Museum maakt van museumfoto’s een eigen galerij, met goede afbeeldingen en betrouwbare gegevens. De app staat op https://aljosja.github.io/artes/ en is bedoeld voor Android.

Notatie: E = eis, S = scenario, B = besluit. PO = de eigenaar van de app. Must = nodig. Should = belangrijk, maar de app werkt ook zonder. Nummers veranderen nooit en worden niet hergebruikt.

## Grenzen

- **Openbaar:** de repo en de app zijn voor iedereen te zien, ook de geschiedenis.
- **Nooit:** foto’s van de PO in git, EXIF of GPS in gepubliceerde bestanden, afbeeldingen van WikiArt, of notities, favorieten, bezoekdatums en correcties uit de app die het toestel verlaten zonder actie van de PO. Een 3D-model verlaat het toestel nooit.
- **Musea:** houdt een site automatische bezoekers tegen, zoals die van het Kröller-Müller Museum, dan wordt dat niet omzeild.

## Waar staan de gegevens

| Gegevens | Waar | Wie past ze aan |
| --- | --- | --- |
| Collectiedata: werken, afbeeldingen en per bezoek alleen het museum | In de openbare repo; de app haalt ze op en bewaart ze voor offline | Claude, na een verzoek van de PO in de chat |
| Persoonlijke gegevens: favorieten, notities, correcties en 3D-modellen per werk-ID, bezoekdatums en correcties per bezoek | Alleen op het toestel | De PO in de app; de bezoekdatum ook via een link uit de chat |

## Foto’s verwerken

### Eisen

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
| E-110 | Elk werk krijgt de status bevestigd of nakijken, met een reden. Zonder vrije afbeelding is een werk bevestigd als bordje en bron overeenkomen op titel en kunstenaar; bij meer makers is één van hen genoeg. Klopt het werk maar verschilt een detail, zoals de datering, dan geldt het bordje, is de status bevestigd en meldt het rapport het verschil. | Must |
| E-111 | De PO noemt bij een levering het museum en de datum. Die gelden voor alle foto’s, tenzij de PO per foto iets anders zegt. Ontbreekt er iets, dan kijkt Claude in de EXIF en vraagt het anders één keer. Wat dan nog ontbreekt, blijft leeg. Wijkt de EXIF af, dan geldt wat de PO zegt. Het museum komt in de collectiedata. De bezoekdatum niet: die geeft Claude mee in een link in de chat (E-210). | Must |
| E-112 | Eigenaar en gezien in zijn aparte gegevens. | Must |
| E-113 | Zonder vrije afbeelding gebruikt Claude een eigen opname, maar alleen als de kunstenaar meer dan 70 jaar geleden is overleden. Anders, of als dat onbekend is (uitzondering: E-804), komt er geen afbeelding, wel de gegevens en als het kan een link naar het museum. | Must |
| E-804 | Een eigen opname mag ook als het werk van vóór 1800 is en niet bekend is wanneer de kunstenaar overleed. | Must |
| E-805 | Claude legt vast of een werk een beeld is, uit Wikidata of door zelf te kijken, en knipt een beeld uit. Claude bekijkt elke uitsnede; lukt het niet netjes, dan komt er geen. | Must |
| E-807 | Een eigen opname van een beeld is bijgesneden en toont geen herkenbare bezoekers. | Must |
| E-808 | Oud werk (vóór 1800) met een eigen opname, waarvan bordje en bron geen kunstenaar noemen, is bevestigd als ze overeenkomen op titel of inventarisnummer. | Must |
| E-922 | Een eigen opname van een werk met meer makers mag alleen als iedereen meer dan 70 jaar geleden is overleden. Is dat van iemand niet bekend, dan moet het werk van vóór 1800 zijn. | Must |
| E-114 | Bestanden in de repo bevatten geen EXIF, GPS, XMP of bezoekdatum. Een controle houdt een commit tegen als dat wel zo is. | Must |
| E-115 | Afbeeldingen zijn er in groot (circa 2400 pixels, niet vergroot), middel en thumbnail, in WebP. | Must |
| E-116 | Verzoeken aan bronnen noemen het adres van de repo als contactinfo, gaan een voor een, en wachten bij een 429-fout voordat ze opnieuw proberen. | Must |
| E-117 | Elke levering eindigt met een rapport in de chat: wat is bevestigd, wat is nakijken en waarom, met de foto’s per werk. De reden staat ook in de collectiedata. | Must |
| E-118 | Elk werk heeft een werk-ID dat nooit verandert. Een al bekend werk krijgt een extra bezoek en komt er niet dubbel in. | Must |
| E-119 | Een eigen opname toont alleen het werk, rechtgezet en bijgesneden, en is in info herkenbaar als eigen opname. | Must |
| E-120 | De app toont de Nederlandse titel van het bordje. Is die er niet, dan de Nederlandse titel uit Wikidata of van het museum, en anders de titel in de taal van het bordje. Titels uit andere bronnen worden bewaard als alternatieve titel. | Must |
| E-121 | Geeft de PO in de chat een correctie, dan past Claude dat gegeven aan en legt in de collectiedata vast dat het van de PO komt. Latere leveringen veranderen dat gegeven niet. Lost de correctie de reden voor nakijken op, dan wordt het werk bevestigd met als reden “door de PO”. Anders blijft de status zoals hij was. | Must |
| E-122 | De PO kan in de chat vragen een werk te verwijderen. Claude haalt het werk en de afbeeldingen uit de app. Favoriet, notitie, bezoekdatum en correcties blijven onzichtbaar bewaard op het toestel. Komt het werk later terug, dan krijgt het hetzelfde werk-ID. | Must |

### Scenario’s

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
| S-807 (E-804) | Een eigen opname van een beeld uit de 1e eeuw, zonder bekende kunstenaar | Claude het verwerkt | Komt de eigen opname in de app |
| S-808 (E-804) | Een eigen opname van een werk uit 1850 of zonder datering, zonder bekende kunstenaar | Claude het verwerkt | Komt er geen afbeelding |
| S-809 (E-805) | Een foto van een beeld met rommel in de achtergrond | Claude het uitknipt | Blijft alleen het beeld over, met de plek van de voet erbij |
| S-810 (E-107) | Een vrije afbeelding met CC BY-SA of CC BY-NC zonder versienummer | Claude die beoordeelt | Wordt die geweigerd |
| S-813 (E-808) | Een eigen opname van een beeld uit de 1e eeuw, zonder kunstenaar op bordje en in de bron | Claude het verwerkt en titel of inventarisnummer overeenkomt | Is de status bevestigd; komt geen van beide overeen, dan nakijken |
| S-922 (E-922) | Een eigen opname van een werk uit 1920 met twee makers, waarvan één in 1990 overleed | Claude het verwerkt | Komt er geen afbeelding |
| S-924 (E-921) | Een bordje dat één van de makers noemt | Claude het verwerkt | Is de status bevestigd en staan alle makers uit de bron erbij |
| S-127 (E-122) | Een werk met een favoriet en een notitie | De PO het laat verwijderen en later opnieuw aanlevert | Is het werk eerst weg uit de app, en komt het daarna terug met favoriet en notitie |

## Galerij

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-201 | De galerij toont alle werken in een raster met thumbnails (aantal kolommen: E-704), standaard gegroepeerd per bezoek, nieuwste eerst; andere indelingen: E-951. Een werk met meer bezoeken staat onder elk bezoek. Heeft de PO gezien in of de bezoekdatum gecorrigeerd, dan geldt dat. Werken zonder bezoekdatum staan onderaan onder “Datum onbekend”. | Must |
| E-202 | Afbeeldingen laden zonder dat het raster verspringt. | Must |
| E-203 | Werken met status nakijken zijn herkenbaar in de galerij. | Must |
| E-204 | De app, collectiedata en thumbnails werken offline. | Must |
| E-205 | Nieuwe collectiedata of een nieuwe versie verschijnt uiterlijk bij de tweede keer openen met internet. Oude cachebestanden worden opgeruimd. | Must |
| E-206 | De app staat op GitHub Pages onder `/artes/`, alleen de gebouwde app. Na een levering wordt de app opnieuw gepubliceerd. De werken verschijnen dan vanzelf. De bezoekdatum komt via een link (E-210). | Must |
| E-207 | De app heeft een licht en een donker kleurenschema en volgt het toestel. | Should |
| E-208 | Een werk zonder afbeelding krijgt een vlak met titel en kunstenaar, in de galerij en in de viewer. | Must |
| E-209 | De app heeft een eenvoudig eigen logo (SVG) en de iconen die Android voor een app nodig heeft: 192, 512 en maskable. | Must |
| E-210 | Na een levering geeft Claude in de chat een link met de bezoekdatum. Tikt de PO erop, dan bewaart de app de datum bij die werken, alleen op het toestel. De datum wordt nooit naar een server gestuurd en verdwijnt na het opslaan uit de adresbalk. | Must |
| E-704 | Knijpen in de galerij verandert het aantal kolommen, op een telefoon van één tot vier. Het werk onder de vingers blijft daar. Bij smalle kolommen vallen titel en jaartal weg. In de tijdlijn verandert knijpen niets, want daar zijn geen kolommen. | Must |
| E-705 | De app onthoudt het gekozen aantal kolommen, alleen op het toestel. | Should |
| E-901 | Tikken op de kop van een bezoek klapt het in of uit, met een vloeiende beweging. Ingeklapt blijft één regel over: museum, datum en aantal werken. Ook “Datum onbekend” is in te klappen. E-901 t/m E-905 gelden ook voor de groepen in andere indelingen. | Must |
| E-902 | De kop van een bezoek blijft tijdens het scrollen bovenaan staan. Halverwege inklappen brengt de PO bij die kop, met het volgende bezoek eronder. | Must |
| E-903 | Eén knop bovenaan klapt alle bezoeken in of uit. | Must |
| E-904 | De app onthoudt welke bezoeken zijn ingeklapt, alleen op het toestel. Een nieuw bezoek begint uitgeklapt. Een ingeklapte kunstenaar, museum of eeuw blijft ingeklapt als er een werk bij komt. | Must |
| E-905 | Zoeken en het filter alleen favorieten tonen alle resultaten, ook uit ingeklapte bezoeken. Een link naar een werk in een ingeklapt bezoek klapt dat bezoek uit. | Must |
| E-951 | De PO kiest boven de galerij met één tik hoe de werken gegroepeerd zijn: bezoek, kunstenaar, museum of tijdlijn (E-961). De app onthoudt de keuze, alleen op het toestel. De eerste keer is dat bezoek. | Must |
| E-952 | Bij kunstenaar staat een werk met meer makers onder elke maker. De kop toont de levensjaren die bekend zijn. De kunstenaar met de meeste werken staat bovenaan, bij gelijk aantal op alfabet. Binnen een kunstenaar staat het oudste werk eerst. | Must |
| E-953 | Bij museum telt gezien in, niet de eigenaar. Het museum met de meeste werken staat bovenaan, bij gelijk aantal op alfabet. Een werk staat één keer onder een museum, ook na meer bezoeken, en onder elk museum waar de PO het zag. Binnen een museum staat het laatste bezoek eerst. | Must |
| E-954 | Op de tijdlijn staan de werken per eeuw. Daarvoor telt het jaartal van de datering. De oudste eeuw en het oudste werk staan eerst. Een eeuw loopt van bijvoorbeeld 1801 tot en met 1900, en dat staat in de kop. | Must |
| E-955 | Werken zonder kunstenaar, museum of jaartal staan onderaan in een eigen groep, met “onbekend” in de naam. | Must |
| E-956 | Groepen volgen de correcties van de PO. Inklappen, swipen en alleen favorieten werken in elke indeling. De app onthoudt per indeling wat is ingeklapt. Bij zoeken is er geen indeling te kiezen. | Must |
| E-961 | Op de tijdlijn staan de werken langs een verticale lijn op ontstaansjaar, het oudste bovenaan. Alleen jaren met een werk staan op de lijn. Werken uit hetzelfde jaar staan bij elkaar. | Must |
| E-962 | De eeuwen zijn de ankers: hun kop blijft tijdens het scrollen bovenaan staan en is in te klappen. Zit er in een eeuw tien jaar of meer tussen twee werken, dan staat er hoeveel jaar later het volgende is. | Must |
| E-963 | Met een schuif aan de rechterkant gaat de PO snel naar een ander jaar. Bij de schuif staan de eeuwen; tijdens het slepen toont hij het jaar. Past de tijdlijn ongeveer op één scherm, dan is er geen schuif. | Must |
| E-964 | Werken zonder jaartal staan onderaan onder “Jaar onbekend”. Bij werk van vóór het jaar 1000 staat de tekst van de datering op de lijn, zoals “40 v.Chr.” of “2e eeuw”. | Must |
| E-965 | De werken staan er als kleine afbeelding, zonder titel. Een werk openen, swipen, sluiten, alleen favorieten en de markeringen voor favoriet en nakijken werken zoals in de rest van de galerij. | Must |

### Scenario’s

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
| S-708 (E-704) | De galerij met twee kolommen | De PO uit elkaar en weer dicht knijpt | Zijn er eerst minder en dan meer kolommen, van één tot vier, en opent er geen werk |
| S-709 (E-704) | Een werk onder de vingers | De PO knijpt | Blijft dat werk in beeld |
| S-710 (E-705) | De PO koos drie kolommen | De PO de app opnieuw opent | Zijn er weer drie kolommen |
| S-901 (E-901) | De galerij | De PO op de kop van een bezoek tikt, en daarna nog een keer | Blijven eerst alleen museum, datum en aantal werken over, en staan daarna de werken er weer |
| S-902 (E-904) | Een ingeklapt bezoek | De PO de app opnieuw opent | Is dat bezoek nog ingeklapt en de rest niet |
| S-903 (E-902) | De PO is halverwege een bezoek | De PO op de kop bovenaan tikt | Staat die kop nog bovenaan, met het volgende bezoek eronder |
| S-904 (E-903) | Alle bezoeken uitgeklapt | De PO twee keer op de knop bovenaan tikt | Zijn eerst alle bezoeken ingeklapt en daarna weer uitgeklapt |
| S-905 (E-905) | Alle bezoeken ingeklapt | De PO zoekt of alleen favorieten toont | Staan alle resultaten er, en is daarna alles weer ingeklapt |
| S-906 (E-905) | Een ingeklapt bezoek | De PO in de viewer swipet, of een link opent naar een werk uit dat bezoek | Slaat swipen dat bezoek over, en klapt de link het uit |
| S-907 (E-904) | Een ingeklapt bezoek dat er een levering bij krijgt, en ingeklapte werken zonder datum | De nieuwe collectiedata verschijnt, of de PO de link met de bezoekdatum opent | Zijn de bezoeken met iets nieuws uitgeklapt |
| S-951 (E-951) | De galerij per bezoek | De PO op Kunstenaar tikt en de app later opnieuw opent | Staan de werken beide keren per kunstenaar |
| S-952 (E-952, E-955) | Zes werken van Van Gogh, één van een ander, en twee zonder kunstenaar | De PO op kunstenaar groepeert | Staat Van Gogh met zijn levensjaren bovenaan, het oudste werk eerst, en “Kunstenaar onbekend” onderaan |
| S-953 (E-952) | Een werk met twee makers | De PO op kunstenaar groepeert | Staat het onder allebei |
| S-954 (E-953) | Een werk dat de PO twee keer in hetzelfde museum zag, met een andere eigenaar | De PO op museum groepeert | Staat het één keer onder dat museum, en niet onder de eigenaar |
| S-955 (E-954) | Werken uit 40 v.Chr., 1600, 1601 en 1888, en een zonder jaartal | De PO de tijdlijn bekijkt | Staan ze onder de 1e eeuw v.Chr., de 16e, de 17e en de 19e eeuw, en onderaan “Jaar onbekend” |
| S-956 (E-956) | Van Gogh ingeklapt bij kunstenaar | De PO naar museum en weer terug gaat | Is bij museum alles uitgeklapt en Van Gogh daarna nog ingeklapt |
| S-957 (E-956) | De galerij per kunstenaar | De PO een werk opent, swipet en sluit | Komt het volgende werk uit die volgorde, en is de galerij terug op die plek |
| S-958 (E-956) | De tijdlijn, met een favoriet | De PO alleen favorieten toont, en daarna zoekt | Staat de favoriet onder zijn eeuw, en is bij zoeken de keuze van de indeling weg |
| S-959 (E-956) | De galerij per kunstenaar | De PO de kunstenaar van een werk corrigeert | Staat het werk onder de nieuwe naam |
| S-961 (E-961) | De zes werken, uit 1888, 1889 en 1890, en een werk uit 2004 | De PO op Tijdlijn tikt en de app later opnieuw opent | Staan beide keren de jaren 1888, 1889, 1890 en 2004 op de lijn, met bij elk jaar de werken |
| S-962 (E-962) | Werken uit 1853 en 1888 | De PO de tijdlijn bekijkt | Staat er “35 jaar later” tussen |
| S-963 (E-962) | De tijdlijn, halverwege de 19e eeuw | De PO op de kop bovenaan tikt | Klapt die eeuw in, en staat de volgende eeuw eronder |
| S-964 (E-963) | Een lange tijdlijn | De PO de schuif naar beneden sleept | Ziet de PO het jaar bij de schuif, en staan de laatste werken in beeld |
| S-965 (E-963) | Een tijdlijn die op één scherm past | De PO hem opent | Is er geen schuif |
| S-966 (E-964) | Werken uit 40 v.Chr. en de 2e eeuw, en een werk zonder jaartal | De PO de tijdlijn bekijkt | Staan ze als “40 v.Chr.” en “2e eeuw” op de lijn, en het laatste onder “Jaar onbekend” |
| S-967 (E-965) | De tijdlijn | De PO een werk opent, swipet en sluit | Is het volgende werk het volgende op de lijn, en gaat het terug naar zijn plek |
| S-968 (E-965, E-704) | De tijdlijn met een favoriet en een werk op nakijken | De PO knijpt en daarna alleen favorieten toont | Verandert knijpen niets, zijn beide markeringen te zien, en staat daarna alleen de favoriet op de lijn |

## Werk bekijken

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-301 | Tikken op een werk opent de viewer. Een schilderij of ander plat werk staat op een schildersezel in een geschilderde zaal. Eerst verschijnt de thumbnail, dan de grote afbeelding. | Must |
| E-302 | Swipen gaat naar het volgende of vorige werk, in de volgorde van de galerij. Swipen gaat alleen door de werken die in de galerij te zien zijn: bij alleen favorieten of een zoekresultaat door die lijst, en niet door ingeklapte bezoeken. Staat een 3D-model op volledig scherm, dan draait vegen het model. | Must |
| E-303 | Eén tik op het schilderij toont het op volledig scherm, zonder ezel, zaal en knoppen. Knijpen en dubbeltikken zoomt in de grote afbeelding; ook dan verdwijnen ezel en zaal. Kwam de PO door te zoomen op volledig scherm, dan brengt helemaal uitzoomen het werk terug op de ezel. Na één tik blijft het op volledig scherm. Bij een beeld met 3D-model staat daar het draaibare model (E-943). | Must |
| E-304 | Omlaag vegen of de terugknop sluit de viewer en keert terug naar dezelfde plek in de galerij of de lijst waaruit het werk geopend is. Op volledig scherm gaat de eerste keer terug naar de ezel. | Must |
| E-305 | Info toont kunstenaar, titel, datering, techniek, afmetingen, eigenaar, alle bezoeken (gezien in en bezoekdatum), inventarisnummer, links naar Wikidata en de museumpagina, en de bronvermelding. Lege gegevens worden weggelaten. Gecorrigeerde gegevens staan er zonder markering, en bij een gecorrigeerde kunstenaar vervallen de levensjaren. Vanuit info kan de PO corrigeren (E-601). | Must |
| E-306 | Bij status nakijken toont info de reden. | Must |
| E-307 | Bij een bruikleen toont info zowel gezien in als eigenaar. | Must |
| E-308 | Elk werk heeft een eigen URL. Een onbekende URL opent de galerij. | Must |
| E-309 | Vraag aan Claude opent `https://claude.ai/new?q=` met een vraag waarin titel, kunstenaar en jaartal staan. Ernaast staat “Kopieer vraag”. Bij een werk zonder titel ontbreken beide knoppen. De vraag gebruikt de gecorrigeerde gegevens; het jaartal is dan het eerste jaartal in de gecorrigeerde datering. | Should |
| E-310 | Vraag aan Claude stuurt nooit notities, favorieten, gezien in of bezoekdatum mee. | Must |
| E-311 | Bekeken grote afbeeldingen blijven offline beschikbaar. | Should |
| E-312 | Raakvlakken zijn minimaal 44 pixels. Als het toestel om minder beweging vraagt, zijn er geen bewegende overgangen. | Must |
| E-313 | Scrollen door de galerij, swipen, zoomen en overgangen voelen soepel op de telefoon van de PO. De maatstaf is de beleving van Woordweb (etymos) en Wereldkaart (orbis). De PO beoordeelt dit in een test. | Should |
| E-701 | Tikken op een werk laat het vanaf zijn plek in de galerij naar de ezel groeien. Bij sluiten gaat het terug naar zijn plek, ook als de PO intussen naar een ander werk swipete. Staat het werk niet meer in de lijst, dan vervaagt het. | Must |
| E-702 | Bij omlaag vegen op de ezel volgt het schilderij de vinger en wordt de galerij zichtbaar. Laat de PO te vroeg los, dan veert het terug op de ezel. | Must |
| E-703 | Swipen, zoomen en verschuiven houden na het loslaten hun snelheid en veren naar hun plek. De PO kan een beweging halverwege oppakken. | Should |
| E-801 | Een beeld staat in de viewer uitgeknipt op een geschilderde sokkel. Een buste krijgt een hogere sokkel. | Must |
| E-802 | Is er van een beeld geen uitsnede, of laadt die niet, dan hangt de hele afbeelding ingelijst aan de wand. Een beeld zonder afbeelding hangt er als vlak met titel en kunstenaar. Een beeld met 3D-model staat altijd op de sokkel (E-942). | Must |
| E-803 | Op volledig scherm en in de galerij toont de app de hele afbeelding van een beeld, met achtergrond. Info meldt dat voor de sokkel de achtergrond is weggehaald. Uitzondering: een beeld met 3D-model (E-942, E-943). | Must |
| E-921 | Heeft een werk meer makers, dan staan ze allemaal in de viewer, bij info, bij een werk zonder afbeelding en in Vraag aan Claude, in een vaste volgorde. Info toont per maker de levensjaren die bekend zijn. | Must |
| E-923 | Corrigeren van de kunstenaar gaat over alle makers samen, als één tekst. | Must |
| E-806 | Dateringen vóór het begin van de jaartelling en dateringen op een eeuw staan leesbaar in de app, zoals “40 v.Chr.” en “2e eeuw”. | Must |

Waar hieronder of hierboven “ezel” staat, geldt dat bij een beeld ook voor de sokkel en de wand.

### Scenario’s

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
| S-701 (E-701) | De galerij | De PO op een werk tikt | Begint het schilderij op zijn plek in de galerij en eindigt het op de ezel |
| S-702 (E-701) | De viewer, geopend op het eerste werk | De PO naar het volgende werk swipet en sluit | Beweegt dat werk naar zijn eigen plek in de galerij |
| S-703 (E-701) | Het filter alleen favorieten | De PO in de viewer het hartje weghaalt en sluit | Vervaagt het werk en is de galerij te bedienen |
| S-704 (E-701) | Een werk dat nog aan het openen of sluiten is | De PO meteen terug drukt, of meteen een ander werk opent | Klopt het scherm, en is er geen werk verdwenen uit de galerij |
| S-705 (E-702) | Een werk op de ezel | De PO het een stukje omlaag sleept en loslaat | Volgt het de vinger, schijnt de galerij door en veert het terug |
| S-706 (E-703) | Een ingezoomd werk | De PO het een zet geeft en loslaat | Glijdt het door en blijft het binnen beeld |
| S-707 (E-703) | Een werk dat na een swipe nog beweegt | De PO het vastpakt en verder swipet | Gaat het zonder sprong verder vanaf waar het was |
| S-711 (E-701 t/m E-704) | Een toestel dat om minder beweging vraagt | De PO opent, swipet, sluit en knijpt | Staat alles meteen op zijn plek |
| S-712 (E-303) | Een werk op de ezel, ingezoomd met knijpen of dubbeltikken | De PO helemaal uitzoomt | Staat het werk weer op de ezel, en gaat de terugknop naar de galerij |
| S-713 (E-303) | Een werk dat met één tik op volledig scherm staat | De PO in- en weer uitzoomt | Blijft het op volledig scherm |
| S-714 (E-701) | Een werk dat bij het sluiten nog naar zijn plek beweegt | De PO meteen door de galerij scrolt | Scrolt het werk mee en komt het op zijn plek aan, zonder over het scherm te zweven |
| S-801 (E-801) | Een beeld met uitsnede | De PO erop tikt | Staat het zonder achtergrond op een sokkel, met de voet op de bovenkant, en is er geen ezel |
| S-802 (E-801) | Een buste en een staand beeld | De PO ze na elkaar opent | Staat de buste op een hogere sokkel |
| S-803 (E-802) | Een beeld zonder uitsnede | De PO het opent | Hangt de hele afbeelding aan de wand |
| S-804 (E-802) | Een beeld met uitsnede die niet te laden is, bijvoorbeeld zonder internet | De PO het opent | Hangt de afbeelding aan de wand, zonder foutmelding over de uitsnede |
| S-805 (E-803) | Een beeld op de sokkel | De PO erop tikt, en daarna op de terugknop drukt | Vult de hele afbeelding het scherm, en staat het beeld daarna weer op de sokkel |
| S-806 (E-801, E-701) | Een schilderij en een beeld naast elkaar in de galerij | De PO van het een naar het ander swipet en sluit | Staat elk werk op zijn eigen plek: ezel of sokkel, en daarna de galerij |
| S-811 (E-806) | Een beeld uit 40 v.Chr. en een uit de 2e eeuw | De PO de galerij, info en Vraag aan Claude bekijkt | Staan de dateringen er leesbaar, zonder minteken |
| S-812 (E-803) | Een beeld met uitsnede | De PO info opent | Staat bij de bron dat de achtergrond is weggehaald |
| S-921 (E-921) | Een werk met drie makers | De PO het opent, info bekijkt en op één van de makers zoekt | Staan er drie namen, en wordt het werk gevonden |
| S-923 (E-923) | Een werk met drie makers | De PO de kunstenaar corrigeert naar één naam | Staat alleen die naam er nog |

## Persoonlijk en installeren

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-401 | De PO maakt een werk favoriet met een hartje en kan filteren op alleen favorieten. | Must |
| E-402 | De PO schrijft een notitie per werk. Die wordt automatisch opgeslagen. | Must |
| E-403 | Favorieten, notities, bezoekdatums en correcties uit de app, ook van gezien in, staan alleen op het toestel, gekoppeld aan het werk-ID of het bezoek. Nieuwe collectiedata verandert ze niet. | Must |
| E-404 | De PO kan een back-up van favorieten, notities, bezoekdatums en correcties exporteren en importeren als JSON. Import voegt samen. Verschillen twee notities bij hetzelfde werk, dan blijven beide staan. Staat de ene tekst al in de andere, dan komt hij er niet nog een keer bij. Hebben back-up en toestel een andere datum voor hetzelfde bezoek, dan blijft de datum op het toestel staan. Dat geldt ook voor twee correcties van hetzelfde gegeven, ook als het op het toestel is leeggemaakt. Oudere back-ups zonder correcties blijven bruikbaar. 3D-modellen gaan niet mee. Een ongeldig bestand verandert niets. | Must |
| E-405 | De app toont op Android een installeerknop als de browser dat toestaat. De PO kan hem wegklikken en dat wordt onthouden. Draait de app al geïnstalleerd, dan verschijnt er niets. | Should |

### Scenario’s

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

## Zelf corrigeren

Een gegeven verbeteren, aanvullen of leegmaken in de app. Corrigeren in de chat blijft ook mogelijk (E-121). Een afbeelding vervangen, of een werk toevoegen of verwijderen, gaat via de chat.

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-601 | De PO opent vanuit info één formulier om een werk te corrigeren. Te corrigeren zijn titel, kunstenaar, datering, techniek, afmetingen, eigenaar en inventarisnummer. Een leeg gegeven is in te vullen, en een ingevuld gegeven is leeg te maken. | Must |
| E-602 | Een correctie uit de app staat alleen op het toestel, gekoppeld aan het werk-ID of het bezoek, en verlaat het toestel alleen in een back-up of in een vraag die de PO zelf verstuurt. | Must |
| E-603 | De app toont het gecorrigeerde gegeven overal: in de galerij, de viewer, info en bij het zoeken. Dit werkt ook offline. | Must |
| E-604 | Een levering verandert een correctie niet, ook niet als het gegeven is leeggemaakt. Corrigeert de PO daarna hetzelfde gegeven in de chat, dan geldt de correctie uit de chat. Dat geldt ook voor een bezoekdatum uit een link. | Must |
| E-605 | Staat een werk in de collectiedata op nakijken, dan vraagt de app na elke opgeslagen correctie bij dat werk of de twijfel weg is. Bij ja wordt het werk bevestigd met als reden “door de PO”. Bij nee staat het op nakijken met de oude reden, ook als het eerder in de app was bevestigd. Sluit de PO de vraag zonder te kiezen, dan verandert de status niet (B-063). | Must |
| E-607 | De PO kan in de app gezien in en de bezoekdatum van een bezoek aanvullen, corrigeren en leegmaken, ook als ze uit de collectiedata of een link komen. Dit geldt voor alle werken van dat bezoek, en de app zegt dat erbij. Een andere levering met hetzelfde museum en dezelfde datum is een ander bezoek (B-062). Een bezoekdatum is een dag, een maand of een jaar. Een datum die niet bestaat, wordt niet opgeslagen. | Must |
| E-608 | Een correctie wordt pas bewaard met Opslaan. Alleen gegevens die zijn veranderd, worden een correctie. Gaat de PO weg zonder op te slaan, dan vraagt de app of de wijzigingen weg mogen. Lukt opslaan niet, dan meldt de app dat. | Must |

### Scenario’s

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

## 3D-model op het toestel

Voor een beeld kan de PO een eigen 3D-model kiezen, bijvoorbeeld als er door auteursrecht geen afbeelding is (B-088).

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-941 | Bij info van een beeld kan de PO een 3D-model kiezen, vervangen en verwijderen. Het is een GLB-bestand. Bij elk ander werk staat dit er niet. | Must |
| E-942 | Een beeld met een 3D-model staat in de viewer op de sokkel en in de galerij als plaatje van het model, van voren gezien. Had het beeld al een afbeelding, dan komt die terug na het verwijderen. | Must |
| E-943 | Eén tik, knijpen of dubbeltikken op het beeld toont het 3D-model op volledig scherm. Met één vinger draait het, met twee vingers zoomt en schuift het, en dubbeltikken zet het terug. De terugknop brengt het terug op de sokkel. | Must |
| E-944 | Het 3D-model staat alleen op het toestel: niet in de repo, niet in de back-up en nooit verstuurd. Info zegt dat, en ook dat de PO het bestand zelf moet bewaren. | Must |
| E-945 | Een bestand dat geen bruikbaar 3D-model is, verandert niets en geeft een duidelijke melding. Lukt opslaan of tonen niet, dan zegt de app dat ook. | Must |
| E-946 | Het 3D-model werkt zonder internet. | Must |

### Scenario’s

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

## Snel zoeken

### Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-501 | Zoeken toont direct resultaten tijdens het typen, ook offline. Staat het filter alleen favorieten aan, dan zoekt de app alleen in de favorieten. | Must |
| E-502 | Zoeken kijkt in titel, alternatieve titels, kunstenaar, gezien in, eigenaar, techniek en notities, zoals de PO ze heeft gecorrigeerd. De titel uit de collectiedata blijft vindbaar als alternatieve titel; een eerdere titel uit de app niet. | Must |
| E-503 | Zoeken negeert hoofdletters en accenten, en verdraagt één tikfout in woorden van vier letters of meer. Exacte resultaten staan bovenaan. | Must |
| E-504 | Een resultaat opent de viewer. Sluiten keert terug naar dezelfde zoekopdracht. | Must |
| E-505 | Zonder resultaat staat er een korte melding. Een leeg zoekveld toont de galerij. | Must |

### Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-501 (E-501, E-503) | De zes werken, zonder internet | De PO “cafeteras” typt | Staat Caféterras bij nacht er, ondanks het ontbrekende accent en de tikfout |
| S-502 (E-502) | Een notitie met het woord “cipres” | De PO “cipres” typt | Staat dat werk bij de resultaten |
| S-503 (E-502) | De zes werken | De PO “zonsondergang” typt | Staan Dennenbomen en Knotwilgen bij zonsondergang er |
| S-504 (E-504) | Resultaten voor “zonsondergang” | De PO een werk opent en weer sluit | Staan de zoekopdracht en de resultaten er nog |
| S-505 (E-505) | De zes werken | De PO “Rembrandt” typt en daarna alles wist | Verschijnt eerst een melding dat er niets is gevonden, en daarna de galerij |
| S-506 (E-501, E-401) | Het filter alleen favorieten staat aan, en één favoriet is Dennenbomen bij zonsondergang | De PO “zonsondergang” typt | Staat alleen dat werk er, en niet Knotwilgen bij zonsondergang |

## Gedrag zonder eis

Dit doet de app wel, maar er is geen eis voor:

- Omhoog vegen op de ezel opent info, net als de knop.
- Eén tik op een werk zonder afbeelding doet niets: er is niets om op volledig scherm te tonen.
- In de galerij staat een klein hartje bij elke favoriet.

## Nog niet bevestigd

- Of de link met de bezoekdatum dezelfde opslag gebruikt als de geïnstalleerde app (E-210).
- Of de links naar de museumpagina’s van het Kröller-Müller Museum werken (E-305).

## Voorbeeldwerken in de scenario’s

“De zes werken” zijn de werken uit de eerste levering, van Vincent van Gogh, gezien in het Kröller-Müller Museum. “Geen foto” bij een scenario betekent dat er geen echte voorbeeldfoto voor was.

| Foto | Titel | Datering op het bordje | Bijzonderheden |
| --- | --- | --- | --- |
| 1 | Treurende oude man (‘At Eternity’s Gate’) | mei 1890 | Schuin genomen |
| 2 | Landweg in de Provence bij nacht | circa 12-15 mei 1890 | Bordje rechts afgesneden, titel leesbaar |
| 3 | Het ravijn (Les Peiroulets) | december 1889 | Volgens het bordje de tweede versie |
| 4 | Dennenbomen bij zonsondergang | december 1889 | Ander werk half in beeld, staat ook op het bordje |
| 5 | Knotwilgen bij zonsondergang | maart 1888 | Bordje noemt nog twee andere werken |
| 6 | Caféterras bij nacht | geen bordje | Alleen op beeld herkend |

## Later

Bewust niet gebouwd:

| Onderdeel | Waarom later |
| --- | --- |
| Kunstenaarspagina’s met portret | Bij de MVP was er één kunstenaar; die reden is vervallen |
| Deep zoom (IIIF) | Een afbeelding van 2400 pixels is een goed begin |
| AVIF | Alleen kleinere bestanden, geen zichtbaar verschil |
| iOS | De app hoeft voor nu alleen op Android te werken |
| URL’s voor kunstenaars en filters | Volgen de schermen waar ze bij horen |
