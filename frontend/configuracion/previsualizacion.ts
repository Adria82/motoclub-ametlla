// Connector de Vite de la compilació de previsualització (mode
// `previsualizacion`, `npm run build:previsualizacion`): el prototip estàtic
// que `.github/workflows/pages.yml` publica a GitHub Pages.
//
// Només s'aplica en aquest mode. Hi fa tres coses:
//
// - posa la base de les adreces a `/motoclub-ametlla/`, el camí del projecte
//   a GitHub Pages (l'enrutador la llegeix d'`import.meta.env.BASE_URL`);
// - afegeix `<meta name="robots" content="noindex">` a l'HTML, perquè els
//   cercadors no indexin un prototip amb dades inventades;
// - emet `404.html` com a còpia exacta de l'`index.html` final. GitHub Pages
//   el serveix per a qualsevol camí que no existeix (p. ex. en recarregar
//   `/motoclub-ametlla/historia`), i l'aplicació hi carrega la ruta de
//   l'adreça. Pages respon amb l'estat 404, però la pàgina funciona. No fa
//   servir cap script en línia, per ser compatible amb una futura CSP.
//
// És en un fitxer propi, i no a `vite.config.ts`, perquè els tests en puguin
// comprovar el comportament sense fer una compilació.
import type { HtmlTagDescriptor, Plugin } from 'vite'

/**
 * Mode de Vite de la compilació de previsualització. Ha de coincidir amb el de
 * `src/compartido/entorno.ts` i amb el de l'script `build:previsualizacion`
 * de `package.json` (ho comprova un test).
 */
export const MODO_PREVISUALIZACION = 'previsualizacion'

/** Camí del projecte a GitHub Pages (`https://<usuari>.github.io/<repositori>/`). */
export const BASE_PREVISUALIZACION = '/motoclub-ametlla/'

/** Fitxer que GitHub Pages serveix per als camins que no existeixen. */
export const FICHERO_NO_ENCONTRADO = '404.html'

/** Etiqueta que demana als cercadors que no indexin la pàgina. */
export const ETIQUETA_NOINDEX: HtmlTagDescriptor = {
  tag: 'meta',
  attrs: { name: 'robots', content: 'noindex' },
  injectTo: 'head',
}

/** Connector de Vite de la compilació de previsualització. */
export function conectorPrevisualizacion(): Plugin {
  return {
    name: 'motoclub:previsualizacion',
    // Després dels connectors de Vite: l'`index.html` final (amb els recursos
    // ja amb la base i la seva empremta) ja és al paquet.
    enforce: 'post',
    apply: (_configuracion, { mode }) => mode === MODO_PREVISUALIZACION,
    config: () => ({ base: BASE_PREVISUALIZACION }),
    transformIndexHtml: () => [ETIQUETA_NOINDEX],
    generateBundle: {
      order: 'post',
      handler(_opciones, paquete) {
        const indice = paquete['index.html']
        if (indice?.type !== 'asset') {
          return this.error(
            `No s'ha trobat index.html al paquet: no es pot crear ${FICHERO_NO_ENCONTRADO}.`,
          )
        }
        this.emitFile({ type: 'asset', fileName: FICHERO_NO_ENCONTRADO, source: indice.source })
      },
    },
  }
}
