import { describe, expect, it } from 'vitest'

import {
  anclaAcontecimiento,
  anclaAnio,
  anclaDeHash,
  DECADA_TODAS,
  destinoFichaAcontecimiento,
  estadoHistorialCronologia,
  leerConsultaCronologia,
  leerEstadoHistorialCronologia,
  rutaColeccion,
  rutaColecciones,
  rutaCronologia,
  rutaCronologiaDeAcontecimiento,
  rutaFichaAcontecimiento,
} from '@/areas/publica/patrimonio/enlaces'
import { SEGMENTOS_RESERVADOS_HISTORIA } from '@/areas/publica/patrimonio/slugs'

describe("adreces de l'arxiu històric", () => {
  it('la cronologia és a /historia', () => {
    expect(rutaCronologia()).toBe('/historia')
  })

  it('la fitxa d’un esdeveniment és a /historia/<slug>', () => {
    expect(rutaFichaAcontecimiento('competicio-de-trial-de-mostra-1')).toBe(
      '/historia/competicio-de-trial-de-mostra-1',
    )
  })

  it('codifica el slug (no pot sortir del segment ni afegir consulta o ancoratge)', () => {
    expect(rutaFichaAcontecimiento('a/b?c#d')).toBe('/historia/a%2Fb%3Fc%23d')
    expect(rutaFichaAcontecimiento('orígens')).toBe('/historia/or%C3%ADgens')
  })

  it('una col·lecció és a /historia/colecciones/<slug>, sota un segment reservat', () => {
    expect(rutaColeccion('trial-indoor')).toBe('/historia/colecciones/trial-indoor')
    expect(SEGMENTOS_RESERVADOS_HISTORIA).toContain('colecciones')
  })

  it('la llista de col·leccions és a /historia/colecciones', () => {
    expect(rutaColecciones()).toBe('/historia/colecciones')
  })

  it('codifica el slug de la col·lecció', () => {
    expect(rutaColeccion('a/b?c#d')).toBe('/historia/colecciones/a%2Fb%3Fc%23d')
  })
})

describe('adreça de la cronologia', () => {
  it('porta la dècada, els tipus (en ordre i sense repetits) i l’ancoratge', () => {
    expect(rutaCronologia({ decada: 1980 })).toBe('/historia?decada=1980')
    expect(rutaCronologia({ tipos: ['hito', 'competicion', 'hito'] })).toBe(
      '/historia?tipo=competicion&tipo=hito',
    )
    expect(
      rutaCronologia({ decada: 1980, tipos: ['competicion', 'hito'], ancla: anclaAnio(1984) }),
    ).toBe('/historia?decada=1980&tipo=competicion&tipo=hito#anio-1984')
    expect(rutaCronologia({ ancla: 'acontecimiento-un-slug' })).toBe(
      '/historia#acontecimiento-un-slug',
    )
    expect(rutaCronologia({ tipos: [] })).toBe('/historia')
  })

  it('totes les dècades són decada=todas, combinable amb els tipus i l’ancoratge', () => {
    expect(DECADA_TODAS).toBe('todas')
    expect(rutaCronologia({ decada: DECADA_TODAS })).toBe('/historia?decada=todas')
    expect(
      rutaCronologia({
        decada: DECADA_TODAS,
        tipos: ['hito', 'competicion'],
        ancla: anclaAcontecimiento('un-slug'),
      }),
    ).toBe('/historia?decada=todas&tipo=competicion&tipo=hito#acontecimiento-un-slug')
  })

  it('no hi posa una dècada invàlida, un tipus inexistent ni un ancoratge amb un altre format', () => {
    expect(rutaCronologia({ decada: 1985 })).toBe('/historia')
    expect(rutaCronologia({ decada: -10 })).toBe('/historia')
    expect(rutaCronologia({ decada: 1980.5 })).toBe('/historia')
    expect(rutaCronologia({ tipos: ['foo' as never] })).toBe('/historia')
    expect(rutaCronologia({ ancla: 'x"><script>' })).toBe('/historia')
    expect(rutaCronologia({ ancla: 'a b' })).toBe('/historia')
    expect(rutaCronologia({ ancla: '' })).toBe('/historia')
  })
})

