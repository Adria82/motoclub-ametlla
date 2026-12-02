// Configuració de Vuetify. El tema visual (Heritage Racing + Carbonet)
// s'hi afegirà des de `compartido/tema/`.
import 'vuetify/styles'

import { createVuetify } from 'vuetify'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import { useI18n, type I18n } from 'vue-i18n'

/**
 * Crea la instància de Vuetify. Els textos interns dels components de
 * Vuetify es llegeixen de vue-i18n, de manera que hi ha un sol idioma actiu.
 */
export function crearVuetify(i18n: I18n) {
  return createVuetify({
    locale: {
      adapter: createVueI18nAdapter({ i18n, useI18n }),
    },
  })
}
