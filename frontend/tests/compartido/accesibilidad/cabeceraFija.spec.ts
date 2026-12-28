import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  altoCabeceraFija,
  desplazamientoCabeceraFija,
  VARIABLE_ALTO_CABECERA_FIJA,
} from '@/compartido/accesibilidad/cabeceraFija'

import { montarAplicacion, navegar } from '../../utilidades/montar'

const SRC = resolve(import.meta.dirname, '../../../src')

/** CSS d'un fitxer sense els comentaris. */
function cssSinComentarios(ruta: string): string {
  return readFileSync(resolve(SRC, ruta), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Valor actual de la variable de l'alçada a l'arrel del document. */
function variableAlto(): string {
  return document.documentElement.style.getPropertyValue(VARIABLE_ALTO_CABECERA_FIJA)
}

/**
 * Fa que la capçalera (`header`) sigui fixa i faci `alto` px: jsdom no aplica
 * el CSS dels components ni calcula mides.
 */
function simularCabecera(alto: number, posicion = 'sticky') {
  const original = window.getComputedStyle
  vi.spyOn(window, 'getComputedStyle').mockImplementation((elemento, pseudo) => {
    const estilo = original(elemento, pseudo)
    if (elemento instanceof HTMLElement && elemento.tagName === 'HEADER') {
      return new Proxy(estilo, {
        get: (destino, clave) =>
          clave === 'position' ? posicion : Reflect.get(destino, clave, destino),
      })
    }
    return estilo
  })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return new DOMRect(0, 0, 360, this.tagName === 'HEADER' ? alto : 0)
  })
}

/** `ResizeObserver` fals: el test crida a mà l'última funció observada. */
class ObservadorFalso {
  static ultimo: ObservadorFalso | null = null
  observados: Element[] = []
  desconectado = false
  constructor(readonly avisar: () => void) {
    ObservadorFalso.ultimo = this
  }
  observe(elemento: Element) {
    this.observados.push(elemento)
  }
  unobserve() {}
  disconnect() {
    this.desconectado = true
  }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.documentElement.style.removeProperty(VARIABLE_ALTO_CABECERA_FIJA)
})

describe('altoCabeceraFija', () => {
  it('és l’alçada arrodonida cap amunt si la capçalera és fixa, i 0 si no', () => {
    const cabecera = document.createElement('header')
    simularCabecera(71.2)
    expect(altoCabeceraFija(cabecera)).toBe(72)

    vi.restoreAllMocks()
    simularCabecera(71.2, 'relative')
    expect(altoCabeceraFija(cabecera)).toBe(0)
  })
})

describe('desplazamientoCabeceraFija', () => {
  it('llegeix la variable de l’arrel, o 0 si no hi és', () => {
    expect(desplazamientoCabeceraFija()).toBe(0)
    document.documentElement.style.setProperty(VARIABLE_ALTO_CABECERA_FIJA, '64px')
    expect(desplazamientoCabeceraFija()).toBe(64)
  })
})

describe('capçalera pública fixa', () => {
  beforeEach(() => {
    ObservadorFalso.ultimo = null
    vi.stubGlobal('ResizeObserver', ObservadorFalso)
  })

  it('publica la seva alçada mentre és fixa i la torna a mesurar quan canvia de mida', async () => {
    simularCabecera(80)
    const { envoltorio } = await montarAplicacion('/')

    expect(variableAlto()).toBe('80px')
    expect(ObservadorFalso.ultimo?.observados).toEqual([envoltorio.get('header').element])

    vi.restoreAllMocks()
    simularCabecera(120)
    ObservadorFalso.ultimo!.avisar()
    expect(variableAlto()).toBe('120px')
  })

  it('publica 0 quan no és fixa (finestra baixa) i ho revisa en canviar la mida de la finestra', async () => {
    simularCabecera(80, 'relative')
    await montarAplicacion('/')
    expect(variableAlto()).toBe('0px')

    vi.restoreAllMocks()
    simularCabecera(80)
    window.dispatchEvent(new Event('resize'))
    expect(variableAlto()).toBe('80px')
  })

  it('la treu en sortir de la web pública (socis i gestió no tenen capçalera fixa)', async () => {
    simularCabecera(80)
    const afegir = vi.spyOn(window, 'addEventListener')
    const treure = vi.spyOn(window, 'removeEventListener')
    const { enrutador } = await montarAplicacion('/')
    const observador = ObservadorFalso.ultimo!
    // Escoltadors de `resize` de la finestra (també n'hi ha de Vuetify, que es
    // queden fins a desmuntar l'aplicació).
    const deResize = (crides: unknown[][]) =>
      crides.filter(([tipo]) => tipo === 'resize').map(([, escoltador]) => escoltador)
    const afegits = deResize(afegir.mock.calls)
    expect(afegits.length).toBeGreaterThan(0)
    treure.mockClear()

    await navegar(enrutador, '/socios')

    expect(variableAlto()).toBe('')
    expect(observador.desconectado).toBe(true)
    // La capçalera treu el seu escoltador de `resize` en desmuntar-se.
    expect(deResize(treure.mock.calls).some((escoltador) => afegits.includes(escoltador))).toBe(
      true,
    )
    expect(desplazamientoCabeceraFija()).toBe(0)
  })

  it('el CSS la fa fixa a dalt, excepte amb poca alçada de finestra', () => {
    const css = cssSinComentarios('areas/publica/componentes/CabeceraPublica.vue')
    expect(css).toMatch(/\.cabecera-publica \{[^}]*position: sticky;[^}]*top: 0;/)
    expect(css).toMatch(
      /@media \(max-height: 500px\) \{\s*\.cabecera-publica \{\s*position: relative;/,
    )
    // El panell del menú plegable no passa de la part visible de la finestra.
    expect(css).toMatch(
      /\.cabecera-publica__menu \{[^}]*max-height: calc\(100dvh - var\(--mc-alto-cabecera-fija, 0px\)\);[^}]*overflow-y: auto;/,
    )
  })

  it('el document deixa lliure a dalt l’alçada de la capçalera fixa (scroll-padding-top)', () => {
    const css = cssSinComentarios('compartido/tema/estilos.css')
    expect(css).toMatch(/:root \{[^}]*scroll-padding-top: var\(--mc-alto-cabecera-fija, 0px\);/)
  })
})
