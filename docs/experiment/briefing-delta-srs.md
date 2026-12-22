# Briefing: de eerste echte delta-SRS

*Stand: 22 december 2026, vlak na het online zetten van Zelf corrigeren. Geschreven door Claude (Claude Code) aan het eind van de sessie waarin de feature is gemaakt. Vervolg op `briefing-werkwijze.md`, over het opzetten van de repo en de MVP.*

## Waarom deze briefing

De vorige briefing eindigde met: "De delta-SRS is nog niet echt getest als delta." Bij de MVP was alles nieuw. Zelf corrigeren is een feature op een app die al live staat, met een bestaande SRS, code en gegevens op het toestel van de PO. Deze briefing beschrijft wat dat anders maakte.

**Kort antwoord:** de delta-SRS werkte. Ze dwong ons om na te gaan wat de feature met bestaand gedrag doet, en ze bleef klein. De problemen zaten eromheen: een tweede feature die tegelijk liep, en documenten die uit elkaar gaan lopen.

## De feature in het kort

De PO verbetert een fout gegeven bij een werk zelf in de app, zonder de chat. Ook museum en bezoekdatum zijn aan te passen, voor alle werken van dat bezoek. Correcties staan alleen op het toestel en in de back-up.

| Wat | Waar |
|---|---|
| Wat er verandert | `docs/features/2026-12-zelf-corrigeren/delta-srs.md` |
| Besluiten (B-043 t/m B-063) | `docs/features/2026-12-zelf-corrigeren/besluiten.md` |
| Review en voortgang | `review-01.md` en `voortgang.md` in dezelfde map |
| Wat het grillen miste | `docs/evals/grillen.md` |
| Prototype | https://claude.ai/artifact/MpktXrHWeAeThHDW8udEHt |
| De PR | https://github.com/Aljosja/artes/pull/7 |

## De delta in cijfers

| | Aantal |
|---|---|
| Nieuwe eisen | 7 |
| Bestaande eisen die veranderen | 7, plus de grenzen |
| Nieuwe scenario's | 24, allemaal met een automatische test |
| Besluiten | 21: 18 vóór de bouw, 3 tijdens de bouw |
| Omvang delta-SRS | circa 1.700 woorden; de domein-SRS telt er circa 5.300 |

Van de eerste vastgelegde vragen tot live duurde het ongeveer een half uur, inclusief wachten op antwoorden: 13 minuten afstemmen, 9 minuten bouwen, en 9 minuten voor de laatste keuzes, het conflict en de merge. Dat komt uit de tijden van de commits; het lezen en de eerste vragen gingen daaraan vooraf.

## Hoe een delta anders is dan een nieuwe SRS

- **De helft gaat over wat er al was.** Zeven bestaande eisen veranderden mee: verwijderen, groeperen, info, Vraag aan Claude, persoonlijke gegevens, back-up en zoeken. Dat gedrag vergeet je makkelijk als je alleen de nieuwe functie beschrijft.
- **"Huidige situatie" bepaalde de vragen.** Dat deel legde bloot dat de app niets in de repo kan zetten, en dat een museum bij een heel bezoek hoort. Daaruit kwamen de grootste keuzes: waar staat een correctie, en voor welke werken geldt ze?
- **De moeilijkste vraag was wie er wint.** Bij een nieuwe app is er één bron. Nu kunnen de chat, een link, een back-up en de app elkaar tegenspreken. De regel werd: de laatste correctie geldt (B-045), en bij een back-up wint het toestel (B-050).
- **Bestaande gegevens moeten blijven werken.** Een back-up van vóór de feature moest bruikbaar blijven. Bij de MVP bestond zo'n eis niet.
- **Een delta maakt ook begrippen oud.** In de begrippenlijst staat letterlijk dat zelf corrigeren in de app niet kan. Daarom heeft de delta een deel "Begrippen die mee veranderen".

## Hoe de sessie verliep

1. **Grillen.** Drie rondes met korte vragen, en daarna nog twee. De PO verruimde een eigen antwoord: museum en datum mochten eerst alleen worden aangevuld, later ook aangepast (B-044 en B-049).
2. **Prototype vóór het akkoord.** Twee varianten; de PO koos één formulier. Dit was een les uit de MVP, en nu ging de delta-SRS na het akkoord niet meer open voor de vormgeving.
3. **Eén PR in plaats van meer.** Claude wilde splitsen. De PO vroeg of het niet te klein was voor meer PR's, en had gelijk.
4. **Eerst de tests, dan de code.** De tests zijn vooraf geschreven en faalden eerst. Bij F2 t/m F5 van de MVP lukte dat niet.
5. **Drie vragen tijdens de bouw.** Claude bouwde steeds de veiligste keuze en legde de opties voor. De PO koos drie keer wat er al stond.
6. **Een conflict bij de merge.** Een andere sessie had intussen de feature Beweging op `main` gezet, in dezelfde bestanden. De merge mislukte. Na samenvoegen en opnieuw testen ging hij alsnog door.

