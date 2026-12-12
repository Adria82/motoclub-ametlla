# Tema visual

Tema de Vuetify amb la identitat **Heritage Racing + Carbonet**: colors,
tipografies, icones, textures i vores. Es registra a `crearVuetify()`
(`src/plugins/vuetify.ts`). La guia visual és a `/gestion/estilo`.

## Fitxers

| Fitxer               | Contingut                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `paleta.ts`          | Colors base en hexadecimal. **Únic lloc** on s'escriuen colors (a més dels SVG de `recursos/`).                                                                          |
| `temas.ts`           | Temes `carbon` i `papel` (tokens → colors de la paleta) i parelles de contrast permeses (text i no textuals).                                                            |
| `contraste.ts`       | Luminància relativa i ràtio de contrast WCAG 2.x (funcions pures).                                                                                                       |
| `texturas.ts`        | Tinta i opacitat màxima de cada textura, fons que poden portar textura i classe de la textura de cada tema.                                                              |
| `usarTexturaTema.ts` | Composable: classe de la textura del tema actiu, per als elements que segueixen el tema (capçalera i peu).                                                               |
| `preferencia.ts`     | Lectura i escriptura validades del tema triat (`localStorage`, clau `motoclub.tema`).                                                                                    |
| `iconos.ts`          | Icones de l'aplicació (`ICONOS`), traços SVG de `@mdi/js`.                                                                                                               |
| `estilos.css`        | Tipus de lletra, tokens de tipografia, textures i vores esquinçades.                                                                                                     |
| `recursos/`          | `logo.svg` (còpia exacta de `docs/projecte/img/logo.svg`; no es modifica mai), textures, màscares de les vores i marcadors de posició de les imatges (`marcador-*.svg`). |

## Temes

- **`carbon`** (fosc) és el tema per defecte de tota l'aplicació.
- **`papel`** (clar) s'aplica a una secció amb `SeccionPapel` o
  `<v-theme-provider theme="papel" with-background>`, o a tota l'aplicació
  amb `ConmutadorTema`.
- En arrencar, `main.ts` llegeix la preferència desada
  (`leerPreferenciaTema()`). Si no n'hi ha o no és vàlida, `carbon`.

## Tokens de color

Tots dos temes tenen els mateixos tokens, cadascun amb el seu `on-*` (color
del text a sobre):

| Token                                                                         | Ús                                                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `background`, `surface`, `surface-light`, `surface-bright`, `surface-variant` | Fons i superfícies                                                                                |
| `marco`                                                                       | Marc de la web pública (capçalera i peu): igual que `background` al carbó, beix envellit al paper |
| `primary`                                                                     | Vermell del logotip (`#C8102E`), vermell de competició: botons plens i fons                       |
| `secondary`                                                                   | Crema del logotip (carbó) o blau del logotip (paper)                                              |
| `acento`                                                                      | **Text i enllaços en vermell**: vermell clar al carbó, vermell del logotip al paper               |
| `rojo-club`, `azul-club`, `crema-club`                                        | Colors del logotip com a fons de marca                                                            |
| `success`, `info`, `warning`, `error`                                         | Estats; serveixen com a text i com a fons                                                         |

Es fan servir així:

- props de Vuetify: `<v-btn color="primary">`, `<v-chip color="acento">`;
- classes: `bg-surface`, `text-acento`, `on-surface`;
- CSS: `color: rgb(var(--v-theme-acento))`,
  `border-color: rgba(var(--v-theme-on-surface), 0.2)`.

**Mai** un color escrit a mà fora d'aquesta carpeta: ho comprova
`tests/compartido/tema/coloresLiterales.spec.ts`.

## Contrast

`PAREJAS_CONTRASTE` (a `temas.ts`) llista les parelles text/fons
permeses. Un test exigeix l'AA (4,5:1) a totes, en els dos temes, també
amb el text secundari (`medium-emphasis-opacity`) i sobre la textura.
Qualsevol combinació que no hi sigui **no està permesa**. En especial:

- Al carbó, `primary` (vermell del logotip) només fa ~3:1 com a text: per
  al text vermell, `acento`. Per tant, al carbó no es fa servir
  `color="primary"` amb les variants `text`, `outlined`, `tonal` o `plain`.
- El blau del logotip mai és text sobre fons fosc (~1,2:1).

