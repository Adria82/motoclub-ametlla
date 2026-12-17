// Temes de Vuetify de la identitat Heritage Racing + Carbonet.
//
// - `carbon` (fosc): el tema per defecte de tota l'aplicació.
// - `papel` (clar): seccions de paper (amb `v-theme-provider`) i preferència
//   de l'usuari (`ConmutadorTema`).
//
// Cada tema assigna colors de la paleta (`paleta.ts`) a tokens amb nom. Els
// components fan servir els tokens: `color="primary"`, classes `bg-surface`,
// `text-acento`… o `rgb(var(--v-theme-<token>))` als estils. Vuetify genera,
// per a cada token que no comença per `on-`, les classes `text-<token>`,
// `bg-<token>` i `border-<token>` i la variable `--v-theme-<token>`.
import type { ThemeDefinition } from 'vuetify'

import { mezclarColores } from './contraste'
import { PALETA } from './paleta'

/** Noms dels temes disponibles. */
export const NOMBRES_TEMA = ['carbon', 'papel'] as const

/** Nom d'un tema disponible. */
export type NombreTema = (typeof NOMBRES_TEMA)[number]

/** Tema que es fa servir si l'usuari no n'ha triat cap (o si no és vàlid). */
export const TEMA_POR_DEFECTO: NombreTema = 'carbon'

/** Indica si un valor qualsevol és el nom d'un tema disponible. */
export function esNombreTema(valor: unknown): valor is NombreTema {
  return typeof valor === 'string' && (NOMBRES_TEMA as readonly string[]).includes(valor)
}

/** Colors d'un tema: token → hexadecimal. */
export type ColoresTema = Record<string, string>

/**
 * Definició completa d'un tema: els colors i les variables que es passen a
 * Vuetify. Les claus `on-*` són el color del text sobre el token del mateix
 * nom. Vuetify calcularia les que falten (blanc o negre segons la
 * luminància); es declaren totes explícitament perquè el test de contrast
 * les pugui comprovar.
 */
export interface DefinicionTema {
  dark: boolean
  colors: ColoresTema
  variables: Record<string, string | number>
}

/**
 * Opacitat del text secundari (Vuetify: `medium-emphasis-opacity`). És més
 * alta que la de Vuetify al tema clar (0,6) perquè el text secundari passi
 * l'AA sobre el blanc trencat.
 */
const OPACIDAD_TEXTO_SECUNDARIO = 0.72

/**
 * Opacitat de la vora dels camps (`--v-field-border-opacity`, definida a
 * `estilos.css`). Vuetify hi posa 0,38, que al tema clar no arriba al 3:1 dels
 * components (WCAG 1.4.11). Un test comprova que el CSS fa servir aquest valor
 * i que la vora arriba al 3:1 als dos temes.
 */
export const OPACIDAD_BORDE_CAMPO = 0.55

/**
 * Opacitat màxima de la vinyeta del tema `carbon` (classe `vineta-carbon` a
 * `estilos.css`): a les cantonades, el negre profund (variable
 * `color-vineta` del tema) tapa el fons en aquesta proporció. Només
 * enfosqueix, i al tema `carbon` tot el text sobre el fons és més clar que el
 * fons: el contrast només pot pujar (ho comprova `temas.spec.ts`). El tema
 * `papel` no en té, perquè enfosquir-hi les vores en baixaria el contrast.
 */
export const OPACIDAD_VINETA = 0.85

