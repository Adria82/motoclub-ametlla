// Punt d'entrada del frontend: munta l'aplicació amb els seus connectors.
import { createApp } from 'vue'

// Ha d'anar abans de qualsevol component (`App.vue` inclòs). Importa
// `vuetify/styles`, que declara l'ordre de les capes CSS de Vuetify
// (`vuetify-core` < `vuetify-components` < `vuetify-overrides` <
// `vuetify-utilities`), i després els estils del tema. El navegador fixa
// l'ordre de les capes la primera vegada que en veu cada una: si el CSS d'un
// component arribés abans, `vuetify-components` quedaria per sota de
// `vuetify-core`, i el reset de Vuetify guanyaria als components.
import { crearVuetify } from './plugins/vuetify'

import App from './App.vue'
import { crearRepositorioDemo } from './areas/publica/patrimonio/demo/repositorioDemo'
import { CLAVE_REPOSITORIO_PATRIMONIO } from './areas/publica/patrimonio/inyeccion'
import { crearI18n } from './compartido/i18n'
import { leerPreferenciaTema } from './compartido/tema/preferencia'
import { crearEnrutador, sincronizarTituloDocumento } from './router'

const i18n = crearI18n()
const enrutador = crearEnrutador()
sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

// El tema global comença amb la preferència desada (o `carbon` si no n'hi ha).
const vuetify = crearVuetify(i18n, leerPreferenciaTema())

// Repositori de l'arxiu històric. A M1, la implementació de demostració (dades
// `[DEMO]` i contingut il·lustratiu empaquetats); a M2, la que crida l'API.
// Aquest és l'únic lloc on es tria: els components el demanen amb
// `usarRepositorioPatrimonio()`.
const repositorioPatrimonio = crearRepositorioDemo()

createApp(App)
  .use(i18n)
  .use(vuetify)
  .use(enrutador)
  .provide(CLAVE_REPOSITORIO_PATRIMONIO, repositorioPatrimonio)
  .mount('#app')
