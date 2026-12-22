# Delta-SRS: MVP Mijn Museum

Status: in afstemming. **Leidend is nu de versie in Claude Docs: https://claude.ai/artifact/3zD1b6SaxnKjCZQbJ4VZ25**
Dit bestand is de stand van na ronde 1. Na akkoord van de PO komt de definitieve tekst hier in markdown.

[?] = twijfel, nog niet vastgesteld. (B-xxx) = hangt af van dat besluit in besluiten.md.

## 1. Doel en aanleiding
De PO maakt in musea foto's van werken, maar ziet ze daarna zelden terug en de foto's zijn scheef of missen gegevens. Mijn Museum maakt er een eigen galerij van, met goede afbeeldingen en betrouwbare gegevens.

De MVP is geslaagd als de PO de zes foto's uit deze levering als werken op de telefoon terugziet, en een volgende levering zonder nieuwe bouw kan toevoegen.

## 2. Scope en niet in scope
**In scope:** foto's uit de chat verwerken tot collectiedata, de galerij, de viewer met info, favorieten en notities, snel zoeken, en een app op GitHub Pages onder `/artes/` die op Android te installeren is.

**Niet in scope van de MVP:** alles onder "Later" in sectie 5, waaronder iOS.

**Nooit:** foto's in git, metadata in gepubliceerde bestanden, afbeeldingen van WikiArt, en persoonlijke gegevens die het toestel verlaten zonder actie van de PO.

## 3. Huidige situatie
Er is nog geen app. De repo `artes` bevat alleen de werkwijze en is **openbaar**: alles wat erin komt, is voor iedereen te zien, ook zonder GitHub Pages.

### Foto's in deze levering
Zes foto's, elk 1666 x 2212 pixels. Alle zes tonen een schilderij in lijst, van enige afstand. Er is geen aparte foto van een bordje: bij vijf foto's staat het bordje klein in beeld, bij één ontbreekt het.

