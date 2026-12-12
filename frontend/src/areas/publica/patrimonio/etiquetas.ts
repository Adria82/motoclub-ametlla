// Claus de traducció de les llistes tancades de l'arxiu històric. Els textos
// són a `compartido/i18n/mensajes/ca.ts`, sota `publica.patrimonio`.
import type { Autenticidad, TipoAcontecimiento, TipoMultimedia } from './tipos'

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

/** Clau del text que substitueix un camp pendent de documentar. */
export const CLAVE_PENDIENTE_DOCUMENTAR = `${PREFIJO}.pendienteDocumentar`
