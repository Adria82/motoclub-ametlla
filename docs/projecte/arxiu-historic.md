# Arxiu històric

L'arxiu històric és el cor de la plataforma ([visió](visio.md) §4). No és
una col·lecció d'articles, sinó un conjunt d'entitats relacionades
([arquitectura](arquitectura.md) §6) que reutilitzen la cronologia, les
fitxes d'esdeveniment i les col·leccions temàtiques.

Aquesta pàgina descriu el contracte de dades que fa servir el frontend. A
M1 les dades surten de fitxers de demostració; a M2 sortiran de l'API del
mòdul `patrimonio_historico` amb la mateixa forma, i les pàgines no
canviaran.

- **Codi:** `frontend/src/areas/publica/patrimonio/`. Detall per a
  desenvolupadors al seu `README.md`.
- **Dades de demostració:** `frontend/src/areas/publica/patrimonio/demo/datos/`.

## Entitats

Els camps opcionals porten `?`. **Un camp absent vol dir «pendent de
documentar»**: les pàgines ho han de mostrar així, mai com un camp buit.
L'única excepció és `destacado`, que no és una dada històrica sinó una
marca editorial: absent vol dir que l'esdeveniment no és destacat.
Totes les entitats tenen un `id` estable i un `slug` per a les adreces.

| Entitat | Camps |
|---|---|
| `Acontecimiento` | `titulo`, `tipo`, `fecha`, `resumen?`, `relato?` (text pla, paràgrafs separats per una línia en blanc), `lugarId?`, `protagonistaIds`, `multimediaIds`, `fuenteIds`, `destacado?` (es mostra a la pàgina d'inici) |
| `Persona` | `nombre`, `descripcion?` (paper o relació amb el club) |
| `Lugar` | `nombre`, `descripcion?` |
| `Fuente` | `titulo`, `descripcion?`, `referencia?` (on es pot consultar), `fecha?` |
| `Coleccion` | `nombre`, `descripcion?`, `acontecimientoIds`, `multimediaIds` |
| `ElementoMultimedia` | `titulo`, `tipo`, `textoAlternativo` (obligatori), `descripcion?`, `fecha?`, `autenticidad`, `procedencia`, `derechos`, `archivo` (`url`, `ancho`, `alto`) |

Llistes tancades (les etiquetes visibles són a i18n):

- **Tipus d'esdeveniment:** `competicion`, `actividadSocial`,
  `concentracion`, `hito`.
- **Tipus de multimèdia:** `fotografia`, `cartel`, `recortePrensa`,
  `documento`. De moment només imatges: el vídeo, l'àudio i els testimonis
  enregistrats ampliaran el tipus quan arribin.

### Dates històriques

Moltes dates de l'arxiu són incompletes («1979», «cap al 1980»). Per això
una `FechaHistorica` té:

- `anio`, obligatori;
- `mes` (1–12) i `dia`, opcionals; no hi pot haver dia sense mes, i el dia
  ha de ser vàlid per al mes (amb els anys de traspàs);
- `aproximada`, que indica que la data no és segura.

Una data no es mostra mai amb més precisió de la que té:

- On només es mostra l'any (la selecció de la pàgina d'inici), la clau surt
  de `claveAnioHistorico` (`etiquetas.ts`): «1984», o «cap al 1977» si és
  aproximada.
- La data completa (la fitxa) la formata `textoFechaHistorica`
  (`formatoFechas.ts`) amb `Intl` en l'idioma actiu i en UTC: «1984», «abril
  de 1984» o «12 d'abril de 1984», segons la precisió. Si és aproximada:
  «cap al 1977» quan només té l'any, i «abril de 1982 (data aproximada)»
  quan té mes.
- Una data exacta porta `<time datetime>` amb la seva precisió (`AAAA`,
  `AAAA-MM` o `AAAA-MM-DD`). Una data aproximada no en porta, perquè no
  transmeti a les màquines una precisió que no té.

## Relacions

- Totes les relacions van per identificador.
- Un esdeveniment referencia el lloc, els protagonistes, el multimèdia i
  les fonts. L'ordre de cada llista és l'ordre de presentació.
- **La pertinença a una col·lecció només es desa a la col·lecció**, que pot
  contenir esdeveniments i elements multimèdia. Un mateix esdeveniment o
  element pot ser a diverses col·leccions sense duplicar-se.
- La imatge principal d'un esdeveniment i la portada d'una col·lecció són
  el primer element de la seva llista `multimediaIds`.

## Autenticitat, procedència i drets

