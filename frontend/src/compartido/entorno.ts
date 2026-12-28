// Entorn de compilació del frontend.
//
// La compilació de previsualització (`npm run build:previsualizacion`, mode de
// Vite `previsualizacion`) és el prototip estàtic que es publica a GitHub
// Pages: no té backend i porta un avís global de dades de demostració. La
// configuració de Vite que hi va associada (base de les adreces, `noindex` i
// `404.html`) és a `configuracion/previsualizacion.ts`.
//
// Aquest és l'únic lloc del codi de l'aplicació que llegeix el mode: els
// components pregunten a `esPrevisualizacion()`. Els tests simulen la
// previsualització amb `vi.stubEnv('MODE', MODO_PREVISUALIZACION)`.

/**
 * Mode de Vite de la compilació de previsualització. Ha de coincidir amb el de
 * `configuracion/previsualizacion.ts` i amb el dels scripts
 * `build:previsualizacion` i `preview:previsualizacion` de `package.json` (ho
 * comprova un test).
 */
export const MODO_PREVISUALIZACION = 'previsualizacion'

/**
 * Indica si l'aplicació és la compilació de previsualització (prototip sense
 * backend). Es llegeix en cada crida perquè els tests el puguin simular; a la
 * compilació, Vite substitueix `import.meta.env.MODE` per un literal.
 */
export function esPrevisualizacion(): boolean {
  return import.meta.env.MODE === MODO_PREVISUALIZACION
}
