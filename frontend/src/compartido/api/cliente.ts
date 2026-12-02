// Client mínim de l'API del backend, basat en `fetch` nativ.
//
// Totes les crides al backend passen per aquí. Les rutes són relatives a
// `/api`: en desenvolupament les redirigeix el proxy de Vite i, desplegat, el
// mateix origen que serveix el frontend. Aquest client no interpreta el cos:
// cada funció de l'API (p. ex. `salud.ts`) el valida amb els valors que espera.

/** Prefix comú de totes les rutes de l'API. */
export const BASE_API = '/api'

/** Temps d'espera per defecte d'una petició, en mil·lisegons. */
export const TIEMPO_ESPERA_POR_DEFECTO_MS = 5000

/**
 * Resultat d'una petició a l'API.
 *
 * - `respuesta`: el backend ha respost amb un cos JSON (sigui quin sigui el
 *   codi d'estat HTTP). El cos és `unknown` i s'ha de validar.
 * - `sinConexion`: no s'ha pogut obtenir cap resposta JSON (error de xarxa,
 *   temps d'espera exhaurit o cos que no és JSON, com el d'un 502 del proxy).
 */
export type ResultadoPeticion =
  { tipo: 'respuesta'; estadoHttp: number; cuerpo: unknown } | { tipo: 'sinConexion' }

/** Opcions de `obtenerJson`. */
export interface OpcionesPeticion {
  /** Temps d'espera en mil·lisegons. */
  tiempoEsperaMs?: number
}

/**
 * Fa una petició `GET` a una ruta de l'API i en retorna el cos JSON.
 *
 * No llança mai excepcions: qualsevol fallada de xarxa o de format es
 * converteix en `{ tipo: 'sinConexion' }`.
 *
 * @param ruta Ruta relativa a `BASE_API`, començant per `/` (p. ex. `/salud`).
 */
export async function obtenerJson(
  ruta: string,
  opciones: OpcionesPeticion = {},
): Promise<ResultadoPeticion> {
  const { tiempoEsperaMs = TIEMPO_ESPERA_POR_DEFECTO_MS } = opciones
  try {
    const respuesta = await fetch(`${BASE_API}${ruta}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(tiempoEsperaMs),
    })
    const cuerpo: unknown = await respuesta.json()
    return { tipo: 'respuesta', estadoHttp: respuesta.status, cuerpo }
  } catch {
    // Error de xarxa, temps d'espera exhaurit o cos que no és JSON.
    return { tipo: 'sinConexion' }
  }
}
