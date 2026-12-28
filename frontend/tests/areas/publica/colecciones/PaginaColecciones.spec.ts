// Llista de col·leccions de l'arxiu: graella de targetes (portada, nom enllaçat
// i descripció), estats, ruta de migues, desplaçament diferit en tornar
// enrere, i accessos des de la cronologia i des de la fitxa d'un esdeveniment.
import { flushPromises, type DOMWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { RUTA_COLECCION, RUTA_COLECCIONES } from '@/areas/publica/nombresRutas'
import PaginaColecciones from '@/areas/publica/paginas/PaginaColecciones.vue'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'

import { montarAplicacion, montarConConectores } from '../../../utilidades/montar'
import { crearRepositorioFalso, crearRepositorioSinConexion } from '../../../utilidades/patrimonio'
import { COMPLETO, crearRepositorioFicha, SIN_DATOS } from '../fichaAcontecimiento/datos'
import {
  CARTEL_SIN_VERIFICAR,
  COMPLETA,
  crearRepositorioColecciones,
  crearRepositorioColeccionesRetenido,
  DATOS,
  FOTO_RECREACION,
  SOLO_ACONTECIMIENTOS,
  SOLO_MULTIMEDIA,
  VACIA,
} from './datos'

const PENDIENTE = 'Pendent de documentar'

/** Munta la llista de col·leccions i espera que hagi carregat. */
async function montarColecciones(
  repositorioPatrimonio: RepositorioPatrimonio = crearRepositorioColecciones(),
) {
  const pagina = montarConConectores(PaginaColecciones, { repositorioPatrimonio })
  await flushPromises()
  return pagina
}

/** Text d'un element amb els espais normalitzats. */
function texto(elemento: { text(): string } | Element): string {
  const crudo = elemento instanceof Element ? (elemento.textContent ?? '') : elemento.text()
  return crudo.replace(/\s+/g, ' ').trim()
}

/** Targeta d'una col·lecció pel seu nom. */
function tarjeta(contenedor: Pick<DOMWrapper<Element>, 'findAll'>, nombre: string) {
  const encontrada = contenedor
    .findAll('[data-prueba="tarjeta-coleccion"]')
    .find((candidata) => texto(candidata.get('h2')) === nombre)
  if (encontrada === undefined) throw new Error(`No hi ha cap targeta «${nombre}»`)
  return encontrada
}

describe('PaginaColecciones', () => {
  describe('contingut', () => {
    it('mostra un sol h1 i una targeta per col·lecció, en ordre, en una llista', async () => {
      const pagina = await montarColecciones()

      const titulos = pagina.findAll('h1')
      expect(titulos).toHaveLength(1)
      expect(texto(titulos[0]!)).toBe('Col·leccions')
      const lista = pagina.get('[data-prueba="colecciones-lista"]')
      expect(lista.element.tagName).toBe('UL')
      expect(lista.attributes('role')).toBe('list')
      expect(lista.findAll('[data-prueba="tarjeta-coleccion"] h2').map(texto)).toEqual(
        DATOS.colecciones!.map(({ nombre }) => nombre),
      )
      expect(texto(pagina.get('[data-prueba="colecciones-estado"]'))).toBe('')
    })

    it('cada nom enllaça a la pàgina de la col·lecció (targeta enllaçada)', async () => {
      const pagina = await montarColecciones()

      for (const coleccion of DATOS.colecciones!) {
        const enlace = tarjeta(pagina, coleccion.nombre).get(
          '[data-prueba="tarjeta-coleccion-enlace"]',
        )
        expect(enlace.element.parentElement?.tagName).toBe('H2')
        expect(texto(enlace)).toBe(coleccion.nombre)
        expect(enlace.attributes('href')).toBe(`/historia/colecciones/${coleccion.slug}`)
      }
    })

    it('mostra la descripció o, si no en té, «Pendent de documentar»', async () => {
      const pagina = await montarColecciones()

      expect(
        texto(
          tarjeta(pagina, COMPLETA.nombre).get('[data-prueba="tarjeta-coleccion-descripcion"]'),
        ),
      ).toBe(COMPLETA.descripcion)
      expect(
        texto(
          tarjeta(pagina, SOLO_ACONTECIMIENTOS.nombre).get(
            '[data-prueba="tarjeta-coleccion-descripcion"]',
          ),
        ),
      ).toBe(PENDIENTE)
    })

    it('la portada és el primer element de la col·lecció, amb el seu text alternatiu i l’autenticitat', async () => {
      const pagina = await montarColecciones()

      const completa = tarjeta(pagina, COMPLETA.nombre)
      const portada = completa.get('[data-prueba="tarjeta-coleccion-portada"]')
      expect(portada.attributes('src')).toBe(CARTEL_SIN_VERIFICAR.archivo.url)
      expect(portada.attributes('alt')).toBe(CARTEL_SIN_VERIFICAR.textoAlternativo)
      expect(portada.attributes('width')).toBe(String(CARTEL_SIN_VERIFICAR.archivo.ancho))
      expect(portada.attributes('height')).toBe(String(CARTEL_SIN_VERIFICAR.archivo.alto))
      expect(texto(completa)).toContain('Autenticitat sense verificar')
      expect(completa.classes()).not.toContain('tarjeta-coleccion--recreacion')
    })

    it('una portada recreada ho diu en text visible i amb el marc discontinu', async () => {
      const pagina = await montarColecciones()

      const recreada = tarjeta(pagina, SOLO_MULTIMEDIA.nombre)
      expect(recreada.get('img').attributes('alt')).toBe(FOTO_RECREACION.textoAlternativo)
      expect(texto(recreada)).toContain('Recreació artística')
      expect(texto(recreada)).not.toMatch(/autèntic/i)
      expect(recreada.classes()).toContain('tarjeta-coleccion--recreacion')
    })

    it('sense portada, mostra el marcador de posició decoratiu, sense etiqueta d’autenticitat', async () => {
      const pagina = await montarColecciones()

      const vacia = tarjeta(pagina, VACIA.nombre)
      expect(vacia.find('[data-prueba="tarjeta-coleccion-portada"]').exists()).toBe(false)
      const marcador = vacia.get('[data-prueba="tarjeta-coleccion-marcador"] img')
      expect(marcador.attributes('alt')).toBe('')
      expect(vacia.find('[data-prueba="etiqueta-autenticidad"]').exists()).toBe(false)
    })

    it('no mostra cap comptador', async () => {
      const pagina = await montarColecciones()

      for (const tarjetaColeccion of pagina.findAll('[data-prueba="tarjeta-coleccion"]')) {
        expect(texto(tarjetaColeccion)).not.toMatch(/\d+ (esdeveniment|element|fotografi)/)
      }
    })
  })

  describe('ruta de migues', () => {
    it('mostra «Inici › La nostra història › Col·leccions», amb l’últim com a pàgina actual', async () => {
      const pagina = await montarColecciones()

      const migas = pagina.get('[data-prueba="ruta-migas"]')
      const elementos = migas.findAll('[data-prueba="ruta-migas-elemento"]').map((elemento) => ({
        texto: texto(elemento),
        href: elemento.find('a').exists() ? elemento.get('a').attributes('href') : null,
      }))
      expect(elementos).toEqual([
        { texto: 'Inici', href: '/' },
        { texto: 'La nostra història', href: '/historia' },
        { texto: 'Col·leccions', href: null },
      ])
      expect(texto(migas.get('[aria-current="page"]'))).toBe('Col·leccions')
    })
  })

  describe('estats', () => {
    it('mentre carrega, ho diu la regió d’estat', async () => {
      const pagina = montarConConectores(PaginaColecciones, {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })

      const estado = pagina.get('[data-prueba="colecciones-estado"]')
      expect(estado.attributes('role')).toBe('status')
      expect(estado.attributes('aria-live')).toBe('polite')
      expect(texto(estado)).toBe('Carregant les col·leccions…')
      await flushPromises()
      expect(texto(pagina.get('[data-prueba="colecciones-estado"]'))).toBe('')
    })

    it('sense cap col·lecció, ho diu i no mostra cap llista', async () => {
      const pagina = await montarColecciones(crearRepositorioFalso())

      expect(texto(pagina.get('[data-prueba="colecciones-estado"]'))).toBe(
        "Encara no hi ha cap col·lecció a l'arxiu.",
      )
      expect(pagina.find('[data-prueba="colecciones-lista"]').exists()).toBe(false)
    })

    it('sense connexió, ho diu i permet tornar-ho a provar; amb dades, el focus va a l’h1', async () => {
      const sinConexion = crearRepositorioSinConexion()
      const conDatos = crearRepositorioColecciones()
      let conectado = false
      const repositorio: RepositorioPatrimonio = {
        ...sinConexion,
        listarColecciones: () =>
          conectado ? conDatos.listarColecciones() : sinConexion.listarColecciones(),
      }
      const { envoltorio } = await montarAplicacion('/historia/colecciones', {
        repositorioPatrimonio: repositorio,
      })

      expect(texto(envoltorio.get('[data-prueba="colecciones-estado"]'))).toBe(
        "No s'han pogut carregar les col·leccions. Torna-ho a provar d'aquí a una estona.",
      )
      expect(envoltorio.find('[data-prueba="colecciones-lista"]').exists()).toBe(false)
      const boton = envoltorio.get('[data-prueba="colecciones-reintentar"]')
      expect(texto(boton)).toBe('Torna-ho a provar')

      conectado = true
      await boton.trigger('click')
      await flushPromises()

      expect(envoltorio.find('[data-prueba="colecciones-lista"]').exists()).toBe(true)
      expect(envoltorio.find('[data-prueba="colecciones-reintentar"]').exists()).toBe(false)
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
    })

    it('mentre es torna a provar, el botó porta aria-disabled i la regió diu que carrega', async () => {
      const sinConexion = crearRepositorioSinConexion()
      const { repositorio: retenido, retener, liberar } = crearRepositorioColeccionesRetenido()
      let conectado = false
      const repositorio: RepositorioPatrimonio = {
        ...sinConexion,
        listarColecciones: () =>
          conectado ? retenido.listarColecciones() : sinConexion.listarColecciones(),
      }
      const { envoltorio } = await montarAplicacion('/historia/colecciones', {
        repositorioPatrimonio: repositorio,
      })
      const boton = envoltorio.get('[data-prueba="colecciones-reintentar"]')
      expect(boton.attributes('aria-disabled')).toBeUndefined()

      conectado = true
      retener(true)
      await boton.trigger('click')
      await flushPromises()

      expect(
        envoltorio.get('[data-prueba="colecciones-reintentar"]').attributes('aria-disabled'),
      ).toBe('true')
      expect(texto(envoltorio.get('[data-prueba="colecciones-estado"]'))).toBe(
        'Carregant les col·leccions…',
      )

      retener(false)
      liberar()
      await flushPromises()
      expect(envoltorio.find('[data-prueba="colecciones-reintentar"]').exists()).toBe(false)
      expect(envoltorio.find('[data-prueba="colecciones-lista"]').exists()).toBe(true)
    })
  })

  describe('navegació', () => {
    it('una targeta porta a la col·lecció, i en tornar enrere el desplaçament espera les targetes', async () => {
      const { repositorio, retener, liberar } = crearRepositorioColeccionesRetenido()
      const { envoltorio, enrutador } = await montarAplicacion('/historia/colecciones', {
        repositorioPatrimonio: repositorio,
      })

      await tarjeta(envoltorio, COMPLETA.nombre)
        .get('[data-prueba="tarjeta-coleccion-enlace"]')
        .trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCION))
      await vi.waitFor(() => expect(texto(envoltorio.get('main h1'))).toBe(COMPLETA.nombre))

      const listaPresente: boolean[] = []
      const desplazamiento = vi.mocked(window.scrollTo)
      desplazamiento.mockImplementation(() => {
        listaPresente.push(document.querySelector('[data-prueba="colecciones-lista"]') !== null)
      })
      desplazamiento.mockClear()
      retener(true)
      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCIONES))
      await flushPromises()
      expect(desplazamiento).not.toHaveBeenCalled()

      retener(false)
      liberar()
      await vi.waitFor(() => expect(desplazamiento).toHaveBeenCalledTimes(1))
      expect(listaPresente).toEqual([true])
    })
  })

  describe('accessos', () => {
    it('la cronologia enllaça a les col·leccions («Explora les col·leccions»)', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/historia', {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })

      const enlace = envoltorio.get('[data-prueba="cronologia-colecciones"]')
      expect(texto(enlace)).toBe('Explora les col·leccions')
      expect(enlace.attributes('href')).toBe('/historia/colecciones')
      // És a la capçalera de la cronologia, després de l'`h1`.
      const titulo = envoltorio.get('main h1')
      expect(
        titulo.element.compareDocumentPosition(enlace.element) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()

      await enlace.trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCIONES))
      await flushPromises()
      expect(texto(envoltorio.get('main h1'))).toBe('Col·leccions')
      // La llista de col·leccions és dins de «La nostra història».
      expect(envoltorio.get('[data-prueba="enlace-historia"]').attributes('aria-current')).toBe(
        'true',
      )
    })

    it('la fitxa d’un esdeveniment enllaça a totes les col·leccions', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      const seccion = envoltorio.get('[data-prueba="ficha-colecciones"]')
      const enlace = seccion.get('[data-prueba="ficha-todas-colecciones"]')
      expect(texto(enlace)).toBe('Totes les col·leccions')
      expect(enlace.attributes('href')).toBe('/historia/colecciones')

      await enlace.trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCIONES))
    })

    it('la fitxa d’un esdeveniment sense col·leccions també hi enllaça', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${SIN_DATOS.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      const seccion = envoltorio.get('[data-prueba="ficha-colecciones"]')
      expect(texto(seccion)).toContain(
        'Aquest esdeveniment encara no forma part de cap col·lecció.',
      )
      expect(seccion.get('[data-prueba="ficha-todas-colecciones"]').attributes('href')).toBe(
        '/historia/colecciones',
      )
    })
  })
})
