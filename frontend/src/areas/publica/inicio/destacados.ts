// Selecció d'esdeveniments de l'arxiu per a la pàgina d'inici.
//
// Criteri:
// - els esdeveniments destacats (`destacado`), en ordre cronològic; si n'hi
//   ha més del màxim, els primers de la cronologia;
// - si no n'hi ha cap de destacat, els més recents, també presentats en ordre
//   cronològic.
import type {
  RepositorioPatrimonio,
  ResultadoConsulta,
  ResumenAcontecimiento,
} from '../patrimonio/repositorio'

/** Nombre màxim d'esdeveniments de la selecció de la pàgina d'inici. */
export const MAXIMO_DESTACADOS = 6

/**
 * Obté la selecció d'esdeveniments de la pàgina d'inici. Com el repositori, no
 * llança excepcions: si alguna consulta respon `sinConexion`, el resultat
 * també ho és.
 */
export async function obtenerSeleccionDestacados(
  repositorio: RepositorioPatrimonio,
  maximo: number = MAXIMO_DESTACADOS,
): Promise<ResultadoConsulta<readonly ResumenAcontecimiento[]>> {
  const destacados = await repositorio.listarAcontecimientos({ destacados: true })
  if (destacados.tipo !== 'respuesta') return destacados
  if (destacados.datos.length > 0) {
    return { tipo: 'respuesta', datos: destacados.datos.slice(0, maximo) }
  }
  const todos = await repositorio.listarAcontecimientos()
  if (todos.tipo !== 'respuesta') return todos
  // `slice(-0)` retornaria tota la llista: amb un màxim de 0, cap.
  return { tipo: 'respuesta', datos: maximo > 0 ? todos.datos.slice(-maximo) : [] }
}
