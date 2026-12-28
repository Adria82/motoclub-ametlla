import { describe, expect, it } from 'vitest'

import { parrafosRelato } from '@/areas/publica/patrimonio/relato'

describe('paràgrafs del relat', () => {
  it('divideix el text per les línies en blanc', () => {
    expect(parrafosRelato('Primer.\n\nSegon.\n\nTercer.')).toEqual(['Primer.', 'Segon.', 'Tercer.'])
  })

  it('un salt de línia simple no separa paràgrafs', () => {
    expect(parrafosRelato('Primera línia\nsegona línia')).toEqual(['Primera línia\nsegona línia'])
  })

  it('accepta CRLF i línies en blanc amb espais, i descarta els paràgrafs buits', () => {
    expect(parrafosRelato('  Primer.\r\n  \t\r\nSegon.\n\n\n\n')).toEqual(['Primer.', 'Segon.'])
  })

  it('el text és text pla: no interpreta cap etiqueta', () => {
    expect(parrafosRelato('<b>Hola</b>')).toEqual(['<b>Hola</b>'])
  })
})
