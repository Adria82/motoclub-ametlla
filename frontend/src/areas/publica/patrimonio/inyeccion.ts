// Punt únic on els components obtenen el repositori de l'arxiu històric.
//
// L'arrel de composició (`src/main.ts`) tria la implementació i la proveeix
// amb `CLAVE_REPOSITORIO_PATRIMONIO`. Els components fan servir
// `usarRepositorioPatrimonio()` i mai no importen cap implementació; els
// tests hi poden proveir un repositori fals (`tests/utilidades/montar.ts`).
import { inject, type InjectionKey } from 'vue'

import type { RepositorioPatrimonio } from './repositorio'

/** Clau d'injecció del repositori de l'arxiu històric. */
export const CLAVE_REPOSITORIO_PATRIMONIO: InjectionKey<RepositorioPatrimonio> =
  Symbol('repositorioPatrimonio')

/**
 * Retorna el repositori de l'arxiu històric proveït a l'aplicació. S'ha de
 * cridar dins de `setup()`. Si no se n'ha proveït cap, és un error de
 * programació i llança una excepció.
 */
export function usarRepositorioPatrimonio(): RepositorioPatrimonio {
  const repositorio = inject(CLAVE_REPOSITORIO_PATRIMONIO, null)
  if (repositorio === null) {
    throw new Error(
      "No s'ha proveït el repositori de l'arxiu històric (CLAVE_REPOSITORIO_PATRIMONIO, a src/main.ts).",
    )
  }
  return repositorio
}
