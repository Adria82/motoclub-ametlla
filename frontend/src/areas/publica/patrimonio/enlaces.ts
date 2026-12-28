// Adreces de les pàgines de l'arxiu històric.
//
// Són l'únic lloc on es construeixen: les pàgines i els components no escriuen
// mai `/historia/…` a mà. Els slugs es codifiquen sempre, perquè no puguin
// sortir del seu segment ni afegir-hi una consulta o un ancoratge.
//
// - La cronologia (`/historia`, issue #24) porta l'estat a l'adreça:
//   `/historia?decada=1980&tipo=competicion&tipo=hito#anio-1984`. La dècada
//   mostrada (`decada`: l'any de començament, o `todas` per a totes les
//   dècades alhora), els tipus filtrats (`tipo`, repetit) i, com a ancoratge,
//   un any (`#anio-AAAA`) o la targeta d'un esdeveniment
//   (`#acontecimiento-<slug>`). També és l'únic lloc on es llegeix i es valida
//   aquesta consulta (`leerConsultaCronologia`), tant de l'adreça com de l'estat
//   de l'historial que la cronologia passa a la fitxa.
// - La fitxa d'un esdeveniment (`/historia/<slug>`) és la ruta
//   `ficha-acontecimiento` (issue #23).
// - La llista de col·leccions (`/historia/colecciones`) i la pàgina d'una
//   col·lecció (`/historia/colecciones/<slug>`) són les rutes `colecciones` i
//   `coleccion` (issue #25). `colecciones` és un segment reservat
//   (`SEGMENTOS_RESERVADOS_HISTORIA`): no pot ser el slug d'un esdeveniment.
import type { RouteLocationRaw } from 'vue-router'

import { decadaDe } from './fechas'
import { esSlugValido } from './slugs'
import { TIPOS_ACONTECIMIENTO, type FechaHistorica, type TipoAcontecimiento } from './tipos'

/** Camí de la cronologia de l'arxiu. */
const CAMINO_CRONOLOGIA = '/historia'

/**
 * Valor de `decada` que mostra totes les dècades alhora
 * (`/historia?decada=todas`). Només és un valor de l'adreça i de la pàgina: no
 * arriba mai al repositori, que filtra per dècada amb un número.
 */
export const DECADA_TODAS = 'todas'

/** Dècada de la cronologia: el primer any (1970, 1980…) o totes (`DECADA_TODAS`). */
export type DecadaCronologia = number | typeof DECADA_TODAS

/** Paràmetres de la consulta de la cronologia. */
const PARAMETRO_DECADA = 'decada'
const PARAMETRO_TIPO = 'tipo'

/**
 * Format d'una dècada a la consulta: l'any de començament, sense zeros a
 * l'esquerra (la condició que acabi en 0 es comprova a part).
 */
const FORMATO_DECADA = /^[1-9][0-9]{0,3}$/

/**
 * Format d'un ancoratge de la cronologia: el que generen `anclaAnio` i
 * `anclaAcontecimiento`. Només lletres minúscules ASCII, xifres, guions i
 * guions baixos: és segur com a `id`, en un selector i en una adreça.
 */
const FORMATO_ANCLA = /^[a-z][a-z0-9_-]*$/

/** Estat de la cronologia que es reflecteix a l'adreça. */
export interface ConsultaCronologia {
  /**
   * Primer any de la dècada mostrada (1970, 1980…) o `DECADA_TODAS` (totes
   * les dècades amb esdeveniments dels tipus filtrats). Absent: la primera
   * dècada amb esdeveniments dels tipus filtrats.
   */
  readonly decada?: DecadaCronologia
  /**
   * Tipus filtrats, sense repetits i en l'ordre de `TIPOS_ACONTECIMIENTO`.
   * Buit: tots els tipus.
   */
  readonly tipos: readonly TipoAcontecimiento[]
}

