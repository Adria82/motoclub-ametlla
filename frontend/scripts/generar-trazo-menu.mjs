// Generador de la brotxada que marca l'entrada activa del menú de la capçalera
// pública (`src/compartido/tema/recursos/trazo-menu.svg`).
//
// Ús, des de `frontend/`:
//
//   node scripts/generar-trazo-menu.mjs [destí]
//
// És determinista: no fa servir cap nombre aleatori i amb els mateixos
// paràmetres genera sempre el mateix SVG. No forma part del build: només cal
// tornar-lo a executar si es vol canviar la brotxada.
//
// Imita el traç de la maqueta (`docs/projecte/img/mockupWeb.png`, sota
// «Inici»): una pinzellada curta, lleugerament corbada (puja cap a la dreta),
// que comença carregada a l'esquerra i s'asseca a la dreta, on el cos
// s'aprima i se separa en uns quants pèls.
//
// És una màscara: el color el posa el CSS (`background-color` amb el token
// `acento`) i de l'SVG només compta la forma. S'estira a la mida de
// l'element (`preserveAspectRatio="none"`, `mask-size: 100% 100%`): amb
// l'alçada de 9 px de `.subrayado-menu::after` (`estilos.css`), cada unitat
// vertical fa 0,75 px i el cos (`GROSOR_CUERPO`) en fa uns 4.
//
// Estructura de l'SVG (la que esperen els tests): un sol color de la paleta
// (`PALETA.negroCarbon`, com `trazo-pincel.svg`), només polígons plens i
// rectes, sense opacitat, filtres, imatges ni referències.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// --- Paràmetres -------------------------------------------------------------

/** Destí per defecte, relatiu a `frontend/`. */
const DESTINO_PREDETERMINADO = 'src/compartido/tema/recursos/trazo-menu.svg'
/** Mida del dibuix (unitats del `viewBox`; s'estira a la mida de l'element). */
const ANCHO = 120
const ALTO = 12
/** Únic color: el de la paleta que ja fa servir `trazo-pincel.svg`. */
const COLOR = '#161514'
/** Corba central del cos (quadràtica): inici, punt de control i final. */
const CURVA = { inicio: [3, 8], control: [58, 9.6], fin: [118, 3.4] }
/** Gruix màxim del cos, en unitats (≈ 4 px amb 9 px d'alçada). */
const GROSOR_CUERPO = 5.4
/** Gruix mínim del cos entre `t = 0,06` i `t = 0,7` (≈ 3 px: que el cos no sigui un fil). */
const GROSOR_MINIMO_CUERPO = 4
/** Fins on arriba el cos (0–1 de la corba); a partir d'aquí només hi ha pèls. */
const FIN_CUERPO = 0.86
/**
 * Pèls secs de la punta dreta: desplaçament lateral respecte de l'eix
 * (unitats, negatiu = amunt), inici i final (0–1 de la corba) i gruix.
 */
const PELOS = [
  { lateral: -1.9, inicio: 0.6, fin: 0.97, grosor: 1.1 },
  { lateral: 0.2, inicio: 0.7, fin: 1, grosor: 1.3 },
  { lateral: 2.1, inicio: 0.64, fin: 0.92, grosor: 1 },
]
/** Punts per cada vora: com més, més suau la corba. */
const MUESTRAS = 40

// --- Geometria ----------------------------------------------------------------

/** Punt i normal unitària (cap avall a la pantalla) de la corba en `t`. */
function puntoCurva(t) {
  const { inicio, control, fin } = CURVA
  const u = 1 - t
  const punto = [0, 1].map((i) => u * u * inicio[i] + 2 * u * t * control[i] + t * t * fin[i])
  const derivada = [0, 1].map(
    (i) => 2 * u * (control[i] - inicio[i]) + 2 * t * (fin[i] - control[i]),
  )
  const largo = Math.hypot(...derivada) || 1
  return { punto, normal: [-derivada[1] / largo, derivada[0] / largo] }
}

/**
 * Gruix del cos en `t`: puja de pressa a l'inici (punta roma, el pinzell
 * carregat), es manté i, a partir del 63 %, s'aprima cap a la punta seca.
 */
function grosorCuerpo(t) {
  const entrada = Math.min(1, 0.7 + t / 0.1)
  const salida = t <= 0.63 ? 1 : 1 - ((t - 0.63) / (FIN_CUERPO - 0.63)) * 0.8
  return GROSOR_CUERPO * entrada * salida
}

/** Arrodoneix a una dècima (SVG compacte i determinista). */
const decima = (valor) => Math.round(valor * 10) / 10

/**
 * Polígon d'una franja de la corba entre `t0` i `t1`, desplaçada `lateral`
 * unitats de l'eix i amb el gruix que dona `grosor(t)`.
 */
function franja(t0, t1, lateral, grosor) {
  const arriba = []
  const abajo = []
  for (let i = 0; i <= MUESTRAS; i++) {
    const t = t0 + ((t1 - t0) * i) / MUESTRAS
    const { punto, normal } = puntoCurva(t)
    const g = grosor(t) / 2
    arriba.push([0, 1].map((k) => decima(punto[k] + normal[k] * (lateral - g))))
    abajo.push([0, 1].map((k) => decima(punto[k] + normal[k] * (lateral + g))))
  }
  const contorno = [...arriba, ...abajo.reverse()]
  return `M${contorno.map(([x, y]) => `${x} ${y}`).join('L')}Z`
}

// Comprovació del gruix mínim del cos (falla en generar, no en pantalla).
// Amb enters: sumar 0,01 en coma flotant es podia saltar el 0,7.
for (let i = 6; i <= 70; i++) {
  const t = i / 100
  if (grosorCuerpo(t) < GROSOR_MINIMO_CUERPO) {
    throw new Error(`El cos és massa prim a t = ${t.toFixed(2)}: ${grosorCuerpo(t)}`)
  }
}

const caminos = [
  franja(0, FIN_CUERPO, 0, grosorCuerpo),
  ...PELOS.map(({ lateral, inicio, fin, grosor }) =>
    // Cada pèl s'aprima en punta cap al final.
    franja(inicio, fin, lateral, (t) => grosor * (1 - 0.7 * ((t - inicio) / (fin - inicio)))),
  ),
]

// --- SVG ----------------------------------------------------------------------

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}" preserveAspectRatio="none">\n` +
  `<path fill="${COLOR}" d="${caminos.join('')}"/>\n` +
  `</svg>\n`

const destino = resolve(process.argv[2] ?? DESTINO_PREDETERMINADO)
writeFileSync(destino, svg)
console.log(`${destino}: ${svg.length} bytes`)
