# Disseny

Sistema visual de la plataforma, amb la identitat **Heritage Racing +
Carbonet** de la [visió](visio.md) §5. Totes les pantalles el fan servir:
cap component no escriu colors, tipografies ni mides a mà.

- **Codi:** `frontend/src/compartido/tema/`. Detall d'ús per a
  desenvolupadors al seu `README.md`.
- **Guia visual:** la pàgina `/gestion/estilo` mostra els tokens, les ràtios de
  contrast calculades, les tipografies, les icones, les textures i els
  components bàsics sobre els dos fons.
- **Decisions:** les tipografies i les icones són a l'[ADR-0012](../adr/0012-tipografies-i-icones.md).

## Temes

| Tema | Ús |
|---|---|
| `carbon` (fosc) | Tema per defecte de tota l'aplicació: seccions de negre carbó i gris grafit |
| `papel` (clar) | Seccions de paper dins d'una pàgina fosca (`SeccionPapel`), o tota l'aplicació si l'usuari el tria |

El component `ConmutadorTema` (a la capçalera pública i a `/gestion/estilo`)
alterna el tema de tota l'aplicació i desa la
preferència al navegador (`localStorage`, clau `motoclub.tema`). No és cap
dada personal. Si no hi ha preferència o no és vàlida, s'aplica `carbon`.

L'etiqueta i la icona del botó indiquen l'acció, és a dir, el tema contrari
a l'actiu: «Tema clar» (sol) amb `carbon` i «Tema fosc» (lluna) amb `papel`.
És un botó d'acció sense `aria-pressed`. El tema actiu es llegeix del tema
global de Vuetify, no del `v-theme-provider` que l'envolti (una secció pot
forçar un tema concret).

## Colors

### Logotip

El [logotip](img/logo.svg) validat té tres colors, i el tema els fa servir
tal com són:

| Color | Hex | Paper al tema |
|---|---|---|
| Vermell | `#C8102E` | `primary` i `rojo-club`. També és el vermell de competició |
| Blau | `#012169` | `azul-club`, i `secondary` al tema `papel` |
| Crema | `#FFF4D9` | `crema-club`, i `secondary` al tema `carbon` |

El logotip no té cap taronja.

### Paleta

Els colors base només s'escriuen a `paleta.ts`:

| Nom | Hex | Ús |
|---|---|---|
| Negre carbó | `#161514` | Fons del tema `carbon` |
| Gris grafit | `#24221F` | Superfícies del tema `carbon` |
| Grafit clar | `#34312D` | Superfícies elevades del tema `carbon` |
| Blanc trencat | `#F5F0E6` | Fons del tema `papel` i text del tema `carbon` |
| Paper clar | `#FBF8F1` | Superfícies del tema `papel` |
| Beix envellit | `#EDE3CF` | Superfícies secundàries del tema `papel` |
| Tinta sèpia | `#5B4A32` | Només per a la textura de paper |
| Vermell clar | `#FF5C5C` | Text vermell (`acento`) i `error` sobre fosc |
| Vermell fosc | `#A50E26` | `error` sobre clar |
| Negre profund | `#0A0908` | Només per a la vinyeta del tema `carbon` |
| Verd clar i fosc | `#7CC47F` / `#2E6B30` | `success` |
| Blau d'informació clar i fosc | `#8AB4F8` / `#1F4E9A` | `info` |
| Ambre clar i fosc | `#E8B04A` / `#8A5A00` | `warning` |

### Tokens

Tots dos temes tenen els mateixos tokens, cadascun amb el seu `on-*` (el
color del text que hi va a sobre):

| Token | Ús |
|---|---|
| `background`, `surface`, `surface-light`, `surface-bright`, `surface-variant` | Fons i superfícies |
| `marco` | Fons de la capçalera i el peu públics. A `carbon` és igual que `background`; a `papel` és el beix envellit |
| `primary` | Botons plens i fons d'acció, en vermell |
| `secondary` | Accions secundàries |
| `acento` | Text i enllaços en vermell |
| `rojo-club`, `azul-club`, `crema-club` | Colors del logotip com a fons de marca |
| `success`, `info`, `warning`, `error` | Estats. Serveixen com a text i com a fons |

## Contrast

Tot text compleix l'AA de les WCAG 2.x (4,5:1). Les parelles text/fons
permeses són a `PAREJAS_CONTRASTE` (`temas.ts`). Un test calcula la ràtio de
cada parella en els dos temes i falla si alguna no arriba a l'AA, també amb
el text secundari i sobre la textura. La guia visual mostra totes les
parelles amb la ràtio calculada.

Principals ràtios:

| Parella | `carbon` | `papel` |
|---|---|---|
| Text sobre el fons | 16,06 | 16,06 |
| Text sobre la superfície | 13,97 | 17,19 |
| Text secundari sobre la superfície | 7,85 | 7,03 |
| Text sobre `primary` (botó vermell) | 5,38 | 5,38 |
| `acento` sobre el fons | 6,02 | 5,18 |
| `acento` sobre la superfície | 5,24 | 5,55 |
| Text sobre el marc | 16,06 | 14,32 |
| `success` sobre el fons | 8,74 | 5,67 |
| `info` sobre el fons | 8,65 | 7,07 |
| `warning` sobre el fons | 9,33 | 5,22 |
| `error` sobre el fons | 6,02 | 6,87 |

