import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, type RouteLocationNormalized } from 'vue-router'

import PaginaEstilo from '@/areas/gestion/paginas/PaginaEstilo.vue'
import PaginaGestion from '@/areas/gestion/paginas/PaginaGestion.vue'
import MaquetacionPublica from '@/areas/publica/componentes/MaquetacionPublica.vue'
import PaginaEnConstruccion from '@/areas/publica/paginas/PaginaEnConstruccion.vue'
import PaginaFichaAcontecimiento from '@/areas/publica/paginas/PaginaFichaAcontecimiento.vue'
import PaginaInicio from '@/areas/publica/paginas/PaginaInicio.vue'
import PaginaNoEncontrada from '@/areas/publica/paginas/PaginaNoEncontrada.vue'
import PaginaSocios from '@/areas/socios/paginas/PaginaSocios.vue'
import { VARIABLE_ALTO_CABECERA_FIJA } from '@/compartido/accesibilidad/cabeceraFija'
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
    ['/historia', 'historia', PaginaEnConstruccion],
    ['/historia/qualsevol-slug', 'ficha-acontecimiento', PaginaFichaAcontecimiento],
    // Segment reservat: fins a #25 casa amb la fitxa, que el tracta com a no trobat.
    ['/historia/colecciones', 'ficha-acontecimiento', PaginaFichaAcontecimiento],
    ['/historia/colecciones/qualsevol', 'no-encontrada', PaginaNoEncontrada],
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

  it('les altres rutes no tenen títol dinàmic', () => {
    const enrutador = crearEnrutador(createMemoryHistory())

    for (const adreca of ['/', '/historia', '/socios', '/gestion', '/no-existeix']) {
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

  it('és el comportament de desplaçament de l’enrutador', () => {
    expect(enrutador.options.scrollBehavior).toBe(comportamientoDesplazamiento)
  })
})
