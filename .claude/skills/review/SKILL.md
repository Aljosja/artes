---
name: review
description: Review van een PR tegen de delta-SRS en het besluitenlog.
---

# Review

Controleer en rapporteer per bevinding: ernst (blokkerend, belangrijk, klein), bestand:regel, probleem, voorstel en categorie.
1. Is elke eis van deze flow gebouwd, en heeft elk scenario een test?
2. Staat er gedrag in de code dat niet in de delta-SRS of besluiten.md staat?
3. Kan deze PR los live zonder schade (kapotte tussenstand)?
4. Randgevallen zonder test; woorden die afwijken van de begrippenlijst.

Schrijf het resultaat naar docs/features/<feature>/review-<nn>.md. Verzin geen bevindingen.
