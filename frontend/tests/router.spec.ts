import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, type RouteLocationNormalized } from 'vue-router'

import PaginaEstilo from '@/areas/gestion/paginas/PaginaEstilo.vue'
import PaginaGestion from '@/areas/gestion/paginas/PaginaGestion.vue'
import MaquetacionPublica from '@/areas/publica/componentes/MaquetacionPublica.vue'
import {
  RUTA_COLECCION,
  RUTA_COLECCIONES,
  RUTA_FICHA_ACONTECIMIENTO,
} from '@/areas/publica/nombresRutas'
import PaginaColeccion from '@/areas/publica/paginas/PaginaColeccion.vue'
import PaginaColecciones from '@/areas/publica/paginas/PaginaColecciones.vue'
import PaginaCronologia from '@/areas/publica/paginas/PaginaCronologia.vue'
import PaginaEnConstruccion from '@/areas/publica/paginas/PaginaEnConstruccion.vue'
import PaginaFichaAcontecimiento from '@/areas/publica/paginas/PaginaFichaAcontecimiento.vue'
import PaginaInicio from '@/areas/publica/paginas/PaginaInicio.vue'
import PaginaNoEncontrada from '@/areas/publica/paginas/PaginaNoEncontrada.vue'
import PaginaSocios from '@/areas/socios/paginas/PaginaSocios.vue'
import { VARIABLE_ALTO_CABECERA_FIJA } from '@/compartido/accesibilidad/cabeceraFija'
import { TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO } from '@/compartido/accesibilidad/desplazamientoDiferido'
import { comportamientoDesplazamiento, crearEnrutador, sincronizarTituloDocumento } from '@/router'
import { crearI18nEstricto } from './utilidades/montar'

