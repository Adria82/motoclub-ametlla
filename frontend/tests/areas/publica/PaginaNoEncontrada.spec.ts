import { describe, expect, it } from 'vitest'

import PaginaNoEncontrada from '@/areas/publica/paginas/PaginaNoEncontrada.vue'
import { montarConConectores } from '../../utilidades/montar'

describe('PaginaNoEncontrada', () => {
  it('mostra el títol traduït i un enllaç a la pàgina d’inici', () => {
    const pagina = montarConConectores(PaginaNoEncontrada)

    expect(pagina.get('h1').text()).toBe('Pàgina no trobada')
    expect(pagina.get('a').attributes('href')).toBe('/')
  })
})