/** Tema fosc: negre carbó i gris grafit, amb text en blanc trencat. */
const CARBON: DefinicionTema = {
  dark: true,
  colors: {
    background: PALETA.negroCarbon,
    'on-background': PALETA.blancoRoto,
    surface: PALETA.grisGrafito,
    'on-surface': PALETA.blancoRoto,
    'surface-bright': PALETA.grafitoClaro,
    'on-surface-bright': PALETA.blancoRoto,
    'surface-light': PALETA.grafitoClaro,
    'on-surface-light': PALETA.blancoRoto,
    'surface-variant': PALETA.blancoRoto,
    'on-surface-variant': PALETA.negroCarbon,
    // Marc de la web pública (capçalera i peu). Al carbó és igual que el fons:
    // el marc no es distingeix del contingut.
    marco: PALETA.negroCarbon,
    'on-marco': PALETA.blancoRoto,
    // Vermell del logotip com a fons (botons plens). Com a text sobre fosc no
    // arriba a l'AA: per al text vermell cal fer servir `acento`.
    primary: PALETA.rojoLogo,
    'on-primary': PALETA.cremaLogo,
    'primary-darken-1': PALETA.rojoOscuro,
    'on-primary-darken-1': PALETA.cremaLogo,
    secondary: PALETA.cremaLogo,
    'on-secondary': PALETA.negroCarbon,
    'secondary-darken-1': PALETA.beigeEnvejecido,
    'on-secondary-darken-1': PALETA.negroCarbon,
    // Text destacat i enllaços en vermell.
    acento: PALETA.rojoClaro,
    'on-acento': PALETA.negroCarbon,
    // Colors del logotip, per a fons de marca (sempre amb el seu `on-*`).
    'rojo-club': PALETA.rojoLogo,
    'on-rojo-club': PALETA.cremaLogo,
    'azul-club': PALETA.azulLogo,
    'on-azul-club': PALETA.cremaLogo,
    'crema-club': PALETA.cremaLogo,
    'on-crema-club': PALETA.azulLogo,
    success: PALETA.verdeClaro,
    'on-success': PALETA.negroCarbon,
    info: PALETA.azulInfoClaro,
    'on-info': PALETA.negroCarbon,
    warning: PALETA.ambarClaro,
    'on-warning': PALETA.negroCarbon,
    error: PALETA.rojoClaro,
    'on-error': PALETA.negroCarbon,
  },
  variables: {
    'border-color': PALETA.blancoRoto,
    'medium-emphasis-opacity': OPACIDAD_TEXTO_SECUNDARIO,
    'theme-on-dark': PALETA.blancoRoto,
    'theme-on-light': PALETA.negroCarbon,
    'theme-kbd': PALETA.grafitoClaro,
    'theme-on-kbd': PALETA.blancoRoto,
    'theme-code': PALETA.grisGrafito,
    'theme-on-code': PALETA.blancoRoto,
    // Color de la vinyeta (`vineta-carbon`). Vuetify el publica com a
    // `--v-color-vineta` (components RGB), només dins d'aquest tema.
    'color-vineta': PALETA.negroProfundo,
  },
}

/** Tema clar: blanc trencat i paper envellit, amb text en negre carbó. */
const PAPEL: DefinicionTema = {
  dark: false,
  colors: {
    background: PALETA.blancoRoto,
    'on-background': PALETA.negroCarbon,
    surface: PALETA.papelClaro,
    'on-surface': PALETA.negroCarbon,
    'surface-bright': PALETA.papelClaro,
    'on-surface-bright': PALETA.negroCarbon,
    'surface-light': PALETA.beigeEnvejecido,
    'on-surface-light': PALETA.negroCarbon,
    'surface-variant': PALETA.grisGrafito,
    'on-surface-variant': PALETA.blancoRoto,
    // Marc de la web pública (capçalera i peu): paper envellit, perquè es
    // distingeixi del contingut en blanc trencat.
    marco: PALETA.beigeEnvejecido,
    'on-marco': PALETA.negroCarbon,
    primary: PALETA.rojoLogo,
    'on-primary': PALETA.cremaLogo,
    'primary-darken-1': PALETA.rojoOscuro,
    'on-primary-darken-1': PALETA.cremaLogo,
    secondary: PALETA.azulLogo,
    'on-secondary': PALETA.cremaLogo,
    'secondary-darken-1': PALETA.negroCarbon,
    'on-secondary-darken-1': PALETA.blancoRoto,
    // Sobre paper, el vermell del logotip ja passa l'AA com a text.
    acento: PALETA.rojoLogo,
    'on-acento': PALETA.cremaLogo,
    'rojo-club': PALETA.rojoLogo,
    'on-rojo-club': PALETA.cremaLogo,
    'azul-club': PALETA.azulLogo,
    'on-azul-club': PALETA.cremaLogo,
    'crema-club': PALETA.cremaLogo,
    'on-crema-club': PALETA.azulLogo,
    success: PALETA.verdeOscuro,
    'on-success': PALETA.papelClaro,
    info: PALETA.azulInfoOscuro,
    'on-info': PALETA.papelClaro,
    warning: PALETA.ambarOscuro,
    'on-warning': PALETA.papelClaro,
    error: PALETA.rojoOscuro,
    'on-error': PALETA.papelClaro,
  },
  variables: {
    'border-color': PALETA.negroCarbon,
    'medium-emphasis-opacity': OPACIDAD_TEXTO_SECUNDARIO,
    'theme-on-dark': PALETA.blancoRoto,
    'theme-on-light': PALETA.negroCarbon,
    'theme-kbd': PALETA.beigeEnvejecido,
    'theme-on-kbd': PALETA.negroCarbon,
    'theme-code': PALETA.beigeEnvejecido,
    'theme-on-code': PALETA.negroCarbon,
  },
}

/** Definició de cada tema. */
export const TEMAS: Record<NombreTema, DefinicionTema> = { carbon: CARBON, papel: PAPEL }

/**
 * Opcions de tema per a `createVuetify`. Els temes `light` i `dark` de
 * Vuetify continuen existint internament (són la base que Vuetify combina
 * amb els nostres), però l'aplicació no els fa servir.
 */
export function opcionesTemaVuetify(temaInicial: NombreTema = TEMA_POR_DEFECTO) {
  const temas: Record<string, ThemeDefinition> = { ...TEMAS }
  return { defaultTheme: temaInicial, themes: temas }
}

