// Generador de la textura de carbonet del tema `carbon`
// (`src/compartido/tema/recursos/textura-grafito.svg`).
//
// Ús, des de `frontend/`:
//
//   node scripts/generar-textura-grafito.mjs [destí]
//
// És determinista: amb els mateixos paràmetres genera sempre el mateix SVG.
// No forma part del build: només cal tornar-lo a executar si es vol canviar
// la textura. Si es canvien les opacitats de les capes, cal actualitzar
// `opacidadMaxima` de `textura-grafito.svg` a `src/compartido/tema/
// texturas.ts` amb un valor igual o més gran que l'opacitat composta que
// imprimeix; els tests de `temas.spec.ts` ho comproven (i el contrast de
// totes les parelles sobre el fons amb la textura al màxim). Si canvia
// `LADO`, cal canviar també el `background-size` de `.textura-grafito` a
// `estilos.css`.
//
// Imita el gra del paper de carbonet o d'una pissarra: milers de motes
// diminutes amb una densitat irregular, núvols grans i suaus una mica més
// clars i unes poques ratllades llargues i molt fines. Res de dibuixos
// repetits (ratllat, taques de contorn dur): a distància s'ha de llegir com
// un gra uniforme amb variacions de to.
//
// Estructura de l'SVG (la que esperen els tests):
// - Dues capes, cadascuna un grup `<g opacity="…">` amb un sol color de la
//   paleta (`PALETA.blancoRoto`) i elements opacs a dins. L'opacitat de grup
//   es compon un cop per a tot el grup: encara que els elements d'una capa se
//   solapin, la capa no en supera mai l'opacitat. En el pitjor punt se
//   superposen les dues: `1 − Π(1 − opacitat_i)`.
//   1. Núvols: tocs rodons i grossos (com una esponja) d'opacitat molt baixa.
//      Al cor del núvol són tan densos que se solapen i fan un to pla; cap a
//      fora s'esclareixen fins a desaparèixer, de manera que la vora és
//      difusa sense degradats ni filtres.
//   2. Gra: motes diminutes i unes poques ratllades llargues i fines. La
//      densitat de les motes també varia, amb un soroll de més detall.
//   Les motes i els tocs són subcamins de longitud zero (`m dx dy z`) amb el
//   final arrodonit, que es pinten com a punts del gruix del traç.
// - La densitat la decideixen sorolls suaus i periòdics (es repeteixen
//   exactament cada `LADO` px).
// - Mosaic sense costures: el soroll és periòdic, els punts no toquen la
//   vora i les ratllades que la travessen s'hi repeteixen per l'altra banda.
// - Cap filtre, imatge, degradat ni referència: només camins.
// - Coordenades enteres (els punts, a mig píxel) i moviments relatius, perquè
//   el fitxer sigui petit.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// --- Paràmetres -------------------------------------------------------------

/** Destí per defecte, relatiu a `frontend/`. */
const DESTINO_PREDETERMINADO = 'src/compartido/tema/recursos/textura-grafito.svg'
/** Llavor del generador pseudoaleatori (l'any de fundació del club). */
const SEMILLA = 1975
/** Costat del mosaic, en px (vegeu `background-size` a `estilos.css`). */
const LADO = 360
/** Únic color de la textura (`PALETA.blancoRoto`). */
const COLOR = '#F5F0E6'
/** Opacitat de cada capa (vegeu la capçalera). */
const OPACIDAD = { nubes: 0.035, grano: 0.067 }
/**
 * Núvols: octaves del soroll (`[cel·les per costat, pes]`; com més cel·les,
 * més petit el detall), llindar del soroll a partir del qual hi ha núvol,
 * candidats, probabilitat màxima d'acceptar-ne un i gruix dels tocs (px).
 * El mateix soroll fa més dens el gra dins dels núvols.
 */
const NUBES = {
  octavas: [
    [3, 0.6],
    [7, 0.4],
  ],
  umbral: 0.3,
  candidatos: 7600,
  probabilidadMax: 1,
  grueso: 5,
}
/**
 * Gra: octaves del soroll propi (detall més petit que els núvols), pes del
 * soroll dels núvols en la densitat (0–1), candidates, probabilitat mínima i
 * màxima d'acceptar una mota i gruixos amb la seva freqüència relativa (px).
 */
