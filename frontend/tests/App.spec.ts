// Ajudes globals a la navegació (les tres àrees): enllaç de salt, contingut
// principal, focus al títol i anunci en canviar de pàgina.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { montarAplicacion, navegar } from './utilidades/montar'

/** Elements que es poden enfocar amb el tabulador, en ordre del document. */
const SELECTOR_ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

describe('App: accessibilitat de la navegació', () => {
  // La pàgina de gestió consulta la salut del backend: aquí no importa la
  // resposta, només que no surti cap petició real.
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 503 })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each(['/', '/socios', '/gestion', '/no-existeix'])(
    "a %s, l'enllaç de salt és el primer element enfocable",
    async (ruta) => {
      const { envoltorio } = await montarAplicacion(ruta)

      const primero = envoltorio.element.ownerDocument.querySelector(SELECTOR_ENFOCABLES)

      expect(primero?.getAttribute('data-prueba')).toBe('enlace-salto')
      expect(primero?.textContent?.trim()).toBe('Salta al contingut')
    },
  )

  it("l'enllaç de salt porta el focus al contingut principal sense canviar l'adreça", async () => {
    const { envoltorio, enrutador } = await montarAplicacion('/historia')

    await envoltorio.get('[data-prueba="enlace-salto"]').trigger('click')

    expect(document.activeElement?.tagName).toBe('MAIN')
    expect(document.activeElement?.id).toBe('contenido-principal')
    expect(enrutador.currentRoute.value.fullPath).toBe('/historia')
  })

  it.each(['/', '/socios', '/gestion', '/gestion/estilo', '/no-existeix'])(
    'a %s hi ha un sol contingut principal amb un títol h1',
    async (ruta) => {
      const { envoltorio } = await montarAplicacion(ruta)

      const principales = envoltorio.findAll('main')
      expect(principales).toHaveLength(1)
      expect(principales[0]!.attributes('id')).toBe('contenido-principal')
      expect(principales[0]!.findAll('h1')).toHaveLength(1)
    },
  )

  it('no mou el focus ni anuncia res a la càrrega inicial', async () => {
    const { envoltorio } = await montarAplicacion('/historia')

    expect(document.activeElement).toBe(document.body)
    expect(envoltorio.get('[data-prueba="anuncio-navegacion"]').text()).toBe('')
  })

  // L'anunci fa servir el títol de la ruta (`meta.claveTitulo`); el focus va a
  // l'`h1` de la pàgina, que a l'inici és el de la portada.
  it.each([
    ['/', '/historia', 'La nostra història', 'La nostra història'],
    ['/historia', '/socios', 'Àrea de socis', 'Àrea de socis'],
    ['/socios', '/gestion', 'Gestió interna', 'Gestió interna'],
    ['/gestion', '/', 'Inici', '50 anys de passió per la moto'],
    ['/', '/no-existeix', 'Pàgina no trobada', 'Pàgina no trobada'],
  ])(
    'en anar de %s a %s, enfoca el títol i anuncia la pàgina nova',
    async (origen, destino, titulo, textoH1) => {
      const { envoltorio, enrutador } = await montarAplicacion(origen)

      await navegar(enrutador, destino)

      const enfocado = document.activeElement as HTMLElement
      expect(enfocado.tagName).toBe('H1')
      expect(enfocado.textContent?.replace(/\s+/g, ' ').trim()).toBe(textoH1)
      expect(enfocado.getAttribute('tabindex')).toBe('-1')
      expect(enfocado.closest('main')?.id).toBe('contenido-principal')

      const anuncio = envoltorio.get('[data-prueba="anuncio-navegacion"]')
      expect(anuncio.attributes('role')).toBe('status')
      expect(anuncio.attributes('aria-live')).toBe('polite')
      expect(anuncio.text()).toBe(`Pàgina carregada: ${titulo}`)
    },
  )

  it("no mou el focus si només canvia l'ancoratge de la mateixa pàgina", async () => {
    const { enrutador } = await montarAplicacion('/historia')

    await navegar(enrutador, '/historia#seccio')

    expect(document.activeElement).toBe(document.body)
  })
})
