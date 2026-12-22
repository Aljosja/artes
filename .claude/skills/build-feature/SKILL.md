---
name: build-feature
description: Plannen of bouwen van één flow uit een delta-SRS met akkoord, test-first.
---

# Build feature

## Plannen
Lees de delta-SRS en besluiten.md. Stel PR's voor: één per flow. Noteer per PR in voortgang.md de branch, de eisen, de scenario's en of de PR los te releasen is.

## Bouwen (één flow per sessie)
1. Lees alleen CLAUDE.md, de delta-SRS-secties van deze flow, besluiten.md en voortgang.md, en de code die je nodig hebt.
2. Maak de branch op basis van de vorige PR.
3. Zet de scenario's eerst om in tests en zie ze falen.
4. Bouw in kleine increments, alles groen per commit.
5. Functionele twijfel: zet het in besluiten.md als "Voorleggen aan PO" met opties, bouw de veiligste keuze en ga door.
6. Eindig met voortgang.md bijgewerkt (inclusief "Miste:") en een PR.