// --- Parelles de contrast ----------------------------------------------------

/**
 * Parella text/fons permesa en un tema. `texto` i `fondo` són tokens del
 * tema. Si `enfasis` és `'media'`, el text es pinta amb l'opacitat del text
 * secundari (`medium-emphasis-opacity`).
 */
export interface ParejaContraste {
  texto: string
  fondo: string
  enfasis?: 'media'
}

/** Tokens semàntics, que es poden fer servir com a text i com a fons. */
const TOKENS_SEMANTICOS = ['success', 'info', 'warning', 'error'] as const

/**
 * Parelles text/fons PERMESES als dos temes. Totes han de complir l'AA
 * (ho exigeix un test). Qualsevol altra combinació no està permesa: per
 * exemple, `primary` com a color de text sobre `background` al tema fosc
 * (feu servir `acento`), o el blau del logotip com a text sobre fosc.
 */
export const PAREJAS_CONTRASTE: readonly ParejaContraste[] = [
  { texto: 'on-background', fondo: 'background' },
  { texto: 'on-background', fondo: 'background', enfasis: 'media' },
  { texto: 'on-surface', fondo: 'surface' },
  { texto: 'on-surface', fondo: 'surface', enfasis: 'media' },
  { texto: 'on-surface-light', fondo: 'surface-light' },
  { texto: 'on-surface-bright', fondo: 'surface-bright' },
  { texto: 'on-surface-variant', fondo: 'surface-variant' },
  // Marc de la web pública. El text secundari del marc (`text-medium-emphasis`)
  // es pinta amb `on-background`, que és igual que `on-marco` als dos temes
  // (ho comprova un test). `acento` sobre el marc NO és una parella de text:
  // amb la textura de paper en el seu pitjor punt només fa 4,05:1 (vegeu
  // `PAREJAS_NO_TEXTO`).
  { texto: 'on-marco', fondo: 'marco' },
  { texto: 'on-marco', fondo: 'marco', enfasis: 'media' },
  { texto: 'on-primary', fondo: 'primary' },
  { texto: 'on-primary-darken-1', fondo: 'primary-darken-1' },
  { texto: 'on-secondary', fondo: 'secondary' },
  { texto: 'on-secondary-darken-1', fondo: 'secondary-darken-1' },
  { texto: 'secondary', fondo: 'background' },
  { texto: 'secondary', fondo: 'surface' },
  { texto: 'acento', fondo: 'background' },
  { texto: 'acento', fondo: 'surface' },
  { texto: 'on-acento', fondo: 'acento' },
  { texto: 'on-rojo-club', fondo: 'rojo-club' },
  { texto: 'on-azul-club', fondo: 'azul-club' },
  { texto: 'on-crema-club', fondo: 'crema-club' },
  ...TOKENS_SEMANTICOS.flatMap((token): ParejaContraste[] => [
    { texto: token, fondo: 'background' },
    { texto: token, fondo: 'surface' },
    { texto: `on-${token}`, fondo: token },
  ]),
]

/**
 * Parelles d'elements NO textuals (WCAG 1.4.11: vores, indicadors i focus)
 * amb el fons, que han d'arribar al 3:1 als dos temes, també sobre la
 * textura en el seu pitjor punt (ho exigeix un test). `texto` és el color de
 * l'element (p. ex. la brotxada de l'entrada activa o el contorn de focus).
 *
 * - `acento` sobre `marco`: brotxada de l'entrada activa i contorn de focus de
 *   la capçalera pública. Com a text no arriba a l'AA amb la textura de
 *   paper (4,05:1): no s'hi pot fer servir per a text.
 * - `on-marco` sobre `marco`: vores dels botons `outlined` de la capçalera.
 */
export const PAREJAS_NO_TEXTO: readonly ParejaContraste[] = [
  { texto: 'acento', fondo: 'marco' },
  { texto: 'on-marco', fondo: 'marco' },
]

/** Valor hexadecimal d'un token d'un tema. Llança un error si no existeix. */
export function colorDeToken(nombreTema: NombreTema, token: string): string {
  const color = TEMAS[nombreTema].colors[token]
  if (color === undefined) {
    throw new Error(`El tema "${nombreTema}" no té el token "${token}"`)
  }
  return color
}

/**
 * Colors efectius (hexadecimal) d'una parella en un tema: el text ja
 * compost amb l'opacitat que li toca.
 */
export function coloresDePareja(
  nombreTema: NombreTema,
  pareja: ParejaContraste,
): { texto: string; fondo: string } {
  const fondo = colorDeToken(nombreTema, pareja.fondo)
  let texto = colorDeToken(nombreTema, pareja.texto)
  if (pareja.enfasis === 'media') {
    const opacidad = Number(TEMAS[nombreTema].variables['medium-emphasis-opacity'])
    texto = mezclarColores(texto, fondo, opacidad)
  }
  return { texto, fondo }
}