La vora dels camps (`v-text-field`, `v-select`…) té una opacitat de 0,55
(`OPACIDAD_BORDE_CAMPO`, a `estilos.css`) en lloc del 0,38 de Vuetify,
perquè arribi al 3:1 dels components (WCAG 1.4.11) als dos temes. Ho
comprova un test.

`PAREJAS_NO_TEXTO` (també a `temas.ts`) llista els elements no textuals
(barres, contorns de focus, vores) que han d'arribar al 3:1 (WCAG 1.4.11),
també sobre la textura. Per exemple, `acento` sobre `marco` hi és perquè
la barra de l'entrada activa i el focus de la capçalera pública fan 4,05:1
al paper amb la textura; per això **no** és una parella de text: al marc,
el text vermell no està permès.

El text secundari (`text-medium-emphasis`) de Vuetify sempre es pinta amb
`on-background`, sigui quin sigui el fons. Per això `on-marco` és igual que
`on-background` als dos temes (ho comprova un test).

Els enllaços de text (`<a>` sense classes de Vuetify) es pinten amb
`acento`. Els components de Vuetify que es mostren com a enllaç (`v-btn`,
`v-list-item`… amb `to`) conserven el seu color.

Per afegir un token: afegeix el color a `paleta.ts`, el token i el seu
`on-*` als dos temes i les parelles noves a `PAREJAS_CONTRASTE`.

## Tipografia

Tipus de lletra OFL empaquetats (fontsource, només el subconjunt `latin`,
que inclou els caràcters del català):

| Token CSS               | Família                                   | Ús                                             |
| ----------------------- | ----------------------------------------- | ---------------------------------------------- |
| `--mc-fuente-titular`   | Barlow Condensed (600, 600 i 700 cursiva) | Encapçalaments (`h1`–`h6`, `--v-font-heading`) |
| `--mc-fuente-texto`     | Barlow (400, 400 cursiva, 600, 700)       | Text (`--v-font-body`)                         |
| `--mc-fuente-anotacion` | Caveat (600)                              | Anotacions manuscrites curtes i decoratives    |

Classes: `texto-titular` (lletra de titular sense ser un encapçalament) i
`texto-anotacion`. Per a un pes nou, cal importar-ne el CSS a
`estilos.css` (p. ex. `@fontsource/barlow/latin-500.css`).

## Icones

- Les internes de Vuetify (tancar, desplegable, casella…) surten del joc
  `mdi-svg`.
- Les de l'aplicació, de `ICONOS`: `<v-icon :icon="ICONOS.moto" />`. Per
  afegir-ne una, importa-la de `@mdi/js` a `iconos.ts` amb un nom segons
  l'ús. Si una icona porta significat i no té text al costat, cal donar-li
  un nom accessible.

## Textures i vores

| Classe                                                                    | Efecte                                                      |
| ------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `textura-papel`                                                           | Fons amb taques i fibres de paper (per a `papel`)           |
| `textura-grafito`                                                         | Fons amb traços de grafit (per a `carbon`)                  |
| `borde-rasgado-superior`, `borde-rasgado-inferior`, `borde-rasgado-ambos` | Retalla la vora amb una màscara i hi afegeix marge interior |

- Per defecte, la textura es pinta sobre el `background` del tema. Amb una
  classe `bg-<token>` al mateix element, sobre el color d'aquest token
  (p. ex. `bg-marco textura-papel` a la capçalera i al peu públics). Els
  tokens que poden portar textura són a `FONDOS_CON_TEXTURA`
  (`texturas.ts`), i els tests en comproven el contrast en el pitjor punt.
- Les textures són SVG estàtics (sense `feTurbulence`), molt subtils i en
  mosaic de 240 px. A mòbil (< 600 px) i en mode de colors forçats no es
  mostren. `opacidadMaxima` (`texturas.ts`) és l'opacitat composta de totes
  les capes de la textura superposades en un punt.
- Les vores són màscares CSS. A mòbil són més baixes (`--mc-alto-rasgado`:
  10 px en lloc de 18 px). En mode de colors forçats es veuen rectes.
- Les classes de textura i de vores són a la capa `vuetify-overrides`: les
  classes utilitàries de Vuetify del mateix element (`pa-*`, `bg-*`…) hi
  guanyen. Per exemple, `pa-4` substitueix el marge interior que la vora
  reserva.
- No hi ha cap animació.
- `vite.config.ts` té `build.assetsInlineLimit: 0`: fonts, textures i
  logotip se serveixen sempre com a fitxers del mateix origen, mai com a
  URI `data:` (pensant en la CSP).
