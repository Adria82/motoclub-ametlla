// Implementació de demostració del repositori de l'arxiu històric (M1).
//
// Llegeix les dades de demostració dels fitxers JSON de `datos/`, empaquetats
// amb l'aplicació. Hi ha dos tipus de contingut:
// - el contingut il·lustratiu (els esdeveniments destacats i les entitats a
//   què fan referència, `IDS_CONTENIDO_ILUSTRATIVO`): textos versemblants però
//   inventats, sense `[DEMO]`, amb il·lustracions SVG pròpies
//   (`ILUSTRACIONES`), perquè les pantalles es puguin valorar;
// - la resta, amb la marca `[DEMO]` i marcadors de posició (`MARCADORES`).
//
// Les dades es carreguen amb `import()` diferit la primera vegada que es fa
// una consulta, perquè no pesin a la càrrega inicial.
//
// Només la pot importar l'arrel de composició (`src/main.ts`); els components
// fan servir `usarRepositorioPatrimonio()`. Ho comprova
// `tests/areas/publica/patrimonio/importaciones.spec.ts`.
//
// Els JSON tenen la forma dels tipus de `tipos.ts`, excepte el fitxer dels
// elements multimèdia: en lloc d'una URL, indiquen quin marcador de posició
// (`MARCADORES`) o quina il·lustració (`ILUSTRACIONES`) fan servir, i aquí es
// converteix en `archivo`. Les dades no es validen en temps d'execució: són
// fixes i les comproven els tests
// (`tests/areas/publica/patrimonio/datosDemo.spec.ts`).
import marcadorHorizontal from '@/compartido/tema/recursos/marcador-horizontal.svg'
import marcadorVertical from '@/compartido/tema/recursos/marcador-vertical.svg'

import ilustracionActaJunta from './ilustraciones/acta-junta.svg'
import ilustracionCartelConcentracion from './ilustraciones/cartel-concentracion-primavera.svg'
import ilustracionCartelTrialVerano from './ilustraciones/cartel-trial-verano.svg'
import ilustracionFotoPuertasAbiertas from './ilustraciones/foto-puertas-abiertas.svg'
import ilustracionFotoTrialVerano from './ilustraciones/foto-trial-verano.svg'
import ilustracionRecreacionTrial from './ilustraciones/recreacion-trial.svg'

import type { RepositorioPatrimonio } from '../repositorio'
import type {
  Acontecimiento,
  ArchivoMultimedia,
  Coleccion,
  DatosPatrimonio,
  ElementoMultimedia,
  Fuente,
  Identificador,
  Lugar,
  Persona,
} from '../tipos'
import { crearRepositorioEnMemoria } from './repositorioMemoria'

/**
 * Marcadors de posició SVG propis (a `compartido/tema/recursos/`), amb les
 * mides del seu `viewBox`. Cap no s'assembla a material d'època.
 */
export const MARCADORES = {
  horizontal: { url: marcadorHorizontal, ancho: 800, alto: 600 },
  vertical: { url: marcadorVertical, ancho: 600, alto: 800 },
} as const satisfies Record<string, ArchivoMultimedia>

export type NombreMarcador = keyof typeof MARCADORES

/**
 * Il·lustracions SVG pròpies del contingut il·lustratiu (a `ilustraciones/`,
 * amb el mateix nom de fitxer), amb les mides del seu `viewBox`. Són
 * il·lustracions inventades, no material d'època: imiten fotografies,
 * cartells i documents perquè les pantalles es puguin valorar.
 */
export const ILUSTRACIONES = {
  'acta-junta': { url: ilustracionActaJunta, ancho: 600, alto: 800 },
  'cartel-concentracion-primavera': { url: ilustracionCartelConcentracion, ancho: 600, alto: 800 },
  'cartel-trial-verano': { url: ilustracionCartelTrialVerano, ancho: 600, alto: 800 },
  'foto-puertas-abiertas': { url: ilustracionFotoPuertasAbiertas, ancho: 800, alto: 600 },
  'foto-trial-verano': { url: ilustracionFotoTrialVerano, ancho: 800, alto: 600 },
  'recreacion-trial': { url: ilustracionRecreacionTrial, ancho: 800, alto: 600 },
} as const satisfies Record<string, ArchivoMultimedia>

