import { describe, expect, it } from 'vitest'

import {
  ariaCurrentDeEnlace,
  esCaminoDeSeccion,
  estadoEnlaceActual,
} from '@/compartido/accesibilidad/enlaceActual'

describe('esCaminoDeSeccion', () => {
  it.each([
    ['/historia/una-fita', '/historia'],
    ['/historia/colecciones/una', '/historia'],
    ['/historia/una-fita', '/historia/'],
    // Sense distingir majúscules, com Vue Router.
    ['/Historia/una-fita', '/historia'],
    ['/HISTORIA/Una-Fita', '/historia'],
  ])('%s és dins de la secció %s', (actual, seccion) => {
    expect(esCaminoDeSeccion(actual, seccion)).toBe(true)
  })

  it.each([
    // La mateixa pàgina no és descendent.
    ['/historia', '/historia'],
    ['/historia/', '/historia'],
    // Un prefix de text que no és un segment sencer.
    ['/historiador', '/historia'],
    ['/Historiador', '/historia'],
    ['/actividades', '/historia'],
    // L'arrel no és secció de res.
    ['/historia', '/'],
    ['/', '/'],
  ])('%s no és dins de la secció %s', (actual, seccion) => {
    expect(esCaminoDeSeccion(actual, seccion)).toBe(false)
  })
})

describe('estadoEnlaceActual', () => {
  it('la coincidència exacta és la pàgina actual', () => {
    expect(estadoEnlaceActual(true, '/historia', '/historia')).toBe('pagina')
    expect(estadoEnlaceActual(true, '/', '/')).toBe('pagina')
  })

  it('una pàgina descendent fa activa la secció', () => {
    expect(estadoEnlaceActual(false, '/historia/una-fita', '/historia')).toBe('seccion')
  })

  it('una adreça amb majúscules també marca la secció (Vue Router no les distingeix)', () => {
    expect(estadoEnlaceActual(false, '/Historia/x', '/historia')).toBe('seccion')
  })

  it('«Inici» mai no es marca per prefix', () => {
    expect(estadoEnlaceActual(false, '/historia/una-fita', '/')).toBeNull()
  })

  it('sense camí actual (pàgina no trobada), cap secció no és activa', () => {
    expect(estadoEnlaceActual(false, null, '/historia')).toBeNull()
  })
})

describe('ariaCurrentDeEnlace', () => {
  it('page a la pàgina actual, true a la secció i cap atribut a la resta', () => {
    expect(ariaCurrentDeEnlace('pagina')).toBe('page')
    expect(ariaCurrentDeEnlace('seccion')).toBe('true')
    expect(ariaCurrentDeEnlace(null)).toBeUndefined()
  })
})
