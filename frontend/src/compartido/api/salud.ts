// Consulta de l'estat de salut del backend (`GET /api/salud`).
import { obtenerJson, type OpcionesPeticion } from './cliente'

/** Estat global de l'aplicació segons el backend. */
export type EstadoAplicacion = 'correcto' | 'degradado'

/** Estat de la base de dades segons el backend. */
export type EstadoBaseDatos = 'correcto' | 'error'

/**
 * Resultat de consultar la salut del backend.
 *
 * - `respuesta`: el backend ha respost amb un cos vàlid del contracte.
 * - `sinConexion`: el backend no és accessible o ha respost una cosa que no
 *   és al contracte (p. ex. un 502 o un 504 del proxy).
 */
export type ResultadoSalud =
  | { tipo: 'respuesta'; estado: EstadoAplicacion; baseDatos: EstadoBaseDatos }
  | { tipo: 'sinConexion' }

/**
 * Combinacions vàlides del contracte, per codi d'estat HTTP: `200` quan tot
 * és correcte i `503` quan la base de dades no respon.
 */
const RESPUESTAS_VALIDAS: Record<number, { estado: EstadoAplicacion; baseDatos: EstadoBaseDatos }> =
  {
    200: { estado: 'correcto', baseDatos: 'correcto' },
    503: { estado: 'degradado', baseDatos: 'error' },
  }

/**
 * Temps d'espera de la consulta de salut, en mil·lisegons.
 *
 * Ha de ser més llarg que `TIEMPO_ESPERA_CONEXION_SEGUNDOS` (5 s) de
 * `backend/src/motoclub/compartido/persistencia.py`: amb la base de dades
 * caiguda, el backend tarda aquest temps a respondre el 503. A més, psycopg
 * el pot aplicar per adreça (p. ex. `localhost` es resol a `::1` i a
 * `127.0.0.1`), de manera que l'espera real pot ser un múltiple de 5 s. Amb el
 * valor per defecte del client (5 s), el frontend mostraria "sense connexió"
 * en lloc de "degradat". Si es canvia el temps del backend, cal revisar aquest.
 */
export const TIEMPO_ESPERA_SALUD_MS = 15000

/**
 * Consulta la salut del backend.
 *
 * No confia en el cos rebut: només accepta les combinacions de codi HTTP i
 * valors del contracte. Qualsevol altra cosa es tracta com a `sinConexion`.
 * Per defecte espera `TIEMPO_ESPERA_SALUD_MS`.
 */
export async function consultarSalud(opciones: OpcionesPeticion = {}): Promise<ResultadoSalud> {
  const resultado = await obtenerJson('/salud', {
    ...opciones,
    tiempoEsperaMs: opciones.tiempoEsperaMs ?? TIEMPO_ESPERA_SALUD_MS,
  })
  if (resultado.tipo === 'sinConexion') {
    return resultado
  }

  const esperada = RESPUESTAS_VALIDAS[resultado.estadoHttp]
  const cuerpo = resultado.cuerpo
  if (
    esperada !== undefined &&
    typeof cuerpo === 'object' &&
    cuerpo !== null &&
    'estado' in cuerpo &&
    'base_datos' in cuerpo &&
    cuerpo.estado === esperada.estado &&
    cuerpo.base_datos === esperada.baseDatos
  ) {
    return { tipo: 'respuesta', ...esperada }
  }
  return { tipo: 'sinConexion' }
}
