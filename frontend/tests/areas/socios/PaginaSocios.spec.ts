import { describe, expect, it } from 'vitest'

import PaginaSocios from '@/areas/socios/paginas/PaginaSocios.vue'
import { montarConConectores } from '../../utilidades/montar'

describe('PaginaSocios', () => {
  it("mostra el títol traduït de l'àrea de socis", () => {
    const pagina = montarConConectores(PaginaSocios)

    expect(pagina.get('h1').text()).toBe('Àrea de socis')
  })
})
