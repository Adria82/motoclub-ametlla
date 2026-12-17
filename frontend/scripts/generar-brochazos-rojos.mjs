// Generador de les brotxades vermelles decoratives de la portada
// (`src/compartido/tema/recursos/brochazos-rojos.svg`).
//
// Ús, des de `frontend/`:
//
//   node scripts/generar-brochazos-rojos.mjs [destí]
//
// És determinista: amb els mateixos paràmetres genera sempre el mateix SVG.
// No forma part del build: només cal tornar-lo a executar si es volen canviar
// les brotxades. Si canvia la mida (`ANCHO`, `ALTO`), cal canviar també el
// `background-size` de `.brochazos-rojos::before` a `estilos.css`.
//
// Imita unes poques pinzellades seques i diagonals que surten de la vora
// esquerra i de la cantonada superior esquerra, com les de la maqueta
// (`docs/projecte/img/mockupWeb.png`). Cada pinzellada és un feix de pèls
// (franges estretes i paral·leles al llarg d'una corba) de llargades
// desiguals i amb talls: les puntes queden esfilagarsades i el cos, amb buits
// de pinzell sec.
//
// Estructura de l'SVG (la que esperen els tests): un sol grup amb un sol
// color de la paleta (`PALETA.rojoLogo`) i polígons plens, sense opacitat
// (l'aplica el CSS), filtres, imatges ni referències. Coordenades enteres.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// --- Paràmetres -------------------------------------------------------------

/** Destí per defecte, relatiu a `frontend/`. */
const DESTINO_PREDETERMINADO = 'src/compartido/tema/recursos/brochazos-rojos.svg'
/** Llavor del generador pseudoaleatori (l'any de fundació del club). */
const SEMILLA = 1975
/** Mida del dibuix, en px (es mostra a mida real). */
const ANCHO = 240
const ALTO = 420
/** Únic color (`PALETA.rojoLogo`, el vermell del logotip). */
const COLOR = '#C8102E'
/**
 * Pinzellades: inici, punt de control i final de la corba central (poden
 * sortir del dibuix: així la pinzellada neix fora de la vora) i amplada (px).
 * Van de baix a l'esquerra cap amunt a la dreta, com el traç d'un dretà.
 */
const PINCELADAS = [
  { inicio: [-40, 440], control: [-4, 250], fin: [70, -16], ancho: 42 },
  { inicio: [-30, 300], control: [16, 150], fin: [120, -18], ancho: 22 },
  { inicio: [-24, 120], control: [70, 40], fin: [230, -20], ancho: 26 },
]
/**
 * Pèls de cada pinzellada: quantitat, amplada relativa a l'espai de cada pèl
 * (més d'1: els pèls se solapen i el cos queda gairebé ple), probabilitat de
 * tall, llargada mínima d'un tros (0–1 de la corba) i part de cada extrem
 * que s'aprima en punta.
 */
const PELOS = {
  cantidad: 11,
  anchoMin: 0.6,
  anchoMax: 1.6,
  probabilidadCorte: 0.45,
  tramoMin: 0.12,
  punta: 0.18,
}
/** Punts per tros: com més, més suau la corba. */
const MUESTRAS = 12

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

/** Punt i tangent unitària d'una corba quadràtica en `t` (0–1). */
function puntoCurva({ inicio, control, fin }, t) {
  const u = 1 - t
  const punto = [0, 1].map((i) => u * u * inicio[i] + 2 * u * t * control[i] + t * t * fin[i])
  const derivada = [0, 1].map(
    (i) => 2 * u * (control[i] - inicio[i]) + 2 * t * (fin[i] - control[i]),
  )
  const largo = Math.hypot(...derivada) || 1
  return { punto, tangente: derivada.map((d) => d / largo) }
}

/**
 * Polígon d'un tros de pèl: una franja de la corba entre `t0` i `t1`,
 * desplaçada `lateral` px de l'eix i de `grosor` px d'amplada. Les puntes
 * s'aprimen (la franja es tanca en punta a cada extrem).
 */
function tramo(pincelada, lateral, grosor, t0, t1) {
  const izquierda = []
  const derecha = []
  for (let i = 0; i <= MUESTRAS; i++) {
    const t = t0 + ((t1 - t0) * i) / MUESTRAS
    const { punto, tangente } = puntoCurva(pincelada, t)
    const normal = [-tangente[1], tangente[0]]
    // Ple al mig i aprimat en punta als extrems del tros.
    const extremo = Math.min(i, MUESTRAS - i) / MUESTRAS
    const g = (grosor / 2) * Math.min(1, 0.15 + extremo / PELOS.punta)
    izquierda.push([0, 1].map((k) => punto[k] + normal[k] * (lateral - g)))
    derecha.push([0, 1].map((k) => punto[k] + normal[k] * (lateral + g)))
  }
  const contorno = [...izquierda, ...derecha.reverse()].map(([x, y]) => [
    Math.round(x),
    Math.round(y),
  ])
  // Moviments relatius (`l`), més curts que les coordenades absolutes.
  let camino = `M${contorno[0][0]} ${contorno[0][1]}`
  for (let i = 1; i < contorno.length; i++) {
    const dx = contorno[i][0] - contorno[i - 1][0]
    const dy = contorno[i][1] - contorno[i - 1][1]
    camino += `${i === 1 ? 'l' : dx < 0 ? '' : ' '}${dx}${dy < 0 ? '' : ' '}${dy}`
  }
  return `${camino}z`
}

/**
 * Una pinzellada: els pèls es reparteixen per l'amplada; els de les vores
 * són més curts (la pinzellada s'esfilagarsa) i alguns es tallen en trossos.
 */
function pincelada(definicion) {
  const espacio = definicion.ancho / PELOS.cantidad
  const caminos = []
  for (let p = 0; p < PELOS.cantidad; p++) {
    const lateral = (p - (PELOS.cantidad - 1) / 2) * espacio
    const grosor = espacio * entre(PELOS.anchoMin, PELOS.anchoMax)
    // Com més a la vora, més tard comença i més aviat acaba.
    const vora = Math.abs(lateral) / (definicion.ancho / 2)
    let t = entre(0, 0.15 + vora * 0.25)
    const final = 1 - entre(0, 0.1 + vora * 0.35)
    while (t < final - PELOS.tramoMin) {
      const tall = aleatorio() < PELOS.probabilidadCorte ? entre(t + PELOS.tramoMin, final) : final
      caminos.push(tramo(definicion, lateral, grosor, t, tall))
      t = tall + entre(0.02, 0.08)
    }
  }
  return caminos.join('')
}

// --- SVG ----------------------------------------------------------------------

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}">\n` +
  `<g fill="${COLOR}">\n` +
  PINCELADAS.map((definicion) => `<path d="${pincelada(definicion)}"/>\n`).join('') +
  `</g>\n</svg>\n`

const destino = resolve(process.argv[2] ?? DESTINO_PREDETERMINADO)
writeFileSync(destino, svg)
console.log(`${destino}: ${svg.length} bytes`)
