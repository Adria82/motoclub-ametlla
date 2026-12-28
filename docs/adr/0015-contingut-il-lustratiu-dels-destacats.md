# ADR-0015 — Contingut il·lustratiu versemblant als destacats de l'arxiu de demostració

- **Estat:** Acceptat
- **Data:** 2026-12-28

## Motiu

Totes les dades de demostració de l'arxiu històric porten `[DEMO]` al nom i
als textos, amb textos de farciment i marcadors de posició grisos en lloc
d'imatges. Amb la fitxa d'esdeveniment acabada (#23), l'usuari no pot valorar
com es veuen les pantalles: els títols, els relats i les galeries no
s'assemblen gens al contingut que hi haurà.

## Decisió

- Els cinc esdeveniments destacats de la demostració, i totes les persones,
  els llocs, les fonts i els elements multimèdia a què fan referència, tenen
  **contingut il·lustratiu versemblant**: textos que semblen reals, sense
  `[DEMO]`, i il·lustracions SVG pròpies en lloc dels marcadors grisos.
- El contingut és **inventat**: persones, llocs i fets ficticis. No es fan
  servir noms de persones reals, empreses o marques reals, ni els noms de les
  activitats reals del club als esdeveniments.
- La llista d'identificadors il·lustratius és tancada i és en un sol lloc del
  codi de demostració. Els tests exigeixen `[DEMO]` a totes les altres
  entitats i comproven que la llista no quedi desfasada. Així, el contingut
  il·lustratiu sempre es pot localitzar.
- Es mantenen les altres garanties: cap element no s'afirma `autentico`, les
  recreacions es continuen marcant com a tals, i les dades només viuen a la
  implementació de demostració del frontend, que no fa servir l'API.
- L'usuari revisarà, modificarà o retirarà aquest contingut. S'ha de
  substituir pel material real verificat abans de publicar la web
  (TD-053).

## Alternatives considerades

- Mantenir `[DEMO]` a tot arreu: no permet valorar el disseny amb contingut.
- Contingut versemblant a totes les dades: més risc que un fet inventat passi
  per real i més feina de retirar-lo. Amb cinc destacats n'hi ha prou per
  veure la pàgina d'inici i la fitxa.
- Imatges reals o generades fora: no n'hi ha de verificades, i les generades
  amb IA ja tenen el seu propi deute (TD-047).

## Conseqüències

- (+) La pàgina d'inici i la fitxa es poden valorar amb un contingut que
  sembla real.
- (+) El contingut il·lustratiu està identificat i protegit per tests.
- (−) Una part de la demostració ja no es reconeix a simple vista com a
  inventada: no es pot ensenyar fora de l'equip sense avisar-ho.
- (−) Cal retirar-lo abans de publicar (TD-053).