/** Opcions de `rutaCronologia`. */
export interface OpcionesRutaCronologia {
  readonly decada?: DecadaCronologia
  readonly tipos?: readonly TipoAcontecimiento[]
  /** `id` de l'element on ha d'anar (`anclaAnio` o `anclaAcontecimiento`), sense `#`. */
  readonly ancla?: string
}

/** Resultat de llegir la consulta de la cronologia (`leerConsultaCronologia`). */
export interface LecturaConsultaCronologia {
  /** La part vàlida de la consulta (els paràmetres invàlids es descarten). */
  readonly consulta: ConsultaCronologia
  /**
   * La consulta llegida ja és la forma canònica de `consulta`: no hi sobra ni
   * hi falta res, i els valors són en el seu format i ordre. Si no ho és, la
   * pàgina normalitza l'adreça.
   */
  readonly canonica: boolean
}

/** Indica si una dècada és vàlida: `DECADA_TODAS` o un enter positiu acabat en 0. */
function esDecadaValida(decada: DecadaCronologia): boolean {
  return decada === DECADA_TODAS || (Number.isInteger(decada) && decada > 0 && decada % 10 === 0)
}

/** Indica si un text és un tipus d'esdeveniment. */
function esTipoAcontecimiento(valor: unknown): valor is TipoAcontecimiento {
  return (TIPOS_ACONTECIMIENTO as readonly unknown[]).includes(valor)
}

/** Tipus sense repetits i en l'ordre de `TIPOS_ACONTECIMIENTO`. */
function tiposCanonicos(tipos: readonly TipoAcontecimiento[]): TipoAcontecimiento[] {
  return TIPOS_ACONTECIMIENTO.filter((tipo) => tipos.includes(tipo))
}

/**
 * Paràmetres de la consulta canònica de la cronologia: `decada` (si n'hi ha)
 * i `tipo` (un per tipus filtrat, en ordre). És la forma que fan servir
 * l'adreça i l'estat de l'historial (`estadoHistorialCronologia`).
 */
function parametrosCronologia(consulta: OpcionesRutaCronologia): Record<string, string[]> {
  const parametros: Record<string, string[]> = {}
  if (consulta.decada !== undefined && esDecadaValida(consulta.decada)) {
    parametros[PARAMETRO_DECADA] = [String(consulta.decada)]
  }
  const tipos = tiposCanonicos(consulta.tipos ?? [])
  if (tipos.length > 0) {
    parametros[PARAMETRO_TIPO] = tipos
  }
  return parametros
}

/**
 * Adreça de la cronologia de l'arxiu (`/historia`), amb la dècada, els tipus
 * filtrats i l'ancoratge indicats, en forma canònica. Una dècada invàlida, un
 * tipus inexistent o un ancoratge amb un format que no és el de la cronologia
 * no s'hi afegeixen.
 */
export function rutaCronologia(opciones: OpcionesRutaCronologia = {}): string {
  const consulta = Object.entries(parametrosCronologia(opciones))
    .flatMap(([nombre, valores]) =>
      valores.map((valor) => `${nombre}=${encodeURIComponent(valor)}`),
    )
    .join('&')
  const ancla =
    opciones.ancla !== undefined && FORMATO_ANCLA.test(opciones.ancla) ? `#${opciones.ancla}` : ''
  return `${CAMINO_CRONOLOGIA}${consulta === '' ? '' : `?${consulta}`}${ancla}`
}

/** Valors d'un paràmetre de la consulta, si tots són texts (si no, `null`). */
function valoresTexto(valor: unknown): string[] | null {
  const valores = Array.isArray(valor) ? valor : [valor]
  return valores.every((elemento): elemento is string => typeof elemento === 'string')
    ? valores
    : null
}

/**
 * Llegeix i valida la consulta de la cronologia: la de l'adreça
 * (`route.query`) o la desada a l'historial (`leerEstadoHistorialCronologia`).
 * Accepta qualsevol valor (p. ex. l'estat de l'historial pot ser qualsevol
 * cosa) i en descarta tot el que no és vàlid:
 *
 * - `decada`: el primer valor que és `todas` (`DECADA_TODAS`, exactament) o un
 *   any sense zeros a l'esquerra, si és `todas` o l'any acaba en 0 (`1980`;
 *   no `198`, `1985`, `01980`, `Todas` ni `abc`);
 * - `tipo`: els valors que són tipus d'esdeveniment, sense repetits;
 * - qualsevol altre paràmetre.
 */
