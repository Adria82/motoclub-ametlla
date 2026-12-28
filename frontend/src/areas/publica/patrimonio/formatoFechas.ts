// Format de les dates històriques per mostrar-les senceres (fitxa d'un
// esdeveniment, fonts i elements multimèdia).
//
// Una data mai no es mostra amb més precisió de la que té: només l'any, el
// mes i l'any, o el dia complet, segons els camps que hi hagi. Es formata amb
// `Intl` en l'idioma actiu i en UTC, perquè la zona horària del navegador no
// la mogui (com `areas/publica/inicio/fechasCalendario.ts`). El "cap al …" o
// el "(data aproximada)" de les dates aproximades l'afegeix i18n
// (`claveFechaCompleta`, a `etiquetas.ts`).
import type { FechaHistorica } from './tipos'

/** Converteix una data històrica en una `Date` UTC (el primer dia o mes si no n'hi ha). */
function fechaUtc(fecha: FechaHistorica): Date {
  const resultado = new Date(Date.UTC(2000, (fecha.mes ?? 1) - 1, fecha.dia ?? 1))
  // `Date.UTC` interpreta els anys de 0 a 99 com a 1900–1999.
  resultado.setUTCFullYear(fecha.anio)
  return resultado
}

/** Opcions de `Intl` segons la precisió de la data. */
function opcionesPrecision(fecha: FechaHistorica): Intl.DateTimeFormatOptions {
  if (fecha.mes === undefined) return { year: 'numeric' }
  if (fecha.dia === undefined) return { month: 'long', year: 'numeric' }
  return { day: 'numeric', month: 'long', year: 'numeric' }
}

/**
 * Text d'una data històrica en l'idioma indicat, amb la seva precisió (p. ex.
 * "1979", "juny del 1979" o "17 de juny del 1979"). No hi afegeix el "cap
 * al" de les dates aproximades.
 */
export function textoFechaHistorica(fecha: FechaHistorica, idioma: string): string {
  return new Intl.DateTimeFormat(idioma, { ...opcionesPrecision(fecha), timeZone: 'UTC' }).format(
    fechaUtc(fecha),
  )
}

/**
 * Valor de l'atribut `datetime` d'una data històrica (`AAAA`, `AAAA-MM` o
 * `AAAA-MM-DD`), o `null` si la data és aproximada: una data aproximada no
 * porta `<time datetime>`, perquè no transmeti una precisió que no té.
 */
export function valorDatetime(fecha: FechaHistorica): string | null {
  if (fecha.aproximada) return null
  const partes = [String(fecha.anio).padStart(4, '0')]
  if (fecha.mes !== undefined) {
    partes.push(String(fecha.mes).padStart(2, '0'))
    if (fecha.dia !== undefined) partes.push(String(fecha.dia).padStart(2, '0'))
  }
  return partes.join('-')
}
