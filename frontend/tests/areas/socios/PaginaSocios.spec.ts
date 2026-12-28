import { afterEach, describe, expect, it, vi } from 'vitest'

import PaginaSocios from '@/areas/socios/paginas/PaginaSocios.vue'
import { MODO_PREVISUALIZACION } from '@/compartido/entorno'
import { montarConConectores } from '../../utilidades/montar'

const MENSAJE_NO_DISPONIBLE =
  "L'àrea de socis encara no està disponible: de moment no té contingut."

describe('PaginaSocios', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("mostra el títol traduït de l'àrea de socis", () => {
    const pagina = montarConConectores(PaginaSocios)

    expect(pagina.get('h1').text()).toBe('Àrea de socis')
  })

  it("diu que l'àrea encara no està disponible", () => {
    const pagina = montarConConectores(PaginaSocios)

    expect(pagina.get('[data-prueba="area-no-disponible"]').text()).toBe(MENSAJE_NO_DISPONIBLE)
  })

  it("a la previsualització, també diu que l'àrea no està disponible", () => {
    vi.stubEnv('MODE', MODO_PREVISUALIZACION)

    const pagina = montarConConectores(PaginaSocios)

    expect(pagina.get('[data-prueba="area-no-disponible"]').text()).toBe(MENSAJE_NO_DISPONIBLE)
  })
})
