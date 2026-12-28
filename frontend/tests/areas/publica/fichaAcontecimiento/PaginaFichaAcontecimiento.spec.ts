// Fitxa d'un esdeveniment de l'arxiu: contingut, camps pendents de documentar,
// autenticitat (una recreació mai no es presenta com a autèntica), galeria i
// visor amb teclat, anterior i següent, no trobat i sense connexió.
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { flushPromises, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import PaginaFichaAcontecimiento from '@/areas/publica/paginas/PaginaFichaAcontecimiento.vue'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import { SEGMENTOS_RESERVADOS_HISTORIA } from '@/areas/publica/patrimonio/slugs'
import { RATIO_MINIMO_NO_TEXTO, ratioContraste } from '@/compartido/tema/contraste'
import { colorDeToken, NOMBRES_TEMA } from '@/compartido/tema/temas'

import { montarAplicacion, montarConConectores, navegar } from '../../../utilidades/montar'
import { crearRepositorioSinConexion } from '../../../utilidades/patrimonio'
import {
  CARTEL_SIN_VERIFICAR,
  COLECCION,
  COMPLETO,
  crearRepositorioDocumentoPrincipal,
  crearRepositorioFicha,
  DOCUMENTO_PRINCIPAL,
  FOTO_AUTENTICA,
  FOTO_RECREACION,
  FUENTE,
  LUGAR,
  PERSONAS,
  PRIMERO,
  SIN_DATOS,
} from './datos'

const PENDIENTE = 'Pendent de documentar'

/** Munta la fitxa d'un slug i espera que hagi carregat. */
async function montarFicha(
  slug: string,
  repositorioPatrimonio: RepositorioPatrimonio = crearRepositorioFicha(),
) {
  const pagina = montarConConectores(PaginaFichaAcontecimiento, {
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

/**
 * Text dels blocs (`dt`, `dd` i `p`) d'un element, separats per un espai: el
 * `textContent` els enganxa ("ProcedènciaPendent…"), però el lector de
 * pantalla els llegeix per separat.
 */
function textoBloques(elemento: { element: Element } | Element): string {
  const raiz = elemento instanceof Element ? elemento : elemento.element
  return [...raiz.querySelectorAll('dt, dd, p')].map(texto).join(' ')
}

/** Targeta d'un element multimèdia pel seu títol. */
function tarjeta(pagina: VueWrapper, titulo: string): DOMWrapper<Element> {
  const encontrada = pagina
    .findAll('[data-prueba="tarjeta-multimedia"]')
    .find((candidata) => candidata.text().includes(titulo))
  if (encontrada === undefined) throw new Error(`No hi ha cap targeta «${titulo}»`)
  return encontrada
}

/** Títols de les targetes multimèdia d'un element, en ordre. */
function titulosTarjetas(contenedor: Pick<DOMWrapper<Element>, 'findAll'>): string[] {
  return contenedor
    .findAll('[data-prueba="tarjeta-multimedia"]')
    .map((tarjetaMultimedia) => texto(tarjetaMultimedia.get('figcaption p')))
}

/** Visor obert (Vuetify el porta fora de la pàgina). */
function visorAbierto(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-prueba="visor-multimedia"].v-overlay--active')
}

describe('PaginaFichaAcontecimiento', () => {
  describe('contingut', () => {
    it('mostra un sol h1 amb el títol, el tipus, la data amb la seva precisió i el lloc', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const titulos = pagina.findAll('h1')
      expect(titulos).toHaveLength(1)
      expect(texto(titulos[0]!)).toBe(COMPLETO.titulo)
      expect(texto(pagina.get('[data-prueba="ficha-tipo"] dd'))).toBe('Competició')
      const fecha = pagina.get('[data-prueba="ficha-fecha"] time')
      expect(fecha.attributes('datetime')).toBe('1979-06-17')
      expect(texto(fecha)).toBe('17 de juny del 1979')
      expect(texto(pagina.get('[data-prueba="ficha-lugar"] dd'))).toBe(LUGAR.nombre)
    })

    it('una data aproximada es mostra sense <time datetime> i amb «data aproximada»', async () => {
      const pagina = await montarFicha(SIN_DATOS.slug)

      const fecha = pagina.get('[data-prueba="ficha-fecha"] dd')
      expect(fecha.find('time').exists()).toBe(false)
      expect(texto(fecha)).toBe('abril del 1985 (data aproximada)')
    })

    it('el relat es mostra en paràgrafs de text pla, sense interpretar HTML', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const parrafos = pagina.findAll('[data-prueba="ficha-relato"] p')
      expect(parrafos.map(texto)).toEqual([
        '[PROVA] Primer paràgraf <b>sense HTML</b>.',
        '[PROVA] Segon paràgraf.',
      ])
      expect(pagina.find('[data-prueba="ficha-relato"] b').exists()).toBe(false)
    })

    it('mostra el lloc i els protagonistes amb la seva descripció', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const lugar = texto(pagina.get('[data-prueba="ficha-seccion-lugar"]'))
      expect(lugar).toContain(LUGAR.nombre)
      expect(lugar).toContain(LUGAR.descripcion)
      const protagonistas = pagina.findAll('[data-prueba="ficha-protagonista"]').map(textoBloques)
      expect(protagonistas).toEqual([
        `${PERSONAS[0]!.nombre} ${PERSONAS[0]!.descripcion}`,
        `${PERSONAS[1]!.nombre} ${PENDIENTE}`,
      ])
    })

    it('mostra les fonts i les col·leccions, enllaçades amb la seva adreça', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const fuente = pagina.get('[data-prueba="ficha-fuente"]')
      expect(texto(fuente.get('h3'))).toBe(FUENTE.titulo)
      // La font no té descripció, referència ni data.
      expect(fuente.findAll('[data-prueba="pendiente-documentar"]')).toHaveLength(3)
      const coleccion = pagina.get('[data-prueba="ficha-coleccion"]')
      const enlace = coleccion.get('a')
      expect(texto(enlace)).toBe(COLECCION.nombre)
      expect(enlace.attributes('href')).toBe(`/historia/colecciones/${COLECCION.slug}`)
      expect(texto(coleccion)).toContain(COLECCION.descripcion)
    })

    it('mostra a dalt i més gran la imatge principal (una fotografia), sense repetir-la a les llistes', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const seccion = pagina.get('[data-prueba="ficha-multimedia"]')
      const principal = seccion.get('[data-prueba="ficha-principal"]')
      expect(titulosTarjetas(principal)).toEqual([FOTO_AUTENTICA.titulo])
      expect(principal.get('[data-prueba="tarjeta-multimedia"]').classes()).toContain(
        'tarjeta-multimedia--principal',
      )
      // A dalt: abans de les llistes, en l'ordre del document.
      expect(seccion.element.firstElementChild?.tagName).toBe('H2')
      expect(seccion.element.children[1]).toBe(principal.element)
      expect(titulosTarjetas(seccion.get('[data-prueba="ficha-galeria-fotografias"]'))).toEqual([
        FOTO_RECREACION.titulo,
      ])
      expect(titulosTarjetas(seccion.get('[data-prueba="ficha-galeria-documentos"]'))).toEqual([
        CARTEL_SIN_VERIFICAR.titulo,
      ])
      expect(seccion.findAll('h3').map(texto)).toEqual(['Fotografies', 'Documents'])
      expect(seccion.findAll('.tarjeta-multimedia--principal')).toHaveLength(1)
    })

    it('una imatge principal que és un document surt a dalt i no a «Documents»', async () => {
      const pagina = await montarFicha(
        DOCUMENTO_PRINCIPAL.slug,
        crearRepositorioDocumentoPrincipal(),
      )

      const seccion = pagina.get('[data-prueba="ficha-multimedia"]')
      const principal = seccion.get('[data-prueba="ficha-principal"]')
      expect(titulosTarjetas(principal)).toEqual([CARTEL_SIN_VERIFICAR.titulo])
      // Conserva l'autenticitat, la procedència i els drets.
      expect(texto(principal)).toContain('Autenticitat sense verificar')
      expect(textoBloques(principal.get('[data-prueba="dato-procedencia"]'))).toBe(
        `Procedència ${PENDIENTE}`,
      )
      expect(textoBloques(principal.get('[data-prueba="dato-derechos"]'))).toBe(
        `Drets d'ús ${PENDIENTE}`,
      )
      expect(titulosTarjetas(seccion.get('[data-prueba="ficha-galeria-fotografias"]'))).toEqual([
        FOTO_AUTENTICA.titulo,
      ])
      // Sense cap altre document, la llista i el seu encapçalament no hi són.
      expect(seccion.find('[data-prueba="ficha-galeria-documentos"]').exists()).toBe(false)
      expect(seccion.findAll('h3').map(texto)).toEqual(['Fotografies'])
      for (const elemento of pagina.findAll('[data-prueba="ficha"] dd, [data-prueba="ficha"] p')) {
        expect(texto(elemento), elemento.html()).not.toBe('')
      }
    })

    it('un esdeveniment sense multimèdia no mostra cap imatge principal ni cap llista', async () => {
      const pagina = await montarFicha(SIN_DATOS.slug)

      const seccion = pagina.get('[data-prueba="ficha-multimedia"]')
      expect(seccion.find('[data-prueba="ficha-principal"]').exists()).toBe(false)
      expect(seccion.find('[data-prueba="tarjeta-multimedia"]').exists()).toBe(false)
      expect(seccion.find('h3').exists()).toBe(false)
      expect(textoBloques(seccion)).toBe(PENDIENTE)
    })

    it('cada imatge porta el text alternatiu i les mides del fitxer', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      for (const elemento of [FOTO_AUTENTICA, FOTO_RECREACION, CARTEL_SIN_VERIFICAR]) {
        const imagen = tarjeta(pagina, elemento.titulo).get('img')
        expect(imagen.attributes('alt')).toBe(elemento.textoAlternativo)
        expect(imagen.attributes('src')).toBe(elemento.archivo.url)
        expect(imagen.attributes('width')).toBe(String(elemento.archivo.ancho))
        expect(imagen.attributes('height')).toBe(String(elemento.archivo.alto))
      }
    })

    it('el botó de cada miniatura porta el text alternatiu com a descripció accessible', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const ids = new Set<string>()
      for (const elemento of [FOTO_AUTENTICA, FOTO_RECREACION, CARTEL_SIN_VERIFICAR]) {
        const tarjetaElemento = tarjeta(pagina, elemento.titulo)
        const boton = tarjetaElemento.get('button')
        // El nom no canvia: el text alternatiu hi va com a descripció.
        expect(boton.attributes('aria-label')).toContain(elemento.titulo)
        const id = boton.attributes('aria-describedby')!
        expect(id).toBeTruthy()
        ids.add(id)
        const descripcion = tarjetaElemento.get(`[id="${id}"]`)
        expect(texto(descripcion)).toBe(elemento.textoAlternativo)
        expect(descripcion.classes()).toContain('d-sr-only')
      }
      // Un id diferent per targeta.
      expect(ids.size).toBe(3)
    })

    it('cada element mostra la procedència, l’autoria i els drets', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const autentica = tarjeta(pagina, FOTO_AUTENTICA.titulo)
      expect(textoBloques(autentica.get('[data-prueba="dato-procedencia"]'))).toBe(
        'Procedència [PROVA] Fons de prova',
      )
      expect(textoBloques(autentica.get('[data-prueba="dato-autoria"]'))).toBe(
        'Autoria [PROVA] Fotògrafa de prova',
      )
      expect(textoBloques(autentica.get('[data-prueba="dato-derechos"]'))).toBe(
        "Drets d'ús [PROVA] Drets de prova",
      )
      expect(autentica.get('time').attributes('datetime')).toBe('1979-06-17')
    })
  })

  describe('camps pendents de documentar', () => {
    it('un esdeveniment sense dades opcionals mostra «Pendent de documentar» a cada camp', async () => {
      const pagina = await montarFicha(SIN_DATOS.slug)

      for (const seccion of [
        'ficha-lugar',
        'ficha-relato',
        'ficha-seccion-lugar',
        'ficha-protagonistas',
        'ficha-multimedia',
        'ficha-fuentes',
      ]) {
        expect(texto(pagina.get(`[data-prueba="${seccion}"]`)), seccion).toContain(PENDIENTE)
      }
      expect(texto(pagina.get('[data-prueba="ficha-colecciones"]'))).toContain(
        'Aquest esdeveniment encara no forma part de cap col·lecció.',
      )
    })

    it('cap dada, paràgraf ni element de llista de la fitxa no és buit', async () => {
      for (const slug of [COMPLETO.slug, SIN_DATOS.slug, PRIMERO.slug]) {
        const pagina = await montarFicha(slug)
        const elementos = pagina.findAll(
          '[data-prueba="ficha"] dd, [data-prueba="ficha"] p, [data-prueba="ficha"] li',
        )
        expect(elementos.length).toBeGreaterThan(0)
        for (const elemento of elementos) {
          expect(texto(elemento), `${slug}: ${elemento.html()}`).not.toBe('')
        }
      }
    })

    it('un element amb la procedència i els drets pendents es mostra, i ho diu', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const cartel = tarjeta(pagina, CARTEL_SIN_VERIFICAR.titulo)
      expect(textoBloques(cartel.get('[data-prueba="dato-procedencia"]'))).toBe(
        `Procedència ${PENDIENTE}`,
      )
      expect(textoBloques(cartel.get('[data-prueba="dato-derechos"]'))).toBe(
        `Drets d'ús ${PENDIENTE}`,
      )
      // Amb la procedència pendent, l'autoria no es repeteix.
      expect(cartel.find('[data-prueba="dato-autoria"]').exists()).toBe(false)
    })

    it('una procedència documentada sense autoria diu que l’autoria és pendent', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      expect(
        textoBloques(tarjeta(pagina, FOTO_RECREACION.titulo).get('[data-prueba="dato-autoria"]')),
      ).toBe(`Autoria ${PENDIENTE}`)
    })
  })

  describe('autenticitat', () => {
    it('una recreació mai no es mostra com a autèntica (text visible i nom accessible)', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const recreacion = tarjeta(pagina, FOTO_RECREACION.titulo)
      expect(texto(recreacion)).toContain('Recreació artística')
      expect(texto(recreacion)).not.toMatch(/autèntic/i)
      const boton = recreacion.get('button')
      expect(boton.attributes('aria-label')).toBe(
        `Amplia ${FOTO_RECREACION.titulo} (Fotografia, Recreació artística)`,
      )
      expect(boton.attributes('aria-label')).not.toMatch(/autèntic/i)
      // Diferència visual a més del text: etiqueta plena i marc discontinu.
      const etiqueta = recreacion.get('[data-prueba="etiqueta-autenticidad"]')
      expect(etiqueta.attributes('data-autenticidad')).toBe('recreacion')
      expect(etiqueta.classes()).toContain('bg-acento')
      expect(recreacion.classes()).toContain('tarjeta-multimedia--recreacion')
    })

    it('un element sense verificar tampoc no es presenta com a autèntic', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const cartel = tarjeta(pagina, CARTEL_SIN_VERIFICAR.titulo)
      expect(texto(cartel)).toContain('Autenticitat sense verificar')
      expect(texto(cartel)).not.toContain('Material autèntic')
      expect(cartel.get('button').attributes('aria-label')).toBe(
        `Amplia ${CARTEL_SIN_VERIFICAR.titulo} (Cartell, Autenticitat sense verificar)`,
      )
      expect(cartel.classes()).not.toContain('tarjeta-multimedia--recreacion')
    })

    it('el material autèntic ho diu en text visible i al nom accessible', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const autentica = tarjeta(pagina, FOTO_AUTENTICA.titulo)
      expect(texto(autentica.get('[data-prueba="etiqueta-autenticidad"]'))).toBe(
        'Material autèntic',
      )
      expect(autentica.get('button').attributes('aria-label')).toContain('Material autèntic')
      expect(autentica.classes()).not.toContain('tarjeta-multimedia--recreacion')
    })

    it.each(NOMBRES_TEMA)(
      '%s: el marc discontinu de les recreacions arriba al 3:1 respecte a la caixa de la imatge i la targeta',
      (tema) => {
        const marco = colorDeToken(tema, 'acento')
        for (const fondo of ['surface-light', 'surface']) {
          expect(ratioContraste(marco, colorDeToken(tema, fondo))).toBeGreaterThanOrEqual(
            RATIO_MINIMO_NO_TEXTO,
          )
        }
      },
    )
  })

  describe('visor de la galeria', () => {
    // Vegeu `PiePublico.spec.ts`: jsdom no defineix `visualViewport`.
    beforeAll(() => {
      vi.stubGlobal('visualViewport', null)
    })
    afterAll(() => {
      vi.unstubAllGlobals()
    })

    /** Envia una tecla al visor obert. */
    async function pulsar(tecla: string) {
      const tarjetaVisor = visorAbierto()!.querySelector('.visor-multimedia')!
      tarjetaVisor.dispatchEvent(new KeyboardEvent('keydown', { key: tecla, bubbles: true }))
      await flushPromises()
    }

    function posicion(): string {
      return texto(visorAbierto()!.querySelector('[data-prueba="visor-posicion"]')!)
    }

    function tituloVisor(): string {
      const visor = visorAbierto()!
      return texto(document.getElementById(visor.getAttribute('aria-labelledby')!)!)
    }

    it('no munta el visor fins que no s’obre', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      expect(envoltorio.findComponent({ name: 'VDialog' }).exists()).toBe(false)
    })

    it('s’obre, es recorre amb el teclat i es tanca, i el focus torna a la miniatura', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })
      const boton = tarjeta(envoltorio, FOTO_RECREACION.titulo).get('button')
      expect(boton.attributes('aria-haspopup')).toBe('dialog')

      await boton.trigger('click')
      await flushPromises()
      const visor = visorAbierto()!
      expect(visor).not.toBeNull()
      expect(visor.getAttribute('role')).toBe('dialog')
      expect(tituloVisor()).toBe(FOTO_RECREACION.titulo)
      expect(posicion()).toBe('2 de 3')
      // Com faria Vuetify en obrir-lo, el focus surt de la miniatura.
      ;(boton.element as HTMLElement).blur()

      // Ordre de la pàgina: la principal, les fotografies i els documents; circular.
      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(CARTEL_SIN_VERIFICAR.titulo)
      expect(posicion()).toBe('3 de 3')
      expect(texto(visorAbierto()!.querySelector('[data-prueba="visor-anuncio"]')!)).toBe(
        `3 de 3: ${CARTEL_SIN_VERIFICAR.titulo} (Autenticitat sense verificar)`,
      )
      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(FOTO_AUTENTICA.titulo)
      await pulsar('ArrowLeft')
      await pulsar('ArrowLeft')
      expect(tituloVisor()).toBe(FOTO_RECREACION.titulo)

      // Els botons també hi són.
      visorAbierto()!.querySelector<HTMLElement>('[data-prueba="visor-anterior"]')!.click()
      await flushPromises()
      expect(tituloVisor()).toBe(FOTO_AUTENTICA.titulo)
      visorAbierto()!.querySelector<HTMLElement>('[data-prueba="visor-siguiente"]')!.click()
      await flushPromises()
      expect(tituloVisor()).toBe(FOTO_RECREACION.titulo)

      // Escapada el tanca; en acabar la transició, el focus torna a la miniatura.
      visorAbierto()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await flushPromises()
      expect(visorAbierto()).toBeNull()
      envoltorio.findComponent({ name: 'VDialog' }).vm.$emit('afterLeave')
      await flushPromises()
      expect(document.activeElement).toBe(boton.element)
    })

    it('amb un document com a imatge principal, el visor comença per ell i segueix l’ordre de la pàgina', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${DOCUMENTO_PRINCIPAL.slug}`, {
        repositorioPatrimonio: crearRepositorioDocumentoPrincipal(),
      })

      await envoltorio
        .get('[data-prueba="ficha-principal"] [data-prueba="tarjeta-multimedia-boton"]')
        .trigger('click')
      await flushPromises()
      expect(tituloVisor()).toBe(CARTEL_SIN_VERIFICAR.titulo)
      expect(posicion()).toBe('1 de 2')

      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(FOTO_AUTENTICA.titulo)
      expect(posicion()).toBe('2 de 2')
      await pulsar('ArrowRight')
      expect(tituloVisor()).toBe(CARTEL_SIN_VERIFICAR.titulo)
      expect(posicion()).toBe('1 de 2')
    })

    it('en canviar de fitxa amb el visor obert, el tanca i el focus va a l’h1 de la fitxa nova', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })
      const boton = tarjeta(envoltorio, FOTO_RECREACION.titulo).get('button')
      await boton.trigger('click')
      await flushPromises()
      expect(visorAbierto()).not.toBeNull()

      // P. ex. amb el botó «Enrere» del navegador, sense tancar el visor.
      await navegar(enrutador, `/historia/${PRIMERO.slug}`)

      expect(visorAbierto()).toBeNull()
      const titulo = envoltorio.get('main h1')
      expect(texto(titulo)).toBe(PRIMERO.titulo)
      expect(document.activeElement).toBe(titulo.element)
      // El final de la transició del visor no torna el focus a la miniatura.
      const dialogo = envoltorio.findComponent({ name: 'VDialog' })
      if (dialogo.exists()) {
        dialogo.vm.$emit('afterLeave')
        await flushPromises()
      }
      expect(document.activeElement).toBe(titulo.element)
    })

    it('al visor, una recreació es diu recreació i mostra les seves dades', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })
      await tarjeta(envoltorio, FOTO_RECREACION.titulo).get('button').trigger('click')
      await flushPromises()

      const visor = visorAbierto()!
      const etiqueta = visor.querySelector('[data-prueba="etiqueta-autenticidad"]')!
      expect(texto(etiqueta)).toBe('Recreació artística')
      expect(texto(visor)).not.toMatch(/autèntic/i)
      const imagen = visor.querySelector('img')!
      expect(imagen.getAttribute('alt')).toBe(FOTO_RECREACION.textoAlternativo)
      expect(imagen.getAttribute('width')).toBe(String(FOTO_RECREACION.archivo.ancho))
      expect(imagen.getAttribute('height')).toBe(String(FOTO_RECREACION.archivo.alto))
      const datos = textoBloques(visor.querySelector('[data-prueba="datos-multimedia"]')!)
      expect(datos).toContain('Tipus Fotografia')
      expect(datos).toContain(`Descripció ${PENDIENTE}`)
      expect(datos).toContain('Procedència [PROVA] Encàrrec de prova')
      expect(datos).toContain("Drets d'ús [PROVA] Drets de prova")
    })

    it('es tanca amb el botó «Tanca» i el focus torna a la miniatura', async () => {
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })
      const boton = tarjeta(envoltorio, CARTEL_SIN_VERIFICAR.titulo).get('button')
      await boton.trigger('click')
      await flushPromises()
      ;(boton.element as HTMLElement).blur()

      const cerrar = visorAbierto()!.querySelector<HTMLElement>('[data-prueba="visor-cerrar"]')!
      expect(texto(cerrar)).toBe('Tanca')
      cerrar.click()
      await flushPromises()
      expect(visorAbierto()).toBeNull()
      envoltorio.findComponent({ name: 'VDialog' }).vm.$emit('afterLeave')
      await flushPromises()
      expect(document.activeElement).toBe(boton.element)
    })
  })

  describe('anterior i següent', () => {
    it('enllaça l’esdeveniment anterior i el següent, amb l’any i el títol', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const anterior = pagina.get('[data-prueba="ficha-anterior"]')
      expect(anterior.attributes('href')).toBe(`/historia/${PRIMERO.slug}`)
      expect(anterior.attributes('rel')).toBe('prev')
      expect(texto(anterior)).toBe(`Anterior cap al 1970 ${PRIMERO.titulo}`)
      const siguiente = pagina.get('[data-prueba="ficha-siguiente"]')
      expect(siguiente.attributes('href')).toBe(`/historia/${SIN_DATOS.slug}`)
      expect(siguiente.attributes('rel')).toBe('next')
      expect(texto(siguiente)).toBe(`Següent cap al 1985 ${SIN_DATOS.titulo}`)
      expect(pagina.get('[data-prueba="ficha-cronologia"]').element.tagName).toBe('NAV')
    })

    it('el primer no té anterior i l’últim no té següent', async () => {
      const primero = await montarFicha(PRIMERO.slug)
      expect(primero.find('[data-prueba="ficha-anterior"]').exists()).toBe(false)
      expect(primero.find('[data-prueba="ficha-siguiente"]').exists()).toBe(true)

      const ultimo = await montarFicha(SIN_DATOS.slug)
      expect(ultimo.find('[data-prueba="ficha-anterior"]').exists()).toBe(true)
      expect(ultimo.find('[data-prueba="ficha-siguiente"]').exists()).toBe(false)
    })

    it('en navegar a l’anterior, mostra la seva fitxa', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      await envoltorio.get('[data-prueba="ficha-anterior"]').trigger('click')
      await flushPromises()

      expect(enrutador.currentRoute.value.path).toBe(`/historia/${PRIMERO.slug}`)
      expect(texto(envoltorio.get('main h1'))).toBe(PRIMERO.titulo)
    })
  })

  describe('ruta de migues', () => {
    /** Elements de la ruta de migues (text i, si n'és, l'adreça de l'enllaç). */
    function elementosMigas(contenedor: Pick<DOMWrapper<Element>, 'findAll'>) {
      return contenedor.findAll('[data-prueba="ruta-migas-elemento"]').map((elemento) => ({
        texto: texto(elemento),
        href: elemento.find('a').exists() ? elemento.get('a').attributes('href') : null,
      }))
    }

    it('mostra «Inici › La nostra història › <títol>», amb l’últim sense enllaç i com a pàgina actual', async () => {
      const pagina = await montarFicha(COMPLETO.slug)

      const migas = pagina.get('[data-prueba="ruta-migas"]')
      expect(migas.element.tagName).toBe('NAV')
      expect(migas.attributes('aria-label')).toBe('Ruta de navegació')
      const lista = migas.get('ol')
      expect(lista.attributes('role')).toBe('list')
      expect(elementosMigas(migas)).toEqual([
        { texto: 'Inici', href: '/' },
        // Sense estat de l'historial (entrada directa): la dècada de
        // l'esdeveniment, ancorada a la seva targeta.
        {
          texto: 'La nostra història',
          href: '/historia?decada=1970#acontecimiento-esdeveniment-complet',
        },
        { texto: COMPLETO.titulo, href: null },
      ])
      const actual = migas.get('[aria-current="page"]')
      expect(texto(actual)).toBe(COMPLETO.titulo)
      expect(migas.findAll('[aria-current]')).toHaveLength(1)
      // Els separadors són decoratius: amagats als lectors de pantalla i sense text.
      const separadores = migas.findAll('.ruta-migas__separador')
      expect(separadores).toHaveLength(2)
      for (const separador of separadores) {
        expect(separador.attributes('aria-hidden')).toBe('true')
        expect(texto(separador)).toBe('')
      }
      // La ruta va abans de l'únic `h1`.
      const titulos = pagina.findAll('h1')
      expect(titulos).toHaveLength(1)
      expect(
        migas.element.compareDocumentPosition(titulos[0]!.element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('mentre carrega i sense connexió, l’últim element és el títol genèric', async () => {
      const carregant = montarConConectores(PaginaFichaAcontecimiento, {
        props: { slug: COMPLETO.slug },
        repositorioPatrimonio: crearRepositorioFicha(),
      })
      expect(elementosMigas(carregant).map((elemento) => elemento.texto)).toEqual([
        'Inici',
        'La nostra història',
        "Fitxa d'esdeveniment",
      ])
      await flushPromises()

      const sinConexion = await montarFicha(COMPLETO.slug, crearRepositorioSinConexion())
      expect(elementosMigas(sinConexion)).toEqual([
        { texto: 'Inici', href: '/' },
        { texto: 'La nostra història', href: '/historia' },
        { texto: "Fitxa d'esdeveniment", href: null },
      ])
    })

    it('a no trobat no es mostra', async () => {
      const pagina = await montarFicha('no-existeix')

      expect(texto(pagina.get('h1'))).toBe('Pàgina no trobada')
      expect(pagina.find('[data-prueba="ruta-migas"]').exists()).toBe(false)
    })

    it('«La nostra història» porta a la cronologia, on el menú la marca com a pàgina actual', async () => {
      const { envoltorio, enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      const enlace = envoltorio
        .findAll('[data-prueba="ruta-migas"] a')
        .find((candidato) => texto(candidato) === 'La nostra història')!
      await enlace.trigger('click')
      // La primera càrrega de la pàgina de destí (a demanda) no és immediata.
      await vi.waitFor(() => expect(enrutador.currentRoute.value.name).toBe('historia'))
      await flushPromises()

      expect(texto(envoltorio.get('main h1'))).toBe('La nostra història')
      expect(envoltorio.get('[data-prueba="enlace-historia"]').attributes('aria-current')).toBe(
        'page',
      )
      // Les migues porten ancorades a la targeta: el focus hi va quan la
      // cronologia ha carregat.
      await vi.waitFor(() =>
        expect(document.activeElement).toBe(
          envoltorio.get(`#acontecimiento-${COMPLETO.slug} a`).element,
        ),
      )
    })
  })

  describe('no trobat', () => {
    it('un slug inexistent mostra la pàgina no trobada sense canviar l’adreça', async () => {
      const { envoltorio, enrutador } = await montarAplicacion('/historia/no-existeix', {
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      const titulos = envoltorio.findAll('main h1')
      expect(titulos).toHaveLength(1)
      expect(texto(titulos[0]!)).toBe('Pàgina no trobada')
      expect(enrutador.currentRoute.value.path).toBe('/historia/no-existeix')
      expect(envoltorio.find('[data-prueba="ficha"]').exists()).toBe(false)
    })

    it.each(['No-Valid', 'amb%20espai', 'accent-%C3%A0', 'guio--doble'])(
      'un slug amb format invàlid (%s) és no trobat sense consultar el repositori',
      async (segmento) => {
        const repositorio = crearRepositorioFicha()
        const consulta = vi.spyOn(repositorio, 'obtenerAcontecimiento')

        const { envoltorio } = await montarAplicacion(`/historia/${segmento}`, {
          repositorioPatrimonio: repositorio,
        })

        expect(texto(envoltorio.get('main h1'))).toBe('Pàgina no trobada')
        expect(consulta).not.toHaveBeenCalled()
      },
    )

    it.each(SEGMENTOS_RESERVADOS_HISTORIA)(
      'un segment reservat (%s) és no trobat sense consultar el repositori',
      async (segmento) => {
        const repositorio = crearRepositorioFicha()
        const consulta = vi.spyOn(repositorio, 'obtenerAcontecimiento')

        const pagina = await montarFicha(segmento, repositorio)

        expect(texto(pagina.get('h1'))).toBe('Pàgina no trobada')
        expect(pagina.find('[data-prueba="ficha"]').exists()).toBe(false)
        expect(consulta).not.toHaveBeenCalled()
      },
    )

    it('en navegar a un slug amb format invàlid, anuncia la pàgina no trobada i enfoca el seu h1', async () => {
      const repositorio = crearRepositorioFicha()
      const consulta = vi.spyOn(repositorio, 'obtenerAcontecimiento')
      const { envoltorio, enrutador } = await montarAplicacion('/', {
        repositorioPatrimonio: repositorio,
      })

      await navegar(enrutador, '/historia/No-Valid')

      const titulo = envoltorio.get('main h1')
      expect(texto(titulo)).toBe('Pàgina no trobada')
      expect(document.activeElement).toBe(titulo.element)
      expect(texto(document.querySelector('[data-prueba="anuncio-navegacion"]')!)).toBe(
        'Pàgina carregada: Pàgina no trobada',
      )
      expect(consulta).not.toHaveBeenCalled()
    })
  })

  describe('sense connexió', () => {
    it('mostra el missatge en una regió d’estat i el botó de tornar-ho a provar', async () => {
      const pagina = await montarFicha(COMPLETO.slug, crearRepositorioSinConexion())

      const estado = pagina.get('[data-prueba="ficha-estado"]')
      expect(estado.attributes('role')).toBe('status')
      expect(estado.attributes('aria-live')).toBe('polite')
      expect(texto(estado)).toBe(
        "No s'ha pogut carregar l'esdeveniment. Torna-ho a provar d'aquí a una estona.",
      )
      expect(texto(pagina.get('h1'))).toBe("Fitxa d'esdeveniment")
      expect(texto(pagina.get('[data-prueba="ficha-reintentar"]'))).toBe('Torna-ho a provar')
    })

    it('mentre carrega, ho diu la regió d’estat, i la buida quan hi ha dades', async () => {
      const pagina = montarConConectores(PaginaFichaAcontecimiento, {
        props: { slug: COMPLETO.slug },
        repositorioPatrimonio: crearRepositorioFicha(),
      })

      expect(texto(pagina.get('[data-prueba="ficha-estado"]'))).toBe("Carregant l'esdeveniment…")
      expect(texto(pagina.get('h1'))).toBe("Fitxa d'esdeveniment")
      await flushPromises()
      expect(texto(pagina.get('[data-prueba="ficha-estado"]'))).toBe('')
      expect(pagina.findAll('h1')).toHaveLength(1)
    })

    /**
     * Repositori sense connexió fins que el test el connecta. Connectat, les
     * consultes de la fitxa no responen fins que el test les allibera.
     */
    function crearRepositorioReintento() {
      const sinConexion = crearRepositorioSinConexion()
      const conDatos = crearRepositorioFicha()
      const control: { conectado: boolean; liberar: () => void } = {
        conectado: false,
        liberar: () => undefined,
      }
      const repositorio: RepositorioPatrimonio = {
        ...sinConexion,
        async obtenerAcontecimiento(slug) {
          if (!control.conectado) return sinConexion.obtenerAcontecimiento(slug)
          await new Promise<void>((resolver) => {
            control.liberar = resolver
          })
          return conDatos.obtenerAcontecimiento(slug)
        },
      }
      return { repositorio, control }
    }

    it('en tornar-ho a provar, el botó queda aria-disabled i, amb dades, el focus va a l’h1', async () => {
      const { repositorio, control } = crearRepositorioReintento()
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: repositorio,
      })
      const boton = envoltorio.get('[data-prueba="ficha-reintentar"]')
      ;(boton.element as HTMLElement).focus()

      control.conectado = true
      await boton.trigger('click')
      await flushPromises()
      expect(boton.attributes('aria-disabled')).toBe('true')
      expect(texto(envoltorio.get('[data-prueba="ficha-estado"]'))).toBe(
        "Carregant l'esdeveniment…",
      )
      expect(document.activeElement).toBe(boton.element)

      control.liberar()
      await flushPromises()
      expect(texto(envoltorio.get('main h1'))).toBe(COMPLETO.titulo)
      expect(document.activeElement).toBe(envoltorio.get('main h1').element)
    })

    it('mentre torna a provar, un segon clic al botó aria-disabled no fa cap altra consulta', async () => {
      const { repositorio, control } = crearRepositorioReintento()
      const consulta = vi.spyOn(repositorio, 'obtenerAcontecimiento')
      const { envoltorio } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: repositorio,
      })
      expect(consulta).toHaveBeenCalledTimes(1)
      const boton = envoltorio.get('[data-prueba="ficha-reintentar"]')

      control.conectado = true
      await boton.trigger('click')
      await flushPromises()
      expect(boton.attributes('aria-disabled')).toBe('true')
      await boton.trigger('click')
      await flushPromises()
      expect(consulta).toHaveBeenCalledTimes(2)

      control.liberar()
      await flushPromises()
      expect(texto(envoltorio.get('main h1'))).toBe(COMPLETO.titulo)
      expect(consulta).toHaveBeenCalledTimes(2)
    })

    it('un reintent en curs no mou el focus si, mentrestant, s’ha anat a una altra pàgina', async () => {
      const { repositorio, control } = crearRepositorioReintento()
      const { envoltorio, enrutador } = await montarAplicacion(`/historia/${COMPLETO.slug}`, {
        repositorioPatrimonio: repositorio,
      })
      control.conectado = true
      await envoltorio.get('[data-prueba="ficha-reintentar"]').trigger('click')
      await flushPromises()

      await navegar(enrutador, '/historia')
      expect(texto(envoltorio.get('main h1'))).toBe('La nostra història')
      // L'usuari ja és en una altra part de la pàgina nova.
      ;(document.activeElement as HTMLElement).blur()
      expect(document.activeElement).toBe(document.body)

      control.liberar()
      await flushPromises()
      expect(document.activeElement).toBe(document.body)
      expect(texto(envoltorio.get('main h1'))).toBe('La nostra història')
    })
  })

  it('les plantilles de la fitxa no fan servir v-html', () => {
    const carpetas = [
      resolve(import.meta.dirname, '../../../../src/areas/publica/componentes/archivo'),
    ]
    const ficheros = [
      resolve(
        import.meta.dirname,
        '../../../../src/areas/publica/paginas/PaginaFichaAcontecimiento.vue',
      ),
      ...carpetas.flatMap((carpeta) =>
        readdirSync(carpeta)
          .filter((nombre) => nombre.endsWith('.vue'))
          .map((nombre) => resolve(carpeta, nombre)),
      ),
    ]

    expect(ficheros.length).toBeGreaterThan(1)
    for (const fichero of ficheros) {
      // Com a atribut o com a assignació (els comentaris en poden parlar).
      expect(readFileSync(fichero, 'utf-8'), fichero).not.toMatch(/\sv-html\s*=|innerHTML\s*=/)
    }
  })
})
