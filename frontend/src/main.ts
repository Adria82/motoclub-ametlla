// Punt d'entrada del frontend: munta l'aplicació amb els seus connectors.
import { createApp } from 'vue'

import App from './App.vue'
import { crearI18n } from './compartido/i18n'
import { crearVuetify } from './plugins/vuetify'
import { crearEnrutador, sincronizarTituloDocumento } from './router'

const i18n = crearI18n()
const enrutador = crearEnrutador()
sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

createApp(App).use(i18n).use(crearVuetify(i18n)).use(enrutador).mount('#app')
