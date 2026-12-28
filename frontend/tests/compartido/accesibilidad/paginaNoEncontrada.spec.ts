// Estat compartit «pàgina no trobada» (`paginaNoEncontrada.ts`, TD-051): una
// pàgina de detall que mostra la pàgina no trobada dins de la seva ruta ho
// declara, i la capçalera ho consulta. Ho prova amb una aplicació mínima; la
// capçalera real, a `MaquetacionPublica.spec.ts`.
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, onTestFinished } from 'vitest'
import { defineComponent, h, watch } from 'vue'
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router'

import {
  esPaginaNoEncontrada,
  usarEsPaginaNoEncontrada,
  usarMarcaPaginaNoEncontrada,
} from '@/compartido/accesibilidad/paginaNoEncontrada'

/** Marques preparades per la pàgina mínima, una per canvi d'`id`. */
type Marcas = Map<string, () => void>

/**
 * Munta una aplicació mínima amb una pàgina de detall (`/a/:id`) que prepara
 * una marca a cada canvi d'`id`, i una pàgina normal (`/b`). Una capçalera
 * mostra el valor reactiu de `usarEsPaginaNoEncontrada`.
 */
async function montarMinima() {
  const marcas: Marcas = new Map()
  const PaginaDetalle = defineComponent({
    props: { id: { type: String, required: true } },
    setup(props) {
      const { prepararMarca } = usarMarcaPaginaNoEncontrada()
      watch(
        () => props.id,
        (id) => {
          marcas.set(id, prepararMarca())
        },
        { immediate: true },
      )
      return () => h('h1', `Pàgina ${props.id}`)
    },
  })
  // Objecte de component sense `defineComponent`: un sol component per fitxer.
  const Cabecera = {
    setup() {
      const noEncontrada = usarEsPaginaNoEncontrada()
      return () => h('p', { 'data-prueba': 'cabecera' }, noEncontrada.value ? 'sí' : 'no')
    },
  }
  const enrutador: Router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/b', component: { render: () => h('h1', 'B') } },
      { path: '/a/:id', component: PaginaDetalle, props: true },
    ],
  })
  await enrutador.push('/a/1')
  const envoltorio = mount(
    { render: () => [h(Cabecera), h(RouterView)] },
    { global: { plugins: [enrutador] } },
  )
  onTestFinished(() => envoltorio.unmount())
  await flushPromises()
  const cabecera = () => envoltorio.get('[data-prueba="cabecera"]').text()
  return { enrutador, marcas, cabecera }
}

describe('pàgina no trobada dins d’una ruta', () => {
  it('per defecte, cap pàgina no és «no trobada»', async () => {
    const { enrutador, cabecera } = await montarMinima()

    expect(esPaginaNoEncontrada(enrutador)).toBe(false)
    expect(cabecera()).toBe('no')
  })

  it('la marca de la navegació vigent la declara «no trobada», i la capçalera ho veu', async () => {
    const { enrutador, marcas, cabecera } = await montarMinima()

    marcas.get('1')!()
    await flushPromises()

    expect(esPaginaNoEncontrada(enrutador)).toBe(true)
    expect(cabecera()).toBe('sí')
  })

  it('en canviar de ruta, la marca deixa de valer sense esborrar-la', async () => {
    const { enrutador, marcas, cabecera } = await montarMinima()
    marcas.get('1')!()

    await enrutador.push('/a/2')
    await flushPromises()
    expect(cabecera()).toBe('no')

    await enrutador.push('/b')
    await flushPromises()
    expect(esPaginaNoEncontrada(enrutador)).toBe(false)
  })

  it('tornar a la mateixa adreça és una navegació nova: la marca antiga no hi val', async () => {
    const { enrutador, marcas, cabecera } = await montarMinima()
    marcas.get('1')!()

    await enrutador.push('/b')
    await enrutador.push('/a/1')
    await flushPromises()

    expect(cabecera()).toBe('no')
  })

  it('una marca d’una navegació anterior s’ignora', async () => {
    const { enrutador, marcas, cabecera } = await montarMinima()
    const marcaAntigua = marcas.get('1')!

    await enrutador.push('/a/2')
    await flushPromises()
    marcaAntigua()
    await flushPromises()

    expect(esPaginaNoEncontrada(enrutador)).toBe(false)
    expect(cabecera()).toBe('no')
  })

  it('una marca d’una pàgina desmuntada s’ignora', async () => {
    const { enrutador, marcas } = await montarMinima()
    const marca = marcas.get('1')!

    await enrutador.push('/b')
    await flushPromises()
    marca()

    expect(esPaginaNoEncontrada(enrutador)).toBe(false)
  })

  it('l’estat és per enrutador: una marca d’una aplicació no afecta una altra', async () => {
    const primera = await montarMinima()
    const segunda = await montarMinima()

    primera.marcas.get('1')!()
    await flushPromises()

    expect(primera.cabecera()).toBe('sí')
    expect(segunda.cabecera()).toBe('no')
  })
})
