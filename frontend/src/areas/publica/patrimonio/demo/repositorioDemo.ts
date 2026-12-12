// Implementació de demostració del repositori de l'arxiu històric (M1).
//
// Llegeix les dades `[DEMO]` dels fitxers JSON de `datos/`, empaquetats amb
// l'aplicació. Es carreguen amb `import()` diferit la primera vegada que es
// fa una consulta, perquè no pesin a la càrrega inicial.
//
// Només la pot importar l'arrel de composició (`src/main.ts`); els components
// fan servir `usarRepositorioPatrimonio()`. Ho comprova
// `tests/areas/publica/patrimonio/importaciones.spec.ts`.
//
// Els JSON tenen la forma dels tipus de `tipos.ts`, excepte el fitxer dels
// elements multimèdia: en lloc d'una URL, indiquen quin marcador de posició
// fan servir (`MARCADORES`), i aquí es converteix en `archivo`. Les dades no
// es validen en temps d'execució: són fixes i les comproven els tests
// (`tests/areas/publica/patrimonio/datosDemo.spec.ts`).
import marcadorHorizontal from '@/compartido/tema/recursos/marcador-horizontal.svg'
import marcadorVertical from '@/compartido/tema/recursos/marcador-vertical.svg'

import type { RepositorioPatrimonio } from '../repositorio'
import type {
  Acontecimiento,
  ArchivoMultimedia,
  Coleccion,
  DatosPatrimonio,
  ElementoMultimedia,
  Fuente,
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

/** Element multimèdia tal com és al JSON de demostració. */
export type ElementoMultimediaDemo = Omit<ElementoMultimedia, 'archivo'> & {
  archivo: { marcador: NombreMarcador }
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

/** Converteix un element del JSON de demostració en un element del contracte. */
function convertirMultimedia({ archivo, ...resto }: ElementoMultimediaDemo): ElementoMultimedia {
  return { ...resto, archivo: { ...MARCADORES[archivo.marcador] } }
}

/** Crea el repositori de demostració. Cada crida en crea un de nou (amb la seva memòria). */
export function crearRepositorioDemo(): RepositorioPatrimonio {
  return crearRepositorioEnMemoria(async () => {
    const datos = await cargarDatosDemo()
    return { ...datos, multimedia: datos.multimedia.map(convertirMultimedia) }
  })
}
