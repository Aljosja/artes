# Besluiten: MVP Mijn Museum

Statussen: Besloten (werkgroep of PO), Voorleggen aan PO, Vervangen door B-xxx.

| B-nummer | Besluit of vraag | Opties | Status | Gevolg (eisen, scenario's) |
| --- | --- | --- | --- | --- |
| B-001 | Hoe weten we waar en wanneer de PO een werk zag? | De PO noemt museum en datum bij elke levering. Claude leest de EXIF als aanvulling, als die er nog is. Deze levering: Kröller-Müller Museum, [bezoekdatum]. | Besloten (PO, ronde 1) | E-111, S-107, S-117, S-118 |
| B-002 | Open vraagstuk 1: hoe komt collectiedata in de app? | Claude commit collectiedata en afbeeldingen, de app wordt opnieuw gepubliceerd. Museum en bezoekdatum zijn daarmee openbaar. Persoonlijke gegevens blijven op het toestel. | Besloten (PO, ronde 1) | E-101, E-205, E-206, E-403 |
| B-003 | Open vraagstuk 2: hoe opent Vraag aan Claude de app? | `https://claude.ai/new?q=...` plus "Kopieer vraag". Nog te testen op Android [?]; vult de app de vraag niet in, dan is kopiëren de terugval. | Besloten (PO, ronde 1) | E-309, S-309, S-310 |
| B-004 | Wat doen we met een werk zonder vrije afbeelding? | Kunst onder auteursrecht: geen afbeelding, wel gegevens en een link naar het museum. Rechtenvrij werk: eigen opname. Onbekende kunstenaar: behandelen als onder auteursrecht. Wijkt af van de wensenlijst, omdat de repo openbaar is. | Besloten (PO, ronde 1) | E-113, E-119, E-208, S-111, S-112, S-119 |
| B-005 | Wat zit er in de MVP? | Het voorstel uit ronde 1 plus snel zoeken. De grens van vier avonden vervalt. | Besloten (PO, ronde 1) | Alle eisen; E-501 t/m E-505 nieuw |
| B-006 | Wat doen we met andere werken op een bordje of half in beeld? | **A (voorkeur):** alleen in het rapport; de PO kan vragen ze toe te voegen. **B:** ook opnemen als werk. **C:** negeren. | Voorleggen aan PO (ronde 2) | E-105, S-104, S-105 |
| B-007 | Hetzelfde werk bij een later bezoek opnieuw gezien? | **A (voorkeur):** één werk met meer bezoeken; het staat in de galerij onder elk bezoek. **B:** één werk met meer bezoeken; het staat alleen onder het laatste bezoek. **C:** alleen het eerste bezoek bewaren. | Voorleggen aan PO (ronde 2) | E-118, E-201, E-302, E-305, S-116, datamodel |
| B-008 | Welke titel toont de app als bordje en Wikidata verschillen? | **A (voorkeur):** de Nederlandse titel van het bordje, andere titels als alternatief. **B:** altijd de titel van Wikidata. | Voorleggen aan PO (ronde 2) | E-104, E-106, E-305, E-309, datamodel |
| B-009 | Import van een back-up als er al gegevens op het toestel staan? | **A (voorkeur):** samenvoegen; bij twee verschillende notities blijven beide staan, onder elkaar. **B:** samenvoegen, de nieuwste notitie wint. **C:** alles vervangen, na een waarschuwing. | Voorleggen aan PO (ronde 2, klein) | E-404, S-404. B en C kunnen een notitie wissen |
| B-010 | Welke installeerknop nemen we over? iOS-stappen vervallen door B-020. | **A (voorkeur):** orbis: knop die je kunt wegklikken. **B:** etymos: vaste knop. **C:** ereunate: een melding na 1,5 seconde. | Voorleggen aan PO (ronde 2, klein) | E-405, S-406, S-407 |
| B-011 | De omgeving van Claude blokkeert de bronnen die F1 nodig heeft. | **A (voorkeur):** een eigen omgeving voor deze repo waarin alleen de benodigde bronnen zijn toegestaan. **B:** de bronnen toestaan in de standaardomgeving; geldt dan voor alle projecten van de PO. | Voorleggen aan PO (vlak voor F1) | E-106, E-107, E-116 |
| B-012 | Welke contactinfo staat in de User-Agent? | **A (voorkeur):** het adres van de openbare repo. **B:** een e-mailadres van de PO. | Voorleggen aan PO (ronde 2, klein) | E-116 |
| B-013 | Wanneer is een werk zonder vrije afbeelding bevestigd? | **A (voorkeur):** als het bordje en de bron overeenkomen op titel en kunstenaar. **B:** nooit; zonder vergelijking altijd nakijken. | Voorleggen aan PO (ronde 2) | E-110, S-110, S-111. Bij B staat bijna alle moderne kunst op nakijken |
| B-014 | Waar staat het rapport? | **A (voorkeur):** in de chat; de reden per werk staat ook in de collectiedata. **B:** ook als bestand in de openbare repo. | Voorleggen aan PO (ronde 2, klein) | E-117, S-101 |
| B-015 | Foto's komen nooit in git, ook niet in de geschiedenis. Metadata en GPS worden nooit gepubliceerd. | - | Besloten (PO, wensenlijst) | E-102, E-114, S-113 |
| B-016 | Alleen publiek domein, CC0 of CC BY. CC BY-SA valt daar dus buiten. Geen WikiArt. | - | Besloten (PO, wensenlijst) | E-107, E-108, S-111 |
| B-017 | Vraag aan Claude stuurt geen persoonlijke gegevens of bezoek mee. | - | Besloten (PO, wensenlijst) | E-310, S-309 |
| B-018 | De app staat op GitHub Pages onder `/artes/`, alleen de gebouwde app. | - | Besloten (PO, wensenlijst) | E-206, S-206 |
| B-019 | Komt er uit "Later" nog iets in de MVP, nu bouwtijd geen argument meer is? | **A (voorkeur):** nee; eerst de basis op het toestel gebruiken. **B:** het gevoel erbij: raster knijpen, gedeelde-elementovergang en veerphysics. **C:** B plus zelf corrigeren in de app. | Voorleggen aan PO (ronde 2) | B: E-201, E-301, E-304 en E-312 uitbreiden. C: ook nieuwe eisen, persoonlijke gegevens met correcties (E-403, E-404), en zoeken in gecorrigeerde waarden (E-502) |
| B-020 | Op welke toestellen moet de app werken? | Voor nu alleen Android. | Besloten (PO, ronde 1) | E-405, S-406; iOS-stappen en apple-touch-icon vervallen |
| B-021 | Is een JPEG-fallback nog nodig, nu de app alleen op Android hoeft te werken? | **A (voorkeur):** alleen WebP, want browsers op Android ondersteunen dat. **B:** WebP met JPEG, zoals in de wensenlijst; grotere repo, wel klaar voor oude browsers. | Voorleggen aan PO (ronde 2, klein) | E-115, S-114 |

## Toelichting bij B-003
| Link | iOS en Android | Computer | Zonder app |
| --- | --- | --- | --- |
| `https://claude.ai/new?q=` (gekozen) | Niet gedocumenteerd [?]. Of de app opent en de vraag invult, moet op het toestel getest worden | Opent in de browser. In een foutmelding op GitHub staat dat de vraag niet meer automatisch wordt verstuurd; hier hoeft dat ook niet, want de PO vult hem eerst aan | Opent in de browser |
| `https://claude.ai/code/new?q=` | Opent de Claude-app op het tabblad Code; vereist toegang tot Claude Code | Niet getest [?] | Opent in de browser |
| `claude://claude.ai/new?q=` | Niet gedocumenteerd | Gedocumenteerd voor de Claude-app op de computer | Niet gedocumenteerd [?] |

Bronnen: [Open the Claude mobile app with a link](https://support.claude.com/en/articles/14898120-open-the-claude-mobile-app-with-a-link), [Open Claude Desktop with a link](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link), [foutmelding over automatisch versturen](https://github.com/anthropics/claude-code/issues/8827).
