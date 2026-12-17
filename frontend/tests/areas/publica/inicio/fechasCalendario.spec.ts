import { afterEach, describe, expect, it, vi } from 'vitest'

import { partesFechaCalendario } from '@/areas/publica/inicio/fechasCalendario'

describe('dates de calendari', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('formata les parts de la data en català', () => {
    expect(partesFechaCalendario('2027-03-14', 'ca')).toEqual({
      diaSemana: 'dg.',
      dia: '14',
      mes: 'març',
      completa: 'diumenge, 14 de març del 2027',
    })
  })

  it('segueix l’idioma indicat', () => {
    expect(partesFechaCalendario('2027-03-14', 'en').mes).toBe('Mar')
  })

  it('no canvia de dia segons la zona horària (la data és un dia, en UTC)', () => {
    // El dia 1 a les 00:00 UTC encara és el dia 31 a Amèrica: si la data es
    // formatés en l'hora local, sortiria el dia anterior.
    vi.stubEnv('TZ', 'America/Los_Angeles')

    expect(partesFechaCalendario('2027-01-01', 'ca')).toMatchObject({ dia: '1', mes: 'gen.' })
  })

  it.each(['2027-3-14', '14/03/2027', ''])('rebutja una data mal formada (%s)', (fecha) => {
    expect(() => partesFechaCalendario(fecha, 'ca')).toThrow('Data de calendari no vàlida')
  })
})
