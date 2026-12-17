// Generador de les màscares de gra de guix (`src/compartido/tema/recursos/
// grano-tiza.svg` i `grano-tiza-papel.svg`), una variant per tema.
//
// Ús, des de `frontend/`:
//
//   node scripts/generar-grano-tiza.mjs [carpeta-destí]
//
// Sense argument, escriu les variants a `src/compartido/tema/recursos/`
// (resolt respecte de l'script, s'executi des d'on s'executi). La carpeta que
// es passa per argument es resol respecte del directori de treball.
// És determinista: amb els mateixos paràmetres genera sempre els mateixos
// SVG. Totes les variants comparteixen exactament la mateixa geometria de
// forats (es genera una sola vegada); només canvia l'opacitat de la capa de
// fons (`VARIANTES`). No forma part del build: només cal tornar-lo a
// executar si es vol canviar el gra. Després, cal actualitzar `GRANO_TIZA`
// (`src/compartido/tema/mascaras.ts`) amb l'opacitat dels forats de cada
// tema i una cobertura igual o més gran que la que imprimeix; els tests de
// `mascaras.spec.ts` ho comproven.
//
// Estructura de cada SVG (la que esperen els tests):
// 1. Un rectangle sencer a l'opacitat dels forats de la variant (el que queda
//    del text als forats).
// 2. A sobre, un rectangle opac amb els forats (regla `evenodd`): traços secs
//    gairebé horitzontals (el guix arrossegat), esquerdes (trossos saltats) i
//    motes, repartits amb un camp de desgast perquè hi hagi zones més gastades.
// Els forats són polígons (`M x y l dx dy … z`) que no se solapen entre ells,
// i els que travessen la vora del mosaic hi tornen a entrar per l'altra banda
// (sense costures). Un sol color de la paleta (`PALETA.negroCarbon`); a una
// màscara només hi compta l'opacitat.
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// --- Paràmetres -------------------------------------------------------------

/** Carpeta de destí per defecte (resolta respecte d'aquest script). */
const CARPETA_PREDETERMINADA = resolve(import.meta.dirname, '../src/compartido/tema/recursos')
/**
 * Variants per tema: fitxer i opacitat del text als forats (capa de fons).
 * - `carbon`: forats buits (0), el guix gastat del tot.
 * - `papel`: forats semitransparents, tinta gastada sense que la lletra
 *   sembli esquinçada sobre el fons clar.
 */
const VARIANTES = [
  { tema: 'carbon', archivo: 'grano-tiza.svg', opacidadHuecos: 0 },
  { tema: 'papel', archivo: 'grano-tiza-papel.svg', opacidadHuecos: 0.5 },
]
/** Llavor del generador pseudoaleatori (l'any de fundació del club). */
const SEMILLA = 1975
/** Costat del mosaic, en px. */
const LADO = 240
/** Color de la màscara (`PALETA.negroCarbon`). */
const COLOR = '#161514'
/**
 * Desgast: camp suau (periòdic al mosaic) que decideix on es gasta més el
 * guix. Amb `contraste` 0 el gra és uniforme; amb 1, hi ha zones gairebé
 * intactes i zones molt gastades.
 */
const DESGASTE = { ondas: 3, contraste: 0.75 }
/** Traços secs: quantitat de grups, línies per grup, llargada, gruix i inclinació (graus). */
const TRAZOS = {
  grupos: 66,
  lineasMin: 1,
  lineasMax: 3,
  separacionMin: 4,
  separacionMax: 9,
  largoMin: 14,
  largoMax: 80,
  gruesoMin: 1.6,
  gruesoMax: 5.2,
  anguloMin: -14,
  anguloMax: 5,
  probabilidadRoto: 0.4,
}
/** Esquerdes: trossos de guix saltats, polígons allargats i irregulars. */
const ESQUIRLAS = { cantidad: 30, radioMin: 2.5, radioMax: 6.5, alargamientoMax: 2.6 }
/** Motes petites: quantitat i radi (px). */
const MOTAS = { cantidad: 26, radioMin: 0.8, radioMax: 2 }
/** Resolució (cel·les per px) de la graella que evita solapaments. */
const RESOLUCION = 2
/** Decimals de les coordenades (menys decimals, SVG més petit). */
const DECIMALES = 0

