import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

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

import { contenidoActivoSvg } from '../../utilidades/svgSeguro'

const RAIZ_SRC = resolve(import.meta.dirname, '../../../src')
const CARPETA_TEMA = resolve(RAIZ_SRC, 'compartido/tema')
const RECURSOS = resolve(CARPETA_TEMA, 'recursos')
const ESTILOS = readFileSync(resolve(CARPETA_TEMA, 'estilos.css'), 'utf-8')

/**
 * Mida màxima d'una textura. El carbonet són milers de motes (camins de
 * longitud zero amb moviments relatius) en un mosaic de 360 px: ~38 KB. Es
 * baixa només un cop al principi (i el navegador la desa a la memòria cau).
 */
const TAMANO_MAXIMO_TEXTURA = 40 * 1024

/** Escapa un text per fer-lo servir dins d'una expressió regular. */
function escaparRegExp(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Tots els components `.vue` de `src/`. */
function componentesVue(carpeta: string): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = join(carpeta, entrada.name)
    if (entrada.isDirectory()) return componentesVue(ruta)
    return entrada.name.endsWith('.vue') ? [ruta] : []
  })
}

/** Ruta relativa a `src/`, amb barres `/`. */
function rutaRelativa(fichero: string): string {
  return relative(RAIZ_SRC, fichero).split(sep).join('/')
}

/** Elements que poden aparèixer en un SVG de textura. */
const ELEMENTOS_TEXTURA = new Set(['svg', 'g', 'path', 'circle'])
/** Elements que pinten (la resta només agrupen). */
const ELEMENTOS_PINTADOS = new Set(['path', 'circle'])
const ATRIBUTOS_OPACIDAD = ['opacity', 'fill-opacity', 'stroke-opacity'] as const

/** Element d'un SVG de textura, amb els atributs i el pare. */
interface NodoSvg {
  nombre: string
  atributos: ReadonlyMap<string, string>
  padre: NodoSvg | undefined
}

/**
 * Llegeix un SVG de textura com a arbre d'elements. És estricte a propòsit:
 * només admet etiquetes amb atributs entre cometes dobles i espais entre
 * etiquetes; qualsevol altra cosa (text, comentaris, CDATA, cometes simples,
 * atributs repetits, etiquetes mal tancades) fa fallar el test, perquè podria
 * amagar alguna cosa que es pinta.
 */
function analizarSvg(svg: string): NodoSvg[] {
  const etiqueta = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[A-Za-z][\w:.-]*="[^"<]*")*)\s*(\/?)>/y
  const nodos: NodoSvg[] = []
  const abiertos: NodoSvg[] = []
  let posicion = 0
  while (posicion < svg.length) {
    const espacios = /\s*/y
    espacios.lastIndex = posicion
    espacios.exec(svg)
    posicion = espacios.lastIndex
    if (posicion >= svg.length) break
    etiqueta.lastIndex = posicion
    const coincidencia = etiqueta.exec(svg)
    if (coincidencia === null)
      throw new Error(
        `Contingut no admès a la posició ${posicion}: ${svg.slice(posicion, posicion + 40)}`,
      )
    posicion = etiqueta.lastIndex
    const [, cierre, nombre, textoAtributos, autocierre] = coincidencia as unknown as string[]
    if (cierre) {
      if (abiertos.pop()?.nombre !== nombre) throw new Error(`</${nombre}> no tanca res`)
      continue
    }
    const atributos = new Map<string, string>()
    for (const [, clave, valor] of textoAtributos!.matchAll(/([A-Za-z][\w:.-]*)="([^"]*)"/g)) {
      if (atributos.has(clave!)) throw new Error(`Atribut repetit: ${clave} a <${nombre}>`)
      atributos.set(clave!, valor!)
    }
    const nodo: NodoSvg = { nombre: nombre!, atributos, padre: abiertos.at(-1) }
    if (nodo.padre === undefined && nodos.length > 0) throw new Error('Més d’un element arrel')
    nodos.push(nodo)
    if (!autocierre) abiertos.push(nodo)
  }
  if (abiertos.length > 0) throw new Error(`<${abiertos.at(-1)!.nombre}> sense tancar`)
  return nodos
}