describe('enrutador', () => {
  // En navegar, l'enrutador aplica el `scrollBehavior` amb `window.scrollTo`,
  // que jsdom no implementa.
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    ['/', 'inicio', PaginaInicio],
    ['/historia', 'historia', PaginaCronologia],
    // Les rutes estàtiques de les col·leccions guanyen `historia/:slug`.
    ['/historia/colecciones', RUTA_COLECCIONES, PaginaColecciones],
    ['/historia/colecciones/qualsevol', RUTA_COLECCION, PaginaColeccion],
    ['/historia/qualsevol-slug', RUTA_FICHA_ACONTECIMIENTO, PaginaFichaAcontecimiento],
    ['/historia/colecciones/a/b', 'no-encontrada', PaginaNoEncontrada],
    ['/historia/a/b', 'no-encontrada', PaginaNoEncontrada],
    ['/actividades', 'actividades', PaginaEnConstruccion],
    ['/hazte-socio', 'hazte-socio', PaginaEnConstruccion],
    ['/actualidad', 'actualidad', PaginaEnConstruccion],
    ['/comparte-recuerdos', 'comparte-recuerdos', PaginaEnConstruccion],
    ['/socios', 'socios', PaginaSocios],
    ['/gestion', 'gestion', PaginaGestion],
    ['/gestion/estilo', 'gestion-estilo', PaginaEstilo],
    ['/no-existeix', 'no-encontrada', PaginaNoEncontrada],
    ['/socios/no-existeix', 'no-encontrada', PaginaNoEncontrada],
  ])('resol %s a la ruta %s amb càrrega diferida', async (ruta, nombre, pagina) => {
    const enrutador = crearEnrutador(createMemoryHistory())

    // Abans de navegar, el component de la ruta és una funció que l'importa
    // a demanda (lazy loading), no el component ja carregat.
    const componenteDiferido = enrutador.resolve(ruta).matched.at(-1)?.components?.default
    expect(componenteDiferido).toBeTypeOf('function')
    expect(componenteDiferido).not.toBe(pagina)

    await enrutador.push(ruta)

    const activa = enrutador.currentRoute.value
    expect(activa.name).toBe(nombre)
    // En navegar, l'enrutador resol la importació i la pàgina és la que toca.
    const componente = activa.matched.at(-1)?.components?.default
    expect(componente).toBe(pagina)
  })

  it.each([
    '/',
    '/historia',
    '/actividades',
    '/hazte-socio',
    '/actualidad',
    '/comparte-recuerdos',
    '/historia/qualsevol-slug',
    '/historia/colecciones',
    '/historia/colecciones/qualsevol',
    '/no-existeix',
  ])('mostra %s dins de la maquetació pública', async (ruta) => {
    const enrutador = crearEnrutador(createMemoryHistory())

    await enrutador.push(ruta)

    const activa = enrutador.currentRoute.value
    expect(activa.matched).toHaveLength(2)
    expect(activa.matched[0]?.components?.default).toBe(MaquetacionPublica)
    expect(activa.meta.maquetacionPropia).toBe(true)
  })

  it.each(['/socios', '/gestion', '/gestion/estilo'])(
    'deixa %s fora de la maquetació pública',
    async (ruta) => {
      const enrutador = crearEnrutador(createMemoryHistory())

      await enrutador.push(ruta)

      const activa = enrutador.currentRoute.value
      expect(activa.matched).toHaveLength(1)
      expect(activa.meta.maquetacionPropia).toBeUndefined()
    },
  )

  it('la fitxa rep el slug com a prop i té títol dinàmic, amb un títol genèric', () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    const ruta = enrutador.resolve('/historia/fita-de-mostra')

    expect(ruta.params.slug).toBe('fita-de-mostra')
    expect(ruta.matched.at(-1)?.props.default).toBe(true)
    expect(ruta.meta.tituloDinamico).toBe(true)
    expect(ruta.meta.claveTitulo).toBe('publica.fichaAcontecimiento.titulo')
  })

  it('la pàgina d’una col·lecció rep el slug com a prop i té títol dinàmic i desplaçament diferit', () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    const ruta = enrutador.resolve('/historia/colecciones/coleccio-de-mostra')

    expect(ruta.name).toBe(RUTA_COLECCION)
    expect(ruta.params.slug).toBe('coleccio-de-mostra')
    expect(ruta.matched.at(-1)?.props.default).toBe(true)
    expect(ruta.meta.tituloDinamico).toBe(true)
    expect(ruta.meta.desplazamientoDiferido).toBe(true)
    expect(ruta.meta.claveTitulo).toBe('publica.coleccion.titulo')
  })

  it('la llista de col·leccions té un títol fix i desplaçament diferit', () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    const ruta = enrutador.resolve('/historia/colecciones')

    expect(ruta.name).toBe(RUTA_COLECCIONES)
    expect(ruta.meta.claveTitulo).toBe('publica.colecciones.titulo')
    expect(ruta.meta.desplazamientoDiferido).toBe(true)
  })

  it('les altres rutes no tenen títol dinàmic', () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    for (const adreca of [
      '/',
      '/historia',
      '/historia/colecciones',
      '/socios',
      '/gestion',
      '/no-existeix',
    ]) {
      expect(enrutador.resolve(adreca).meta.tituloDinamico, adreca).toBeUndefined()
    }
  })

  it('posa el títol traduït de la pàgina a la pestanya del navegador', async () => {
    const i18n = crearI18nEstricto()
    const enrutador = crearEnrutador(createMemoryHistory())
    sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

    await enrutador.push('/socios')
    expect(document.title).toBe("Àrea de socis · Moto Club l'Ametlla")

    await enrutador.push('/historia')
    expect(document.title).toBe("La nostra història · Moto Club l'Ametlla")

    // Títol dinàmic: el genèric fins que la pàgina notifica el seu.
    await enrutador.push('/historia/fita-de-mostra')
    expect(document.title).toBe("Fitxa d'esdeveniment · Moto Club l'Ametlla")
  })

  it('posa només el nom del club si la ruta no té clau de títol', async () => {
    const i18n = crearI18nEstricto()
    const enrutador = crearEnrutador(createMemoryHistory())
    enrutador.addRoute({ path: '/sense-titol', component: PaginaInicio })
    sincronizarTituloDocumento(enrutador, (clave) => i18n.global.t(clave))

    await enrutador.push('/sense-titol')

    expect(document.title).toBe("Moto Club l'Ametlla")
  })
})

describe("base de les adreces de l'enrutador", () => {
  // L'historial per defecte llegeix `import.meta.env.BASE_URL` en cada crida a
  // `crearEnrutador()` (argument per defecte), i per això es pot simular.
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('per defecte, les adreces parteixen de /', () => {
    const enrutador = crearEnrutador()

    expect(enrutador.resolve('/historia').href).toBe('/historia')
  })

  it('a la previsualització, les adreces porten la base de GitHub Pages', () => {
    vi.stubEnv('BASE_URL', '/motoclub-ametlla/')
    const enrutador = crearEnrutador()

    expect(enrutador.resolve('/historia').href).toBe('/motoclub-ametlla/historia')
  })
})

