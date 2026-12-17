// Interfície del repositori de l'arxiu històric.
//
// Les pàgines només coneixen aquesta interfície i l'obtenen amb
// `usarRepositorioPatrimonio()` (`inyeccion.ts`). A M1 la implementació és la
// de demostració (`demo/`); a M2 n'hi haurà una que crida l'API a través de
// `compartido/api/`, sense canviar les pàgines.
//
// Com el client de l'API (`compartido/api/cliente.ts`), cap consulta no
// llança excepcions: totes retornen un resultat discriminat. Els resultats
// són de només lectura (`readonly`, només en temps de compilació): les
// pàgines no els poden modificar.
import type {
  Acontecimiento,
  Coleccion,
  ElementoMultimedia,
  Fuente,
  Lugar,
  Persona,
  TipoAcontecimiento,
} from './tipos'

/**
 * Resultat d'una consulta de llista:
 * - `respuesta`: les dades (una llista buida si no hi ha cap coincidència);
 * - `sinConexion`: no s'han pogut obtenir les dades.
 */
export type ResultadoConsulta<T> =
  { readonly tipo: 'respuesta'; readonly datos: T } | { readonly tipo: 'sinConexion' }

/**
 * Resultat d'una consulta per slug: com `ResultadoConsulta`, i a més
 * `noEncontrado` si no hi ha cap entitat amb aquell slug.
 */
export type ResultadoBusqueda<T> = ResultadoConsulta<T> | { readonly tipo: 'noEncontrado' }

/** Filtre de la cronologia. Els criteris es combinen (tots s'han de complir). */
export interface FiltroAcontecimientos {
  /** Primer any de la dècada (1970, 1980…). Un valor que no acaba en 0 no casa amb res. */
  decada?: number
  anio?: number
  /** Tipus admesos. Absent o buit: tots els tipus. */
  tipos?: readonly TipoAcontecimiento[]
  /** `true`: només els esdeveniments destacats. Absent o `false`: no filtra. */
  destacados?: boolean
}

/** Esdeveniment tal com surt a la cronologia, a les targetes i als enllaços. */
export interface ResumenAcontecimiento {
  readonly id: Acontecimiento['id']
  readonly slug: string
  readonly titulo: string
  readonly tipo: TipoAcontecimiento
  readonly fecha: Acontecimiento['fecha']
  readonly resumen?: string
  /** Imatge principal (el primer element multimèdia), si en té. */
  readonly imagen?: ElementoMultimedia
}

/** Col·lecció tal com surt a la llista de col·leccions i als enllaços. */
export interface ResumenColeccion {
  readonly id: Coleccion['id']
  readonly slug: string
  readonly nombre: string
  readonly descripcion?: string
  /** Portada (el primer element multimèdia de la col·lecció), si en té. */
  readonly portada?: ElementoMultimedia
}

/** Dècada amb esdeveniments, per navegar per la cronologia. */
export interface ResumenDecada {
  /** Primer any de la dècada (1970, 1980…). */
  readonly decada: number
  /** Anys de la dècada amb algun esdeveniment, en ordre ascendent. */
  readonly anios: readonly number[]
}

/** Fitxa d'un esdeveniment, amb totes les relacions resoltes. */
export interface FichaAcontecimiento {
  readonly acontecimiento: Acontecimiento
  /** Absent si el lloc està pendent de documentar. */
  readonly lugar?: Lugar
  readonly protagonistas: readonly Persona[]
  /** En ordre; el primer és la imatge principal. */
  readonly multimedia: readonly ElementoMultimedia[]
  readonly fuentes: readonly Fuente[]
  /** Col·leccions que contenen l'esdeveniment. */
  readonly colecciones: readonly ResumenColeccion[]
  /** Esdeveniment anterior en ordre cronològic (`null` si és el primer). */
  readonly anterior: ResumenAcontecimiento | null
  /** Esdeveniment següent en ordre cronològic (`null` si és l'últim). */
  readonly siguiente: ResumenAcontecimiento | null
}

/** Col·lecció amb el seu contingut resolt. */
export interface ColeccionDetallada {
  readonly coleccion: ResumenColeccion
  /** Esdeveniments de la col·lecció, en ordre cronològic. */
  readonly acontecimientos: readonly ResumenAcontecimiento[]
  /** Elements multimèdia de la col·lecció, en l'ordre de la col·lecció. */
  readonly multimedia: readonly ElementoMultimedia[]
}

/** Consultes de l'arxiu històric. */
export interface RepositorioPatrimonio {
  /** Esdeveniments que compleixen el filtre, en ordre cronològic. */
  listarAcontecimientos(
    filtro?: FiltroAcontecimientos,
  ): Promise<ResultadoConsulta<readonly ResumenAcontecimiento[]>>

  /**
   * Dècades amb algun esdeveniment dels tipus indicats (tots, si no se n'indica
   * cap), en ordre cronològic.
   */
  listarDecadas(
    filtro?: Pick<FiltroAcontecimientos, 'tipos'>,
  ): Promise<ResultadoConsulta<readonly ResumenDecada[]>>

  /** Fitxa d'un esdeveniment, amb l'anterior i el següent de la cronologia. */
  obtenerAcontecimiento(slug: string): Promise<ResultadoBusqueda<FichaAcontecimiento>>

  /** Totes les col·leccions, en l'ordre en què s'han de presentar. */
  listarColecciones(): Promise<ResultadoConsulta<readonly ResumenColeccion[]>>

  /** Una col·lecció amb els seus esdeveniments i elements. */
  obtenerColeccion(slug: string): Promise<ResultadoBusqueda<ColeccionDetallada>>
}
