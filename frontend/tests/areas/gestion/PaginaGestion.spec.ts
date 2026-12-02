import { describe, expect, it } from 'vitest'

import PaginaGestion from '@/areas/gestion/paginas/PaginaGestion.vue'
import { montarConConectores } from '../../utilidades/montar'

describe('PaginaGestion', () => {
  it('mostra el títol traduït de la gestió interna', () => {
    const pagina = montarConConectores(PaginaGestion)

    expect(pagina.get('h1').text()).toBe('Gestió interna')
  })
})
