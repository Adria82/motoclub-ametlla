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
| Vermell clar | `#FF7A7A` | Text vermell (`acento`) i `error` sobre fosc |
| Vermell fosc | `#A50E26` | `error` sobre clar |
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
| `acento` sobre el fons | 7,22 | 5,18 |
| `acento` sobre la superfície | 6,28 | 5,55 |
| Text sobre el marc | 16,06 | 14,32 |
| `success` sobre el fons | 8,74 | 5,67 |
| `info` sobre el fons | 8,65 | 7,07 |
| `warning` sobre el fons | 9,33 | 5,22 |
| `error` sobre el fons | 7,22 | 6,87 |

La vora dels camps de formulari ha d'arribar a 3:1 (WCAG 1.4.11). Per
això el tema hi posa una opacitat de 0,55, més alta que la de Vuetify. Un
test comprova el 3:1 en els dos temes.

Els elements no textuals (la barra de l'entrada activa, el contorn de focus,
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
  navegació principal són `on-marco`, només se subratllen amb el
  ratolí a sobre, i l'entrada activa es marca amb una barra `acento`.
- El color no és mai l'únic portador d'informació: l'estat també es diu
  amb text.

## Tipografia

Fonts amb llicència OFL, empaquetades amb l'aplicació:

| Ús | Família | Pesos |
|---|---|---|
| Titulars | Barlow Condensed | 600, i 600 i 700 en cursiva |
| Text | Barlow | 400, 400 en cursiva, 600 i 700 |
| Anotacions manuscrites | Caveat | 600 |

- Els encapçalaments (`h1`–`h6`) fan servir la lletra de titular. La classe
  `texto-titular` l'aplica a un text que no és un encapçalament.
- `texto-anotacion` és només per a anotacions breus i decoratives, mai per a
  text llarg ni per a informació important.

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
| `textura-grafito` | Traços de grafit, per al tema `carbon` |
| `borde-rasgado-superior`, `-inferior`, `-ambos` | Vores esquinçades entre seccions |

- Les textures són SVG estàtics molt subtils, i no fan baixar el contrast
  del text per sota de l'AA.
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
| `/historia` | La nostra història (provisional, en construcció) |
| `/actividades` | Activitats (provisional) |
| `/hazte-socio` | Fes-te soci (provisional) |
| `/actualidad` | Actualitat (provisional) |
| qualsevol altra | Pàgina no trobada (404), també amb la maquetació |

- **Capçalera:** segueix el tema global, igual que el peu. Tots dos, i el
  panell del menú mòbil, tenen el fons `marco` amb la textura del tema:
  negre carbó amb grafit a `carbon`, i beix envellit amb paper a `papel`,
  perquè el marc es distingeixi del contingut en blanc trencat.
  Porta el logotip enllaçat a l'inici, «Des de 1975», la navegació
  principal, el botó «Àrea de socis», el `ConmutadorTema` i l'indicador
  d'idioma «CA». L'indicador només informa: de moment l'únic idioma és el
  català.
- **Navegació:** una sola `nav` («Navegació principal»). A partir de
  1145 px (punt `lg` de Vuetify) els enllaços i les accions (Àrea de socis,
  tema i idioma) es veuen en línia. Per sota, el botó «Menú» els desplega
  (`aria-expanded`), perquè a 360 px no caben a la barra. El menú es tanca
  en canviar de pàgina, amb Escapada (el focus torna al botó) i quan el
  focus surt de la navegació, perquè el panell no tapi l'element enfocat.
  L'entrada activa porta `aria-current="page"` i una barra `acento`.
- **Peu:** conté el club, el contacte i l'espai dels col·laboradors. Fins
  que el club no validi les dades reals, són de demostració i porten
  `[DEMO]`: un correu d'`example.org`, cap adreça ni telèfon, i caixes de
  col·laboradors genèriques.
- Les seccions encara pendents fan servir `PaginaEnConstruccion`, que pren el
  títol de la ruta.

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
- En navegar, el desplaçament torna a la posició anterior (enrere i
  endavant), va a l'ancoratge si n'hi ha, o puja a dalt de tot. Mai és suau.
- El focus dels controls de la capçalera és un contorn `acento` de 2 px.
- Landmarks: `header`, `nav`, `main` i `footer`; cap no és dins del `main`.

## Recursos externs

L'aplicació no fa cap petició a un domini extern per carregar fonts, icones
o estils. Les fonts, les textures i el logotip se serveixen com a fitxers
del mateix origen, mai com a URI `data:`.

## Fora d'abast

- Il·lustracions de carbonet definitives: necessiten un encàrrec artístic.
- Evolució retro moderna del logotip.
