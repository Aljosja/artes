# Briefing: Mijn Museum als experiment met een AI-werkwijze

*Stand: december 2026, vlak na het online zetten van de MVP. Geschreven door Claude (Claude Code) aan het eind van de sessie waarin alles is gemaakt. Bedoeld om de werkwijze te vergelijken met die van Charitas en te vertalen naar werk aan bestaande software in een team. De app is dan nog niet op de telefoon van de PO getest.*

## Het experiment

Mijn Museum is een privéproject en tegelijk een proef. Bij Charitas was de volgorde: een volledige SRS, ADR's, een design system, prototypes en dan bouwen. Hier proberen we een lichtere vorm, die beter past bij werk per feature:

- een **delta-SRS** per feature: alleen wat er verandert;
- een **besluitenlog** en een **begrippenlijst** in de repo;
- een vaste set **skills**: grillen, build-feature, review, feature-overdragen en retro;
- **scenario's die tests worden**;
- één **PR per flow**.

De rollen: de PO beslist en keurt goed, Claude is analist en developer.

## Het project in het kort

Een PWA voor kunstwerken die de PO in musea heeft gezien. De PO geeft foto's in de chat. Claude herkent het werk, zoekt de gegevens en een vrije afbeelding op, en de app toont het als galerij. Er is geen back-end. Persoonlijke gegevens staan alleen op het toestel.

## Links

| Wat | Waar |
|---|---|
| De app | https://aljosja.github.io/artes/ |
| Eisen en scenario's (55 eisen, 73 scenario's) | `docs/features/2026-12-mvp/delta-srs.md` |
| Besluiten (B-001 t/m B-042) | `docs/features/2026-12-mvp/besluiten.md` |
| Begrippenlijst | `docs/domein/begrippenlijst.md` |
| Reviews per flow | `docs/features/2026-12-mvp/review-01.md` t/m `review-05.md` |
| Wat het grillen miste | `docs/evals/grillen.md` |
| Werkwijze | `CLAUDE.md` en `.claude/skills/` |

## Hoe de sessie verliep

Alles gebeurde in één lange sessie. Van de eerste commit tot de laatste PR duurde het ruim 2,5 uur: ongeveer anderhalf uur afstemmen, een half uur vormgeving en een half uur bouwen. De wachttijd op antwoorden zit daarbij in.

1. **Eerst de werkwijze.** `CLAUDE.md`, de skills en de mappen kwamen in de eerste commit, vóór de wensen.
2. **Grillen.** De PO gaf een wensenlijst en zes foto's. In vijf rondes met korte vragen (A, B of C, met een voorkeur) werd dat een delta-SRS.
3. **Uitstapje naar Claude Docs.** De delta-SRS stond tijdens het afstemmen in Claude Docs, zoals bij Charitas. Na het akkoord werd de versie in de repo leidend.
4. **Privacy kwam laat boven.** Pas in ronde 5 bleek dat de bezoekdatum niet in de openbare repo mocht. De geschiedenis moest worden herschreven en de datum kreeg een andere route: een link in de chat, die hem op het toestel zet.
5. **Prototype na het akkoord.** Eerst twee varianten van de stijl, daarna drie van de schilderstijl. De schildersezel en het volledige scherm kwamen hier vandaan en gingen alsnog in de delta-SRS.
6. **Bouwen als stapel.** De PO vroeg om alle flows zelfstandig achter elkaar te bouwen. Dat werden vijf PR's op elkaar, met twee functionele vragen die tijdens de bouw opkwamen (B-041 en B-042).
7. **Mergen.** De PO gaf in één keer akkoord op alle vijf.

## Wat werkte

- **Eerst afstemmen, dan bouwen.** De PO nam 40 besluiten vóór de bouw. Daardoor kon het bouwen zonder tussenstops.
- **Vragen met opties en een voorkeur.** De PO kon vaak antwoorden met "1A 2C 3A".
- **De delta-SRS en het besluitenlog in de repo.** Eisen, besluiten, code en tests staan bij elkaar en veranderen in dezelfde commit.
- **Scenario's als tests.** 72 van de 73 scenario's hebben een automatische test. Een extra test bewaakt dat dit zo blijft. Alleen "voelt het soepel" blijft voor de PO.
- **Testen in een echte browser met aanraakgebaren.** Dat vond fouten die bij het lezen van de code niet opvielen: een nieuwe levering die pas de derde keer verscheen, en een hartje dat vlak na een veeg niet reageerde.
- **Een prototype met varianten.** Kiezen uit iets zichtbaars leverde ideeën op die in geen enkele vragenronde naar boven kwamen.
- **Een harde controle op privacy.** Een script houdt commits met foto's, metadata of bezoekdatums tegen. Dat is betrouwbaarder dan een afspraak.

