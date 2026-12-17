// Repositori de l'arxiu històric sobre un conjunt de dades en memòria.
//
// És la base de la implementació de demostració (`repositorioDemo.ts`) i dels
// repositoris falsos dels tests. Rep una funció que carrega les dades; la
// crida la primera vegada que es fa una consulta i en desa el resultat. Si la
// càrrega falla (p. ex. no es pot baixar el fitxer de dades), la consulta
// retorna `sinConexion` i la següent ho torna a provar.
import { compararCronologicamente, decadaDe } from '../fechas'
import type {
  ColeccionDetallada,
  FichaAcontecimiento,
  FiltroAcontecimientos,
  RepositorioPatrimonio,
  ResultadoBusqueda,
  ResultadoConsulta,
  ResumenAcontecimiento,
  ResumenColeccion,
  ResumenDecada,
} from '../repositorio'
import type {
  Acontecimiento,
  Coleccion,
  DatosPatrimonio,
  ElementoMultimedia,
  Identificador,
} from '../tipos'

/** Variant `respuesta` d'un resultat. */
type Respuesta<T> = Extract<ResultadoConsulta<T>, { tipo: 'respuesta' }>

/** Variant `sinConexion` d'un resultat. */
type SinConexion = Extract<ResultadoConsulta<unknown>, { tipo: 'sinConexion' }>

/** Dades indexades per identificador i esdeveniments en ordre cronològic. */
interface Indice {
  datos: DatosPatrimonio
  cronologia: readonly Acontecimiento[]
  multimedia: Map<Identificador, ElementoMultimedia>
}

/** Entitats d'una llista que tenen els identificadors indicats, en aquest ordre. */
function resolver<T extends { id: Identificador }>(
  entidades: readonly T[],
  ids: readonly Identificador[],
): T[] {
  const porId = new Map(entidades.map((entidad) => [entidad.id, entidad]))
  return ids.flatMap((id) => {
    const entidad = porId.get(id)
    return entidad === undefined ? [] : [entidad]
  })
}

function indexar(datos: DatosPatrimonio): Indice {
  return {
    datos,
    cronologia: [...datos.acontecimientos].sort(compararCronologicamente),
    multimedia: new Map(datos.multimedia.map((elemento) => [elemento.id, elemento])),
  }
}

function resumirAcontecimiento(
  indice: Indice,
  acontecimiento: Acontecimiento,
): ResumenAcontecimiento {
  const { id, slug, titulo, tipo, fecha, resumen, multimediaIds } = acontecimiento
  const imagen =
    multimediaIds[0] === undefined ? undefined : indice.multimedia.get(multimediaIds[0])
  return {
    id,
    slug,
    titulo,
    tipo,
    fecha,
    ...(resumen !== undefined && { resumen }),
    ...(imagen !== undefined && { imagen }),
  }
}

function resumirColeccion(indice: Indice, coleccion: Coleccion): ResumenColeccion {
  const { id, slug, nombre, descripcion, multimediaIds } = coleccion
  const portada =
    multimediaIds[0] === undefined ? undefined : indice.multimedia.get(multimediaIds[0])
  return {
    id,
    slug,
    nombre,
    ...(descripcion !== undefined && { descripcion }),
    ...(portada !== undefined && { portada }),
  }
}

function cumpleFiltro(acontecimiento: Acontecimiento, filtro: FiltroAcontecimientos): boolean {
  const { anio } = acontecimiento.fecha
  if (filtro.decada !== undefined && decadaDe(anio) !== filtro.decada) return false
  if (filtro.anio !== undefined && anio !== filtro.anio) return false
  if (filtro.destacados === true && acontecimiento.destacado !== true) return false
  if (filtro.tipos !== undefined && filtro.tipos.length > 0) {
    return filtro.tipos.includes(acontecimiento.tipo)
  }
  return true
}

