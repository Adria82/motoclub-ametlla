// Cronologia de l'arxiu (`/historia`): dècades, anys i esdeveniments, filtres
// per tipus a l'adreça, normalització de consultes invàlides, estats,
// recuperació de l'estat en tornar de la fitxa (botó enrere amb desplaçament
// diferit i ruta de migues amb l'estat de l'historial) i animació.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { flushPromises, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'

import TextoFechaHistorica from '@/areas/publica/componentes/archivo/TextoFechaHistorica.vue'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import type { FechaHistorica } from '@/areas/publica/patrimonio/tipos'
import { crearI18nEstricto, montarAplicacion, navegar } from '../../../utilidades/montar'
import { crearRepositorioFalso, crearRepositorioSinConexion } from '../../../utilidades/patrimonio'
import {
  CONCENTRACION_1984,
  crearRepositorioCronologia,
  crearRepositorioCronologiaRetenido,
  FUNDACION,
  IMAGEN_AUTENTICA,
  IMAGEN_RECREACION,
  LOCAL_1988,
  SOPAR_1977,
  SOPAR_1992,
  TRIAL_1977,
  TRIAL_1984,
} from './datos'

const CARGANDO = 'Carregant la cronologia…'

/** Dades amb un sol esdeveniment (una fita), per al singular i els filtres sense resultats. */
const DATOS_UNO = { acontecimientos: [FUNDACION] }

/** Text d'un element amb els espais normalitzats. */
function texto(elemento: { text(): string } | Element): string {
  const crudo = elemento instanceof Element ? (elemento.textContent ?? '') : elemento.text()
  return crudo.replace(/\s+/g, ' ').trim()
}

function estado(envoltorio: VueWrapper): string {
  return texto(envoltorio.get('[data-prueba="cronologia-estado"]'))
}

/** Munta l'aplicació a una adreça de la cronologia i espera que hagi carregat. */
async function montarCronologia(
  ruta = '/historia',
  repositorioPatrimonio: RepositorioPatrimonio = crearRepositorioCronologia(),
) {
  const aplicacion = await montarAplicacion(ruta, { repositorioPatrimonio })
  await vi.waitFor(() => expect(estado(aplicacion.envoltorio)).not.toBe(CARGANDO))
  await flushPromises()
  return aplicacion
}

/** Espera que la cronologia hagi acabat de carregar després d'una navegació. */
async function esperarCarga(envoltorio: VueWrapper) {
  await flushPromises()
  await vi.waitFor(() => expect(estado(envoltorio)).not.toBe(CARGANDO))
  await flushPromises()
}

/** Títols de les targetes visibles, en ordre. */
function titulos(envoltorio: VueWrapper): string[] {
  return envoltorio.findAll('[data-prueba="cronologia-evento"] h4').map(texto)
}

function decadas(envoltorio: VueWrapper): DOMWrapper<Element>[] {
  return envoltorio.findAll('[data-prueba="cronologia-decada"]')
}

/** Enllaç «Totes» (primera entrada de la tira de dècades). */
function todas(envoltorio: VueWrapper) {
  return envoltorio.get('[data-prueba="cronologia-decada-todas"]')
}

function filtro(envoltorio: VueWrapper, tipo: string) {
  return envoltorio.get(`[data-prueba="cronologia-filtro"][data-tipo="${tipo}"]`)
}

function tarjeta(envoltorio: VueWrapper, slug: string) {
  return envoltorio.get(`#acontecimiento-${slug}`)
}

function desplazamiento() {
  return vi.mocked(window.scrollTo)
}

/** Obre la fitxa d'un esdeveniment des de la seva targeta i espera que carregui. */
async function abrirFicha(envoltorio: VueWrapper, enrutador: Router, slug: string) {
  await tarjeta(envoltorio, slug).get('a').trigger('click')
  await vi.waitFor(() => expect(enrutador.currentRoute.value.path).toBe(`/historia/${slug}`))
  await vi.waitFor(() => expect(envoltorio.find('[data-prueba="ficha"]').exists()).toBe(true))
  await flushPromises()
}

/** Enllaç «La nostra història» de la ruta de migues de la fitxa. */
function migaCronologia(envoltorio: VueWrapper): DOMWrapper<Element> {
  const enlace = envoltorio
    .findAll('[data-prueba="ruta-migas"] a')
    .find((candidato) => texto(candidato) === 'La nostra història')
  if (enlace === undefined) throw new Error('No hi ha l’enllaç a la cronologia')
  return enlace
}