/**
 * Valor d'un atribut d'opacitat: només un número entre 0 i 1. Els
 * percentatges i qualsevol altra forma fallen (SVG 1.1 no admet
 * percentatges, i un navegador que no l'interpreta l'ignora i pinta a 1).
 */
function leerOpacidad(valor: string, contexto: string): number {
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(valor))
    throw new Error(`Opacitat no interpretable a ${contexto}: "${valor}"`)
  const opacidad = Number(valor)
  if (opacidad > 1) throw new Error(`Opacitat fora de 0–1 a ${contexto}: "${valor}"`)
  return opacidad
}

/** Valor heretat d'una propietat de presentació (de l'element o d'un avantpassat). */
function heredado(nodo: NodoSvg, propiedad: string): string | undefined {
  for (let actual: NodoSvg | undefined = nodo; actual; actual = actual.padre) {
    const valor = actual.atributos.get(propiedad)
    if (valor !== undefined) return valor
  }
  return undefined
}

/**
 * Problemes d'estructura d'un SVG de textura (buit si no en té cap) i les
 * opacitats que declara (una capa per atribut d'opacitat). Les opacitats no
 * interpretables fan llançar una excepció.
 */
function analizarTextura(svg: string, tinta: string) {
  const problemas: string[] = []
  const nodos = analizarSvg(svg)
  if (nodos[0]?.nombre !== 'svg') problemas.push('l’element arrel no és <svg>')
  // Cap element que dupliqui, transformi o estilitzi el que es pinta.
  if (/<use\b|<defs\b|\stransform\s*=|style\s*=/i.test(svg))
    problemas.push('conté <use>, <defs>, transform o style')
  const opacidades: number[] = []
  for (const nodo of nodos) {
    if (!ELEMENTOS_TEXTURA.has(nodo.nombre)) problemas.push(`element no admès: <${nodo.nombre}>`)
    for (const atributo of ATRIBUTOS_OPACIDAD) {
      const valor = nodo.atributos.get(atributo)
      if (valor !== undefined) opacidades.push(leerOpacidad(valor, `<${nodo.nombre} ${atributo}>`))
    }
    for (const atributo of ['fill', 'stroke']) {
      const color = nodo.atributos.get(atributo)
      if (color !== undefined && color !== 'none' && color.toUpperCase() !== tinta.toUpperCase())
        problemas.push(`<${nodo.nombre} ${atributo}="${color}"> no és la tinta`)
    }
    if (!ELEMENTOS_PINTADOS.has(nodo.nombre)) continue
    // Cada canal que pinta (el `fill` per defecte és negre; el `stroke`, cap)
    // ha de ser de la tinta i rebre una opacitat: la d'un grup o la pròpia
    // (`opacity`), o la del canal (`fill-opacity`/`stroke-opacity`, pròpia
    // o heretada del grup).
    let teOpacidad = false
    for (let actual: NodoSvg | undefined = nodo; actual; actual = actual.padre)
      teOpacidad ||= actual.atributos.has('opacity')
    for (const [canal, porDefecto] of [
      ['fill', '#000000'],
      ['stroke', 'none'],
    ] as const) {
      const color = heredado(nodo, canal) ?? porDefecto
      if (color === 'none') continue
      if (color.toUpperCase() !== tinta.toUpperCase())
        problemas.push(`un <${nodo.nombre}> pinta el ${canal} amb ${color}, no amb la tinta`)
      if (!teOpacidad && heredado(nodo, `${canal}-opacity`) === undefined)
        problemas.push(`un <${nodo.nombre}> pinta el ${canal} sense cap opacitat`)
    }
  }
  return { problemas: [...new Set(problemas)], opacidades }
}

/** Opacitat composta de les capes en el pitjor punt: `1 - Π(1 - opacitat_i)`. */
function opacidadCompuesta(opacidades: readonly number[]) {
  return 1 - opacidades.reduce((transparencia, opacidad) => transparencia * (1 - opacidad), 1)
}

