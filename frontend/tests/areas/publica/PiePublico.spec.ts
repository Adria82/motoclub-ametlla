// Peu de la web pública: contrast de la vora de les caixes [DEMO] dels
// col·laboradors.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { mezclarColores, RATIO_MINIMO_NO_TEXTO, ratioContraste } from '@/compartido/tema/contraste'
import { colorDeToken } from '@/compartido/tema/temas'
import { TEXTURAS } from '@/compartido/tema/texturas'

const PIE_PUBLICO = readFileSync(
  resolve(import.meta.dirname, '../../../src/areas/publica/componentes/PiePublico.vue'),
  'utf-8',
)

// Vora discontínua de les caixes [DEMO] del peu (`PiePublico.vue`):
// `on-surface` al 60 % sobre `surface`, dins del marc.
const OPACIDAD_BORDE_COLABORADOR = 0.6

describe('PiePublico', () => {
  it('fa servir aquesta opacitat per a la vora de les caixes [DEMO]', () => {
    expect(PIE_PUBLICO).toMatch(
      /border:\s*1px\s+dashed\s+rgba\(var\(--v-theme-on-surface\),\s*0?\.6\)/,
    )
  })

  it.each(TEXTURAS.map((textura) => [textura.tema, textura] as const))(
    '%s: la vora de les caixes [DEMO] arriba al 3:1 respecte a la caixa i al marc amb textura',
    (nombreTema, textura) => {
      const surface = colorDeToken(nombreTema, 'surface')
      const marco = colorDeToken(nombreTema, 'marco')
      const borde = mezclarColores(
        colorDeToken(nombreTema, 'on-surface'),
        surface,
        OPACIDAD_BORDE_COLABORADOR,
      )
      const marcoConTextura = mezclarColores(textura.tinta, marco, textura.opacidadMaxima)

      expect(ratioContraste(borde, surface)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
      expect(ratioContraste(borde, marco)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
      expect(ratioContraste(borde, marcoConTextura)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
    },
  )
})
