// Màscares de guix i de pinzell (`mascaras.ts`, `recursos/` i `estilos.css`).
//
// Comprova que els SVG són estàtics i fan servir colors de la paleta, que les
// dues variants del gra de guix (una per tema) tenen la mateixa geometria de
// forats, que la cobertura i l'opacitat dels forats que declara
// `mascaras.ts` corresponen als SVG (se'n mesura l'àrea real amb la regla
// `evenodd`, la que pinta el navegador), que
// `estilos.css` tria la variant per tema i que, amb el color mitjà del text
// amb el gra de cada tema, el text gran manté l'AA. També comprova la
// brotxada de l'entrada activa del menú (forma, classe i barra sòlida amb
// colors forçats o més contrast), la del ratolí (mateixa regla, `on-marco`, i
// subratllat de text amb colors forçats o més contrast) i limita l'ús de la lletra de pinzell al lema
// de la portada.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  mezclarColores,
  RATIO_MINIMO_AA,
  RATIO_MINIMO_AA_TEXTO_GRANDE,
  ratioContraste,
} from '@/compartido/tema/contraste'
import {
  GRANO_TIZA,
  opacidadMediaGrano,
  PAREJAS_CON_GRANO,
  TRAZO_MENU,
  TRAZO_PINCEL,
} from '@/compartido/tema/mascaras'
import { PALETA } from '@/compartido/tema/paleta'
import { coloresDePareja, NOMBRES_TEMA } from '@/compartido/tema/temas'
import { TEXTURAS } from '@/compartido/tema/texturas'

import { contenidoActivoSvg } from '../../utilidades/svgSeguro'

const RAIZ_SRC = resolve(import.meta.dirname, '../../../src')
const CARPETA_TEMA = resolve(RAIZ_SRC, 'compartido/tema')
const ESTILOS = readFileSync(resolve(CARPETA_TEMA, 'estilos.css'), 'utf-8')

