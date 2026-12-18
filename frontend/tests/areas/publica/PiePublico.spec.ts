// Peu de la web pública: logotips dels col·laboradors, diàleg de cada
// col·laborador, avís de demostració del contacte i contrast de les caixes
// dels logotips i del focus.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import PiePublico from '@/areas/publica/componentes/PiePublico.vue'
import { COLABORADORES } from '@/areas/publica/pie/colaboradores'
import { mezclarColores, RATIO_MINIMO_NO_TEXTO, ratioContraste } from '@/compartido/tema/contraste'
import { colorDeToken } from '@/compartido/tema/temas'
import { TEXTURAS } from '@/compartido/tema/texturas'
import { montarAplicacion, montarConConectores } from '../../utilidades/montar'

/** Font d'un component de l'àrea pública, per comprovar-ne els estils. */
function fuenteComponente(nombre: string): string {
  return readFileSync(
    resolve(import.meta.dirname, '../../../src/areas/publica/componentes', nombre),
    'utf-8',
  )
}

const PIE_PUBLICO = fuenteComponente('PiePublico.vue')
const DIALOGO_COLABORADOR = fuenteComponente('DialogoColaborador.vue')

/** Carpeta dels logotips dels col·laboradors. */
const RECURSOS = resolve(import.meta.dirname, '../../../src/areas/publica/recursos')

/**
 * Col·laboradors esperats, en ordre: logotip del peu, logotip del diàleg, nom
 * (text alternatiu i títol del diàleg) i descripció.
 */
const ESPERADOS = [
  [
    'colaborador-ajuntament.webp',
    'colaborador-ajuntament-grande.webp',
    "Ajuntament de l'Ametlla del Vallès",
    'Col·laboració institucional i vinculació amb el municipi.',
  ],
  [
    'colaborador-ametlla-dolca.webp',
    'colaborador-ametlla-dolca-grande.webp',
    "L'Ametlla Dolça",
    'Comerç de proximitat. Representa la connexió amb les famílies i el teixit comercial del poble.',
  ],
  [
    'colaborador-gasgas.webp',
    'colaborador-gasgas-grande.webp',
    'GASGAS',
    'Vinculació amb el trial, la competició i la indústria del motociclisme.',
  ],
] as const

/**
 * Mides reals (amplada i alçada) d'un WebP de `RECURSOS`, llegides de la
 * capçalera `VP8X` (la que escriu el navegador en convertir-los).
 */
function medidasWebp(nombre: string): [string, string] {
  const datos = readFileSync(resolve(RECURSOS, nombre))
  expect(datos.toString('ascii', 0, 4)).toBe('RIFF')
  expect(datos.toString('ascii', 8, 12)).toBe('WEBP')
  expect(datos.toString('ascii', 12, 16)).toBe('VP8X')
  return [String(datos.readUIntLE(24, 3) + 1), String(datos.readUIntLE(27, 3) + 1)]
}

/**
 * Indica si el WebP porta metadades EXIF o XMP: bits 3 i 2 de la capçalera
 * `VP8X`, o els fragments corresponents.
 */
function tieneMetadatos(nombre: string): boolean {
  const datos = readFileSync(resolve(RECURSOS, nombre))
  const indicadores = datos.readUInt8(20)
  return (
    (indicadores & 0b1100) !== 0 ||
    datos.includes(Buffer.from('EXIF')) ||
    datos.includes(Buffer.from('XMP '))
  )
}

/** Nom del fitxer (sense el hash del build ni la consulta) d'un `src`. */
function nombreRecurso(src: string | null | undefined): string {
  return (src ?? '').split('/').pop()!.split('?')[0]!
}

/** Diàleg obert del col·laborador (Vuetify el porta fora del peu). */
function dialogoAbierto(): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    '[data-prueba="dialogo-colaborador"].v-overlay--active',
  )
}

// Vora de les caixes dels logotips (`PiePublico.vue` i
// `DialogoColaborador.vue`): `on-surface` del tema `papel` al 57 % sobre la
// caixa (`surface` del tema `papel`, en tots dos temes), dins del marc del
// peu o de la targeta del diàleg del tema actiu.
const OPACIDAD_BORDE_COLABORADOR = 0.57
const PATRON_BORDE = /border:\s*1px\s+solid\s+rgba\(var\(--v-theme-on-surface\),\s*0?\.57\)/

