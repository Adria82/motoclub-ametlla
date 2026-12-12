import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it, onTestFinished, vi } from 'vitest'
import type { App } from 'vue'

import { usarRepositorioPatrimonio } from '@/areas/publica/patrimonio/inyeccion'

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

// `main.ts` és l'únic lloc on es tria la implementació del repositori de
// l'arxiu històric: es comprova muntant l'aplicació real.
describe("repositori de l'arxiu històric a l'arrel de composició", () => {
  // Importar `main.ts` transforma tota l'aplicació: en fred i amb la resta de
  // tests en paral·lel, pot passar dels 5 s per defecte.
  it('main.ts proveeix un repositori que respon consultes', { timeout: 30000 }, async () => {
    // jsdom no implementa `window.scrollTo`, que fa servir l'enrutador.
    const desplazamiento = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    onTestFinished(() => desplazamiento.mockRestore())
    const contenedor = document.createElement('div')
    contenedor.id = 'app'
    document.body.appendChild(contenedor)
    onTestFinished(() => contenedor.remove())

    await import('@/main')
    // Vue desa l'aplicació muntada al contenidor (`__vue_app__`).
    const aplicacion = (contenedor as unknown as { __vue_app__?: App }).__vue_app__
    expect(aplicacion).toBeDefined()
    onTestFinished(() => aplicacion?.unmount())
    // Espera que l'enrutador hagi carregat la pàgina inicial abans d'acabar.
    await aplicacion!.config.globalProperties.$router.isReady()

    const repositorio = aplicacion!.runWithContext(() => usarRepositorioPatrimonio())
    const resultado = await repositorio.listarDecadas()

    expect(resultado.tipo).toBe('respuesta')
  })
})