describe('PaginaCronologia', () => {
  describe('contingut', () => {
    it('sense dècada, mostra la primera, amb un sol h1, la dècada en un h2 i els anys en h3', async () => {
      const { envoltorio, enrutador } = await montarCronologia()
      const principal = envoltorio.get('main')

      expect(principal.findAll('h1').map(texto)).toEqual(['La nostra història'])
      expect(texto(principal.get('h2'))).toBe('Dècada del 1970')
      expect(principal.findAll('h3').map(texto)).toEqual(['1975', 'cap al 1977'])
      expect(titulos(envoltorio)).toEqual([FUNDACION, SOPAR_1977, TRIAL_1977].map((a) => a.titulo))
      expect(estado(envoltorio)).toBe('Dècada del 1970: 3 esdeveniments.')
      // L'adreça no canvia: la dècada és implícita.
      expect(enrutador.currentRoute.value.fullPath).toBe('/historia')
    })

    it('les marques d’any diuen «cap al» si totes les dates de l’any són aproximades, sense datetime', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1980')

      const marcas = envoltorio.findAll('[data-prueba="cronologia-anio"] h3')
      expect(marcas.map(texto)).toEqual(['1984', 'cap al 1988'])
      expect(marcas[0]!.get('time').attributes('datetime')).toBe('1984')
      expect(marcas[1]!.find('time').exists()).toBe(false)
      expect(marcas.map((marca) => marca.attributes('id'))).toEqual(['anio-1984', 'anio-1988'])
    })

    it('cada targeta enllaça a la fitxa amb el títol, i mostra la data, el tipus i el resum', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1980')

      const evento = tarjeta(envoltorio, TRIAL_1984.slug)
      const enlace = evento.get('h4 a')
      expect(enlace.attributes('href')).toBe(`/historia/${TRIAL_1984.slug}`)
      expect(texto(enlace)).toBe(TRIAL_1984.titulo)
      expect(evento.findAll('a')).toHaveLength(1)
      const fecha = evento.get('[data-prueba="tarjeta-acontecimiento-fecha"]')
      expect(texto(fecha)).toBe('12 de maig del 1984')
      expect(fecha.attributes('datetime')).toBe('1984-05-12')
      expect(texto(evento.get('[data-prueba="tarjeta-acontecimiento-tipo"]'))).toBe('Competició')
      expect(evento.text()).toContain(TRIAL_1984.resumen)
    })

    it('la imatge porta el seu text alternatiu i l’autenticitat visible; una recreació, també el marc', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1980')

      const recreacion = tarjeta(envoltorio, TRIAL_1984.slug)
      const imagen = recreacion.get('[data-prueba="tarjeta-acontecimiento-imagen"]')
      expect(imagen.attributes('alt')).toBe(IMAGEN_RECREACION.textoAlternativo)
      expect(imagen.attributes('width')).toBe('600')
      expect(texto(recreacion.get('[data-prueba="etiqueta-autenticidad"]'))).toBe(
        'Recreació artística',
      )
      expect(recreacion.get('article').classes()).toContain('tarjeta-acontecimiento--recreacion')

      const autentica = tarjeta(envoltorio, CONCENTRACION_1984.slug)
      expect(autentica.get('[data-prueba="tarjeta-acontecimiento-imagen"]').attributes('alt')).toBe(
        IMAGEN_AUTENTICA.textoAlternativo,
      )
      expect(texto(autentica.get('[data-prueba="etiqueta-autenticidad"]'))).toBe(
        'Material autèntic',
      )
      expect(autentica.get('article').classes()).not.toContain('tarjeta-acontecimiento--recreacion')

      // Sense imatge: el marcador del tema, decoratiu i sense autenticitat.
      const sinImagen = tarjeta(envoltorio, LOCAL_1988.slug)
      expect(
        sinImagen.get('[data-prueba="tarjeta-acontecimiento-marcador"] img').attributes('alt'),
      ).toBe('')
      expect(sinImagen.find('[data-prueba="etiqueta-autenticidad"]').exists()).toBe(false)
    })

    it('les llistes sense pics porten role="list"', async () => {
      const { envoltorio } = await montarCronologia()

      for (const lista of envoltorio.get('main').findAll('ol, ul')) {
        expect(lista.attributes('role')).toBe('list')
      }
    })

    it('alterna les targetes a banda i banda de l’eix (escriptori)', async () => {
      const { envoltorio } = await montarCronologia()

      const lados = envoltorio
        .findAll('[data-prueba="cronologia-evento"]')
        .map((evento) => (evento.classes('cronologia__evento--izquierda') ? 'esquerra' : 'dreta'))
      expect(lados).toEqual(['esquerra', 'dreta', 'esquerra'])
    })
  })

  describe('dècades i anys', () => {
    it('les dècades són enllaços; la mostrada porta aria-current="page"', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1980')

      const nav = envoltorio.get('[data-prueba="cronologia-decadas"]')
      expect(nav.element.tagName).toBe('NAV')
      expect(nav.attributes('aria-label')).toBe('Dècades')
      expect(
        decadas(envoltorio).map((decada) => ({
          texto: texto(decada),
          nombre: decada.attributes('aria-label'),
          href: decada.attributes('href'),
          actual: decada.attributes('aria-current') ?? null,
        })),
      ).toEqual([
        { texto: '1970', nombre: 'Dècada del 1970', href: '/historia?decada=1970', actual: null },
        { texto: '1980', nombre: 'Dècada del 1980', href: '/historia?decada=1980', actual: 'page' },
        { texto: '1990', nombre: 'Dècada del 1990', href: '/historia?decada=1990', actual: null },
      ])
    })

    it('amb colors forçats, la dècada activa es pinta amb els colors de sistema de la selecció', () => {
      const reglas = reglasCss(estiloDe('src/areas/publica/paginas/PaginaCronologia.vue'))
      const forzadas = reglas.filter((regla) =>
        regla.medios.includes('@media (forced-colors: active)'),
      )

      const activa = forzadas.find((regla) => regla.selector === '.cronologia__decada--activa')
      expect(activa).toBeDefined()
      expect(new Map(activa!.declaraciones)).toEqual(
        new Map([
          ['forced-color-adjust', 'none'],
          ['border-color', 'Highlight'],
          ['background-color', 'Highlight'],
          ['color', 'HighlightText'],
        ]),
      )
      const foco = forzadas.find(
        (regla) => regla.selector === '.cronologia__decada--activa:focus-visible',
      )
      expect(foco?.declaraciones).toEqual([['outline-color', 'CanvasText']])
      // Va després del contorn de focus general, perquè el guanyi.
      expect(reglas.indexOf(foco!)).toBeGreaterThan(
        reglas.findIndex((regla) => regla.selector === '.cronologia__decada:focus-visible'),
      )
    })

    it('en triar una dècada, la mostra sense moure el focus ni la finestra', async () => {
      const { envoltorio, enrutador } = await montarCronologia()
      const enlace = decadas(envoltorio)[1]!
      ;(enlace.element as HTMLElement).focus()
      desplazamiento().mockClear()

      await enlace.trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980')
      expect(titulos(envoltorio)).toEqual(
        [TRIAL_1984, CONCENTRACION_1984, LOCAL_1988].map((a) => a.titulo),
      )
      expect(decadas(envoltorio)[1]!.attributes('aria-current')).toBe('page')
      expect(document.activeElement).toBe(decadas(envoltorio)[1]!.element)
      expect(desplazamiento()).not.toHaveBeenCalled()
      expect(estado(envoltorio)).toBe('Dècada del 1980: 3 esdeveniments.')
    })

    it('l’índex d’anys enllaça als ancoratges de la dècada', async () => {
      const { envoltorio } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion&tipo=hito',
      )

      const indice = envoltorio.get('[data-prueba="cronologia-indice-anios"]')
      expect(indice.element.tagName).toBe('NAV')
      expect(indice.attributes('aria-label')).toBe('Anys de la dècada del 1980')
      expect(
        indice.findAll('a').map((enlace) => [texto(enlace), enlace.attributes('href')]),
      ).toEqual([
        ['1984', '/historia?decada=1980&tipo=competicion&tipo=hito#anio-1984'],
        ['cap al 1988', '/historia?decada=1980&tipo=competicion&tipo=hito#anio-1988'],
      ])
    })

    it('en seguir un any, s’hi desplaça (sota la capçalera) i el focus va a la seva marca', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980')
      desplazamiento().mockClear()

      await envoltorio.findAll('[data-prueba="cronologia-enlace-anio"]')[1]!.trigger('click')
      await flushPromises()

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980#anio-1988')
      expect(desplazamiento()).toHaveBeenCalledTimes(1)
      expect(document.activeElement?.id).toBe('anio-1988')
      expect(document.activeElement?.getAttribute('tabindex')).toBe('-1')

      // Tornar-hi a fer clic (la mateixa adreça) també s'hi desplaça.
      await envoltorio.findAll('[data-prueba="cronologia-enlace-anio"]')[1]!.trigger('click')
      await flushPromises()
      expect(desplazamiento()).toHaveBeenCalledTimes(2)
    })
  })

  describe('filtres', () => {
    it('són botons commutadors amb etiqueta fixa dins d’un grup amb nom', async () => {
      const { envoltorio } = await montarCronologia()

      const grupo = envoltorio.get('[data-prueba="cronologia-filtros"]')
      expect(grupo.attributes('role')).toBe('group')
      const titulo = envoltorio.get(`#${grupo.attributes('aria-labelledby')}`)
      expect(texto(titulo)).toBe("Tipus d'esdeveniment")
      expect(texto(envoltorio.get(`#${grupo.attributes('aria-describedby')}`))).toBe(
        'Sense cap tipus marcat, es mostren tots.',
      )
      const botones = grupo.findAll('[data-prueba="cronologia-filtro"]')
      expect(
        botones.map((boton) => [
          boton.element.tagName,
          texto(boton),
          boton.attributes('aria-pressed'),
        ]),
      ).toEqual([
        ['BUTTON', 'Competició', 'false'],
        ['BUTTON', 'Activitat social', 'false'],
        ['BUTTON', 'Concentració', 'false'],
        ['BUTTON', 'Fita del club', 'false'],
      ])
    })

    it('un filtre s’escriu a l’adreça (push), conserva la dècada si té resultats i el botó enrere el desfà', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980')

      await filtro(envoltorio, 'competicion').trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980&tipo=competicion')
      expect(filtro(envoltorio, 'competicion').attributes('aria-pressed')).toBe('true')
      // L'etiqueta no canvia en prémer-lo.
      expect(texto(filtro(envoltorio, 'competicion'))).toBe('Competició')
      expect(titulos(envoltorio)).toEqual([TRIAL_1984.titulo])

      enrutador.back()
      await esperarCarga(envoltorio)
      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980')
      expect(filtro(envoltorio, 'competicion').attributes('aria-pressed')).toBe('false')
      expect(titulos(envoltorio)).toHaveLength(3)
    })

    it('es combinen (tots dos tipus) i es llegeixen de l’adreça', async () => {
      const { envoltorio } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion&tipo=hito',
      )

      expect(filtro(envoltorio, 'competicion').attributes('aria-pressed')).toBe('true')
      expect(filtro(envoltorio, 'hito').attributes('aria-pressed')).toBe('true')
      expect(filtro(envoltorio, 'concentracion').attributes('aria-pressed')).toBe('false')
      expect(titulos(envoltorio)).toEqual([TRIAL_1984.titulo, LOCAL_1988.titulo])
    })

    it('treure l’últim filtre torna a mostrar tots els tipus', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980&tipo=hito')

      await filtro(envoltorio, 'hito').trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980')
      expect(titulos(envoltorio)).toHaveLength(3)
    })

    it('si la dècada mostrada no té resultats amb el filtre nou, mostra la primera que en té', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1990')

      await filtro(envoltorio, 'competicion').trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?tipo=competicion')
      expect(texto(envoltorio.get('main h2'))).toBe('Dècada del 1970')
      expect(titulos(envoltorio)).toEqual([TRIAL_1977.titulo])
    })

    it('el selector només mostra les dècades amb resultats per als filtres', async () => {
      const { envoltorio } = await montarCronologia('/historia?tipo=actividadSocial')

      expect(decadas(envoltorio).map(texto)).toEqual(['1970', '1990'])
      expect(decadas(envoltorio)[1]!.attributes('href')).toBe(
        '/historia?decada=1990&tipo=actividadSocial',
      )
      expect(titulos(envoltorio)).toEqual([SOPAR_1977.titulo])
    })

    it('mentre es resol un canvi de filtre, els botons porten aria-disabled i un segon clic no fa res', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980', repositorio)
      retener(true)

      await filtro(envoltorio, 'competicion').trigger('click')
      expect(filtro(envoltorio, 'hito').attributes('aria-disabled')).toBe('true')
      await filtro(envoltorio, 'hito').trigger('click')
      retener(false)
      liberar()
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980&tipo=competicion')
      expect(filtro(envoltorio, 'hito').attributes('aria-disabled')).toBeUndefined()
    })

    it('els botons continuen inhabilitats fins que acaba la navegació (doble clic ràpid)', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980')
      // Una guarda que reté la navegació: les dècades ja s'han resolt, però el
      // `push` encara no ha acabat.
      const retenida: { soltar?: () => void } = {}
      const quitarGuarda = enrutador.beforeEach(
        () =>
          new Promise<void>((resolver) => {
            retenida.soltar = resolver
          }),
      )

      await filtro(envoltorio, 'competicion').trigger('click')
      await vi.waitFor(() => expect(retenida.soltar).toBeDefined())
      expect(filtro(envoltorio, 'hito').attributes('aria-disabled')).toBe('true')
      await filtro(envoltorio, 'hito').trigger('click')
      quitarGuarda()
      retenida.soltar!()
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980&tipo=competicion')
      expect(filtro(envoltorio, 'hito').attributes('aria-disabled')).toBeUndefined()
    })
  })

  describe('normalització de l’adreça', () => {
    it.each([
      ['/historia?decada=abc', '/historia'],
      ['/historia?decada=1985', '/historia'],
      ['/historia?decada=198', '/historia'],
      ['/historia?decada=01980', '/historia'],
      ['/historia?decada=', '/historia'],
      ['/historia?decada=1980&decada=1990', '/historia?decada=1980'],
      ['/historia?tipo=foo', '/historia'],
      ['/historia?tipo=foo&tipo=hito', '/historia?tipo=hito'],
      ['/historia?tipo=hito&tipo=competicion', '/historia?tipo=competicion&tipo=hito'],
      ['/historia?tipo=hito&tipo=hito', '/historia?tipo=hito'],
      ['/historia?pagina=2&decada=1980', '/historia?decada=1980'],
      ['/historia?decada=abc#anio-1975', '/historia#anio-1975'],
      ['/historia?decada=Todas', '/historia'],
      ['/historia?decada=todas&decada=1980', '/historia?decada=todas'],
    ])('%s es normalitza a %s (replace)', async (adreca, esperada) => {
      const { enrutador } = await montarAplicacion('/', {
        repositorioPatrimonio: crearRepositorioCronologia(),
      })

      await navegar(enrutador, adreca)
      await vi.waitFor(() => expect(enrutador.currentRoute.value.fullPath).toBe(esperada))

      // És un `replace`: enrere torna a la pàgina anterior, no a l'adreça invàlida.
      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.fullPath).toBe('/'))
    })

    it('mostra la part vàlida de la consulta', async () => {
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=1980&tipo=foo&tipo=hito',
      )

      await vi.waitFor(() =>
        expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=1980&tipo=hito'),
      )
      expect(titulos(envoltorio)).toEqual([LOCAL_1988.titulo])
      expect(filtro(envoltorio, 'hito').attributes('aria-pressed')).toBe('true')
    })
  })

  describe('estats', () => {
    it('mentre carrega, ho diu una regió d’estat (sense role="alert")', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      retener(true)
      const { envoltorio } = await montarAplicacion('/historia', {
        repositorioPatrimonio: repositorio,
      })

      const region = envoltorio.get('[data-prueba="cronologia-estado"]')
      expect(region.element.tagName).toBe('P')
      expect(region.attributes('role')).toBe('status')
      expect(region.attributes('aria-live')).toBe('polite')
      expect(texto(region)).toBe(CARGANDO)
      expect(envoltorio.findAll('[role="alert"], .v-alert')).toHaveLength(0)
      retener(false)
      liberar()
      await esperarCarga(envoltorio)
    })

    it('una dècada sense esdeveniments ho diu i manté el selector de dècades', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=2000')

      expect(estado(envoltorio)).toBe(
        'No hi ha cap esdeveniment a la dècada del 2000. Tria una altra dècada.',
      )
      expect(decadas(envoltorio).map(texto)).toEqual(['1970', '1980', '1990'])
      expect(decadas(envoltorio).filter((decada) => decada.attributes('aria-current'))).toEqual([])
      expect(envoltorio.find('[data-prueba="cronologia-decada-mostrada"]').exists()).toBe(false)
    })

    it('una dècada sense esdeveniments dels tipus filtrats ho diu', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1990&tipo=competicion')

      expect(estado(envoltorio)).toBe(
        'No hi ha cap esdeveniment dels tipus marcats a la dècada del 1990. Tria una altra dècada o canvia els filtres.',
      )
      expect(decadas(envoltorio).map(texto)).toEqual(['1970', '1980'])
    })

    it('un arxiu buit ho diu, sense selector de dècades', async () => {
      const { envoltorio } = await montarCronologia('/historia', crearRepositorioFalso())

      expect(estado(envoltorio)).toBe("Encara no hi ha cap esdeveniment a l'arxiu.")
      expect(envoltorio.find('[data-prueba="cronologia-decadas"]').exists()).toBe(false)
    })

    it('sense connexió, ho diu i es pot tornar a provar; amb dades, el focus va a l’h1', async () => {
      const base = crearRepositorioCronologia()
      let conectado = false
      const sinConexion = crearRepositorioSinConexion()
      const repositorio: RepositorioPatrimonio = {
        ...base,
        listarDecadas: (filtro) =>
          conectado ? base.listarDecadas(filtro) : sinConexion.listarDecadas(filtro),
        listarAcontecimientos: (filtro) =>
          conectado
            ? base.listarAcontecimientos(filtro)
            : sinConexion.listarAcontecimientos(filtro),
      }
      const { envoltorio } = await montarCronologia('/historia', repositorio)

      expect(estado(envoltorio)).toBe(
        "No s'ha pogut carregar la cronologia. Torna-ho a provar d'aquí a una estona.",
      )
      expect(envoltorio.find('[data-prueba="cronologia-linea"]').exists()).toBe(false)

      conectado = true
      await envoltorio.get('[data-prueba="cronologia-reintentar"]').trigger('click')
      await esperarCarga(envoltorio)

      expect(titulos(envoltorio)).toHaveLength(3)
      expect(envoltorio.find('[data-prueba="cronologia-reintentar"]').exists()).toBe(false)
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
    })

    it('una resposta tardana d’una dècada anterior no substitueix la vigent', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia('/historia', repositorio)
      retener(true)

      await enrutador.push('/historia?decada=1980')
      await flushPromises()
      retener(false)
      await enrutador.push('/historia?decada=1990')
      await esperarCarga(envoltorio)
      expect(titulos(envoltorio)).toEqual([SOPAR_1992.titulo])

      liberar()
      await flushPromises()
      expect(titulos(envoltorio)).toEqual([SOPAR_1992.titulo])
      expect(texto(envoltorio.get('main h2'))).toBe('Dècada del 1990')
    })
  })

  describe('tornar de la fitxa', () => {
    it('amb el botó enrere, recupera la dècada i els filtres, i es desplaça quan el contingut ja és pintat', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion&tipo=concentracion',
        repositorio,
      )
      await abrirFicha(envoltorio, enrutador, CONCENTRACION_1984.slug)

      // En desplaçar-se, apunta si la targeta ja era al document.
      const tarjetaPresente: boolean[] = []
      desplazamiento().mockImplementation(() => {
        tarjetaPresente.push(
          document.getElementById(`acontecimiento-${CONCENTRACION_1984.slug}`) !== null,
        )
      })
      desplazamiento().mockClear()
      retener(true)
      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await flushPromises()

      // La pàgina encara carrega: l'enrutador espera.
      expect(estado(envoltorio)).toBe(CARGANDO)
      expect(desplazamiento()).not.toHaveBeenCalled()

      retener(false)
      liberar()
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe(
        '/historia?decada=1980&tipo=competicion&tipo=concentracion',
      )
      expect(filtro(envoltorio, 'competicion').attributes('aria-pressed')).toBe('true')
      expect(titulos(envoltorio)).toEqual([TRIAL_1984.titulo, CONCENTRACION_1984.titulo])
      expect(tarjetaPresente).toEqual([true])
      // Sense ancoratge de targeta, el focus del canvi de pàgina es queda a l'h1.
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
    })

    it('les migues tornen a la consulta d’origen (estat de l’historial), ancorades a la targeta', async () => {
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion',
      )
      await abrirFicha(envoltorio, enrutador, TRIAL_1984.slug)

      const enlace = migaCronologia(envoltorio)
      expect(enlace.attributes('href')).toBe(
        `/historia?decada=1980&tipo=competicion#acontecimiento-${TRIAL_1984.slug}`,
      )

      const tarjetaPresente: boolean[] = []
      desplazamiento().mockImplementation(() => {
        tarjetaPresente.push(document.getElementById(`acontecimiento-${TRIAL_1984.slug}`) !== null)
      })
      await enlace.trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await esperarCarga(envoltorio)

      expect(filtro(envoltorio, 'competicion').attributes('aria-pressed')).toBe('true')
      expect(tarjetaPresente).toEqual([true])
      // El focus va a l'enllaç de la targeta (no a l'h1 del canvi de pàgina),
      // sense tabindex que el tregui de l'ordre de tabulació, i el canvi de
      // pàgina s'ha anunciat igualment.
      const enlaceTarjeta = tarjeta(envoltorio, TRIAL_1984.slug).get('a')
      expect(document.activeElement).toBe(enlaceTarjeta.element)
      expect(enlaceTarjeta.attributes('tabindex')).toBeUndefined()
      expect(texto(envoltorio.get('[data-prueba="anuncio-navegacion"]'))).toBe(
        'Pàgina carregada: La nostra història',
      )
    })

    it('amb una càrrega lenta, el focus a la targeta guanya el de l’h1 del canvi de pàgina', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion',
        repositorio,
      )
      await abrirFicha(envoltorio, enrutador, TRIAL_1984.slug)

      retener(true)
      await migaCronologia(envoltorio).trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await flushPromises()
      // Mentre carrega, el canvi de pàgina ja ha enfocat l'h1.
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)

      retener(false)
      liberar()
      await esperarCarga(envoltorio)

      expect(document.activeElement).toBe(tarjeta(envoltorio, TRIAL_1984.slug).get('a').element)
    })

    it('sense estat (entrada directa), les migues porten a la dècada de l’esdeveniment, sense filtres', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${TRIAL_1984.slug}`, {
        repositorioPatrimonio: crearRepositorioCronologia(),
      })
      await vi.waitFor(() => expect(envoltorio.find('[data-prueba="ficha"]').exists()).toBe(true))

      expect(migaCronologia(envoltorio).attributes('href')).toBe(
        `/historia?decada=1980#acontecimiento-${TRIAL_1984.slug}`,
      )
    })

    it('amb una dècada implícita, les migues hi posen la de l’esdeveniment', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?tipo=actividadSocial')
      await abrirFicha(envoltorio, enrutador, SOPAR_1977.slug)

      expect(migaCronologia(envoltorio).attributes('href')).toBe(
        `/historia?decada=1970&tipo=actividadSocial#acontecimiento-${SOPAR_1977.slug}`,
      )
    })

    it('anterior i següent propaguen l’estat; si l’esdeveniment no encaixa amb els filtres, es descarten', async () => {
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=1980&tipo=competicion&tipo=hito',
      )
      await abrirFicha(envoltorio, enrutador, TRIAL_1984.slug)

      // Concentració: no encaixa amb els filtres.
      await envoltorio.get('[data-prueba="ficha-siguiente"]').trigger('click')
      await vi.waitFor(() =>
        expect(texto(envoltorio.get('main h1'))).toBe(CONCENTRACION_1984.titulo),
      )
      expect(migaCronologia(envoltorio).attributes('href')).toBe(
        `/historia?decada=1980#acontecimiento-${CONCENTRACION_1984.slug}`,
      )

      // Fita: hi encaixa (l'estat d'origen s'ha propagat sense canvis).
      await envoltorio.get('[data-prueba="ficha-siguiente"]').trigger('click')
      await vi.waitFor(() => expect(texto(envoltorio.get('main h1'))).toBe(LOCAL_1988.titulo))
      expect(migaCronologia(envoltorio).attributes('href')).toBe(
        `/historia?decada=1980&tipo=competicion&tipo=hito#acontecimiento-${LOCAL_1988.slug}`,
      )
    })

    it.each([
      ['un text', 'decada=1980'],
      ['una consulta invàlida', { consultaCronologia: { decada: 'x', tipo: ['foo', 3] } }],
      ['una consulta que no és un objecte', { consultaCronologia: 'decada=1980&tipo=hito' }],
      ['una llista', { consultaCronologia: ['decada', '1980'] }],
    ])(
      'un estat de l’historial amb %s es valida i no se’n fa servir res invàlid',
      async (_caso, estadoHistorial) => {
        const { envoltorio, enrutador } = await montarAplicacion('/', {
          repositorioPatrimonio: crearRepositorioCronologia(),
        })

        await enrutador.push({
          path: `/historia/${CONCENTRACION_1984.slug}`,
          // L'estat de l'historial pot ser qualsevol cosa (p. ex. d'una altra
          // versió de l'aplicació).
          state: estadoHistorial as never,
        })
        await vi.waitFor(() => expect(envoltorio.find('[data-prueba="ficha"]').exists()).toBe(true))

        expect(migaCronologia(envoltorio).attributes('href')).toBe(
          `/historia?decada=1980#acontecimiento-${CONCENTRACION_1984.slug}`,
        )
      },
    )
  })

  describe('totes les dècades', () => {
    const TODOS = [
      FUNDACION,
      SOPAR_1977,
      TRIAL_1977,
      TRIAL_1984,
      CONCENTRACION_1984,
      LOCAL_1988,
      SOPAR_1992,
    ]

    it('«Totes» és la primera entrada de la tira, un enllaç amb nom clar', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=1980')

      const enlace = todas(envoltorio)
      expect(enlace.element.tagName).toBe('A')
      expect(texto(enlace)).toBe('Totes')
      expect(enlace.attributes('aria-label')).toBe('Totes les dècades')
      expect(enlace.attributes('href')).toBe('/historia?decada=todas')
      expect(enlace.attributes('aria-current')).toBeUndefined()
      expect(enlace.classes()).not.toContain('cronologia__decada--activa')
      const primera = envoltorio.get('[data-prueba="cronologia-decadas"] li')
      expect(primera.find('[data-prueba="cronologia-decada-todas"]').exists()).toBe(true)
    })

    it('mostra totes les dècades en ordre, cadascuna amb el seu h2 i els anys en h3', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=todas')
      const principal = envoltorio.get('main')

      expect(principal.findAll('h1').map(texto)).toEqual(['La nostra història'])
      expect(principal.findAll('h2').map(texto)).toEqual([
        'Dècada del 1970',
        'Dècada del 1980',
        'Dècada del 1990',
      ])
      const marcas = principal.findAll('h3')
      expect(marcas.map(texto)).toEqual(['1975', 'cap al 1977', '1984', 'cap al 1988', '1992'])
      expect(new Set(marcas.map((marca) => marca.attributes('id'))).size).toBe(5)
      expect(titulos(envoltorio)).toEqual(TODOS.map((a) => a.titulo))
      // Cada secció és un `section` sense nom accessible (no és una regió
      // destacada); el seu h2 l'encapçala.
      for (const seccion of envoltorio.findAll('[data-prueba="cronologia-seccion-decada"]')) {
        expect(seccion.element.tagName).toBe('SECTION')
        expect(seccion.attributes('aria-labelledby')).toBeUndefined()
        expect(seccion.attributes('aria-label')).toBeUndefined()
        expect(seccion.find('h2').exists()).toBe(true)
      }
      expect(estado(envoltorio)).toBe('Totes les dècades: 7 esdeveniments.')
      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas')
    })

    it('«Totes» porta aria-current="page" i el tractament de la dècada activa; cap altra', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=todas')

      expect(todas(envoltorio).attributes('aria-current')).toBe('page')
      expect(todas(envoltorio).classes()).toContain('cronologia__decada--activa')
      expect(decadas(envoltorio).map(texto)).toEqual(['1970', '1980', '1990'])
      expect(decadas(envoltorio).filter((decada) => decada.attributes('aria-current'))).toEqual([])
      expect(
        envoltorio.findAll('[data-prueba="cronologia-decadas"] [aria-current="page"]'),
      ).toHaveLength(1)
    })

    it('l’índex d’anys és un de sol, agrupat per dècada, amb un nom per grup', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=todas&tipo=competicion')

      const indices = envoltorio.findAll('[data-prueba="cronologia-indice-anios"]')
      expect(indices).toHaveLength(1)
      const indice = indices[0]!
      expect(indice.element.tagName).toBe('NAV')
      expect(indice.attributes('aria-label')).toBe('Anys de totes les dècades')
      const grupos = indice.findAll('[data-prueba="cronologia-grupo-indice"]')
      expect(
        grupos.map((grupo) => {
          const lista = grupo.get('ol')
          return {
            nombre: texto(envoltorio.get(`#${lista.attributes('aria-labelledby')}`)),
            enlaces: lista.findAll('a').map((enlace) => [texto(enlace), enlace.attributes('href')]),
          }
        }),
      ).toEqual([
        {
          nombre: 'Dècada del 1970',
          enlaces: [['cap al 1977', '/historia?decada=todas&tipo=competicion#anio-1977']],
        },
        {
          nombre: 'Dècada del 1980',
          enlaces: [['1984', '/historia?decada=todas&tipo=competicion#anio-1984']],
        },
      ])
    })

    it('en seguir un any de l’índex, s’hi desplaça i el focus va a la seva marca', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=todas')
      desplazamiento().mockClear()

      const enlaces = envoltorio.findAll('[data-prueba="cronologia-enlace-anio"]')
      await enlaces.at(-1)!.trigger('click')
      await flushPromises()

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas#anio-1992')
      expect(desplazamiento()).toHaveBeenCalledTimes(1)
      expect(document.activeElement?.id).toBe('anio-1992')
    })

    it('en triar «Totes», les mostra sense moure el focus ni la finestra, i amb animació', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980')
      ;(todas(envoltorio).element as HTMLElement).focus()
      desplazamiento().mockClear()

      await todas(envoltorio).trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas')
      expect(titulos(envoltorio)).toHaveLength(7)
      expect(document.activeElement).toBe(todas(envoltorio).element)
      expect(desplazamiento()).not.toHaveBeenCalled()
      for (const linea of envoltorio.findAll('[data-prueba="cronologia-linea"]')) {
        expect(linea.classes()).toContain('cronologia__linea--animada')
      }
    })

    it('un filtre conserva decada=todas i el botó enrere el desfà', async () => {
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=todas')

      await filtro(envoltorio, 'competicion').trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas&tipo=competicion')
      expect(envoltorio.get('main').findAll('h2').map(texto)).toEqual([
        'Dècada del 1970',
        'Dècada del 1980',
      ])
      expect(titulos(envoltorio)).toEqual([TRIAL_1977.titulo, TRIAL_1984.titulo])
      expect(estado(envoltorio)).toBe('Totes les dècades: 2 esdeveniments.')
      expect(todas(envoltorio).attributes('href')).toBe('/historia?decada=todas&tipo=competicion')
      expect(decadas(envoltorio)[0]!.attributes('href')).toBe(
        '/historia?decada=1970&tipo=competicion',
      )

      enrutador.back()
      await esperarCarga(envoltorio)
      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas')
      expect(titulos(envoltorio)).toHaveLength(7)
    })

    it('un filtre premut abans que «Totes» hagi carregat conserva decada=todas', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia('/historia?decada=1980', repositorio)
      retener(true)

      await todas(envoltorio).trigger('click')
      await vi.waitFor(() =>
        expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas'),
      )
      await flushPromises()
      // Encara es mostra la dècada del 1980 (la càrrega de totes és retinguda).
      expect(texto(envoltorio.get('main h2'))).toBe('Dècada del 1980')

      retener(false)
      await filtro(envoltorio, 'competicion').trigger('click')
      await vi.waitFor(() =>
        expect(enrutador.currentRoute.value.fullPath).toBe(
          '/historia?decada=todas&tipo=competicion',
        ),
      )
      liberar()
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas&tipo=competicion')
      expect(titulos(envoltorio)).toEqual([TRIAL_1977.titulo, TRIAL_1984.titulo])
    })

    it('alterna les targetes i escalona l’entrada segons la posició a la llista sencera', async () => {
      const { envoltorio } = await montarCronologia('/historia?decada=todas')

      const eventos = envoltorio.findAll('[data-prueba="cronologia-evento"]')
      expect(eventos).toHaveLength(TODOS.length)
      expect(
        eventos.map((evento) =>
          evento.classes('cronologia__evento--izquierda') ? 'esquerra' : 'dreta',
        ),
      ).toEqual(['esquerra', 'dreta', 'esquerra', 'dreta', 'esquerra', 'dreta', 'esquerra'])
      expect(
        eventos.map((evento) =>
          (evento.element as HTMLElement).style.getPropertyValue('--cronologia-escalon'),
        ),
      ).toEqual(['0', '1', '2', '3', '4', '5', '6'])
    })

    it('sense connexió, ho diu i es pot tornar a provar; en recuperar-se, pinta totes les dècades', async () => {
      const base = crearRepositorioCronologia()
      let conectado = false
      const sinConexion = crearRepositorioSinConexion()
      const repositorio: RepositorioPatrimonio = {
        ...base,
        listarDecadas: (filtro) =>
          conectado ? base.listarDecadas(filtro) : sinConexion.listarDecadas(filtro),
        listarAcontecimientos: (filtro) =>
          conectado
            ? base.listarAcontecimientos(filtro)
            : sinConexion.listarAcontecimientos(filtro),
      }
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=todas',
        repositorio,
      )

      expect(estado(envoltorio)).toBe(
        "No s'ha pogut carregar la cronologia. Torna-ho a provar d'aquí a una estona.",
      )
      expect(envoltorio.find('[data-prueba="cronologia-linea"]').exists()).toBe(false)

      conectado = true
      await envoltorio.get('[data-prueba="cronologia-reintentar"]').trigger('click')
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas')
      expect(envoltorio.get('main').findAll('h2').map(texto)).toEqual([
        'Dècada del 1970',
        'Dècada del 1980',
        'Dècada del 1990',
      ])
      expect(titulos(envoltorio)).toEqual(TODOS.map((a) => a.titulo))
      expect(estado(envoltorio)).toBe('Totes les dècades: 7 esdeveniments.')
      expect(todas(envoltorio).attributes('aria-current')).toBe('page')
      expect(envoltorio.find('[data-prueba="cronologia-reintentar"]').exists()).toBe(false)
    })

    it('el singular del resum', async () => {
      const { envoltorio } = await montarCronologia(
        '/historia?decada=todas&tipo=hito&tipo=concentracion',
        crearRepositorioFalso({ ...DATOS_UNO }),
      )

      expect(estado(envoltorio)).toBe('Totes les dècades: 1 esdeveniment.')
    })

    it('si cap dècada té resultats per als filtres, ho diu, sense línia de temps', async () => {
      const { envoltorio } = await montarCronologia(
        '/historia?decada=todas&tipo=competicion',
        crearRepositorioFalso({ ...DATOS_UNO }),
      )

      expect(estado(envoltorio)).toBe("No hi ha cap esdeveniment dels tipus marcats a l'arxiu.")
      expect(envoltorio.find('[data-prueba="cronologia-decada-mostrada"]').exists()).toBe(false)
      expect(envoltorio.find('[data-prueba="cronologia-decadas"]').exists()).toBe(false)
    })

    it('un arxiu buit ho diu', async () => {
      const { envoltorio } = await montarCronologia(
        '/historia?decada=todas',
        crearRepositorioFalso(),
      )

      expect(estado(envoltorio)).toBe("Encara no hi ha cap esdeveniment a l'arxiu.")
    })

    it('les migues tornen a totes les dècades, amb els filtres si l’esdeveniment hi encaixa, i el focus a la targeta', async () => {
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=todas&tipo=competicion&tipo=hito',
      )
      await abrirFicha(envoltorio, enrutador, TRIAL_1984.slug)

      expect(migaCronologia(envoltorio).attributes('href')).toBe(
        `/historia?decada=todas&tipo=competicion&tipo=hito#acontecimiento-${TRIAL_1984.slug}`,
      )

      // Concentració: no encaixa amb els filtres, però continua a totes les dècades.
      await envoltorio.get('[data-prueba="ficha-siguiente"]').trigger('click')
      await vi.waitFor(() =>
        expect(texto(envoltorio.get('main h1'))).toBe(CONCENTRACION_1984.titulo),
      )
      const enlace = migaCronologia(envoltorio)
      expect(enlace.attributes('href')).toBe(
        `/historia?decada=todas#acontecimiento-${CONCENTRACION_1984.slug}`,
      )

      const tarjetaPresente: boolean[] = []
      desplazamiento().mockImplementation(() => {
        tarjetaPresente.push(
          document.getElementById(`acontecimiento-${CONCENTRACION_1984.slug}`) !== null,
        )
      })
      await enlace.trigger('click')
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await esperarCarga(envoltorio)

      expect(todas(envoltorio).attributes('aria-current')).toBe('page')
      expect(titulos(envoltorio)).toHaveLength(7)
      expect(tarjetaPresente).toEqual([true])
      expect(document.activeElement).toBe(
        tarjeta(envoltorio, CONCENTRACION_1984.slug).get('a').element,
      )
    })

    it('amb el botó enrere des de la fitxa, recupera totes les dècades i es desplaça quan són pintades', async () => {
      const { repositorio, retener, liberar } = crearRepositorioCronologiaRetenido()
      const { envoltorio, enrutador } = await montarCronologia(
        '/historia?decada=todas',
        repositorio,
      )
      await abrirFicha(envoltorio, enrutador, SOPAR_1992.slug)

      const tarjetaPresente: boolean[] = []
      desplazamiento().mockImplementation(() => {
        tarjetaPresente.push(document.getElementById(`acontecimiento-${SOPAR_1992.slug}`) !== null)
      })
      desplazamiento().mockClear()
      retener(true)
      enrutador.back()
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await flushPromises()
      expect(desplazamiento()).not.toHaveBeenCalled()

      retener(false)
      liberar()
      await esperarCarga(envoltorio)

      expect(enrutador.currentRoute.value.fullPath).toBe('/historia?decada=todas')
      expect(todas(envoltorio).attributes('aria-current')).toBe('page')
      expect(titulos(envoltorio)).toHaveLength(7)
      expect(tarjetaPresente).toEqual([true])
    })
  })

  describe('transició', () => {
    it('anima les targetes en canviar de dècada, però no a la primera càrrega', async () => {
      const { envoltorio } = await montarCronologia()
      expect(envoltorio.get('[data-prueba="cronologia-linea"]').classes()).not.toContain(
        'cronologia__linea--animada',
      )

      await decadas(envoltorio)[1]!.trigger('click')
      await esperarCarga(envoltorio)

      expect(envoltorio.get('[data-prueba="cronologia-linea"]').classes()).toContain(
        'cronologia__linea--animada',
      )
    })

    it('amb prefers-reduced-motion: reduce, cap regla animada no es mou', () => {
      const reglas = reglasCss(estiloDe('src/areas/publica/paginas/PaginaCronologia.vue'))
      const animadas = reglas.filter(
        (regla) =>
          !regla.reducido &&
          regla.declaraciones.some(
            ([propiedad, valor]) =>
              (propiedad.startsWith('animation') || propiedad.startsWith('transition')) &&
              valor !== 'none',
          ),
      )
      // N'hi ha (la prova no és buida).
      expect(animadas.map((regla) => regla.selector)).toContain(
        '.cronologia__linea--animada .cronologia__evento',
      )
      for (const regla of animadas) {
        const reducida = reglas.find(
          (candidata) => candidata.reducido && candidata.selector === regla.selector,
        )
        expect(reducida, regla.selector).toBeDefined()
        const propiedades = new Map(reducida!.declaraciones)
        if (regla.declaraciones.some(([propiedad]) => propiedad.startsWith('animation'))) {
          expect(propiedades.get('animation'), regla.selector).toBe('none')
        }
        if (regla.declaraciones.some(([propiedad]) => propiedad.startsWith('transition'))) {
          expect(propiedades.get('transition'), regla.selector).toBe('none')
        }
      }
    })

    it('no fa servir la View Transitions API', () => {
      for (const fichero of [
        'src/areas/publica/paginas/PaginaCronologia.vue',
        'src/areas/publica/componentes/archivo/TarjetaAcontecimiento.vue',
      ]) {
        const codigo = readFileSync(resolve(RAIZ_FRONTEND, fichero), 'utf-8')
        expect(codigo.includes('startViewTransition'), fichero).toBe(false)
        expect(codigo.includes('view-transition'), fichero).toBe(false)
      }
    })
  })

  it('TD-050: la variant només amb l’any de TextoFechaHistorica', () => {
    const montar = (fecha: FechaHistorica) =>
      mount(TextoFechaHistorica, {
        props: { fecha, soloAnio: true },
        global: { plugins: [crearI18nEstricto()] },
      })

    const exacta = montar({ anio: 1984, mes: 5, dia: 12, aproximada: false })
    expect(exacta.element.tagName).toBe('TIME')
    expect(exacta.attributes('datetime')).toBe('1984')
    expect(exacta.text()).toBe('1984')

    const aproximada = montar({ anio: 1977, mes: 6, aproximada: true })
    expect(aproximada.element.tagName).toBe('SPAN')
    expect(aproximada.text()).toBe('cap al 1977')

    // La introducció de l'arxiu (inici) ja no formata l'any a mà.
    const introduccion = readFileSync(
      resolve(RAIZ_FRONTEND, 'src/areas/publica/componentes/IntroduccionArchivo.vue'),
      'utf-8',
    )
    expect(introduccion.includes('claveAnioHistorico')).toBe(false)
    expect(introduccion.includes('solo-anio')).toBe(true)
  })
})