| Foto | Bestand | Titel | Datering volgens bordje | Bijzonderheden |
| --- | --- | --- | --- | --- |
| 1 | 1000032372 | Treurende oude man ('At Eternity's Gate') | mei 1890 | Schuin genomen. |
| 2 | 1000032371 | Landweg in de Provence bij nacht | circa 12-15 mei 1890 | Bordje rechts afgesneden, titel wel leesbaar. |
| 3 | 1000032357 | Het ravijn (Les Peiroulets) | december 1889 | Bordje zegt dat dit de tweede versie is. |
| 4 | 1000032356 | Dennenbomen bij zonsondergang | december 1889 | Bordje noemt 2 werken; het andere (Populierenlaan bij zonsondergang, Nuenen, oktober 1884) staat half in beeld. |
| 5 | 1000032366 | Knotwilgen bij zonsondergang | maart 1888 | Bordje noemt 3 werken; Herfstlandschap (november 1885) en Olijfgaard (juli 1889) staan niet in beeld. |
| 6 | 1000032369 | Caféterras bij nacht [?] | geen bordje | Titel alleen op beeld herkend. |

- **Kunstenaar:** Vincent van Gogh. De bordjes bij foto 1, 2, 3 en 5 noemen hem in de tekst. Bij foto 4 en 6 is hij op beeld herkend [?].
- **Techniek:** olieverf op doek op de bordjes van foto 1 t/m 4 (bij 4 slecht leesbaar [?]), olieverf op doek op karton bij foto 5.
- **Inventarisnummers:** staan op de bordjes, maar zijn in deze foto's niet leesbaar.
- **Bezoek:** Kröller-Müller Museum, volgens de PO. De bezoekdatum staat bewust niet in de repo. Het museum staat op geen enkele foto.
- **Eigenaar:** waarschijnlijk ook het Kröller-Müller Museum [?]. Drie van de werken staan in een zoekresultaat van de museumsite, met KM 111.041 (foto 1), KM 108.488 (foto 2) en KM 106.109 (foto 3). Nog niet op Wikidata gecontroleerd.
- **EXIF:** er zit nog een lege EXIF-kop in, zonder datum, toestel of GPS. Ook de bestandsnaam bevat geen datum. Claude kan wanneer en waar dus **niet** uit deze foto's halen; de PO ziet de datum wel op de telefoon (B-001). Er zit wel XMP in (technische HDR-gegevens), dus alleen EXIF verwijderen is niet genoeg.
- **Resolutie:** het schilderij op foto 5 is maar ongeveer 390 pixels breed. Als eigen opname zou dat geen goed resultaat geven.

**Wat deze foto's niet dekken:** een beeld, een aparte foto van een bordje, een bruikleen [?], een werk zonder vrije afbeelding, een werk dat niet op Wikidata staat en een onherkenbaar werk. Die scenario's zijn gemarkeerd met "geen foto".

### Installeerknop
De naam van de andere repo was niet ingevuld. Vier openbare repo's van de PO hebben een installeerknop (B-010):

| Repo | Chrome en Android | iOS | Wegklikken |
| --- | --- | --- | --- |
| charitas | Knop "Installeer als app" op het startscherm | Geen uitleg | Nee |
| etymos | Zelfde aanpak | Drie stappen voor "Zet op beginscherm" | Nee |
| orbis | Zelfde aanpak, ook in het scherm Over | Drie stappen voor "Zet op beginscherm" | Ja, wordt onthouden |
| ereunate | Melding na 1,5 seconde met "Installeren" | Alleen uitleg in de README | Een "nee" wordt onthouden |

In charitas, etymos en orbis vangt de code `beforeinstallprompt` vroeg op, zodat de knop pas verschijnt als de browser kan installeren. De knop verdwijnt na gebruik en na `appinstalled`. In etymos en orbis verschijnt niets als de app al als app draait. Reden voor een eigen knop, volgens de code van charitas: Chrome op Android meldt soms ten onrechte dat de app al geïnstalleerd is, omdat er meer apps op hetzelfde adres staan. Dat geldt ook voor deze app.

### Bestaande Claude-knop
Ereunate heeft al een knop "Openen in Claude" met `https://claude.ai/new?q=<vraag>`, plus een knop "Kopieer". Of de Claude-app op Android de vraag dan invult, is niet vastgesteld [?] (B-003); de PO kan dat in Ereunate testen.

### Omgeving van Claude
De omgeving waarin deze sessie draait, blokkeert Wikidata, Wikimedia Commons, en de API's van Rijksmuseum, The Met, Art Institute of Chicago en Cleveland. Zonder aanpassing kan flow F1 niet werken (B-011).

## 4. Begrippen (nieuw of gewijzigd)
Alle begrippen zijn nieuw; zie docs/domein/begrippenlijst.md. Let vooral op deze paren:
- eigenaar en gezien in
- foto, eigen opname en vrije afbeelding
- datering en bezoekdatum
- collectiedata en persoonlijke gegevens

## 5. MVP: wel en niet, en waarom
Besloten door de PO (B-005): het voorstel uit ronde 1 plus snel zoeken. Bouwtijd is geen argument meer om iets weg te laten. Eén PR per flow, in deze volgorde:

| Flow | Wat de PO daarna heeft |
| --- | --- |
| F1 Foto's verwerken | De zes werken als collectiedata met afbeeldingen, plus een rapport |
| F2 Galerij | De app staat live en toont de werken, ook offline |
| F3 Werk bekijken | Viewer, info en Vraag aan Claude |
| F4 Persoonlijk en installeren | Favorieten, notities, back-up en installeerknop |
| F5 Snel zoeken | Direct zoeken in werken en notities |

F1 gaat eerst, omdat herkennen en opzoeken het grootste risico is en de rest er echte gegevens van krijgt. F5 komt na F4, omdat zoeken ook de notities doorzoekt.

### Wel in de MVP
| Onderdeel | Waarom |
| --- | --- |
| Verwerken met status en rapport | Zonder dit is er niets te tonen. |
| Galerij, gegroepeerd per bezoek | Kleinste vorm die als eigen museum voelt. |
| Viewer met swipen, zoomen en omlaag vegen | Het werk goed zien is het doel van de app. |
| Info met bronvermelding | Bronvermelding is verplicht bij CC BY. |
| Vraag aan Claude | Klein; de aanpak bestaat al in Ereunate. |
| Favorieten en notities, met back-up | Persoonlijke gegevens zonder back-up kunnen verloren gaan. |
| Snel zoeken | Keuze van de PO. |
| Markering "nakijken" met reden | Anders lijken onzekere gegevens zeker. |
| Offline en installeren op Android | Bepaalt de basis van de app. |
| Eenvoudig logo, licht en donker | Nodig voor de PWA-iconen. |

### Later (B-019 beslist of hiervan nog iets in de MVP komt)
| Onderdeel | Waarom later |
| --- | --- |
| Raster knijpen, gedeelde-elementovergang, veerphysics | Is pas goed af te stellen als de PO de basis op het eigen toestel heeft gevoeld. |
| Zelf corrigeren in de app | Tot dan geeft de PO correcties door in de chat. Vraagt eerst een keuze over botsingen met nieuwe collectiedata. |
| Groeperen op kunstenaar, museum of eeuw | Alle werken zijn nu van één kunstenaar, uit één museum en één eeuw. |
| Kunstenaarspagina's met portret | Zelfde reden. |
| Tijdlijn | Heeft pas zin met meer spreiding in jaren en bezoeken. |
| Deep zoom (IIIF) | Per museum anders [?]; een afbeelding van 2400 pixels is een goed begin. |
| AVIF naast WebP | Alleen kleinere bestanden, geen zichtbaar verschil. |
| iOS | De app hoeft nu alleen op Android te werken (B-020). |
| URL's voor kunstenaars en filters | Volgen de schermen waar ze bij horen. Werken krijgen wel een eigen URL. |

## 6. Eisen
Alles is nieuw. M = Must, S = Should, C = Could.

### Toegevoegd
**F1 Foto's verwerken**

| ID | Eis | MoSCoW |
| --- | --- | --- |
| E-101 | Claude verwerkt een levering uit de chat als de PO daarom vraagt. Een volgende levering vraagt geen wijziging van de app. | M |
| E-102 | Foto's komen nooit in git, ook niet in de geschiedenis. | M |
| E-103 | Claude groepeert foto's van hetzelfde werk tot een fotogroep, ook als het bordje op een aparte foto staat. | M |
| E-104 | Claude leest het bordje. Onleesbare gegevens blijven leeg en worden niet geraden. | M |
| E-105 | Noemt een bordje meer werken, dan koppelt Claude alleen de gegevens van het gefotografeerde werk. De andere werken staan in het rapport (B-006). | M |
| E-106 | Claude zoekt per werk op: Q-nummer, kunstenaar met Q-nummer en levensjaren, datering, eigenaar, inventarisnummer, techniek en afmetingen. Eerst in Wikidata, anders bij het museum. Per werk is de bron vastgelegd. | M |
| E-107 | Claude zoekt een vrije afbeelding: eerst op Wikimedia Commons, dan bij het museum. Alleen publiek domein, CC0 of CC BY. Nooit WikiArt. | M |
| E-108 | Bij elke vrije afbeelding staan maker, bron, licentie en de link naar het origineel. | M |
| E-109 | Claude vergelijkt de vrije afbeelding met de foto. Een andere versie van hetzelfde onderwerp wordt niet gebruikt. | M |
| E-110 | Elk werk krijgt de status bevestigd of nakijken, met een reden. | M |
| E-111 | De PO noemt bij een levering het museum en de datum; die gelden voor alle foto's, tenzij de PO per foto iets anders zegt. Ontbreekt er iets, dan kijkt Claude in de EXIF en vraagt het anders één keer. Wat dan nog ontbreekt, blijft leeg. Wijkt de EXIF af van wat de PO zei, dan geldt de PO en meldt het rapport het verschil (B-001). | M |
| E-112 | Eigenaar en gezien in zijn aparte gegevens. | M |
| E-113 | Is er geen vrije afbeelding, dan gebruikt Claude een eigen opname, maar alleen als de kunstenaar meer dan 70 jaar geleden is overleden. Anders, of als dat onbekend is, komt er geen afbeelding, wel de gegevens en als het kan een link naar het museum (B-004). | M |
| E-114 | Gepubliceerde bestanden bevatten geen metadata en geen GPS. Een controle vóór elke commit houdt de commit tegen als dat wel zo is. | M |
| E-115 | Afbeeldingen zijn er in groot (circa 2400 pixels aan de lange zijde, niet vergroot), middel en thumbnail, in WebP met JPEG als fallback. | M |
| E-116 | Verzoeken aan bronnen hebben een User-Agent met contactinfo (B-012), gaan een voor een en wachten bij een 429-fout voordat ze opnieuw proberen. | M |
| E-117 | Elke levering eindigt met een rapport: wat is bevestigd, wat is nakijken en waarom. Het rapport noemt per werk de bijbehorende foto's (B-014). | M |
| E-118 | Elk werk heeft een werk-ID dat nooit verandert. Een al bekend werk wordt niet dubbel toegevoegd, maar krijgt een extra bezoek (B-007). | M |

| E-119 | Een eigen opname toont alleen het werk, rechtgezet en bijgesneden, en is in info herkenbaar als eigen opname. | M |

**F2 Galerij**

| ID | Eis | MoSCoW |
| --- | --- | --- |
| E-201 | De galerij toont alle werken in een raster met thumbnails, gegroepeerd per bezoek, nieuwste eerst. Werken zonder bezoekdatum staan onderaan onder "Datum onbekend". | M |
| E-202 | Afbeeldingen laden zonder dat het raster verspringt. | M |
| E-203 | Werken met status nakijken zijn herkenbaar in de galerij. | M |
| E-204 | De app-shell, collectiedata en thumbnails werken offline. | M |
| E-205 | Nieuwe collectiedata of een nieuwe versie verschijnt uiterlijk bij de tweede keer openen met internet. Oude cachebestanden worden opgeruimd. | M |
| E-206 | De app staat op GitHub Pages onder `/artes/`. Alleen de gebouwde app wordt gepubliceerd. Claude commit een levering en de app wordt opnieuw gepubliceerd; de PO hoeft daar niets voor te importeren (B-002). | M |
| E-207 | De app heeft een licht en een donker kleurenschema en volgt het toestel. | S |
| E-208 | Een werk zonder afbeelding krijgt een vlak met titel en kunstenaar. | M |

**F3 Werk bekijken**

| ID | Eis | MoSCoW |
| --- | --- | --- |
| E-301 | Tikken op een werk opent de viewer op volledig scherm. Eerst verschijnt de thumbnail, dan de grote afbeelding. | M |
| E-302 | Swipen gaat naar het volgende of vorige werk, in de volgorde van de galerij. | M |
| E-303 | Knijpen en dubbeltikken zoomt in de grote afbeelding. | M |
| E-304 | Omlaag vegen of de terugknop sluit de viewer en keert terug naar dezelfde plek in de galerij. | M |
| E-305 | Info toont kunstenaar, titel, datering, techniek, afmetingen, eigenaar, gezien in, bezoekdatum, inventarisnummer, links naar Wikidata en de museumpagina, en de bronvermelding. Lege gegevens worden weggelaten. | M |
| E-306 | Bij status nakijken toont info de reden. | M |
| E-307 | Bij een bruikleen toont info zowel gezien in als eigenaar. | M |
| E-308 | Elk werk heeft een eigen URL-hash. Een onbekende hash opent de galerij. | M |
| E-309 | Vraag aan Claude opent `https://claude.ai/new?q=` met een vraag waarin titel, kunstenaar en jaartal staan. Ernaast staat "Kopieer vraag", voor als de vraag niet wordt ingevuld (B-003). | S |
| E-310 | Vraag aan Claude stuurt nooit notities, favorieten, gezien in of bezoekdatum mee. | M |
| E-311 | Bekeken grote afbeeldingen blijven offline beschikbaar. | S |
| E-312 | Raakvlakken zijn minimaal 44 pixels. Bij `prefers-reduced-motion` zijn er geen bewegende overgangen. | M |

**F4 Persoonlijk en installeren**

| ID | Eis | MoSCoW |
| --- | --- | --- |
| E-401 | De PO maakt een werk favoriet met een hartje en kan filteren op alleen favorieten. | M |
| E-402 | De PO schrijft een notitie per werk. Die wordt automatisch opgeslagen. | M |
| E-403 | Persoonlijke gegevens staan alleen op het toestel (IndexedDB), gekoppeld aan het werk-ID. Nieuwe collectiedata verandert ze niet. | M |
| E-404 | De PO kan een back-up exporteren en importeren als JSON. Import voegt samen (B-009). Een ongeldig bestand verandert niets. | M |
| E-405 | De app toont op Android een installeerknop als de browser dat toestaat. Als de app al geïnstalleerd draait, verschijnt er niets (B-010). | S |

**F5 Snel zoeken**

| ID | Eis | MoSCoW |
| --- | --- | --- |
| E-501 | Zoeken toont direct resultaten tijdens het typen, ook offline. | M |
| E-502 | Zoeken kijkt in titel, alternatieve titels, kunstenaar, gezien in, eigenaar, techniek en notities. | M |
| E-503 | Zoeken negeert hoofdletters en accenten, en verdraagt één tikfout in woorden van vier letters of meer. Exacte resultaten staan bovenaan. | M |
| E-504 | Een resultaat opent de viewer. Sluiten keert terug naar dezelfde zoekopdracht. | M |
| E-505 | Zonder resultaat staat er een korte melding. Een leeg zoekveld toont de galerij. | M |

### Gewijzigd
Geen.

### Verwijderd
Geen.

## 7. Scenario's (Gegeven / Als / Dan)

**F1 Foto's verwerken**

| ID | Eisen | Gegeven | Als | Dan |
| --- | --- | --- | --- | --- |
| S-101 | E-101, E-117 | De zes foto's van deze levering | De PO zegt "verwerk deze foto's" | Zijn er zes werken en een rapport waarin elk werk met status en reden staat, zonder wijziging in de code van de app |
| S-102 | E-104, E-106 | Foto 3, met leesbare titel en onleesbaar inventarisnummer | Claude het werk verwerkt | Komt het inventarisnummer uit Wikidata of van het museum, en niet uit een gok op basis van de foto |
| S-103 | E-109 | Foto 3, waarvan het bordje zegt dat het de tweede versie is | Claude ook een afbeelding van een andere versie vindt | Gebruikt Claude alleen de afbeelding die met de foto overeenkomt |
| S-104 | E-105 | Foto 5, met drie werken op het bordje | Claude het werk verwerkt | Krijgt het werk de gegevens van Knotwilgen bij zonsondergang, en staan Herfstlandschap en Olijfgaard alleen in het rapport |
| S-105 | E-105 | Foto 4, met een tweede schilderij half in beeld | Claude het werk verwerkt | Ontstaat alleen Dennenbomen bij zonsondergang, en staat Populierenlaan bij zonsondergang in het rapport |
| S-106 | E-104, E-110 | Foto 6, zonder bordje | Claude het werk op beeld herkent, het in een bron vindt en de afbeelding overeenkomt | Is de status bevestigd, met als reden dat er geen bordje was maar het beeld overeenkomt |
| S-107 | E-111 | De zes foto's, zonder datum of GPS | De PO één museum en één datum noemt | Hebben alle zes werken dat bezoek |
| S-108 | E-103 | Een foto van een werk en een aparte foto van het bordje (geen foto) | Claude de levering verwerkt | Ontstaat één werk met de gegevens van het bordje |
| S-109 | E-112 | Een werk met een bordje dat een andere eigenaar noemt (geen foto) | Claude het werk verwerkt | Zijn eigenaar en gezien in verschillend ingevuld |
| S-110 | E-106, E-110 | Een werk dat niet op Wikidata staat, maar wel op de site van het museum (geen foto) | Claude het werk verwerkt | Komen de gegevens van het museum, is het Q-nummer leeg en kan de status bevestigd zijn |
| S-111 | E-107, E-113 | Een werk zonder vrije afbeelding, van een kunstenaar die nog leeft (geen foto) | Claude het werk verwerkt | Komt er geen afbeelding in de repo, wel de gegevens en een link naar het museum |
| S-112 | E-104, E-110, E-113, E-117 | Een werk dat niet te herkennen is (geen foto) | Claude het werk verwerkt | Is de status nakijken met de reden, blijven onbekende gegevens leeg, komt er geen afbeelding en noemt het rapport om welke foto het gaat |
| S-113 | E-102, E-114 | Een afbeelding met EXIF, GPS of XMP, of een originele foto | Die op het punt staat gecommit te worden | Houdt de controle de commit tegen |
| S-114 | E-108, E-115 | Een vrije afbeelding van 1800 pixels met CC BY | Claude die opslaat | Zijn er drie formaten, is groot niet groter dan 1800 pixels, en zijn maker, bron, licentie en link vastgelegd |
| S-115 | E-116 | Een bron die een 429-fout geeft | Claude gegevens opvraagt | Wacht Claude en probeert het opnieuw; lukt het dan nog niet, dan staat dat in het rapport |
| S-116 | E-118 | Een werk dat al in de collectie staat | De PO het bij een later bezoek opnieuw fotografeert | Blijft het één werk met hetzelfde werk-ID en twee bezoeken |
| S-117 | E-111 | Een levering zonder museum of datum, en zonder EXIF | De PO ook na één vraag niets noemt | Blijven bezoekdatum en gezien in leeg, en meldt het rapport dat |
| S-118 | E-111 | Een levering waarvan de EXIF een andere datum geeft dan de PO | Claude die verwerkt | Geldt de datum van de PO en meldt het rapport het verschil |
| S-119 | E-113, E-119 | Een schuin gefotografeerd werk zonder vrije afbeelding, van een kunstenaar die in 1890 overleed (geen foto) | Claude het werk verwerkt | Toont de app een rechte eigen opname zonder lijst, muur of metadata |

**F2 Galerij**

| ID | Eisen | Gegeven | Als | Dan |
| --- | --- | --- | --- | --- |
| S-201 | E-201, E-202 | De zes werken, liggend en staand | De PO de galerij opent | Staan alle werken onder hun bezoek en verspringt er niets tijdens het laden |
| S-202 | E-201 | Een werk zonder bezoekdatum | De PO de galerij opent | Staat het onderaan onder "Datum onbekend" |
| S-203 | E-203, E-208 | Een werk met status nakijken en zonder afbeelding | De PO de galerij opent | Toont het vak titel, kunstenaar en de markering nakijken. Is de titel onbekend, dan staat er "Onbekend werk" |
| S-204 | E-204 | De app is eerder met internet geopend | De PO hem zonder internet opent | Werkt de galerij met alle thumbnails |
| S-205 | E-205 | Er is een nieuwe levering gepubliceerd | De PO de app voor de tweede keer met internet opent | Staan de nieuwe werken erin |
| S-206 | E-206 | Een nieuwe versie | Die wordt gepubliceerd | Is de app bereikbaar onder `/artes/` en staan er alleen gebouwde bestanden online |
| S-207 | E-207 | Een toestel in donkere modus | De PO de app opent | Is de app donker |
| S-208 | E-201 | Een lege collectie | De PO de galerij opent | Staat er een korte uitleg in plaats van een leeg scherm |

**F3 Werk bekijken**

| ID | Eisen | Gegeven | Als | Dan |
| --- | --- | --- | --- | --- |
| S-301 | E-301, E-303 | De galerij | De PO op Caféterras bij nacht tikt en knijpt | Vult het werk het scherm en is het in te zoomen |
| S-302 | E-302, E-304 | De viewer op het tweede werk | De PO naar het derde swipet en omlaag veegt | Is de galerij terug op de plek van het derde werk |
| S-303 | E-302 | De viewer op het laatste werk | De PO verder swipet | Veert het werk terug en gebeurt er verder niets |
| S-304 | E-303, E-304 | Een ingezoomd werk | De PO omlaag veegt | Verschuift het beeld en sluit de viewer niet |
| S-305 | E-305 | Het ravijn (Les Peiroulets) | De PO info opent | Staan alle bekende gegevens en de bronvermelding er, zonder lege regels |
| S-306 | E-306 | Een werk met status nakijken | De PO info opent | Staat de reden erbij |
| S-307 | E-307 | Een bruikleen (geen foto) | De PO info opent | Staan gezien in en eigenaar er allebei |
| S-308 | E-308 | Een link naar een werk dat niet bestaat | De PO die opent | Verschijnt de galerij |
| S-309 | E-309, E-310 | Caféterras bij nacht, met een notitie en een bezoek | De PO op Vraag aan Claude of op Kopieer vraag tikt | Is de vraag "Vertel me meer over *Caféterras bij nacht* van Vincent van Gogh (1888). Mijn vraag: ", zonder notitie of bezoek |
| S-310 | E-309 | Een werk zonder jaartal of kunstenaar | De PO op Vraag aan Claude tikt | Valt dat deel weg en blijft de zin lopen |
| S-311 | E-311 | Een eerder bekeken werk | De PO het zonder internet opent | Verschijnt de grote afbeelding. Bij een niet eerder bekeken werk blijft de thumbnail staan, met een melding |
| S-312 | E-312 | Een toestel met minder beweging ingesteld | De PO een werk opent en sluit | Zijn er geen bewegende overgangen en zijn alle knoppen minimaal 44 pixels |

**F4 Persoonlijk en installeren**

| ID | Eisen | Gegeven | Als | Dan |
| --- | --- | --- | --- | --- |
| S-401 | E-401 | Twee favorieten | De PO filtert op alleen favorieten | Staan alleen die twee er. Zonder favorieten staat er een korte uitleg |
| S-402 | E-402 | Een werk zonder notitie | De PO tekst typt en de app meteen sluit | Staat de notitie er bij de volgende keer openen |
| S-403 | E-403 | Een favoriet met notitie | Een nieuwe levering de titel van dat werk wijzigt | Blijven hartje en notitie bij het werk |
| S-404 | E-404 | Een back-up en een leeg toestel | De PO de back-up importeert | Zijn alle favorieten en notities terug |
| S-405 | E-404 | Een verkeerd of beschadigd bestand | De PO het importeert | Komt er een duidelijke melding en verandert er niets |
| S-406 | E-405 | Chrome op Android, app niet geïnstalleerd | De PO de app opent | Verschijnt de installeerknop, en is hij weg na installeren |
| S-407 | E-405 | De app is geopend vanaf het beginscherm | De PO de galerij bekijkt | Verschijnt er geen installeerknop |

**F5 Snel zoeken**

| ID | Eisen | Gegeven | Als | Dan |
| --- | --- | --- | --- | --- |
| S-501 | E-501, E-503 | De zes werken, zonder internet | De PO "cafeteras" typt | Staat Caféterras bij nacht er, ondanks het ontbrekende accent en de tikfout |
| S-502 | E-502 | Een notitie met het woord "cipres" bij een werk | De PO "cipres" typt | Staat dat werk bij de resultaten |
| S-503 | E-502, E-503 | De zes werken | De PO "zonsondergang" typt | Staan Dennenbomen en Knotwilgen bij zonsondergang er |
| S-504 | E-504 | Resultaten voor "zonsondergang" | De PO een werk opent en weer sluit | Staan de zoekopdracht en de resultaten er nog |
| S-505 | E-505 | De zes werken | De PO "Rembrandt" typt en daarna alles wist | Verschijnt eerst een melding dat er niets is gevonden, en daarna de galerij |

## 8. Open vragen
Ronde 2 ligt bij de PO: B-006, B-007, B-008, B-013 en B-019. Kleinere punten, met een voorkeur waar de PO in één keer mee akkoord kan gaan: B-009, B-010, B-012, B-014 en B-021. B-011 volgt vlak voor F1.
