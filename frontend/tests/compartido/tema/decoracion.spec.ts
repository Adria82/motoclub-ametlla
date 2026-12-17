// Decoració del tema `carbon` (`estilos.css`): la vinyeta (`vineta-carbon`)
// i les brotxades vermelles (`brochazos-rojos`) de la portada.
//
// Comprova que només es mostren amb el tema `carbon`, que no fan servir
// colors fora de la paleta, que la vinyeta no fa baixar cap contrast i que
// les brotxades són decoratives, segures i s'amaguen quan cal.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  luminanciaRelativa,
  mezclarColores,
  RATIO_MINIMO_AA,
  ratioContraste,
} from '@/compartido/tema/contraste'
import { PALETA } from '@/compartido/tema/paleta'
import { coloresDePareja, OPACIDAD_VINETA, PAREJAS_CONTRASTE, TEMAS } from '@/compartido/tema/temas'
import { TEXTURAS } from '@/compartido/tema/texturas'

import { escaparRegExp } from '../../utilidades/expresiones'
import { contenidoActivoSvg } from '../../utilidades/svgSeguro'

const CARPETA_TEMA = resolve(import.meta.dirname, '../../../src/compartido/tema')
const RECURSOS = resolve(CARPETA_TEMA, 'recursos')
const ESTILOS = readFileSync(resolve(CARPETA_TEMA, 'estilos.css'), 'utf-8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)
const PORTADA = readFileSync(
  resolve(import.meta.dirname, '../../../src/areas/publica/componentes/PortadaInicio.vue'),
  'utf-8',
)
const ARCHIVO_BROCHAZOS = 'brochazos-rojos.svg'

/** Declaracions (juntes) de totes les regles amb exactament aquest selector. */
function declaraciones(css: string, selector: string): string {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((regla) =>
      regla[1]!
        .split(',')
        .map((parte) => parte.trim())
        .includes(selector),
    )
    .map((regla) => regla[2]!)
    .join('\n')
}

/** Contingut dels blocs `@media` amb exactament aquesta condició. */
function bloquesMedia(css: string, condicion: string): string {
  const bloques: string[] = []
  for (const coincidencia of css.matchAll(/@media\s+([^{]+)\{/g)) {
    if (coincidencia[1]!.trim() !== condicion) continue
    // Fins a la clau que tanca el bloc.
    let profundidad = 1
    let fin = coincidencia.index + coincidencia[0].length
    while (profundidad > 0 && fin < css.length) {
      if (css[fin] === '{') profundidad++
      if (css[fin] === '}') profundidad--
      fin++
    }
    bloques.push(css.slice(coincidencia.index + coincidencia[0].length, fin - 1))
  }
  return bloques.join('\n')
}

/** Valor d'una propietat dins d'unes declaracions (o `undefined`). */
function valor(declaracionesCss: string, propiedad: string): string | undefined {
  const regla = new RegExp(`(?:^|[\\s;])${escaparRegExp(propiedad)}\\s*:\\s*([^;]+);`)
  return declaracionesCss.match(regla)?.[1]?.replace(/\s+/g, ' ').trim()
}

/** Colors literals: hexadecimals i funcions de color amb valors numèrics. */
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|rgba?\(\s*\d|hsla?\(\s*\d/i

describe('vinyeta del tema carbon', () => {
  const carbon = declaraciones(ESTILOS, '.v-theme--carbon')
  const vineta = valor(carbon, '--mc-vineta') ?? ''

  it('el negre profund és més fosc que el negre carbó del fons', () => {
    expect(luminanciaRelativa(PALETA.negroProfundo)).toBeLessThan(
      luminanciaRelativa(PALETA.negroCarbon),
    )
    expect(TEMAS.carbon.colors.background).toBe(PALETA.negroCarbon)
  })

  it('el color és una variable només del tema carbon, presa de la paleta', () => {
    expect(TEMAS.carbon.variables['color-vineta']).toBe(PALETA.negroProfundo)
    expect(TEMAS.papel.variables['color-vineta']).toBeUndefined()
  })

  it('és un degradat radial cap al color del tema amb OPACIDAD_VINETA, sense colors literals', () => {
    expect(vineta).toMatch(/^radial-gradient\(/)
    expect(vineta).toContain(`rgba(var(--v-color-vineta), ${OPACIDAD_VINETA})`)
    expect(vineta).not.toMatch(COLOR_LITERAL)
    expect(OPACIDAD_VINETA).toBeGreaterThan(0)
    expect(OPACIDAD_VINETA).toBeLessThanOrEqual(1)
  })

  it('la classe la pinta només a través de la variable del tema; papel no en té', () => {
    expect(valor(declaraciones(ESTILOS, '.vineta-carbon::after'), 'background-image')).toBe(
      'var(--mc-vineta, none)',
    )
    expect(valor(declaraciones(ESTILOS, '.v-theme--papel'), '--mc-vineta')).toBe('none')
  })

  it('és un pseudoelement buit, sota les brotxades i sense interacció', () => {
    const despues = declaraciones(ESTILOS, '.vineta-carbon::after')
    expect(valor(despues, 'content')).toBe("''")
    expect(valor(despues, 'pointer-events')).toBe('none')
    expect(valor(declaraciones(ESTILOS, '.vineta-carbon'), 'isolation')).toBe('isolate')
    const zVineta = Number(valor(despues, 'z-index'))
    const zBrochazos = Number(valor(declaraciones(ESTILOS, '.brochazos-rojos::before'), 'z-index'))
    expect(zVineta).toBeLessThan(zBrochazos)
  })

  it("s'esvaeix fins a 0 a la vora inferior (cap salt de to amb la secció de sota)", () => {
    const mascara = valor(declaraciones(ESTILOS, '.vineta-carbon::after'), 'mask-image') ?? ''
    expect(mascara).toMatch(
      /^linear-gradient\( ?to bottom, #000 calc\(100% - [^)]+\)\), transparent 100%\s?\)$/,
    )
  })

  it('no es mostra a mòbil ni amb colors forçats', () => {
    const media = bloquesMedia(ESTILOS, '(max-width: 599.98px), (forced-colors: active)')
    expect(valor(declaraciones(media, '.vineta-carbon::after'), 'display')).toBe('none')
  })

  it('al tema carbon, tot el text permès sobre el fons és més clar que el fons', () => {
    // Per això enfosquir el fons només pot fer pujar el contrast.
    const fondo = TEMAS.carbon.colors.background!
    for (const pareja of PAREJAS_CONTRASTE.filter((p) => p.fondo === 'background')) {
      const { texto } = coloresDePareja('carbon', pareja)
      expect(luminanciaRelativa(texto), pareja.texto).toBeGreaterThan(luminanciaRelativa(fondo))
    }
  })

  it.each(PAREJAS_CONTRASTE.filter((pareja) => pareja.fondo === 'background'))(
    "carbon: $texto sobre la vinyeta no baixa del contrast sense vinyeta (ni de l'AA)",
    (pareja) => {
      const textura = TEXTURAS.find((candidata) => candidata.tema === 'carbon')!
      const { texto, fondo } = coloresDePareja('carbon', pareja)
      // Pitjor punt de la textura (el més clar) i, a sobre, la vinyeta.
      for (const fondoBase of [
        fondo,
        mezclarColores(textura.tinta, fondo, textura.opacidadMaxima),
      ]) {
        const sinVineta = ratioContraste(texto, fondoBase)
        for (let paso = 0; paso <= 10; paso++) {
          const opacidad = (OPACIDAD_VINETA * paso) / 10
          const conVineta = mezclarColores(PALETA.negroProfundo, fondoBase, opacidad)
          const ratio = ratioContraste(texto, conVineta)
          expect(ratio).toBeGreaterThanOrEqual(sinVineta)
          expect(ratio).toBeGreaterThanOrEqual(RATIO_MINIMO_AA)
        }
      }
    },
  )
})

describe('brotxades vermelles', () => {
  const svg = readFileSync(resolve(RECURSOS, ARCHIVO_BROCHAZOS), 'utf-8')
  const antes = declaraciones(ESTILOS, '.brochazos-rojos::before')

  it("l'SVG només fa servir el vermell del logotip", () => {
    const colores = [...svg.matchAll(/(?:fill|stroke)="([^"]+)"/gi)]
      .map((m) => m[1]!.toUpperCase())
      .filter((color) => color !== 'NONE')

    expect(colores.length).toBeGreaterThan(0)
    expect(new Set(colores)).toEqual(new Set([PALETA.rojoLogo]))
  })

  it("l'SVG no conté imatges, scripts, estils, filtres, animacions ni referències externes", () => {
    expect(contenidoActivoSvg(svg)).toEqual([])
    expect(svg).not.toMatch(/<filter|<mask|<animate|<set|<text/i)
    expect(svg.length).toBeLessThan(8 * 1024)
  })

  it('només el tema carbon en defineix la imatge; papel no en té', () => {
    expect(valor(declaraciones(ESTILOS, '.v-theme--carbon'), '--mc-brochazos')).toBe(
      `url('./recursos/${ARCHIVO_BROCHAZOS}')`,
    )
    expect(valor(declaraciones(ESTILOS, '.v-theme--papel'), '--mc-brochazos')).toBe('none')
    expect(valor(antes, 'background-image')).toBe('var(--mc-brochazos, none)')
  })

  it('és un pseudoelement buit, darrere del contingut i sense interacció', () => {
    expect(valor(antes, 'content')).toBe("''")
    expect(valor(antes, 'z-index')).toBe('-1')
    expect(valor(antes, 'pointer-events')).toBe('none')
    // Context d'apilament propi: el pseudoelement queda darrere del
    // contingut de l'element, però no darrere del seu fons.
    expect(valor(declaraciones(ESTILOS, '.brochazos-rojos'), 'isolation')).toBe('isolate')
  })

  it("una màscara l'esvaeix abans de la caixa del text (límits que declara l'element)", () => {
    const mascara = valor(antes, 'mask-image') ?? ''
    expect(mascara).toContain('var(--mc-brochazos-limite-x, 0px)')
    expect(mascara).toContain('var(--mc-brochazos-limite-y, 0px)')
    expect(mascara).toMatch(/transparent calc\(var\(--mc-brochazos-limite-x, 0px\) - /)
    expect(mascara).toMatch(/transparent calc\(var\(--mc-brochazos-limite-y, 0px\) - /)
  })

  it("s'amaguen a mòbil, amb colors forçats i amb més contrast", () => {
    const media = bloquesMedia(
      ESTILOS,
      '(max-width: 599.98px), (forced-colors: active), (prefers-contrast: more)',
    )
    expect(valor(declaraciones(media, '.brochazos-rojos::before'), 'display')).toBe('none')
  })
})

describe('decoració de la portada', () => {
  const estilosPortada = (PORTADA.match(/<style scoped>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  )
  const portada = declaraciones(estilosPortada, '.portada-inicio')
  const contenido = declaraciones(estilosPortada, '.portada-inicio__contenido')

  it('la portada porta la vinyeta i les brotxades i declara la caixa del text', () => {
    expect(PORTADA).toMatch(/class="portada-inicio vineta-carbon brochazos-rojos"/)
    expect(valor(portada, '--mc-brochazos-limite-x')).toBeDefined()
    expect(valor(portada, '--mc-brochazos-limite-y')).toBeDefined()
  })

  it('la caixa de les brotxades fa servir els mateixos marges i amplada que el contingut', () => {
    const limiteX = valor(portada, '--mc-brochazos-limite-x') ?? ''
    const anchoMaximo = valor(contenido, 'max-width')

    // L'espai que sobra fora del contingut es calcula amb el seu `max-width`.
    expect(anchoMaximo).toMatch(/^\d+px$/)
    expect(limiteX).toContain(`(100% - ${anchoMaximo}) / 2`)
    // Els límits i el marge interior del contingut surten de les mateixes variables.
    expect(limiteX).toContain('var(--portada-margen-lateral)')
    expect(valor(portada, '--mc-brochazos-limite-y')).toBe('var(--portada-margen-superior)')
    expect(valor(contenido, 'padding')).toMatch(
      /^var\(--portada-margen-superior\) var\(--portada-margen-lateral\) /,
    )
  })

  it("el lema s'inclina sense girar: les vores laterals no surten de la columna del text", () => {
    const lema = declaraciones(estilosPortada, '.portada-inicio__lema')

    expect(valor(lema, 'transform')).toMatch(/^skewY\(/)
    expect(lema).not.toMatch(/rotate|margin-inline-start/)
  })
})
