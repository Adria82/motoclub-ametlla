// Dades de DEMOSTRACIÓ de la pàgina d'inici: properes activitats i notícies.
//
// Són inventades i ho han de semblar: tots els títols, llocs i resums
// comencen amb `[DEMO]`, els llocs són visiblement ficticis i cap activitat
// no porta el nom d'una activitat real del club (així no se li atribueix cap
// data ni cap lloc). Les dates són fixes, no calculades a partir d'avui, i
// s'escriuen en format ISO (`AAAA-MM-DD`).
//
// Se substituiran per les dades dels mòduls d'activitats i de notícies quan
// existeixin. No formen part de l'arxiu històric.
//
// Cada activitat porta una il·lustració RECREADA AMB IA (`recursos/`), no una
// fotografia: és provisional fins que hi hagi un encàrrec artístic o material
// real. El text alternatiu ha de dir sempre que és una il·lustració recreada,
// sense atribuir-li persones, data ni lloc.

import imagenMotosClasicas from '../recursos/actividad-recreacion-motos-clasicas.webp'
import imagenTrialIndoor from '../recursos/actividad-recreacion-trial-indoor.webp'
import imagenTrial from '../recursos/actividad-recreacion-trial.webp'

/** Il·lustració recreada amb IA d'una activitat de demostració. */
export interface ImagenRecreadaDemo {
  readonly url: string
  /** Mides intrínseques en píxels. */
  readonly ancho: number
  readonly alto: number
  /** Clau d'i18n del text alternatiu (comença per «Il·lustració recreada»). */
  readonly claveAlternativo: string
}

/** Activitat de la llista de properes activitats. */
export interface ActividadDemo {
  readonly id: string
  readonly titulo: string
  readonly lugar: string
  /** Data en format ISO (`AAAA-MM-DD`). */
  readonly fecha: string
  readonly imagen: ImagenRecreadaDemo
}

/** Notícia de la llista de notícies. */
export interface NoticiaDemo {
  readonly id: string
  readonly titulo: string
  readonly resumen: string
  /** Data de publicació en format ISO (`AAAA-MM-DD`). */
  readonly fecha: string
}

export const ACTIVIDADES_DEMO: readonly ActividadDemo[] = [
  {
    id: 'actividad-demo-1',
    titulo: '[DEMO] Sortida de mostra',
    lugar: '[DEMO] Lloc fictici A',
    fecha: '2027-03-14',
    imagen: {
      url: imagenTrial,
      ancho: 576,
      alto: 387,
      claveAlternativo: 'publica.inicio.actividades.imagenes.trial',
    },
  },
  {
    id: 'actividad-demo-2',
    titulo: '[DEMO] Jornada de trial de mostra',
    lugar: '[DEMO] Lloc fictici B',
    fecha: '2027-04-11',
    imagen: {
      url: imagenTrialIndoor,
      ancho: 592,
      alto: 387,
      claveAlternativo: 'publica.inicio.actividades.imagenes.trialIndoor',
    },
  },
  {
    id: 'actividad-demo-3',
    titulo: '[DEMO] Trobada de mostra',
    lugar: '[DEMO] Lloc fictici C',
    fecha: '2027-05-09',
    imagen: {
      url: imagenMotosClasicas,
      ancho: 578,
      alto: 387,
      claveAlternativo: 'publica.inicio.actividades.imagenes.motosClasicas',
    },
  },
]

export const NOTICIAS_DEMO: readonly NoticiaDemo[] = [
  {
    id: 'noticia-demo-1',
    titulo: '[DEMO] Notícia de mostra 1',
    resumen: "[DEMO] Resum de demostració d'una notícia inventada.",
    fecha: '2026-11-20',
  },
  {
    id: 'noticia-demo-2',
    titulo: '[DEMO] Notícia de mostra 2',
    resumen: "[DEMO] Resum de demostració d'una notícia inventada.",
    fecha: '2026-10-08',
  },
  {
    id: 'noticia-demo-3',
    titulo: '[DEMO] Notícia de mostra 3',
    resumen: "[DEMO] Resum de demostració d'una notícia inventada.",
    fecha: '2026-09-15',
  },
]
