// Maquetació de la web pública: capçalera, navegació, contingut principal i
// peu, muntada dins de l'aplicació sencera.
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { cargarDatosDemo } from '@/areas/publica/patrimonio/demo/repositorioDemo'
import { TRAZO_MENU } from '@/compartido/tema/mascaras'
import { CLAVE_PREFERENCIA_TEMA } from '@/compartido/tema/preferencia'
import type { NombreTema } from '@/compartido/tema/temas'
import { montarAplicacion, navegar } from '../../utilidades/montar'

/** Entrades de la navegació: ruta, nom de la ruta i text. */
const ENTRADAS = [
  ['/', 'inicio', 'Inici'],
  ['/historia', 'historia', 'La nostra història'],
  ['/actividades', 'actividades', 'Activitats'],
  ['/hazte-socio', 'hazte-socio', 'Fes-te soci'],
  ['/actualidad', 'actualidad', 'Actualitat'],
] as const

/**
 * Comprova que la capçalera i el peu segueixen el tema global: cap
 * `v-theme-provider` propi (el tema que els aplica és el de l'aplicació) i la
 * textura del tema indicat, també al panell desplegable del menú.
 */
function esperarTemaMaquetacion(envoltorio: VueWrapper, tema: NombreTema) {
  const textura = tema === 'papel' ? 'textura-papel' : 'textura-grafito'
  const texturaContraria = tema === 'papel' ? 'textura-grafito' : 'textura-papel'
  for (const selector of ['header', 'footer']) {
    const elemento = envoltorio.get(selector)
    const ambitoTema = elemento.element.closest('[class*="v-theme--"]')
    expect(ambitoTema?.classList.contains('v-application'), selector).toBe(true)
    expect(ambitoTema?.classList.contains(`v-theme--${tema}`), selector).toBe(true)
    expect(elemento.classes(), selector).toContain(textura)
    expect(elemento.classes(), selector).not.toContain(texturaContraria)
    // Fons del marc (`marco`): beix envellit amb `papel`; amb `carbon`, igual
    // que el fons del contingut (ho comprova `temas.spec.ts`).
    expect(elemento.classes(), selector).toContain('bg-marco')
  }
  // El contingut no porta el fons del marc.
  const principal = envoltorio.get('main')
  expect(principal.classes()).not.toContain('bg-marco')
  expect(principal.element.closest('.bg-marco')).toBeNull()
  // El panell desplegable del menú també té el fons del marc i la textura del tema.
  const idPanel = envoltorio.get('[data-prueba="boton-menu"]').attributes('aria-controls')!
  const panel = envoltorio.get(`#${idPanel}`)
  expect(panel.classes()).toContain('bg-marco')
  expect(panel.classes()).toContain(textura)
  expect(panel.classes()).not.toContain(texturaContraria)
}

