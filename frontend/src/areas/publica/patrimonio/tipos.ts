// Tipus de l'arxiu històric (patrimoni del club).
//
// Tenen la forma que tindrà l'API del mòdul `patrimonio_historico` (M2). Les
// entitats es relacionen per identificador, mai per còpia: un esdeveniment
// pot ser a diverses col·leccions sense duplicar-se, i és la col·lecció la que
// diu quins esdeveniments i elements conté.
//
// Convencions:
// - Un camp opcional absent vol dir "pendent de documentar". Mai no es fa
//   servir una cadena buida ni `null` per dir-ho.
// - La procedència i els drets d'ús són unions discriminades amb un estat
//   explícit `pendiente`.
// - Cada entitat té un nom principal (`titulo` o `nombre`). Les dades de
//   demostració hi porten la marca `[DEMO]`, excepte el contingut
//   il·lustratiu (vegeu `demo/repositorioDemo.ts`).

/** Identificador opac i estable d'una entitat (no canvia si canvia el slug). */
export type Identificador = string

/** Tipus d'esdeveniment (llista tancada). */
export const TIPOS_ACONTECIMIENTO = [
  'competicion',
  'actividadSocial',
  'concentracion',
  'hito',
] as const

export type TipoAcontecimiento = (typeof TIPOS_ACONTECIMIENTO)[number]

/** Tipus d'element multimèdia (llista tancada). */
export const TIPOS_MULTIMEDIA = ['fotografia', 'cartel', 'recortePrensa', 'documento'] as const

export type TipoMultimedia = (typeof TIPOS_MULTIMEDIA)[number]

/**
 * Autenticitat d'un element multimèdia:
 * - `autentico`: material original del club, verificat;
 * - `recreacion`: recreació artística (il·lustració, reconstrucció), que mai
 *   es pot presentar com a material d'època;
 * - `sinVerificar`: encara no se n'ha comprovat l'autenticitat.
 */
export const AUTENTICIDADES = ['autentico', 'recreacion', 'sinVerificar'] as const

export type Autenticidad = (typeof AUTENTICIDADES)[number]

/**
 * Data històrica amb la seva precisió. L'any és obligatori; el mes i el dia,
 * opcionals (el dia només si hi ha mes). `aproximada` indica que la data no
 * és segura (p. ex. "cap al 1982"). Les regles són a `fechas.ts`.
 */
export interface FechaHistorica {
  readonly anio: number
  /** Mes de l'1 al 12. */
  readonly mes?: number
  /** Dia del mes. Només si hi ha `mes`. */
  readonly dia?: number
  readonly aproximada: boolean
}

/** D'on prové un element: documentada o pendent de documentar. */
export type Procedencia =
  | {
      readonly estado: 'documentada'
      /** Origen de l'element (arxiu, donació, fons familiar…). */
      readonly descripcion: string
      /** Autoria (fotògraf, il·lustrador…). Absent: pendent de documentar. */
      readonly autoria?: string
    }
  | { readonly estado: 'pendiente' }

/** Drets d'ús d'un element: documentats o pendents de documentar. */
export type DerechosUso =
  | {
      readonly estado: 'documentados'
      /** Què es pot fer amb l'element i qui en té els drets. */
      readonly descripcion: string
    }
  | { readonly estado: 'pendiente' }

/** Fitxer visual d'un element (la imatge, o la reproducció d'un document). */
export interface ArchivoMultimedia {
  readonly url: string
  /** Mides en píxels, perquè la pàgina pugui reservar l'espai. */
  readonly ancho: number
  readonly alto: number
}

/** Fet de la història del club. */
export interface Acontecimiento {
  readonly id: Identificador
  readonly slug: string
  readonly titulo: string
  readonly tipo: TipoAcontecimiento
  readonly fecha: FechaHistorica
  /** Resum breu per a la cronologia i les targetes. */
  readonly resumen?: string
  /** Relat complet, en text pla. Els paràgrafs se separen amb una línia en blanc. */
  readonly relato?: string
  readonly lugarId?: Identificador
  /** Persones protagonistes, en l'ordre en què s'han de mostrar. */
  readonly protagonistaIds: readonly Identificador[]
  /** Elements multimèdia, en ordre. El primer és la imatge principal. */
  readonly multimediaIds: readonly Identificador[]
  readonly fuenteIds: readonly Identificador[]
  /**
   * Esdeveniment destacat: surt a la selecció de la pàgina d'inici. Absent
   * vol dir que no ho és (no és un camp "pendent de documentar").
   */
  readonly destacado?: boolean
}

/** Persona relacionada amb la història del club. */
export interface Persona {
  readonly id: Identificador
  readonly slug: string
  readonly nombre: string
  /** Paper o relació amb el club. */
  readonly descripcion?: string
}

/** Lloc on va passar un esdeveniment. */
export interface Lugar {
  readonly id: Identificador
  readonly slug: string
  readonly nombre: string
  readonly descripcion?: string
}

/** Font històrica que documenta un esdeveniment. */
export interface Fuente {
  readonly id: Identificador
  readonly slug: string
  readonly titulo: string
  readonly descripcion?: string
  /** On es pot consultar (arxiu, publicació, pàgina…). */
  readonly referencia?: string
  readonly fecha?: FechaHistorica
}

/** Col·lecció temàtica: agrupa esdeveniments i elements multimèdia. */
export interface Coleccion {
  readonly id: Identificador
  readonly slug: string
  readonly nombre: string
  readonly descripcion?: string
  readonly acontecimientoIds: readonly Identificador[]
  /** Elements multimèdia, en ordre. El primer és la portada. */
  readonly multimediaIds: readonly Identificador[]
}

/** Fotografia, cartell, retall de premsa o document. */
export interface ElementoMultimedia {
  readonly id: Identificador
  readonly slug: string
  readonly titulo: string
  readonly tipo: TipoMultimedia
  /** Text alternatiu de la imatge (obligatori). */
  readonly textoAlternativo: string
  readonly descripcion?: string
  readonly fecha?: FechaHistorica
  readonly autenticidad: Autenticidad
  readonly procedencia: Procedencia
  readonly derechos: DerechosUso
  readonly archivo: ArchivoMultimedia
}

/** Conjunt complet de les entitats de l'arxiu, normalitzat per identificador. */
export interface DatosPatrimonio {
  readonly acontecimientos: readonly Acontecimiento[]
  readonly personas: readonly Persona[]
  readonly lugares: readonly Lugar[]
  readonly fuentes: readonly Fuente[]
  readonly colecciones: readonly Coleccion[]
  readonly multimedia: readonly ElementoMultimedia[]
}
