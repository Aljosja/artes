# Voortgang: MVP Mijn Museum

Kort houden: maximaal ~15 regels per PR, overschrijven in plaats van aanvullen. De geschiedenis staat in git.

## Stand
De hele MVP (F1 t/m F5) staat op `main` en online: https://aljosja.github.io/artes/. Volgende stap: test door de PO op de telefoon, B-041 en B-042 beslissen, daarna feature-overdragen.

## PR's
### F1 Foto's verwerken
- Branch: `claude/f1-fotos-verwerken`. Review: `review-01.md`.
- Eisen: E-101 t/m E-122. Scenario's: S-101 t/m S-127.
- Zes werken verwerkt, alle zes bevestigd. Los te releasen: ja, nog niets zichtbaar.

### F2 Galerij
- Branch: `claude/f2-galerij`. Review: `review-02.md`.
- Eisen: E-201 t/m E-210. Scenario's: S-201 t/m S-214 (S-211 in F3).
- Bevat de publicatie op GitHub Pages. Los te releasen: ja, nadat de PO Pages op "GitHub Actions" zet.

### F3 Werk bekijken
- Branch: `claude/f3-werk-bekijken`. Review: `review-03.md`.
- Eisen: E-301 t/m E-313. Scenario's: S-301 t/m S-317 (S-313 in F4, S-315 door de PO).
- Los te releasen: ja.

### F4 Persoonlijk en installeren
- Branch: `claude/f4-persoonlijk`. Review: `review-04.md`.
- Eisen: E-401 t/m E-405. Scenario's: S-401 t/m S-410.
- B-041 voorgelegd. Los te releasen: ja.

### F5 Snel zoeken
- Branch: `claude/f5-snel-zoeken`. Review: `review-05.md`.
- Eisen: E-501 t/m E-505. Scenario's: S-501 t/m S-505.
- B-042 voorgelegd. Los te releasen: ja, dit is de volledige MVP.

## Open punten
- PO op de telefoon: opent de link met de bezoekdatum in dezelfde opslag als de geïnstalleerde app? Voelt het soepel (S-315)? Werken de museumlinks?
- De tests hebben op GitHub nog nooit gedraaid (bij de vijf PR's startte er niets), alleen in de omgeving van Claude.

Miste: een echte telefoon om op te testen; voorbeeldfoto's voor bruikleen, apart bordje, modern werk en onherkenbaar werk; welke datum geldt als een back-up afwijkt; of zoeken binnen het filter werkt.