function leerRecurso(archivo: string): string {
  return readFileSync(resolve(CARPETA_TEMA, 'recursos', archivo), 'utf-8')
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

/** Escapa un text per fer-lo servir dins d'una expressió regular. */
function escaparRegExp(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

type Punto = readonly [number, number]

/**
 * Polígons d'un atribut `d` fet només de rectes (`M`, `L`, `H`, `V`, `Z`, en
 * majúscula o minúscula). Falla si hi ha corbes o arcs: l'àrea dels forats
 * només es calcula exactament amb polígons.
 */
function poligonosDe(d: string): Punto[][] {
  const fichas = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi) ?? []
  const poligonos: Punto[][] = []
  let actual: Punto[] = []
  let [x, y] = [0, 0]
  let [inicioX, inicioY] = [0, 0]
  let orden = ''
  let i = 0
  const leer = () => Number(fichas[i++])
  /** Una ordre de traç sense polígon obert comença al punt inicial del subcamí. */
  const abrir = () => {
    if (actual.length === 0) actual = [[inicioX, inicioY]]
  }
  while (i < fichas.length) {
    if (/[a-z]/i.test(fichas[i]!)) orden = fichas[i++]!
    else if (orden.toUpperCase() === 'Z')
      throw new Error(`Després de Z cal una ordre, no un número: ${fichas[i]}`)
    const relativa = orden === orden.toLowerCase()
    switch (orden.toUpperCase()) {
      case 'M':
        if (actual.length > 0) poligonos.push(actual)
        ;[x, y] = relativa ? [x + leer(), y + leer()] : [leer(), leer()]
        ;[inicioX, inicioY] = [x, y]
        actual = [[x, y]]
        // Els parells que segueixen un `M` són rectes (`L`).
        orden = relativa ? 'l' : 'L'
        break
      case 'L':
        abrir()
        ;[x, y] = relativa ? [x + leer(), y + leer()] : [leer(), leer()]
        actual.push([x, y])
        break
      case 'H':
        abrir()
        x = relativa ? x + leer() : leer()
        actual.push([x, y])
        break
      case 'V':
        abrir()
        y = relativa ? y + leer() : leer()
        actual.push([x, y])
        break
      case 'Z':
        if (actual.length > 0) poligonos.push(actual)
        actual = []
        ;[x, y] = [inicioX, inicioY]
        break
      default:
        throw new Error(`Ordre de camí no admesa al gra: ${orden}`)
    }
  }
  if (actual.length > 0) poligonos.push(actual)
  return poligonos
}

/**
 * Fracció del quadrat [0, lado]² que la regla `evenodd` deixa sense pintar en
 * un camí fet dels polígons donats (tots els subcamins, també el rectangle
 * exterior): és el que pinta el navegador, de manera que els forats que
 * travessen una vora del mosaic, els que se solapen i els polígons
 * autointersecats hi compten com a la pantalla.
 *
 * Mostreig per files: cada fila fa `paso` px d'alt i es mesura a la seva
 * línia central, on els trams sense pintar es calculen exactament (punts on
 * la línia talla les arestes, ordenats, i paritat). L'error ve només de
 * l'alçada de les files: l'amplada sense pintar és lineal entre vèrtexs i
 * encreuaments d'arestes, i la línia central la mesura exactament a les
 * files que no en contenen cap.
 */
function coberturaEvenodd(poligonos: readonly Punto[][], lado: number, paso: number): number {
  const aristas = poligonos.flatMap((poligono) =>
    poligono
      .map((a, indice) => [a, poligono[(indice + 1) % poligono.length]!] as const)
      .filter(([a, b]) => a[1] !== b[1]),
  )
  const filas = Math.round(lado / paso)
  let sinPintar = 0
  for (let fila = 0; fila < filas; fila++) {
    const y = (fila + 0.5) * paso
    const cortes = aristas
      .filter(([a, b]) => a[1] > y !== b[1] > y)
      .map(([a, b]) => a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      .sort((p, q) => p - q)
    // Trams pintats: entre el tall 0 i l'1, el 2 i el 3… (paritat), retallats al mosaic.
    let pintado = 0
    for (let k = 0; k + 1 < cortes.length; k += 2)
      pintado += Math.max(0, Math.min(lado, cortes[k + 1]!) - Math.max(0, cortes[k]!))
    sinPintar += lado - pintado
  }
  return sinPintar / (filas * lado)
}

/** Capes d'un SVG de gra: el fons i la capa opaca amb forats (els dos `<path>`). */
function capasDelGrano(archivo: string) {
  const svg = leerRecurso(archivo)
  // Amb `/>` o amb `></path>`: tots dos compten.
  const caminos = [...svg.matchAll(/<path\b([^>]*?)\s*\/?>/g)].map((m) => m[1]!)
  const atributo = (camino: string, nombre: string) =>
    new RegExp(`\\s${nombre}="([^"]*)"`).exec(camino)?.[1]
  const tamano = /viewBox="0 0 (\d+) (\d+)"/.exec(svg)
  const [, ancho, alto] = tamano ?? []
  const elementos = [...svg.matchAll(/<([a-z][\w:.-]*)/gi)].map((m) => m[1]!)
  return { svg, elementos, caminos, atributo, ancho: Number(ancho), alto: Number(alto) }
}

/** Variants del gra per tema: `[tema, variant]`. */
const VARIANTES_GRANO = NOMBRES_TEMA.map((tema) => [tema, GRANO_TIZA.variantes[tema]] as const)
const ARCHIVOS = [
  ...VARIANTES_GRANO.map(([, variante]) => variante.archivo),
  TRAZO_PINCEL.archivo,
  TRAZO_MENU.archivo,
]

describe('màscares: recursos SVG', () => {
  it.each(ARCHIVOS)('%s només fa servir colors de la paleta', (archivo) => {
    const svg = leerRecurso(archivo)
    const permitidos = Object.values(PALETA).map((color) => color.toLowerCase())
    const colores = [...svg.matchAll(/(?:fill|stroke)="([^"]+)"/gi)]
      .map((m) => m[1]!.toLowerCase())
      .filter((color) => color !== 'none')

    expect(colores.length).toBeGreaterThan(0)
    expect(colores.filter((color) => !permitidos.includes(color))).toEqual([])
  })

  it.each(ARCHIVOS)(
    '%s no conté imatges, scripts, estils, filtres ni referències externes',
    (archivo) => {
      const svg = leerRecurso(archivo)

      expect(contenidoActivoSvg(svg)).toEqual([])
      expect(svg).not.toMatch(/<filter|<mask|<animate|<set/i)
      expect(svg.length).toBeLessThan(8 * 1024)
    },
  )
})

describe('màscares: brotxada del menú', () => {
  it('és una màscara estirable: polígons rectes plens, sense opacitat ni traç', () => {
    const svg = leerRecurso(TRAZO_MENU.archivo)
    const elementos = [...svg.matchAll(/<([a-z][\w:.-]*)/gi)].map((m) => m[1]!)

    expect(elementos).toEqual(['svg', 'path'])
    expect(svg).toMatch(/preserveAspectRatio="none"/)
    expect(svg).not.toMatch(/\s(?:transform|opacity|fill-opacity|stroke[\w-]*)\s*=/i)
    // Només rectes (`M`, `L`, `Z`): la forma no depèn de com s'interpolen corbes.
    const d = /\sd="([^"]+)"/.exec(svg)?.[1] ?? ''
    expect(d).toMatch(/^M/)
    expect(d.replace(/[MLZ]|-?\d+(?:\.\d+)?|\s/g, '')).toBe('')
  })

  it('el cos fa almenys 3 px de gruix vertical a la pantalla fins al 70 % de la seva amplada', () => {
    // Indicador no textual (`PAREJAS_NO_TEXTO`): el cos no pot ser un fil. Es
    // mesura el gruix vertical real del polígon del cos (el subcamí més ample;
    // la resta són els pèls de la punta) a cada columna, des del 5 % (la punta
    // roma de l'esquerra) fins al 70 % de la seva amplada, i es passa a px amb
    // l'escala vertical de la màscara estirada: `altoPx` / alçada del `viewBox`.
    const svg = leerRecurso(TRAZO_MENU.archivo)
    const altoViewBox = Number(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(svg)?.[1])
    expect(altoViewBox).toBeGreaterThan(0)
    const pxPorUnidad = TRAZO_MENU.altoPx / altoViewBox

    const d = /\sd="([^"]+)"/.exec(svg)?.[1] ?? ''
    const amplada = (poligono: Punto[]) => {
      const xs = poligono.map(([x]) => x)
      return { min: Math.min(...xs), max: Math.max(...xs) }
    }
    const cuerpo = poligonosDe(d).reduce((mejor, poligono) => {
      const a = amplada(poligono)
      const b = amplada(mejor)
      return a.max - a.min > b.max - b.min ? poligono : mejor
    })
    const { min, max } = amplada(cuerpo)
    const aristas = cuerpo.map((a, indice) => [a, cuerpo[(indice + 1) % cuerpo.length]!] as const)

    const gruixos: { x: number; px: number }[] = []
    for (let paso = 0; paso <= 65; paso++) {
      const x = min + ((max - min) * (5 + paso)) / 100
      const cortes = aristas
        .filter(([a, b]) => a[0] > x !== b[0] > x)
        .map(([a, b]) => a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]))
        .sort((p, q) => p - q)
      let grosor = 0
      for (let k = 0; k + 1 < cortes.length; k += 2) grosor += cortes[k + 1]! - cortes[k]!
      gruixos.push({ x, px: grosor * pxPorUnidad })
    }

    expect(gruixos.filter(({ px }) => px < 3)).toEqual([])
  })
})

