// Màscares decoratives per a text gran (fitxers SVG de `recursos/`).
//
// Donen l'aire de guix i de pinzell dels cartells al titular de la portada.
// Les classes són a `estilos.css`; aquí se'n declaren els paràmetres que un
// test comprova contra els SVG (geometria i opacitat dels forats del gra) i
// contra el contrast dels dos temes.
//
// Criteri de contrast del gra (ADR-0014): es mesura el **color mitjà** del
// text amb gra, no el pitjor punt. Als forats, el text queda a l'opacitat
// dels forats del tema (`GRANO_TIZA.variantes`); la resta és opaca. Només es
// pot fer servir en text gran (WCAG: ≥ 24 px, o 18,66 px en negreta) i en
// parelles que hi arribin al 3:1 (`PAREJAS_CON_GRANO`).
import type { NombreTema, ParejaContraste } from './temas'

/** Variant del gra de guix d'un tema: el fitxer SVG i l'opacitat dels forats. */
export interface VarianteGrano {
  /** Fitxer de `recursos/`. */
  archivo: string
  /**
   * Opacitat del text als forats (0–1). El SVG pinta primer un rectangle
   * sencer amb aquesta opacitat i, a sobre, un rectangle opac amb els forats
   * (regla `evenodd`). Amb 0, el text desapareix del tot als forats.
   */
  opacidadHuecos: number
}

/**
 * Gra de guix: màscara en mosaic (240 px) amb traços secs gairebé
 * horitzontals (el guix arrossegat), esquerdes i motes, que gasten el text en
 * aquests punts. El genera `scripts/generar-grano-tiza.mjs`, amb una variant
 * per tema i exactament la mateixa geometria de forats:
 * - `carbon`: forats buits (0); el guix clar sobre el fons fosc es veu gastat
 *   del tot.
 * - `papel`: forats a 0,5; sobre el fons clar, els forats buits feien la
 *   lletra esquinçada, i a mitja opacitat queda com a tinta gastada.
 * `estilos.css` tria la variant amb la classe de tema de Vuetify més propera
 * (`.v-theme--<tema>`, a través de la propietat `--mc-grano-tiza`).
 */
export const GRANO_TIZA = {
  clase: 'grano-tiza',
  /** Propietat CSS amb la màscara del tema actiu (la defineix `.v-theme--<tema>`). */
  propiedad: '--mc-grano-tiza',
  /**
   * Fracció de la superfície del mosaic que ocupen els forats (0–1), comuna a
   * totes les variants. Un test en calcula l'àrea real a partir dels SVG i
   * exigeix que aquest valor no hi quedi per sota (ara és ~0,174).
   */
  coberturaHuecos: 0.18,
  variantes: {
    carbon: { archivo: 'grano-tiza.svg', opacidadHuecos: 0 },
    papel: { archivo: 'grano-tiza-papel.svg', opacidadHuecos: 0.5 },
  } satisfies Record<NombreTema, VarianteGrano>,
} as const

/** Paràmetres d'un gra de forats: cobertura i opacitat dels forats. */
export interface GranoConHuecos {
  opacidadHuecos: number
  coberturaHuecos: number
}

/**
 * Opacitat mitjana del text amb gra: `1 − cobertura × (1 − opacitatForats)`.
 * Rep el tema (en fa servir la variant de `GRANO_TIZA`) o uns paràmetres
 * explícits. El color mitjà del text és el color del text barrejat amb el
 * fons a aquesta opacitat, i és el que han de fer arribar al 3:1 les
 * parelles amb gra.
 */
export function opacidadMediaGrano(grano: NombreTema | GranoConHuecos): number {
  const { coberturaHuecos, opacidadHuecos } =
    typeof grano === 'string'
      ? {
          coberturaHuecos: GRANO_TIZA.coberturaHuecos,
          opacidadHuecos: GRANO_TIZA.variantes[grano].opacidadHuecos,
        }
      : grano
  return 1 - coberturaHuecos * (1 - opacidadHuecos)
}

/** Traç de pinzell decoratiu sota un text (pseudoelement en color `acento`). */
export const TRAZO_PINCEL = {
  archivo: 'trazo-pincel.svg',
  clase: 'subrayado-pincel',
} as const

/**
 * Brotxada corba que marca l'entrada activa d'un menú (pseudoelement en
 * color `acento`, sota el text). La genera `scripts/generar-trazo-menu.mjs`:
 * una pinzellada curta que puja lleugerament cap a la dreta i hi acaba en
 * pèls secs, com la de la maqueta sota «Inici». És decorativa: l'estat el
 * dona `aria-current` (`page` a l'entrada de la pàgina actual i `true` a la
 * de la seva secció, que també la porten). El cos fa ~4 px de gruix (mai menys de ~3 px
 * fins al 70 % de la llargada), prou perquè `acento` sobre `marco` compti
 * com a indicador no textual (3:1, `PAREJAS_NO_TEXTO`). Amb colors forçats o
 * més contrast passa a ser una barra sòlida (`estilos.css`).
 *
 * `claseAlPasar` és la variant de les entrades no actives: la mateixa
 * brotxada, en color `on-marco` (el del text del menú), quan el ratolí passa
 * pel pare directe del text (l'enllaç) o aquest té el focus de teclat. Amb
 * colors forçats o més contrast torna al subratllat de text.
 */
export const TRAZO_MENU = {
  archivo: 'trazo-menu.svg',
  clase: 'subrayado-menu',
  claseAlPasar: 'subrayado-menu-al-pasar',
  /** Alçada del pseudoelement, en px (la màscara s'estira a aquesta mida). */
  altoPx: 9,
} as const

/**
 * Parelles text/fons que poden portar el gra de guix. Un test comprova que,
 * amb el color mitjà del text (`opacidadMediaGrano` del tema), arriben al 3:1
 * del text gran als dos temes, sobre el fons pla i sobre la textura en el seu pitjor
 * punt. El cas més just és `acento` del tema `carbon` sobre la textura
 * (forats buits); al tema `papel`, amb els forats a mitja opacitat, hi ha més
 * marge.
 */
export const PAREJAS_CON_GRANO: readonly ParejaContraste[] = [
  { texto: 'on-background', fondo: 'background' },
  { texto: 'acento', fondo: 'background' },
]
