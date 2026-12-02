// Enrutador de l'aplicació: reuneix les rutes de les tres àrees.
import {
  createRouter,
  createWebHistory,
  type Router,
  type RouteRecordRaw,
  type RouterHistory,
} from 'vue-router'

import { rutasGestion } from '@/areas/gestion/rutas'
import { rutaNoEncontrada, rutasPublica } from '@/areas/publica/rutas'
import { rutasSocios } from '@/areas/socios/rutas'

declare module 'vue-router' {
  interface RouteMeta {
    /** Clau de traducció del títol de la pàgina. */
    claveTitulo?: string
  }
}

export const rutas: RouteRecordRaw[] = [
  ...rutasPublica,
  ...rutasSocios,
  ...rutasGestion,
  rutaNoEncontrada,
]

/**
 * Crea l'enrutador. L'historial és un paràmetre perquè els tests puguin fer
 * servir un historial en memòria.
 */
export function crearEnrutador(historial: RouterHistory = createWebHistory()): Router {
  return createRouter({ history: historial, routes: rutas })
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
    const nombre = traducir('aplicacion.nombre')
    const claveTitulo = destino.meta.claveTitulo
    document.title = claveTitulo ? `${traducir(claveTitulo)} · ${nombre}` : nombre
  })
}
