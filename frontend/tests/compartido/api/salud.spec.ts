import { afterEach, describe, expect, it, vi } from 'vitest'

import { TIEMPO_ESPERA_POR_DEFECTO_MS } from '@/compartido/api/cliente'
import { consultarSalud, TIEMPO_ESPERA_SALUD_MS } from '@/compartido/api/salud'

/** Crea una resposta HTTP amb cos JSON. */
function respuestaJson(cuerpo: unknown, estadoHttp: number) {
  return new Response(JSON.stringify(cuerpo), {
    status: estadoHttp,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Substitueix `fetch` per una simulació que fa el que indica `implementacion`. */
function simularFetch(implementacion: (url: string, opciones: RequestInit) => Promise<Response>) {
  const fetchSimulado = vi.fn(implementacion)
  vi.stubGlobal('fetch', fetchSimulado)
  return fetchSimulado
}

describe('consultarSalud', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("consulta GET /api/salud amb temps d'espera", async () => {
    const fetchSimulado = simularFetch(async () =>
      respuestaJson({ estado: 'correcto', base_datos: 'correcto' }, 200),
    )

    await consultarSalud()

    expect(fetchSimulado).toHaveBeenCalledOnce()
    const [url, opciones] = fetchSimulado.mock.calls[0]!
    expect(url).toBe('/api/salud')
    expect(opciones.method).toBe('GET')
    expect(opciones.signal).toBeInstanceOf(AbortSignal)
  })

  it("espera més que el temps d'espera per defecte del client (15 s)", async () => {
    simularFetch(async () => respuestaJson({ estado: 'correcto', base_datos: 'correcto' }, 200))
    const espiaTimeout = vi.spyOn(AbortSignal, 'timeout')

    try {
      await consultarSalud()

      expect(TIEMPO_ESPERA_SALUD_MS).toBe(15000)
      expect(TIEMPO_ESPERA_SALUD_MS).not.toBe(TIEMPO_ESPERA_POR_DEFECTO_MS)
      expect(espiaTimeout).toHaveBeenCalledExactlyOnceWith(TIEMPO_ESPERA_SALUD_MS)
    } finally {
      espiaTimeout.mockRestore()
    }
  })

  it('retorna correcte amb un 200 i la base de dades correcta', async () => {
    simularFetch(async () => respuestaJson({ estado: 'correcto', base_datos: 'correcto' }, 200))

    expect(await consultarSalud()).toEqual({
      tipo: 'respuesta',
      estado: 'correcto',
      baseDatos: 'correcto',
    })
  })

  it('retorna degradat amb un 503 i llegeix el cos', async () => {
    simularFetch(async () => respuestaJson({ estado: 'degradado', base_datos: 'error' }, 503))

    expect(await consultarSalud()).toEqual({
      tipo: 'respuesta',
      estado: 'degradado',
      baseDatos: 'error',
    })
  })

  it('retorna sense connexió si hi ha un error de xarxa', async () => {
    simularFetch(async () => {
      throw new TypeError('Failed to fetch')
    })

    expect(await consultarSalud()).toEqual({ tipo: 'sinConexion' })
  })

  it("retorna sense connexió si s'exhaureix el temps d'espera", async () => {
    simularFetch(async () => {
      throw new DOMException('Temps exhaurit', 'TimeoutError')
    })

    expect(await consultarSalud()).toEqual({ tipo: 'sinConexion' })
  })

  it('retorna sense connexió amb un 502 del proxy (cos que no és JSON)', async () => {
    simularFetch(async () => new Response('Bad Gateway', { status: 502 }))

    expect(await consultarSalud()).toEqual({ tipo: 'sinConexion' })
  })

  it('retorna sense connexió amb un 504 del proxy sense cos', async () => {
    simularFetch(async () => new Response(null, { status: 504 }))

    expect(await consultarSalud()).toEqual({ tipo: 'sinConexion' })
  })

  it.each([
    ['valors desconeguts', { estado: 'perfecte', base_datos: 'correcto' }, 200],
    ['camps absents', { estado: 'correcto' }, 200],
    ['cos que no és un objecte', 'correcto', 200],
    ['cos nul', null, 200],
    ['combinació incoherent amb el codi HTTP', { estado: 'correcto', base_datos: 'correcto' }, 503],
    ['codi HTTP inesperat', { estado: 'correcto', base_datos: 'correcto' }, 500],
  ])('retorna sense connexió amb un cos invàlid: %s', async (_descripcion, cuerpo, estadoHttp) => {
    simularFetch(async () => respuestaJson(cuerpo, estadoHttp))

    expect(await consultarSalud()).toEqual({ tipo: 'sinConexion' })
  })
})
