import type { DOMWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { useTheme } from 'vuetify'

import ConmutadorTema from '@/compartido/componentes/ConmutadorTema.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { CLAVE_PREFERENCIA_TEMA } from '@/compartido/tema/preferencia'
import { montarConConectores } from '../../utilidades/montar'

/** Embolcall que mostra el nom del tema global, per comprovar el canvi. */
const ConmutadorConTema = defineComponent({
  setup() {
    const tema = useTheme()
    return () =>
      h('div', [
        h(ConmutadorTema),
        h('output', { 'data-prueba': 'tema-global' }, tema.global.name.value),
      ])
  },
})

/** Traç SVG de la icona del botó. */
function trazoIcono(boton: Pick<DOMWrapper<Element>, 'get'>) {
  return boton.get('.v-icon svg path').attributes('d')
}

describe('ConmutadorTema', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('amb el tema carbon diu "Tema clar", sense aria-pressed', () => {
    const conmutador = montarConConectores(ConmutadorTema)

    const boton = conmutador.get('button')
    expect(boton.text()).toBe('Tema clar')
    expect(boton.attributes('aria-pressed')).toBeUndefined()
    expect(trazoIcono(boton)).toBe(ICONOS.temaClaro)
  })

  it('té la icona com a element decoratiu', () => {
    const conmutador = montarConConectores(ConmutadorTema)

    const icono = conmutador.get('button .v-icon')
    expect(icono.attributes('aria-hidden')).toBe('true')
    expect(icono.find('svg path').exists()).toBe(true)
  })

  it('canvia el tema global a papel, el desa, diu "Tema fosc" i torna a carbon', async () => {
    const pagina = montarConConectores(ConmutadorConTema)
    const boton = pagina.get('button')
    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('carbon')

    await boton.trigger('click')

    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('papel')
    expect(boton.text()).toBe('Tema fosc')
    expect(trazoIcono(boton)).toBe(ICONOS.temaOscuro)
    expect(boton.attributes('aria-pressed')).toBeUndefined()
    expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('papel')

    await boton.trigger('click')

    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('carbon')
    expect(boton.text()).toBe('Tema clar')
    expect(trazoIcono(boton)).toBe(ICONOS.temaClaro)
    expect(boton.attributes('aria-pressed')).toBeUndefined()
    expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('carbon')
  })

  it('diu "Tema fosc" si el tema inicial és papel', () => {
    const conmutador = montarConConectores(ConmutadorTema, { temaInicial: 'papel' })

    const boton = conmutador.get('button')
    expect(boton.text()).toBe('Tema fosc')
    expect(trazoIcono(boton)).toBe(ICONOS.temaOscuro)
    expect(boton.attributes('aria-pressed')).toBeUndefined()
  })
})