describe('màscares: variants del gra de guix', () => {
  it('cada tema té la seva variant, en un fitxer propi', () => {
    const archivos = VARIANTES_GRANO.map(([, variante]) => variante.archivo)
    expect(new Set(archivos).size).toBe(NOMBRES_TEMA.length)
  })

  it('totes les variants tenen exactament el mateix `d` (mateixa geometria de forats)', () => {
    const caminos = VARIANTES_GRANO.map(([, variante]) => {
      const { caminos, atributo } = capasDelGrano(variante.archivo)
      return caminos.map((camino) => atributo(camino, 'd'))
    })
    for (const otros of caminos.slice(1)) expect(otros).toEqual(caminos[0])
  })
})

describe.each(VARIANTES_GRANO)('màscares: geometria del gra de guix (%s)', (_tema, variante) => {
  it('només té l’svg i els dos camins, sense transformacions, opacitat de grup ni traç', () => {
    // Qualsevol altre element o atribut podria canviar el que es pinta sense
    // que la mesura de la cobertura ho vegi (`fill-opacity` sí que s'admet).
    const { svg, elementos } = capasDelGrano(variante.archivo)
    expect(elementos).toEqual(['svg', 'path', 'path'])
    expect(svg).not.toMatch(/\s(?:transform|opacity|stroke[\w-]*)\s*=/i)
  })

  it('té una capa de fons a l’opacitat dels forats del tema i, a sobre, una capa opaca amb forats', () => {
    // Estructura: primer un rectangle sencer a `opacidadHuecos` (el que queda
    // del text als forats) i, a sobre, un rectangle opac amb els forats
    // (regla `evenodd`).
    const { caminos, atributo, ancho, alto } = capasDelGrano(variante.archivo)
    expect(ancho).toBeGreaterThan(0)
    expect(alto).toBe(ancho)
    expect(caminos).toHaveLength(2)
    const [fondo, conHuecos] = caminos as [string, string]
    const rectangulo = `M0 0H${ancho}V${alto}H0Z`

    // Capa de fons: el rectangle sencer, sense forats, exactament a
    // l'opacitat dels forats que declara el tema.
    expect(atributo(fondo, 'd')).toBe(rectangulo)
    expect(Number(atributo(fondo, 'fill-opacity'))).toBe(variante.opacidadHuecos)
    expect(atributo(fondo, 'opacity')).toBeUndefined()

    // Capa de forats, a sobre: opaca, amb el rectangle i com a mínim un forat.
    const d = atributo(conHuecos, 'd')!
    expect(atributo(conHuecos, 'fill-rule')).toBe('evenodd')
    expect(d.startsWith(rectangulo)).toBe(true)
    expect(d.length).toBeGreaterThan(rectangulo.length)
    expect(atributo(conHuecos, 'fill-opacity') ?? '1').toBe('1')
    expect(atributo(conHuecos, 'opacity')).toBeUndefined()
  })

  // Tots els subcamins de la capa opaca (el primer és el rectangle) i els forats.
  const { caminos, atributo, ancho: lado } = capasDelGrano(variante.archivo)
  const subcaminos = poligonosDe(atributo(caminos[1] ?? '', 'd') ?? '')
  const huecos = subcaminos.slice(1)

  it('la cobertura declarada no és més petita que l’àrea real dels forats', () => {
    // L'àrea real es mesura amb la regla `evenodd` (`coberturaEvenodd`): ja hi
    // compten els forats que travessen les vores, els solapaments (que
    // tornen a omplir-se) i els polígons autointersecats. Files de 1/8 px
    // (1.920 files a 240 px). L'error del mostreig s'estima comparant-ho amb
    // files de 1/4 px: ha de ser molt més petit que el marge entre la
    // cobertura declarada i la real, i se suma a la real per no quedar-ne
    // mai per sota.
    expect(huecos.length).toBeGreaterThan(0)
    const cobertura = coberturaEvenodd(subcaminos, lado, 1 / 8)
    const error = Math.abs(cobertura - coberturaEvenodd(subcaminos, lado, 1 / 4))

    expect(error).toBeLessThan(0.001)
    expect(cobertura).toBeGreaterThan(0)
    expect(GRANO_TIZA.coberturaHuecos).toBeGreaterThanOrEqual(cobertura + error)
    // Que el valor declarat no s'allunyi gaire de la realitat (marge ≤ 2 punts).
    expect(GRANO_TIZA.coberturaHuecos - cobertura).toBeLessThanOrEqual(0.02)
  })

  it('la mesura de la cobertura falla amb corbes o arcs', () => {
    // Només es poden mesurar polígons: una corba o un arc ha de fer fallar el test.
    expect(() => poligonosDe('M0 0H10V10Q5 5 0 0Z')).toThrow()
    expect(() => poligonosDe('M0 0A5 5 0 0 1 10 0Z')).toThrow()
    expect(() => poligonosDe('M0 0C1 1 2 2 3 3Z')).toThrow()
  })

  it('el lector de camins no es penja ni perd punts en casos límit', () => {
    // Un número just després de Z és un error (no un bucle infinit).
    expect(() => poligonosDe('M0 0h4v4z 1 1')).toThrow()
    // Una ordre de traç després de Z comença al punt inicial del subcamí.
    expect(poligonosDe('M2 2h4v4zh1v1')).toEqual([
      [
        [2, 2],
        [6, 2],
        [6, 6],
      ],
      [
        [2, 2],
        [3, 2],
        [3, 3],
      ],
    ])
  })

  it('el mosaic no té costures: cada forat que surt per una vora entra per l’altra', () => {
    const clave = (poligono: readonly Punto[]) =>
      poligono.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ')
    const existentes = new Set(huecos.map(clave))
    const faltan: string[] = []
    for (const hueco of huecos) {
      const xs = hueco.map((p) => p[0])
      const ys = hueco.map((p) => p[1])
      const dx = Math.max(...xs) > lado ? -lado : Math.min(...xs) < 0 ? lado : 0
      const dy = Math.max(...ys) > lado ? -lado : Math.min(...ys) < 0 ? lado : 0
      const desplazamientos = [
        [dx, 0],
        [0, dy],
        [dx, dy],
      ].filter(([x, y]) => x !== 0 || y !== 0)
      for (const [x, y] of desplazamientos) {
        const copia = clave(hueco.map(([px, py]) => [px + x!, py + y!] as const))
        if (!existentes.has(copia)) faltan.push(clave(hueco))
      }
    }

    expect(faltan).toEqual([])
  })
})