La vora dels camps de formulari ha d'arribar a 3:1 (WCAG 1.4.11). Per
això el tema hi posa una opacitat de 0,55, més alta que la de Vuetify. Un
test comprova el 3:1 en els dos temes.

Els elements no textuals (la brotxada de l'entrada activa, el contorn de focus,
la vora dels botons `outlined`) són a `PAREJAS_NO_TEXTO`. Un test hi exigeix
3:1, també sobre la textura. `acento` sobre `marco` només hi és com a parella
no textual: amb la textura de paper fa 4,05:1, que no arriba a l'AA de text.

Regles:

- Una combinació que no és a `PAREJAS_CONTRASTE` no està permesa.
- Al tema `carbon`, el text vermell és sempre `acento`. `primary` només fa
  ~3:1 com a text, i per això no es fa servir amb les variants `text`,
  `outlined`, `tonal` o `plain`.
- El blau del logotip no és mai text sobre un fons fosc.
- Els enllaços de text són de color `acento` i van subratllats. Els
  components de Vuetify que fan d'enllaç (botons, elements de llista,
  targetes) conserven el seu propi color. Excepció: els enllaços de la
  navegació principal són `on-marco`, amb el ratolí a sobre o el focus
  mostren una brotxada `on-marco`, i l'entrada activa es marca amb una
  brotxada `acento`.
- El color no és mai l'únic portador d'informació: l'estat també es diu
  amb text.

### Text gran amb gra de guix

