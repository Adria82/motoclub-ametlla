// Cap fitxer de `src/` no importa la implementació de demostració del
// repositori, excepte la mateixa implementació i l'arrel de composició
// (`main.ts`). Els components l'obtenen amb `usarRepositorioPatrimonio()`.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

const RAIZ_FRONTEND = resolve(import.meta.dirname, '../../../..')

const RAIZ_SRC = resolve(RAIZ_FRONTEND, 'src')

/** Carpeta de la implementació de demostració. */
const CARPETA_DEMO = resolve(RAIZ_SRC, 'areas/publica/patrimonio/demo')

/** Fitxers que poden importar la implementació de demostració (a més dels de `demo/`). */
const PERMITIDOS = [resolve(RAIZ_SRC, 'main.ts')]

const EXTENSIONES = ['.ts', '.mts', '.tsx', '.js', '.mjs', '.vue']

function ficheros(carpeta: string): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = join(carpeta, entrada.name)
    if (entrada.isDirectory()) return ficheros(ruta)
    return EXTENSIONES.some((extension) => entrada.name.endsWith(extension)) ? [ruta] : []
  })
}

/**
 * Mòduls que importa un codi: `import … from '…'`, `import '…'`,
 * `export … from '…'`, `import('…')`, `new URL('…', import.meta.url)` i els
 * patrons d'`import.meta.glob(…)` (una cadena o una llista; els negats, que
 * exclouen fitxers, no compten).
 */
function especificadores(codigo: string): string[] {
  const patrones = [
    /\b(?:import|export)\s[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /\bimport\s*['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
    /\bnew\s+URL\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*import\.meta\.url\b/g,
  ]
  const globs = [
    ...codigo.matchAll(
      /\bimport\.meta\.glob\s*(?:<[^(]*>)?\s*\(\s*(\[[^\]]*\]|['"`][^'"`]+['"`])/g,
    ),
  ]
    .flatMap((m) => [...m[1]!.matchAll(/['"`]([^'"`]+)['"`]/g)].map((c) => c[1]!))
    .filter((patron) => !patron.startsWith('!'))
  return [...patrones.flatMap((patron) => [...codigo.matchAll(patron)].map((m) => m[1]!)), ...globs]
}

/**
 * Ruta absoluta d'un especificador relatiu, amb l'àlies `@/` o absolut
 * (`/src/…`, que Vite resol des de l'arrel del frontend). Els paquets, `null`.
 */
function resolverEspecificador(fichero: string, especificador: string): string | null {
  if (especificador.startsWith('@/')) return resolve(RAIZ_SRC, especificador.slice(2))
  if (especificador.startsWith('/')) return resolve(RAIZ_FRONTEND, especificador.slice(1))
  if (especificador.startsWith('.')) return resolve(dirname(fichero), especificador)
  return null
}

function estaEnDemo(ruta: string): boolean {
  return ruta === CARPETA_DEMO || ruta.startsWith(CARPETA_DEMO + sep)
}

/**
 * Indica si una ruta (o un patró de glob) apunta a `demo/`. Un patró amb
 * comodins hi apunta si la part fixa d'abans del primer comodí és dins de
 * `demo/` o n'és una carpeta superior (p. ex. `./**\/*.json`).
 */
function apuntaADemo(ruta: string): boolean {
  const comodin = ruta.search(/[*?[{]/)
  if (comodin === -1) return estaEnDemo(ruta)
  const fija = ruta.slice(0, comodin)
  return estaEnDemo(fija) || CARPETA_DEMO.startsWith(fija)
}

/** Indica si el codi d'un fitxer importa alguna cosa de `demo/`. */
function importaDemo(fichero: string, codigo: string): boolean {
  return especificadores(codigo).some((especificador) => {
    const ruta = resolverEspecificador(fichero, especificador)
    return ruta !== null && apuntaADemo(ruta)
  })
}

/** Fitxers de `src/` que importen alguna cosa de `demo/`. */
function importadoresDeDemo(): string[] {
  return ficheros(RAIZ_SRC).filter((fichero) =>
    importaDemo(fichero, readFileSync(fichero, 'utf-8')),
  )
}

describe('importacions de la implementació de demostració', () => {
  it.each([
    ["import { a } from '@/areas/publica/patrimonio/demo/repositorioDemo'", 1],
    ["import type { A } from './demo/repositorioDemo'", 1],
    ["import {\n  a,\n  b,\n} from '../demo/repositorioDemo'", 1],
    ["export { a } from './demo/repositorioDemo'", 1],
    ["import './demo/repositorioDemo'", 1],
    ["const m = () => import('./demo/repositorioDemo')", 1],
    ['const m = () => import(`./demo/datos/x.json`)', 1],
    ["const m = import.meta.glob('./demo/datos/*.json')", 1],
    ["const m = import.meta.glob<string>('./demo/datos/*.json', { eager: true })", 1],
    ["const m = import.meta.glob(['./demo/datos/*.json', '!./demo/datos/x.json'])", 1],
    ["const u = new URL('./demo/datos/x.json', import.meta.url)", 1],
    ["const u = new URL('https://example.org/')", 0],
    ["const texto = 'cap importació'", 0],
  ])('detecta les importacions de %s', (codigo, cantidad) => {
    expect(especificadores(codigo)).toHaveLength(cantidad)
  })

  it.each([
    ["import { a } from '/src/areas/publica/patrimonio/demo/repositorioDemo'", true],
    ["import { a } from '/src/areas/publica/patrimonio/repositorio'", false],
    ["const m = import.meta.glob('./demo/**/*.json')", true],
    ["const m = import.meta.glob('./**/*.json')", true],
    ["const m = import.meta.glob('/src/areas/*/patrimonio/demo/datos/*.json')", true],
    ["const m = import.meta.glob('../../../compartido/i18n/mensajes/*.ts')", false],
    ["const u = new URL('./demo/datos/x.json', import.meta.url)", true],
    ["import { createApp } from 'vue'", false],
  ])('des de patrimonio/, %s importa demo/: %s', (codigo, esperado) => {
    const fichero = resolve(RAIZ_SRC, 'areas/publica/patrimonio/pagina.ts')

    expect(importaDemo(fichero, codigo)).toBe(esperado)
  })

  it('el detector troba la importació de main.ts (comprova que funciona)', () => {
    expect(importadoresDeDemo()).toContain(resolve(RAIZ_SRC, 'main.ts'))
  })

  it('només main.ts i la mateixa demostració importen la implementació de demostració', () => {
    const infractores = importadoresDeDemo()
      .filter((fichero) => !estaEnDemo(fichero) && !PERMITIDOS.includes(fichero))
      .map((fichero) => relative(RAIZ_SRC, fichero))

    expect(infractores).toEqual([])
  })
})
