// Pàgina d'una col·lecció de l'arxiu: contingut, esdeveniments en ordre
// cronològic enllaçats a la fitxa, galeria i visor en l'ordre de la col·lecció,
// col·lecció sense contingut, ruta de migues, títol dinàmic, no trobat, sense
// connexió (i reintent), respostes tardanes i desplaçament diferit (en tornar
// enrere des d'una fitxa i en una navegació a la mateixa col·lecció).
import { flushPromises, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { RUTA_COLECCION } from '@/areas/publica/nombresRutas'
import PaginaColeccion from '@/areas/publica/paginas/PaginaColeccion.vue'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'

import { montarAplicacion, montarConConectores, navegar } from '../../../utilidades/montar'
import { crearRepositorioSinConexion } from '../../../utilidades/patrimonio'
import {
  ACONTECIMIENTO_1970,
  ACONTECIMIENTO_1979,
  ACONTECIMIENTO_1985,
  CARTEL_SIN_VERIFICAR,
  COMPLETA,
  crearRepositorioColecciones,
  crearRepositorioColeccionesRetenido,
  DATOS,
  FOTO_AUTENTICA,
  FOTO_RECREACION,
  SOLO_ACONTECIMIENTOS,
  SOLO_MULTIMEDIA,
  VACIA,
} from './datos'

const PENDIENTE = 'Pendent de documentar'
const NOMBRE_APLICACION = "Moto Club l'Ametlla"

/** Munta la pàgina d'una col·lecció i espera que hagi carregat. */
async function montarColeccion(
  slug: string,
  repositorioPatrimonio: RepositorioPatrimonio = crearRepositorioColecciones(),
) {
  const pagina = montarConConectores(PaginaColeccion, {
    props: { slug },
    repositorioPatrimonio,
  })
  await flushPromises()
  return pagina
}

/** Text d'un element amb els espais normalitzats. */
function texto(elemento: { text(): string } | Element): string {
  const crudo = elemento instanceof Element ? (elemento.textContent ?? '') : elemento.text()
  return crudo.replace(/\s+/g, ' ').trim()
}

/** Títols de les targetes d'esdeveniment, en ordre. */
function titulosAcontecimientos(contenedor: Pick<DOMWrapper<Element>, 'findAll'>): string[] {
  return contenedor.findAll('[data-prueba="tarjeta-acontecimiento"] h3').map(texto)
}

/** Títols de les targetes multimèdia, en ordre. */
function titulosMultimedia(contenedor: Pick<DOMWrapper<Element>, 'findAll'>): string[] {
  return contenedor
    .findAll('[data-prueba="tarjeta-multimedia"]')
    .map((tarjeta) => texto(tarjeta.get('figcaption p')))
}

/** Elements de la ruta de migues (text i, si n'és, l'adreça de l'enllaç). */
function elementosMigas(contenedor: Pick<DOMWrapper<Element>, 'findAll'>) {
  return contenedor.findAll('[data-prueba="ruta-migas-elemento"]').map((elemento) => ({
    texto: texto(elemento),
    href: elemento.find('a').exists() ? elemento.get('a').attributes('href') : null,
  }))
}

/** Visor obert (Vuetify el porta fora de la pàgina). */
function visorAbierto(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-prueba="visor-multimedia"].v-overlay--active')
}

