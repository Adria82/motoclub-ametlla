// Repositoris falsos de l'arxiu històric per als tests de les pàgines.
import { crearRepositorioEnMemoria } from '@/areas/publica/patrimonio/demo/repositorioMemoria'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import type { DatosPatrimonio } from '@/areas/publica/patrimonio/tipos'

/** Repositori fals amb les dades indicades (la resta de llistes, buides). */
export function crearRepositorioFalso(datos: Partial<DatosPatrimonio> = {}): RepositorioPatrimonio {
  return crearRepositorioEnMemoria(async () => ({
    acontecimientos: [],
    personas: [],
    lugares: [],
    fuentes: [],
    colecciones: [],
    multimedia: [],
    ...datos,
  }))
}

/** Repositori fals que respon `sinConexion` a totes les consultes. */
export function crearRepositorioSinConexion(): RepositorioPatrimonio {
  const sinConexion = async () => ({ tipo: 'sinConexion' }) as const
  return {
    listarAcontecimientos: sinConexion,
    listarDecadas: sinConexion,
    obtenerAcontecimiento: sinConexion,
    listarColecciones: sinConexion,
    obtenerColeccion: sinConexion,
  }
}
