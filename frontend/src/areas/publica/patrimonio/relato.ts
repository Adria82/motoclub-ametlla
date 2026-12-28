// Presentació del relat d'un esdeveniment.
//
// El relat és text pla (mai HTML): els paràgrafs se separen amb una línia en
// blanc. Les pàgines el mostren paràgraf a paràgraf, cadascun en un `<p>` amb
// interpolació de text (mai `v-html`).

/**
 * Paràgrafs d'un relat: el text dividit per les línies en blanc (també amb
 * espais o finals de línia CRLF), sense espais als extrems i sense paràgrafs
 * buits.
 */
export function parrafosRelato(relato: string): string[] {
  return relato
    .split(/\r?\n[ \t]*\r?\n/)
    .map((parrafo) => parrafo.trim())
    .filter((parrafo) => parrafo.length > 0)
}
