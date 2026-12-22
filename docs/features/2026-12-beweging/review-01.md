# Review Beweging

Zelf gedaan door Claude, tegen E-701 t/m E-705 en S-701 t/m S-711.

1. **Eisen en scenario's:** alles gebouwd, elk scenario heeft een test. De tests zijn vooraf geschreven en faalden waar het gedrag nieuw is.
2. **Gedrag buiten de delta-SRS:** geen. Of de app de stand van het raster onthoudt, is voorgelegd als B-071.
3. **Los live:** ja.
4. **Woorden:** volgens de begrippenlijst.

Gemeten met de echte werken op een vier keer vertraagde processor: mediaan 17 ms per beeld bij alles, swipen hoogstens 33 ms, openen hoogstens één beeld van 50 tot 67 ms.

| Ernst | Waar | Bevinding | Stand |
|---|---|---|---|
| Belangrijk | app/js/viewer.js | Een vlotte veeg op een trage telefoon bladerde soms niet als de baan nog bewoog. | Opgelost, S-707 |
| Belangrijk | app/js/viewer.js | Openen haperde 150 ms doordat de ezel pas dan werd geschilderd. | Opgelost: vooraf schilderen |
| Klein | app/css/app.css | Knijpen vergroot de galerij zelf niet meer, dus ook de tekst niet. | Hoort bij E-704; de tekst volgt de instelling van het toestel |
