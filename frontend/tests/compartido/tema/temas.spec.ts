import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  mezclarColores,
  RATIO_MINIMO_AA,
  RATIO_MINIMO_NO_TEXTO,
  ratioContraste,
} from '@/compartido/tema/contraste'
import { PALETA } from '@/compartido/tema/paleta'
import {
  coloresDePareja,
  colorDeToken,
  esNombreTema,
  NOMBRES_TEMA,
  OPACIDAD_BORDE_CAMPO,
  opcionesTemaVuetify,
  PAREJAS_CONTRASTE,
  PAREJAS_NO_TEXTO,
  TEMA_POR_DEFECTO,
  TEMAS,
  type NombreTema,
  type ParejaContraste,
} from '@/compartido/tema/temas'
import { claseTexturaDeTema, FONDOS_CON_TEXTURA, TEXTURAS } from '@/compartido/tema/texturas'

const CARPETA_TEMA = resolve(import.meta.dirname, '../../../src/compartido/tema')
const RECURSOS = resolve(CARPETA_TEMA, 'recursos')
const ESTILOS = readFileSync(resolve(CARPETA_TEMA, 'estilos.css'), 'utf-8')

/** Escapa un text per fer-lo servir dins d'una expressió regular. */
function escaparRegExp(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Descripció llegible d'una parella per als missatges d'error. */
function describirPareja(nombreTema: NombreTema, pareja: ParejaContraste) {
  const enfasis = pareja.enfasis ? ` (${pareja.enfasis})` : ''
  return `${nombreTema}: ${pareja.texto}${enfasis} sobre ${pareja.fondo}`
}

const CASOS = NOMBRES_TEMA.flatMap((nombreTema) =>
  PAREJAS_CONTRASTE.map(
    (pareja) => [describirPareja(nombreTema, pareja), nombreTema, pareja] as const,
  ),
)

describe('temes', () => {
  it('té carbon com a tema per defecte i reconeix només els temes existents', () => {
    expect(TEMA_POR_DEFECTO).toBe('carbon')
    expect(NOMBRES_TEMA).toEqual(['carbon', 'papel'])
    expect(esNombreTema('papel')).toBe(true)
    expect(esNombreTema('dark')).toBe(false)
    expect(esNombreTema(undefined)).toBe(false)
  })

  it('carbon és fosc i papel és clar', () => {
    expect(TEMAS.carbon.dark).toBe(true)
    expect(TEMAS.papel.dark).toBe(false)
  })

  it('passa a Vuetify els dos temes i el tema inicial', () => {
    expect(opcionesTemaVuetify().defaultTheme).toBe('carbon')
    expect(opcionesTemaVuetify('papel').defaultTheme).toBe('papel')
    expect(Object.keys(opcionesTemaVuetify().themes)).toEqual(['carbon', 'papel'])
  })

  it('fa servir exactament els colors del logotip', () => {
    expect(PALETA.rojoLogo).toBe('#C8102E')
    expect(PALETA.azulLogo).toBe('#012169')
    expect(PALETA.cremaLogo).toBe('#FFF4D9')
    for (const nombreTema of NOMBRES_TEMA) {
      expect(TEMAS[nombreTema].colors['rojo-club']).toBe(PALETA.rojoLogo)
      expect(TEMAS[nombreTema].colors['azul-club']).toBe(PALETA.azulLogo)
      expect(TEMAS[nombreTema].colors['crema-club']).toBe(PALETA.cremaLogo)
      expect(TEMAS[nombreTema].colors.primary).toBe(PALETA.rojoLogo)
    }
  })

  it('només fa servir colors de la paleta, en format #RRGGBB', () => {
    const valoresPaleta = new Set<string>(Object.values(PALETA))
    for (const valor of Object.values(PALETA)) {
      expect(valor).toMatch(/^#[0-9A-F]{6}$/)
    }
    for (const nombreTema of NOMBRES_TEMA) {
      for (const [token, valor] of Object.entries(TEMAS[nombreTema].colors)) {
        expect(valoresPaleta.has(valor), `${nombreTema}.${token}`).toBe(true)
      }
    }
  })

  it('declara un on-* per a cada token de color i els dos temes tenen els mateixos tokens', () => {
    const tokensCarbon = Object.keys(TEMAS.carbon.colors).sort()
    expect(Object.keys(TEMAS.papel.colors).sort()).toEqual(tokensCarbon)
    for (const token of tokensCarbon.filter((t) => !t.startsWith('on-'))) {
      expect(tokensCarbon, `falta on-${token}`).toContain(`on-${token}`)
    }
  })

  it('cada on-* forma part de les parelles de contrast declarades', () => {
    const textos = new Set(PAREJAS_CONTRASTE.map((pareja) => `${pareja.texto}|${pareja.fondo}`))
    for (const token of Object.keys(TEMAS.carbon.colors).filter((t) => !t.startsWith('on-'))) {
      expect(textos.has(`on-${token}|${token}`), `on-${token} sobre ${token}`).toBe(true)
    }
  })

  it.each(CASOS)("%s arriba a l'AA (4,5:1)", (_descripcion, nombreTema, pareja) => {
    const { texto, fondo } = coloresDePareja(nombreTema, pareja)

    expect(ratioContraste(texto, fondo)).toBeGreaterThanOrEqual(RATIO_MINIMO_AA)
  })

  it('no permet el vermell ni el blau del logotip com a text sobre el fons fosc', () => {
    // Recordatori de per què existeix `acento`: el vermell del logotip només
    // fa ~3:1 sobre el negre carbó i el blau, ~1,2:1.
    const fondo = TEMAS.carbon.colors.background!
    expect(ratioContraste(PALETA.rojoLogo, fondo)).toBeLessThan(RATIO_MINIMO_AA)
    expect(ratioContraste(PALETA.azulLogo, fondo)).toBeLessThan(RATIO_MINIMO_AA)
    const declaradas = PAREJAS_CONTRASTE.map((pareja) => `${pareja.texto}|${pareja.fondo}`)
    expect(declaradas).not.toContain('primary|background')
    expect(declaradas).not.toContain('azul-club|background')
  })
})

describe('marc de la web pública', () => {
  it('amb carbon, el marc és igual que el fons: cap canvi visual', () => {
    expect(TEMAS.carbon.colors.marco).toBe(TEMAS.carbon.colors.background)
    expect(TEMAS.carbon.colors['on-marco']).toBe(TEMAS.carbon.colors['on-background'])
  })

  it('amb papel, el marc és beix envellit i es distingeix del fons', () => {
    expect(TEMAS.papel.colors.marco).toBe(PALETA.beigeEnvejecido)
    expect(TEMAS.papel.colors['on-marco']).toBe(PALETA.negroCarbon)
    expect(TEMAS.papel.colors.marco).not.toBe(TEMAS.papel.colors.background)
  })

  it('on-marco és igual que on-background als dos temes', () => {
    // `text-medium-emphasis` de Vuetify pinta el text amb `on-background`
    // sigui quin sigui el fons: al marc només és correcte si coincideixen.
    for (const nombreTema of NOMBRES_TEMA) {
      expect(TEMAS[nombreTema].colors['on-marco'], nombreTema).toBe(
        TEMAS[nombreTema].colors['on-background'],
      )
    }
  })

  it('acento sobre el marc no és una parella de text permesa', () => {
    // Amb la textura de paper en el pitjor punt només fa 4,05:1.
    const declaradas = PAREJAS_CONTRASTE.map((pareja) => `${pareja.texto}|${pareja.fondo}`)
    expect(declaradas).not.toContain('acento|marco')
  })

  it.each(
    NOMBRES_TEMA.flatMap((nombreTema) =>
      PAREJAS_NO_TEXTO.map(
        (pareja) => [describirPareja(nombreTema, pareja), nombreTema, pareja] as const,
      ),
    ),
  )('%s arriba al 3:1 dels elements no textuals', (_descripcion, nombreTema, pareja) => {
    const { texto, fondo } = coloresDePareja(nombreTema, pareja)

    expect(ratioContraste(texto, fondo)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
  })
})

describe('textures', () => {
  it.each(TEXTURAS.map((textura) => [textura.archivo, textura] as const))(
    "%s només fa servir la tinta declarada i no en supera l'opacitat màxima",
    (archivo, textura) => {
      const svg = readFileSync(resolve(RECURSOS, archivo), 'utf-8')

      // Cap filtre que es calculi en temps d'execució.
      expect(svg).not.toMatch(/<filter|feTurbulence/i)
      const colores = [...svg.matchAll(/(?:fill|stroke)="(#[0-9a-f]{3,8})"/gi)].map((m) =>
        m[1]!.toUpperCase(),
      )
      expect(colores.length).toBeGreaterThan(0)
      expect(new Set(colores)).toEqual(new Set([textura.tinta.toUpperCase()]))
      // Cada atribut d'opacitat és una capa. En el pitjor punt se superposen
      // totes: opacitat composta = 1 - Π(1 - opacitat_i).
      const opacidades = [...svg.matchAll(/(?:fill-|stroke-)?opacity="([\d.]+)"/g)].map((m) =>
        Number(m[1]),
      )
      expect(opacidades.length).toBeGreaterThan(0)
      const opacidadCompuesta =
        1 - opacidades.reduce((transparencia, opacidad) => transparencia * (1 - opacidad), 1)
      expect(opacidadCompuesta).toBeLessThanOrEqual(textura.opacidadMaxima)
      // Fitxers petits: es repeteixen com a mosaic.
      expect(svg.length).toBeLessThan(8 * 1024)
    },
  )

  it.each(TEXTURAS.map((textura) => [textura.clase, textura] as const))(
    'estilos.css defineix la classe .%s amb el seu fitxer',
    (clase, textura) => {
      const regla = new RegExp(
        `\\.${escaparRegExp(clase)}\\s*\\{[^}]*url\\('\\./recursos/${escaparRegExp(textura.archivo)}'\\)`,
      )

      expect(ESTILOS).toMatch(regla)
    },
  )

  it.each(
    TEXTURAS.flatMap((textura) =>
      FONDOS_CON_TEXTURA.map((fondo) => [textura.archivo, fondo, textura] as const),
    ),
  )(
    "%s manté l'AA de les parelles sobre %s en el pitjor punt de la textura",
    (_archivo, fondoTextura, textura) => {
      const parejas = PAREJAS_CONTRASTE.filter((pareja) => pareja.fondo === fondoTextura)
      expect(parejas.length).toBeGreaterThan(0)
      for (const pareja of parejas) {
        const { texto, fondo } = coloresDePareja(textura.tema, pareja)
        const fondoConTextura = mezclarColores(textura.tinta, fondo, textura.opacidadMaxima)
        expect(
          ratioContraste(texto, fondoConTextura),
          describirPareja(textura.tema, pareja),
        ).toBeGreaterThanOrEqual(RATIO_MINIMO_AA)
      }
    },
  )

  it.each(TEXTURAS.map((textura) => [textura.archivo, textura] as const))(
    '%s manté el 3:1 dels elements no textuals en el pitjor punt de la textura',
    (_archivo, textura) => {
      const parejas = PAREJAS_NO_TEXTO.filter((pareja) =>
        (FONDOS_CON_TEXTURA as readonly string[]).includes(pareja.fondo),
      )
      expect(parejas.length).toBeGreaterThan(0)
      for (const pareja of parejas) {
        const { texto, fondo } = coloresDePareja(textura.tema, pareja)
        const fondoConTextura = mezclarColores(textura.tinta, fondo, textura.opacidadMaxima)
        expect(
          ratioContraste(texto, fondoConTextura),
          describirPareja(textura.tema, pareja),
        ).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
      }
    },
  )
})

describe('textura de cada tema', () => {
  it('cada tema té una textura i la classe correspon al seu tema', () => {
    expect(claseTexturaDeTema('carbon')).toBe('textura-grafito')
    expect(claseTexturaDeTema('papel')).toBe('textura-papel')
    for (const nombreTema of NOMBRES_TEMA) {
      const textura = TEXTURAS.find(
        (candidata) => candidata.clase === claseTexturaDeTema(nombreTema),
      )
      expect(textura?.tema).toBe(nombreTema)
    }
  })
})

describe('vora dels camps', () => {
  it('estilos.css fa servir OPACIDAD_BORDE_CAMPO per a --v-field-border-opacity', () => {
    expect(ESTILOS).toContain(`--v-field-border-opacity: ${OPACIDAD_BORDE_CAMPO};`)
  })

  // El color de la vora és el del text del contenidor, que pot portar
  // l'opacitat d'èmfasi alt de Vuetify (0,87 al tema clar): es pren el pitjor cas.
  const OPACIDAD_ENFASIS_ALTO_MINIMA = 0.87

  it.each(
    NOMBRES_TEMA.flatMap((nombreTema) =>
      (['background', 'surface', 'surface-light'] as const).map(
        (fondo) => [nombreTema, fondo] as const,
      ),
    ),
  )('%s: la vora dels camps sobre %s arriba al 3:1 (WCAG 1.4.11)', (nombreTema, fondo) => {
    const colorFondo = colorDeToken(nombreTema, fondo)
    const colorTexto = colorDeToken(nombreTema, `on-${fondo}`)
    const borde = mezclarColores(
      colorTexto,
      colorFondo,
      OPACIDAD_BORDE_CAMPO * OPACIDAD_ENFASIS_ALTO_MINIMA,
    )

    expect(ratioContraste(borde, colorFondo)).toBeGreaterThanOrEqual(RATIO_MINIMO_NO_TEXTO)
  })
})
