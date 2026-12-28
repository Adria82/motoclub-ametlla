# Arxiu històric (patrimoni)

Contracte de dades de l'arxiu històric del frontend: tipus, repositori i
dades de demostració. Les pàgines de la història (cronologia, fitxa i
col·leccions) en depenen; mai no depenen d'on surten les dades.

## Fitxers

| Fitxer                       | Contingut                                                                                                                                                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tipos.ts`                   | Entitats (`Acontecimiento`, `Persona`, `Lugar`, `Fuente`, `Coleccion`, `ElementoMultimedia`) i llistes tancades.                                                                                                                        |
| `fechas.ts`                  | Dates amb precisió: validesa, dècada i ordre cronològic.                                                                                                                                                                                |
| `formatoFechas.ts`           | Text d'una data amb la seva precisió (`Intl`, UTC) i valor de `<time datetime>` (cap per a les aproximades).                                                                                                                            |
| `relato.ts`                  | Paràgrafs del relat (text pla separat per línies en blanc).                                                                                                                                                                             |
| `slugs.ts`                   | Format dels slugs i segments reservats de `/historia/<segment>`.                                                                                                                                                                        |
| `repositorio.ts`             | Interfície `RepositorioPatrimonio`, resultats discriminats i vistes (resums, fitxa, col·lecció).                                                                                                                                        |
| `inyeccion.ts`               | `CLAVE_REPOSITORIO_PATRIMONIO` i `usarRepositorioPatrimonio()`.                                                                                                                                                                         |
| `etiquetas.ts`               | Claus de traducció dels tipus, dels estats d'autenticitat, del "pendent de documentar", de l'any i de la data.                                                                                                                          |
| `enlaces.ts`                 | Adreces de les pàgines de l'arxiu (`rutaCronologia`, `rutaFichaAcontecimiento`, `rutaColecciones`, `rutaColeccion`) i consulta de la cronologia (lectura i validació de l'adreça i de l'estat de l'historial, ancoratges): l'únic lloc. |
| `demo/repositorioMemoria.ts` | Repositori sobre dades en memòria (base de la demostració i dels repositoris falsos dels tests).                                                                                                                                        |
| `demo/repositorioDemo.ts`    | Implementació de demostració: llegeix `demo/datos/*.json` amb `import()` diferit.                                                                                                                                                       |
| `demo/datos/`                | Dades de demostració en JSON: `[DEMO]` i contingut il·lustratiu.                                                                                                                                                                        |
| `demo/ilustraciones/`        | Il·lustracions SVG pròpies del contingut il·lustratiu (`ILUSTRACIONES`).                                                                                                                                                                |

## Convenció

- Els components obtenen el repositori amb `usarRepositorioPatrimonio()`.
  **Mai** no importen res de `demo/`: només ho fa `src/main.ts`, que és
  l'únic lloc on es tria la implementació. Ho comprova
  `tests/areas/publica/patrimonio/importaciones.spec.ts`.
- Cap consulta no llança excepcions. Retornen `{ tipo: 'respuesta', datos }`,
  `{ tipo: 'sinConexion' }` i, les consultes per slug, també
  `{ tipo: 'noEncontrado' }`. Les pàgines han de tractar tots els casos.
- Un camp opcional absent vol dir "pendent de documentar", excepte
  `destacado` (marca editorial: absent vol dir no destacat). La procedència
  i els drets tenen un estat `pendiente` explícit.
- Els enllaços a les pàgines de l'arxiu es construeixen amb `enlaces.ts`,
  mai a mà.
- Un element `recreacion` no es pot presentar mai com a material autèntic.
- Les dades de demostració porten `[DEMO]` al nom principal i als textos, i
  fan servir els marcadors de posició de `compartido/tema/recursos/`.
- Excepció: el **contingut il·lustratiu**. Els esdeveniments destacats de la
  pàgina d'inici i totes les entitats a què fan referència tenen textos
  versemblants però inventats, sense `[DEMO]`, i il·lustracions SVG pròpies
  (`demo/ilustraciones/`) que imiten fotografies, cartells i documents,
  perquè les pantalles es puguin valorar. No són fets ni material del club:
  s'han de substituir per contingut real i verificat. La llista d'entitats és
  tancada i és a un sol lloc (`IDS_CONTENIDO_ILUSTRATIVO`, a
  `demo/repositorioDemo.ts`); `datosDemo.spec.ts` comprova que existeixen,
  que no porten `[DEMO]` i que la resta sí. Les il·lustracions són SVG
  estàtics, només amb colors de la paleta i sense contingut actiu.
- Als tests, `montarConConectores` i `montarAplicacion` accepten
  `repositorioPatrimonio`; els repositoris falsos són a
  `tests/utilidades/patrimonio.ts`.
- Els components de presentació de l'arxiu (data, etiqueta d'autenticitat,
  "pendent de documentar", targetes d'esdeveniment i de col·lecció, miniatura
  i visor multimèdia) són a `areas/publica/componentes/archivo/`. Les pàgines
  són a `areas/publica/paginas/`:

  | Adreça                         | Pàgina                          | Ruta                   |
  | ------------------------------ | ------------------------------- | ---------------------- |
  | `/historia`                    | `PaginaCronologia.vue`          | `historia`             |
  | `/historia/colecciones`        | `PaginaColecciones.vue`         | `colecciones`          |
  | `/historia/colecciones/<slug>` | `PaginaColeccion.vue`           | `coleccion`            |
  | `/historia/<slug>`             | `PaginaFichaAcontecimiento.vue` | `ficha-acontecimiento` |

  Els noms de ruta són a `areas/publica/nombresRutas.ts`. Les rutes estàtiques
  de les col·leccions són més específiques que `historia/:slug`, i
  `colecciones` és un segment reservat (`slugs.ts`).

- A M2 s'hi afegirà la implementació que crida l'API (amb
  `compartido/api/cliente.ts`), i `main.ts` la proveirà en lloc de la de
  demostració.