describe('PiePublico', () => {
  describe('col·laboradors', () => {
    it('mostra els tres logotips, en ordre, amb el nom de cada organització com a text alternatiu', () => {
      const pie = montarConConectores(PiePublico)
      const colaboradores = pie.findAll('[data-prueba="pie-colaborador"]')

      expect(colaboradores).toHaveLength(ESPERADOS.length)
      const imagenes = colaboradores.map((colaborador) => colaborador.get('img'))
      expect(imagenes.map((imagen) => nombreRecurso(imagen.attributes('src')))).toEqual(
        ESPERADOS.map(([logotipo]) => logotipo),
      )
      expect(imagenes.map((imagen) => imagen.attributes('alt'))).toEqual(
        ESPERADOS.map(([, , nombre]) => nombre),
      )
    })

    it('els logotips del peu són WebP reals, sense metadades, amb les seves mides i càrrega diferida', () => {
      const pie = montarConConectores(PiePublico)

      for (const imagen of pie.findAll('[data-prueba="pie-colaborador"] img')) {
        const nombre = nombreRecurso(imagen.attributes('src'))
        expect(nombre).toMatch(/^colaborador-[a-z-]+\.webp$/)
        expect([imagen.attributes('width'), imagen.attributes('height')]).toEqual(
          medidasWebp(nombre),
        )
        expect(tieneMetadatos(nombre), nombre).toBe(false)
        expect(imagen.attributes('loading')).toBe('lazy')
        expect(imagen.attributes('decoding')).toBe('async')
      }
    })

    it('les dades declaren els fitxers i les mides reals de cada WebP, sense metadades', () => {
      expect(COLABORADORES).toHaveLength(ESPERADOS.length)
      for (const [indice, [logotipo, logotipoGrande]] of ESPERADOS.entries()) {
        const colaborador = COLABORADORES[indice]!
        for (const [imagen, nombre] of [
          [colaborador.logotipo, logotipo],
          [colaborador.logotipoGrande, logotipoGrande],
        ] as const) {
          expect(nombreRecurso(imagen.url)).toBe(nombre)
          expect([String(imagen.ancho), String(imagen.alto)]).toEqual(medidasWebp(nombre))
          expect(tieneMetadatos(nombre), nombre).toBe(false)
        }
        // El logotip del diàleg és més gran que el del peu.
        expect(colaborador.logotipoGrande.alto).toBeGreaterThan(colaborador.logotipo.alto)
      }
    })

    it('no són dades de demostració ni porten enllaços', () => {
      const pie = montarConConectores(PiePublico)

      for (const colaborador of pie.findAll('[data-prueba="pie-colaborador"]')) {
        expect(colaborador.text()).toBe('')
        expect(colaborador.get('img').attributes('alt')).not.toContain('[DEMO]')
        expect(colaborador.find('a').exists()).toBe(false)
      }
    })

    it('cada logotip és un botó amb nom accessible que anuncia un diàleg', () => {
      const pie = montarConConectores(PiePublico)
      const botones = pie.findAll('[data-prueba="pie-colaborador"] > button')

      expect(botones).toHaveLength(ESPERADOS.length)
      expect(botones.map((boton) => boton.attributes('aria-label'))).toEqual(
        ESPERADOS.map(([, , nombre]) => `Més informació sobre ${nombre}`),
      )
      for (const boton of botones) {
        expect(boton.attributes('type')).toBe('button')
        expect(boton.attributes('aria-haspopup')).toBe('dialog')
      }
    })

    it('cada logotip va sobre el paper clar del tema papel, en tots dos temes', () => {
      for (const temaInicial of ['carbon', 'papel'] as const) {
        const pie = montarConConectores(PiePublico, { temaInicial })
        const cajas = pie.findAll('[data-prueba="pie-colaborador-caja"]')
        expect(cajas).toHaveLength(ESPERADOS.length)
        for (const caja of cajas) {
          expect(caja.classes()).toContain('v-theme--papel')
          expect(caja.classes()).toContain('bg-surface')
          expect(caja.element.closest('button')).not.toBeNull()
        }
      }
    })
  })

  describe('diàleg del col·laborador', () => {
    // jsdom no defineix `visualViewport`, que Vuetify consulta en obrir els
    // diàlegs (`visualViewport?.` falla si la variable no existeix). Sense
    // valor (`null`), Vuetify fa servir la finestra.
    // Es restaura en acabar el bloc: l'aplicació es desmunta després de cada
    // test (`onTestFinished`), i Vuetify també el consulta en desmuntar-la.
    beforeAll(() => {
      vi.stubGlobal('visualViewport', null)
    })
    afterAll(() => {
      vi.unstubAllGlobals()
    })

    it.each(ESPERADOS.map((esperado, indice) => [esperado[2], indice, esperado] as const))(
      'en clicar el logotip de %s, obre el diàleg amb el nom, el logotip gran i la descripció',
      async (_nombre, indice, [, logotipoGrande, nombre, descripcion]) => {
        const { envoltorio } = await montarAplicacion('/no-existeix')
        expect(dialogoAbierto()).toBeNull()

        await envoltorio.findAll('[data-prueba="pie-colaborador-boton"]')[indice]!.trigger('click')
        await flushPromises()

        const dialogo = dialogoAbierto()!
        expect(dialogo).not.toBeNull()
        expect(dialogo.getAttribute('role')).toBe('dialog')
        expect(dialogo.getAttribute('aria-modal')).toBe('true')
        const idTitulo = dialogo.getAttribute('aria-labelledby')!
        const titulo = document.getElementById(idTitulo)!
        expect(titulo.tagName).toBe('H2')
        expect(titulo.textContent?.trim()).toBe(nombre)
        expect(dialogo.contains(titulo)).toBe(true)

        const descripcionDialogo = dialogo.querySelector(
          '[data-prueba="dialogo-colaborador-descripcion"]',
        )
        expect(descripcionDialogo?.textContent?.trim()).toBe(descripcion)

        const imagen = dialogo.querySelector('img')!
        expect(nombreRecurso(imagen.getAttribute('src'))).toBe(logotipoGrande)
        expect([imagen.getAttribute('width'), imagen.getAttribute('height')]).toEqual(
          medidasWebp(logotipoGrande),
        )
        // El nom ja és el títol visible: el logotip no el repeteix.
        expect(imagen.getAttribute('alt')).toBe('')
        const caja = dialogo.querySelector('[data-prueba="dialogo-colaborador-caja"]')!
        expect(caja.classList.contains('v-theme--papel')).toBe(true)
        expect(caja.classList.contains('bg-surface')).toBe(true)
        expect(dialogo.querySelector('a')).toBeNull()
      },
    )

    // jsdom no completa les transicions de Vuetify: el diàleg es marca tancat
    // de seguida, però `afterLeave` no arriba mai. Els tests el disparen
    // ells mateixos, com faria Vuetify en acabar la transició, i comproven que
    // llavors el focus torna al botó que ha obert el diàleg.
    it.each([
      ['el botó «Tanca»', 1],
      ['Escapada', 0],
    ] as const)('es tanca amb %s i el focus torna al botó del logotip', async (via, indice) => {
      const { envoltorio } = await montarAplicacion('/no-existeix')
      const boton = envoltorio.findAll('[data-prueba="pie-colaborador-boton"]')[indice]!
      await boton.trigger('click')
      await flushPromises()
      const dialogo = dialogoAbierto()!
      // Com faria Vuetify en obrir-lo, el focus surt del botó.
      ;(boton.element as HTMLElement).blur()
      expect(document.activeElement).not.toBe(boton.element)

      if (via === 'Escapada') {
        dialogo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      } else {
        const cerrar = dialogo.querySelector<HTMLElement>(
          '[data-prueba="dialogo-colaborador-cerrar"]',
        )!
        expect(cerrar.textContent?.trim()).toBe('Tanca')
        cerrar.click()
      }
      await flushPromises()
      expect(dialogoAbierto()).toBeNull()

      envoltorio.findComponent({ name: 'VDialog' }).vm.$emit('afterLeave')
      await flushPromises()
      expect(document.activeElement).toBe(boton.element)
    })
  })

  it("l'avís de demostració només parla del contacte", () => {
    const pie = montarConConectores(PiePublico)
    const aviso = pie.get('[data-prueba="pie-aviso-demo"]').text()

    expect(aviso).toBe("[DEMO] Dades de demostració: el contacte d'aquest peu no és real.")
    expect(aviso).not.toMatch(/col·laborador/i)
  })

  it('les caixes dels logotips del peu i del diàleg fan servir aquesta vora', () => {
    expect(PIE_PUBLICO).toMatch(PATRON_BORDE)
    expect(DIALOGO_COLABORADOR).toMatch(PATRON_BORDE)
  })

  it('el focus dels botons dels logotips és un contorn `acento` fora de la caixa', () => {
    expect(PIE_PUBLICO).toMatch(
      /\.pie-publico__boton:focus-visible\s*\{\s*outline:\s*2px\s+solid\s+rgb\(var\(--v-theme-acento\)\);\s*outline-offset:\s*2px;/,
    )
  })

  it.each(TEXTURAS.map((textura) => [textura.tema, textura] as const))(
    '%s: la vora de les caixes dels logotips i el focus arriben al 3:1 respecte al marc (amb textura), la caixa i la targeta',
    (nombreTema, textura) => {
      const caja = colorDeToken('papel', 'surface')
      const borde = mezclarColores(
        colorDeToken('papel', 'on-surface'),
        caja,
        OPACIDAD_BORDE_COLABORADOR,
      )
      const marco = colorDeToken(nombreTema, 'marco')
      const marcoConTextura = mezclarColores(textura.tinta, marco, textura.opacidadMaxima)
      const tarjeta = colorDeToken(nombreTema, 'surface')
      const foco = colorDeToken(nombreTema, 'acento')

      for (const fondo of [caja, marco, marcoConTextura, tarjeta]) {
        expect(ratioContraste(borde, fondo)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
      }
      for (const fondo of [marco, marcoConTextura]) {
        expect(ratioContraste(foco, fondo)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
      }
    },
  )
})
