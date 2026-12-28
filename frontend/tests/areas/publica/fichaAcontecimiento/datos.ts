// Dades de prova de la fitxa d'un esdeveniment (repositoris falsos dels tests
// de `PaginaFichaAcontecimiento` i del títol dinàmic). Són sintètiques i
// porten la marca `[PROVA]`.
import type {
  Acontecimiento,
  Coleccion,
  DatosPatrimonio,
  ElementoMultimedia,
  Fuente,
  Lugar,
  Persona,
} from '@/areas/publica/patrimonio/tipos'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'

import { crearRepositorioFalso } from '../../../utilidades/patrimonio'

const ARCHIVO = { url: '/prova/imatge.svg', ancho: 800, alto: 600 }

export const FOTO_AUTENTICA: ElementoMultimedia = {
  id: 'm-autentica',
  slug: 'foto-autentica',
  titulo: '[PROVA] Foto autèntica',
  tipo: 'fotografia',
  textoAlternativo: '[PROVA] Text alternatiu de la foto autèntica',
  descripcion: '[PROVA] Descripció de la foto autèntica',
  fecha: { anio: 1979, mes: 6, dia: 17, aproximada: false },
  autenticidad: 'autentico',
  procedencia: {
    estado: 'documentada',
    descripcion: '[PROVA] Fons de prova',
    autoria: '[PROVA] Fotògrafa de prova',
  },
  derechos: { estado: 'documentados', descripcion: '[PROVA] Drets de prova' },
  archivo: ARCHIVO,
}

export const FOTO_RECREACION: ElementoMultimedia = {
  id: 'm-recreacion',
  slug: 'foto-recreacion',
  titulo: '[PROVA] Il·lustració recreada',
  tipo: 'fotografia',
  textoAlternativo: '[PROVA] Text alternatiu de la recreació',
  autenticidad: 'recreacion',
  procedencia: { estado: 'documentada', descripcion: '[PROVA] Encàrrec de prova' },
  derechos: { estado: 'documentados', descripcion: '[PROVA] Drets de prova' },
  archivo: { url: '/prova/recreacion.svg', ancho: 600, alto: 800 },
}

export const CARTEL_SIN_VERIFICAR: ElementoMultimedia = {
  id: 'm-cartel',
  slug: 'cartel-sin-verificar',
  titulo: '[PROVA] Cartell sense verificar',
  tipo: 'cartel',
  textoAlternativo: '[PROVA] Text alternatiu del cartell',
  autenticidad: 'sinVerificar',
  procedencia: { estado: 'pendiente' },
  derechos: { estado: 'pendiente' },
  archivo: { url: '/prova/cartel.svg', ancho: 600, alto: 800 },
}

export const LUGAR: Lugar = {
  id: 'l-1',
  slug: 'lloc-de-prova',
  nombre: '[PROVA] Lloc de prova',
  descripcion: '[PROVA] Descripció del lloc',
}

export const PERSONAS: Persona[] = [
  { id: 'p-1', slug: 'persona-a', nombre: '[PROVA] Persona A', descripcion: '[PROVA] Pilot' },
  { id: 'p-2', slug: 'persona-b', nombre: '[PROVA] Persona B' },
]

export const FUENTE: Fuente = {
  id: 'f-1',
  slug: 'font-de-prova',
  titulo: '[PROVA] Font de prova',
}

export const COLECCION: Coleccion = {
  id: 'c-1',
  slug: 'coleccio-de-prova',
  nombre: '[PROVA] Col·lecció de prova',
  descripcion: '[PROVA] Descripció de la col·lecció',
  acontecimientoIds: ['a-completo'],
  multimediaIds: [],
}

/** Primer esdeveniment de la cronologia (sense anterior). */
export const PRIMERO: Acontecimiento = {
  id: 'a-primero',
  slug: 'primer-esdeveniment',
  titulo: '[PROVA] Primer esdeveniment',
  tipo: 'hito',
  fecha: { anio: 1970, aproximada: true },
  relato: '[PROVA] Relat del primer.',
  protagonistaIds: [],
  multimediaIds: [],
  fuenteIds: [],
}

