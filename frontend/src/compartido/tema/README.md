# Tema visual

Tema de Vuetify amb la identitat **Heritage Racing + Carbonet**: colors,
tipografies, icones, textures i vores. Es registra a `crearVuetify()`
(`src/plugins/vuetify.ts`). La guia visual és a `/gestion/estilo`.

## Fitxers

| Fitxer               | Contingut                                                                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `paleta.ts`          | Colors base en hexadecimal. **Únic lloc** on s'escriuen colors (a més dels SVG de `recursos/`).                                                                        |
| `temas.ts`           | Temes `carbon` i `papel` (tokens → colors de la paleta) i parelles de contrast permeses (text i no textuals).                                                          |
| `contraste.ts`       | Luminància relativa i ràtio de contrast WCAG 2.x (funcions pures).                                                                                                     |
| `texturas.ts`        | Tinta i opacitat màxima de cada textura, fons que poden portar textura i classe de la textura de cada tema.                                                            |
| `mascaras.ts`        | Gra de guix (opacitat i cobertura dels forats, opacitat mitjana) i traç de pinzell per a text gran, i parelles de contrast que poden portar el gra.                    |
| `usarTexturaTema.ts` | Composable: classe de la textura del tema actiu, per als elements que segueixen el tema (capçalera, peu i pàgina d'inici).                                             |
| `preferencia.ts`     | Lectura i escriptura validades del tema triat (`localStorage`, clau `motoclub.tema`).                                                                                  |
| `iconos.ts`          | Icones de l'aplicació (`ICONOS`), traços SVG de `@mdi/js`.                                                                                                             |
| `estilos.css`        | Tipus de lletra, tokens de tipografia, textures, vores esquinçades i decoració del tema `carbon` (vinyeta i brotxades).                                                |
| `recursos/`          | `logo.svg` (còpia exacta de `docs/projecte/img/logo.svg`; no es modifica mai), textures, màscares, brotxades i marcadors de posició de les imatges (`marcador-*.svg`). |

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
(brotxada de l'entrada activa, contorns de focus, vores) que han d'arribar al 3:1 (WCAG 1.4.11),
també sobre la textura. Per exemple, `acento` sobre `marco` hi és perquè
la brotxada de l'entrada activa i el focus de la capçalera pública fan 4,05:1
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

Per a cada token que no comença per `on-`, Vuetify genera les classes
`text-<token>`, `bg-<token>` i `border-<token>` i la variable
`--v-theme-<token>` (els tres components RGB, per a
`rgb(var(--v-theme-<token>))`). Les classes `on-<token>` pinten el text.

## Tipografia

Tipus de lletra OFL empaquetats (fontsource, només el subconjunt `latin`,
que inclou els caràcters del català):

| Token CSS               | Família                                   | Ús                                             |
| ----------------------- | ----------------------------------------- | ---------------------------------------------- |
| `--mc-fuente-titular`   | Barlow Condensed (600, 600 i 700 cursiva) | Encapçalaments (`h1`–`h6`, `--v-font-heading`) |
| `--mc-fuente-texto`     | Barlow (400, 400 cursiva, 600, 700)       | Text (`--v-font-body`)                         |
| `--mc-fuente-anotacion` | Caveat (600)                              | Anotacions manuscrites curtes i decoratives    |
| `--mc-fuente-pincel`    | Kaushan Script (400)                      | Només el lema del titular de la portada        |

Classes: `texto-titular` (lletra de titular sense ser un encapçalament),
`texto-anotacion` i `texto-pincel` (d'ús restringit: només la part
manuscrita del titular de la portada, sempre com a text gran i en
minúscula). Per a un pes nou, cal importar-ne el CSS a `estilos.css` (p. ex.
`@fontsource/barlow/latin-500.css`).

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
| `textura-grafito`                                                         | Fons de carbonet: gra fi, núvols i ratllades (`carbon`)     |
| `borde-rasgado-superior`, `borde-rasgado-inferior`, `borde-rasgado-ambos` | Retalla la vora amb una màscara i hi afegeix marge interior |
| `grano-tiza`                                                              | Gra de guix sobre un text gran (una màscara per tema)       |
| `subrayado-pincel`                                                        | Traç de pinzell `acento` sota l'element (`::after`)         |
| `subrayado-menu`                                                          | Brotxada corba `acento` sota l'entrada activa d'un menú     |
| `subrayado-menu-al-pasar`                                                 | La mateixa brotxada, `on-marco`, en passar-hi o enfocar-la  |
| `vineta-carbon`                                                           | Vores enfosquides cap al negre profund (només `carbon`)     |
| `brochazos-rojos`                                                         | Brotxades vermelles a la cantonada (`::before`, `carbon`)   |

- Per defecte, la textura es pinta sobre el `background` del tema. Amb una
  classe `bg-<token>` al mateix element, sobre el color d'aquest token
  (p. ex. `bg-marco textura-papel` a la capçalera i al peu públics). Els
  tokens que poden portar textura són a `FONDOS_CON_TEXTURA`
  (`texturas.ts`), i els tests en comproven el contrast en el pitjor punt.
- Les textures són SVG estàtics (sense `feTurbulence`) en mosaic: 240 px
  el paper i 360 px el carbonet. A mòbil (< 600 px) i en mode de colors
  forçats no es mostren.
- `opacidadMaxima` (`texturas.ts`) és l'opacitat composta de totes les capes
  de la textura superposades en un punt: `1 − Π(1 − opacitat_i)`, amb una
  capa per atribut d'opacitat del SVG.
- `textura-papel` és molt subtil (0,09). `textura-grafito` imita el gra
  del paper de carbonet o d'una pissarra: dues capes amb l'opacitat al grup
  (`<g opacity>`, de manera que els elements d'una capa es poden solapar
  sense superar-la):
  - núvols (0,035): tocs rodons de 5 px que, on un soroll suau i periòdic
    és alt, se solapen i fan un to pla, i cap a la vora s'esclareixen: núvols
    grans de vora difusa sense degradats ni filtres;
  - gra (0,067): ~5.200 motes de 1 a 1,9 px (subcamins de longitud zero amb
    el final arrodonit), més denses dins dels núvols, i unes poques
    ratllades llargues de 0,6 px.

  Composta: 0,0997; declarada: 0,10. Per sobre de ~0,11, `acento` i
  `error` sobre `background` baixen del 4,5:1 (amb 0,10 fan 4,67:1). El
  fitxer fa ~38 KB (el test admet fins a 40 KiB per textura); es baixa un
  sol cop. El SVG el genera `scripts/generar-textura-grafito.mjs`
  (determinista, sense costures en mosaic): per canviar-lo, cal tornar-lo a
  executar i ajustar `opacidadMaxima` (i el `background-size`, si canvia
  la mida del mosaic).

- El reinici de Vuetify posa `background-repeat: no-repeat` a tots els
  elements: la classe de textura ha de declarar `background-repeat: repeat`
  o només es pinta el primer mosaic (a la cantonada superior esquerra).
  `estilos.css` ho declara en una regla comuna a totes les classes de
  textura, i un test ho exigeix per a cada classe de `TEXTURAS`.
- Els elements que porten la textura del tema actiu (`usarTexturaTema()`):
  la capçalera, el panell del menú i el peu públics, i el contenidor de la
  pàgina d'inici (un sol mosaic per a la portada i les seccions sobre el
  fons, també els accessos destacats; només el tapa la secció de paper).
- Les vores són màscares CSS. A mòbil són més baixes (`--mc-alto-rasgado`:
  10 px en lloc de 18 px). En mode de colors forçats es veuen rectes.
- Les classes de textura i de vores són a la capa `vuetify-overrides`: les
  classes utilitàries de Vuetify del mateix element (`pa-*`, `bg-*`…) hi
  guanyen. Per exemple, `pa-4` substitueix el marge interior que la vora
  reserva.
- `grano-tiza` i `subrayado-pincel` són només per a text gran (≥ 24 px).
  El gra són traços secs, esquerdes i motes en un mosaic de 240 px (160 px
  a mòbil). Hi ha una variant per tema, amb exactament la mateixa geometria
  de forats (`GRANO_TIZA.variantes`, a `mascaras.ts`):
  - `carbon` (`grano-tiza.svg`): als forats el text desapareix (0), com el
    guix gastat.
  - `papel` (`grano-tiza-papel.svg`): als forats el text queda a 0,5, com
    la tinta gastada; amb forats buits, sobre el fons clar la lletra
    semblava esquinçada.

  `estilos.css` tria la variant amb la classe de tema de Vuetify més
  propera: `.v-theme--carbon` i `.v-theme--papel` defineixen la propietat
  heretada `--mc-grano-tiza`, i `.grano-tiza` la fa servir (sense cap
  classe de tema, la de `carbon`). Com els colors del tema, val dins dels
  `v-theme-provider` amb `with-background` (p. ex. `SeccionPapel`) i canvia
  en canviar el tema global; dins d'un `v-theme-provider` sense
  `with-background`, que no posa cap classe, un element HTML normal segueix
  el tema de fora. El contrast es mesura amb el **color mitjà** del text,
  amb l'opacitat mitjana del tema (`opacidadMediaGrano(tema)`:
  `1 − coberturaHuecos × (1 − opacidadHuecos)`; 0,82 a `carbon` i 0,91 a
  `papel`). Un test calcula l'àrea real dels forats a partir dels SVG
  (polígons mesurats amb la regla `evenodd`, com els pinta el navegador) i
  exigeix que `coberturaHuecos` no hi quedi per sota; també comprova que
  totes dues variants tenen el mateix `d`, que la capa de fons és a
  l'opacitat del tema i que el mosaic no té costures. Amb l'opacitat mitjana de cada
  tema, les parelles de `PAREJAS_CON_GRANO` han d'arribar al 3:1 del text
  gran (i `on-background`, al 4,5:1), sobre el fons pla i sobre la textura
  al màxim (el cas més just és `acento` del tema `carbon` sobre la
  textura). Els SVG els genera `scripts/generar-grano-tiza.mjs`
  (determinista, totes les variants d'una vegada). La màscara es posa al
  `span` interior del titular, mai a l'`h1`, i retalla el que surt de la
  caixa: cal marge interior per a les lletres que sobresurten, i no es posa
  mai a un element que pugui rebre el focus (retallaria el contorn). Amb
  colors forçats o `prefers-contrast: more` no es mostra cap de les dues
  variants (imprescindible: als forats el text no es veu sencer).

- `subrayado-menu` marca l'entrada activa de la navegació de la capçalera
  pública (`TRAZO_MENU`, a `mascaras.ts`): una brotxada curta que puja
  lleugerament cap a la dreta i hi acaba en pèls secs, com la de la maqueta
  sota «Inici». És un `::after` de 9 px d'alçada amb la màscara
  `trazo-menu.svg` estirada (`preserveAspectRatio="none"`) i el fons
  `acento`, de manera que segueix el tema. Sobresurt
  `--mc-subrayado-menu-desborde` (6 px per defecte) per cada costat i baixa
  8 px per sota de l'element, que ha d'estar posicionat; a la capçalera va
  al `span` del text de l'enllaç (no a l'enllaç, perquè no en retalli el
  focus, i perquè al panell plegable faci l'amplada de la paraula i no la de
  la fila). El cos fa ~4 px (mai menys de ~3 px fins al 70 % de la
  llargada): és un indicador no textual (`acento` sobre `marco`, a
  `PAREJAS_NO_TEXTO`) i es pot fer servir amb text de mida normal. Marca
  igual l'entrada de la pàgina actual i la de la seva secció (p. ex. «La
  nostra història» a `/historia/<slug>`). L'estat el dona `aria-current`
  (`page` i `true`, respectivament); la brotxada és decorativa. Amb
  `prefers-contrast: more` passa a una barra sòlida de 4 px en `acento`, i
  amb colors forçats, a una barra sòlida `Highlight`
  (`forced-color-adjust: none`: si no, el navegador en substituiria el fons
  i desapareixeria). El SVG el genera `scripts/generar-trazo-menu.mjs`
  (determinista, sense aleatori; comprova el gruix mínim del cos).
