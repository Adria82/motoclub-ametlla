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
import { CLAVE_TITULO_POR_DEFECTO, claveTituloDeRuta } from '@/compartido/accesibilidad/navegacion'

declare module 'vue-router' {
  interface RouteMeta {
    /** Clau de traducció del títol de la pàgina. */
    claveTitulo?: string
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
    return { el: destino.hash }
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
 * partir de la clau `claveTitulo` de la ruta.
 */
export function sincronizarTituloDocumento(
  enrutador: Router,
  traducir: (clave: string) => string,
): void {
  enrutador.afterEach((destino) => {
    const nombre = traducir(CLAVE_TITULO_POR_DEFECTO)
    const claveTitulo = claveTituloDeRuta(destino)
    document.title =
      claveTitulo === CLAVE_TITULO_POR_DEFECTO ? nombre : `${traducir(claveTitulo)} · ${nombre}`
  })
}