/** Esdeveniment amb totes les dades. */
export const COMPLETO: Acontecimiento = {
  id: 'a-completo',
  slug: 'esdeveniment-complet',
  titulo: '[PROVA] Esdeveniment complet',
  tipo: 'competicion',
  fecha: { anio: 1979, mes: 6, dia: 17, aproximada: false },
  relato: '[PROVA] Primer paràgraf <b>sense HTML</b>.\n\n[PROVA] Segon paràgraf.',
  lugarId: LUGAR.id,
  protagonistaIds: PERSONAS.map((persona) => persona.id),
  multimediaIds: [FOTO_AUTENTICA.id, CARTEL_SIN_VERIFICAR.id, FOTO_RECREACION.id],
  fuenteIds: [FUENTE.id],
}

/** Esdeveniment sense cap dada opcional. */
export const SIN_DATOS: Acontecimiento = {
  id: 'a-sin-datos',
  slug: 'esdeveniment-sense-dades',
  titulo: '[PROVA] Esdeveniment sense dades',
  tipo: 'actividadSocial',
  fecha: { anio: 1985, mes: 4, aproximada: true },
  protagonistaIds: [],
  multimediaIds: [],
  fuenteIds: [],
}

export const DATOS: Partial<DatosPatrimonio> = {
  acontecimientos: [SIN_DATOS, COMPLETO, PRIMERO],
  personas: PERSONAS,
  lugares: [LUGAR],
  fuentes: [FUENTE],
  colecciones: [COLECCION],
  multimedia: [FOTO_AUTENTICA, FOTO_RECREACION, CARTEL_SIN_VERIFICAR],
}

/**
 * Esdeveniment amb un document com a imatge principal (el primer element) i
 * cap altre document. És fora de `DATOS` perquè no canviï l'anterior i el
 * següent dels altres: el té `crearRepositorioDocumentoPrincipal`.
 */
export const DOCUMENTO_PRINCIPAL: Acontecimiento = {
  id: 'a-documento-principal',
  slug: 'esdeveniment-document-principal',
  titulo: '[PROVA] Esdeveniment amb un document principal',
  tipo: 'hito',
  fecha: { anio: 1990, aproximada: true },
  protagonistaIds: [],
  multimediaIds: [CARTEL_SIN_VERIFICAR.id, FOTO_AUTENTICA.id],
  fuenteIds: [],
}

/** Repositori fals amb les dades de prova. */
export function crearRepositorioFicha(): RepositorioPatrimonio {
  return crearRepositorioFalso(DATOS)
}

/** Repositori fals amb les dades de prova i `DOCUMENTO_PRINCIPAL`. */
export function crearRepositorioDocumentoPrincipal(): RepositorioPatrimonio {
  return crearRepositorioFalso({
    ...DATOS,
    acontecimientos: [...(DATOS.acontecimientos ?? []), DOCUMENTO_PRINCIPAL],
  })
}

/** Resposta d'una consulta que el test resol quan vol. */
export interface ConsultaRetenida {
  /** Deixa continuar la consulta (amb la resposta del repositori de prova). */
  liberar: () => void
}

/**
 * Repositori de prova en què les consultes de la fitxa dels slugs indicats
 * no responen fins que el test les allibera.
 */
export function crearRepositorioRetenido(slugsRetenidos: readonly string[]): {
  repositorio: RepositorioPatrimonio
  retenidas: Map<string, ConsultaRetenida>
} {
  const base = crearRepositorioFicha()
  const retenidas = new Map<string, ConsultaRetenida>()
  const repositorio: RepositorioPatrimonio = {
    ...base,
    async obtenerAcontecimiento(slug) {
      if (slugsRetenidos.includes(slug)) {
        await new Promise<void>((resolver) => {
          retenidas.set(slug, { liberar: resolver })
        })
      }
      return base.obtenerAcontecimiento(slug)
    },
  }
  return { repositorio, retenidas }
}
