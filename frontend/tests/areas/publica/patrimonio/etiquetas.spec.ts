import { describe, expect, it } from 'vitest'

import {
  CLAVE_PENDIENTE_DOCUMENTAR,
  claveAnioHistorico,
  claveAutenticidad,
  claveFechaCompleta,
  claveTipoAcontecimiento,
  claveTipoMultimedia,
} from '@/areas/publica/patrimonio/etiquetas'
import {
  AUTENTICIDADES,
  TIPOS_ACONTECIMIENTO,
  TIPOS_MULTIMEDIA,
} from '@/areas/publica/patrimonio/tipos'

import { crearI18nEstricto } from '../../../utilidades/montar'

const claves = [
  ...TIPOS_ACONTECIMIENTO.map(claveTipoAcontecimiento),
  ...TIPOS_MULTIMEDIA.map(claveTipoMultimedia),
  ...AUTENTICIDADES.map(claveAutenticidad),
  CLAVE_PENDIENTE_DOCUMENTAR,
]

describe("etiquetes de l'arxiu històric", () => {
  it.each(claves)('la clau %s té traducció', (clave) => {
    const { t } = crearI18nEstricto().global

    expect(t(clave)).not.toBe(clave)
  })

  it.each([
    [{ anio: 1977, aproximada: false }, '1977'],
    [{ anio: 1977, aproximada: true }, 'cap al 1977'],
    // Només l'any, sigui quina sigui la precisió: sense separador de milers.
    [{ anio: 1984, mes: 5, dia: 12, aproximada: false }, '1984'],
    [{ anio: 1984, mes: 5, aproximada: true }, 'cap al 1984'],
  ])('l’any de %o es mostra com «%s»', (fecha, texto) => {
    const { t } = crearI18nEstricto().global

    expect(t(claveAnioHistorico(fecha), { anio: fecha.anio })).toBe(texto)
  })

  it.each([
    [{ anio: 1977, aproximada: false }, 'TEXT'],
    [{ anio: 1977, aproximada: true }, 'cap al TEXT'],
    [{ anio: 1977, mes: 6, aproximada: false }, 'TEXT'],
    [{ anio: 1977, mes: 6, aproximada: true }, 'TEXT (data aproximada)'],
  ])('la data completa de %o es mostra com «%s»', (fecha, texto) => {
    const { t } = crearI18nEstricto().global

    expect(t(claveFechaCompleta(fecha), { fecha: 'TEXT' })).toBe(texto)
  })

  it('les etiquetes dels estats d’autenticitat són diferents entre elles', () => {
    const { t } = crearI18nEstricto().global
    const etiquetas = AUTENTICIDADES.map((autenticidad) => t(claveAutenticidad(autenticidad)))

    expect(new Set(etiquetas).size).toBe(AUTENTICIDADES.length)
  })
})
