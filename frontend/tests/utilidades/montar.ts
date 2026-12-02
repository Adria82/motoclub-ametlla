// Utilitats per muntar components als tests amb els mateixos connectors que
// l'aplicació (vue-i18n, Vuetify i l'enrutador en memòria).
import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { createMemoryHistory } from 'vue-router'

import { crearI18n } from '@/compartido/i18n'
import { crearVuetify } from '@/plugins/vuetify'
import { crearEnrutador } from '@/router'

/**
 * Crea una instància de vue-i18n que fa fallar el test si es demana una clau
 * de traducció inexistent.
 */
export function crearI18nEstricto() {
  return crearI18n({
    alFaltarClave: (clave, idioma) => {
      throw new Error(`Falta la clau de traducció "${clave}" (idioma "${idioma}")`)
    },
  })
}

/** Munta un component amb tots els connectors de l'aplicació. */
export function montarConConectores(componente: Component) {
  const i18n = crearI18nEstricto()
  return mount(componente, {
    global: {
      plugins: [i18n, crearVuetify(i18n), crearEnrutador(createMemoryHistory())],
    },
  })
}
