import { describe, expect, it } from 'vitest'

import { claveFechaCompleta } from '@/areas/publica/patrimonio/etiquetas'
import { textoFechaHistorica, valorDatetime } from '@/areas/publica/patrimonio/formatoFechas'
import type { FechaHistorica } from '@/areas/publica/patrimonio/tipos'

import { crearI18nEstricto } from '../../../utilidades/montar'

/** Text complet d'una data, com el mostra `TextoFechaHistorica`. */
function textoCompleto(fecha: FechaHistorica): string {
  const { t } = crearI18nEstricto().global
  return t(claveFechaCompleta(fecha), { fecha: textoFechaHistorica(fecha, 'ca') })
}

describe('format de les dates històriques', () => {
  it.each<[FechaHistorica, string]>([
    [{ anio: 1979, aproximada: false }, '1979'],
    [{ anio: 1979, mes: 6, aproximada: false }, 'juny del 1979'],
    [{ anio: 1979, mes: 6, dia: 17, aproximada: false }, '17 de juny del 1979'],
    [{ anio: 1977, aproximada: true }, 'cap al 1977'],
    [{ anio: 1984, mes: 4, aproximada: true }, 'abril del 1984 (data aproximada)'],
    [{ anio: 1984, mes: 8, dia: 3, aproximada: true }, '3 d’agost del 1984 (data aproximada)'],
  ])('%o es mostra com «%s», sense inventar mes ni dia', (fecha, esperado) => {
    expect(textoCompleto(fecha)).toBe(esperado)
  })

  it('no es mou de dia amb cap zona horària (es formata en UTC)', () => {
    // El primer i l'últim dia de l'any són els que es mourien d'any.
    expect(textoFechaHistorica({ anio: 1980, mes: 1, dia: 1, aproximada: false }, 'ca')).toBe(
      '1 de gener del 1980',
    )
    expect(textoFechaHistorica({ anio: 1980, mes: 12, dia: 31, aproximada: false }, 'ca')).toBe(
      '31 de desembre del 1980',
    )
  })

  it('formata en l’idioma indicat', () => {
    expect(textoFechaHistorica({ anio: 1979, mes: 6, aproximada: false }, 'en')).toBe('June 1979')
  })

  it('els anys de dues xifres no es converteixen en anys del segle XX', () => {
    expect(textoFechaHistorica({ anio: 75, aproximada: false }, 'ca')).toBe('75')
  })

  it.each<[FechaHistorica, string | null]>([
    [{ anio: 1979, aproximada: false }, '1979'],
    [{ anio: 1979, mes: 6, aproximada: false }, '1979-06'],
    [{ anio: 1979, mes: 6, dia: 7, aproximada: false }, '1979-06-07'],
    [{ anio: 1977, aproximada: true }, null],
    [{ anio: 1979, mes: 6, dia: 7, aproximada: true }, null],
  ])('l’atribut datetime de %o és %s (cap per a les aproximades)', (fecha, esperado) => {
    expect(valorDatetime(fecha)).toBe(esperado)
  })
})
