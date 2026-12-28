// Comprovació comuna dels SVG estàtics de l'aplicació: els del tema
// (`src/compartido/tema/recursos/`: textures, màscares, marcadors de posició i
// brotxades) i les il·lustracions de demostració de l'arxiu
// (`src/areas/publica/patrimonio/demo/ilustraciones/`).
//
// Aquests SVG són imatges estàtiques: no poden executar codi, carregar
// recursos externs ni portar estils que en canviïn els colors o l'opacitat
// sense que els tests ho vegin. Cada spec hi afegeix les seves comprovacions
// pròpies (filtres, mida, colors…).

/** Contingut actiu o extern prohibit, amb la descripció per al missatge d'error. */
const CONTENIDO_ACTIVO: readonly (readonly [string, RegExp])[] = [
  ['<script>', /<script/i],
  ['<image>', /<image/i],
  ['<foreignObject>', /<foreignObject/i],
  ['href= (també xlink:href)', /href\s*=/i],
  ['url(…)', /url\s*\(/i],
  ['gestor d’esdeveniments (on*=)', /\son[a-z]+\s*=/i],
  ['<style>', /<style/i],
  ['atribut style=', /style\s*=/i],
]

/**
 * Descripció de cada forma de contingut actiu o extern que conté l'SVG
 * (buida si no en té cap). Ús: `expect(contenidoActivoSvg(svg)).toEqual([])`.
 */
export function contenidoActivoSvg(svg: string): string[] {
  return CONTENIDO_ACTIVO.filter(([, patron]) => patron.test(svg)).map(
    ([descripcion]) => descripcion,
  )
}
