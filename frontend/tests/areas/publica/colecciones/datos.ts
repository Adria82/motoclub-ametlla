// Dades de prova de les col·leccions (repositoris falsos dels tests de
// `PaginaColecciones` i `PaginaColeccion`). Són sintètiques i porten la marca
// `[PROVA]`. Els elements multimèdia són els de la fitxa d'esdeveniment.
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import type { Acontecimiento, Coleccion, DatosPatrimonio } from '@/areas/publica/patrimonio/tipos'

import { crearRepositorioFalso } from '../../../utilidades/patrimonio'
import { CARTEL_SIN_VERIFICAR, FOTO_AUTENTICA, FOTO_RECREACION } from '../fichaAcontecimiento/datos'

export { CARTEL_SIN_VERIFICAR, FOTO_AUTENTICA, FOTO_RECREACION }

function acontecimiento(
  id: string,
  slug: string,
  anio: number,
  multimediaIds: string[] = [],
): Acontecimiento {
  return {
    id,
    slug,
    titulo: `[PROVA] Esdeveniment del ${anio}`,
    tipo: 'competicion',
    fecha: { anio, aproximada: false },
    resumen: `[PROVA] Resum de l'esdeveniment del ${anio}`,
    protagonistaIds: [],
    multimediaIds,
    fuenteIds: [],
  }
}

export const ACONTECIMIENTO_1970 = acontecimiento('a-1970', 'esdeveniment-1970', 1970)
export const ACONTECIMIENTO_1979 = acontecimiento('a-1979', 'esdeveniment-1979', 1979, [
  FOTO_AUTENTICA.id,
])
/** És a dues col·leccions (`COMPLETA` i `SOLO_ACONTECIMIENTOS`). */
export const ACONTECIMIENTO_1985 = acontecimiento('a-1985', 'esdeveniment-1985', 1985)

/**
 * Col·lecció amb esdeveniments (desordenats: la pàgina els mostra en ordre
 * cronològic) i elements (en l'ordre de la col·lecció).
 */
export const COMPLETA: Coleccion = {
  id: 'c-completa',
  slug: 'coleccio-completa',
  nombre: '[PROVA] Col·lecció completa',
  descripcion: '[PROVA] Descripció de la col·lecció completa',
  acontecimientoIds: [ACONTECIMIENTO_1985.id, ACONTECIMIENTO_1970.id, ACONTECIMIENTO_1979.id],
  multimediaIds: [CARTEL_SIN_VERIFICAR.id, FOTO_RECREACION.id, FOTO_AUTENTICA.id],
}

/** Només esdeveniments i sense descripció. */
export const SOLO_ACONTECIMIENTOS: Coleccion = {
  id: 'c-solo-acontecimientos',
  slug: 'coleccio-nomes-esdeveniments',
  nombre: '[PROVA] Col·lecció només amb esdeveniments',
  acontecimientoIds: [ACONTECIMIENTO_1985.id],
  multimediaIds: [],
}

/** Només elements; la portada és una recreació. */
export const SOLO_MULTIMEDIA: Coleccion = {
  id: 'c-solo-multimedia',
  slug: 'coleccio-nomes-multimedia',
  nombre: '[PROVA] Col·lecció només amb elements',
  descripcion: '[PROVA] Descripció de la col·lecció d’elements',
  acontecimientoIds: [],
  multimediaIds: [FOTO_RECREACION.id],
}

/** Sense cap esdeveniment ni element. */
export const VACIA: Coleccion = {
  id: 'c-vacia',
  slug: 'coleccio-buida',
  nombre: '[PROVA] Col·lecció buida',
  descripcion: '[PROVA] Descripció de la col·lecció buida',
  acontecimientoIds: [],
  multimediaIds: [],
}

export const DATOS: Partial<DatosPatrimonio> = {
  acontecimientos: [ACONTECIMIENTO_1970, ACONTECIMIENTO_1979, ACONTECIMIENTO_1985],
  colecciones: [COMPLETA, SOLO_ACONTECIMIENTOS, SOLO_MULTIMEDIA, VACIA],
  multimedia: [FOTO_AUTENTICA, FOTO_RECREACION, CARTEL_SIN_VERIFICAR],
}

/** Repositori fals amb les dades de prova. */
export function crearRepositorioColecciones(): RepositorioPatrimonio {
  return crearRepositorioFalso(DATOS)
}

/**
 * Repositori de prova en què les consultes de les col·leccions (la llista i
 * cadascuna) es poden retenir fins que el test les allibera.
 */
export function crearRepositorioColeccionesRetenido(): {
  repositorio: RepositorioPatrimonio
  retener: (valor: boolean) => void
  liberar: () => void
} {
  const base = crearRepositorioColecciones()
  let retenidas: (() => void)[] = []
  let reteniendo = false
  async function esperar() {
    if (!reteniendo) return
    await new Promise<void>((resolver) => {
      retenidas.push(resolver)
    })
  }
  const repositorio: RepositorioPatrimonio = {
    ...base,
    async listarColecciones() {
      await esperar()
      return base.listarColecciones()
    },
    async obtenerColeccion(slug) {
      await esperar()
      return base.obtenerColeccion(slug)
    },
  }
  return {
    repositorio,
    retener: (valor) => {
      reteniendo = valor
    },
    liberar: () => {
      const pendientes = retenidas
      retenidas = []
      for (const resolver of pendientes) resolver()
    },
  }
}
