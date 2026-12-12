// Format dels slugs de l'arxiu i segments d'adreça reservats.

/** Format d'un slug: ASCII en minúscules, xifres i guions simples (kebab-case). */
export const FORMATO_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Segments de `/historia/<segment>` que no poden ser el slug d'un
 * esdeveniment, perquè són rutes pròpies (p. ex. `/historia/colecciones`).
 */
export const SEGMENTOS_RESERVADOS_HISTORIA: readonly string[] = ['colecciones']

/** Indica si un text té el format d'un slug. */
export function esSlugValido(slug: string): boolean {
  return FORMATO_SLUG.test(slug)
}
