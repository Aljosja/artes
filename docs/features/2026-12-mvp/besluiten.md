# Besluiten: MVP Mijn Museum

Statussen: Besloten (werkgroep of PO), Voorleggen aan PO, Vervangen door B-xxx.

| B-nummer | Besluit of vraag | Opties | Status | Gevolg (eisen, scenario's) |
| --- | --- | --- | --- | --- |
| B-001 | Hoe weten we waar en wanneer de PO een werk zag? | De PO noemt museum en datum bij elke levering. Claude leest de EXIF als aanvulling, als die er nog is. Deze levering: Kröller-Müller Museum; de datum staat bewust niet in de repo (B-002). | Besloten (PO, ronde 1) | E-111, S-107, S-117, S-118 |
| B-002 | Open vraagstuk 1: hoe komt collectiedata in de app? | Claude commit collectiedata en afbeeldingen, de app wordt opnieuw gepubliceerd. Kunstwerk, afbeelding en museum mogen openbaar zijn. Bezoekdatum, favorieten en notities niet: die staan alleen op het toestel. | Besloten (PO, ronde 1; aangescherpt in ronde 5) | E-101, E-205, E-206, E-403 |
| B-003 | Open vraagstuk 2: hoe opent Vraag aan Claude de app? | `https://claude.ai/new?q=...` plus "Kopieer vraag". De PO heeft dezelfde link in Ereunate getest: werkt. | Besloten (PO, ronde 1; getest in ronde 2) | E-309, S-309, S-310 |
| B-004 | Wat doen we met een werk zonder vrije afbeelding? | Kunst onder auteursrecht: geen afbeelding, wel gegevens en een link naar het museum. Rechtenvrij werk: eigen opname. Onbekende kunstenaar: behandelen als onder auteursrecht. Wijkt af van de wensenlijst, omdat de repo openbaar is. | Besloten (PO, ronde 1) | E-113, E-119, E-208, S-111, S-112, S-119 |
| B-005 | Wat zit er in de MVP? | Het voorstel uit ronde 1 plus snel zoeken. De grens van vier avonden vervalt. | Besloten (PO, ronde 1) | Alle eisen; E-501 t/m E-505 nieuw |
| B-006 | Wat doen we met andere werken op een bordje of half in beeld? | Negeren, ook in het rapport. Reden: ze staan onbedoeld op de foto. | Besloten (PO, ronde 2) | E-105, S-104, S-105 |
| B-007 | Hetzelfde werk bij een later bezoek opnieuw gezien? | Eén werk met meer bezoeken; het staat in de galerij onder elk bezoek. | Besloten (PO, ronde 2) | E-118, E-201, E-305, S-116, S-209 |
| B-008 | Welke titel toont de app als bordje en Wikidata verschillen? | De Nederlandse titel van het bordje; andere titels worden bewaard als alternatieve titel. | Besloten (PO, ronde 2) | E-120, E-502, S-120 |
| B-009 | Import van een back-up als er al gegevens op het toestel staan? | Samenvoegen; bij twee verschillende notities blijven beide staan. | Besloten (PO, ronde 2) | E-404, S-404, S-408 |
| B-010 | Welke installeerknop nemen we over? | Zoals in orbis: een knop die je kunt wegklikken. | Besloten (PO, ronde 2) | E-405, S-406, S-407, S-409 |
| B-011 | De omgeving van Claude blokkeerde de bronnen die F1 nodig heeft. | De PO heeft de standaardomgeving volledige netwerktoegang gegeven. Getest: Wikidata, Commons en de museum-API's werken. De site van het Kröller-Müller houdt automatische bezoekers tegen. | Besloten (PO, ronde 5) | E-106, E-107, E-116 |
| B-012 | Welke contactinfo staat in de User-Agent? | Het adres van de openbare repo. | Besloten (PO, ronde 2) | E-116 |
| B-013 | Wanneer is een werk zonder vrije afbeelding bevestigd? | Als het bordje en de bron overeenkomen op titel en kunstenaar. | Besloten (PO, ronde 2) | E-110, S-111 |
| B-014 | Waar staat het rapport? | In de chat; de reden per werk staat ook in de collectiedata. | Besloten (PO, ronde 2) | E-117, S-101 |
| B-015 | Foto's komen nooit in git, ook niet in de geschiedenis. Metadata en GPS worden nooit gepubliceerd. | - | Besloten (PO, wensenlijst) | E-102, E-114, S-113 |
| B-016 | Alleen publiek domein, CC0 of CC BY. CC BY-SA valt daar dus buiten. Geen WikiArt. | - | Besloten (PO, wensenlijst) | E-107, E-108, S-111 |
| B-017 | Vraag aan Claude stuurt geen persoonlijke gegevens of bezoek mee. | - | Besloten (PO, wensenlijst) | E-310, S-309 |
| B-018 | De app staat op GitHub Pages onder `/artes/`, alleen de gebouwde app. | - | Besloten (PO, wensenlijst) | E-206, S-206 |
| B-019 | Komt er uit "Later" nog iets in de MVP? | Nee; eerst de basis op het toestel gebruiken. | Besloten (PO, ronde 2) | Geen wijziging in eisen |
| B-020 | Op welke toestellen moet de app werken? | Voor nu alleen Android. | Besloten (PO, ronde 1) | E-405, S-406; iOS-stappen en apple-touch-icon vervallen |
| B-021 | Is een JPEG-fallback nog nodig? | Nee, alleen WebP. | Besloten (PO, ronde 2) | E-115, S-114 |
| B-022 | Wat als bordje en bron verschillen op een detail, maar het werk wel klopt? | Bevestigd; het bordje geldt en het rapport meldt het verschil. | Besloten (PO, ronde 3) | E-110, E-117, S-121 |
| B-023 | Welke titel toont de app zonder bordje, of zonder Nederlandse titel op het bordje? | De Nederlandse titel uit Wikidata of van het museum, en anders de titel in de taal van het bordje. | Besloten (PO, ronde 3) | E-120, S-122 |
| B-024 | Wat gebeurt er als de PO in de chat een correctie op een werk geeft? | Claude past het gegeven aan en legt vast dat het van de PO komt; latere leveringen veranderen het niet. Gevolg voor de status: zie B-027. | Besloten (PO, ronde 3) | E-121, S-123 |
| B-025 | Waar gaat swipen heen als het werk geopend is vanuit alleen favorieten of een zoekresultaat? | Alleen door de werken in die lijst. | Besloten (PO, ronde 3) | E-302, E-304, S-313 |
| B-026 | Waar stemmen we de delta-SRS af? | In Claude Docs, waar de PO leest en commentaar geeft. Na akkoord komt hij in markdown in de repo. | Besloten (PO, ronde 2) | Werkwijze, geen eisen |
| B-027 | Wat doet een correctie van de PO met de status van het werk? | Het werk wordt alleen bevestigd als de correctie de reden voor nakijken oplost; anders blijft de status zoals hij was. | Besloten (PO, ronde 3) | E-110, E-121, S-124; begrip Bevestigd |
| B-028 | Wat doet Vraag aan Claude bij een werk zonder titel? | De knop ontbreekt bij dat werk, net als Kopieer vraag. | Besloten (PO, ronde 4) | E-309, S-314 |
| B-029 | Hoe leggen we vast dat de app soepel moet aanvoelen? | Als Should; de PO beoordeelt het in een test op de eigen telefoon. Maatstaf: beleving en animaties van Woordweb (etymos) en Wereldkaart (orbis). | Besloten (PO, ronde 4) | E-313, S-315 |
| B-030 | Kan de PO een werk laten verwijderen? | Ja, via de chat; werk en afbeeldingen gaan uit de app, favoriet en notitie blijven onzichtbaar bewaard op het toestel. In de git-geschiedenis blijven de gegevens staan. | Besloten (PO, ronde 4) | E-122, S-127 |
| B-031 | Hoe komt de bezoekdatum op het toestel, als hij niet in de repo mag? | Claude geeft na een levering een link in de chat; de PO tikt erop en de app bewaart de datum bij die werken, alleen op het toestel. | Besloten (PO, ronde 5) | E-111, E-210, E-201, E-206, S-212 t/m S-214 |
| B-032 | Welke gegevens van een werk mogen in de repo, naast titel, kunstenaar, museum, jaartal en afbeelding? | Ook de overige museumgegevens: techniek, afmetingen, inventarisnummer, eigenaar, levensjaren en links. | Besloten (PO, ronde 5) | E-106, E-305, E-307, E-502 |
| B-033 | Op welke branch werken we tijdens het afstemmen? | Rechtstreeks op main committen en pushen. | Besloten (PO, ronde 5) | Werkwijze, geen eisen |
| B-034 | Hoe kiezen we de vormgeving? | Interactief prototype met twee stijlvarianten; de PO kiest. De prototypecode wordt niet gebruikt voor de app. | Besloten (PO) | E-207, E-313 |
| B-035 | Welke stijl krijgt de app? | Witte zaal: strak en rustig, galerij in twee kolommen, titel op een wit kaartje als museumbordje. Licht en donker. De zaal met spots vervalt. | Besloten (PO) | E-201, E-207 |
| B-036 | Hoe staat een werk in de viewer? | Op een schildersezel op een vloer. Bij inzoomen verdwijnen ezel en zaal en vult het werk het scherm. | Besloten (PO) | E-301, E-303, E-208, S-301, S-211 |
| B-037 | In welke impressionistische stijl zijn de ezel en de zaal geschilderd? | Zacht: losse toetsen in zonlicht, donker als schemering in paars en blauw. De galerij blijft de witte zaal (B-035). | Besloten (PO) | E-207, E-301, E-313 |
| B-038 | Hoe bekijkt de PO een werk schermvullend? | Eén tik op het schilderij toont het op volledig scherm, zonder ezel, zaal en knoppen. Daar is het te zoomen. Komt in de app, niet in het prototype. | Besloten (PO) | E-301, E-303, S-316 |
| B-039 | Wat doen de terugknop en omlaag vegen op volledig scherm? | Eerst terug naar de ezel, de tweede keer naar de galerij. Swipen naar een ander werk blijft op volledig scherm. | Besloten (PO) | E-302, E-304, S-317 |
| B-040 | Hoe bouwen we de vijf flows? | Als stapel PR's, autonoom achter elkaar: één PR per flow, elk op de vorige. De bovenste PR is de volledige versie. Wachten op review tussen de PR's vervalt voor deze feature. Mergen doet Claude niet; dat blijft na akkoord van de PO. | Besloten (PO) | Werkwijze |
| B-041 | Een back-up heeft een andere datum voor een bezoek dat al een datum heeft op het toestel. Welke geldt? | De datum op het toestel blijft staan. | Besloten (PO, na de bouw) | E-404, S-411 |
| B-042 | Zoeken terwijl het filter alleen favorieten aanstaat: waarin zoekt de app? | Alleen in de favorieten. | Besloten (PO, na de bouw) | E-501, S-506 |
| B-043 | Mag Claude een levering zelf online zetten? | Ja. Werken die bevestigd zijn, zet Claude zonder te vragen op main, met een PR per bezoek en alleen als alle tests slagen, ook op GitHub. Werken met de status nakijken houdt Claude apart en legt hij voor aan de PO. Dit geldt alleen voor leveringen, niet voor wijzigingen aan de app. | Besloten (PO, na de bouw) | Werkwijze; vervangt voor leveringen de regel over mergen in CLAUDE.md en B-040 |

## Toelichting bij B-003
| Link | iOS en Android | Computer | Zonder app |
| --- | --- | --- | --- |
| `https://claude.ai/new?q=` (gekozen) | Niet gedocumenteerd, maar door de PO getest op Android in Ereunate: werkt | Opent in de browser. In een foutmelding op GitHub staat dat de vraag niet meer automatisch wordt verstuurd; hier hoeft dat ook niet, want de PO vult hem eerst aan | Opent in de browser |
| `https://claude.ai/code/new?q=` | Opent de Claude-app op het tabblad Code; vereist toegang tot Claude Code | Niet getest [?] | Opent in de browser |
| `claude://claude.ai/new?q=` | Niet gedocumenteerd | Gedocumenteerd voor de Claude-app op de computer | Niet gedocumenteerd [?] |

Bronnen: [Open the Claude mobile app with a link](https://support.claude.com/en/articles/14898120-open-the-claude-mobile-app-with-a-link), [Open Claude Desktop with a link](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link), [foutmelding over automatisch versturen](https://github.com/anthropics/claude-code/issues/8827).
