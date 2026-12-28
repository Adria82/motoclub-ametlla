// Connector de Vite de la compilació de previsualització. Es proven els seus
// ganxos directament, sense compilar: la compilació real la valida el CI
// (`npm run build:previsualizacion`).
import { describe, expect, it, vi } from 'vitest'
import type { ConfigEnv, Plugin } from 'vite'

import {
  BASE_PREVISUALIZACION,
  conectorPrevisualizacion,
  ETIQUETA_NOINDEX,
  FICHERO_NO_ENCONTRADO,
  MODO_PREVISUALIZACION,
} from '../../configuracion/previsualizacion'

/** Funció d'un ganxo de Vite, tant si és una funció com un objecte `{ handler }`. */
function funcionDeGancho(gancho: unknown): (...argumentos: unknown[]) => unknown {
  if (typeof gancho === 'function') {
    return gancho as (...argumentos: unknown[]) => unknown
  }
  return (gancho as { handler: (...argumentos: unknown[]) => unknown }).handler
}

/** Indica si el connector s'aplica a una ordre i un mode de Vite. */
function seAplica(conector: Plugin, entorno: ConfigEnv): boolean {
  const aplicar = conector.apply
  if (typeof aplicar !== 'function') {
    throw new Error("El connector ha de decidir si s'aplica segons el mode")
  }
  return aplicar({}, entorno)
}

/** Context mínim de Rollup per a `generateBundle`. */
function contextoPaquete() {
  return {
    emitFile: vi.fn(),
    error: vi.fn((mensaje: string) => {
      throw new Error(mensaje)
    }),
  }
}

describe('connector de previsualització', () => {
  it.each<[ConfigEnv, boolean]>([
    [{ command: 'build', mode: MODO_PREVISUALIZACION }, true],
    [{ command: 'serve', mode: MODO_PREVISUALIZACION, isPreview: true }, true],
    [{ command: 'build', mode: 'production' }, false],
    [{ command: 'serve', mode: 'development' }, false],
    [{ command: 'serve', mode: 'test' }, false],
  ])("amb %o, s'aplica: %s", (entorno, esperado) => {
    expect(seAplica(conectorPrevisualizacion(), entorno)).toBe(esperado)
  })

  it('posa la base de les adreces al camí del projecte a GitHub Pages', () => {
    const conector = conectorPrevisualizacion()

    expect(funcionDeGancho(conector.config)({}, {})).toEqual({ base: '/motoclub-ametlla/' })
    expect(BASE_PREVISUALIZACION).toBe('/motoclub-ametlla/')
  })

  it("afegeix el meta robots noindex al head de l'HTML", () => {
    const conector = conectorPrevisualizacion()

    expect(funcionDeGancho(conector.transformIndexHtml)('<html></html>', {})).toEqual([
      ETIQUETA_NOINDEX,
    ])
    expect(ETIQUETA_NOINDEX).toEqual({
      tag: 'meta',
      attrs: { name: 'robots', content: 'noindex' },
      injectTo: 'head',
    })
  })

  it("emet 404.html amb el mateix contingut que l'index.html final", () => {
    const conector = conectorPrevisualizacion()
    const contexto = contextoPaquete()
    const html = '<!doctype html><html><head></head><body></body></html>'
    const paquete = { 'index.html': { type: 'asset', fileName: 'index.html', source: html } }

    funcionDeGancho(conector.generateBundle).call(contexto, {}, paquete, false)

    expect(contexto.emitFile).toHaveBeenCalledExactlyOnceWith({
      type: 'asset',
      fileName: FICHERO_NO_ENCONTRADO,
      source: html,
    })
    expect(FICHERO_NO_ENCONTRADO).toBe('404.html')
  })

  it("falla la compilació si no troba l'index.html", () => {
    const conector = conectorPrevisualizacion()
    const contexto = contextoPaquete()

    expect(() => funcionDeGancho(conector.generateBundle).call(contexto, {}, {}, false)).toThrow(
      'index.html',
    )
    expect(contexto.emitFile).not.toHaveBeenCalled()
  })

  it("va després dels connectors de Vite, perquè l'index.html ja sigui el final", () => {
    const conector = conectorPrevisualizacion()

    expect(conector.enforce).toBe('post')
    expect(conector.generateBundle).toMatchObject({ order: 'post' })
  })
})
