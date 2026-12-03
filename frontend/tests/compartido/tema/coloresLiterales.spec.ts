import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

import { buscarColoresLiterales } from '../../utilidades/coloresLiterales'

const RAIZ_SRC = resolve(import.meta.dirname, '../../../src')

/**
 * Carpeta on SÍ es poden escriure colors: la paleta, els temes, els estils
 * globals del tema i els seus recursos SVG (logotip i textures).
 */
const CARPETA_TEMA = ['compartido', 'tema'].join(sep) + sep

const EXTENSIONES = ['.vue', '.ts', '.css', '.scss']

/** Fitxers de codi de `src/` fora de la carpeta del tema. */
function ficherosAComprobar(carpeta: string): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = join(carpeta, entrada.name)
    if (entrada.isDirectory()) return ficherosAComprobar(ruta)
    if (!EXTENSIONES.some((extension) => entrada.name.endsWith(extension))) return []
    if (relative(RAIZ_SRC, ruta).startsWith(CARPETA_TEMA)) return []
    return [ruta]
  })
}

describe('detector de colors literals', () => {
  it.each([
    'color: #fff;',
    "background: '#C8102E'",
    'border-color: #c8102e80;',
    'color: rgb(200, 16, 46);',
    'background-color: rgba(0,0,0,.5);',
    'color: hsl(350 85% 42%);',
    'color: white;',
    'border: 1px solid black;',
    '<v-btn color="red">',
    "{ color: 'blue-lighten-2' }",
    '<div class="bg-white text-black">',
    'color: #000; // vegeu #123',
    '// color de prova #abc',
  ])('detecta %s', (codigo) => {
    expect(buscarColoresLiterales(codigo)).not.toEqual([])
  })

  it.each([
    'color: rgb(var(--v-theme-on-surface));',
    'border-color: rgba(var(--v-border-color), var(--v-border-opacity));',
    '<v-btn color="primary">',
    "{ color: 'info' }",
    '<div class="bg-surface text-acento">',
    "mount('#app')",
    "const ruta = '/gestion#seccion'",
    'colores: { rojo: 1 }',
    "t('gestion.estilo.colores.titulo')",
    '&#123;',
    '// vegeu #123',
    '/* issue #1024 */',
    '<!-- #100 -->',
  ])('no detecta %s', (codigo) => {
    expect(buscarColoresLiterales(codigo)).toEqual([])
  })

  it('indica la línia on és el color', () => {
    expect(buscarColoresLiterales('a\nb\ncolor: #000;')[0]?.linea).toBe(3)
  })
})

describe('colors literals al codi', () => {
  const ficheros = ficherosAComprobar(RAIZ_SRC)

  it('troba fitxers per comprovar (també components .vue)', () => {
    expect(ficheros.some((fichero) => fichero.endsWith('.vue'))).toBe(true)
    expect(ficheros.some((fichero) => fichero.includes(CARPETA_TEMA))).toBe(false)
  })

  it("cap fitxer fora de src/compartido/tema/ no escriu colors: s'han de fer servir els tokens del tema", () => {
    const infracciones = ficheros.flatMap((fichero) =>
      buscarColoresLiterales(readFileSync(fichero, 'utf-8')).map(
        ({ linea, coincidencia, motivo }) =>
          `${relative(RAIZ_SRC, fichero)}:${linea} ${motivo}: ${coincidencia}`,
      ),
    )

    expect(infracciones).toEqual([])
  })
})
