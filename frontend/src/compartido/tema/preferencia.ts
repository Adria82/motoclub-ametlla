// Preferència de tema de l'usuari, desada al `localStorage` del navegador.
//
// És només una preferència de presentació (no és cap dada personal ni de
// seguretat). El valor desat es valida sempre contra la llista de temes: si
// no és vàlid, o si el navegador no deixa fer servir l'emmagatzematge (mode
// privat, galetes bloquejades…), es fa servir el tema per defecte.
import { esNombreTema, TEMA_POR_DEFECTO, type NombreTema } from './temas'

/** Clau del `localStorage` on es desa el tema triat. */
export const CLAVE_PREFERENCIA_TEMA = 'motoclub.tema'

/** Part de l'API `Storage` que fa servir aquest mòdul (substituïble als tests). */
export type AlmacenPreferencias = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Retorna el `localStorage` del navegador o `null` si no hi és. Accedir a
 * `localStorage` pot llançar una excepció (p. ex. `SecurityError`).
 */
function almacenDelNavegador(): AlmacenPreferencias | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** Llegeix el tema desat. Sense preferència vàlida, retorna el tema per defecte. */
export function leerPreferenciaTema(
  almacen: AlmacenPreferencias | null = almacenDelNavegador(),
): NombreTema {
  try {
    const valor = almacen?.getItem(CLAVE_PREFERENCIA_TEMA)
    return esNombreTema(valor) ? valor : TEMA_POR_DEFECTO
  } catch {
    return TEMA_POR_DEFECTO
  }
}

/**
 * Desa el tema triat. Retorna `false` si no s'ha pogut desar (el canvi de
 * tema continua aplicat, però no es recordarà).
 */
export function guardarPreferenciaTema(
  nombreTema: NombreTema,
  almacen: AlmacenPreferencias | null = almacenDelNavegador(),
): boolean {
  if (!almacen || !esNombreTema(nombreTema)) return false
  try {
    almacen.setItem(CLAVE_PREFERENCIA_TEMA, nombreTema)
    return true
  } catch {
    return false
  }
}
