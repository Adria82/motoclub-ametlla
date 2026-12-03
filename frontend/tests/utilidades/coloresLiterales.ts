// Detector de colors escrits a mà (literals) al codi del frontend.
//
// Els colors han de sortir sempre dels tokens del tema
// (`src/compartido/tema/`): `rgb(var(--v-theme-<token>))` als estils, o noms
// de token a les props i classes de Vuetify (`color="primary"`,
// `bg-surface`…). Aquest detector busca les formes habituals d'escriure un
// color directament. És heurístic: prioritza no donar falsos positius en
// codi normal (identificadors, textos, rutes) i accepta que alguna forma
// rebuscada se li pugui escapar.
//
// Falsos negatius acceptats:
// - un nom de color dins d'una expressió (`:color="'red'"`);
// - claus camelCase en objectes d'estil (`{ backgroundColor: 'red' }`);
// - un hexadecimal només de dígits dins d'un comentari (`// vegeu #123`), que
//   s'ignora perquè sol ser una referència a un issue;
// - els fitxers que no són de `src/` (p. ex. `index.html`).

/** Noms de color CSS (i de la paleta de Material de Vuetify) més habituals. */
const NOMBRES_COLOR = [
  'white',
  'black',
  'red',
  'green',
  'blue',
  'yellow',
  'orange',
  'purple',
  'pink',
  'grey',
  'gray',
  'brown',
  'cyan',
  'magenta',
  'teal',
  'indigo',
  'lime',
  'amber',
  'navy',
  'maroon',
  'silver',
  'gold',
  'beige',
].join('|')

/** Sufixos de variant de la paleta de Material (`red-lighten-2`…). */
const VARIANTE = '(?:-(?:lighten|darken|accent)-\\d)?'

/** Propietats CSS que reben un color. */
const PROPIEDADES_COLOR = [
  'color',
  'background(?:-color)?',
  'border(?:-[a-z]+)*',
  'outline(?:-color)?',
  'fill',
  'stroke',
  'caret-color',
  'accent-color',
  'text-decoration(?:-color)?',
  'box-shadow',
  'text-shadow',
].join('|')

/** Props de Vuetify que reben un color. */
const PROPS_COLOR = '(?:color|bg-color|base-color|icon-color|slider-color|track-color)'

interface Patron {
  motivo: string
  expresion: RegExp
}

const PATRONES: Patron[] = [
  {
    motivo: 'color hexadecimal',
    // No precedit d'una lletra, un dígit, `&` (entitats HTML) ni `#`.
    expresion: /(?<![\w&#])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi,
  },
  {
    motivo: 'funció de color amb valors literals',
    // `rgb(var(--v-theme-…))` sí que és permès: el valor surt del tema.
    expresion: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*(?!var\()/gi,
  },
  {
    motivo: 'nom de color en una propietat CSS',
    expresion: new RegExp(
      `(?:^|[\\s{;"'])(?:${PROPIEDADES_COLOR})\\s*:[^;{}\\n]*\\b(?:${NOMBRES_COLOR})\\b`,
      'gim',
    ),
  },
  {
    motivo: 'nom de color en una prop de Vuetify',
    expresion: new RegExp(
      `\\b${PROPS_COLOR}\\s*[=:]\\s*["'\`](?:${NOMBRES_COLOR})${VARIANTE}["'\`]`,
      'gi',
    ),
  },
  {
    motivo: 'classe de color de Vuetify',
    expresion: new RegExp(
      `(?<![\\w-])(?:text|bg|border)-(?:${NOMBRES_COLOR})${VARIANTE}(?![\\w-])`,
      'gi',
    ),
  },
]

/** Color literal trobat en un text. */
export interface ColorLiteral {
  linea: number
  coincidencia: string
  motivo: string
}

// Indica si la posició `indice` és dins d'un comentari: de línia (`//`), de
// bloc (`/* … */`) o d'HTML (`<!-- … -->`).
function estaEnComentario(contenido: string, indice: number): boolean {
  const inicioLinea = contenido.lastIndexOf('\n', indice - 1) + 1
  if (contenido.slice(inicioLinea, indice).includes('//')) return true
  const anterior = contenido.slice(0, indice)
  return (
    anterior.lastIndexOf('/*') > anterior.lastIndexOf('*/') ||
    anterior.lastIndexOf('<!--') > anterior.lastIndexOf('-->')
  )
}

/**
 * Indica si una coincidència s'ha d'ignorar: un `#` seguit només de dígits
 * dins d'un comentari és una referència a un issue (`#123`), no un color.
 * Fora dels comentaris sí que compta (`color: #000`).
 */
function esReferenciaEnComentario(contenido: string, indice: number, texto: string): boolean {
  return /^#\d+$/.test(texto) && estaEnComentario(contenido, indice)
}

/** Busca colors literals en el contingut d'un fitxer. */
export function buscarColoresLiterales(contenido: string): ColorLiteral[] {
  const encontrados: ColorLiteral[] = []
  for (const { motivo, expresion } of PATRONES) {
    for (const coincidencia of contenido.matchAll(expresion)) {
      const indice = coincidencia.index ?? 0
      if (esReferenciaEnComentario(contenido, indice, coincidencia[0])) continue
      encontrados.push({
        linea: contenido.slice(0, indice).split('\n').length,
        coincidencia: coincidencia[0].trim(),
        motivo,
      })
    }
  }
  return encontrados
}