export function leerConsultaCronologia(valor: unknown): LecturaConsultaCronologia {
  const parametros: Record<string, unknown> =
    typeof valor === 'object' && valor !== null && !Array.isArray(valor)
      ? (valor as Record<string, unknown>)
      : {}

  const textosDecada = valoresTexto(parametros[PARAMETRO_DECADA]) ?? []
  const primeraDecada = textosDecada.find(
    (texto) => texto === DECADA_TODAS || FORMATO_DECADA.test(texto),
  )
  const valorDecada: DecadaCronologia | undefined =
    primeraDecada === undefined || primeraDecada === DECADA_TODAS
      ? primeraDecada
      : Number(primeraDecada)
  const decada = valorDecada !== undefined && esDecadaValida(valorDecada) ? valorDecada : undefined

  const textosTipo = valoresTexto(parametros[PARAMETRO_TIPO]) ?? []
  const tipos = tiposCanonicos(textosTipo.filter(esTipoAcontecimiento))

  const consulta: ConsultaCronologia = decada === undefined ? { tipos } : { decada, tipos }
  return { consulta, canonica: esConsultaCanonica(parametros, consulta) }
}

/** Indica si els paràmetres llegits són exactament els canònics de la consulta. */
function esConsultaCanonica(
  parametros: Record<string, unknown>,
  consulta: ConsultaCronologia,
): boolean {
  const canonicos = parametrosCronologia(consulta)
  const nombres = Object.keys(parametros).filter((nombre) => parametros[nombre] !== undefined)
  if (nombres.length !== Object.keys(canonicos).length) return false
  return nombres.every((nombre) => {
    const esperados = canonicos[nombre]
    const leidos = valoresTexto(parametros[nombre])
    return (
      esperados !== undefined &&
      leidos !== null &&
      leidos.length === esperados.length &&
      leidos.every((leido, posicion) => leido === esperados[posicion])
    )
  })
}

/**
 * `id` de l'ancoratge d'un any a la cronologia (`anio-1984`). Només per a
 * anys enters positius.
 */
export function anclaAnio(anio: number): string {
  return `anio-${anio}`
}

/**
 * `id` estable de l'ancoratge de la targeta d'un esdeveniment a la cronologia.
 *
 * Amb un slug vàlid (`esSlugValido`: minúscules ASCII, xifres i guions), és
 * `acontecimiento-<slug>`, segur com a `id`, com a selector i a l'adreça. Un
 * slug que no té aquest format no hauria d'existir, però per si de cas es
 * representa sencer en hexadecimal (`acontecimiento_<hex>`): mai no se
 * n'escapen caràcters a mitges, i el guió baix (que cap slug vàlid no porta)
 * evita que coincideixi amb el d'un slug vàlid.
 */
export function anclaAcontecimiento(slug: string): string {
  if (esSlugValido(slug)) return `acontecimiento-${slug}`
  const hexadecimal = Array.from(new TextEncoder().encode(slug), (octeto) =>
    octeto.toString(16).padStart(2, '0'),
  ).join('')
  return `acontecimiento_${hexadecimal}`
}

/**
 * Ancoratge vàlid de la cronologia a partir del `hash` d'una ruta (`#anio-1984`),
 * o `undefined` si no n'hi ha o no té el format dels ancoratges de la cronologia.
 */
export function anclaDeHash(hash: string): string | undefined {
  const ancla = hash.startsWith('#') ? hash.slice(1) : hash
  return FORMATO_ANCLA.test(ancla) ? ancla : undefined
}

/** Clau de la consulta de la cronologia dins de l'estat de l'historial. */
const CLAVE_ESTADO_CRONOLOGIA = 'consultaCronologia'

