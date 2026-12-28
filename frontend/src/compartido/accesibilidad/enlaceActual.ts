// Entrada activa d'una navegació (menú) respecte a la pàgina actual.
//
// Una entrada pot ser:
//
// - la pàgina actual (`'pagina'`): la ruta coincideix exactament amb la de
//   l'entrada. Porta `aria-current="page"`.
// - la secció de la pàgina actual (`'seccion'`): la pàgina és descendent de
//   l'entrada pel camí (p. ex. `/historia/<slug>` és dins de `/historia`).
//   Porta `aria-current="true"`: l'usuari és dins d'aquesta secció, però no
//   a la seva pàgina.
// - cap de les dues (`null`).
//
// És genèric: la secció es dedueix del prefix del camí, sense cap cas
// especial per a una ruta. L'arrel (`/`) mai no és secció de res, perquè
// tots els camins hi comencen.

/** Relació d'una entrada de la navegació amb la pàgina actual. */
export type EstadoEnlaceActual = 'pagina' | 'seccion' | null

/**
 * Indica si `caminoActual` és un descendent estricte de `caminoSeccion`
 * (`/historia/x` de `/historia`, però no `/historia` ni `/historiador`).
 * L'arrel no té descendents per prefix. No distingeix majúscules, com Vue
 * Router (`/Historia/x` també és dins de `/historia`).
 */
export function esCaminoDeSeccion(caminoActual: string, caminoSeccion: string): boolean {
  const base = caminoSeccion.replace(/\/+$/, '').toLowerCase()
  if (base === '') {
    return false
  }
  const prefijo = `${base}/`
  const actual = caminoActual.toLowerCase()
  return actual.startsWith(prefijo) && actual.length > prefijo.length
}

/**
 * Estat d'una entrada de la navegació.
 *
 * @param exacto La ruta actual és exactament la de l'entrada (l'`isExactActive`
 *   de `router-link`).
 * @param caminoActual Camí de la pàgina actual, o `null` si la pàgina no és de
 *   cap secció (p. ex. la pàgina no trobada, perquè una adreça inexistent no
 *   marqui la secció que té al davant).
 * @param caminoEnlace Camí de l'entrada.
 */
export function estadoEnlaceActual(
  exacto: boolean,
  caminoActual: string | null,
  caminoEnlace: string,
): EstadoEnlaceActual {
  if (exacto) {
    return 'pagina'
  }
  if (caminoActual !== null && esCaminoDeSeccion(caminoActual, caminoEnlace)) {
    return 'seccion'
  }
  return null
}

/** Valor d'`aria-current` d'una entrada segons el seu estat (sense atribut si no és activa). */
export function ariaCurrentDeEnlace(estado: EstadoEnlaceActual): 'page' | 'true' | undefined {
  switch (estado) {
    case 'pagina':
      return 'page'
    case 'seccion':
      return 'true'
    case null:
      return undefined
  }
}
