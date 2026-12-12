import { describe, expect, it } from 'vitest'

import {
  CLAVE_PENDIENTE_DOCUMENTAR,
  claveAutenticidad,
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

  it('les etiquetes dels estats d’autenticitat són diferents entre elles', () => {
    const { t } = crearI18nEstricto().global
    const etiquetas = AUTENTICIDADES.map((autenticidad) => t(claveAutenticidad(autenticidad)))

    expect(new Set(etiquetas).size).toBe(AUTENTICIDADES.length)
  })
})