/**
 * Estat de l'historial (opció `state` de vue-router) amb la consulta de la
 * cronologia des d'on s'obre una fitxa: la ruta de migues de la fitxa hi pot
 * tornar. Són objectes i llistes nous de texts (es poden clonar i desar a
 * `history.state`, cosa que no passaria amb un objecte reactiu de Vue).
 */
export function estadoHistorialCronologia(consulta: ConsultaCronologia): {
  [CLAVE_ESTADO_CRONOLOGIA]: Record<string, string[]>
} {
  return { [CLAVE_ESTADO_CRONOLOGIA]: parametrosCronologia(consulta) }
}

/**
 * Consulta de la cronologia desada a l'estat de l'historial
 * (`estadoHistorialCronologia`), validada amb `leerConsultaCronologia`, o
 * `null` si l'estat no en porta (entrada directa, pestanya nova…). L'estat pot
 * ser qualsevol cosa: no se'n fa servir res sense validar.
 */
export function leerEstadoHistorialCronologia(estado: unknown): ConsultaCronologia | null {
  if (typeof estado !== 'object' || estado === null) return null
  const valor: unknown = (estado as Record<string, unknown>)[CLAVE_ESTADO_CRONOLOGIA]
  if (typeof valor !== 'object' || valor === null) return null
  return leerConsultaCronologia(valor).consulta
}

/**
 * Destí de l'enllaç a una fitxa des de la cronologia (o des d'una fitxa a la
 * qual s'ha arribat des de la cronologia): l'adreça de la fitxa i, a l'estat
 * de l'historial, la consulta de la cronologia, si n'hi ha.
 */
export function destinoFichaAcontecimiento(
  slug: string,
  consultaCronologia: ConsultaCronologia | null,
): RouteLocationRaw {
  const path = rutaFichaAcontecimiento(slug)
  return consultaCronologia === null
    ? path
    : { path, state: estadoHistorialCronologia(consultaCronologia) }
}

/**
 * Adreça de la cronologia per tornar-hi des de la fitxa d'un esdeveniment
 * (ruta de migues): la dècada de l'esdeveniment, ancorada a la seva targeta;
 * o, si la consulta d'origen mostrava totes les dècades, totes. Conserva els
 * tipus filtrats de la consulta d'origen si l'esdeveniment hi encaixa; si no (p. ex. s'hi ha arribat amb «anterior» o «següent»), o si no
 * hi ha consulta d'origen, sense filtres.
 */
export function rutaCronologiaDeAcontecimiento(
  acontecimiento: {
    readonly slug: string
    readonly tipo: TipoAcontecimiento
    readonly fecha: FechaHistorica
  },
  consultaOrigen: ConsultaCronologia | null,
): string {
  const tiposOrigen = consultaOrigen?.tipos ?? []
  const encaja = tiposOrigen.length === 0 || tiposOrigen.includes(acontecimiento.tipo)
  return rutaCronologia({
    decada:
      consultaOrigen?.decada === DECADA_TODAS ? DECADA_TODAS : decadaDe(acontecimiento.fecha.anio),
    tipos: encaja ? tiposOrigen : [],
    ancla: anclaAcontecimiento(acontecimiento.slug),
  })
}

/** Adreça de la fitxa d'un esdeveniment (`/historia/<slug>`), amb el slug codificat. */
export function rutaFichaAcontecimiento(slug: string): string {
  return `${CAMINO_CRONOLOGIA}/${encodeURIComponent(slug)}`
}

/**
 * Adreça de la llista de col·leccions (`/historia/colecciones`).
 * `colecciones` és un segment reservat (`SEGMENTOS_RESERVADOS_HISTORIA`).
 */
export function rutaColecciones(): string {
  return `${CAMINO_CRONOLOGIA}/colecciones`
}

/** Adreça d'una col·lecció (`/historia/colecciones/<slug>`), amb el slug codificat. */
export function rutaColeccion(slug: string): string {
  return `${rutaColecciones()}/${encodeURIComponent(slug)}`
}