describe('lectura de la consulta de la cronologia', () => {
  it.each([
    [{}, { tipos: [] }, true],
    [{ decada: '1980' }, { decada: 1980, tipos: [] }, true],
    [
      { decada: '1980', tipo: ['competicion', 'hito'] },
      { decada: 1980, tipos: ['competicion', 'hito'] },
      true,
    ],
    [{ tipo: 'hito' }, { tipos: ['hito'] }, true],
    [{ tipo: ['hito'] }, { tipos: ['hito'] }, true],
    [{ decada: 'todas' }, { decada: 'todas', tipos: [] }, true],
    [
      { decada: 'todas', tipo: ['competicion', 'hito'] },
      { decada: 'todas', tipos: ['competicion', 'hito'] },
      true,
    ],
  ])('%o és canònica', (consulta, esperada, canonica) => {
    expect(leerConsultaCronologia(consulta)).toEqual({ consulta: esperada, canonica })
  })

  it.each([
    [{ decada: 'abc' }, { tipos: [] }],
    [{ decada: '1985' }, { tipos: [] }],
    [{ decada: '198' }, { tipos: [] }],
    [{ decada: '01980' }, { tipos: [] }],
    [{ decada: '-1980' }, { tipos: [] }],
    [{ decada: '' }, { tipos: [] }],
    [{ decada: null }, { tipos: [] }],
    [{ decada: ['1980', '1990'] }, { decada: 1980, tipos: [] }],
    [{ decada: ['abc', '1990'] }, { decada: 1990, tipos: [] }],
    [{ decada: 1980 }, { tipos: [] }],
    [{ decada: 'Todas' }, { tipos: [] }],
    [{ decada: 'TODAS' }, { tipos: [] }],
    [{ decada: 'todas ' }, { tipos: [] }],
    [{ decada: 'tot' }, { tipos: [] }],
    [{ decada: ['todas', '1980'] }, { decada: 'todas', tipos: [] }],
    [{ decada: ['abc', 'todas'] }, { decada: 'todas', tipos: [] }],
    [{ decada: ['1980', 'todas'] }, { decada: 1980, tipos: [] }],
    [{ tipo: 'foo' }, { tipos: [] }],
    [{ tipo: ['foo', 'hito'] }, { tipos: ['hito'] }],
    [{ tipo: ['hito', 'competicion'] }, { tipos: ['competicion', 'hito'] }],
    [{ tipo: ['hito', 'hito'] }, { tipos: ['hito'] }],
    [{ tipo: ['hito', null] }, { tipos: [] }],
    [{ tipo: 'constructor' }, { tipos: [] }],
    [
      { pagina: '2', decada: '1980' },
      { decada: 1980, tipos: [] },
    ],
  ])('%o no és canònica i se’n queda la part vàlida', (consulta, esperada) => {
    expect(leerConsultaCronologia(consulta)).toEqual({ consulta: esperada, canonica: false })
  })

  it.each([null, undefined, 'decada=1980', 42, ['decada', '1980']])(
    'un valor que no és un objecte (%o) és una consulta buida',
    (valor) => {
      expect(leerConsultaCronologia(valor).consulta).toEqual({ tipos: [] })
    },
  )

  it('la lectura i l’adreça són inverses', () => {
    const consulta = { decada: 1990, tipos: ['actividadSocial', 'concentracion'] } as const
    const adreca = new URL(rutaCronologia(consulta), 'https://exemple.cat')
    const parametros = {
      decada: adreca.searchParams.getAll('decada')[0],
      tipo: adreca.searchParams.getAll('tipo'),
    }
    expect(leerConsultaCronologia(parametros)).toEqual({ consulta, canonica: true })

    const todas = { decada: DECADA_TODAS, tipos: ['hito'] } as const
    const adrecaTodas = new URL(rutaCronologia(todas), 'https://exemple.cat')
    expect(
      leerConsultaCronologia({
        decada: adrecaTodas.searchParams.getAll('decada')[0],
        tipo: adrecaTodas.searchParams.getAll('tipo'),
      }),
    ).toEqual({ consulta: todas, canonica: true })
  })
})

describe('ancoratges de la cronologia', () => {
  it('l’any és anio-AAAA', () => {
    expect(anclaAnio(1984)).toBe('anio-1984')
  })

  it('la targeta d’un esdeveniment es deriva del slug', () => {
    expect(anclaAcontecimiento('competicio-de-trial-de-mostra-1')).toBe(
      'acontecimiento-competicio-de-trial-de-mostra-1',
    )
  })

  it('un slug amb un format invàlid es codifica sencer en hexadecimal (segur com a id i selector)', () => {
    const ancla = anclaAcontecimiento('a"b\\c]#ò')
    expect(ancla).toMatch(/^acontecimiento_[0-9a-f]+$/)
    expect(ancla).toBe(`acontecimiento_${Buffer.from('a"b\\c]#ò', 'utf-8').toString('hex')}`)
    // No coincideix amb el d'un slug vàlid i es pot fer servir en un selector.
    expect(anclaAcontecimiento('a-b')).not.toBe(anclaAcontecimiento('a_b'))
    expect(() => document.querySelector(`#${ancla}`)).not.toThrow()
    expect(rutaCronologia({ ancla })).toBe(`/historia#${ancla}`)
  })

  it('llegeix l’ancoratge d’un hash si té el format de la cronologia', () => {
    expect(anclaDeHash('#anio-1984')).toBe('anio-1984')
    expect(anclaDeHash('')).toBeUndefined()
    expect(anclaDeHash('#')).toBeUndefined()
    expect(anclaDeHash('#a b')).toBeUndefined()
  })
})

