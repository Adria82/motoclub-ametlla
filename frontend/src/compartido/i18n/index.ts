// Configuració de la internacionalització (vue-i18n, API Composition).
//
// El català és l'idioma per defecte i el de reserva. Per afegir un idioma
// nou cal crear-ne el fitxer a `mensajes/` amb les mateixes claus i
// registrar-lo a `mensajes` juntament amb les traduccions de Vuetify.
import { ca as vuetifyCa } from 'vuetify/locale'
import { createI18n } from 'vue-i18n'

import ca from './mensajes/ca'

/** Estructura de claus que han de tenir tots els idiomes. */
export type EsquemaMensajes = typeof ca

export const IDIOMA_POR_DEFECTO = 'ca'

/** Opcions de `crearI18n`. */
export interface OpcionesI18n {
  /**
   * Es crida quan es demana una clau de traducció que no existeix. Els tests
   * la fan servir per fallar; a producció no es passa.
   */
  alFaltarClave?: (clave: string, idioma: string) => void
}

/**
 * Crea la instància de vue-i18n. És una fàbrica perquè els tests puguin
 * crear instàncies aïllades.
 */
export function crearI18n(opciones: OpcionesI18n = {}) {
  const { alFaltarClave } = opciones
  return createI18n<false>({
    legacy: false,
    locale: IDIOMA_POR_DEFECTO,
    fallbackLocale: IDIOMA_POR_DEFECTO,
    messages: {
      // Les traduccions de Vuetify van sota `$vuetify`, perquè el seu
      // adaptador les llegeixi de vue-i18n.
      ca: { ...ca, $vuetify: vuetifyCa },
    },
    ...(alFaltarClave && {
      missing: (idioma: string, clave: string) => {
        alFaltarClave(clave, idioma)
      },
    }),
  })
}
