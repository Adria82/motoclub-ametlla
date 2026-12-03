import { describe, expect, it } from 'vitest'

import SeccionPapel from '@/compartido/componentes/SeccionPapel.vue'
import { montarConConectores } from '../../utilidades/montar'

describe('SeccionPapel', () => {
  it('aplica el tema papel i la textura de paper al contingut', () => {
    const seccion = montarConConectores(SeccionPapel, { ranura: '<p>contingut</p>' })

    const elemento = seccion.get('section')
    expect(elemento.classes()).toContain('v-theme--papel')
    expect(elemento.classes()).toContain('textura-papel')
    expect(elemento.find('p').exists()).toBe(true)
  })

  it.each([
    [{ bordeSuperior: true }, 'borde-rasgado-superior'],
    [{ bordeInferior: true }, 'borde-rasgado-inferior'],
    [{ bordeSuperior: true, bordeInferior: true }, 'borde-rasgado-ambos'],
  ])('amb %o posa la classe %s', (props, clase) => {
    const seccion = montarConConectores(SeccionPapel, { props })

    const clases = seccion.get('section').classes()
    expect(clases).toContain(clase)
    expect(clases.filter((c) => c.startsWith('borde-rasgado-'))).toHaveLength(1)
  })

  it('pot anar sense textura i amb un altre element', () => {
    const seccion = montarConConectores(SeccionPapel, { props: { textura: false, tag: 'div' } })

    const elemento = seccion.get('div')
    expect(elemento.classes()).toContain('v-theme--papel')
    expect(elemento.classes()).not.toContain('textura-papel')
  })
})
