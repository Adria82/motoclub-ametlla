import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { VThemeProvider } from 'vuetify/components'

import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'
import { montarConConectores } from '../../utilidades/montar'

/** Component mínim que mostra la classe de textura del tema actiu. */
const MostrarTextura = defineComponent({
  setup() {
    const claseTextura = usarTexturaTema()
    return () => h('output', { 'data-prueba': 'textura' }, claseTextura.value)
  },
})

/** Munta `MostrarTextura` dins d'un `v-theme-provider` amb el tema indicat. */
function texturaDentroDeTema(tema: string): string {
  const Envoltorio = () => h(VThemeProvider, { theme: tema }, () => h(MostrarTextura))
  return montarConConectores(Envoltorio).get('[data-prueba="textura"]').text()
}

describe('usarTexturaTema', () => {
  it('dona la textura del tema del v-theme-provider que l’envolta', () => {
    expect(texturaDentroDeTema('papel')).toBe('textura-papel')
  })

  it('amb un tema aliè (light de Vuetify) recorre a la textura del tema per defecte', () => {
    expect(texturaDentroDeTema('light')).toBe('textura-grafito')
  })
})
