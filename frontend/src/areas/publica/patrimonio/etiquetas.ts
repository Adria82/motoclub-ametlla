// Claus de traducció de les llistes tancades de l'arxiu històric. Els textos
// són a `compartido/i18n/mensajes/ca.ts`, sota `publica.patrimonio`.
import type { Autenticidad, FechaHistorica, TipoAcontecimiento, TipoMultimedia } from './tipos'

const PREFIJO = 'publica.patrimonio'

/** Clau de l'etiqueta d'un tipus d'esdeveniment. */
export function claveTipoAcontecimiento(tipo: TipoAcontecimiento): string {
  return `${PREFIJO}.tipoAcontecimiento.${tipo}`
}

/** Clau de l'etiqueta d'un tipus d'element multimèdia. */
export function claveTipoMultimedia(tipo: TipoMultimedia): string {
  return `${PREFIJO}.tipoMultimedia.${tipo}`
}

/** Clau de l'etiqueta d'un estat d'autenticitat. */
export function claveAutenticidad(autenticidad: Autenticidad): string {
  return `${PREFIJO}.autenticidad.${autenticidad}`
}

/**
 * Clau del text de l'any d'una data històrica, que rep el paràmetre `anio`:
 * l'any sol o, si la data és aproximada, "cap al <any>". Només mostra l'any,
 * sigui quina sigui la precisió de la data (mai no s'inventa un mes ni un dia).
 */
export function claveAnioHistorico(fecha: FechaHistorica): string {
  return `${PREFIJO}.fecha.${fecha.aproximada ? 'anioAproximado' : 'anio'}`
}

/**
 * Clau del text d'una data històrica sencera, que rep el paràmetre `fecha`
 * (el text de `textoFechaHistorica`, a `formatoFechas.ts`): la data sola o,
 * si és aproximada, "cap al <any>" (només any) o "<data> (data aproximada)"
 * (amb mes; "cap al abril" no seria correcte).
 */
export function claveFechaCompleta(fecha: FechaHistorica): string {
  if (!fecha.aproximada) return `${PREFIJO}.fecha.completa`
  return `${PREFIJO}.fecha.${fecha.mes === undefined ? 'completaAproximadaAnio' : 'completaAproximada'}`
}

/** Clau del text que substitueix un camp pendent de documentar. */
export const CLAVE_PENDIENTE_DOCUMENTAR = `${PREFIJO}.pendienteDocumentar`
