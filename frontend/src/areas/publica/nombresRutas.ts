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