## Wat schuurde (lessen)

- **Vraag vóór de eerste commit wat openbaar mag zijn.** In git is een fout lastig terug te draaien.
- **Het prototype kwam te laat.** De eisen waren al akkoord toen de vormgeving nog gedrag veranderde. De delta-SRS moest daarna nog een paar keer open.
- **Botsingen tussen functies zijn makkelijk te missen.** Wat gebeurt er als zoeken en het filter tegelijk aanstaan? Wat als een back-up iets anders zegt dan het toestel? Per flow klopten de eisen, samen lieten ze een gat.
- **Claude volgde niet elke afspraak.** Claude bleef een tijd op de verkeerde branch pushen nadat de PO `main` had gezegd. Bij F2 t/m F5 schreef Claude de tests na de code, terwijl de skill het andersom vraagt.
- **Een review van eigen werk vindt weinig.** Vrijwel alle fouten kwamen uit tests en metingen, niet uit de review.
- **De tests draaien niet op GitHub.** De controle startte bij geen van de vijf PR's. De oorzaak is nog onbekend. De tests draaiden alleen in de omgeving van Claude.
- **Vijf PR's hielpen nu weinig.** Ze werden in één keer gebouwd en in één keer gemerged. Een PR heeft vooral zin op een moment waarop iemand echt kijkt.
- **Twee plekken voor één document.** Claude Docs naast de repo gaf dubbel werk.
- **Bronnen van buiten hebben regels.** Wikimedia blokkeerde het ophalen van originele afbeeldingen. De foutmelding zelf vertelde wat wel mocht; die had Claude eerder moeten lezen.

## Vergelijking met Charitas

| Onderwerp | Charitas | Mijn Museum |
|---|---|---|
| Eisen | Volledige SRS in Claude Docs | Delta-SRS per feature, in de repo |
| Besluiten | In de SRS | Los besluitenlog naast de delta-SRS |
| Technische keuzes | ADR's, te laat (NFC kon niet) | In het besluitenlog; de toegang tot bronnen en de link naar Claude zijn vóór de bouw getest |
| Vormgeving | Design system, dan vier prototypes | Eén prototype met varianten, geen design system |
| Prototype na de bouw | Bijgewerkt en daarna bevroren | Niet bijgewerkt, alleen om te kijken (B-034) |
| Claude ziet het scherm | Pas in de app | Al vanaf het prototype |
| Bouwen | In één keer | Vijf PR's op elkaar |
| Laat ontdekt | Technische haalbaarheid, teksten | Privacy, vormgeving |

In beide projecten werkten het besluitenlog en de regel "geen aannames" goed. In beide projecten kwam ook een belangrijke randvoorwaarde te laat: bij Charitas wat technisch kan, hier wat openbaar mag zijn.

## Voorstellen, niet doorgevoerd

Uit de retro. De PO heeft besloten ze nu niet door te voeren.

1. Grillen: vraag vóór de eerste commit wat openbaar mag zijn, en loop na wat er gebeurt als functies samenkomen of gegevens botsen.
2. Grillen: maak bij schermen een prototype vóór het akkoord.
3. Publiceer alleen als de tests op GitHub groen zijn.
4. Laat een aparte sessie zonder voorkennis de review doen.
5. Haal Claude Docs als afstemplek weg, en vervang "één PR per flow" door één PR per moment waarop iemand echt kijkt.

## Punten om mee te nemen naar de zakelijke context

Dit zijn vragen en vermoedens, geen conclusies.

- **De delta-SRS is nog niet echt getest als delta.** Dit was een nieuw project, dus alles was nieuw. De proef komt bij de tweede feature, als er een bestaande SRS en bestaande code is.
- **Eén PO die snel antwoordt is een ideale situatie.** In een team duren rondes langer en spreken antwoorden elkaar soms tegen. Wie beslist dan, en waar staat dat?
- **Bouwen is niet meer de langste stap.** Hier kostte het afstemmen meer tijd. In een team wordt reviewen waarschijnlijk de volgende: wie kan zoveel code in zo'n korte tijd echt beoordelen?
- **Randvoorwaarden eerst.** Privacy, techniek en beheer horen in de eerste ronde, met een vaste lijst.
- **Automatische controles boven afspraken.** Wat echt niet mag misgaan, hoort in een script of in de pipeline, niet alleen in `CLAUDE.md`.

## Nog open

- De PO test de app op de telefoon: de link met de bezoekdatum in de geïnstalleerde app, hoe soepel het voelt en de museumlinks. Bij Charitas leverde juist die stap veel feedback op over teksten en plaatsing. Vul deze briefing daarna aan.
- B-041 en B-042 wachten op een keuze.
- De feature is nog niet overgedragen naar `docs/domein/srs.md`.