// --- Generador pseudoaleatori (Park–Miller) ----------------------------------

let llavor = SEMILLA
const azar = () => {
  llavor = (llavor * 16807) % 2147483647
  return (llavor - 1) / 2147483646
}
const entre = (minimo, maximo) => minimo + azar() * (maximo - minimo)

// --- Ocupació (sense solapaments, amb mosaic) --------------------------------

const CELDAS = LADO * RESOLUCION
const ocupado = new Uint8Array(CELDAS * CELDAS)
const indice = (gx, gy) =>
  (((gy % CELDAS) + CELDAS) % CELDAS) * CELDAS + (((gx % CELDAS) + CELDAS) % CELDAS)

/** Cel·les de la graella amb el centre dins del polígon. */
function celdasDe(puntos) {
  const xs = puntos.map((p) => p[0])
  const ys = puntos.map((p) => p[1])
  const resultado = []
  const gy0 = Math.floor(Math.min(...ys) * RESOLUCION) - 1
  const gy1 = Math.ceil(Math.max(...ys) * RESOLUCION) + 1
  const gx0 = Math.floor(Math.min(...xs) * RESOLUCION) - 1
  const gx1 = Math.ceil(Math.max(...xs) * RESOLUCION) + 1
  for (let gy = gy0; gy <= gy1; gy++)
    for (let gx = gx0; gx <= gx1; gx++) {
      const px = (gx + 0.5) / RESOLUCION
      const py = (gy + 0.5) / RESOLUCION
      let dentro = false
      for (let i = 0, j = puntos.length - 1; i < puntos.length; j = i++) {
        const [xi, yi] = puntos[i]
        const [xj, yj] = puntos[j]
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dentro = !dentro
      }
      if (dentro) resultado.push([gx, gy])
    }
  return resultado
}

/**
 * Reserva les cel·les del polígon si ni elles ni les veïnes (un marge d'una
 * cel·la) no estan ocupades. Retorna fals si se solaparia amb un altre forat.
 * Un polígon massa prim perquè cap centre de cel·la hi quedi a dins reserva,
 * com a mínim, la cel·la del seu centroide (la mitjana dels vèrtexs): així
 * tampoc no se'n pot solapar cap altre.
 */
function reservar(puntos) {
  let celdas = celdasDe(puntos)
  if (celdas.length === 0) {
    const cx = puntos.reduce((suma, p) => suma + p[0], 0) / puntos.length
    const cy = puntos.reduce((suma, p) => suma + p[1], 0) / puntos.length
    celdas = [[Math.floor(cx * RESOLUCION), Math.floor(cy * RESOLUCION)]]
  }
  for (const [gx, gy] of celdas)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) if (ocupado[indice(gx + dx, gy + dy)]) return false
  for (const [gx, gy] of celdas) ocupado[indice(gx, gy)] = 1
  return true
}

// --- Escriptura dels polígons ------------------------------------------------

const formas = []
const redondear = (n) => Math.round(n * 10 ** DECIMALES) / 10 ** DECIMALES
/** Número curt: sense zero inicial (`.5`, `-.5`). */
const numero = (n) => {
  const valor = redondear(n)
  return String(valor === 0 ? 0 : valor)
    .replace(/^0\./, '.')
    .replace(/^-0\./, '-.')
}

/** Subcamí `M x y l dx dy … z` (punts ja arrodonits a `DECIMALES`). */
function subcamino(puntos, desplazamientoX, desplazamientoY) {
  const absolutos = puntos.map(([x, y]) => [
    redondear(x + desplazamientoX),
    redondear(y + desplazamientoY),
  ])
  let [px, py] = absolutos[0]
  const relativos = []
  for (const [x, y] of absolutos.slice(1)) {
    if (x === px && y === py) continue
    relativos.push(numero(x - px), numero(y - py))
    ;[px, py] = [x, y]
  }
  // Els números es separen amb un espai només quan cal.
  let texto = `M${numero(absolutos[0][0])} ${numero(absolutos[0][1])}l`
  let previo = ''
  for (const n of relativos) {
    const juntos = previo === '' || n.startsWith('-') || (n.startsWith('.') && previo.includes('.'))
    texto += (juntos ? '' : ' ') + n
    previo = n
  }
  return texto + 'z'
}

