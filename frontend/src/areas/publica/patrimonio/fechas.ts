// Regles de les dates històriques: validesa, dècada i ordre cronològic.
import type { FechaHistorica } from './tipos'

/** Primer any de la dècada d'un any (p. ex. 1987 → 1980). */
export function decadaDe(anio: number): number {
  return Math.floor(anio / 10) * 10
}

/**
 * Indica si una data històrica és vàlida: any enter, mes de l'1 al 12, i dia
 * només si hi ha mes i existeix en aquell mes (té en compte els anys de
 * traspàs).
 */
export function esFechaHistoricaValida(fecha: FechaHistorica): boolean {
  if (!Number.isInteger(fecha.anio)) return false
  if (fecha.mes === undefined) return fecha.dia === undefined
  if (!Number.isInteger(fecha.mes) || fecha.mes < 1 || fecha.mes > 12) return false
  if (fecha.dia === undefined) return true
  // El dia 0 del mes següent és l'últim dia del mes.
  const diasDelMes = new Date(Date.UTC(fecha.anio, fecha.mes, 0)).getUTCDate()
  return Number.isInteger(fecha.dia) && fecha.dia >= 1 && fecha.dia <= diasDelMes
}

/**
 * Compara dues dates en ordre cronològic. Dins del mateix any, una data sense
 * mes va abans que les que en tenen, i dins del mateix mes, una sense dia va
 * abans que les que en tenen. `aproximada` no afecta l'ordre.
 */
export function compararFechas(a: FechaHistorica, b: FechaHistorica): number {
  return a.anio - b.anio || (a.mes ?? 0) - (b.mes ?? 0) || (a.dia ?? 0) - (b.dia ?? 0)
}

/**
 * Ordre cronològic dels esdeveniments: per data i, amb la mateixa data, per
 * slug (desempat estable, perquè anterior i següent siguin sempre els mateixos).
 */
export function compararCronologicamente(
  a: { fecha: FechaHistorica; slug: string },
  b: { fecha: FechaHistorica; slug: string },
): number {
  return compararFechas(a.fecha, b.fecha) || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0)
}