type NombreIlustracion = keyof typeof ILUSTRACIONES

/**
 * Identificadors del contingut il·lustratiu: els esdeveniments destacats de
 * la pàgina d'inici i totes les entitats a què fan referència. Són les úniques
 * entitats sense la marca `[DEMO]`, i els seus elements multimèdia fan servir
 * `ILUSTRACIONES`. Llista tancada: la comprova
 * `tests/areas/publica/patrimonio/datosDemo.spec.ts`.
 */
export const IDS_CONTENIDO_ILUSTRATIVO: readonly Identificador[] = [
  'acontecimiento-01',
  'acontecimiento-04',
  'acontecimiento-07',
  'acontecimiento-10',
  'acontecimiento-11',
  'persona-01',
  'persona-02',
  'persona-03',
  'persona-04',
  'lugar-01',
  'lugar-02',
  'lugar-03',
  'fuente-01',
  'fuente-02',
  'fuente-03',
  'multimedia-02',
  'multimedia-04',
  'multimedia-05',
  'multimedia-06',
  'multimedia-07',
  'multimedia-08',
]

/** Fitxer d'un element del JSON de demostració: un marcador o una il·lustració. */
type ArchivoMultimediaDemo = { marcador: NombreMarcador } | { ilustracion: NombreIlustracion }

/** Element multimèdia tal com és al JSON de demostració. */
export type ElementoMultimediaDemo = Omit<ElementoMultimedia, 'archivo'> & {
  archivo: ArchivoMultimediaDemo
}

/** Dades de demostració tal com són als fitxers JSON. */
export type DatosPatrimonioDemo = Omit<DatosPatrimonio, 'multimedia'> & {
  multimedia: ElementoMultimediaDemo[]
}

/**
 * Carrega els fitxers JSON de demostració, sense convertir-los. Els tipus
 * dels JSON importats són genèrics (`string` en lloc de les unions), per això
 * es declaren amb els tipus del contracte.
 */
export async function cargarDatosDemo(): Promise<DatosPatrimonioDemo> {
  const [acontecimientos, personas, lugares, fuentes, colecciones, multimedia] = await Promise.all([
    import('./datos/acontecimientos.json'),
    import('./datos/personas.json'),
    import('./datos/lugares.json'),
    import('./datos/fuentes.json'),
    import('./datos/colecciones.json'),
    import('./datos/multimedia.json'),
  ])
  return {
    acontecimientos: acontecimientos.default as Acontecimiento[],
    personas: personas.default as Persona[],
    lugares: lugares.default as Lugar[],
    fuentes: fuentes.default as Fuente[],
    colecciones: colecciones.default as Coleccion[],
    multimedia: multimedia.default as ElementoMultimediaDemo[],
  }
}

/** Fitxer del contracte que correspon al fitxer d'un element del JSON de demostració. */
function resolverArchivoDemo(archivo: ArchivoMultimediaDemo): ArchivoMultimedia {
  return 'ilustracion' in archivo
    ? { ...ILUSTRACIONES[archivo.ilustracion] }
    : { ...MARCADORES[archivo.marcador] }
}

/** Converteix un element del JSON de demostració en un element del contracte. */
function convertirMultimedia({ archivo, ...resto }: ElementoMultimediaDemo): ElementoMultimedia {
  return { ...resto, archivo: resolverArchivoDemo(archivo) }
}

/** Crea el repositori de demostració. Cada crida en crea un de nou (amb la seva memòria). */
export function crearRepositorioDemo(): RepositorioPatrimonio {
  return crearRepositorioEnMemoria(async () => {
    const datos = await cargarDatosDemo()
    return { ...datos, multimedia: datos.multimedia.map(convertirMultimedia) }
  })
}