/** Afegeix un forat, amb les còpies que calen si travessa la vora del mosaic. */
function anadir(puntosOriginales) {
  // S'arrodoneix abans de comprovar els solapaments: el que es comprova és el
  // que s'escriu.
  const puntos = puntosOriginales.map(([x, y]) => [redondear(x), redondear(y)])
  const xs = puntos.map((p) => p[0])
  const ys = puntos.map((p) => p[1])
  const caja = {
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    y0: Math.min(...ys),
    y1: Math.max(...ys),
  }
  // Els forats comencen dins del mosaic i només en poden sortir per la dreta i
  // per baix (la còpia els fa entrar per l'esquerra i per dalt).
  if (caja.x0 < 0 || caja.y0 < 0 || caja.x1 > LADO * 1.4 || caja.y1 > LADO * 1.4) return false
  if (!reservar(puntos)) return false
  const desplazamientos = [[0, 0]]
  if (caja.x1 > LADO) desplazamientos.push([-LADO, 0])
  if (caja.y1 > LADO) desplazamientos.push([0, -LADO])
  if (caja.x1 > LADO && caja.y1 > LADO) desplazamientos.push([-LADO, -LADO])
  for (const [dx, dy] of desplazamientos) formas.push(subcamino(puntos, dx, dy))
  return true
}

// --- Desgast ----------------------------------------------------------------

// Suma d'ones amb un nombre enter de períodes per costat: el camp és continu
// a les vores del mosaic.
const ondas = Array.from({ length: DESGASTE.ondas }, () => ({
  kx: 1 + Math.floor(azar() * 2),
  ky: 1 + Math.floor(azar() * 2),
  fase: azar() * Math.PI * 2,
  signo: azar() < 0.5 ? -1 : 1,
}))
/** Probabilitat (0–1) que el guix es gasti al punt (x, y). */
function desgaste(x, y) {
  let suma = 0
  for (const o of ondas)
    suma += Math.sin(((o.kx * x + o.signo * o.ky * y) / LADO) * Math.PI * 2 + o.fase)
  const normalizado = 0.5 + suma / (2 * DESGASTE.ondas)
  return 1 - DESGASTE.contraste + DESGASTE.contraste * normalizado
}
/** Punt aleatori del mosaic, més probable on el guix està més gastat. */
function puntoGastado() {
  for (;;) {
    const [x, y] = [azar() * LADO, azar() * LADO]
    if (azar() < desgaste(x, y)) return [x, y]
  }
}

// --- Formes ------------------------------------------------------------------

/** Polígon irregular al voltant de (x, y): radi variable, allargat i girat. */
function poligonoIrregular(x, y, radio, vertices, alargamiento, giro) {
  const inicio = azar() * Math.PI
  const [c, s] = [Math.cos(giro), Math.sin(giro)]
  const puntos = []
  for (let i = 0; i < vertices; i++) {
    const angulo = inicio + (i / vertices) * Math.PI * 2
    const r = radio * entre(0.55, 1.1)
    const px = Math.cos(angulo) * r * alargamiento
    const py = Math.sin(angulo) * r
    puntos.push([x + px * c - py * s, y + px * s + py * c])
  }
  return anadir(puntos)
}

/** Traç sec: banda llarga, afuada als extrems i amb la vora irregular. */
function trazo(x, y, largo, grueso, anguloGraus) {
  const angulo = (anguloGraus * Math.PI) / 180
  const [ux, uy] = [Math.cos(angulo), Math.sin(angulo)]
  const [nx, ny] = [-uy, ux]
  const segmentos = 2 + Math.floor(largo / 20)
  const arriba = []
  const abajo = []
  for (let i = 0; i <= segmentos; i++) {
    const t = i / segmentos
    // Perfil: s'aprima als extrems; el soroll fa la vora del guix sec.
    const g = grueso * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) ** 0.6 * entre(0.45, 1.15)
    const cx = x + ux * largo * t
    const cy = y + uy * largo * t
    // Les dues vores no són simètriques: el guix es trenca de manera desigual.
    const desvio = (entre(-0.35, 0.35) * g) / 2
    arriba.push([cx - (nx * g) / 2 + nx * desvio, cy - (ny * g) / 2 + ny * desvio])
    abajo.push([cx + (nx * g) / 2 + nx * desvio, cy + (ny * g) / 2 + ny * desvio])
  }
  return anadir([...arriba, ...abajo.reverse()])
}

