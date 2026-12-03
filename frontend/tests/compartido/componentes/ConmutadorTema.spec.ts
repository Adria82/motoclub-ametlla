import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { useTheme } from 'vuetify'

import ConmutadorTema from '@/compartido/componentes/ConmutadorTema.vue'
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

describe('ConmutadorTema', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('és un botó amb etiqueta traduïda, no premut amb el tema carbon', () => {
    const conmutador = montarConConectores(ConmutadorTema)

    const boton = conmutador.get('button')
    expect(boton.text()).toBe('Tema clar')
    expect(boton.attributes('aria-pressed')).toBe('false')
  })

  it('té la icona com a element decoratiu', () => {
    const conmutador = montarConConectores(ConmutadorTema)

    const icono = conmutador.get('button .v-icon')
    expect(icono.attributes('aria-hidden')).toBe('true')
    expect(icono.find('svg path').exists()).toBe(true)
  })

  it('canvia el tema global a papel, el desa i torna a carbon', async () => {
    const pagina = montarConConectores(ConmutadorConTema)
    const boton = pagina.get('button')
    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('carbon')

    await boton.trigger('click')

    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('papel')
    expect(boton.attributes('aria-pressed')).toBe('true')
    expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('papel')

    await boton.trigger('click')

    expect(pagina.get('[data-prueba="tema-global"]').text()).toBe('carbon')
    expect(boton.attributes('aria-pressed')).toBe('false')
    expect(localStorage.getItem(CLAVE_PREFERENCIA_TEMA)).toBe('carbon')
  })

  it('es mostra premut si el tema inicial és papel', () => {
    const conmutador = montarConConectores(ConmutadorTema, { temaInicial: 'papel' })

    expect(conmutador.get('button').attributes('aria-pressed')).toBe('true')
  })
})