describe('màscares: estils', () => {
  it('estilos.css defineix la classe .subrayado-pincel amb el seu fitxer', () => {
    const regla = new RegExp(
      `\\.${escaparRegExp(TRAZO_PINCEL.clase)}::after\\s*\\{[^}]*mask-image:\\s*url\\('\\./recursos/${escaparRegExp(TRAZO_PINCEL.archivo)}'\\)`,
    )

    expect(ESTILOS).toMatch(regla)
  })

  /** Selector de la brotxada del ratolí i del focus (pare directe en `:hover` o `:focus-visible`). */
  const SELECTOR_AL_PASAR = `:where(:hover, :focus-visible) > .${TRAZO_MENU.claseAlPasar}`

  it('estilos.css defineix la classe .subrayado-menu amb el seu fitxer, al pseudoelement', () => {
    // La regla és compartida amb la brotxada del ratolí: mateixa geometria i màscara.
    const regla = new RegExp(
      `\\.${escaparRegExp(TRAZO_MENU.clase)}::after,\\s*${escaparRegExp(SELECTOR_AL_PASAR)}::after\\s*\\{([^}]*)\\}`,
    ).exec(ESTILOS)?.[1]

    expect(regla).toBeDefined()
    expect(regla).toContain(`mask-image: url('./recursos/${TRAZO_MENU.archivo}');`)
    expect(regla).toContain('background-color: rgb(var(--v-theme-acento));')
    expect(regla).toContain(`height: ${TRAZO_MENU.altoPx}px;`)
    expect(regla).toMatch(/mask-size:\s*100% 100%;/)
  })

  it('la brotxada del ratolí fa servir la màscara del menú i el color on-marco', () => {
    // Només hi ha una regla que la dibuixa: la compartida, amb la màscara del menú.
    const selectores = [
      ...ESTILOS.matchAll(
        new RegExp(
          `([^{}]*)\\{[^}]*mask-image:\\s*url\\('\\./recursos/${escaparRegExp(TRAZO_MENU.archivo)}'\\)`,
          'g',
        ),
      ),
    ].map((m) => m[1]!)
    expect(selectores).toHaveLength(1)
    expect(selectores[0]).toContain(`${SELECTOR_AL_PASAR}::after`)
    // El color: el del text del menú, no `acento`.
    expect(ESTILOS).toMatch(
      new RegExp(
        `\\n {2}\\.${escaparRegExp(TRAZO_MENU.claseAlPasar)}::after\\s*\\{\\s*background-color:\\s*rgb\\(var\\(--v-theme-on-marco\\)\\);\\s*\\}`,
      ),
    )
  })

  it('amb colors forçats, la brotxada del menú és una barra sòlida de color de sistema', () => {
    const bloques = [...ESTILOS.matchAll(/@media \(forced-colors: active\) \{([\s\S]*?)\n {2}\}/g)]
      .map((m) => m[1]!)
      .filter((bloque) => bloque.includes(`.${TRAZO_MENU.clase}::after`))

    expect(bloques).toHaveLength(1)
    expect(bloques[0]).toMatch(
      /\.subrayado-menu::after\s*\{\s*forced-color-adjust:\s*none;\s*background-color:\s*Highlight;\s*\}/,
    )
  })

  it.each(VARIANTES_GRANO)(
    'la classe de tema .v-theme--%s tria la seva variant del gra',
    (tema, variante) => {
      const regla = new RegExp(
        `\\.v-theme--${tema}\\s*\\{\\s*${GRANO_TIZA.propiedad}:\\s*url\\('\\./recursos/${escaparRegExp(variante.archivo)}'\\);\\s*\\}`,
      )

      expect(ESTILOS).toMatch(regla)
    },
  )

  it('.grano-tiza fa servir la variant del tema, amb la de carbon per defecte', () => {
    const regla = new RegExp(
      `\\.${GRANO_TIZA.clase}\\s*\\{[^}]*mask-image:\\s*var\\(${GRANO_TIZA.propiedad},\\s*url\\('\\./recursos/${escaparRegExp(GRANO_TIZA.variantes.carbon.archivo)}'\\)\\);[^}]*mask-size:\\s*240px 240px;`,
    )

    expect(ESTILOS).toMatch(regla)
    expect(ESTILOS).toMatch(
      /@media \(max-width: 599\.98px\) \{\s*\.grano-tiza\s*\{\s*mask-size:\s*160px 160px;/,
    )
  })

  it('sense gra ni traç del titular amb colors forçats o amb més contrast', () => {
    const bloque =
      /@media \(forced-colors: active\), \(prefers-contrast: more\) \{([\s\S]*?)\n {2}\}/.exec(
        ESTILOS,
      )?.[1]

    expect(bloque).toBeDefined()
    expect(bloque).toMatch(/\.grano-tiza\s*\{\s*mask-image:\s*none;/)
    expect(bloque).toMatch(/\.subrayado-pincel::after\s*\{\s*display:\s*none;/)
    // La brotxada del menú indica un estat: no s'amaga, passa a barra sòlida.
    expect(bloque).toMatch(
      /\.subrayado-menu::after\s*\{\s*height:\s*4px;\s*mask-image:\s*none;\s*\}/,
    )
    expect(bloque).not.toMatch(/\.subrayado-menu::after\s*\{[^}]*display:\s*none/)
    // La del ratolí i del focus torna al subratllat de text, sense màscara.
    expect(bloque).toMatch(
      new RegExp(
        `\\.${escaparRegExp(TRAZO_MENU.claseAlPasar)}::after\\s*\\{\\s*display:\\s*none;\\s*\\}`,
      ),
    )
    expect(bloque).toMatch(
      new RegExp(
        `${escaparRegExp(SELECTOR_AL_PASAR)}\\s*\\{\\s*text-decoration:\\s*underline;\\s*\\}`,
      ),
    )
  })

  it('la lletra de pinzell és Kaushan Script (latin 400) amb una alternativa cursiva', () => {
    expect(ESTILOS).toContain("@import '@fontsource/kaushan-script/latin-400.css';")
    expect(ESTILOS).toContain("--mc-fuente-pincel: 'Kaushan Script', cursive;")
    expect(ESTILOS).toMatch(/\.texto-pincel\s*\{[^}]*font-family:\s*var\(--mc-fuente-pincel\)/)
  })

  it('només el lema de la portada fa servir texto-pincel (ADR-0013)', () => {
    const usos = componentesVue(RAIZ_SRC)
      .filter((fichero) => /(?<![\w-])texto-pincel(?![\w-])/.test(readFileSync(fichero, 'utf-8')))
      .map(rutaRelativa)

    expect(usos).toEqual(['areas/publica/componentes/PortadaInicio.vue'])
  })
})

describe('màscares: contrast del text amb gra', () => {
  // Criteri: el color mitjà del text amb el gra del tema
  // (`opacidadMediaGrano(tema)`), sobre el fons pla (a mòbil no hi ha
  // textura) i sobre la textura al màxim.
  const CASOS = NOMBRES_TEMA.flatMap((nombreTema) =>
    PAREJAS_CON_GRANO.map(
      (pareja) =>
        [`${nombreTema}: ${pareja.texto} sobre ${pareja.fondo}`, nombreTema, pareja] as const,
    ),
  )

  /** Fons pla i fons amb la textura del tema al màxim. */
  function fondosReales(nombreTema: (typeof NOMBRES_TEMA)[number], fondo: string) {
    const textura = TEXTURAS.find((candidata) => candidata.tema === nombreTema)!
    return [fondo, mezclarColores(textura.tinta, fondo, textura.opacidadMaxima)]
  }

  it('l’opacitat mitjana és 1 − cobertura × (1 − opacitat dels forats)', () => {
    expect(opacidadMediaGrano({ coberturaHuecos: 0.3, opacidadHuecos: 0 })).toBeCloseTo(0.7)
    expect(opacidadMediaGrano({ coberturaHuecos: 0.2, opacidadHuecos: 0.5 })).toBeCloseTo(0.9)
    for (const nombreTema of NOMBRES_TEMA)
      expect(opacidadMediaGrano(nombreTema)).toBeCloseTo(
        1 - GRANO_TIZA.coberturaHuecos * (1 - GRANO_TIZA.variantes[nombreTema].opacidadHuecos),
      )
  })

  it('al tema clar els forats són semitransparents i al fosc, buits', () => {
    expect(GRANO_TIZA.variantes.carbon.opacidadHuecos).toBe(0)
    expect(GRANO_TIZA.variantes.papel.opacidadHuecos).toBeGreaterThan(0)
    expect(GRANO_TIZA.variantes.papel.opacidadHuecos).toBeLessThan(1)
  })

  it.each(CASOS)(
    "%s arriba a l'AA de text gran amb el color mitjà del gra, també sobre la textura",
    (_descripcion, nombreTema, pareja) => {
      const { texto, fondo } = coloresDePareja(nombreTema, pareja)

      for (const fondoReal of fondosReales(nombreTema, fondo)) {
        const textoMedio = mezclarColores(texto, fondoReal, opacidadMediaGrano(nombreTema))
        expect(ratioContraste(textoMedio, fondoReal), fondoReal).toBeGreaterThanOrEqual(
          RATIO_MINIMO_AA_TEXTO_GRANDE,
        )
      }
    },
  )

  it('el text principal amb gra arriba fins i tot a l’AA de text normal', () => {
    for (const nombreTema of NOMBRES_TEMA) {
      const { texto, fondo } = coloresDePareja(nombreTema, {
        texto: 'on-background',
        fondo: 'background',
      })

      for (const fondoReal of fondosReales(nombreTema, fondo)) {
        const textoMedio = mezclarColores(texto, fondoReal, opacidadMediaGrano(nombreTema))
        expect(ratioContraste(textoMedio, fondoReal), nombreTema).toBeGreaterThanOrEqual(
          RATIO_MINIMO_AA,
        )
      }
    }
  })
})
