// Noms de les rutes de la web pública que el codi consulta, a més de declarar-les
// (`rutas.ts`). Viuen en un mòdul propi, sense dependències, perquè els puguin
// importar tant les rutes com els components que aquestes carreguen sense cap
// cicle d'importació.

/**
 * Ruta de reserva (pàgina no trobada). La capçalera la consulta perquè una
 * adreça inexistent no marqui la secció que té al davant (p. ex.
 * `/actividades/no-existeix`).
 */
export const RUTA_NO_ENCONTRADA = 'no-encontrada'

/**
 * Cronologia de l'arxiu (`/historia`). La pàgina la consulta per saber si la
 * ruta vigent encara és la seva (en sortir-ne, la ruta canvia abans que es
 * desmunti).
 */
export const RUTA_CRONOLOGIA = 'historia'

/**
 * Llista de col·leccions de l'arxiu (`/historia/colecciones`). La pàgina la
 * consulta per saber si la ruta vigent encara és la seva.
 */
export const RUTA_COLECCIONES = 'colecciones'

/**
 * Pàgina d'una col·lecció (`/historia/colecciones/<slug>`). Els tests de
 * l'ordre de les rutes la consulten.
 */
export const RUTA_COLECCION = 'coleccion'

/** Fitxa d'un esdeveniment (`/historia/<slug>`). */
export const RUTA_FICHA_ACONTECIMIENTO = 'ficha-acontecimiento'
