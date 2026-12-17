# Arxiu històric (patrimoni)

Contracte de dades de l'arxiu històric del frontend: tipus, repositori i
dades de demostració. Les pàgines de la història (cronologia, fitxa i
col·leccions) en depenen; mai no depenen d'on surten les dades.

## Fitxers

| Fitxer                       | Contingut                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `tipos.ts`                   | Entitats (`Acontecimiento`, `Persona`, `Lugar`, `Fuente`, `Coleccion`, `ElementoMultimedia`) i llistes tancades. |
| `fechas.ts`                  | Dates amb precisió: validesa, dècada i ordre cronològic.                                                         |
| `slugs.ts`                   | Format dels slugs i segments reservats de `/historia/<segment>`.                                                 |
| `repositorio.ts`             | Interfície `RepositorioPatrimonio`, resultats discriminats i vistes (resums, fitxa, col·lecció).                 |
| `inyeccion.ts`               | `CLAVE_REPOSITORIO_PATRIMONIO` i `usarRepositorioPatrimonio()`.                                                  |
| `etiquetas.ts`               | Claus de traducció dels tipus, dels estats d'autenticitat, del "pendent de documentar" i de l'any.               |
| `enlaces.ts`                 | Adreces de les pàgines de l'arxiu (`rutaFichaAcontecimiento`): l'únic lloc on es construeixen.                   |
| `demo/repositorioMemoria.ts` | Repositori sobre dades en memòria (base de la demostració i dels repositoris falsos dels tests).                 |
| `demo/repositorioDemo.ts`    | Implementació de demostració: llegeix `demo/datos/*.json` amb `import()` diferit.                                |
| `demo/datos/`                | Dades `[DEMO]` en JSON.                                                                                          |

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
- Als tests, `montarConConectores` i `montarAplicacion` accepten
  `repositorioPatrimonio`; els repositoris falsos són a
  `tests/utilidades/patrimonio.ts`.
- A M2 s'hi afegirà la implementació que crida l'API (amb
  `compartido/api/cliente.ts`), i `main.ts` la proveirà en lloc de la de
  demostració.
