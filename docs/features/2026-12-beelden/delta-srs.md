# Delta-SRS: Beelden

Overgedragen op: december 2026. Actueel is [docs/domein/srs.md](../../domein/srs.md); dit bestand is geschiedenis.

Variant en regel gekozen door de PO na het prototype.

Een beeld is ruimtelijk en hoort niet op een schildersezel. De app zet het op een sokkel in dezelfde zaal. Aanleiding: beelden zoals in de Vaticaanse Musea, vaak heel oud en zonder bekende maker. Verandert alleen wat hieronder staat; de rest van [de SRS](../../domein/srs.md) blijft gelden. Nummers beginnen bij 801 en B-080.

Prototype: https://claude.ai/artifact/Pq8eixm4rXzQKQPbq1Utod. De prototypecode wordt niet gebruikt voor de app.

## Wat verandert er

- **E-301:** geldt voor schilderijen en ander plat werk. Voor beelden geldt E-801.
- **E-303, E-701 en E-702:** gelden ook voor een beeld op een sokkel of aan de wand; lees daar “ezel” als “sokkel” of “wand”.
- **E-107:** ongewijzigd, maar de controle liet CC BY-SA en CC BY-NC zonder versienummer door. Dat is hersteld (S-810).
- **E-110:** wordt aangevuld door E-808.
- **E-113:** wordt verruimd door E-804.
- **E-108:** de bronvermelding zegt ook of de achtergrond is weggehaald (E-803).

## Eisen

| ID | Eis | Prioriteit |
| --- | --- | --- |
| E-801 | Een beeld staat in de viewer uitgeknipt op een geschilderde sokkel. Een buste krijgt een hogere sokkel. | Must |
| E-802 | Is er van een beeld geen uitsnede, of laadt die niet, dan hangt de hele afbeelding ingelijst aan de wand. Een beeld zonder afbeelding hangt er als vlak met titel en kunstenaar. | Must |
| E-803 | Op volledig scherm en in de galerij toont de app de hele afbeelding van een beeld, met achtergrond. Info meldt dat voor de sokkel de achtergrond is weggehaald. | Must |
| E-804 | Een eigen opname mag ook als het werk van vóór 1800 is en niet bekend is wanneer de kunstenaar overleed. | Must |
| E-805 | Claude legt vast of een werk een beeld is, uit Wikidata of door zelf te kijken, en knipt een beeld uit. Claude bekijkt elke uitsnede; lukt het niet netjes, dan komt er geen. | Must |
| E-806 | Dateringen vóór het begin van de jaartelling en dateringen op een eeuw staan leesbaar in de app, zoals “40 v.Chr.” en “2e eeuw”. | Must |
| E-807 | Een eigen opname van een beeld is bijgesneden en toont geen herkenbare bezoekers. | Must |
| E-808 | Oud werk (vóór 1800) met een eigen opname, waarvan bordje en bron geen kunstenaar noemen, is bevestigd als ze overeenkomen op titel of inventarisnummer. | Must |

## Scenario’s

| ID | Gegeven | Als | Dan |
| --- | --- | --- | --- |
| S-801 (E-801) | Een beeld met uitsnede | De PO erop tikt | Staat het zonder achtergrond op een sokkel, met de voet op de bovenkant, en is er geen ezel |
| S-802 (E-801) | Een buste en een staand beeld | De PO ze na elkaar opent | Staat de buste op een hogere sokkel |
| S-803 (E-802) | Een beeld zonder uitsnede | De PO het opent | Hangt de hele afbeelding aan de wand |
| S-804 (E-802) | Een beeld met uitsnede die niet te laden is, bijvoorbeeld zonder internet | De PO het opent | Hangt de afbeelding aan de wand, zonder foutmelding over de uitsnede |
| S-805 (E-803) | Een beeld op de sokkel | De PO erop tikt, en daarna op de terugknop drukt | Vult de hele afbeelding het scherm, en staat het beeld daarna weer op de sokkel |
| S-806 (E-801, E-701) | Een schilderij en een beeld naast elkaar in de galerij | De PO van het een naar het ander swipet en sluit | Staat elk werk op zijn eigen plek: ezel of sokkel, en daarna de galerij |
| S-807 (E-804) | Een eigen opname van een beeld uit de 1e eeuw, zonder bekende kunstenaar | Claude het verwerkt | Komt de eigen opname in de app |
| S-808 (E-804) | Een eigen opname van een werk uit 1850 of zonder datering, zonder bekende kunstenaar | Claude het verwerkt | Komt er geen afbeelding |
| S-809 (E-805) | Een foto van een beeld met rommel in de achtergrond | Claude het uitknipt | Blijft alleen het beeld over, met de plek van de voet erbij |
| S-810 (E-107) | Een vrije afbeelding met CC BY-SA of CC BY-NC zonder versienummer | Claude die beoordeelt | Wordt die geweigerd |
| S-811 (E-806) | Een beeld uit 40 v.Chr. en een uit de 2e eeuw | De PO de galerij, info en Vraag aan Claude bekijkt | Staan de dateringen er leesbaar, zonder minteken |
| S-812 (E-803) | Een beeld met uitsnede | De PO info opent | Staat bij de bron dat de achtergrond is weggehaald |
| S-813 (E-808) | Een eigen opname van een beeld uit de 1e eeuw, zonder kunstenaar op bordje en in de bron | Claude het verwerkt en titel of inventarisnummer overeenkomt | Is de status bevestigd; komt geen van beide overeen, dan nakijken |
