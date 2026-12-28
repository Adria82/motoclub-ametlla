import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { MODO_PREVISUALIZACION as MODO_VITE } from '../../configuracion/previsualizacion'
import { esPrevisualizacion, MODO_PREVISUALIZACION } from '@/compartido/entorno'

describe('entorn de compilació', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('fora de la previsualització, no ho és', () => {
    expect(esPrevisualizacion()).toBe(false)
  })

  it('en el mode de previsualització, ho és', () => {
    vi.stubEnv('MODE', MODO_PREVISUALIZACION)

    expect(esPrevisualizacion()).toBe(true)
  })

  it('el mode coincideix amb el del connector de Vite i amb el dels scripts de package.json', () => {
    const paquete = JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../../package.json'), 'utf-8'),
    ) as { scripts: Record<string, string> }

    expect(MODO_PREVISUALIZACION).toBe(MODO_VITE)
    expect(paquete.scripts['build:previsualizacion']).toContain(
      `vite build --mode ${MODO_PREVISUALIZACION}`,
    )
    expect(paquete.scripts['preview:previsualizacion']).toBe(
      `vite preview --mode ${MODO_PREVISUALIZACION}`,
    )
  })
})
