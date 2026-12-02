import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import PaginaGestion from '@/areas/gestion/paginas/PaginaGestion.vue'
import { montarConConectores } from '../../utilidades/montar'

/** Crea una resposta HTTP amb cos JSON. */
function respuestaJson(cuerpo: unknown, estadoHttp: number) {
  return new Response(JSON.stringify(cuerpo), {
    status: estadoHttp,
    headers: { 'Content-Type': 'application/json' },
  })
}

const respuestaCorrecta = async () =>
  respuestaJson({ estado: 'correcto', base_datos: 'correcto' }, 200)
const respuestaDegradada = async () =>
  respuestaJson({ estado: 'degradado', base_datos: 'error' }, 503)
const errorDeRed = async (): Promise<Response> => {
  throw new TypeError('Failed to fetch')
}

const MENSAJE_COMPROBANDO = "Comprovant l'estat del sistema…"
const MENSAJE_CORRECTO = "Correcte: l'aplicació i la base de dades funcionen."
const MENSAJE_SIN_CONEXION = 'Sense connexió amb el backend.'

describe('PaginaGestion', () => {
  const fetchSimulado = vi.fn<() => Promise<Response>>()

  beforeEach(() => {
    fetchSimulado.mockReset()
    fetchSimulado.mockImplementation(respuestaCorrecta)
    vi.stubGlobal('fetch', fetchSimulado)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mostra el títol traduït de la gestió interna', () => {
    const pagina = montarConConectores(PaginaGestion)

    expect(pagina.get('h1').text()).toBe('Gestió interna')
  })

  it('mostra "comprovant" mentre espera la resposta, amb el botó marcat com a deshabilitat', () => {
    fetchSimulado.mockImplementation(() => new Promise<Response>(() => {}))

    const pagina = montarConConectores(PaginaGestion)

    const mensaje = pagina.get('[data-prueba="mensaje-salud"]')
    expect(mensaje.text()).toBe(MENSAJE_COMPROBANDO)
    expect(mensaje.attributes('role')).toBe('status')
    expect(mensaje.attributes('aria-live')).toBe('polite')
    expect(pagina.get('[data-prueba="estado-aplicacion"]').text()).toBe('Comprovant…')
    expect(pagina.get('[data-prueba="estado-base-datos"]').text()).toBe('Comprovant…')
    const boton = pagina.get('[data-prueba="volver-a-comprobar"]')
    // No es deshabilita de veritat perquè no perdi el focus.
    expect(boton.attributes()).not.toHaveProperty('disabled')
    expect(boton.attributes('aria-disabled')).toBe('true')
  })

  it('ignora un segon clic mentre comprova', async () => {
    let resolver: (respuesta: Response) => void = () => {}
    fetchSimulado.mockImplementationOnce(errorDeRed)
    const pagina = montarConConectores(PaginaGestion)
    await flushPromises()
    fetchSimulado.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolver = resolve
        }),
    )

    const boton = pagina.get('[data-prueba="volver-a-comprobar"]')
    await boton.trigger('click')
    expect(boton.attributes('aria-disabled')).toBe('true')
    await boton.trigger('click')
    expect(fetchSimulado).toHaveBeenCalledTimes(2)

    resolver(await respuestaCorrecta())
    await flushPromises()
    expect(pagina.get('[data-prueba="mensaje-salud"]').text()).toBe(MENSAJE_CORRECTO)
  })

  it.each([
    ['correcte', respuestaCorrecta, MENSAJE_CORRECTO, 'Correcte', 'Correcte'],
    [
      'degradat',
      respuestaDegradada,
      'Degradat: la base de dades no respon.',
      'Degradat',
      'No respon',
    ],
    ['sense connexió', errorDeRed, MENSAJE_SIN_CONEXION, 'Desconegut', 'Desconegut'],
  ])(
    "mostra l'estat %s amb els textos traduïts",
    async (_estado, respuesta, mensaje, aplicacion, baseDatos) => {
      fetchSimulado.mockImplementation(respuesta)

      const pagina = montarConConectores(PaginaGestion)
      await flushPromises()

      expect(pagina.get('[data-prueba="mensaje-salud"]').text()).toBe(mensaje)
      expect(pagina.get('[data-prueba="estado-aplicacion"]').text()).toBe(aplicacion)
      expect(pagina.get('[data-prueba="estado-base-datos"]').text()).toBe(baseDatos)
      expect(pagina.get('[data-prueba="volver-a-comprobar"]').attributes('aria-disabled')).toBe(
        'false',
      )
    },
  )

  it('torna a consultar el backend en prémer "Torna a comprovar"', async () => {
    fetchSimulado.mockImplementationOnce(errorDeRed)
    const pagina = montarConConectores(PaginaGestion)
    await flushPromises()
    expect(pagina.get('[data-prueba="mensaje-salud"]').text()).toBe(MENSAJE_SIN_CONEXION)

    await pagina.get('[data-prueba="volver-a-comprobar"]').trigger('click')
    expect(pagina.get('[data-prueba="mensaje-salud"]').text()).toBe(MENSAJE_COMPROBANDO)
    await flushPromises()

    expect(fetchSimulado).toHaveBeenCalledTimes(2)
    expect(pagina.get('[data-prueba="mensaje-salud"]').text()).toBe(MENSAJE_CORRECTO)
  })

  it('no consulta el backend periòdicament', async () => {
    vi.useFakeTimers()
    try {
      montarConConectores(PaginaGestion)
      await vi.advanceTimersByTimeAsync(10 * 60 * 1000)

      expect(fetchSimulado).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })
})