Els originals històrics es conserven sense alteracions destructives i les
recreacions artístiques s'han de diferenciar del material autèntic
([visió](visio.md) §5.3).

| Autenticitat | Significat |
|---|---|
| `autentico` | Original històric verificat |
| `recreacion` | Il·lustració o recreació artística. **Mai** es pot presentar com a material d'època |
| `sinVerificar` | Autenticitat no comprovada (p. ex. una aportació pendent de revisar) |

La procedència i els drets d'ús tenen sempre un estat explícit, mai un camp
buit:

- **Procedència:** `documentada` (amb una descripció i, opcionalment,
  l'autoria) o `pendiente`.
- **Drets d'ús:** `documentados` (amb una descripció) o `pendiente`.

## Cronologia

- L'ordre és per any, mes i dia. Dins del mateix any, la data sense mes va
  primer, i dins del mateix mes, la que no té dia. `aproximada` no afecta
  l'ordre. Amb la mateixa data, es desempata pel slug.
- Una dècada es representa pel seu primer any (1980 = anys 80).
- L'esdeveniment anterior i el següent d'una fitxa es calculen sobre tota
  la cronologia, sense tenir en compte els filtres.

### Pàgina de la cronologia

Adreça `/historia` (ruta `historia`, pàgina `PaginaCronologia.vue`). Les
dades surten de `listarDecadas({ tipos })` i `listarAcontecimientos`, mai
del component.

**L'estat és a l'adreça**, perquè es pugui compartir i el botó enrere el
respecti:

```text
/historia?decada=1980&tipo=competicion&tipo=hito#anio-1984
```

- `decada`: el primer any d'una dècada (acabat en 0) o exactament `todas`.
  - Amb un any, es mostra només aquella dècada.
  - Amb `todas` («Totes», la primera entrada de la tira), es mostren
    totes les dècades amb resultats, en ordre. `todas` és un valor de
    l'adreça i de la pàgina: mai arriba al repositori, que només filtra
    per dècades numèriques.
  - Sense `decada`, es mostra la primera dècada amb resultats i l'adreça
    no es reescriu.
- `tipo`: es pot repetir, i els tipus es combinen. Sense cap `tipo`, es
  mostren tots.
- Ancoratges:
  - `#anio-AAAA`: la marca d'un any;
  - `#acontecimiento-<slug>`: la targeta d'un esdeveniment.
- Els paràmetres invàlids o desconeguts es descarten i l'adreça es
  normalitza amb `replace`.
- Canviar de dècada o de filtre afegeix una entrada a l'historial
  (`push`) i no desplaça la finestra.
- Canviar un filtre conserva la dècada (o `todas`) si encara té resultats.
- El selector de dècades només mostra les dècades amb resultats per als
  filtres. Si la dècada demanada no en té, es mostra «sense resultats».

**Tornar de la fitxa.**

- **Botó enrere:** l'adreça conserva la dècada i els filtres. La posició es
  restaura quan les dades ja s'han pintat (desplaçament diferit; vegeu
  [Disseny](disseny.md#cronologia)).
- **Migues de la fitxa:** en obrir una fitxa des de la cronologia, la
  consulta de la cronologia viatja a l'estat de l'historial, i anterior i
  següent la conserven. «La nostra història» porta a:
  - `todas`, si l'origen era «Totes»;
  - si no, la dècada de l'esdeveniment;
  - en tots dos casos, amb els filtres d'origen si l'esdeveniment hi
    encaixa, i ancorada a la seva targeta, que rep el focus.

  Sense estat (entrada directa o pestanya nova), porta a la dècada de
  l'esdeveniment, sense filtres. L'estat de l'historial es valida igual que
  l'adreça.

## Slugs

- Minúscules ASCII, xifres i guions simples
  (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), únics per tipus d'entitat.
- Cap slug d'esdeveniment no pot coincidir amb un segment reservat de
  `/historia/<segment>` (ara, `colecciones`). Si s'afegeix una ruta nova
  sota `/historia/`, cal afegir-ne el segment a `SEGMENTOS_RESERVADOS_HISTORIA`.
- Les adreces de les pàgines de l'arxiu només es construeixen a
  `patrimonio/enlaces.ts`, amb el slug codificat:
  - `rutaCronologia({ decada, tipos, ancla })`: `/historia` amb la consulta
    canònica (vegeu [Pàgina de la cronologia](#pagina-de-la-cronologia)).
    La consulta també només es llegeix aquí (`leerConsultaCronologia`);
  - `rutaFichaAcontecimiento(slug)`: `/historia/<slug>`;
  - `rutaColecciones()`: `/historia/colecciones`;
  - `rutaColeccion(slug)`: `/historia/colecciones/<slug>`.
- Les rutes `historia/colecciones` i `historia/colecciones/:slug` són
  estàtiques i més específiques que `historia/:slug`: Vue Router les prova
  abans (ho comprova `tests/router.spec.ts`).

## Fitxa d'esdeveniment

Adreça `/historia/<slug>` (ruta `ficha-acontecimiento`, pàgina
`PaginaFichaAcontecimiento.vue`, components a
`areas/publica/componentes/archivo/`). Les dades surten de
`obtenerAcontecimiento(slug)`.

**Estats.**

- *Carregant*: missatge a la regió d'estat (`role="status"`).
- *Sense connexió*: missatge i botó «Torna-ho a provar».
- *No trobat*: la fitxa mostra la pàgina «no trobada» de l'aplicació sense
  canviar l'adreça. Un slug amb format invàlid o un segment reservat
  (`colecciones`) es tracta igual, sense consultar el repositori.
- *Contingut*: les seccions de sota.

**Contingut.**

- **Ruta de migues:** «Inici › La nostra història › <títol>», abans de
  l'`h1`. Mentre carrega o sense connexió, l'últim element és el títol
  genèric «Fitxa d'esdeveniment»; a no trobat, no es mostra. «La nostra
  història» torna a la cronologia tal com s'havia deixat (vegeu
  [Pàgina de la cronologia](#pagina-de-la-cronologia)).
- **Capçalera:** títol (l'únic `h1`), tipus, data completa i lloc.
- **Relat:** text pla, un paràgraf per bloc separat per una línia en blanc.
  Mai no s'interpreta com a HTML.
- **Lloc i protagonistes**, amb la seva descripció.
- **Fotografies i documents:**
  - la **imatge principal** (el primer element multimèdia, sigui quin sigui
    el seu tipus, la mateixa que la de les targetes) va al començament, més
    gran, i no es repeteix a les llistes de sota;
  - la resta, en dos blocs: **fotografies**, i **documents** (cartells,
    retalls de premsa i documents). Un bloc buit no es mostra; si
    l'esdeveniment no té cap element, «pendent de documentar».
- **Fonts**, amb descripció, referència i data.
- **Col·leccions** a les quals pertany l'esdeveniment, enllaçades. Si no en
  té cap, un missatge editorial («encara no forma part de cap col·lecció»),
  no «pendent de documentar». Al final de la secció, sempre, l'enllaç
  «Totes les col·leccions».
- **Anterior i següent** de la cronologia, amb l'any i el títol. Al primer i
  a l'últim esdeveniment no es mostra l'enllaç que no existeix.

**Cada element multimèdia** mostra el títol, el tipus, la data (si en té),
l'autenticitat, la procedència (amb l'autoria) i els drets d'ús. Si la
procedència és pendent, l'autoria no es mostra a part.

**Autenticitat a la pantalla.**

- L'etiqueta d'autenticitat és sempre **text visible**, a la miniatura i al
  visor, i forma part del nom accessible del botó que obre l'element. La
  icona i la vora en són només un reforç:
  - `recreacion`: etiqueta plena amb el color d'accent i un marc discontinu
    al voltant de la imatge;
  - `sinVerificar`: vora puntejada;
  - `autentico`: vora contínua.
- Una recreació o un element sense verificar mai no mostren cap text
  d'«autèntic» (ho comproven tests).

**Visor.** Cada miniatura és un botó que obre un diàleg amb la imatge
ampliada i les seves dades. Es recorre amb els botons o amb les fletxes del
teclat, en el mateix ordre que a la pàgina (principal, fotografies i
documents) i de manera circular, amb la posició «n de m». Es tanca amb Esc,
amb el botó «Tanca» o clicant fora, i el focus torna a la miniatura.

**Camps absents.** Qualsevol camp absent (relat, lloc, descripcions,
protagonistes, fonts, multimèdia, procedència, autoria o drets) mostra
«Pendent de documentar», mai un camp buit (test).

**Drets pendents.** Mentre la junta no decideixi si es pot publicar material
amb drets pendents (TD-037), aquests elements es mostren amb «Drets d'ús:
pendent de documentar» visible.

**Títol i accessibilitat.** La pestanya mostra el títol de l'esdeveniment.
L'anunci del canvi de pàgina i el focus a l'`h1` esperen que arribin les
dades (títol dinàmic; vegeu [disseny](disseny.md)).

## Col·leccions

El patrimoni també es descobreix per col·leccions temàtiques
([visió](visio.md) §4.2). La pertinença només es desa a la col·lecció
(vegeu [Relacions](#relacions)): un esdeveniment que és a dues col·leccions
apareix a totes dues pàgines i és la mateixa entitat (ho comprova un test).

**Accessos.** El botó «Explora les col·leccions» de la cronologia i l'enllaç
«Totes les col·leccions» de la fitxa porten a la llista. Les col·leccions
d'una fitxa hi enllacen directament.

### Llista de col·leccions

Adreça `/historia/colecciones` (ruta `colecciones`, pàgina
`PaginaColecciones.vue`). Les dades surten de `listarColecciones()`, en
l'ordre del repositori.

- Ruta de migues «Inici › La nostra història › Col·leccions».
- Una targeta per col·lecció (`TarjetaColeccion`): portada (el primer element
  multimèdia, amb la seva autenticitat) o un marcador decoratiu, nom
  enllaçat i descripció o «pendent de documentar». No mostra comptadors.
- Estats: carregant, sense connexió (amb «Torna-ho a provar») i cap
  col·lecció, a la regió d'estat.

### Pàgina d'una col·lecció

Adreça `/historia/colecciones/<slug>` (ruta `coleccion`, pàgina
`PaginaColeccion.vue`). Les dades surten de `obtenerColeccion(slug)`.

- **Estats:** els de la fitxa (carregant, sense connexió, no trobat i
  contingut). Un slug amb format invàlid o una col·lecció inexistent mostren
  la pàgina «no trobada» sense canviar l'adreça; un slug invàlid, sense
  consultar el repositori.
- **Ruta de migues:** «Inici › La nostra història › Col·leccions › <nom>».
  Mentre carrega o sense connexió, l'últim element és el genèric
  «Col·lecció»; a no trobat, no es mostra.
- **Capçalera:** el nom (l'únic `h1`) i la descripció, o «pendent de
  documentar».
- **Esdeveniments**, en ordre cronològic, amb la targeta de la cronologia
  (`TarjetaAcontecimiento`), enllaçats a la fitxa.
- **Fotografies i documents:** una sola galeria, en l'ordre de la col·lecció
  (l'ordre de presentació el decideix qui prepara la col·lecció), amb el
  visor de la fitxa, que la recorre en el mateix ordre.
- Una secció buida no es mostra. Si la col·lecció no té ni esdeveniments ni
  elements, un missatge editorial («Aquesta col·lecció encara no té
  contingut»), no «pendent de documentar».
- La pestanya mostra el nom de la col·lecció (títol dinàmic). En tornar
  enrere des d'una fitxa, la posició es restaura quan les dades ja s'han
  pintat (desplaçament diferit).
- La fitxa oberta des d'una col·lecció conserva les seves migues habituals
  («Inici › La nostra història › <títol>»); el botó enrere torna a la
  col·lecció.

## Repositori

Les pàgines llegeixen l'arxiu a través de la interfície
`RepositorioPatrimonio`:

| Consulta | Retorna |
|---|---|
| `listarAcontecimientos(filtro?)` | Resums en ordre cronològic, filtrats per dècada, any, tipus i destacats (combinats amb «i») |
| `listarDecadas(filtro?)` | Índex de dècades amb els seus anys, filtrable per tipus |
| `obtenerAcontecimiento(slug)` | Fitxa: l'esdeveniment amb el lloc, els protagonistes, el multimèdia, les fonts, les col·leccions i l'anterior i el següent |
| `listarColecciones()` | Resums de les col·leccions |
| `obtenerColeccion(slug)` | La col·lecció amb els seus esdeveniments (en ordre cronològic) i el seu multimèdia |

- Totes les consultes són asíncrones i **no llancen excepcions**. Retornen
  `{ tipo: 'respuesta', datos }` o `{ tipo: 'sinConexion' }`, i les
  consultes per slug també `{ tipo: 'noEncontrado' }`. És la mateixa
  convenció que el client de l'API (`compartido/api/`).
- Els resultats són de només lectura.
- La implementació es tria en un únic punt, `src/main.ts`, i les pàgines
  l'obtenen amb `usarRepositorioPatrimonio()`. Cap component no importa la
  implementació de demostració, i un test ho comprova.

## Dades de demostració

Mentre no hi hagi material històric verificat i amb drets, el prototip fa
servir dades `[DEMO]`:

- Totes les entitats porten `[DEMO]` al nom principal i als textos lliures.
- Les persones i els llocs són ficticis i genèrics. Cap fet, data, lloc ni
  protagonista no es presenta com a real, i no es copia res de la maqueta.
- Les col·leccions de la visió §4.2 hi apareixen pel nom, amb contingut
  `[DEMO]`. Les que corresponen a activitats reals del club (Trial Indoor,
  Pujada a Sant Bartomeu i Motocicletes clàssiques) no contenen cap
  esdeveniment ni element amb data, perquè no se'ls atribueixi cap edició
  inventada.
- Cada col·lecció té una descripció `[DEMO]` pròpia que només n'explica el
  tema, sense dates, persones, llocs ni fets. «Testimonis i records» no en
  té a propòsit, perquè es vegi el cas «pendent de documentar».
- La imatge principal d'un esdeveniment no té data o té la mateixa data
  que l'esdeveniment.
- Cap element de la demostració no és `autentico`: cap material públic
  s'afirma autèntic fins que hi hagi material real verificat. L'estat
  `autentico` es prova amb repositoris falsos als tests.
- Les imatges són marcadors de posició propis del tema
  (`compartido/tema/recursos/marcador-*.svg`), sense aparença de material
  d'època, excepte les del contingut il·lustratiu (vegeu més avall).
- Els JSON es carreguen a demanda i no pesen a la càrrega inicial.
- Cinc esdeveniments són `destacado`, un per dècada, perquè la pàgina
  d'inici en mostri una selecció. Cap no coincideix amb les dates de la
  maqueta.

### Contingut il·lustratiu dels destacats

Per poder valorar el disseny amb un contingut que sembli real (ADR-0015),
els cinc esdeveniments destacats i les persones, els llocs, les fonts i els
elements multimèdia que referencien són una excepció a les regles
anteriors:

- Tenen textos inventats però versemblants, sense `[DEMO]`, i il·lustracions
  SVG pròpies (`demo/ilustraciones/`) en lloc dels marcadors de posició.
- Les persones i els llocs són inventats. Els textos no fan servir noms de
  persones, empreses o marques reals, ni els noms de les activitats reals
  del club.
- Cap element no és `autentico`, i les recreacions continuen marcades com a
  tals.
- La llista d'identificadors és tancada i és en un sol lloc,
  `IDS_CONTENIDO_ILUSTRATIVO`. Els tests exigeixen que coincideixi
  exactament amb els destacats i les seves referències.
- S'ha de substituir per material real verificat abans de publicar
  (TD-053).

Els tests de `frontend/tests/areas/publica/patrimonio/` comproven la marca
`[DEMO]` fora de la llista il·lustrativa, que totes les referències
existeixin, el format dels slugs i que la demostració no faci servir
`autentico`.

## Proposta de model de domini per a M2

!!! note "Esborrany"
    Proposta de partida per dissenyar el mòdul `patrimonio_historico` a M2.
    No és una decisió: les decisions es prendran amb un ADR quan es dissenyi
    la persistència (TD-011).

**Entitats.** `Acontecimiento`, `ElementoMultimedia` i `Coleccion` com a
arrels, cadascuna amb el seu repositori. `Persona`, `Lugar` i `Fuente` com a
entitats pròpies. L'`ElementoMultimedia` conserva l'original sense
alteracions, amb les seves metadades.

**Objectes valor.** `FechaHistorica` (valida la precisió i és ordenable),
`Slug`, `Autenticidad`, `Procedencia`, `DerechosUso`, `TipoAcontecimiento`,
`TipoMultimedia` i `ReferenciaArchivo` (clau d'emmagatzematge, mides i tipus
MIME).

**Invariants.**

- El slug és únic per tipus, i el d'un esdeveniment no pot ser un segment
  reservat.
- Si hi ha dia, hi ha mes, i la data és vàlida.
- Una recreació no passa mai a `autentico` per una edició.
- Una col·lecció no repeteix membres.
- Una aportació d'un soci no és pública fins que s'aprova (moderació).

**Ports.** Repositoris per arrel al domini i l'emmagatzematge d'objectes com
a port de l'aplicació. Els casos d'ús de lectura retornen les vistes de la
secció [Repositori](#repositori) com a DTO (`dataclasses`), i l'adaptador
del frontend n'ha de validar el cos rebut.

**Pendent de decidir.**

- Què passa quan s'esborra una entitat referenciada.
- Si es pot publicar un element amb drets `pendiente`, o si cal un permís
  explícit (decisió de la junta).
- El tipus de les fonts (premsa, testimoni, document, publicació).
- La paginació de les llistes.
- Les dades de persones reals, que poden ser vives o menors: consentiment,
  base legal (RGPD i LOPDGDD) i separació de les dades dels socis.