- `subrayado-menu-al-pasar` (`TRAZO_MENU.claseAlPasar`) va al `span` del
  text de les entrades **no actives**: quan el ratolí passa per sobre del
  pare directe (l'enllaç) o aquest té el focus de teclat (`:focus-visible`),
  hi apareix la mateixa brotxada (comparteix la regla i la màscara de
  `subrayado-menu`) amb el fons `on-marco`, el color del text del menú. Sense
  animació. L'entrada activa porta només `subrayado-menu` i continua
  vermella. Amb el focus, la brotxada és un reforç: el contorn de focus de
  l'enllaç es manté i no es retalla, perquè la màscara és al pseudoelement.
  Amb colors forçats o `prefers-contrast: more`, no hi ha brotxada i el
  `span` es subratlla amb `text-decoration: underline`.

## Decoració del tema `carbon`

Com a la maqueta, la portada del tema fosc porta una vinyeta i unes
brotxades vermelles. Les dues classes són a `estilos.css` i només es
mostren amb el tema `carbon`: la classe de tema de Vuetify més propera
(`.v-theme--carbon` o `.v-theme--papel`) defineix les propietats
heretades `--mc-vineta` i `--mc-brochazos`, que valen `none` amb
`papel` (o sense cap classe de tema). Com el gra de guix, segueixen el tema
de les seccions amb `with-background`.

- `vineta-carbon`: degradat radial en un pseudoelement buit (`::after`,
  `z-index: -2`, per sobre de la textura del contenidor i per sota de les
  brotxades) que enfosqueix les vores i les cantonades cap al
  negre profund (`PALETA.negroProfundo`, `#0A0908`), amb una opacitat
  màxima de 0,85 (`OPACIDAD_VINETA`, a `temas.ts`). El color arriba al CSS
  com la variable `color-vineta` del tema `carbon` (`--v-color-vineta`).
  Només enfosqueix, i al tema `carbon` tot el text permès sobre el fons és
  més clar que el fons: el contrast només puja. Un test ho comprova per a
  totes les parelles sobre `background`, amb la textura al pitjor punt i
  la vinyeta de 0 a 0,85 (p. ex. `acento` passa de 4,67:1 a més). Al tema
  `papel` no n'hi ha, perquè enfosquir les vores hi baixaria el contrast
  del text fosc. Una màscara l'esvaeix fins a 0 als últims 200 px de
  l'element (`--mc-vineta-fundido`), de manera que la vora inferior no fa
  cap salt de to amb la secció de sota, tampoc als marges de les pantalles
  amples. No es mostra a mòbil (< 600 px) ni amb colors forçats.
- `brochazos-rojos`: pinzellades seques del vermell del logotip
  (`recursos/brochazos-rojos.svg`, 240 × 420 px, opacitat 0,85) que surten
  de la cantonada superior esquerra de l'element. És un pseudoelement buit
  (`::before`, `pointer-events: none`) darrere del contingut
  (`z-index: -1` dins del context d'apilament propi que crea la classe). Mai no queda
  sota el text ni sota el focus: una màscara l'esvaeix 8 px abans de la
  caixa del text, que l'element declara amb `--mc-brochazos-limite-x`
  (vora esquerra del text des de la vora esquerra de l'element; admet
  percentatges de l'amplada de l'element) i `--mc-brochazos-limite-y`
  (vora superior del text). Sense límits, no es veu res. Per tant, només
  ocupa la franja del marge esquerre i la del superior: a 1280 px, una
  franja estreta a dalt i a l'esquerra; com més ample és la pantalla, més
  es veu. No es mostra a mòbil (< 600 px), amb colors forçats ni amb
  `prefers-contrast: more`. El SVG el genera
  `scripts/generar-brochazos-rojos.mjs` (determinista).

Els tests són a `tests/compartido/tema/decoracion.spec.ts`.

## Altres

- No hi ha cap animació.
- `vite.config.ts` té `build.assetsInlineLimit: 0`: fonts, textures i
  logotip se serveixen sempre com a fitxers del mateix origen, mai com a
  URI `data:` (pensant en la CSP).
