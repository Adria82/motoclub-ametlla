import { describe, expect, it } from 'vitest'

import PaginaInicio from '@/areas/publica/paginas/PaginaInicio.vue'
import { montarConConectores } from '../../utilidades/montar'

describe('PaginaInicio', () => {
  it('mostra el títol traduït de la web pública', () => {
    const pagina = montarConConectores(PaginaInicio)

    expect(pagina.get('h1').text()).toBe('Inici')
  })
})
