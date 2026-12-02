// Configuració de Vitest: reutilitza la de Vite i hi afegeix l'entorn de proves.
import { defineConfig, mergeConfig } from 'vitest/config'

import configuracionVite from './vite.config.ts'

export default mergeConfig(
  configuracionVite,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.spec.ts'],
      server: {
        deps: {
          // Vuetify es distribueix amb importacions de CSS que cal processar.
          inline: ['vuetify'],
        },
      },
    },
  }),
)
