// Marcadors de posició de les imatges (`recursos/marcador-*.svg`).
//
// Substitueixen les imatges que encara no existeixen (dades `[DEMO]`). Han de
// ser clarament marcadors: sense fotografies ni imatges externes, i només
// amb colors de la paleta.
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { PALETA } from '@/compartido/tema/paleta'

const RECURSOS = resolve(import.meta.dirname, '../../../src/compartido/tema/recursos')

const MARCADORES = readdirSync(RECURSOS).filter((nombre) => /^marcador-.*\.svg$/.test(nombre))

describe('marcadors de posició', () => {
  it('hi ha marcadors', () => {
    expect(MARCADORES.length).toBeGreaterThan(0)
  })

  it.each(MARCADORES)('%s només fa servir colors de la paleta', (archivo) => {
    const svg = readFileSync(resolve(RECURSOS, archivo), 'utf-8')
    const permitidos = Object.values(PALETA).map((color) => color.toLowerCase())
    const colores = [...svg.matchAll(/(?:fill|stroke)="([^"]+)"/gi)]
      .map((m) => m[1]!.toLowerCase())
      .filter((color) => color !== 'none')

    expect(colores.length).toBeGreaterThan(0)
    expect(colores.filter((color) => !permitidos.includes(color))).toEqual([])
  })

  it.each(MARCADORES)('%s no conté imatges, scripts, estils ni referències externes', (archivo) => {
    const svg = readFileSync(resolve(RECURSOS, archivo), 'utf-8')

    expect(svg).not.toMatch(/<image|<script|<foreignObject|href=|url\(/i)
    // Ni gestors d'esdeveniments (`onload=`…) ni estils, que podrien carregar
    // recursos o canviar els colors fora de la paleta.
    expect(svg).not.toMatch(/\son[a-z]+\s*=/i)
    expect(svg).not.toMatch(/<style|style=/i)
    expect(svg.length).toBeLessThan(2 * 1024)
  })
})
