// Títol dinàmic (`meta.tituloDinamico` i `usarTituloPagina`): la pàgina
// notifica el seu títol quan té les dades, i llavors el títol passa a la
// pestanya i, si s'hi ha arribat navegant, s'anuncia i el focus va a l'`h1`.
// Ho prova amb la fitxa d'un esdeveniment, la primera ruta amb títol dinàmic,
// i amb una pàgina mínima sense guardes pròpies, que aïlla les garanties del
// mecanisme comú.
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest'
import { defineComponent, h, watch } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'

import {
  componerTituloDocumento,
  ID_CONTENIDO_PRINCIPAL,
  usarNavegacionAccesible,
} from '@/compartido/accesibilidad/navegacion'
import {
  type NotificarTituloPagina,
  usarTituloPagina,
} from '@/compartido/accesibilidad/tituloPagina'

import {
  COMPLETO,
  crearRepositorioFicha,
  crearRepositorioRetenido,
  PRIMERO,
} from '../../areas/publica/fichaAcontecimiento/datos'
import { crearI18nEstricto, montarAplicacion, navegar } from '../../utilidades/montar'

const NOMBRE = "Moto Club l'Ametlla"

function anuncio(): string {
  return document.querySelector('[data-prueba="anuncio-navegacion"]')?.textContent?.trim() ?? ''
}

function textoEnfocado(): string {
  return (document.activeElement?.textContent ?? '').replace(/\s+/g, ' ').trim()
}

describe('componerTituloDocumento', () => {
  it('afegeix el nom de l’aplicació al títol de la pàgina', () => {
    expect(componerTituloDocumento('Fitxa', NOMBRE)).toBe(`Fitxa · ${NOMBRE}`)
  })

  it('no repeteix el nom de l’aplicació', () => {
    expect(componerTituloDocumento(NOMBRE, NOMBRE)).toBe(NOMBRE)
  })
})

