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

El component `ConmutadorTema` alterna el tema de tota l'aplicació i desa la
preferència al navegador (`localStorage`, clau `motoclub.tema`). No és cap
dada personal. Si no hi ha preferència o no és vàlida, s'aplica `carbon`.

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
| `success` sobre el fons | 8,74 | 5,67 |
| `info` sobre el fons | 8,65 | 7,07 |
| `warning` sobre el fons | 9,33 | 5,22 |
| `error` sobre el fons | 7,22 | 6,87 |

La vora dels camps de formulari ha d'arribar a 3:1 (WCAG 1.4.11). Per
això el tema hi posa una opacitat de 0,55, més alta que la de Vuetify. Un
test comprova el 3:1 en els dos temes.

Regles:

- Una combinació que no és a `PAREJAS_CONTRASTE` no està permesa.
- Al tema `carbon`, el text vermell és sempre `acento`. `primary` només fa
  ~3:1 com a text, i per això no es fa servir amb les variants `text`,
  `outlined`, `tonal` o `plain`.
- El blau del logotip no és mai text sobre un fons fosc.
- Els enllaços de text són de color `acento` i van subratllats. Els
  components de Vuetify que fan d'enllaç (botons, elements de llista,
  targetes) conserven el seu propi color.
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

## Logotip

- El component `LogotipoClub` mostra una còpia exacta de `img/logo.svg`. Un
  test comprova que és idèntica.
- El logotip no es modifica mai. La seva evolució retro moderna (visió §5.4)
  queda fora d'aquest sistema.
- Té un text alternatiu traduït. Quan es repeteix o va al costat del nom del
  club, es marca com a decoratiu.

## Recursos externs

L'aplicació no fa cap petició a un domini extern per carregar fonts, icones
o estils. Les fonts, les textures i el logotip se serveixen com a fitxers
del mateix origen, mai com a URI `data:`.

## Fora d'abast

- Il·lustracions de carbonet definitives: necessiten un encàrrec artístic.
- Evolució retro moderna del logotip.