/**
 * Selector que conté la classe com a mot sencer (sola, composta, amb
 * pseudoclasse o descendent). Abans del punt hi pot haver qualsevol cosa
 * (`div.textura-x`, `.a.textura-x`); després, el nom ha d'acabar.
 */
function afectaClase(selector: string, clase: string) {
  return new RegExp(`\\.${escaparRegExp(clase)}(?![\\w-])`).test(selector)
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

  it('carbon: acento sobre surface-light i surface-bright no és una parella de text permesa', () => {
    // El vermell clar d'`acento` només fa ~4,27:1 sobre el grafit clar
    // d'aquestes superfícies: per a text vermell sobre elles, cal un altre
    // color. Si algú afegeix la parella a PAREJAS_CONTRASTE, fallarà el test
    // de l'AA de carbon.
    const declaradas = PAREJAS_CONTRASTE.map((pareja) => `${pareja.texto}|${pareja.fondo}`)
    for (const fondo of ['surface-light', 'surface-bright']) {
      const ratio = ratioContraste(colorDeToken('carbon', 'acento'), colorDeToken('carbon', fondo))
      expect(ratio, `carbon: acento sobre ${fondo}`).toBeLessThan(RATIO_MINIMO_AA)
      expect(
        declaradas,
        `acento sobre ${fondo} no arriba a l'AA al tema carbon (${ratio.toFixed(2)}:1)`,
      ).not.toContain(`acento|${fondo}`)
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
      // Només elements coneguts, cada element pintat de la tinta i amb una
      // opacitat (`analizarTextura`).
      const { problemas, opacidades } = analizarTextura(svg, textura.tinta)
      expect(problemas).toEqual([])
      // Cada atribut d'opacitat és una capa. En el pitjor punt se superposen
      // totes: opacitat composta = 1 - Π(1 - opacitat_i).
      expect(opacidades.length).toBeGreaterThan(0)
      expect(opacidadCompuesta(opacidades)).toBeLessThanOrEqual(textura.opacidadMaxima)
      expect(svg.length).toBeLessThan(TAMANO_MAXIMO_TEXTURA)
    },
  )

  it.each(TEXTURAS.map((textura) => [textura.archivo] as const))(
    '%s no conté imatges, scripts, estils ni referències externes',
    (archivo) => {
      const svg = readFileSync(resolve(RECURSOS, archivo), 'utf-8')

      expect(contenidoActivoSvg(svg)).toEqual([])
    },
  )

  it("l'anàlisi de les textures falla amb estructures o opacitats que no pot verificar", () => {
    const tinta = '#F5F0E6'
    const svg = (cuerpo: string) => `<svg xmlns="http://www.w3.org/2000/svg">${cuerpo}</svg>`
    const problemas = (cuerpo: string) => analizarTextura(svg(cuerpo), tinta).problemas

    // Casos vàlids: opacitat de grup, de canal heretada i pròpia.
    expect(problemas(`<g opacity="0.1" fill="${tinta}"><path d="M0 0h1v1z"/></g>`)).toEqual([])
    expect(problemas(`<g fill="${tinta}" fill-opacity=".1"><circle r="1"/></g>`)).toEqual([])
    expect(problemas(`<path fill="${tinta}" fill-opacity="0.1" d="M0 0h1v1z"/>`)).toEqual([])
    // Elements no admesos, transformacions i referències.
    expect(problemas(`<g opacity="0.1"><rect fill="${tinta}"/></g>`)).not.toEqual([])
    expect(
      problemas(`<g opacity="0.1" transform="scale(2)"><path fill="${tinta}"/></g>`),
    ).not.toEqual([])
    expect(problemas(`<defs><path id="a" fill="${tinta}"/></defs><use/>`)).not.toEqual([])
    // Element pintat sense opacitat, amb el negre per defecte o amb un traç sense opacitat.
    expect(problemas(`<path fill="${tinta}" d="M0 0h1v1z"/>`)).not.toEqual([])
    expect(problemas(`<g opacity="0.1"><path d="M0 0h1v1z"/></g>`)).not.toEqual([])
    expect(
      problemas(`<g fill="${tinta}" fill-opacity="0.1"><circle stroke="${tinta}" r="1"/></g>`),
    ).not.toEqual([])
    // Opacitats no interpretables o fora de 0–1.
    for (const valor of ['50%', '1e-1', '', '-0.1', '1.5', 'calc(0.1)'])
      expect(() => problemas(`<g opacity="${valor}"><path fill="${tinta}"/></g>`), valor).toThrow()
    // Contingut que no és una etiqueta (comentaris, text, cometes simples).
    expect(() => problemas('<!-- x --><g opacity="0.1"/>')).toThrow()
    expect(() => problemas("<g opacity='0.1'/>")).toThrow()
    expect(() => problemas('<g opacity="0.1">x</g>')).toThrow()
  })

  it.each(TEXTURAS.map((textura) => [textura.clase, textura] as const))(
    'estilos.css defineix la classe .%s amb el seu fitxer',
    (clase, textura) => {
      const regla = new RegExp(
        `\\.${escaparRegExp(clase)}\\s*\\{[^}]*url\\('\\./recursos/${escaparRegExp(textura.archivo)}'\\)`,
      )

      expect(ESTILOS).toMatch(regla)
    },
  )

  it.each(TEXTURAS.map((textura) => [textura.clase] as const))(
    'estilos.css repeteix en mosaic la textura .%s',
    (clase) => {
      // El reinici de Vuetify (`vuetify-core.reset`) posa `background-repeat:
      // no-repeat` a tots els elements: sense `repeat`, només es pintaria el
      // primer mosaic. Les regles que afecten la classe (sola, composta, amb
      // pseudoclasse o com a avantpassat, també en una llista de selectors)
      // han de declarar `repeat` i cap altre valor.
      const sinComentarios = ESTILOS.replace(/\/\*[\s\S]*?\*\//g, '')
      const valores = [...sinComentarios.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter((regla) => afectaClase(regla[1]!, clase))
        .flatMap((regla) =>
          [...regla[2]!.matchAll(/background-repeat\s*:\s*([^;]+);/g)].map((m) => m[1]!.trim()),
        )

      expect(valores.length).toBeGreaterThan(0)
      expect(new Set(valores)).toEqual(new Set(['repeat']))
      // Cap forma abreviada `background:` que el pugui restablir.
      expect(sinComentarios).not.toMatch(/(^|[\s;{])background\s*:/)
    },
  )

  it('els components .vue no declaren `background:` ni `background-repeat` (restablirien el mosaic)', () => {
    // Una classe de textura es pot posar a qualsevol element des d'una
    // plantilla, i un estil del component podria tornar a `no-repeat` o
    // restablir-lo amb la forma abreujada. Si mai cal, s'afegeix el fitxer
    // a `EXCEPCIONES`, justificat. (`background-image: none`, p. ex. al menú
    // en línia de la capçalera, no afecta la repetició.)
    const EXCEPCIONES: readonly string[] = []
    const infractores = componentesVue(RAIZ_SRC)
      .filter((fichero) => !EXCEPCIONES.includes(rutaRelativa(fichero)))
      .filter((fichero) =>
        [...readFileSync(fichero, 'utf-8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)]
          .map((bloque) => bloque[1]!.replace(/\/\*[\s\S]*?\*\//g, ''))
          .some((css) => /(^|[\s;{])background(?:-repeat)?\s*:/.test(css)),
      )
      .map(rutaRelativa)

    expect(infractores).toEqual([])
  })

  it('reconeix la classe de textura en selectors compostos, amb pseudoclasse i descendents', () => {
    for (const selector of [
      '.textura-grafito',
      'div.textura-grafito',
      '.textura-grafito:hover',
      '.textura-grafito::before',
      '.v-theme--carbon .textura-grafito',
      '.textura-grafito > p',
      '.borde-rasgado.textura-grafito',
    ])
      expect(afectaClase(selector, 'textura-grafito'), selector).toBe(true)
    for (const selector of ['.textura-grafito-x', '.mi-textura-grafito', '.textura-papel'])
      expect(afectaClase(selector, 'textura-grafito'), selector).toBe(false)
  })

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
