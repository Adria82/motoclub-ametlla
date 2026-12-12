import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import PaginaEstilo from '@/areas/gestion/paginas/PaginaEstilo.vue'
import { NOMBRES_TEMA, PAREJAS_CONTRASTE } from '@/compartido/tema/temas'
import { ICONOS } from '@/compartido/tema/iconos'
import { montarConConectores } from '../../utilidades/montar'

describe('PaginaEstilo', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('mostra el títol traduït i encapçalaments jeràrquics (h1 → h2 → h3 → h4)', () => {
    const pagina = montarConConectores(PaginaEstilo)

    expect(pagina.findAll('h1')).toHaveLength(1)
    expect(pagina.get('h1').text()).toBe("Guia d'estil")
    const niveles = pagina
      .findAll('h1, h2, h3, h4, h5, h6')
      .map((encabezado) => Number(encabezado.element.tagName.slice(1)))
    // Cap encapçalament no salta cap nivell respecte de l'anterior.
    for (let i = 1; i < niveles.length; i++) {
      expect(niveles[i]! - niveles[i - 1]!).toBeLessThanOrEqual(1)
    }
    expect(pagina.findAll('h2').map((h2) => h2.text())).toEqual([
      'Preferència de tema',
      'Logotip',
      'Colors i contrast',
      'Tipografia',
      'Icones',
      'Textures i vores',
      'Components',
    ])
  })

  it('inclou el commutador de tema i el logotip', () => {
    const pagina = montarConConectores(PaginaEstilo)

    expect(pagina.get('[data-prueba="conmutador-tema"]').text()).toBe('Tema clar')
    expect(pagina.findAll('[data-prueba="logotipo-club"]').length).toBeGreaterThan(0)
  })

  it('amb el tema inicial papel, el commutador diu "Tema fosc"', () => {
    const pagina = montarConConectores(PaginaEstilo, { temaInicial: 'papel' })

    expect(pagina.get('[data-prueba="conmutador-tema"]').text()).toBe('Tema fosc')
  })

  it('mostra les parelles de contrast dels dos temes, totes amb AA', () => {
    const pagina = montarConConectores(PaginaEstilo)

    const filas = pagina.findAll('[data-prueba="pareja-contraste"]')
    expect(filas).toHaveLength(PAREJAS_CONTRASTE.length * NOMBRES_TEMA.length)
    for (const fila of filas) {
      expect(fila.get('[data-prueba="ratio-contraste"]').text()).toMatch(/^\d+,\d{2}:1$/)
      expect(fila.get('[data-prueba="resultado-contraste"]').text()).toBe('Compleix')
    }
  })

  it('mostra els tokens amb el valor que surt del tema', () => {
    const pagina = montarConConectores(PaginaEstilo)

    // Valors de mostra: el negre carbó del fons i el vermell del logotip.
    expect(pagina.text()).toContain('#161514')
    expect(pagina.text()).toContain('#C8102E')
  })

  it("mostra totes les icones de l'aplicació com a SVG", () => {
    const pagina = montarConConectores(PaginaEstilo)

    const lista = pagina.get('[data-prueba="iconos-propios"]')
    expect(lista.findAll('li')).toHaveLength(Object.keys(ICONOS).length)
    expect(lista.findAll('svg path')).toHaveLength(Object.keys(ICONOS).length)
  })

  it('les icones internes de Vuetify (casella, desplegable, tancar, esborrar) es veuen', () => {
    const pagina = montarConConectores(PaginaEstilo)

    const internos = pagina.get('[data-prueba="iconos-internos"]')
    // Casella, desplegable del selector, tancar l'etiqueta i esborrar el camp.
    expect(internos.find('.v-selection-control svg path').exists()).toBe(true)
    expect(internos.find('.v-select .v-field__append-inner svg path').exists()).toBe(true)
    expect(internos.find('.v-chip__close svg path').exists()).toBe(true)
    expect(internos.find('.v-field__clearable svg path').exists()).toBe(true)
    // Cap icona no s'ha quedat com a nom de classe sense dibuix (font d'icones).
    expect(pagina.find('i.mdi').exists()).toBe(false)
  })

  it('mostra les seccions de paper i de grafit amb textura', () => {
    const pagina = montarConConectores(PaginaEstilo)

    expect(pagina.findAll('.textura-papel').length).toBeGreaterThan(0)
    expect(pagina.findAll('.textura-grafito').length).toBeGreaterThan(0)
    expect(pagina.findAll('.v-theme--papel').length).toBeGreaterThan(0)
  })
})
