// Enrutador de l'aplicació: reuneix les rutes de les tres àrees.
import {
  createRouter,
  createWebHistory,
  type Router,
  type RouteRecordRaw,
  type RouterHistory,
  type RouterScrollBehavior,
} from 'vue-router'

import { rutasGestion } from '@/areas/gestion/rutas'
import { rutasPublica } from '@/areas/publica/rutas'
import { rutasSocios } from '@/areas/socios/rutas'
import { desplazamientoCabeceraFija } from '@/compartido/accesibilidad/cabeceraFija'
import {
  CLAVE_TITULO_POR_DEFECTO,
  claveTituloDeRuta,
  componerTituloDocumento,
} from '@/compartido/accesibilidad/navegacion'

declare module 'vue-router' {
  interface RouteMeta {
    /**
     * Clau de traducció del títol de la pàgina. Si la ruta té
     * `tituloDinamico`, és el títol genèric (p. ex. "Fitxa d'esdeveniment")
     * mentre la pàgina carrega.
     */
    claveTitulo?: string
    /**
     * El títol de la pàgina depèn de les dades que carrega (p. ex. el títol
     * d'un esdeveniment). En navegar-hi, l'anunci i el focus a l'`h1`
     * s'ajornen fins que la pàgina notifica el seu títol, que també passa a
     * la pestanya (`usarTituloPagina`, a `compartido/accesibilidad/`).
     */
    tituloDinamico?: boolean
    /**
     * La ruta (o la seva ruta pare) té maquetació pròpia i ja posa el
     * contingut principal (`ContenidoPrincipal`). Si no, el posa `App.vue`.
     */
    maquetacionPropia?: boolean
  }
}

// La ruta de reserva (404) és dins de les públiques. L'ordre de la llista no
// importa: Vue Router prova primer les rutes més específiques.
export const rutas: RouteRecordRaw[] = [...rutasPublica, ...rutasSocios, ...rutasGestion]

/**
 * Posició de desplaçament en navegar: la desada si es torna enrere o
 * endavant, l'ancoratge si l'adreça en porta, i si no, a dalt de tot. No fa
 * servir el desplaçament suau, per respectar `prefers-reduced-motion`.
 *
 * L'ancoratge queda just per sota de la capçalera fixa, si n'hi ha
 * (`desplazamientoCabeceraFija`): l'enrutador desplaça amb `window.scrollTo`,
 * que no respecta el `scroll-padding-top` del document.
 */
export const comportamientoDesplazamiento: RouterScrollBehavior = (
  destino,
  _origen,
  posicionGuardada,
) => {
  if (posicionGuardada) {
    return posicionGuardada
  }
  if (destino.hash) {
    return { el: destino.hash, top: desplazamientoCabeceraFija() }
  }
  return { top: 0 }
}

/**
 * Crea l'enrutador. L'historial és un paràmetre perquè els tests puguin fer
 * servir un historial en memòria.
 */
export function crearEnrutador(historial: RouterHistory = createWebHistory()): Router {
  return createRouter({
    history: historial,
    routes: rutas,
    scrollBehavior: comportamientoDesplazamiento,
  })
}

/**
 * Fa que el títol de la pestanya del navegador segueixi la pàgina activa, a
 * partir de la clau `claveTitulo` de la ruta. A les rutes amb
 * `tituloDinamico`, és el títol genèric fins que la pàgina notifica el seu
 * (`usarTituloPagina`), sempre després d'aquest ganxo: la pàgina el notifica
 * quan ha carregat les dades, i la navegació ja ha acabat.
 */
export function sincronizarTituloDocumento(
  enrutador: Router,
  traducir: (clave: string) => string,
): void {
  enrutador.afterEach((destino) => {
    // Si la ruta no declara títol, és el nom de l'aplicació, i
    // `componerTituloDocumento` no el repeteix.
    document.title = componerTituloDocumento(
      traducir(claveTituloDeRuta(destino)),
      traducir(CLAVE_TITULO_POR_DEFECTO),
    )
  })
}