function construirFicha(indice: Indice, posicion: number): FichaAcontecimiento {
  const { cronologia, datos } = indice
  const acontecimiento = cronologia[posicion]!
  const anterior = cronologia[posicion - 1]
  const siguiente = cronologia[posicion + 1]
  const lugar =
    acontecimiento.lugarId === undefined
      ? undefined
      : datos.lugares.find((candidato) => candidato.id === acontecimiento.lugarId)
  return {
    acontecimiento,
    ...(lugar !== undefined && { lugar }),
    protagonistas: resolver(datos.personas, acontecimiento.protagonistaIds),
    multimedia: resolver(datos.multimedia, acontecimiento.multimediaIds),
    fuentes: resolver(datos.fuentes, acontecimiento.fuenteIds),
    colecciones: datos.colecciones
      .filter((coleccion) => coleccion.acontecimientoIds.includes(acontecimiento.id))
      .map((coleccion) => resumirColeccion(indice, coleccion)),
    anterior: anterior === undefined ? null : resumirAcontecimiento(indice, anterior),
    siguiente: siguiente === undefined ? null : resumirAcontecimiento(indice, siguiente),
  }
}

/**
 * Crea un repositori que respon les consultes amb les dades que retorna
 * `cargarDatos`.
 */
export function crearRepositorioEnMemoria(
  cargarDatos: () => Promise<DatosPatrimonio>,
): RepositorioPatrimonio {
  let indice: Promise<Indice> | undefined

  /**
   * Executa una consulta sobre l'índex. Si les dades no es poden carregar,
   * retorna `sinConexion` i no desa la fallada: la consulta següent ho torna
   * a provar.
   */
  async function consultar<R>(consulta: (indice: Indice) => R): Promise<R | SinConexion> {
    const pendiente = (indice ??= cargarDatos().then(indexar))
    let cargado: Indice
    try {
      cargado = await pendiente
    } catch {
      // Només s'oblida la càrrega que ha fallat: si mentrestant una altra
      // consulta n'ha començat una de nova, es conserva.
      if (indice === pendiente) indice = undefined
      return { tipo: 'sinConexion' }
    }
    return consulta(cargado)
  }

  return {
    listarAcontecimientos(filtro = {}) {
      return consultar((indice): Respuesta<readonly ResumenAcontecimiento[]> => ({
        tipo: 'respuesta',
        datos: indice.cronologia
          .filter((acontecimiento) => cumpleFiltro(acontecimiento, filtro))
          .map((acontecimiento) => resumirAcontecimiento(indice, acontecimiento)),
      }))
    },

    listarDecadas(filtro = {}) {
      return consultar((indice): Respuesta<readonly ResumenDecada[]> => {
        const decadas: { decada: number; anios: number[] }[] = []
        for (const acontecimiento of indice.cronologia) {
          if (!cumpleFiltro(acontecimiento, filtro)) continue
          const { anio } = acontecimiento.fecha
          const decada = decadaDe(anio)
          let ultima = decadas.at(-1)
          if (ultima?.decada !== decada) {
            ultima = { decada, anios: [] }
            decadas.push(ultima)
          }
          if (ultima.anios.at(-1) !== anio) ultima.anios.push(anio)
        }
        return { tipo: 'respuesta', datos: decadas }
      })
    },

    obtenerAcontecimiento(slug) {
      return consultar((indice): ResultadoBusqueda<FichaAcontecimiento> => {
        const posicion = indice.cronologia.findIndex((candidato) => candidato.slug === slug)
        if (posicion === -1) return { tipo: 'noEncontrado' }
        return { tipo: 'respuesta', datos: construirFicha(indice, posicion) }
      })
    },

    listarColecciones() {
      return consultar((indice): Respuesta<readonly ResumenColeccion[]> => ({
        tipo: 'respuesta',
        datos: indice.datos.colecciones.map((coleccion) => resumirColeccion(indice, coleccion)),
      }))
    },

    obtenerColeccion(slug) {
      return consultar((indice): ResultadoBusqueda<ColeccionDetallada> => {
        const coleccion = indice.datos.colecciones.find((candidata) => candidata.slug === slug)
        if (coleccion === undefined) return { tipo: 'noEncontrado' }
        return {
          tipo: 'respuesta',
          datos: {
            coleccion: resumirColeccion(indice, coleccion),
            acontecimientos: indice.cronologia
              .filter((acontecimiento) => coleccion.acontecimientoIds.includes(acontecimiento.id))
              .map((acontecimiento) => resumirAcontecimiento(indice, acontecimiento)),
            multimedia: resolver(indice.datos.multimedia, coleccion.multimediaIds),
          },
        }
      })
    },
  }
}
