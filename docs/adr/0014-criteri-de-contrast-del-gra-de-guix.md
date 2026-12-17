# ADR-0014 — Criteri de contrast del gra de guix del titular

- **Estat:** Acceptat
- **Data:** 2026-12-12
- **Relació:** substitueix en part l'[ADR-0013](0013-tipografia-de-pinzell-del-titular.md).
  Substitueix la condició que el gra de guix no pot fer baixar el contrast
  per sota de l'AA en cap punt. La resta de l'ADR-0013 continua vigent: la
  font, el seu ús restringit i el text real.

## Motiu

L'ADR-0013 va afegir un gra de guix al titular de la portada i exigia que
no fes baixar el contrast per sota de l'AA. Amb aquest criteri, el text
s'havia de mantenir en tots els punts a una opacitat mínima. El cas límit és
l'`acento` del tema `papel` sobre la textura de paper, que demana com a
mínim ~0,67 per arribar al 3:1 del text gran. Amb aquesta opacitat, el gra
només enfosqueix o aclareix una mica la lletra.

A la maqueta ([visió](../projecte/visio.md) §6), el lema és guix gastat: la
lletra desapareix a trossos. Aquest efecte és una de les peces que més
transmeten la identitat Heritage Racing + Carbonet, i l'usuari l'ha triat
després de comparar les dues versions amb captures.

## Decisió

- El gra té una variant per tema, amb la mateixa geometria de forats:
  - al tema `carbon`, els forats són **totalment transparents**
    (`opacidadHuecos: 0`): allà el text no es veu, i el contrast és 1:1;
  - al tema `papel`, els forats deixen el text a mitja opacitat (0,5): la
    lletra es veu gastada però sencera, perquè sobre fons clar el gra buit
    la feia semblar esquinçada.
- El contrast del text amb gra es mesura amb el **color mitjà** de la
  lletra: el color del text barrejat amb el fons a l'opacitat mitjana
  `1 − cobertura × (1 − opacitatForats)`.
  - Amb aquest color mitjà, les parelles de `PAREJAS_CON_GRANO` han de
    arribar al 3:1 del text gran, i `on-background` al 4,5:1. Es comprova
    sobre el fons pla i sobre el pitjor punt de la textura.
  - La cobertura dels forats no és un número declarat de confiança: un test
    la mesura a partir de la geometria del SVG, amb la regla `evenodd`
    com la pinta el navegador. També comprova que el mosaic no té costures.
- **Condicions per fer servir el gra** (totes obligatòries):
  - només en text gran (≥ 24 px) i decoratiu redundant: el text real és al
    DOM, amb el mateix nom accessible, i el missatge no depèn de llegir cada
    lletra;
  - mai a un element que rebi el focus;
  - la màscara desapareix amb `forced-colors` i amb
    `prefers-contrast: more`. Qui necessita més contrast veu la lletra
    sencera;
  - de moment, només al titular de la portada.
- El traç de pinzell de sota el lema queda dins de la màscara i també surt
  gastat.
- Els SVG (un per tema) els genera `frontend/scripts/generar-grano-tiza.mjs`,
  de manera determinista, amb un límit de 8 kB cadascun.

## Alternatives considerades

- **Mantenir el criteri del pitjor punt** (opacitat mínima de 0,67): compleix
  l'AA de text gran en tots els punts, però l'efecte de guix queda massa
  suau respecte de la maqueta.
- **Gra més profund només al text blanc o negre:** «50 anys» i «per la
  moto» aguanten fins a ~0,50 al pitjor punt, però «de passió» en vermell
  quedaria amb molt menys efecte que la resta.
- **Una imatge del titular:** ja es va descartar a l'ADR-0013 perquè el text
  deixa de ser text.

## Conseqüències

- (+) El titular s'acosta a la maqueta i continua sent text real,
  traduïble i amb el focus a l'`h1`.
- (+) Un test lliga la cobertura real del SVG amb el contrast: un gra més
  generós que no compleixi el criteri falla al CI.
- (−) **No és el criteri estricte de les WCAG:** als forats, el text té una
  ràtio d'1:1 al tema `carbon`, i per sota de l'AA al tema `papel`. S'accepta només per la decoració de text gran d'aquest
  titular, i no s'ha d'estendre a cap altre text sense un ADR nou.
- (−) Al tema `carbon`, la lletra de pinzell fina queda força trossejada. Qualsevol canvi del
  gra s'ha de validar visualment, a part dels tests.
- (−) El límit de 8 kB del SVG fa que el gra sigui més gruixut que el de la
  maqueta.