describe('comportamientoDesplazamiento', () => {
  const enrutador = crearEnrutador(createMemoryHistory())
  const ruta = (adreca: string) => enrutador.resolve(adreca) as RouteLocationNormalized

  it('torna a la posició desada en anar enrere o endavant', () => {
    const posicion = { left: 0, top: 640 }

    expect(comportamientoDesplazamiento(ruta('/historia#x'), ruta('/'), posicion)).toBe(posicion)
  })

  it("va a l'ancoratge si l'adreça en porta", () => {
    expect(comportamientoDesplazamiento(ruta('/historia#inicis'), ruta('/'), null)).toEqual({
      el: '#inicis',
      top: 0,
    })
  })

  it("deixa l'ancoratge just per sota de la capçalera fixa", () => {
    document.documentElement.style.setProperty(VARIABLE_ALTO_CABECERA_FIJA, '72px')
    try {
      expect(comportamientoDesplazamiento(ruta('/historia#inicis'), ruta('/'), null)).toEqual({
        el: '#inicis',
        top: 72,
      })
    } finally {
      document.documentElement.style.removeProperty(VARIABLE_ALTO_CABECERA_FIJA)
    }
  })

  it('va a dalt de tot en la resta de casos', () => {
    expect(comportamientoDesplazamiento(ruta('/historia'), ruta('/'), null)).toEqual({ top: 0 })
  })

  it('a les rutes amb conservarDesplazamientoEnConsulta, no es mou si només canvia la consulta', () => {
    const conservar = crearEnrutador(createMemoryHistory())
    conservar.addRoute({
      path: '/consulta',
      component: PaginaInicio,
      meta: { conservarDesplazamientoEnConsulta: true },
    })
    const resolver = (adreca: string) => conservar.resolve(adreca) as RouteLocationNormalized

    // Mateix camí, només canvia la consulta: no es desplaça.
    expect(
      comportamientoDesplazamiento(resolver('/consulta?a=2'), resolver('/consulta?a=1'), null),
    ).toBe(false)
    // Un ancoratge o una posició desada continuen manant.
    expect(
      comportamientoDesplazamiento(resolver('/consulta?a=2#x'), resolver('/consulta'), null),
    ).toEqual({ el: '#x', top: 0 })
    const posicion = { left: 0, top: 320 }
    expect(
      comportamientoDesplazamiento(resolver('/consulta?a=2'), resolver('/consulta'), posicion),
    ).toBe(posicion)
    // Des d'una altra pàgina, a dalt de tot.
    expect(comportamientoDesplazamiento(resolver('/consulta?a=2'), resolver('/'), null)).toEqual({
      top: 0,
    })
  })

  it('sense conservarDesplazamientoEnConsulta, un canvi de consulta va a dalt de tot', () => {
    expect(comportamientoDesplazamiento(ruta('/socios?a=2'), ruta('/socios?a=1'), null)).toEqual({
      top: 0,
    })
  })
})

describe("scrollBehavior de l'enrutador", () => {
  const historia = (enrutador: ReturnType<typeof crearEnrutador>, adreca: string) =>
    enrutador.resolve(adreca) as RouteLocationNormalized

  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['/', '/socios', null],
    ['/historia/una-fita', '/', null],
    ['/socios#seccio', '/', null],
    ['/gestion', '/socios', { left: 0, top: 480 }],
  ])(
    'les rutes sense desplazamientoDiferido (%s) es desplacen de seguida, com comportamientoDesplazamiento',
    (destino, origen, posicion) => {
      const enrutador = crearEnrutador(createMemoryHistory())
      const desplazar = enrutador.options.scrollBehavior!
      const a = historia(enrutador, destino)
      const de = historia(enrutador, origen)

      const resultado = desplazar(a, de, posicion)

      expect(resultado).not.toBeInstanceOf(Promise)
      expect(resultado).toEqual(comportamientoDesplazamiento(a, de, posicion))
    },
  )

  it('la cronologia té desplaçament diferit i conserva la posició en canviar la consulta', () => {
    const enrutador = crearEnrutador(createMemoryHistory())
    const meta = enrutador.resolve('/historia?decada=1980').meta

    expect(meta.desplazamientoDiferido).toBe(true)
    expect(meta.conservarDesplazamientoEnConsulta).toBe(true)
    for (const adreca of ['/', '/historia/una-fita', '/socios', '/gestion', '/no-existeix']) {
      expect(enrutador.resolve(adreca).meta.desplazamientoDiferido, adreca).toBeUndefined()
      expect(
        enrutador.resolve(adreca).meta.conservarDesplazamientoEnConsulta,
        adreca,
      ).toBeUndefined()
    }
  })

  it('una ruta amb desplazamientoDiferido sense avís de la pàgina es desplaça passat el temps màxim', async () => {
    vi.useFakeTimers()
    const enrutador = crearEnrutador(createMemoryHistory())
    const desplazar = enrutador.options.scrollBehavior!
    const posicion = { left: 0, top: 640 }
    let resuelto: unknown = 'pendent'

    const resultado = desplazar(
      historia(enrutador, '/historia'),
      historia(enrutador, '/historia/una-fita'),
      posicion,
    )
    expect(resultado).toBeInstanceOf(Promise)
    void (resultado as Promise<unknown>).then((valor) => {
      resuelto = valor
    })

    await vi.advanceTimersByTimeAsync(TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO - 1)
    expect(resuelto).toBe('pendent')
    await vi.advanceTimersByTimeAsync(1)
    expect(resuelto).toBe(posicion)
  })
})
