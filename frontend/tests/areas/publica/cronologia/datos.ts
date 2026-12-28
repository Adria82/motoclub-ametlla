// Dades de prova de la cronologia (repositoris falsos dels tests de
// `PaginaCronologia`). Són sintètiques i porten la marca `[PROVA]`.
//
// Dècades: 1970 (tres esdeveniments en dos anys), 1980 (tres en dos anys) i
// 1990 (un). Cap a 2000.
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import type {
  Acontecimiento,
  DatosPatrimonio,
  ElementoMultimedia,
  FechaHistorica,
  TipoAcontecimiento,
} from '@/areas/publica/patrimonio/tipos'

import { crearRepositorioFalso } from '../../../utilidades/patrimonio'

export const IMAGEN_RECREACION: ElementoMultimedia = {
  id: 'm-recreacion',
  slug: 'imatge-recreada',
  titulo: '[PROVA] Il·lustració recreada',
  tipo: 'cartel',
  textoAlternativo: '[PROVA] Text alternatiu de la recreació',
  autenticidad: 'recreacion',
  procedencia: { estado: 'pendiente' },
  derechos: { estado: 'pendiente' },
  archivo: { url: '/prova/recreacion.svg', ancho: 600, alto: 800 },
}

export const IMAGEN_AUTENTICA: ElementoMultimedia = {
  id: 'm-autentica',
  slug: 'imatge-autentica',
  titulo: '[PROVA] Foto autèntica',
  tipo: 'fotografia',
  textoAlternativo: '[PROVA] Text alternatiu de la foto autèntica',
  autenticidad: 'autentico',
  procedencia: { estado: 'pendiente' },
  derechos: { estado: 'pendiente' },
  archivo: { url: '/prova/autentica.svg', ancho: 800, alto: 600 },
}

function acontecimiento(
  slug: string,
  tipo: TipoAcontecimiento,
  fecha: FechaHistorica,
  multimediaIds: string[] = [],
): Acontecimiento {
  return {
    id: `a-${slug}`,
    slug,
    titulo: `[PROVA] ${slug}`,
    tipo,
    fecha,
    resumen: `[PROVA] Resum de ${slug}`,
    protagonistaIds: [],
    multimediaIds,
    fuenteIds: [],
  }
}

export const FUNDACION = acontecimiento('fundacio', 'hito', { anio: 1975, aproximada: false })
export const TRIAL_1977 = acontecimiento('trial-1977', 'competicion', {
  anio: 1977,
  aproximada: true,
})
export const SOPAR_1977 = acontecimiento('sopar-1977', 'actividadSocial', {
  anio: 1977,
  aproximada: true,
})
export const TRIAL_1984 = acontecimiento(
  'trial-1984',
  'competicion',
  { anio: 1984, mes: 5, dia: 12, aproximada: false },
  [IMAGEN_RECREACION.id],
)
export const CONCENTRACION_1984 = acontecimiento(
  'concentracio-1984',
  'concentracion',
  { anio: 1984, mes: 6, aproximada: false },
  [IMAGEN_AUTENTICA.id],
)
export const LOCAL_1988 = acontecimiento('local-1988', 'hito', { anio: 1988, aproximada: true })
export const SOPAR_1992 = acontecimiento('sopar-1992', 'actividadSocial', {
  anio: 1992,
  aproximada: false,
})

export const ACONTECIMIENTOS = [
  FUNDACION,
  TRIAL_1977,
  SOPAR_1977,
  TRIAL_1984,
  CONCENTRACION_1984,
  LOCAL_1988,
  SOPAR_1992,
]

export const DATOS: Partial<DatosPatrimonio> = {
  acontecimientos: ACONTECIMIENTOS,
  multimedia: [IMAGEN_RECREACION, IMAGEN_AUTENTICA],
}

/** Repositori fals amb les dades de prova de la cronologia. */
export function crearRepositorioCronologia(): RepositorioPatrimonio {
  return crearRepositorioFalso(DATOS)
}

/**
 * Repositori de prova en què les consultes de llista no responen mentre
 * `retener` és cert, fins que el test les allibera (`liberar`).
 */
export function crearRepositorioCronologiaRetenido(): {
  repositorio: RepositorioPatrimonio
  retener: (valor: boolean) => void
  liberar: () => void
  /** Nombre de consultes de llista retingudes ara mateix. */
  pendientes: () => number
} {
  const base = crearRepositorioCronologia()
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
    async listarDecadas(filtro) {
      await esperar()
      return base.listarDecadas(filtro)
    },
    async listarAcontecimientos(filtro) {
      await esperar()
      return base.listarAcontecimientos(filtro)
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
    pendientes: () => retenidas.length,
  }
}