// 1) Grups de traços secs gairebé paral·lels (el guix arrossegat).
for (let grupo = 0, intento = 0; grupo < TRAZOS.grupos && intento < 2000; intento++) {
  const [x, y] = puntoGastado()
  const angulo = entre(TRAZOS.anguloMin, TRAZOS.anguloMax)
  const lineas = TRAZOS.lineasMin + Math.floor(azar() * (TRAZOS.lineasMax - TRAZOS.lineasMin + 1))
  let alguna = false
  for (let k = 0; k < lineas; k++) {
    // Cada línia pot quedar trencada en dos trossos (guix sec).
    let cx = x + azar() * 10
    const cy = y + k * entre(TRAZOS.separacionMin, TRAZOS.separacionMax)
    const trozos = azar() < TRAZOS.probabilidadRoto ? 2 : 1
    for (let t = 0; t < trozos; t++) {
      const largo = entre(TRAZOS.largoMin, TRAZOS.largoMax) / trozos
      const desvio = Math.tan((angulo * Math.PI) / 180) * (cx - x)
      const grueso = entre(TRAZOS.gruesoMin, TRAZOS.gruesoMax)
      if (trazo(cx, cy + desvio, largo, grueso, angulo + entre(-1.5, 1.5))) alguna = true
      cx += largo + entre(3, 9)
    }
  }
  if (alguna) grupo++
}

// 2) Esquerdes i 3) motes petites, on hi hagi lloc.
for (let hechas = 0, intento = 0; hechas < ESQUIRLAS.cantidad && intento < 4000; intento++) {
  const [x, y] = puntoGastado()
  const radio = entre(ESQUIRLAS.radioMin, ESQUIRLAS.radioMax)
  const vertices = 5 + Math.floor(azar() * 3)
  const alargamiento = entre(1, ESQUIRLAS.alargamientoMax)
  if (poligonoIrregular(x, y, radio, vertices, alargamiento, entre(-0.4, 0.3))) hechas++
}
for (let hechas = 0, intento = 0; hechas < MOTAS.cantidad && intento < 4000; intento++) {
  const [x, y] = puntoGastado()
  const radio = entre(MOTAS.radioMin, MOTAS.radioMax)
  if (poligonoIrregular(x, y, radio, 4, entre(1, 1.6), azar() * Math.PI)) hechas++
}

// --- Sortida -----------------------------------------------------------------

const rectangulo = `M0 0H${LADO}V${LADO}H0Z`
const huecos = formas.join('')
const carpeta = process.argv[2] ? resolve(process.argv[2]) : CARPETA_PREDETERMINADA
const cobertura = ocupado.reduce((suma, celda) => suma + celda, 0) / ocupado.length
for (const { tema, archivo, opacidadHuecos } of VARIANTES) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${LADO}" height="${LADO}" viewBox="0 0 ${LADO} ${LADO}">\n` +
    `<path fill="${COLOR}" fill-opacity="${opacidadHuecos}" d="${rectangulo}"/>\n` +
    `<path fill="${COLOR}" fill-rule="evenodd" d="${rectangulo}${huecos}"/>\n` +
    `</svg>\n`
  const destino = join(carpeta, archivo)
  writeFileSync(destino, svg)
  console.log(
    `${destino} (${tema}, forats a ${opacidadHuecos}): ${Buffer.byteLength(svg)} bytes, ` +
      `${formas.length} formes, cobertura aproximada ${cobertura.toFixed(3)} ` +
      `(la real la calcula mascaras.spec.ts)`,
  )
}