describe("estat de l'historial de la cronologia", () => {
  it('desa la consulta en una forma que es pot clonar i la torna a llegir', () => {
    const consulta = { decada: 1980, tipos: ['competicion'] } as const
    const estado = estadoHistorialCronologia(consulta)

    expect(structuredClone(estado)).toEqual(estado)
    expect(leerEstadoHistorialCronologia(structuredClone(estado))).toEqual(consulta)

    const todas = { decada: DECADA_TODAS, tipos: [] } as const
    expect(estadoHistorialCronologia(todas)).toEqual({ consultaCronologia: { decada: ['todas'] } })
    expect(
      leerEstadoHistorialCronologia(structuredClone(estadoHistorialCronologia(todas))),
    ).toEqual(todas)
  })

  it.each([
    null,
    undefined,
    'text',
    42,
    {},
    { consultaCronologia: null },
    { consultaCronologia: 'decada=1980' },
    { altre: { decada: '1980' } },
  ])('sense consulta vàlida a l’estat (%o), no n’hi ha', (estado) => {
    expect(leerEstadoHistorialCronologia(estado)).toBeNull()
  })

  it('descarta la part invàlida de la consulta desada', () => {
    expect(
      leerEstadoHistorialCronologia({ consultaCronologia: { decada: '1985', tipo: ['hito', 7] } }),
    ).toEqual({ tipos: [] })
  })

  it('l’enllaç a la fitxa porta l’estat només si hi ha consulta', () => {
    expect(destinoFichaAcontecimiento('una-fita', null)).toBe('/historia/una-fita')
    expect(destinoFichaAcontecimiento('una-fita', { decada: 1980, tipos: ['hito'] })).toEqual({
      path: '/historia/una-fita',
      state: { consultaCronologia: { decada: ['1980'], tipo: ['hito'] } },
    })
  })
})

describe('tornar a la cronologia des de la fitxa', () => {
  const trial = {
    slug: 'trial-1984',
    tipo: 'competicion',
    fecha: { anio: 1984, mes: 5, aproximada: false },
  } as const

  it('sense consulta d’origen: la dècada de l’esdeveniment, ancorada a la targeta', () => {
    expect(rutaCronologiaDeAcontecimiento(trial, null)).toBe(
      '/historia?decada=1980#acontecimiento-trial-1984',
    )
  })

  it('conserva els filtres si l’esdeveniment hi encaixa, amb la seva dècada', () => {
    expect(
      rutaCronologiaDeAcontecimiento(trial, { decada: 1990, tipos: ['competicion', 'hito'] }),
    ).toBe('/historia?decada=1980&tipo=competicion&tipo=hito#acontecimiento-trial-1984')
    expect(rutaCronologiaDeAcontecimiento(trial, { tipos: [] })).toBe(
      '/historia?decada=1980#acontecimiento-trial-1984',
    )
  })

  it('descarta els filtres si l’esdeveniment no hi encaixa', () => {
    expect(rutaCronologiaDeAcontecimiento(trial, { decada: 1980, tipos: ['hito'] })).toBe(
      '/historia?decada=1980#acontecimiento-trial-1984',
    )
  })

  it('si l’origen mostrava totes les dècades, hi torna (amb els filtres si hi encaixa)', () => {
    expect(rutaCronologiaDeAcontecimiento(trial, { decada: DECADA_TODAS, tipos: [] })).toBe(
      '/historia?decada=todas#acontecimiento-trial-1984',
    )
    expect(
      rutaCronologiaDeAcontecimiento(trial, { decada: DECADA_TODAS, tipos: ['competicion'] }),
    ).toBe('/historia?decada=todas&tipo=competicion#acontecimiento-trial-1984')
    expect(rutaCronologiaDeAcontecimiento(trial, { decada: DECADA_TODAS, tipos: ['hito'] })).toBe(
      '/historia?decada=todas#acontecimiento-trial-1984',
    )
  })
})
