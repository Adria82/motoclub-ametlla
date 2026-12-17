// Utilitats per construir expressions regulars als tests.

/**
 * Escapa tots els caràcters especials d'un text per fer-lo servir, literal,
 * dins d'una expressió regular (també la barra invertida).
 */
export function escaparRegExp(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