// --- Lectura del CSS d'un component -----------------------------------------

const RAIZ_FRONTEND = resolve(import.meta.dirname, '../../../..')

/** Contingut del bloc `<style>` d'un component `.vue`. */
function estiloDe(fichero: string): string {
  const codigo = readFileSync(resolve(RAIZ_FRONTEND, fichero), 'utf-8')
  const inicio = codigo.indexOf('<style')
  const cuerpo = codigo.indexOf('>', inicio) + 1
  return codigo.slice(cuerpo, codigo.indexOf('</style>', cuerpo))
}

/**
 * Regla CSS: selector, declaracions, si és dins de `prefers-reduced-motion:
 * reduce` i les capçaleres dels `@media` que la contenen.
 */
interface ReglaCss {
  selector: string
  declaraciones: [string, string][]
  reducido: boolean
  medios: string[]
}

/**
 * Regles d'un full d'estil senzill (regles i `@media` niats), sense
 * expressions regulars: recorre el text, salta els comentaris i compta les
 * claus.
 */
function reglasCss(css: string, reducido = false, medios: string[] = []): ReglaCss[] {
  const reglas: ReglaCss[] = []
  let posicion = 0
  let preludio = ''
  while (posicion < css.length) {
    if (css.startsWith('/*', posicion)) {
      posicion = css.indexOf('*/', posicion) + 2
      continue
    }
    const caracter = css[posicion]!
    if (caracter !== '{') {
      preludio += caracter
      posicion++
      continue
    }
    // Bloc: es busca la clau de tancament que li correspon.
    let profundidad = 1
    let fin = posicion + 1
    while (profundidad > 0) {
      if (css.startsWith('/*', fin)) {
        fin = css.indexOf('*/', fin) + 2
        continue
      }
      if (css[fin] === '{') profundidad++
      if (css[fin] === '}') profundidad--
      fin++
    }
    const cuerpo = css.slice(posicion + 1, fin - 1)
    const cabecera = preludio.trim().split(/\s+/).join(' ')
    if (cabecera.startsWith('@media')) {
      reglas.push(
        ...reglasCss(cuerpo, reducido || cabecera.includes('prefers-reduced-motion: reduce'), [
          ...medios,
          cabecera,
        ]),
      )
    } else if (!cabecera.startsWith('@keyframes')) {
      for (const selector of cabecera.split(',')) {
        reglas.push({
          selector: selector.trim(),
          declaraciones: cuerpo
            .split(';')
            .map((declaracion) => declaracion.split(':'))
            .filter((partes) => partes.length >= 2)
            .map((partes) => [partes[0]!.trim(), partes.slice(1).join(':').trim()]),
          reducido,
          medios,
        })
      }
    }
    preludio = ''
    posicion = fin
  }
  return reglas
}