describe('títol dinàmic de les pàgines', () => {
  beforeEach(() => {
    document.title = ''
  })

  it('a la càrrega inicial posa el títol a la pestanya, sense anunciar ni moure el focus', async () => {
    await montarAplicacion(`/historia/${COMPLETO.slug}`, {
      repositorioPatrimonio: crearRepositorioFicha(),
    })

    expect(document.title).toBe(`${COMPLETO.titulo} · ${NOMBRE}`)
    expect(anuncio()).toBe('')
    expect(document.activeElement).toBe(document.body)
  })

  it('en navegar-hi, anuncia el títol de l’esdeveniment i enfoca el seu h1 quan ha carregat', async () => {
    const { retenidas, repositorio } = crearRepositorioRetenido([COMPLETO.slug])
    const { enrutador } = await montarAplicacion('/', { repositorioPatrimonio: repositorio })

    await navegar(enrutador, `/historia/${COMPLETO.slug}`)
    // Mentre carrega: ni anunci ni focus, i cap títol de la fitxa.
    expect(anuncio()).toBe('')
    expect(document.activeElement).toBe(document.body)
    expect(document.title).not.toContain(COMPLETO.titulo)

    retenidas.get(COMPLETO.slug)!.liberar()
    await flushPromises()

    expect(document.title).toBe(`${COMPLETO.titulo} · ${NOMBRE}`)
    expect(anuncio()).toBe(`Pàgina carregada: ${COMPLETO.titulo}`)
    expect(document.activeElement?.tagName).toBe('H1')
    expect(textoEnfocado()).toBe(COMPLETO.titulo)
    expect(document.activeElement?.closest('main')?.id).toBe('contenido-principal')
  })

  it('d’una fitxa a una altra (el mateix component), torna a notificar', async () => {
    const { enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
      repositorioPatrimonio: crearRepositorioFicha(),
    })

    await navegar(enrutador, `/historia/${PRIMERO.slug}`)

    expect(document.title).toBe(`${PRIMERO.titulo} · ${NOMBRE}`)
    expect(anuncio()).toBe(`Pàgina carregada: ${PRIMERO.titulo}`)
    expect(textoEnfocado()).toBe(PRIMERO.titulo)

    await navegar(enrutador, `/historia/${COMPLETO.slug}`)

    expect(document.title).toBe(`${COMPLETO.titulo} · ${NOMBRE}`)
    expect(anuncio()).toBe(`Pàgina carregada: ${COMPLETO.titulo}`)
    expect(textoEnfocado()).toBe(COMPLETO.titulo)
  })

  it('un slug inexistent s’anuncia com a pàgina no trobada', async () => {
    const { enrutador } = await montarAplicacion('/', {
      repositorioPatrimonio: crearRepositorioFicha(),
    })

    await navegar(enrutador, '/historia/no-existeix')

    expect(document.title).toBe(`Pàgina no trobada · ${NOMBRE}`)
    expect(anuncio()).toBe('Pàgina carregada: Pàgina no trobada')
    expect(textoEnfocado()).toBe('Pàgina no trobada')
  })

  it('una notificació tardana d’una fitxa que ja s’ha deixat no canvia res', async () => {
    const { retenidas, repositorio } = crearRepositorioRetenido([COMPLETO.slug])
    const { enrutador } = await montarAplicacion('/', { repositorioPatrimonio: repositorio })

    await navegar(enrutador, `/historia/${COMPLETO.slug}`)
    await navegar(enrutador, '/historia')
    expect(anuncio()).toBe('Pàgina carregada: La nostra història')
    const enfocado = document.activeElement
    const titulo = document.title

    retenidas.get(COMPLETO.slug)!.liberar()
    await flushPromises()

    expect(anuncio()).toBe('Pàgina carregada: La nostra història')
    expect(document.activeElement).toBe(enfocado)
    expect(document.title).toBe(titulo)
  })

  it('una resposta tardana de la fitxa anterior no pren el títol de la fitxa nova', async () => {
    const { retenidas, repositorio } = crearRepositorioRetenido([COMPLETO.slug])
    const { enrutador } = await montarAplicacion('/', { repositorioPatrimonio: repositorio })

    await navegar(enrutador, `/historia/${COMPLETO.slug}`)
    await navegar(enrutador, `/historia/${PRIMERO.slug}`)
    expect(anuncio()).toBe(`Pàgina carregada: ${PRIMERO.titulo}`)

    retenidas.get(COMPLETO.slug)!.liberar()
    await flushPromises()

    expect(document.title).toBe(`${PRIMERO.titulo} · ${NOMBRE}`)
    expect(anuncio()).toBe(`Pàgina carregada: ${PRIMERO.titulo}`)
    expect(textoEnfocado()).toBe(PRIMERO.titulo)
  })

  it('una notificació d’una navegació anterior al mateix camí (A → B → A) s’ignora, encara que la pàgina no ho comprovi', async () => {
    // Pàgina mínima amb títol dinàmic, sense cap guarda pròpia: prepara una
    // notificació a cada canvi d'`id` i el test decideix quan la crida. El
    // component es reutilitza entre `/a/1` i `/a/2`, i no es desmunta.
    const notificaciones: { id: string; notificar: NotificarTituloPagina }[] = []
    const PaginaMinima = defineComponent({
      props: { id: { type: String, required: true } },
      setup(props) {
        const { prepararNotificacion } = usarTituloPagina()
        watch(
          () => props.id,
          (id) => {
            notificaciones.push({ id, notificar: prepararNotificacion() })
          },
          { immediate: true },
        )
        return () => h('h1', `Pàgina ${props.id}`)
      },
    })
    // Arrel mínima: la regió d'anuncis i el contingut principal, com a `App.vue`.
    const raiz = {
      setup() {
        const { anuncio } = usarNavegacionAccesible()
        return () => [
          h('p', { 'data-prueba': 'anuncio-navegacion' }, anuncio.value),
          h('main', { id: ID_CONTENIDO_PRINCIPAL }, [h(RouterView)]),
        ]
      },
    }
    const enrutador = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/b', component: { render: () => h('h1', 'B') } },
        { path: '/a/:id', component: PaginaMinima, props: true, meta: { tituloDinamico: true } },
      ],
    })
    await enrutador.push('/b')
    const contenedor = document.createElement('div')
    document.body.appendChild(contenedor)
    const envoltorio = mount(raiz, {
      attachTo: contenedor,
      global: { plugins: [crearI18nEstricto(), enrutador] },
    })
    onTestFinished(() => {
      envoltorio.unmount()
      contenedor.remove()
    })
    await enrutador.isReady()
    await flushPromises()

    // A → B → A, amb el mateix component.
    await navegar(enrutador, '/a/1')
    await navegar(enrutador, '/a/2')
    await navegar(enrutador, '/a/1')
    expect(notificaciones.map(({ id }) => id)).toEqual(['1', '2', '1'])
    ;(document.activeElement as HTMLElement).blur()

    // Les notificacions tardanes de les dues primeres navegacions no fan res.
    notificaciones[0]!.notificar('Títol de la primera visita')
    notificaciones[1]!.notificar('Títol de la segona fitxa')
    await flushPromises()
    expect(document.title).toBe('')
    expect(anuncio()).toBe('')
    expect(document.activeElement).toBe(document.body)

    // La de la navegació vigent sí.
    notificaciones[2]!.notificar('Títol vigent')
    await flushPromises()
    expect(document.title).toBe(`Títol vigent · ${NOMBRE}`)
    expect(anuncio()).toBe('Pàgina carregada: Títol vigent')
    expect(textoEnfocado()).toBe('Pàgina 1')
  })

  it('les rutes sense títol dinàmic s’anuncien en navegar, sense esperar cap notificació', async () => {
    const { enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
      repositorioPatrimonio: crearRepositorioFicha(),
    })

    await navegar(enrutador, '/historia')

    expect(anuncio()).toBe('Pàgina carregada: La nostra història')
    expect(textoEnfocado()).toBe('La nostra història')
  })
})
