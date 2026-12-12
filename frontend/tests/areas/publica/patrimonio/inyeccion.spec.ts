import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { usarRepositorioPatrimonio } from '@/areas/publica/patrimonio/inyeccion'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'

import { montarConConectores } from '../../../utilidades/montar'
import { crearRepositorioFalso } from '../../../utilidades/patrimonio'

/** Component mínim que desa el repositori que rep. */
function crearConsumidor() {
  const recibido: { repositorio?: RepositorioPatrimonio } = {}
  const componente = defineComponent({
    setup() {
      recibido.repositorio = usarRepositorioPatrimonio()
      return () => h('div')
    },
  })
  return { componente, recibido }
}

describe('injecció del repositori de l’arxiu històric', () => {
  it('usarRepositorioPatrimonio() retorna el repositori proveït', () => {
    const repositorio = crearRepositorioFalso()
    const { componente, recibido } = crearConsumidor()

    montarConConectores(componente, { repositorioPatrimonio: repositorio })

    expect(recibido.repositorio).toBe(repositorio)
  })

  it('montarConConectores en proveeix un de demostració per defecte', async () => {
    const { componente, recibido } = crearConsumidor()

    montarConConectores(componente)

    expect(recibido.repositorio).toBeDefined()
    const resultado = await recibido.repositorio!.listarAcontecimientos()
    expect(resultado.tipo === 'respuesta' && resultado.datos.length).toBeGreaterThan(0)
  })

  it('sense cap repositori proveït, falla amb un error que explica on proveir-lo', () => {
    const { componente } = crearConsumidor()

    expect(() => mount(componente)).toThrow(/CLAVE_REPOSITORIO_PATRIMONIO/)
  })
})