const GRANO = {
  octavas: [
    [9, 0.6],
    [20, 0.4],
  ],
  pesoNubes: 0.55,
  candidatos: 8800,
  probabilidadMin: 0.25,
  probabilidadMax: 0.95,
  gruesos: [
    [1, 0.6],
    [1.4, 0.32],
    [1.9, 0.08],
  ],
}
/** Ratllades: quantitat, llargada mínima i màxima, corbatura màxima i gruix (px). */
const RAYAS = { cantidad: 4, largoMin: 80, largoMax: 210, curvaturaMax: 12, grueso: 0.6 }
/**
 * Deformació dels sorolls: amplitud (px) i cicles per mosaic de les ones que
 * desplacen el punt en cada eix (vegeu `crearCampo`).
 */
const DEFORMACION = { amplitud: 28, ciclos: [2, 3] }
/** Alçada de les franges amb què s'ordenen els punts (salts relatius curts). */
const FRANJA = 12

// --- Utilitats --------------------------------------------------------------

/** Generador pseudoaleatori determinista (mulberry32). */
function crearAleatorio(semilla) {
  let estado = semilla >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const aleatorio = crearAleatorio(SEMILLA)
/** Nombre aleatori a l'interval [min, max). */
const entre = (min, max) => min + aleatorio() * (max - min)
const limitar = (valor) => Math.min(1, Math.max(0, valor))

/** Concatena enters amb el separador mínim (cap espai davant d'un signe menys). */
function nums(valores) {
  return valores
    .map((valor, i) => {
      const texto = String(Math.round(valor))
      return i === 0 || texto.startsWith('-') ? texto : ` ${texto}`
    })
    .join('')
}

/**
 * Desplaçaments que cal aplicar a un element perquè el mosaic no tingui
 * costures: l'original i les còpies a ±LADO en cada eix si la caixa
 * envolupant (`[x0, y0, x1, y1]`) surt del mosaic per aquella banda.
 */
function desplazamientos([x0, y0, x1, y1]) {
  const ejeX = [0, ...(x0 < 0 ? [LADO] : []), ...(x1 > LADO ? [-LADO] : [])]
  const ejeY = [0, ...(y0 < 0 ? [LADO] : []), ...(y1 > LADO ? [-LADO] : [])]
  return ejeX.flatMap((dx) => ejeY.map((dy) => [dx, dy]))
}

/** Caixa envolupant d'una llista de punts `[x, y]`, ampliada `margen` px. */
function caja(puntos, margen) {
  const xs = puntos.map(([x]) => x)
  const ys = puntos.map(([, y]) => y)
  return [
    Math.min(...xs) - margen,
    Math.min(...ys) - margen,
    Math.max(...xs) + margen,
    Math.max(...ys) + margen,
  ]
}

// --- Soroll periòdic --------------------------------------------------------

/**
 * Soroll de valor periòdic (0–1) amb `celdas` cel·les per costat: valors
 * aleatoris als nusos d'una quadrícula que es tanca sobre si mateixa i
 * interpolació suau entre nusos. Es repeteix exactament cada `LADO` px.
 */
function crearRuidoPeriodico(celdas) {
  const nudos = Array.from({ length: celdas * celdas }, () => aleatorio())
  const nudo = (i, j) => nudos[(j % celdas) * celdas + (i % celdas)]
  const suave = (t) => t * t * (3 - 2 * t)
  return (x, y) => {
    // Mòdul positiu: el punt deformat pot sortir del mosaic.
    const u = (((x % LADO) + LADO) % LADO) * (celdas / LADO)
    const v = (((y % LADO) + LADO) % LADO) * (celdas / LADO)
    const i = Math.floor(u)
    const j = Math.floor(v)
    const fu = suave(u - i)
    const fv = suave(v - j)
    const a = nudo(i, j) + (nudo(i + 1, j) - nudo(i, j)) * fu
    const b = nudo(i, j + 1) + (nudo(i + 1, j + 1) - nudo(i, j + 1)) * fu
    return a + (b - a) * fv
  }
}

/**
 * Suma d'octaves de soroll periòdic, reescalada perquè el mínim i el màxim
 * del mosaic siguin 0 i 1 (mesurats en una quadrícula fina). Així el
 * resultat no depèn de si la llavor ha donat valors alts o baixos.
 *
 * Abans de llegir el soroll, el punt es desplaça amb ones sinusoïdals que fan
 * un nombre enter de cicles per mosaic (`DEFORMACION`): el camp continua
 * sent periòdic, però les formes perden l'alineació amb la quadrícula.
 */
function crearCampo(octavas) {
  const ruidos = octavas.map(([celdas, peso]) => [crearRuidoPeriodico(celdas), peso])
  const fase = [entre(0, Math.PI * 2), entre(0, Math.PI * 2)]
  const { amplitud, ciclos } = DEFORMACION
  const onda = (valor, i) => amplitud * Math.sin((valor / LADO) * Math.PI * 2 * ciclos[i] + fase[i])
  const suma = (x, y) => {
    const u = x + onda(y, 0)
    const v = y + onda(x, 1)
    return ruidos.reduce((total, [ruido, peso]) => total + ruido(u, v) * peso, 0)
  }
  const muestras = []
  for (let x = 0; x < LADO; x += 4) for (let y = 0; y < LADO; y += 4) muestras.push(suma(x, y))
  const minimo = Math.min(...muestras)
  const rango = Math.max(...muestras) - minimo || 1
  return (x, y) => limitar((suma(x, y) - minimo) / rango)
}

// --- Punts ------------------------------------------------------------------

/**
 * Punts acceptats segons una probabilitat que depèn de la posició, amb
 * coordenades a mig píxel (el punt cau al centre d'un píxel). Els que toquen
 * la vora (radi `radio`) es repeteixen a l'altra banda.
 */
function puntos(candidatos, radio, probabilidad) {
  const aceptados = []
  for (let i = 0; i < candidatos; i++) {
    const x = Math.floor(entre(0, LADO)) + 0.5
    const y = Math.floor(entre(0, LADO)) + 0.5
    if (aleatorio() >= probabilidad(x, y)) continue
    for (const [dx, dy] of desplazamientos(caja([[x, y]], radio))) {
      aceptados.push([x + dx, y + dy])
    }
  }
  return aceptados
}

/**
 * Camí de punts: subcamins de longitud zero (`z`) amb moviments relatius.
 * S'ordenen per franges horitzontals, recorregudes en zig-zag, perquè els
 * salts siguin curts.
 */
function caminoDePuntos(lista) {
  if (lista.length === 0) return ''
  const ordenados = [...lista].sort((a, b) => {
    const franjaA = Math.floor(a[1] / FRANJA)
    const franjaB = Math.floor(b[1] / FRANJA)
    if (franjaA !== franjaB) return franjaA - franjaB
    return franjaA % 2 === 0 ? a[0] - b[0] : b[0] - a[0]
  })
  const [primero, ...resto] = ordenados
  let camino = `M${primero[0]} ${primero[1]}z`
  let anterior = primero
  for (const punto of resto) {
    camino += `m${nums([punto[0] - anterior[0], punto[1] - anterior[1]])}z`
    anterior = punto
  }
  return camino
}

// --- Capes ------------------------------------------------------------------

/**
 * Núvols: on el soroll supera el llindar, tocs cada cop més densos; al cor
 * del núvol se solapen i fan un to pla (l'opacitat és la del grup).
 */
function nubes() {
  const lista = puntos(NUBES.candidatos, NUBES.grueso / 2, (x, y) => {
    const intensidad = limitar((campoNubes(x, y) - NUBES.umbral) / (1 - NUBES.umbral))
    return NUBES.probabilidadMax * intensidad ** 1.5
  })
  return { camino: caminoDePuntos(lista), cantidad: lista.length }
}

/** Tria un gruix de mota segons la freqüència relativa de cadascun. */
function gruesoDeMota() {
  let tirada = aleatorio()
  for (const [i, [, frecuencia]] of GRANO.gruesos.entries()) {
    tirada -= frecuencia
    if (tirada < 0) return i
  }
  return GRANO.gruesos.length - 1
}

/**
 * Motes: un camí per gruix. La densitat barreja el soroll dels núvols (més
 * gra dins dels núvols) i el soroll propi del gra.
 */
function motas() {
  const campo = crearCampo(GRANO.octavas)
  const gruesoMaximo = Math.max(...GRANO.gruesos.map(([grueso]) => grueso))
  const lista = puntos(GRANO.candidatos, gruesoMaximo / 2, (x, y) => {
    const valor = GRANO.pesoNubes * campoNubes(x, y) + (1 - GRANO.pesoNubes) * campo(x, y)
    return GRANO.probabilidadMin + (GRANO.probabilidadMax - GRANO.probabilidadMin) * valor
  })
  const porGrueso = GRANO.gruesos.map(() => [])
  for (const punto of lista) porGrueso[gruesoDeMota()].push(punto)
  return { caminos: porGrueso.map(caminoDePuntos), cantidad: lista.length }
}

/** Ratllades: corbes quadràtiques llargues i molt fines, en qualsevol direcció. */
function rayas() {
  const segmentos = []
  for (let i = 0; i < RAYAS.cantidad; i++) {
    const angulo = entre(0, Math.PI)
    const largo = entre(RAYAS.largoMin, RAYAS.largoMax)
    const fin = [Math.cos(angulo) * largo, Math.sin(angulo) * largo]
    const curva = entre(-RAYAS.curvaturaMax, RAYAS.curvaturaMax)
    const control = [fin[0] / 2 - Math.sin(angulo) * curva, fin[1] / 2 + Math.cos(angulo) * curva]
    const inicio = [entre(0, LADO), entre(0, LADO)]
    const extremos = [
      inicio,
      [inicio[0] + fin[0], inicio[1] + fin[1]],
      [inicio[0] + control[0], inicio[1] + control[1]],
    ]
    for (const [dx, dy] of desplazamientos(caja(extremos, RAYAS.grueso))) {
      segmentos.push(`M${nums([inicio[0] + dx, inicio[1] + dy])}q${nums([...control, ...fin])}`)
    }
  }
  return segmentos.join('')
}

// --- SVG ----------------------------------------------------------------------

/** Grup d'una capa: un sol color, traços arrodonits i l'opacitat al grup. */
function capa(opacidad, contenido) {
  return `<g opacity="${opacidad}" fill="none" stroke="${COLOR}" stroke-linecap="round">\n${contenido}</g>\n`
}

/** Un `<path>` amb el seu gruix (o res, si no té dades). */
const camino = (grueso, datos) => (datos ? `<path stroke-width="${grueso}" d="${datos}"/>\n` : '')

// Ordre fix de les crides (determinista): soroll dels núvols, núvols, motes
// i ratllades.
const campoNubes = crearCampo(NUBES.octavas)
const datosNubes = nubes()
const datosMotas = motas()
const datosRayas = rayas()

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}" viewBox="0 0 ${LADO} ${LADO}">\n` +
  capa(OPACIDAD.nubes, camino(NUBES.grueso, datosNubes.camino)) +
  capa(
    OPACIDAD.grano,
    GRANO.gruesos.map(([grueso], i) => camino(grueso, datosMotas.caminos[i])).join('') +
      camino(RAYAS.grueso, datosRayas),
  ) +
  `</svg>\n`

const destino = resolve(process.argv[2] ?? DESTINO_PREDETERMINADO)
writeFileSync(destino, svg)

const compuesta = 1 - Object.values(OPACIDAD).reduce((t, o) => t * (1 - o), 1)
console.log(
  `${destino}: ${svg.length} bytes, ${datosMotas.cantidad} motes, ${datosNubes.cantidad} tocs de núvol`,
)
console.log(`Opacitat composta al pitjor punt: ${compuesta.toFixed(4)}`)
