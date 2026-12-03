// Configuració de Vuetify: textos via vue-i18n, tema Heritage Racing +
// Carbonet (`compartido/tema/`) i icones SVG empaquetades.
import 'vuetify/styles'
import '@/compartido/tema/estilos.css'

import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import { useI18n, type I18n } from 'vue-i18n'

import { opcionesTemaVuetify, TEMA_POR_DEFECTO, type NombreTema } from '@/compartido/tema/temas'

/**
 * Crea la instància de Vuetify.
 *
 * - Els textos interns dels components de Vuetify es llegeixen de vue-i18n,
 *   de manera que hi ha un sol idioma actiu.
 * - `temaInicial` és el tema global en arrencar. L'arrel de composició
 *   (`main.ts`) hi passa la preferència desada; els tests, res (`carbon`).
 * - Les icones internes de Vuetify (tancar, desplegable, casella…) són
 *   traços SVG del joc `mdi-svg`; les de l'aplicació, a `compartido/tema/iconos.ts`.
 */
export function crearVuetify(i18n: I18n, temaInicial: NombreTema = TEMA_POR_DEFECTO) {
  return createVuetify({
    locale: {
      adapter: createVueI18nAdapter({ i18n, useI18n }),
    },
    theme: opcionesTemaVuetify(temaInicial),
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: { mdi },
    },
  })
}
