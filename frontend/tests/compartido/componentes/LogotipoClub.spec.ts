import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import LogotipoClub from '@/compartido/componentes/LogotipoClub.vue'
import { montarConConectores } from '../../utilidades/montar'

/** Llegeix un fitxer relatiu a aquest test. */
function leer(ruta: string): Buffer {
  return readFileSync(resolve(import.meta.dirname, ruta))
}

describe('LogotipoClub', () => {
  it('és una còpia idèntica del logotip original de docs/', () => {
    const copia = leer('../../../src/compartido/tema/recursos/logo.svg')
    // Amb `core.autocrlf=true`, git pot treure l'original de `docs/` amb CRLF
    // (la còpia del frontend és sempre LF per `frontend/.gitattributes`).
    // Només es normalitza aquesta conversió de git; qualsevol altre byte
    // diferent fa fallar el test.
    const original = Buffer.from(
      leer('../../../../docs/projecte/img/logo.svg').toString('latin1').replaceAll('\r\n', '\n'),
      'latin1',
    )

    expect(copia.length).toBeGreaterThan(0)
    expect(copia.equals(original)).toBe(true)
  })

  it('mostra el logotip amb una imatge i el text alternatiu traduït', () => {
    const logotipo = montarConConectores(LogotipoClub)

    const imagen = logotipo.get('img')
    expect(imagen.attributes('alt')).toBe("Logotip del Moto Club l'Ametlla")
    expect(imagen.attributes('src')).toMatch(/logo\.svg/)
    // Mai incrustat: ni SVG en línia ni HTML injectat.
    expect(logotipo.find('svg').exists()).toBe(false)
  })

  it("calcula l'alçada a partir de l'amplada, amb les proporcions de l'original", () => {
    const logotipo = montarConConectores(LogotipoClub, { props: { ancho: 232 } })

    const imagen = logotipo.get('img')
    expect(imagen.attributes('width')).toBe('232')
    expect(imagen.attributes('height')).toBe('172')
  })

  it("té 160 px d'amplada per defecte", () => {
    const logotipo = montarConConectores(LogotipoClub)

    expect(logotipo.get('img').attributes('width')).toBe('160')
  })

  it('té el text alternatiu buit si és decoratiu', () => {
    const logotipo = montarConConectores(LogotipoClub, { props: { decorativo: true } })

    expect(logotipo.get('img').attributes('alt')).toBe('')
  })
})
