import { describe, expect, it } from 'vitest'

import { rutaFichaAcontecimiento } from '@/areas/publica/patrimonio/enlaces'

describe("adreces de l'arxiu històric", () => {
  it('la fitxa d’un esdeveniment és a /historia/<slug>', () => {
    expect(rutaFichaAcontecimiento('competicio-de-trial-de-mostra-1')).toBe(
      '/historia/competicio-de-trial-de-mostra-1',
    )
  })

  it('codifica el slug (no pot sortir del segment ni afegir consulta o ancoratge)', () => {
    expect(rutaFichaAcontecimiento('a/b?c#d')).toBe('/historia/a%2Fb%3Fc%23d')
    expect(rutaFichaAcontecimiento('orígens')).toBe('/historia/or%C3%ADgens')
  })
})
