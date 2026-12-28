// Desplaçament diferit (`meta.desplazamientoDiferido` i
// `usarDesplazamientoDiferido`): a les rutes que el demanen, l'enrutador no es
// desplaça fins que la pàgina avisa que ha pintat el contingut de la navegació
// vigent. Ho prova amb una pàgina mínima sense guardes pròpies, que aïlla les
// garanties del mecanisme comú (la cronologia el fa servir a
// `PaginaCronologia.spec.ts`).
import { flushPromises, mount } from '@vue/test-utils'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type MockInstance,
  onTestFinished,
  vi,
} from 'vitest'
import { defineComponent, h, watch } from 'vue'
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router'

import { usarDesplazamientoDiferido } from '@/compartido/accesibilidad/desplazamientoDiferido'
import { crearComportamientoDesplazamiento } from '@/router'

/** Avisos preparats per la pàgina mínima, un per navegació. */
interface AvisoPreparado {
  id: string
  avisar: () => void
}

/**
 * Munta una aplicació mínima amb una pàgina de desplaçament diferit (`/a/:id`)
 * que prepara un avís a cada canvi d'`id` (o, amb `avisarDeSeguida`, avisa de
 * seguida) i una pàgina normal (`/b`).
 */
async function montarMinima(opciones: { avisarDeSeguida?: boolean } = {}) {
  const avisos: AvisoPreparado[] = []
  const PaginaDiferida = defineComponent({
    props: { id: { type: String, required: true } },
    setup(props) {
      const { prepararAviso } = usarDesplazamientoDiferido()
      watch(
        () => props.id,
        (id) => {
          const avisar = prepararAviso()
          avisos.push({ id, avisar })
          if (opciones.avisarDeSeguida) avisar()
        },
        { immediate: true },
      )
      return () => h('h1', { id: `ancla-${props.id}` }, `Pàgina ${props.id}`)
    },
  })
  const enrutador: Router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/b', component: { render: () => h('h1', 'B') } },
      {
        path: '/a/:id',
        component: PaginaDiferida,
        props: true,
        meta: { desplazamientoDiferido: true },
      },
    ],
    scrollBehavior: crearComportamientoDesplazamiento(() => enrutador),
  })
  await enrutador.push('/b')
  const contenedor = document.createElement('div')
  document.body.appendChild(contenedor)
  const envoltorio = mount(
    { render: () => h(RouterView) },
    {
      attachTo: contenedor,
      global: { plugins: [enrutador] },
    },
  )
  onTestFinished(() => {
    envoltorio.unmount()
    contenedor.remove()
  })
  await enrutador.isReady()
  await flushPromises()
  return { enrutador, avisos }
}

describe('desplaçament diferit', () => {
  let desplazamiento: MockInstance<typeof window.scrollTo>

  beforeEach(() => {
    desplazamiento = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('no es desplaça fins que la pàgina avisa que ha pintat el contingut', async () => {
    const { enrutador, avisos } = await montarMinima()
    desplazamiento.mockClear()

    await enrutador.push('/a/1')
    await flushPromises()
    expect(desplazamiento).not.toHaveBeenCalled()

    avisos.at(-1)!.avisar()
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)
    expect(desplazamiento).toHaveBeenCalledWith({ top: 0 })
  })

  it("també espera l'avís per anar a un ancoratge", async () => {
    const { enrutador, avisos } = await montarMinima()
    desplazamiento.mockClear()

    await enrutador.push('/a/1#ancla-1')
    await flushPromises()
    expect(desplazamiento).not.toHaveBeenCalled()

    avisos.at(-1)!.avisar()
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)
  })

  it('si la pàgina avisa abans que l’enrutador vulgui desplaçar-se, es desplaça de seguida', async () => {
    const { enrutador } = await montarMinima({ avisarDeSeguida: true })
    desplazamiento.mockClear()

    await enrutador.push('/a/1')
    await flushPromises()

    expect(desplazamiento).toHaveBeenCalledTimes(1)
  })

  it('l’avís d’una navegació anterior (A → B → A, mateix component) s’ignora', async () => {
    const { enrutador, avisos } = await montarMinima()

    await enrutador.push('/a/1')
    await enrutador.push('/a/2')
    await enrutador.push('/a/1')
    await flushPromises()
    expect(avisos.map(({ id }) => id)).toEqual(['1', '2', '1'])
    desplazamiento.mockClear()

    avisos[0]!.avisar()
    avisos[1]!.avisar()
    await flushPromises()
    expect(desplazamiento).not.toHaveBeenCalled()

    avisos[2]!.avisar()
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)
  })

  it('l’avís d’una pàgina desmuntada s’ignora, i una ruta sense desplaçament diferit es desplaça de seguida', async () => {
    const { enrutador, avisos } = await montarMinima()
    await enrutador.push('/a/1')
    await flushPromises()
    desplazamiento.mockClear()

    await enrutador.push('/b')
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)
    expect(desplazamiento).toHaveBeenCalledWith({ top: 0 })

    // La pàgina ja no hi és: el seu avís no fa res.
    avisos[0]!.avisar()
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)

    // Tornar-hi és una navegació nova, que espera el seu propi avís.
    await enrutador.push('/a/1')
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(1)
    avisos.at(-1)!.avisar()
    await flushPromises()
    expect(desplazamiento).toHaveBeenCalledTimes(2)
  })
})
