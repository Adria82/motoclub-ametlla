// Descripció de les textures del tema (fitxers SVG de `recursos/`).
//
// Les textures són taques, motes i traços sobre el fons del tema. Per
// garantir que no fan baixar cap parella text/fons per sota de l'AA, aquí es
// declara la tinta i l'opacitat màxima de cada textura. Un test comprova que
// els SVG no la superen i que el contrast es manté amb el fons enfosquit (o
// aclarit) en el pitjor punt de la textura.
//
// Cada atribut d'opacitat d'un SVG és una capa (p. ex. les taques i les
// fibres del paper, o els núvols i el gra del carbonet). En el pitjor punt
// totes les capes se superposen, i l'opacitat composta és
// `1 - Π(1 - opacitat_i)`. Perquè el càlcul sigui veraç, els elements d'una
// mateixa capa no poden sumar opacitat on se solapen:
// - `textura-papel.svg` posa l'opacitat a cada element (`fill-opacity`,
//   `stroke-opacity`) i els elements de cada capa no se solapen entre ells;
// - `textura-grafito.svg` posa l'opacitat al grup (`<g opacity>`), que es
//   compon un sol cop per a tot el grup: els elements de dins poden
//   solapar-se sense superar-la. La genera `scripts/generar-textura-grafito.mjs`.
import { PALETA } from './paleta'
import type { NombreTema } from './temas'

/** Descripció d'una textura. */
export interface Textura {
  /** Fitxer de `recursos/`. */
  archivo: string
  /** Classe CSS que l'aplica (definida a `estilos.css`). */
  clase: string
  /** Tema sobre el qual es fa servir (en pinta un dels `FONDOS_CON_TEXTURA`). */
  tema: NombreTema
  /** Únic color de la textura. */
  tinta: string
  /** Opacitat composta màxima: totes les capes superposades en un punt (0–1). */
  opacidadMaxima: number
}

/**
 * Tokens de fons que poden portar textura. Per defecte, la classe de textura
 * pinta el `background` del tema; una classe `bg-<token>` al mateix element
 * en substitueix el color (p. ex. `bg-marco` a la capçalera i al peu públics),
 * perquè les classes utilitàries de Vuetify passen per davant de les de
 * textura (`estilos.css`). Els tests comproven el contrast de les parelles
 * sobre aquests fons en el pitjor punt de cada textura.
 */
export const FONDOS_CON_TEXTURA = ['background', 'marco'] as const

export const TEXTURAS: readonly Textura[] = [
  {
    archivo: 'textura-papel.svg',
    clase: 'textura-papel',
    tema: 'papel',
    // Sèpia: taques i fibres de paper envellit.
    tinta: PALETA.tintaSepia,
    opacidadMaxima: 0.09,
  },
  {
    archivo: 'textura-grafito.svg',
    clase: 'textura-grafito',
    tema: 'carbon',
    // Gra de paper de carbonet clar sobre el negre carbó, en dues capes
    // (`<g opacity>`): núvols (0,035: tocs rodons de 5 px, densos al cor del
    // núvol i esclarissats a la vora) i gra (0,067: milers de motes de 1 a
    // 1,9 px amb densitat irregular i unes poques ratllades llargues de
    // 0,6 px). Composició al pitjor punt: 0,0997; es declara 0,10. Per
    // sobre de ~0,11, `acento` (i `error`, del mateix color) sobre
    // `background` baixa del 4,5:1; amb 0,10 en fa 4,67.
    tinta: PALETA.blancoRoto,
    opacidadMaxima: 0.1,
  },
]

/**
 * Classe CSS de la textura que correspon a un tema (`textura-papel` per a
 * `papel`, `textura-grafito` per a `carbon`). Serveix als elements que
 * segueixen el tema actiu i n'han de pintar el fons amb textura.
 */
export function claseTexturaDeTema(tema: NombreTema): string {
  const textura = TEXTURAS.find((candidata) => candidata.tema === tema)
  if (textura === undefined) {
    throw new Error(`Cap textura per al tema "${tema}"`)
  }
  return textura.clase
}
