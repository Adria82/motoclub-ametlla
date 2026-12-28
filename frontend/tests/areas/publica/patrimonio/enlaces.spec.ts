import { describe, expect, it } from 'vitest'

import {
  rutaColeccion,
  rutaCronologia,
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

  it('codifica el slug de la col·lecció', () => {
    expect(rutaColeccion('a/b?c#d')).toBe('/historia/colecciones/a%2Fb%3Fc%23d')
  })
})
