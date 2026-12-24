# Voortgang: MVP Mijn Museum

Kort houden: maximaal ~15 regels per PR, overschrijven in plaats van aanvullen. De geschiedenis staat in git.

## Stand
De hele MVP (F1 t/m F5) staat op `main` en online: https://aljosja.github.io/artes/. De app voelt goed aan volgens de PO (S-315). Overgedragen naar `docs/domein/srs.md`; deze feature is klaar.

## PR's
### F1 Foto's verwerken
- Branch: `claude/f1-fotos-verwerken`. Review: `review-01.md`.
- Eisen: E-101 t/m E-122. Scenario's: S-101 t/m S-127.
- Zes werken verwerkt, alle zes bevestigd. Los te releasen: ja, nog niets zichtbaar.
- Tweede levering: elf werken, alle elf bevestigd. Staat op `main` en online (PR 10).
- Derde levering, zelfde bezoek als de tweede: zeven werken, vijf bevestigd uit de bronnen en twee door de PO (Boch: titel van het museum; Van Cleve: "(III)" zonder het vraagteken van het bordje). Staat op `main` en online (PR 11).
- Vierde levering: Van Gogh Museum, 23 werken, 21 bevestigd uit de bronnen en twee door de PO (Boch: titel van het bordje; Bonnard: titel van het museum). Staat op `main` en online (PR 13).
- Vijfde levering: Rijksmuseum, eerste twintig foto's. Zeventien werken bevestigd (PR 14 en 15). De paus-duivel is bevestigd door de PO, met eigen opname. Twee landschappen (foto 8 en 9) zijn niet herkend en weggelaten: er is geen bordje. Bezoek `rijksmuseum-2`, omdat de beelden `rijksmuseum-1` gebruiken.
- Zesde levering: één beeld uit de beeldentuin van het Kröller-Müller Museum (Richier, KM 117.038), bevestigd, zonder afbeelding (B-004). Hoort bij `kroller-muller-museum-2`; dat is met de hand gezet, want de verwerker maakt bij elke levering een nieuw bezoek. Miste: een manier om een levering aan een bestaand bezoek te koppelen.

### F2 Galerij
- Branch: `claude/f2-galerij`. Review: `review-02.md`.
- Eisen: E-201 t/m E-210. Scenario's: S-201 t/m S-214 (S-211 in F3).
- Bevat de publicatie op GitHub Pages. Los te releasen: ja, nadat de PO Pages op "GitHub Actions" zet.

### F3 Werk bekijken
- Branch: `claude/f3-werk-bekijken`. Review: `review-03.md`.
- Eisen: E-301 t/m E-313. Scenario's: S-301 t/m S-317 (S-313 in F4, S-315 goedgekeurd door de PO).
- Los te releasen: ja.

### F4 Persoonlijk en installeren
- Branch: `claude/f4-persoonlijk`. Review: `review-04.md`.
- Eisen: E-401 t/m E-405. Scenario's: S-401 t/m S-410.
- B-041 besloten. Los te releasen: ja.

### F5 Snel zoeken
- Branch: `claude/f5-snel-zoeken`. Review: `review-05.md`.
- Eisen: E-501 t/m E-505. Scenario's: S-501 t/m S-505.
- B-042 besloten. Los te releasen: ja, dit is de volledige MVP.

## Open punten
- PO op de telefoon: opent de link met de bezoekdatum in dezelfde opslag als de geïnstalleerde app? Werken de museumlinks?
- De afbeeldingen van Pissarro (493 pixels breed), Rubens (650) en Ensor (738) zijn klein; groter staan ze niet vrij en in goede kwaliteit op Commons.

Miste: een echte telefoon om op te testen; voorbeeldfoto's voor apart bordje, modern werk en onherkenbaar werk; een regel voor twee werken die allebei helemaal op één foto staan; welke adressen de omgeving moet toestaan (`www.wikidata.org`, `query.wikidata.org`, `commons.wikimedia.org`, `thumb.wikimedia.org`, `upload.wikimedia.org`); een manier om een levering bij een bestaand bezoek te voegen; dat de site van het Kröller-Müller Museum automatische verzoeken weigert; een snelle weg langs de limiet van Commons, dat bij grote leveringen vaak even weigert; een afspraak over bezoek-ID's als twee sessies tegelijk aan de collectie werken.
