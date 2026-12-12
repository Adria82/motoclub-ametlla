// Composable: classe de la textura del tema actiu.
//
// Per als elements que segueixen el tema (global o del `v-theme-provider` que
// els envolti) i n'han de pintar el fons amb textura: `textura-grafito` amb
// `carbon` i `textura-papel` amb `papel` (vegeu `texturas.ts`). Si el tema
// actiu no és cap dels nostres (els `light` i `dark` interns de Vuetify), es
// fa servir la textura del tema per defecte.
import { computed, type ComputedRef } from 'vue'
import { useTheme } from 'vuetify'

import { esNombreTema, TEMA_POR_DEFECTO } from './temas'
import { claseTexturaDeTema } from './texturas'

/** Classe CSS reactiva de la textura que correspon al tema actiu. */
export function usarTexturaTema(): ComputedRef<string> {
  const tema = useTheme()
  return computed(() => {
    const nombre = tema.name.value
    return claseTexturaDeTema(esNombreTema(nombre) ? nombre : TEMA_POR_DEFECTO)
  })
}
