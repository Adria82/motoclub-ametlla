// Avís global de prototip de la compilació de previsualització (GitHub Pages).
// Es munta l'aplicació sencera perquè l'avís el posa `App.vue`.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MODO_PREVISUALIZACION } from '@/compartido/entorno'
import { montarAplicacion } from '../../utilidades/montar'

const SELECTOR_AVISO = '[data-prueba="aviso-previsualizacion"]'

/** Elements que es poden enfocar amb el tabulador, en ordre del document. */
const SELECTOR_ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

const RUTAS = ['/', '/historia', '/socios', '/gestion', '/gestion/estilo', '/no-existeix']

describe('AvisoPrevisualizacion', () => {
  const fetchSimulado = vi.fn(async () => new Response('{}', { status: 503 }))

  beforeEach(() => {
    fetchSimulado.mockClear()
    vi.stubGlobal('fetch', fetchSimulado)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it.each(RUTAS)('fora de la previsualització, a %s no hi és', async (ruta) => {
    const { envoltorio } = await montarAplicacion(ruta)

    expect(envoltorio.find(SELECTOR_AVISO).exists()).toBe(false)
  })

  describe('a la previsualització', () => {
    beforeEach(() => {
      vi.stubEnv('MODE', MODO_PREVISUALIZACION)
    })

    it.each(RUTAS)(
      "a %s es mostra, fora del contingut principal, i no fa cap petició a l'API",
      async (ruta) => {
        const { envoltorio } = await montarAplicacion(ruta)

        const aviso = envoltorio.get(SELECTOR_AVISO)
        expect(aviso.element.tagName).toBe('ASIDE')
        expect(aviso.attributes('aria-label')).toBe('Avís de prototip')
        expect(aviso.attributes()).not.toHaveProperty('aria-live')
        expect(aviso.text().replace(/\s+/g, ' ')).toBe(
          'Prototip amb dades de demostració: els textos, les persones i les imatges són inventats o il·lustratius.',
        )
        expect(aviso.element.closest('main')).toBeNull()
        expect(fetchSimulado).not.toHaveBeenCalled()
      },
    )

    it.each(RUTAS)(
      "a %s, l'enllaç de salt continua sent el primer element enfocable",
      async (ruta) => {
        const { envoltorio } = await montarAplicacion(ruta)

        const primero = envoltorio.element.ownerDocument.querySelector(SELECTOR_ENFOCABLES)
        expect(primero?.getAttribute('data-prueba')).toBe('enlace-salto')
        expect(envoltorio.get(SELECTOR_AVISO).find(SELECTOR_ENFOCABLES).exists()).toBe(false)
      },
    )

    it('va abans de la capçalera pública', async () => {
      const { envoltorio } = await montarAplicacion('/')

      const aviso = envoltorio.get(SELECTOR_AVISO).element
      const cabecera = envoltorio.get('header').element
      expect(
        aviso.compareDocumentPosition(cabecera) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('fa servir els tokens de color del tema', async () => {
      const { envoltorio } = await montarAplicacion('/')

      const aviso = envoltorio.get(SELECTOR_AVISO)
      expect(aviso.classes()).toContain('bg-crema-club')
      expect(aviso.get('strong').classes()).toContain('bg-rojo-club')
    })
  })
})