describe('MaquetacionPublica', () => {
  it('té les fites header, nav (amb nom), main i footer', async () => {
    const { envoltorio } = await montarAplicacion('/')

    expect(envoltorio.findAll('header')).toHaveLength(1)
    expect(envoltorio.findAll('footer')).toHaveLength(1)
    expect(envoltorio.findAll('main')).toHaveLength(1)
    const navegaciones = envoltorio.findAll('nav')
    expect(navegaciones).toHaveLength(1)
    expect(navegaciones[0]!.attributes('aria-label')).toBe('Navegació principal')
    // La capçalera, el contingut i el peu són germans: cap no és dins d'un altre.
    expect(envoltorio.get('header').element.closest('main')).toBeNull()
    expect(envoltorio.get('footer').element.closest('main')).toBeNull()
  })

  it("mostra el logotip enllaçat a l'inici, «Des de 1975» i l'indicador d'idioma", async () => {
    const { envoltorio } = await montarAplicacion('/historia')
    const cabecera = envoltorio.get('header')

    const enlaceMarca = cabecera.get('[data-prueba="enlace-marca"]')
    expect(enlaceMarca.element.tagName).toBe('A')
    expect(enlaceMarca.attributes('href')).toBe('/')
    expect(enlaceMarca.attributes('aria-label')).toBe("Moto Club l'Ametlla: pàgina d'inici")
    expect(enlaceMarca.find('[data-prueba="logotipo-club"]').exists()).toBe(true)
    expect(cabecera.text()).toContain('Des de 1975')

    const idioma = cabecera.get('[data-prueba="indicador-idioma"]')
    expect(idioma.get('[aria-hidden="true"]').text()).toBe('CA')
    expect(idioma.get('.d-sr-only').text()).toBe('Idioma: català')
    // Només és indicatiu: no és cap control.
    expect(idioma.find('button, a, select').exists()).toBe(false)
  })

  it("enllaça a l'àrea de socis", async () => {
    const { envoltorio } = await montarAplicacion('/')

    const enlace = envoltorio.get('[data-prueba="enlace-socios"]')
    expect(enlace.element.tagName).toBe('A')
    expect(enlace.attributes('href')).toBe('/socios')
    expect(enlace.text()).toBe('Àrea de socis')
  })

  it('la navegació principal no enllaça a «Comparteix records»', async () => {
    const { envoltorio } = await montarAplicacion('/')

    expect(envoltorio.get('nav').find('a[href="/comparte-recuerdos"]').exists()).toBe(false)
  })

  it.each(ENTRADAS)(
    "l'entrada que porta a %s (%s) hi navega i queda marcada com a activa",
    async (ruta, nombre, texto) => {
      // Es parteix d'una altra pàgina perquè l'entrada no comenci activa.
      const { envoltorio, enrutador } = await montarAplicacion(ruta === '/' ? '/actualidad' : '/')
      const enlace = envoltorio.get(`[data-prueba="enlace-${nombre}"]`)
      expect(enlace.text()).toBe(texto)
      expect(enlace.attributes('href')).toBe(ruta)
      expect(enlace.attributes('aria-current')).toBeUndefined()

      await enlace.trigger('click')
      await flushPromises()

      expect(enrutador.currentRoute.value.name).toBe(nombre)
      // El títol de cada pàgina coincideix amb l'entrada, excepte a l'inici,
      // on l'`h1` és el de la portada.
      expect(envoltorio.get('main h1').text().replace(/\s+/g, ' ')).toBe(
        ruta === '/' ? '50 anys de passió per la moto' : texto,
      )
      const actual = envoltorio.get(`[data-prueba="enlace-${nombre}"]`)
      expect(actual.attributes('aria-current')).toBe('page')
      // Només una entrada és l'activa.
      expect(envoltorio.findAll('header nav [aria-current="page"]')).toHaveLength(1)
      // La brotxada decorativa va al text de l'entrada activa, i només a aquesta.
      const textoActual = actual.get('.cabecera-publica__texto-enlace')
      expect(textoActual.classes()).toContain(TRAZO_MENU.clase)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(1)
      // L'activa no porta la brotxada del ratolí (continua vermella); les
      // altres, sí: la mostren en passar-hi el ratolí o amb el focus.
      expect(textoActual.classes()).not.toContain(TRAZO_MENU.claseAlPasar)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.claseAlPasar}`)).toHaveLength(
        ENTRADAS.length - 1,
      )
      // Entrada per entrada: la brotxada vermella va al text si i només si
      // l'enllaç és l'actual; si no, hi va la del ratolí. (El botó «Àrea de
      // socis» també és un `a` de la `nav`, però no és una entrada del menú.)
      const enlaces = envoltorio.findAll('nav a.cabecera-publica__enlace')
      expect(enlaces).toHaveLength(ENTRADAS.length)
      for (const entrada of enlaces) {
        const clases = entrada.get('span').classes()
        const esActual = entrada.attributes('aria-current') === 'page'
        expect(clases.includes(TRAZO_MENU.clase), entrada.text()).toBe(esActual)
        expect(clases.includes(TRAZO_MENU.claseAlPasar), entrada.text()).toBe(!esActual)
      }
    },
  )

  it.each(ENTRADAS)(
    'a %s només l’entrada %s porta aria-current («Inici» no es marca per prefix)',
    async (ruta, nombre) => {
      const { envoltorio } = await montarAplicacion(ruta)

      const actuales = envoltorio.findAll('header nav [aria-current]')
      expect(actuales.map((actual) => actual.attributes('data-prueba'))).toEqual([
        `enlace-${nombre}`,
      ])
      expect(actuales[0]!.attributes('aria-current')).toBe('page')
    },
  )

  describe('secció activa', () => {
    // Fitxa d'un esdeveniment destacat de les dades de demostració.
    let FICHA: string
    beforeAll(async () => {
      const { acontecimientos } = await cargarDatosDemo()
      FICHA = `/historia/${acontecimientos.find(({ destacado }) => destacado === true)!.slug}`
    })

    it('a la fitxa d’un esdeveniment, «La nostra història» és la secció activa (aria-current="true")', async () => {
      const { envoltorio } = await montarAplicacion(FICHA)

      const historia = envoltorio.get('[data-prueba="enlace-historia"]')
      expect(historia.attributes('aria-current')).toBe('true')
      expect(historia.attributes('href')).toBe('/historia')
      // Cap altra entrada no és activa, tampoc «Inici».
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(1)
      expect(envoltorio.findAll('header nav [aria-current="page"]')).toHaveLength(0)
      // La mateixa brotxada que l'entrada de la pàgina actual, i només a aquesta.
      const textoHistoria = historia.get('.cabecera-publica__texto-enlace')
      expect(textoHistoria.classes()).toContain(TRAZO_MENU.clase)
      expect(textoHistoria.classes()).not.toContain(TRAZO_MENU.claseAlPasar)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(1)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.claseAlPasar}`)).toHaveLength(
        ENTRADAS.length - 1,
      )
    })

    it('en anar de la fitxa a la cronologia, «La nostra història» passa a aria-current="page"', async () => {
      const { envoltorio } = await montarAplicacion(FICHA)

      await envoltorio.get('[data-prueba="enlace-historia"]').trigger('click')
      await flushPromises()

      const historia = envoltorio.get('[data-prueba="enlace-historia"]')
      expect(historia.attributes('aria-current')).toBe('page')
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(1)
    })

    // TD-051: una pàgina de detall que mostra la pàgina no trobada dins de la
    // seva ruta (sense canviar l'adreça) tampoc no marca la secció.
    // Les dades de demostració es carreguen a demanda: cal esperar la resposta.
    async function esperarNoEncontrada(envoltorio: VueWrapper) {
      await vi.waitFor(() => expect(envoltorio.get('main h1').text()).toBe('Pàgina no trobada'))
      await flushPromises()
    }

    it.each([
      ['un esdeveniment inexistent', '/historia/no-existeix'],
      ['un slug d’esdeveniment invàlid', '/historia/No-Valid'],
      ['una col·lecció inexistent', '/historia/colecciones/no-existeix'],
      ['un slug de col·lecció invàlid', '/historia/colecciones/No-Valid'],
    ])('%s (%s) mostra la pàgina no trobada i no marca la secció', async (_cas, adreca) => {
      const { envoltorio, enrutador } = await montarAplicacion(adreca)

      expect(enrutador.currentRoute.value.path).toBe(adreca)
      expect(enrutador.currentRoute.value.name).not.toBe('no-encontrada')
      await esperarNoEncontrada(envoltorio)
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(0)
    })

    it('en anar d’una pàgina no trobada a una pàgina de la secció, la torna a marcar', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/historia/colecciones/no-existeix')
      await esperarNoEncontrada(envoltorio)
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)

      await navegar(enrutador, '/historia/colecciones')

      const historia = envoltorio.get('[data-prueba="enlace-historia"]')
      expect(historia.attributes('aria-current')).toBe('true')
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(1)

      // I tornar a la mateixa adreça no trobada la torna a desmarcar.
      await navegar(enrutador, '/historia/colecciones/no-existeix')
      await esperarNoEncontrada(envoltorio)
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)
    })

    it('d’una fitxa no trobada a una altra fitxa no trobada (mateix component), no marca la secció', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/historia/no-existeix')
      await esperarNoEncontrada(envoltorio)

      await navegar(enrutador, '/historia/tampoc-existeix')

      // Mentre consulta el repositori, la fitxa torna a l'estat carregant.
      await esperarNoEncontrada(envoltorio)
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)
    })

    it.each([
      ['un esdeveniment inexistent', '/historia/no-existeix'],
      ['una col·lecció inexistent', '/historia/colecciones/no-existeix'],
    ])(
      '%s: afegir-hi un ancoratge (mateixa ruta) continua sense marcar la secció',
      async (_cas, adreca) => {
        const { envoltorio, enrutador } = await montarAplicacion(adreca)
        await esperarNoEncontrada(envoltorio)

        await navegar(enrutador, `${adreca}#x`)

        expect(enrutador.currentRoute.value.fullPath).toBe(`${adreca}#x`)
        expect(envoltorio.get('main h1').text()).toBe('Pàgina no trobada')
        expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)
        expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(0)
      },
    )

    it('una adreça inexistent dins d’una secció (pàgina no trobada) no la marca', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/historia/no/existeix')

      expect(enrutador.currentRoute.value.name).toBe('no-encontrada')
      expect(envoltorio.findAll('header nav [aria-current]')).toHaveLength(0)
      expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(0)
    })
  })

  it('mostra la 404 dins de la maquetació pública, sense cap entrada activa', async () => {
    const { envoltorio } = await montarAplicacion('/no-existeix')

    expect(envoltorio.find('header').exists()).toBe(true)
    expect(envoltorio.find('footer').exists()).toBe(true)
    expect(envoltorio.get('main h1').text()).toBe('Pàgina no trobada')
    expect(envoltorio.findAll('header nav [aria-current="page"]')).toHaveLength(0)
    expect(envoltorio.findAll(`nav .${TRAZO_MENU.clase}`)).toHaveLength(0)
    expect(envoltorio.findAll(`nav .${TRAZO_MENU.claseAlPasar}`)).toHaveLength(ENTRADAS.length)
  })

  it.each(['/socios', '/gestion', '/gestion/estilo'])(
    'no mostra la maquetació pública a %s',
    async (ruta) => {
      const { envoltorio } = await montarAplicacion(ruta)

      expect(envoltorio.find('header').exists()).toBe(false)
      expect(envoltorio.find('nav').exists()).toBe(false)
      expect(envoltorio.find('footer').exists()).toBe(false)
      expect(envoltorio.find('main#contenido-principal').exists()).toBe(true)
    },
  )

  describe('menú per a mòbil', () => {
    it('el botó «Menú» obre i tanca el panell de la navegació', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const boton = envoltorio.get('[data-prueba="boton-menu"]')
      const idPanel = boton.attributes('aria-controls')!
      const panel = envoltorio.get(`#${idPanel}`)

      expect(boton.element.tagName).toBe('BUTTON')
      expect(boton.text()).toBe('Menú')
      expect(boton.element.closest('nav')).not.toBeNull()
      expect(panel.element.closest('nav')).not.toBeNull()
      expect(boton.attributes('aria-expanded')).toBe('false')

      await boton.trigger('click')
      expect(boton.attributes('aria-expanded')).toBe('true')
      expect(panel.classes()).toContain('cabecera-publica__menu--abierto')

      await boton.trigger('click')
      expect(boton.attributes('aria-expanded')).toBe('false')
      expect(panel.classes()).not.toContain('cabecera-publica__menu--abierto')
    })

    it('Escapada tanca el menú i torna el focus al botó', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const boton = envoltorio.get('[data-prueba="boton-menu"]')
      await boton.trigger('click')
      const enlace = envoltorio.get<HTMLElement>('[data-prueba="enlace-historia"]')
      enlace.element.focus()

      await enlace.trigger('keydown', { key: 'Escape' })

      expect(boton.attributes('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(boton.element)
    })

    it('el menú es tanca en canviar de pàgina', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const boton = envoltorio.get('[data-prueba="boton-menu"]')
      await boton.trigger('click')

      await envoltorio.get('[data-prueba="enlace-actividades"]').trigger('click')
      await flushPromises()

      expect(boton.attributes('aria-expanded')).toBe('false')
    })

    it('el menú es tanca, sense moure el focus, quan el focus surt de la navegació', async () => {
      // Una pàgina amb un enllaç al contingut des del primer moment.
      const { envoltorio } = await montarAplicacion('/actividades')
      const boton = envoltorio.get('[data-prueba="boton-menu"]')
      await boton.trigger('click')
      envoltorio.get<HTMLElement>('[data-prueba="enlace-actividades"]').element.focus()

      // Moure el focus dins de la navegació no el tanca.
      envoltorio.get<HTMLElement>('[data-prueba="enlace-socios"]').element.focus()
      await flushPromises()
      expect(boton.attributes('aria-expanded')).toBe('true')

      const enlaceContenido = envoltorio.get<HTMLElement>('main a')
      enlaceContenido.element.focus()
      await flushPromises()

      expect(boton.attributes('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(enlaceContenido.element)
    })
  })

  describe('commutador de tema', () => {
    afterEach(() => {
      localStorage.clear()
    })

    it('és a la capçalera, dins del panell de la navegació, al costat de l’idioma', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const conmutador = envoltorio.get('header [data-prueba="conmutador-tema"]')
      const idPanel = envoltorio.get('[data-prueba="boton-menu"]').attributes('aria-controls')!

      expect(conmutador.element.tagName).toBe('BUTTON')
      expect(conmutador.text()).toBe('Tema clar')
      expect(conmutador.attributes('aria-pressed')).toBeUndefined()
      expect(conmutador.element.closest(`#${idPanel}`)).not.toBeNull()
      expect(conmutador.element.nextElementSibling?.getAttribute('data-prueba')).toBe(
        'indicador-idioma',
      )
    })

    it('canvia el tema global i en desa la preferència; la capçalera i el peu el segueixen', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const aplicacion = envoltorio.get('.v-application')
      const conmutador = envoltorio.get('header [data-prueba="conmutador-tema"]')
      expect(aplicacion.classes()).toContain('v-theme--carbon')
      esperarTemaMaquetacion(envoltorio, 'carbon')

      await conmutador.trigger('click')
      await flushPromises()

      expect(aplicacion.classes()).toContain('v-theme--papel')
      expect(conmutador.text()).toBe('Tema fosc')
      expect(conmutador.attributes('aria-pressed')).toBeUndefined()
      expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('papel')
      esperarTemaMaquetacion(envoltorio, 'papel')

      await conmutador.trigger('click')
      await flushPromises()

      expect(aplicacion.classes()).toContain('v-theme--carbon')
      expect(conmutador.text()).toBe('Tema clar')
      expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('carbon')
      esperarTemaMaquetacion(envoltorio, 'carbon')
    })

    it('amb el tema inicial papel, la capçalera i el peu són clars i el botó diu "Tema fosc"', async () => {
      const { envoltorio } = await montarAplicacion('/', { temaInicial: 'papel' })

      expect(envoltorio.get('.v-application').classes()).toContain('v-theme--papel')
      esperarTemaMaquetacion(envoltorio, 'papel')
      expect(envoltorio.get('header [data-prueba="conmutador-tema"]').text()).toBe('Tema fosc')
    })
  })

  describe('peu', () => {
    it('mostra el contacte de demostració marcat amb [DEMO] i els logotips dels col·laboradors', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const pie = envoltorio.get('footer')

      expect(pie.get('[data-prueba="pie-correo"]').text()).toBe('[DEMO] contacte@example.org')
      // El detall dels logotips el comprova `PiePublico.spec.ts`.
      expect(pie.findAll('[data-prueba="pie-colaborador"] img')).toHaveLength(3)
      expect(pie.get('[data-prueba="pie-aviso-demo"]').text()).toMatch(/^\[DEMO\]/)
    })

    it('no conté cap telèfon ni cap correu fora d’example.org', async () => {
      const { envoltorio } = await montarAplicacion('/')
      const pie = envoltorio.get('footer')
      expect(pie.find('a[href^="tel:"]').exists()).toBe(false)
      expect(pie.find('a[href^="mailto:"]').exists()).toBe(false)
      // Es mira cada text per separat: `text()` del peu els enganxa.
      const textos = pie.findAll('p, li, span').map((elemento) => elemento.text())

      for (const texto of textos) {
        // Cap número de telèfon: més de 6 xifres seguides, ignorant espais,
        // punts, guions i el signe `+`.
        expect(texto.replace(/[\s.\-+]/g, '')).not.toMatch(/\d{7,}/)
        for (const correo of texto.match(/\S+@\S+/g) ?? []) {
          expect(correo).toMatch(/@example\.org$/)
        }
      }
    })
  })
})
