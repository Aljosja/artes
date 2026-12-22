# Voortgang: Beelden

## Stand
Gebouwd, wacht op akkoord van de PO. Open vragen: B-082 en B-083. Na de merge: overdragen naar `docs/domein/srs.md`.

## PR's
- Branch: `claude/beelden`. Review: `review-01.md`.
- Eisen: E-801 t/m E-807. Scenario's: S-801 t/m S-812, allemaal met test.
- Vier beelden in de collectie: twee gezien in het Rijksmuseum, twee in de Galleria dell'Accademia. Alle vier staan op de sokkel.

## Bekend
- Een werk heeft één kunstenaar in de app. Bij de Laocoöngroep noemt Wikidata er drie; de app toont er één.
- Het model om uit te knippen is groot en staat niet in `package.json`. De skill verwerk-levering en de foutmelding zeggen hoe het erbij komt.
- De Sabijnse maagdenroof (model) staat op nakijken: geen bordje en geen vrije afbeelding. De bronnen noemen 1579-1580 of 1582; de app zegt ca. 1580.
- Naar vrije foto's van de Perseus en het model is op Wikimedia Commons nog niet goed gezocht, want Commons weigerde de zoekopdrachten (429). Nu staan er eigen opnames.
- Bij het uitknippen valt soms het voetstuk weg. Met `--erbij` wijs je het aan.

Miste: wat er met beelden moet gebeuren. De begrippenlijst noemde een beeld wel als werk, maar de viewer ging alleen over schilderijen.
