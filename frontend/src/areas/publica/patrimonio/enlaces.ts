// Adreces de les pàgines de l'arxiu històric.
//
// Són l'únic lloc on es construeixen: les pàgines i els components no escriuen
// mai `/historia/…` a mà. Els slugs es codifiquen sempre, perquè no puguin
// sortir del seu segment ni afegir-hi una consulta o un ancoratge.
//
// - La cronologia (`/historia`) encara és la pàgina provisional (issue #24).
// - La fitxa d'un esdeveniment (`/historia/<slug>`) és la ruta
//   `ficha-acontecimiento` (issue #23).
// - Les col·leccions (`/historia/colecciones/<slug>`) encara no tenen ruta
//   (issue #25): fins llavors, l'enllaç porta a la pàgina no trobada.

/** Adreça de la cronologia de l'arxiu (`/historia`). */
export function rutaCronologia(): string {
  return '/historia'
}

/** Adreça de la fitxa d'un esdeveniment (`/historia/<slug>`), amb el slug codificat. */
export function rutaFichaAcontecimiento(slug: string): string {
  return `/historia/${encodeURIComponent(slug)}`
}

/**
 * Adreça d'una col·lecció (`/historia/colecciones/<slug>`), amb el slug
 * codificat. `colecciones` és un segment reservat (`SEGMENTOS_RESERVADOS_HISTORIA`).
 */
export function rutaColeccion(slug: string): string {
  return `/historia/colecciones/${encodeURIComponent(slug)}`
}
