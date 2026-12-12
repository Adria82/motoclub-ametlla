import { describe, expect, it } from 'vitest'

import {
  compararCronologicamente,
  compararFechas,
  decadaDe,
  esFechaHistoricaValida,
} from '@/areas/publica/patrimonio/fechas'
import type { FechaHistorica } from '@/areas/publica/patrimonio/tipos'

function fecha(anio: number, mes?: number, dia?: number): FechaHistorica {
  return {
    anio,
    ...(mes !== undefined && { mes }),
    ...(dia !== undefined && { dia }),
    aproximada: false,
  }
}

describe('dates històriques', () => {
  it.each([
    [1975, 1970],
    [1979, 1970],
    [1980, 1980],
    [2000, 2000],
    [2025, 2020],
  ])("la dècada de l'any %i és %i", (anio, decada) => {
    expect(decadaDe(anio)).toBe(decada)
  })

  it.each([
    fecha(1984),
    fecha(1984, 5),
    fecha(1984, 5, 31),
    fecha(1984, 2, 29),
    { ...fecha(1984), aproximada: true },
  ])('accepta la data vàlida %o', (valida) => {
    expect(esFechaHistoricaValida(valida)).toBe(true)
  })

  it.each([
    fecha(1984.5),
    fecha(1984, 0),
    fecha(1984, 13),
    fecha(1984, 4, 31),
    fecha(1983, 2, 29),
    fecha(1984, 5, 0),
    { anio: 1984, dia: 3, aproximada: false },
  ])('rebutja la data no vàlida %o', (noValida) => {
    expect(esFechaHistoricaValida(noValida)).toBe(false)
  })

  it('ordena per any, mes i dia; la data menys precisa va primer', () => {
    const fechas = [fecha(1984, 5, 12), fecha(1985), fecha(1984, 5), fecha(1984), fecha(1984, 1)]

    expect([...fechas].sort(compararFechas)).toEqual([
      fecha(1984),
      fecha(1984, 1),
      fecha(1984, 5),
      fecha(1984, 5, 12),
      fecha(1985),
    ])
  })

  it("la marca d'aproximada no afecta l'ordre", () => {
    expect(compararFechas(fecha(1984), { ...fecha(1984), aproximada: true })).toBe(0)
  })

  it('amb la mateixa data, desempata pel slug', () => {
    const a = { fecha: fecha(1984), slug: 'a' }
    const b = { fecha: fecha(1984), slug: 'b' }

    expect(compararCronologicamente(a, b)).toBeLessThan(0)
    expect(compararCronologicamente(b, a)).toBeGreaterThan(0)
    expect(compararCronologicamente(a, { ...a })).toBe(0)
  })
})
