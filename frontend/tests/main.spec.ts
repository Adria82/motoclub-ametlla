import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const SRC = resolve(import.meta.dirname, '../src')

/** Mòduls importats per un fitxer de `src/`, en l'ordre en què hi apareixen. */
function importaciones(ruta: string): string[] {
  const codigo = readFileSync(resolve(SRC, ruta), 'utf-8')
  return [...codigo.matchAll(/^import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/gm)].map(
    (coincidencia) => coincidencia[1]!,
  )
}

// El navegador fixa l'ordre de les capes CSS la primera vegada que en veu
// cada una. Si el CSS d'un component arriba abans que `vuetify/styles`, el
// reset de Vuetify (`vuetify-core`) guanya als components.
describe("ordre d'importació dels estils de Vuetify", () => {
  it('main.ts importa plugins/vuetify abans de cap component', () => {
    const modulos = importaciones('main.ts')
    const indiceVuetify = modulos.indexOf('./plugins/vuetify')
    const indicePrimerComponente = modulos.findIndex((modulo) => modulo.endsWith('.vue'))

    expect(indiceVuetify).toBeGreaterThanOrEqual(0)
    expect(indicePrimerComponente).toBeGreaterThan(indiceVuetify)
  })

  it('plugins/vuetify.ts importa vuetify/styles primer i després els estils del tema', () => {
    const modulos = importaciones('plugins/vuetify.ts')

    expect(modulos[0]).toBe('vuetify/styles')
    expect(modulos[1]).toBe('@/compartido/tema/estilos.css')
  })
})