describe('PaginaColeccion', () => {
  describe('contingut', () => {
    it('mostra un sol h1 amb el nom i la descripció', async () => {
      const pagina = await montarColeccion(COMPLETA.slug)

      const titulos = pagina.findAll('h1')
      expect(titulos).toHaveLength(1)
      expect(texto(titulos[0]!)).toBe(COMPLETA.nombre)
      expect(texto(pagina.get('[data-prueba="coleccion-descripcion"]'))).toBe(COMPLETA.descripcion)
      expect(pagina.find('[data-prueba="coleccion-sin-contenido"]').exists()).toBe(false)
    })

    it('una col·lecció sense descripció diu «Pendent de documentar»', async () => {
      const pagina = await montarColeccion(SOLO_ACONTECIMIENTOS.slug)

      expect(texto(pagina.get('[data-prueba="coleccion-descripcion"]'))).toBe(PENDIENTE)
    })

    it('mostra els esdeveniments en ordre cronològic, enllaçats a la seva fitxa', async () => {
      const pagina = await montarColeccion(COMPLETA.slug)

      const seccion = pagina.get('[data-prueba="coleccion-acontecimientos"]')
      expect(texto(seccion.get('h2'))).toBe('Esdeveniments')
      expect(seccion.get('ul').attributes('role')).toBe('list')
      expect(titulosAcontecimientos(seccion)).toEqual([
        ACONTECIMIENTO_1970.titulo,
        ACONTECIMIENTO_1979.titulo,
        ACONTECIMIENTO_1985.titulo,
      ])
      const enlaces = seccion.findAll('[data-prueba="tarjeta-acontecimiento-enlace"]')
      expect(enlaces.map((enlace) => enlace.attributes('href'))).toEqual([
        `/historia/${ACONTECIMIENTO_1970.slug}`,
        `/historia/${ACONTECIMIENTO_1979.slug}`,
        `/historia/${ACONTECIMIENTO_1985.slug}`,
      ])
    })

    it('mostra una sola galeria amb els elements en l’ordre de la col·lecció', async () => {
      const pagina = await montarColeccion(COMPLETA.slug)

      const seccion = pagina.get('[data-prueba="coleccion-multimedia"]')
      expect(texto(seccion.get('h2'))).toBe('Fotografies i documents')
      expect(seccion.findAll('ul')).toHaveLength(1)
      expect(titulosMultimedia(seccion)).toEqual([
        CARTEL_SIN_VERIFICAR.titulo,
        FOTO_RECREACION.titulo,
        FOTO_AUTENTICA.titulo,
      ])
      // Una recreació continua dient-ho a la galeria de la col·lecció.
      const recreacion = seccion
        .findAll('[data-prueba="tarjeta-multimedia"]')
        .find((tarjeta) => tarjeta.text().includes(FOTO_RECREACION.titulo))!
      expect(texto(recreacion)).toContain('Recreació artística')
      expect(recreacion.classes()).toContain('tarjeta-multimedia--recreacion')
    })

    it('una secció buida no es mostra', async () => {
      const soloAcontecimientos = await montarColeccion(SOLO_ACONTECIMIENTOS.slug)
      expect(soloAcontecimientos.find('[data-prueba="coleccion-acontecimientos"]').exists()).toBe(
        true,
      )
      expect(soloAcontecimientos.find('[data-prueba="coleccion-multimedia"]').exists()).toBe(false)
      expect(soloAcontecimientos.find('[data-prueba="coleccion-sin-contenido"]').exists()).toBe(
        false,
      )

      const soloMultimedia = await montarColeccion(SOLO_MULTIMEDIA.slug)
      expect(soloMultimedia.find('[data-prueba="coleccion-acontecimientos"]').exists()).toBe(false)
      expect(soloMultimedia.find('[data-prueba="coleccion-multimedia"]').exists()).toBe(true)
      expect(soloMultimedia.find('[data-prueba="coleccion-sin-contenido"]').exists()).toBe(false)
    })

    it('una col·lecció sense contingut ho diu amb un missatge editorial, no «pendent de documentar»', async () => {
      const pagina = await montarColeccion(VACIA.slug)

      expect(texto(pagina.get('[data-prueba="coleccion-sin-contenido"]'))).toBe(
        'Aquesta col·lecció encara no té contingut.',
      )
      expect(pagina.find('[data-prueba="coleccion-acontecimientos"]').exists()).toBe(false)
      expect(pagina.find('[data-prueba="coleccion-multimedia"]').exists()).toBe(false)
      expect(texto(pagina.get('[data-prueba="coleccion"]'))).not.toContain(PENDIENTE)
    })

    it('cap paràgraf ni element de llista de la col·lecció no és buit', async () => {
      for (const { slug } of DATOS.colecciones!) {
        const pagina = await montarColeccion(slug)
        const elementos = pagina.findAll(
          '[data-prueba="coleccion"] p, [data-prueba="coleccion"] li',
        )
        expect(elementos.length).toBeGreaterThan(0)
        for (const elemento of elementos) {
          expect(texto(elemento), `${slug}: ${elemento.html()}`).not.toBe('')
        }
      }
    })
  })

  describe('un esdeveniment a dues col·leccions', () => {
    it('apareix a totes dues pàgines, i és la mateixa entitat (la pertinença només és a la col·lecció)', async () => {
      // Les dades no el dupliquen: hi ha un sol esdeveniment amb aquest
      // identificador, i són les col·leccions les que el referencien.
      expect(DATOS.acontecimientos!.filter(({ id }) => id === ACONTECIMIENTO_1985.id)).toHaveLength(
        1,
      )
      expect(
        DATOS.colecciones!.filter(({ acontecimientoIds }) =>
          acontecimientoIds.includes(ACONTECIMIENTO_1985.id),
        ),
      ).toHaveLength(2)
      expect(ACONTECIMIENTO_1985).not.toHaveProperty('coleccionIds')

      const repositorio = crearRepositorioColecciones()
      for (const coleccion of [COMPLETA, SOLO_ACONTECIMIENTOS]) {
        const resultado = await repositorio.obtenerColeccion(coleccion.slug)
        expect(resultado.tipo).toBe('respuesta')
        if (resultado.tipo !== 'respuesta') continue
        const encontrados = resultado.datos.acontecimientos.filter(
          ({ slug }) => slug === ACONTECIMIENTO_1985.slug,
        )
        expect(encontrados.map(({ id }) => id)).toEqual([ACONTECIMIENTO_1985.id])

        const pagina = await montarColeccion(coleccion.slug, repositorio)
        const enlaces = pagina
          .findAll('[data-prueba="tarjeta-acontecimiento-enlace"]')
          .filter((enlace) => texto(enlace) === ACONTECIMIENTO_1985.titulo)
        expect(enlaces, coleccion.slug).toHaveLength(1)
        expect(enlaces[0]!.attributes('href')).toBe(`/historia/${ACONTECIMIENTO_1985.slug}`)
      }
    })
  })

  describe('visor de la galeria', () => {
    // Vegeu `PiePublico.spec.ts`: jsdom no defineix `visualViewport`.
    beforeAll(() => {
      vi.stubGlobal('visualViewport', null)
    })
    afterAll(() => {
      vi.unstubAllGlobals()
    })

    function tituloVisor(): string {
      const visor = visorAbierto()!
      return texto(document.getElementById(visor.getAttribute('aria-labelledby')!)!)
    }

    function posicion(): string {
      return texto(visorAbierto()!.querySelector('[data-prueba="visor-posicion"]')!)
    }

    async function pulsar(tecla: string) {
      const tarjetaVisor = visorAbierto()!.querySelector('.visor-multimedia')!
      tarjetaVisor.dispatchEvent(new KeyboardEvent('keydown', { key: tecla, bubbles: true }))
      await flushPromises()
    }

    it('no es munta fins que no s’obre; recorre la galeria en l’ordre de la col·lecció i torna el focus', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/colecciones/${COMPLETA.slug}`, {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })
      expect(envoltorio.findComponent({ name: 'VDialog' }).exists()).toBe(false)

      const boton = envoltorio
        .findAll('[data-prueba="tarjeta-multimedia"]')
        .find((tarjeta) => tarjeta.text().includes(FOTO_RECREACION.titulo))!
        .get('button')
      await boton.trigger('click')
      await flushPromises()
      expect(tituloVisor()).toBe(FOTO_RECREACION.titulo)
      expect(posicion()).toBe('2 de 3')
      ;(boton.element as HTMLElement).blur()

      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(FOTO_AUTENTICA.titulo)
      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(CARTEL_SIN_VERIFICAR.titulo)
      expect(posicion()).toBe('1 de 3')

      visorAbierto()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await flushPromises()
      expect(visorAbierto()).toBeNull()
      envoltorio.findComponent({ name: 'VDialog' }).vm.$emit('afterLeave')
      await flushPromises()
      expect(document.activeElement).toBe(boton.element)
    })
  })

  describe('ruta de migues', () => {
    it('mostra «Inici › La nostra història › Col·leccions › <nom>», amb l’últim com a pàgina actual', async () => {
      const pagina = await montarColeccion(COMPLETA.slug)

      const migas = pagina.get('[data-prueba="ruta-migas"]')
      expect(elementosMigas(migas)).toEqual([
        { texto: 'Inici', href: '/' },
        { texto: 'La nostra història', href: '/historia' },
        { texto: 'Col·leccions', href: '/historia/colecciones' },
        { texto: COMPLETA.nombre, href: null },
      ])
      expect(texto(migas.get('[aria-current="page"]'))).toBe(COMPLETA.nombre)
      // La ruta va abans de l'únic `h1`.
      const titulo = pagina.get('h1')
      expect(
        migas.element.compareDocumentPosition(titulo.element) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('mentre carrega i sense connexió, l’últim element és el títol genèric', async () => {
      const carregant = montarConConectores(PaginaColeccion, {
        props: { slug: COMPLETA.slug },
        repositorioPatrimonio: crearRepositorioColecciones(),
      })
      expect(elementosMigas(carregant).map((elemento) => elemento.texto)).toEqual([
        'Inici',
        'La nostra història',
        'Col·leccions',
        'Col·lecció',
      ])
      await flushPromises()

      const sinConexion = await montarColeccion(COMPLETA.slug, crearRepositorioSinConexion())
      expect(elementosMigas(sinConexion).at(-1)).toEqual({ texto: 'Col·lecció', href: null })
    })

    it('a no trobat no es mostra', async () => {
      const pagina = await montarColeccion('no-existeix')

      expect(texto(pagina.get('h1'))).toBe('Pàgina no trobada')
      expect(pagina.find('[data-prueba="ruta-migas"]').exists()).toBe(false)
    })
  })

  describe('navegació amb les fitxes', () => {
    /** Obre la fitxa d'un esdeveniment des de la seva targeta i espera que carregui. */
    async function abrirFicha(envoltorio: VueWrapper, titulo: string) {
      const enlace = envoltorio
        .findAll('[data-prueba="tarjeta-acontecimiento-enlace"]')
        .find((candidato) => texto(candidato) === titulo)!
      await enlace.trigger('click')
      await vi.waitFor(() => expect(envoltorio.find('[data-prueba="ficha"]').exists()).toBe(true))
      await flushPromises()
    }

    it('la fitxa oberta des d’una col·lecció conserva les seves migues, i el botó enrere torna a la col·lecció', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(
        `/historia/colecciones/${COMPLETA.slug}`,
        { repositorioPatrimonio: crearRepositorioColecciones() },
      )

      await abrirFicha(envoltorio, ACONTECIMIENTO_1979.titulo)

      expect(enrutador.currentRoute.value.path).toBe(`/historia/${ACONTECIMIENTO_1979.slug}`)
      expect(elementosMigas(envoltorio.get('[data-prueba="ruta-migas"]'))).toEqual([
        { texto: 'Inici', href: '/' },
        {
          texto: 'La nostra història',
          href: `/historia?decada=1970#acontecimiento-${ACONTECIMIENTO_1979.slug}`,
        },
        { texto: ACONTECIMIENTO_1979.titulo, href: null },
      ])

      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCION))
      await vi.waitFor(() => expect(texto(envoltorio.get('main h1'))).toBe(COMPLETA.nombre))
    })

    it('en tornar enrere des d’una fitxa, el desplaçament espera que la col·lecció estigui pintada', async () => {
      const { repositorio, retener, liberar } = crearRepositorioColeccionesRetenido()
      const { envoltorio, enrutador } = await montarAplicacion(
        `/historia/colecciones/${COMPLETA.slug}`,
        { repositorioPatrimonio: repositorio },
      )
      await abrirFicha(envoltorio, ACONTECIMIENTO_1985.titulo)

      const contenidoPresente: boolean[] = []
      const desplazamiento = vi.mocked(window.scrollTo)
      desplazamiento.mockImplementation(() => {
        contenidoPresente.push(document.querySelector('[data-prueba="coleccion"]') !== null)
      })
      desplazamiento.mockClear()
      retener(true)
      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCION))
      await flushPromises()
      expect(desplazamiento).not.toHaveBeenCalled()

      retener(false)
      liberar()
      await vi.waitFor(() => expect(desplazamiento).toHaveBeenCalledTimes(1))
      expect(contenidoPresente).toEqual([true])
    })
  })

  describe('títol de la pàgina', () => {
    it('posa el nom de la col·lecció a la pestanya', async () => {
      document.title = ''
      await montarAplicacion(`/historia/colecciones/${COMPLETA.slug}`, {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })

      expect(document.title).toBe(`${COMPLETA.nombre} · ${NOMBRE_APLICACION}`)
    })

    it('en navegar-hi, anuncia el nom i enfoca l’h1 quan la col·lecció ha carregat', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/', {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })

      await navegar(enrutador, `/historia/colecciones/${COMPLETA.slug}`)
      await vi.waitFor(() => expect(texto(envoltorio.get('main h1'))).toBe(COMPLETA.nombre))
      await flushPromises()

      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
      expect(texto(document.querySelector('[data-prueba="anuncio-navegacion"]')!)).toBe(
        `Pàgina carregada: ${COMPLETA.nombre}`,
      )
    })

    it('en passar d’una col·lecció a una altra, torna a carregar i en posa el nom', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(
        `/historia/colecciones/${COMPLETA.slug}`,
        { repositorioPatrimonio: crearRepositorioColecciones() },
      )

      await navegar(enrutador, `/historia/colecciones/${VACIA.slug}`)

      expect(texto(envoltorio.get('main h1'))).toBe(VACIA.nombre)
      expect(document.title).toBe(`${VACIA.nombre} · ${NOMBRE_APLICACION}`)
    })
  })

  describe('no trobat', () => {
    it('una col·lecció inexistent mostra la pàgina no trobada sense canviar l’adreça', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(
        '/historia/colecciones/no-existeix',
        { repositorioPatrimonio: crearRepositorioColecciones() },
      )

      const titulos = envoltorio.findAll('main h1')
      expect(titulos).toHaveLength(1)
      expect(texto(titulos[0]!)).toBe('Pàgina no trobada')
      expect(enrutador.currentRoute.value.path).toBe('/historia/colecciones/no-existeix')
      expect(enrutador.currentRoute.value.name).toBe(RUTA_COLECCION)
      expect(envoltorio.find('[data-prueba="coleccion"]').exists()).toBe(false)
      expect(document.title).toBe(`Pàgina no trobada · ${NOMBRE_APLICACION}`)
    })

    it.each(['No-Valid', 'amb%20espai', 'accent-%C3%A0', 'guio--doble'])(
      'un slug amb format invàlid (%s) és no trobat sense consultar el repositori',
      async (segmento) => {
        const repositorio = crearRepositorioColecciones()
        const consulta = vi.spyOn(repositorio, 'obtenerColeccion')

        const { envoltorio } = await montarAplicacion(`/historia/colecciones/${segmento}`, {
          repositorioPatrimonio: repositorio,
        })

        expect(texto(envoltorio.get('main h1'))).toBe('Pàgina no trobada')
        expect(consulta).not.toHaveBeenCalled()
      },
    )
  })

  describe('sense connexió', () => {
    it('mentre carrega, ho diu la regió d’estat, i la buida quan hi ha dades', async () => {
      const pagina = montarConConectores(PaginaColeccion, {
        props: { slug: COMPLETA.slug },
        repositorioPatrimonio: crearRepositorioColecciones(),
      })

      const estado = pagina.get('[data-prueba="coleccion-estado"]')
      expect(estado.attributes('role')).toBe('status')
      expect(estado.attributes('aria-live')).toBe('polite')
      expect(texto(estado)).toBe('Carregant la col·lecció…')
      expect(texto(pagina.get('h1'))).toBe('Col·lecció')
      await flushPromises()
      expect(texto(pagina.get('[data-prueba="coleccion-estado"]'))).toBe('')
      expect(pagina.findAll('h1')).toHaveLength(1)
    })

    it('mostra el missatge i el botó de tornar-ho a provar; amb dades, el focus va a l’h1', async () => {
      const sinConexion = crearRepositorioSinConexion()
      const conDatos = crearRepositorioColecciones()
      let conectado = false
      const repositorio: RepositorioPatrimonio = {
        ...sinConexion,
        obtenerColeccion: (slug) =>
          conectado ? conDatos.obtenerColeccion(slug) : sinConexion.obtenerColeccion(slug),
      }
      const { envoltorio } = await montarAplicacion(`/historia/colecciones/${COMPLETA.slug}`, {
        repositorioPatrimonio: repositorio,
      })

      expect(texto(envoltorio.get('[data-prueba="coleccion-estado"]'))).toBe(
        "No s'ha pogut carregar la col·lecció. Torna-ho a provar d'aquí a una estona.",
      )
      expect(texto(envoltorio.get('main h1'))).toBe('Col·lecció')
      const boton = envoltorio.get('[data-prueba="coleccion-reintentar"]')
      expect(texto(boton)).toBe('Torna-ho a provar')

      conectado = true
      await boton.trigger('click')
      await flushPromises()

      expect(texto(envoltorio.get('main h1'))).toBe(COMPLETA.nombre)
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
    })

    it('mentre es torna a provar, el botó porta aria-disabled i la regió diu que carrega', async () => {
      const sinConexion = crearRepositorioSinConexion()
      const { repositorio: retenido, retener, liberar } = crearRepositorioColeccionesRetenido()
      let conectado = false
      const repositorio: RepositorioPatrimonio = {
        ...sinConexion,
        obtenerColeccion: (slug) =>
          conectado ? retenido.obtenerColeccion(slug) : sinConexion.obtenerColeccion(slug),
      }
      const { envoltorio } = await montarAplicacion(`/historia/colecciones/${COMPLETA.slug}`, {
        repositorioPatrimonio: repositorio,
      })
      const boton = envoltorio.get('[data-prueba="coleccion-reintentar"]')
      expect(boton.attributes('aria-disabled')).toBeUndefined()

      conectado = true
      retener(true)
      await boton.trigger('click')
      await flushPromises()

      expect(
        envoltorio.get('[data-prueba="coleccion-reintentar"]').attributes('aria-disabled'),
      ).toBe('true')
      expect(texto(envoltorio.get('[data-prueba="coleccion-estado"]'))).toBe(
        'Carregant la col·lecció…',
      )

      retener(false)
      liberar()
      await flushPromises()
      expect(envoltorio.find('[data-prueba="coleccion-reintentar"]').exists()).toBe(false)
      expect(texto(envoltorio.get('main h1'))).toBe(COMPLETA.nombre)
    })
  })

  describe('respostes tardanes', () => {
    it('en passar d’una col·lecció a una altra, la resposta tardana de l’anterior s’ignora', async () => {
      const { repositorio, retener, liberar } = crearRepositorioColeccionesRetenido()
      const { envoltorio, enrutador } = await montarAplicacion(
        `/historia/colecciones/${COMPLETA.slug}`,
        { repositorioPatrimonio: repositorio },
      )

      // La consulta de la col·lecció A queda retinguda; la de la B respon de seguida.
      retener(true)
      await navegar(enrutador, `/historia/colecciones/${SOLO_MULTIMEDIA.slug}`)
      retener(false)
      await navegar(enrutador, `/historia/colecciones/${VACIA.slug}`)
      expect(texto(envoltorio.get('main h1'))).toBe(VACIA.nombre)

      liberar()
      await flushPromises()

      expect(texto(envoltorio.get('main h1'))).toBe(VACIA.nombre)
      expect(document.title).toBe(`${VACIA.nombre} · ${NOMBRE_APLICACION}`)
      expect(elementosMigas(envoltorio.get('[data-prueba="ruta-migas"]')).at(-1)).toEqual({
        texto: VACIA.nombre,
        href: null,
      })
    })
  })

  describe('navegació a la mateixa col·lecció', () => {
    it('si només canvia la consulta, el desplaçament no espera el temps màxim', async () => {
      const { enrutador } = await montarAplicacion(`/historia/colecciones/${COMPLETA.slug}`, {
        repositorioPatrimonio: crearRepositorioColecciones(),
      })
      const desplazamiento = vi.mocked(window.scrollTo)
      desplazamiento.mockClear()

      // Sense l'avís de la pàgina, l'enrutador esperaria 1,5 s per desplaçar-se.
      await navegar(enrutador, `/historia/colecciones/${COMPLETA.slug}?vista=1`)

      expect(enrutador.currentRoute.value.query).toEqual({ vista: '1' })
      expect(desplazamiento).toHaveBeenCalledTimes(1)
    })
  })
})
