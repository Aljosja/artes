# Voortgang: MVP Mijn Museum

Kort houden: maximaal ~15 regels per PR, overschrijven in plaats van aanvullen. De geschiedenis staat in git.

## Stand
Fase: afgestemd, akkoord van de PO op de delta-SRS. De app is nog niet gebouwd.
Vormgeving klaar: witte zaal (B-035), werk op een ezel (B-036), schilderstijl zacht (B-037). Prototype: https://claude.ai/artifact/3pcL4j4258QWbHCvW9EJGz. B-039 (terug vanuit volledig scherm) is open en alleen nodig vóór F3. Volgende stap: plan voor F1.

## PR's
Nog geen. Eén per flow, F1 t/m F5.

## Open punten
- In F2 testen of de link met de bezoekdatum dezelfde opslag gebruikt als de geïnstalleerde app.
- Eigenaar van de zes werken is op Wikidata bevestigd (Kröller-Müller).
- F1: de Wikidata-afbeeldingen van Treurende oude man en Het ravijn zijn CC BY-SA en vallen af (B-016). Bestanden in het publieke domein gevonden: "Van Gogh - Trauernder alter Mann.jpeg" en "Van Gogh - Die Schlucht "Les Peiroulets"2.jpeg". Voor Knotwilgen is "Van Gogh - Weiden bei Sonnenuntergang.jpeg" groter dan de Wikidata-afbeelding. Alle zes komen overeen met de foto's.
- F1: Commons geeft vaak een 429-fout; de wachttijd uit de Retry-After-header volgen werkt.

Miste: waar de delta-SRS tijdens het afstemmen staat (nu B-026); voorbeeldfoto's voor bruikleen, apart bordje, modern werk en onherkenbaar werk.