## Wat werkte

- **Eisen, besluiten en tests met dezelfde nummers.** Een test bewaakt nu ook dat elk scenario uit een lopende delta-SRS getest is.
- **De bestaande tests als vangnet.** Zij lieten zien dat de app voor de rest hetzelfde bleef. Dat is bij een delta minstens zo belangrijk als de nieuwe tests.
- **Per feature een eigen map.** Beweging en Zelf corrigeren hadden elk hun delta-SRS en besluiten. De documenten botsten niet, alleen de code.
- **Controle door GitHub.** Bij PR 6 en PR 7 draaiden de tests daar wel; bij de vijf PR's van de MVP niet. Waarom toen niet, is nog onbekend.

## Wat schuurde (lessen)

- **De delta gaat uit van een app die stilstaat.** Tijdens het werk veranderde `main`. Claude vroeg akkoord voor de merge zonder dat te controleren.
- **Een signaal verkeerd uitgelegd.** De tests op GitHub startten eerst niet. Claude noemde dat "net als bij de vorige PR's", maar waarschijnlijk kwam het door het conflict.
- **Twee features samen hebben geen eigen eisen.** Wat er gebeurt als een werk na een correctie verhuist terwijl het schilderij terugbeweegt, stond in geen van beide delta's. Claude schreef daar pas bij het samenvoegen een test voor. Die test liet zien dat de galerij na het sluiten naar boven kan springen, ook zonder correctie.
- **Eén woord, twee betekenissen.** "Bezoek" is in de eisen één levering, maar op het scherm lijken twee leveringen met hetzelfde museum en dezelfde datum één bezoek (B-062).
- **Twee versies van één document, weer.** De delta-SRS stond ook in Claude Docs. Die versie loopt inmiddels achter. Dit was al een les uit de MVP.
- **Tussen live en overdragen klopt de domein-SRS niet.** De app kan nu iets wat volgens `docs/domein/srs.md` en de begrippenlijst niet kan, tot de feature is overgedragen.
- **De review vond weer niets blokkerends.** Claude keurde het eigen werk. Het conflict en de sprong kwamen uit de merge en een test.

## Vergelijking met de MVP

| Onderwerp | MVP | Zelf corrigeren |
|---|---|---|
| Uitgangspunt | Leeg | App live, met gegevens op het toestel |
| Eisen | 55 nieuwe | 7 nieuwe, 7 gewijzigde |
| Lastigste vragen | Wat willen we, en wat mag openbaar? | Wat geldt als bronnen botsen? |
| Prototype | Na het akkoord | Vóór het akkoord |
| Tests | Bij F2 t/m F5 na de code | Vooraf |
| PR's | Vijf, in één keer gemerged | Eén |
| Vragen tijdens de bouw | 2 | 3 |
| Laat ontdekt | Privacy, vormgeving | Een andere feature in dezelfde bestanden |

## Voorstellen, nog niet besloten

Uit de retro. De PO beslist.

1. Build-feature: vergelijk met `main` bij de start en vlak voor het vragen van akkoord.
2. Review: vraag pas akkoord als de PR zonder conflict is en de tests op GitHub geslaagd zijn.
3. Grillen: loop drie vaste gevallen na: twee keer doen, een vraag wegklikken, en of een woord hetzelfde betekent als wat de PO op het scherm ziet.
4. `CLAUDE.md`: spreek af hoe twee features tegelijk lopen, met eigen nummerreeksen en een lijst van geraakte bestanden.
5. Weghalen: werk na het akkoord geen tweede versie van de delta-SRS in Claude Docs meer bij.

## Punten om mee te nemen naar de zakelijke context

Dit zijn vragen en vermoedens, geen conclusies.

- **Een delta is zo goed als de SRS eronder.** Hier was de domein-SRS net gemaakt en klopte ze. Bij bestaande software zonder actuele SRS moet je eerst vastleggen wat er nu gebeurt. Hoeveel, en voor welk deel?
- **"Bestaande eisen die veranderen" is misschien het nuttigste deel.** Het laat een team zien wat een feature raakt, ook voor beheer en test.
- **In een team lopen delta's altijd tegelijk.** Hier ging het al mis bij twee. Wie ziet dat twee delta's dezelfde eis of code raken, en wanneer?
- **Wanneer werk je de domein-SRS bij?** Bij de merge klopt ze meteen, maar dan is de feature nog niet in het echt geprobeerd. Later overdragen laat een gat.
- **Kleine features vragen een lichte vorm.** Deze delta kostte 21 besluiten voor één formulier. Dat was nuttig omdat gegevens konden botsen. Voor een kleine wijziging zonder botsingen is dat waarschijnlijk te veel.

## Nog open

- De PO heeft Zelf corrigeren nog niet op een echte telefoon geprobeerd, vooral de terugknop en het toetsenbord.
- De feature is nog niet overgedragen naar de domein-SRS en de begrippenlijst.
