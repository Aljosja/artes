---
name: verwerk-levering
description: Museumfoto's uit de chat verwerken tot werken in Mijn Museum. Gebruik als de PO foto's geeft en vraagt ze te verwerken, of een werk wil corrigeren of verwijderen.
---

# Levering verwerken

Leidend: delta-SRS E-101 t/m E-122 en de begrippenlijst. Foto's blijven buiten de repo.

1. `npm ci` als `node_modules` ontbreekt.
2. Museum en datum komen van de PO. Ontbreekt er iets: kijk in de EXIF en vraag het anders één keer. Daarna leeg laten.
3. Bekijk elke foto. Foto's van hetzelfde werk, ook een apart bordje, zijn samen één waarneming. Andere werken op het bordje of half in beeld negeer je. Neem alleen over wat leesbaar is.
4. Zoek het werk op Wikidata, anders bij het museum. Kandidaten voor een afbeelding: `node verwerken/levering.mjs zoek <Q-nummer>`.
5. Bekijk de kandidaat naast de foto. Alleen dezelfde versie krijgt `"komtOvereen": true`.
6. Schrijf `.werk/levering.json` (staat in .gitignore) en draai `node verwerken/levering.mjs verwerk .werk/levering.json`.
7. Beelden (standbeeld, buste, reliëf): Wikidata zet `soort` meestal zelf, anders `"soort": "beeld"` in de waarneming. Eenmalig: `npm i --prefix .werk/knip @imgly/background-removal-node@1.4.5`. Knip ze uit met `node verwerken/levering.mjs uitknippen <werk-ID>`, een buste met `--buste`. Bekijk elke `data/img/<werk-ID>-los.webp`. Rommel onderaan: opnieuw met `--onder 0.93`. Voetstuk weggevallen: wijs het aan met `--erbij 'x,y x,y x,y'`, punten als delen van de afbeelding. Lukt het niet netjes, of is het een reliëf: `--weg`, dan hangt het aan de wand. Een eigen opname van een beeld toont geen herkenbare bezoekers.
8. `npm test`, bekijk de nieuwe afbeeldingen, commit `data/`. De controle houdt foto's, metadata en bezoekdatums tegen; omzeil hem nooit.
9. Geef het rapport en de link met de bezoekdatum in de chat. De datum komt nergens in de repo, ook niet in een commitbericht.
10. Zet bevestigde werken zelf online (B-043): PR per bezoek, wacht op de test op GitHub en merge. Houd werken met de status nakijken eruit en leg ze voor aan de PO.

```json
{ "geziensIn": "Naam museum", "datum": "JJJJ-MM-DD",
  "waarnemingen": [{
    "fotos": ["1", "2"],
    "bordje": { "titel": "", "taal": "nl", "kunstenaar": "", "datering": { "tekst": "", "jaar": 0 }, "techniek": "", "eigenaar": "", "inventarisnummer": "" },
    "q": "Q...", "museum": { "bron": "website van het museum", "titelNl": "", "kunstenaar": { "naam": "", "overleden": 0 }, "museumUrl": "" },
    "commons": "File:...", "komtOvereen": true, "soort": "alleen 'beeld', als Wikidata het niet weet",
    "vrij": { "url": "afbeelding van het museum", "maker": "", "licentie": "Public domain", "licentieUrl": "", "bron": "Rijksmuseum", "link": "pagina van het werk" },
    "eigen": { "foto": "/pad/buiten/de/repo.jpg", "hoeken": [[0,0],[0,0],[0,0],[0,0]] },
    "exifDatum": "JJJJ-MM-DD", "geziensIn": "alleen als deze foto afwijkt", "datum": "idem" }] }
```

Meer makers: `kunstenaar` is de eerste, de rest staat in `museum.medekunstenaars` als lijst; uit Wikidata gaat dat vanzelf. Laat weg wat niet bekend is; `bordje` is `null` als er geen bordje is. Gebruik `commons`, `vrij` (rechtstreeks van een museum) of `eigen`, nooit meer dan één. Hoeken: linksboven, rechtsboven, rechtsonder, linksonder van het werk zonder lijst.

Correctie: `node verwerken/levering.mjs corrigeer <werk-ID> '{"titel":"..."}'`, met `--lost-op` alleen als die de reden voor nakijken wegneemt.
Museum van een bezoek corrigeren (geldt voor alle werken van dat bezoek): `node verwerken/levering.mjs corrigeer-museum <bezoek-ID> 'Naam museum'`. Een andere bezoekdatum gaat via een nieuwe link in de chat.
Corrigeer altijd met deze opdrachten en niet met de hand in `collectie.json`: alleen dan gaat de correctie voor op een eerdere correctie in de app.
Afbeelding te klein of niet gelukt door een storing: `node verwerken/levering.mjs afbeelding <werk-ID>`, met erachter een ander `File:...` als dat beter is.
Verwijderen: `node verwerken/levering.mjs verwijder <werk-ID>`.
