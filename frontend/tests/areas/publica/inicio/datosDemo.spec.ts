// Dades de demostració de la pàgina d'inici (activitats i notícies).
import { describe, expect, it } from 'vitest'

import { ACTIVIDADES_DEMO, NOTICIAS_DEMO } from '@/areas/publica/inicio/datosDemo'

const MARCA_DEMO = '[DEMO]'

/** Activitats reals del club (visió §1): cap activitat de demostració no en pot portar el nom. */
const ACTIVIDADES_REALES = ['trial indoor', 'sant bartomeu', 'clàssiques', 'campionat del món']

describe("dades de demostració de la pàgina d'inici", () => {
  it('hi ha 3 activitats i 3 notícies', () => {
    expect(ACTIVIDADES_DEMO).toHaveLength(3)
    expect(NOTICIAS_DEMO).toHaveLength(3)
  })

  it('els títols, els llocs i els resums comencen amb [DEMO]', () => {
    const textos = [
      ...ACTIVIDADES_DEMO.flatMap(({ titulo, lugar }) => [titulo, lugar]),
      ...NOTICIAS_DEMO.flatMap(({ titulo, resumen }) => [titulo, resumen]),
    ]

    expect(textos.filter((texto) => !texto.startsWith(MARCA_DEMO))).toEqual([])
  })

  it('cap activitat no porta el nom d’una activitat real del club', () => {
    const conNombreReal = ACTIVIDADES_DEMO.filter(({ titulo, lugar }) =>
      ACTIVIDADES_REALES.some((real) => `${titulo} ${lugar}`.toLowerCase().includes(real)),
    )

    expect(conNombreReal).toEqual([])
  })

  it('les dates són fixes, en format AAAA-MM-DD i existeixen', () => {
    const fechas = [...ACTIVIDADES_DEMO, ...NOTICIAS_DEMO].map(({ fecha }) => fecha)
    const noValidas = fechas.filter((fecha) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return true
      return new Date(`${fecha}T00:00:00Z`).toISOString().slice(0, 10) !== fecha
    })

    expect(noValidas).toEqual([])
  })

  it('els identificadors són únics', () => {
    const ids = [...ACTIVIDADES_DEMO, ...NOTICIAS_DEMO].map(({ id }) => id)

    expect(new Set(ids).size).toBe(ids.length)
  })
})
