// Configuració d'ESLint (flat config) per al frontend.
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['dist/**', 'coverage/**']),
  tseslint.configs.recommended,
  pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      // Els textos visibles van sempre a les traduccions (vue-i18n), mai
      // escrits directament a la plantilla.
      'vue/no-bare-strings-in-template': 'error',
    },
  },
  // Desactiva les regles de format que gestiona Prettier. Ha d'anar l'última.
  prettier,
)
