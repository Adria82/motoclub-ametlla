// Ela geminada (l·l) amb les tipografies del tema (`estilos.css`).
//
// Amb `lang="ca"`, la funció OpenType `locl` del català substitueix `l` + `·`
// pel glif `ldot`, que a Barlow i Barlow Condensed està mal dibuixat (el punt
// queda damunt de la primera `l`). El tema la desactiva a l'arrel i la resta
// d'elements l'hereten; qualsevol `font-feature-settings` d'un altre element
// la tornaria a activar si no hi repeteix `'locl' 0`.
import { readdirSync, readFileSync } from 'node:fs'
import { extname, relative, resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const ARREL = resolve(import.meta.dirname, '../../..')
const SRC = resolve(ARREL, 'src')

/**
 * Text sense comentaris de bloc (`/* … *\/`) ni de línia (`// …`, que no
 * compta si va just després de `:`, com a `https://`).
 *
 * Els comentaris d'HTML no es tracten a propòsit: cap plantilla en té amb
 * estils i, si n'hi hagués, el pitjor cas és un fals positiu que fa fallar el
 * test (mai un fals negatiu que amagui un `font-feature-settings` real).
 */
function sinComentarios(texto: string): string {
  return texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

/** Fitxers de `src/` que poden contenir estils (CSS, components i TypeScript). */
function ficherosConEstilos(carpeta: string): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = resolve(carpeta, entrada.name)
    if (entrada.isDirectory()) return ficherosConEstilos(ruta)
    return ['.css', '.vue', '.ts'].includes(extname(entrada.name)) ? [ruta] : []
  })
}

/** Declaració que desactiva `locl` (`'locl' 0` o `"locl" off`). */
const LOCL_DESACTIVADO = /['"]locl['"]\s+(?:0|off)\b/

/** Valors que mantenen l'herència de l'arrel. */
const MANTIENEN_HERENCIA = new Set(['inherit', 'unset', 'revert'])

/**
 * Cert si el valor manté l'herència, amb cometes, `!important` o coma final
 * o sense. Es normalitza amb operacions simples en lloc d'una expressió
 * regular amb quantificadors opcionals encadenats.
 */
function mantieneHerencia(valor: string): boolean {
  let normalizado = valor.trim()
  if (normalizado.endsWith(',')) normalizado = normalizado.slice(0, -1).trim()
  for (const caracter of ['"', "'", '`']) normalizado = normalizado.replaceAll(caracter, '')
  normalizado = normalizado.replace('!important', '').trim()
  return MANTIENEN_HERENCIA.has(normalizado)
}

/** Cert si el valor d'un `font-feature-settings` tornaria a activar `locl`. */
function reactivaLocl(valor: string): boolean {
  return !LOCL_DESACTIVADO.test(valor) && !mantieneHerencia(valor)
}

describe('ela geminada (l·l)', () => {
  it('estilos.css desactiva locl a l’arrel del document', () => {
    const css = sinComentarios(readFileSync(resolve(SRC, 'compartido/tema/estilos.css'), 'utf-8'))
    const declaracion = css.match(/:root \{[^}]*font-feature-settings:([^;]+);/)?.[1]
    expect(declaracion).toMatch(LOCL_DESACTIVADO)
  })

  it('cap altre font-feature-settings de src/ no torna a activar locl', () => {
    const incumplimientos = ficherosConEstilos(SRC).flatMap((fichero) =>
      [
        ...sinComentarios(readFileSync(fichero, 'utf-8')).matchAll(
          /(?:font-feature-settings|fontFeatureSettings)\s*:([^;}\n]+)/g,
        ),
      ]
        .filter((coincidencia) => reactivaLocl(coincidencia[1]!))
        .map((coincidencia) => `${relative(SRC, fichero)}: ${coincidencia[0]}`),
    )
    expect(incumplimientos).toEqual([])
  })

  it.each([
    ["'locl' 0", false],
    ['"locl" off', false],
    ["'liga', 'locl' 0", false],
    ['inherit', false],
    ['unset', false],
    ['revert', false],
    ["'inherit',", false],
    ['inherit !important', false],
    ['normal', true],
    ["'liga'", true],
    ["'liga' 1, 'kern'", true],
  ])('reactivaLocl(%s) és %s', (valor, esperado) => {
    expect(reactivaLocl(valor)).toBe(esperado)
  })

  it('sinComentarios treu els comentaris de CSS i TypeScript', () => {
    const texto = [
      "/* font-feature-settings: 'liga'; */",
      "// fontFeatureSettings: 'liga'",
      'background: url(https://exemple.cat/a.svg);',
    ].join('\n')
    expect(sinComentarios(texto)).not.toMatch(/liga/)
    expect(sinComentarios(texto)).toContain('https://exemple.cat/a.svg')
  })

  it('el document es manté en català (lang="ca")', () => {
    const html = readFileSync(resolve(ARREL, 'index.html'), 'utf-8')
    expect(html).toMatch(/<html[^>]*\slang="ca"/)
  })
})
