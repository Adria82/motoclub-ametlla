// Configuració de Vite per al frontend de la plataforma.
import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vuetify from 'vite-plugin-vuetify'

import { conectorPrevisualizacion } from './configuracion/previsualizacion.ts'

// Adreça del backend on el servidor de desenvolupament redirigeix `/api`. Es
// pot canviar amb la variable d'entorn `MOTOCLUB_API_URL`. No porta el prefix
// `VITE_` expressament: només la fa servir el servidor de desenvolupament i
// no ha d'arribar mai al codi que s'envia al navegador.
const URL_API_DESARROLLO = process.env.MOTOCLUB_API_URL || 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [
    vue(),
    // Importa automàticament només els components de Vuetify que es fan servir.
    vuetify(),
    // Compilació de previsualització per a GitHub Pages (només en el mode
    // `previsualizacion`): base `/motoclub-ametlla/`, `noindex` i `404.html`.
    conectorPrevisualizacion(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Cap recurs (fonts, textures, logotip) no s'incrusta com a URI `data:`:
    // tots se serveixen com a fitxers del mateix origen. Així una futura CSP
    // pot limitar `font-src` i `img-src` a `'self'` sense permetre `data:`
    // (TD-015), i els fitxers es poden desar a la memòria cau per separat.
    assetsInlineLimit: 0,
  },
  server: {
    proxy: {
      // El backend ja serveix l'API a `/api`, per això no es reescriu el
      // camí. Així el frontend fa les crides al mateix origen (sense CORS).
      '/api': {
        target: URL_API_DESARROLLO,
        changeOrigin: true,
      },
    },
  },
  define: {
    // Opcions de compilació de vue-i18n: només l'API Composition i sense
    // eines de depuració a producció.
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
    __INTLIFY_DROP_MESSAGE_COMPILER__: false,
  },
})
