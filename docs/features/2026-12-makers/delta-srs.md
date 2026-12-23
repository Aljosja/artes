# Delta-SRS: Meer makers per werk

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Gebouwd op verzoek van de PO in de chat, zonder aparte afstemronde.

Een werk kan door meer kunstenaars samen zijn gemaakt, zoals de Laocoöngroep. De app toonde er één, en welke dat was hing van het toeval af. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Nummers beginnen bij 921 en B-086.

## Wat verandert er

- **E-110 en E-808:** bordje en bron komen overeen op kunstenaar als één van de makers klopt.
- **E-113 en E-804:** de regel voor een eigen opname geldt voor alle makers samen (E-922).
- **E-502:** zoeken vindt een werk op elke maker.

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-921 | Heeft een werk meer makers, dan staan ze allemaal in de viewer, bij info, bij een werk zonder afbeelding en in Vraag aan Claude, in een vaste volgorde. Info toont per maker de levensjaren die bekend zijn. | Must |
| E-922 | Een eigen opname van een werk met meer makers mag alleen als iedereen meer dan 70 jaar geleden is overleden. Is dat van iemand niet bekend, dan moet het werk van vóór 1800 zijn. | Must |
| E-923 | Corrigeren van de kunstenaar gaat over alle makers samen, als één tekst. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-921 (E-921) | Een werk met drie makers | De PO het opent, info bekijkt en op één van de makers zoekt | Staan er drie namen, en wordt het werk gevonden |
| S-922 (E-922) | Een eigen opname van een werk uit 1920 met twee makers, waarvan één in 1990 overleed | Claude het verwerkt | Komt er geen afbeelding |
| S-923 (E-923) | Een werk met drie makers | De PO de kunstenaar corrigeert naar één naam | Staat alleen die naam er nog |
| S-924 (E-921) | Een bordje dat één van de makers noemt | Claude het verwerkt | Is de status bevestigd en staan alle makers uit de bron erbij |
