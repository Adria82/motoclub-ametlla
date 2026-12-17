// Càlcul del contrast de colors segons WCAG 2.x.
//
// Funcions pures, sense dependències: les fan servir els tests del tema (per
// exigir l'AA a totes les parelles text/fons declarades) i la pàgina d'estil
// (per mostrar-ne les ràtios).

/** Ràtio mínima de contrast per a text normal, nivell AA (WCAG 2.x, 1.4.3). */
export const RATIO_MINIMO_AA = 4.5

/**
 * Ràtio mínima de contrast per a text gran, nivell AA (WCAG 2.x, 1.4.3): com
 * a mínim 24 px, o 18,66 px en negreta.
 */
export const RATIO_MINIMO_AA_TEXTO_GRANDE = 3

/** Ràtio mínima de contrast dels components i gràfics, nivell AA (WCAG 2.x, 1.4.11). */
export const RATIO_MINIMO_NO_TEXTO = 3

/** Color en components sRGB de 0 a 255. */
interface ColorRgb {
  r: number
  g: number
  b: number
}

const PATRON_HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

/**
 * Converteix un color `#rgb` o `#rrggbb` en components RGB. Llança un error
 * si el format no és vàlid (els tokens del tema sempre ho són).
 */
export function hexARgb(hex: string): ColorRgb {
  const coincidencia = PATRON_HEX.exec(hex)
  if (!coincidencia) {
    throw new Error(`Color hexadecimal no vàlid: "${hex}"`)
  }
  let digitos = coincidencia[1]!
  if (digitos.length === 3) {
    digitos = [...digitos].map((digito) => digito + digito).join('')
  }
  const valor = Number.parseInt(digitos, 16)
  return { r: (valor >> 16) & 0xff, g: (valor >> 8) & 0xff, b: valor & 0xff }
}

/** Converteix components RGB (0–255, s'arrodoneixen) en `#RRGGBB`. */
export function rgbAHex({ r, g, b }: ColorRgb): string {
  return (
    '#' +
    [r, g, b]
      .map((canal) =>
        Math.round(Math.min(255, Math.max(0, canal)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  )
}

/** Linealitza un canal sRGB (0–255) segons la definició de WCAG 2.x. */
function linealizar(canal: number): number {
  const c = canal / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** Luminància relativa d'un color (0 = negre, 1 = blanc). */
export function luminanciaRelativa(hex: string): number {
  const { r, g, b } = hexARgb(hex)
  return 0.2126 * linealizar(r) + 0.7152 * linealizar(g) + 0.0722 * linealizar(b)
}

/** Ràtio de contrast entre dos colors, d'1 a 21. L'ordre no importa. */
export function ratioContraste(colorA: string, colorB: string): number {
  const la = luminanciaRelativa(colorA)
  const lb = luminanciaRelativa(colorB)
  const clara = Math.max(la, lb)
  const fosca = Math.min(la, lb)
  return (clara + 0.05) / (fosca + 0.05)
}

/** Indica si una ràtio arriba a l'AA per a text normal. */
export function cumpleAA(ratio: number): boolean {
  return ratio >= RATIO_MINIMO_AA
}

/**
 * Color resultant de pintar `primerPlano` amb opacitat `opacidad` (0–1) a
 * sobre de `fondo` (composició "source-over" en sRGB, com fa el navegador).
 * Serveix per calcular el contrast del text amb opacitat (p. ex. el text
 * secundari de Vuetify) i dels fons amb textura.
 */
export function mezclarColores(primerPlano: string, fondo: string, opacidad: number): string {
  const davant = hexARgb(primerPlano)
  const darrere = hexARgb(fondo)
  const mezclar = (a: number, b: number) => a * opacidad + b * (1 - opacidad)
  return rgbAHex({
    r: mezclar(davant.r, darrere.r),
    g: mezclar(davant.g, darrere.g),
    b: mezclar(davant.b, darrere.b),
  })
}