El gra de guix (`grano-tiza`, vegeu [Textures i vores](#textures-i-vores))
buida la lletra als forats al tema `carbon` (allà el text no es veu) i la
deixa a mitja opacitat al tema `papel` (tinta gastada). Per això el contrast
es mesura amb el **color mitjà** de la lletra, amb l'opacitat mitjana
`1 − cobertura × (1 − opacitat dels forats)`: 0,82 a `carbon` i 0,91 a
`papel`. És una excepció a l'AA estricte, acotada per
l'[ADR-0014](../adr/0014-criteri-de-contrast-del-gra-de-guix.md):

- Només el poden portar les parelles de `PAREJAS_CON_GRANO` (`mascaras.ts`),
  en text gran (≥ 24 px, o 18,66 px en negreta), decoratiu i redundant, i
  de moment només al titular de la portada.
- Un test hi exigeix, amb el color mitjà, el 3:1 del text gran, i el 4,5:1
  al text principal, en els dos temes, sobre el fons pla i sobre el pitjor
  punt de la textura.
- Amb colors forçats o amb `prefers-contrast: more`, el gra desapareix i la
  lletra es veu sencera.

| Parella amb gra (color mitjà, sobre la textura) | `carbon` | `papel` |
|---|---|---|
| Text sobre el fons | 8,92 | 11,44 |
| `acento` sobre el fons | 3,58 | 4,20 |

`acento` amb gra no arriba al 4,5:1 en cap tema: només és vàlid com a text
gran.

## Tipografia

Fonts amb llicència OFL, empaquetades amb l'aplicació:

| Ús | Família | Pesos |
|---|---|---|
| Titulars | Barlow Condensed | 600, i 600 i 700 en cursiva |
| Text | Barlow | 400, 400 en cursiva, 600 i 700 |
| Anotacions manuscrites | Caveat | 600 |
| Lema de pinzell del titular de la portada | Kaushan Script | 400 |

- Els encapçalaments (`h1`–`h6`) fan servir la lletra de titular. La classe
  `texto-titular` l'aplica a un text que no és un encapçalament.
- `texto-anotacion` és només per a anotacions breus i decoratives, mai per a
  text llarg ni per a informació important.
- `texto-pincel` (Kaushan Script, token `--mc-fuente-pincel`) és només per al
  lema del titular de la portada («de passió per la moto»), en minúscules i a
  24 px o més (ADR-0013). Qualsevol altre ús necessita una regla nova en
  aquesta guia o un ADR. Només s'importa el subconjunt `latin`, que inclou
  els caràcters del català.
- La funció OpenType `locl` està desactivada a l'arrel
  (`font-feature-settings: 'locl' 0`): amb `lang="ca"`, Barlow substitueix
  `l·` pel glif `ldot`, que té el punt mal situat. Així la ela geminada es
  pinta amb el punt volat normal (U+00B7). Si un element necessita
  `font-feature-settings`, hi ha d'afegir `'locl' 0`.
- Pes de Kaushan Script al `dist/`: 34,74 kB en `woff2`, més 28,29 kB del
  `woff` de reserva, que els navegadors actuals no descarreguen. La font
  només es descarrega a les pàgines que la fan servir.

## Icones

- **Joc:** icones MDI en SVG.
- **Internes de Vuetify:** els components (tancar, desplegable, caselles…)
  ja les porten.
- **De l'aplicació:** són a `ICONOS` (`iconos.ts`), amb noms segons l'ús.
- **Accessibilitat:** una icona al costat d'un text és decorativa. Una icona
  sola ha de tenir un nom accessible.

## Textures i vores

| Recurs | Ús |
|---|---|
| `textura-papel` | Taques i fibres de paper envellit, per al tema `papel` |
| `textura-grafito` | Gra de paper de carbonet per al tema `carbon`: motes fines, núvols suaus i ratllades llargues |
| `brochazos-rojos` (classe `brochazos-rojos`) | Pinzellades vermelles decoratives a la cantonada de la portada, només a `carbon` |
| classe `vineta-carbon` | Enfosquiment de les vores de la portada, només a `carbon` |
| `borde-rasgado-superior`, `-inferior`, `-ambos` | Vores esquinçades entre seccions |
| `grano-tiza`, `grano-tiza-papel` (classe `grano-tiza`) | Màscara de gra de guix per a text gran, una variant per tema |
| `trazo-pincel` (classe `subrayado-pincel`) | Traç de pinzell `acento` sota un text |
| `trazo-menu` (classes `subrayado-menu` i `subrayado-menu-al-pasar`) | Brotxada corba de la navegació: `acento` a l'entrada activa, `on-marco` en passar-hi el ratolí o amb el focus |

Gra de guix i traç de pinzell (`mascaras.ts`):

- Només en text gran (≥ 24 px) i, el gra, només amb les parelles de
  `PAREJAS_CON_GRANO` (vegeu [Text gran amb gra de guix](#text-gran-amb-gra-de-guix)).
- El gra és un mosaic de 240 px (160 px a mòbil) amb traços secs gairebé
  horitzontals, esquerdes i motes: una capa sencera a l'opacitat dels forats
  i, a sobre, una capa opaca amb els forats. Els forats cobreixen ~17 % de
  la superfície. Un test en calcula l'àrea real a partir del SVG i comprova
  que el mosaic no té costures.
- Hi ha una variant per tema, amb la mateixa geometria: forats buits a
  `carbon` (`grano-tiza.svg`) i a mitja opacitat a `papel`
  (`grano-tiza-papel.svg`). Cada classe de tema (`.v-theme--<tema>`) defineix
  la propietat heretada `--mc-grano-tiza`, i la classe `grano-tiza` en fa
  servir el valor, de manera que guanya el tema més proper.
- Els SVG els genera `frontend/scripts/generar-grano-tiza.mjs` (determinista,
  menys de 8 kB cadascun). Si se'n canvien els paràmetres,
  `GRANO_TIZA.coberturaHuecos` ha de ser igual o més gran que la cobertura
  que imprimeix.
- El traç de pinzell del lema és dins la màscara i també surt gastat.
- Mai sobre un element enfocable ni sobre l'element que rep el focus: una
  `mask-image` retalla el contorn de focus i els glifs que sobresurten. Es
  posa en un `span` interior, amb farciment i marge negatiu.
- Amb colors forçats o amb `prefers-contrast: more`, el gra, el traç i la
  inclinació del lema desapareixen.

- Les textures són SVG estàtics en mosaic (`background-repeat: repeat`
  explícit, perquè el reinici de Vuetify el treu), i no fan baixar el
  contrast del text per sota de l'AA al seu pitjor punt. La de carbonet hi
  arriba fins a una opacitat del 10 %; el límit (~11 %) el marca `acento`
  com a text sobre el fons fosc.
- La textura de carbonet la genera `frontend/scripts/generar-textura-grafito.mjs`
  (determinista): un mosaic de 360 px amb milers de motes, núvols fets de
  tocs densos i poques ratllades, sense filtres ni degradats (~38 kB). Les
  seves capes són grups amb `opacity`, de manera que l'opacitat declarada és
  exacta encara que els elements se solapin.
- **Vinyeta** (`vineta-carbon`): un degradat radial cap a `negroProfundo`
  (`#0A0908`, fins al 85 %) a les vores de la portada, pintat en un
  pseudoelement que s'esvaeix fins a 0 als últims 200 px de baix, perquè no
  hi hagi cap salt de to amb la secció següent. Com que tot el text
  permès al tema `carbon` és més clar que el fons, enfosquir només n'augmenta
  el contrast; un test ho comprova. No es mostra al tema `papel`, a mòbil ni
  amb colors forçats.
- **Pinzellades vermelles** (`brochazos-rojos`, generades per
  `frontend/scripts/generar-brochazos-rojos.mjs`): `rojoLogo` al 85 %, en un
  pseudoelement darrere del contingut. Una màscara les esvaeix abans de la
  caixa del text, de manera que mai no queden sota cap text ni sota el focus;
  a 1280 px només ocupen el marge. No es mostren al tema `papel`, a mòbil, amb
  colors forçats ni amb `prefers-contrast: more`.
- La pàgina d'inici aplica la textura del tema al contenidor de la pàgina, i
  no a cada secció, perquè el mosaic sigui continu. Les seccions, tret de la
  de paper de l'arxiu, no tenen fons propi; els accessos destacats se
  separen de la portada amb una línia fina (`on-background` al 16 %, a
  l'amplada del contingut).
- A mòbil (menys de 600 px), les textures no es mostren i les vores
  esquinçades són més baixes.
- En mode de colors forçats, les textures desapareixen i les vores es veuen
  rectes.
- No hi ha cap animació.
- Un element que segueix el tema actiu (la capçalera i el peu públics) tria
  la textura amb `usarTexturaTema()` (`compartido/tema/usarTexturaTema.ts`).
  La classe no s'escriu mai a mà.
- La textura es pinta sobre el `background` del tema o sobre el color d'una
  classe `bg-<token>` del mateix element (`FONDOS_CON_TEXTURA`: `background`
  i `marco`).

## Logotip

- El component `LogotipoClub` mostra una còpia exacta de `img/logo.svg`. Un
  test comprova que és idèntica.
- El logotip no es modifica mai. La seva evolució retro moderna (visió §5.4)
  queda fora d'aquest sistema.
- Té un text alternatiu traduït. Quan es repeteix o va al costat del nom del
  club, es marca com a decoratiu.

## Web pública

Totes les rutes públiques són filles d'una ruta pare amb la maquetació
`MaquetacionPublica` (`frontend/src/areas/publica/componentes/`):
capçalera, contingut principal i peu. L'àrea de socis i la gestió interna
no la fan servir.

| Ruta | Pàgina |
|---|---|
| `/` | Inici |
| `/historia` | La nostra història: cronologia de l'arxiu (vegeu [Cronologia](#cronologia)) |
| `/historia/<slug>` | Fitxa d'un esdeveniment de l'arxiu (vegeu [arxiu històric](arxiu-historic.md#fitxa-desdeveniment)) |
| `/historia/colecciones` | Llista de col·leccions de l'arxiu (vegeu [Col·leccions](#colleccions)) |
| `/historia/colecciones/<slug>` | Pàgina d'una col·lecció |
| `/actividades` | Activitats (provisional) |
| `/hazte-socio` | Fes-te soci (provisional) |
| `/actualidad` | Actualitat (provisional) |
| `/comparte-recuerdos` | Comparteix els teus records (provisional, fora de la navegació; el formulari és l'issue #30) |
| qualsevol altra | Pàgina no trobada (404), també amb la maquetació |

- **Capçalera:** segueix el tema global, igual que el peu. Tots dos, i el
  panell del menú mòbil, tenen el fons `marco` amb la textura del tema:
  negre carbó amb grafit a `carbon`, i beix envellit amb paper a `papel`,
  perquè el marc es distingeixi del contingut en blanc trencat.
  Porta el logotip enllaçat a l'inici, «Des de 1975», la navegació
  principal, el botó «Àrea de socis», el `ConmutadorTema` i l'indicador
  d'idioma «CA». L'indicador només informa: de moment l'únic idioma és el
  català.
- **Capçalera fixa:** es queda a dalt en fer scroll (`position: sticky`, per
  sota dels diàlegs i menús de Vuetify). Si la finestra fa 500 px d'alçada o
  menys (mòbil apaïsat, zoom), deixa de ser fixa perquè no ocupi massa
  pantalla. Quan és fixa, el panell del menú plegable es limita a la part
  visible de la finestra i es desplaça per dins.
- **Navegació:** una sola `nav` («Navegació principal»). A partir de
  1145 px (punt `lg` de Vuetify) els enllaços i les accions (Àrea de socis,
  tema i idioma) es veuen en línia. Per sota, el botó «Menú» els desplega
  (`aria-expanded`), perquè a 360 px no caben a la barra. El menú es tanca
  en canviar de pàgina, amb Escapada (el focus torna al botó) i quan el
  focus surt de la navegació, perquè el panell no tapi l'element enfocat.
  L'entrada activa porta `aria-current="page"`; a les pàgines que pengen
  d'una entrada (p. ex. `/historia/<slug>`), l'entrada de la secció porta
  `aria-current="true"` (per prefix de camí, segment sencer). «Inici» no es
  marca mai per prefix, i la pàgina no trobada no marca cap secció, tampoc
  quan la mostra una pàgina de detall (fitxa o col·lecció) amb un slug
  inexistent: la pàgina ho marca (`usarMarcaPaginaNoEncontrada`) i la
  capçalera ho consulta. Totes
  dues porten una brotxada corba
  `acento` sota el text, en línia i al menú plegable (classe
  `subrayado-menu`, màscara `trazo-menu.svg`, generada per
  `frontend/scripts/generar-trazo-menu.mjs`). El cos de la brotxada no baixa
  de ~3 px, perquè valgui com a indicador no textual (3:1). Amb colors
  forçats o `prefers-contrast: more` passa a una barra sòlida de 4 px, amb
  el color de sistema `Highlight` en mode forçat. En passar el ratolí o amb
  el focus de teclat, les entrades no actives mostren la mateixa brotxada en
  `on-marco` (classe `subrayado-menu-al-pasar`), a més del contorn de focus;
  l'activa continua vermella. Amb colors forçats o `prefers-contrast: more`,
  aquesta brotxada desapareix i el text se subratlla.
- **Peu:** conté el club, el contacte i els col·laboradors. El contacte és
  de demostració fins que el club no validi les dades reals: porta `[DEMO]`,
  un correu d'`example.org` i cap adreça ni telèfon, i l'avís del peu només
  parla del contacte.
- **Col·laboradors:** són reals i autoritzats a fer servir el logotip
  (Ajuntament de l'Ametlla del Vallès, L'Ametlla Dolça i GASGAS), sense
  enllaços perquè no se n'ha facilitat cap URL. Les dades són a
  `areas/publica/pie/colaboradores.ts`, preparades per venir de l'API. Cada
  logotip va dins una caixa de paper clar (`surface` del tema `papel`, en
  tots dos temes, perquè els logotips porten fons blanc) amb una vora que
  arriba al 3:1 respecte a la caixa, al marc i a la targeta dels dos temes.
  Cada caixa és un botó («Més informació sobre …») que obre un únic
  `v-dialog` (`DialogoColaborador`) amb el nom com a títol, el logotip en
  gran (text alternatiu buit, perquè el nom ja és el títol) i la descripció.
  En tancar-lo, el focus torna al botó. El diàleg es munta en obrir-lo per
  primer cop: un `v-dialog` muntat afegeix una guarda a l'enrutador
  (`close-on-back`) que endarrereix cada navegació un torn.
- **Logotips de tercers:** WebP sense metadades a `areas/publica/recursos/`,
  a 2x de la mida màxima on es mostren i sense superar l'original. Els del
  peu són sense pèrdua (petits i nítids); els del diàleg, amb pèrdua
  (qualitat 0,9) i només es carreguen en obrir-lo. Només se'n retallen els
  marges buits; no es retoquen.
- Les seccions encara pendents fan servir `PaginaEnConstruccion`, que pren el
  títol de la ruta.

### Pàgina d'inici

Segueix el concepte de la [visió](visio.md) §6 i la direcció de la maqueta,
sense copiar-ne les dates ni els fets. Cada secció és un component propi de
`frontend/src/areas/publica/componentes/`, en aquest ordre:

| Secció | Component | Contingut |
|---|---|---|
| Portada | `PortadaInicio` | L'`h1` «50 anys de passió per la moto» (en majúscules per CSS), «Des de 1975 · L'Ametlla del Vallès», una presentació que només diu el que recull la visió §1, i les crides a `/historia` i `/hazte-socio` |
| Accessos destacats | `AccesosDestacados` | Quatre targetes: història, activitats, fes-te soci i àrea de socis (`/socios`). La icona gran va en la tinta del text (`on-background`) al tema `carbon` i en `acento` al `papel`; la fletxa, sempre en `acento` |
| Introducció a l'arxiu | `IntroduccionArchivo` | Secció clara (`SeccionPapel`) amb «Explora l'arxiu» (`/historia`) i una cronologia breu de l'arxiu que enllaça a les fitxes |
| Properes activitats | `ProximasActividades` | Tres activitats `[DEMO]`, amb enllaç a `/actividades` |
| Notícies | `NoticiasInicio` | Tres notícies `[DEMO]`, amb enllaç a `/actualidad` |
| Participa | `InvitacionesInicio` | Invitacions a fer-se soci (`/hazte-socio`) i a compartir records (`/comparte-recuerdos`) |

- **Titular:** «50 anys» en Barlow Condensed 700 cursiva i el lema
  «de passió per la moto» en `texto-pincel`, inclinat −4° (`skewY`, que no desplaça el text en horitzontal i el manté sempre dins la seva columna), amb «de passió» en
  `acento` i el traç de pinzell a sota. El gra de guix és en un `span`
  dins l'`h1`, no a l'`h1`, perquè no retalli el contorn de focus. A les
  traduccions, la part destacada del lema ha d'anar al principi o al final.

- **Selecció de l'arxiu:** surt del repositori (`obtenerSeleccionDestacados`,
  `areas/publica/inicio/destacados.ts`). Són els esdeveniments `destacado`,
  fins a sis i en ordre cronològic; si no n'hi ha cap, els sis més recents.
  Per això el títol és neutre («Una selecció de l'arxiu»). Cada fita mostra
  l'any i el títol, i enllaça a la fitxa amb `rutaFichaAcontecimiento`.
  Mentre carrega, si no hi ha connexió o si no hi ha cap esdeveniment, ho
  anuncia una regió `role="status"` que sempre és al document.
- **Activitats i notícies:** dades `[DEMO]` locals de la pàgina
  (`areas/publica/inicio/datosDemo.ts`) amb dates fixes, llocs ficticis i
  un avís visible que no són reals. Les targetes no són enllaços, perquè
  encara no hi ha pàgines de detall. Les dates es formaten amb `Intl` en
  l'idioma actiu i en UTC (`fechasCalendario.ts`); la insignia de calendari
  és decorativa i el lector de pantalla llegeix la data sencera.
- **Imatge de la portada:** una il·lustració en blanc i negre **generada
  amb IA** (un pilot de trial), no una fotografia d'època ni material de
  l'arxiu. Porta un peu visible que ho diu («Il·lustració recreada amb IA.
  No és una fotografia d'època.») i un text alternatiu que la descriu com a
  il·lustració recreada, sense atribuir-li persones, data ni lloc. És a
  `frontend/src/areas/publica/recursos/` en WebP de 800 i 1600 px
  d'amplada (`srcset` i `sizes` segons l'amplada de la columna), amb
  `width` i `height`, i es carrega de seguida amb `fetchpriority="high"`.
- **Imatges de les activitats:** il·lustracions en color **generades amb
  IA** (trial, trial en pavelló i motos clàssiques), **provisionals** fins
  que hi hagi un encàrrec artístic o material real; no són fotografies de
  les activitats. Cada activitat de `datosDemo.ts` porta la seva imatge i la
  clau del text alternatiu, que comença per «Il·lustració recreada» i no
  atribueix persones, data ni lloc. Sota la llista, al costat de l'avís
  `[DEMO]`, un avís visible diu que són il·lustracions recreades amb IA (un
  sol avís per a la secció, en lloc d'un peu per targeta).
- **Collage de l'arxiu:** dues il·lustracions en sèpia **generades amb IA**
  que imiten fotografies d'època (una fila de pilots i un trial en
  pavelló, amb pancartes amb el nom del club), també **provisionals**. No
  són material de l'arxiu: van dins un `figure` amb un peu visible
  («Recreacions amb IA. No són material de l'arxiu del club ni
  representen persones, llocs o fets reals.») i textos alternatius que
  comencen per «Il·lustració recreada». Totes dues són apaïsades i es
  mostren senceres, sense retallar; la caixa del collage té una proporció
  fixa perquè la superposició no depengui de l'amplada. El collage (i el
  seu peu) només es mostra a partir de 1145 px.
- **Format de les il·lustracions:** WebP sense metadades EXIF ni XMP, a
  `frontend/src/areas/publica/recursos/`, amb noms que diuen que són
  recreacions (`*-recreacion-*.webp`). Les d'activitats i del collage es
  publiquen en una sola mida, l'original (545–627 px d'amplada), que ja
  cobreix l'amplada mostrada; mai s'amplien. Porten `width` i `height`
  reals, `loading="lazy"` i `decoding="async"`.
- **Títols i landmarks:** un sol `h1` (el de la portada, que rep el focus en
  navegar a `/`; la pestanya i l'anunci continuen dient «Inici»). Cada
  secció és un `section` amb `aria-labelledby` i el seu `h2`, i les
  targetes porten `h3`. Les llistes sense pics porten `role="list"`.
- **Targetes enllaçades:** l'enllaç és a l'`h3` i s'estén a tota la targeta
  amb un `::after`, de manera que el nom accessible és només el títol.
- **Mòbil:** les reixetes passen d'una columna a 360 px a dues i a tres o
  quatre en pantalles més amples, sense desplaçament horitzontal.

### Fitxa d'esdeveniment

El contingut i els estats són a l'[arxiu històric](arxiu-historic.md#fitxa-desdeveniment).
Aquí, les regles visuals i d'accessibilitat, reutilitzables per a les altres
pàgines de l'arxiu (components de `areas/publica/componentes/archivo/`):

| Component | Ús |
|---|---|
| `TextoFechaHistorica` | Data amb la seva precisió; `<time datetime>` només si és exacta. Amb `solo-anio`, només l'any (cronologia, introducció a l'arxiu, anterior i següent) |
| `TarjetaAcontecimiento` | Targeta d'un esdeveniment a la cronologia (vegeu [Cronologia](#cronologia)) |
| `TextoPendiente` | «Pendent de documentar», en cursiva i amb èmfasi mitjà |
| `EtiquetaAutenticidad` | Etiqueta d'autenticitat: text sempre visible i icona decorativa |
| `TarjetaMultimedia` | Miniatura (botó que obre el visor) i les seves dades |
| `DatosMultimedia` | Tipus, data, procedència, autoria i drets d'un element |
| `VisorMultimedia` | Visor `v-dialog` de la galeria |

- **Autenticitat:** mai només amb color o icona.
  - `recreacion`: etiqueta plena `acento` amb text `on-acento`, i marc
    discontinu `acento` al voltant de la imatge (3:1 amb la superfície).
  - `sinVerificar`: vora puntejada.
  - `autentico`: vora contínua.
- **Relat i lateral** (lloc i protagonistes) dins de `SeccionPapel`, amb les
  vores esquinçades.
- **Miniatures:** cada una és un botó amb `aria-haspopup="dialog"`, amb el
  nom «Amplia <títol> (<tipus>, <autenticitat>)» i el text alternatiu de la
  imatge com a descripció (`aria-describedby`).
- **Visor:** el diàleg pren el nom del seu `h2` (el títol de l'element).
  Mostra la posició «n de m» i una regió `aria-live` l'anuncia en canviar
  d'element. El recorregut és circular, perquè cap botó no quedi
  desactivat. Es munta en obrir-lo per primer cop, com `DialogoColaborador`.
- **Ruta de migues** (`RutaMigas`, reutilitzable per a les altres pàgines de
  detall): `nav` «Ruta de navegació» amb una llista ordenada; l'últim
  element és la pàgina actual, sense enllaç i amb `aria-current="page"`; els
  separadors són decoratius (`aria-hidden`). Els títols llargs fan salt de
  línia.
- **Anterior i següent:** una `nav` amb nom propi, enllaços amb
  `rel="prev"`/`rel="next"`, el sentit, l'any i el títol.
- **Paràgrafs dins de graelles amb `gap`:** el marge per defecte del `<p>` es
  posa a zero, perquè no dobli l'espai.

### Cronologia

El contingut, l'adreça i els estats són a l'[arxiu
històric](arxiu-historic.md#pagina-de-la-cronologia). Aquí, les regles
visuals i d'accessibilitat de `PaginaCronologia`:

- **Línia de temps vertical** amb l'eix en `acento`.
  - Fins a 960 px, l'eix és a l'esquerra i les targetes van en una sola
    columna. A partir de 960 px, l'eix va al mig i les targetes s'alternen a
    banda i banda.
  - L'eix i els punts són decoratius.
- **Títols:** `h1` › `h2` (dècada) › `h3` (marca d'any) › `h4` (títol de la
  targeta). Les seccions de dècada no tenen nom accessible: els `h2` ja hi
  donen la navegació, i no es multipliquen les regions. Una marca d'any diu
  «cap al AAAA» si totes les dates d'aquell any són aproximades.
- **Tira de dècades:**
  - Són enllaços. La primera entrada és «Totes» (nom accessible «Totes les
    dècades», que comença pel text visible).
  - L'activa és plena (`acento`/`on-acento`) i porta `aria-current="page"`.
    Amb colors forçats, l'activa pren `Highlight`/`HighlightText`.
  - A mòbil la tira es desplaça per dins, sense desbordar la pàgina, i la
    dècada activa s'hi centra.
- **Filtres per tipus:** botons commutadors amb `aria-pressed`, etiqueta fixa
  i icona de selecció, dins d'un grup amb nom. Mentre s'aplica un filtre,
  porten `aria-disabled`.
- **Índex d'anys:** enllaços als ancoratges `#anio-AAAA`, que porten el focus
  a la marca. A «Totes», és una sola `nav` amb un grup per dècada (etiqueta
  visible i vora `acento` a l'esquerra). A mòbil els grups van en una
  columna, i a partir de 600 px en columnes.
- **Targeta d'esdeveniment** (`TarjetaAcontecimiento`): segueix el patró de
  targeta enllaçada, amb l'enllaç a l'`h4`. Mostra:
  - la imatge sencera en una caixa 16:9, amb l'etiqueta d'autenticitat al
    peu; una recreació porta a més el marc discontinu, i sense imatge es
    mostra un marcador decoratiu;
  - el títol, la data i el tipus.
- **Regió d'estat:** a més de la càrrega i dels errors, resumeix el que es
  mostra («Dècada del 1980: 4 esdeveniments.», «Totes les dècades: 12
  esdeveniments.»). Així els lectors de pantalla saben què ha canviat en
  canviar de dècada o de filtre.
- **Moviment:**
  - En canviar de dècada o de filtre, les targetes entren amb un fos breu i
    escalonat. No hi ha animació a la primera càrrega, perquè no desquadri
    el desplaçament a l'ancoratge.
  - Amb `prefers-reduced-motion: reduce`, no hi ha cap animació. No es fa
    servir la View Transitions API.
  - Canviar de dècada o de filtre no desplaça la finestra
    (`meta.conservarDesplazamientoEnConsulta`).
  - En tornar enrere o en anar a un ancoratge, el desplaçament espera que
    el contingut s'hagi pintat (`meta.desplazamientoDiferido`).
- **Focus en tornar de la fitxa:**
  - Per les migues (amb l'ancoratge d'una targeta), el focus va a l'enllaç
    de la targeta, que continua a l'ordre de tabulació.
  - Amb el botó enrere, el focus va a l'`h1`.
  - En tots dos casos s'anuncia el canvi de pàgina.
- **Accés a les col·leccions:** botó «Explora les col·leccions» després de
  la introducció (vegeu [Col·leccions](#colleccions)).

### Col·leccions

El contingut i els estats són a l'[arxiu
històric](arxiu-historic.md#colleccions). Aquí, les regles visuals i
d'accessibilitat de `PaginaColecciones`, `PaginaColeccion` i
`TarjetaColeccion`:

- **Fons:** la textura del tema, com la cronologia (sense `SeccionPapel`).
- **Graelles** (llista de col·leccions, esdeveniments i galeria d'una
  col·lecció): una columna a mòbil, dues a partir de 600 px i tres a partir
  de 960 px. Llistes amb `role="list"`.
- **Títols:** a la llista, `h1` › `h2` (nom de cada col·lecció). A una
  col·lecció, `h1` (nom) › `h2` (Esdeveniments, Fotografies i documents) ›
  `h3` (títol de cada targeta).
- **Targeta de col·lecció** (`TarjetaColeccion`): el mateix patró que
  `TarjetaAcontecimiento`. L'enllaç és a l'`h2`, s'estén amb `::after` i el
  focus (`acento`, 2 px) es dibuixa al `::after`; el nom accessible és només
  el nom de la col·lecció. La portada va sencera en una caixa 16:9 amb
  l'etiqueta d'autenticitat al peu; una recreació porta a més el marc
  discontinu. Sense portada, un marcador decoratiu (`alt=""`).
- **Botons d'accés** («Explora les col·leccions» a la cronologia i «Totes
  les col·leccions» a la fitxa): `outlined` `acento` amb la icona d'avançar,
  com «Explora l'arxiu» de la pàgina d'inici.
- **Galeria:** les miniatures i el visor són els de la fitxa
  (`TarjetaMultimedia` i `VisorMultimedia`), amb les mateixes regles
  d'autenticitat i de teclat.

## Accessibilitat de la navegació

Val per a les tres àrees (`NavegacionAccesible` i `ContenidoPrincipal`, a
`frontend/src/compartido/`):

- El primer element enfocable de cada pàgina és l'enllaç «Salta al
  contingut». Només es veu quan té el focus i porta al contingut principal
  (`main#contenido-principal`).
- Cada pàgina té un sol `main` i un sol `h1`.
- En canviar de pàgina, el focus va a l'`h1` del contingut principal (o al
  `main`, si no n'hi ha) i una regió `aria-live="polite"` anuncia «Pàgina
  carregada: <títol>». No passa a la càrrega inicial ni quan només canvien
  la consulta o l'ancoratge.
- **Títol dinàmic:** una pàgina el títol de la qual depèn de dades
  asíncrones (p. ex. la fitxa d'un esdeveniment) declara
  `meta.tituloDinamico: true` a la ruta i fa servir `usarTituloPagina()`
  (`compartido/accesibilidad/tituloPagina.ts`):
  - mentre carrega, la pestanya mostra el títol genèric de `meta.claveTitulo`
    i no s'anuncia res;
  - quan té el títol (amb dades, no trobat o sense connexió), la pàgina el
    notifica: la pestanya passa a «<títol> · Moto Club l'Ametlla» i, si
    venia d'una navegació, s'anuncia la pàgina i el focus va a l'`h1`;
  - una notificació d'una navegació anterior o d'una pàgina desmuntada
    s'ignora.
- En navegar, el desplaçament torna a la posició anterior (enrere i
  endavant), va a l'ancoratge si n'hi ha, o puja a dalt de tot. Mai és suau.
- **Capçalera fixa i focus:** la capçalera pública publica la seva alçada
  real a la variable CSS `--mc-alto-cabecera-fija` (0 quan no és fixa), que
  el document fa servir com a `scroll-padding-top`, perquè cap element
  enfocat no quedi amagat sota la capçalera. L'enrutador també la resta en
  anar a un ancoratge.
- El focus dels controls de la capçalera és un contorn `acento` de 2 px.
- Landmarks: `header`, `nav`, `main` i `footer`; cap no és dins del `main`.

## Avís de prototip

Només a la compilació de previsualització
([ADR-0016](../adr/0016-previsualitzacio-del-prototip-a-github-pages.md)),
`App.vue` mostra `AvisoPrevisualizacion` (`frontend/src/compartido/componentes/`)
a dalt de totes les pàgines de les tres àrees, també la 404:

- Text: «**Prototip** amb dades de demostració: els textos, les persones i
  les imatges són inventats o il·lustratius». «Prototip» va en una etiqueta
  `rojo-club`, i la franja és `crema-club` amb una línia inferior vermella.
  Les dues parelles de colors estan provades com a AA als dos temes.
- És un `aside` amb nom («Avís de prototip»), fora del `main`, sense
  `aria-live` i sense cap element enfocable: l'enllaç «Salta al contingut»
  continua sent el primer element enfocable.
- Va abans de la capçalera i no és fix: la capçalera continua sent fixa i en
  mesura l'alçada igual que sense avís.
- Si el mode és la previsualització ho decideix només `esPrevisualizacion()`
  (`frontend/src/compartido/entorno.ts`).

## Recursos externs

L'aplicació no fa cap petició a un domini extern per carregar fonts, icones
o estils. Les fonts, les textures i el logotip se serveixen com a fitxers
del mateix origen, mai com a URI `data:`.

## Fora d'abast

- Il·lustracions de carbonet definitives: necessiten un encàrrec artístic.
- Evolució retro moderna del logotip.
