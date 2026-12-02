// Rutes de la web pública.
import type { RouteRecordRaw } from 'vue-router'

export const rutasPublica: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'inicio',
    component: () => import('./paginas/PaginaInicio.vue'),
    meta: { claveTitulo: 'publica.titulo' },
  },
]

/** Ruta de reserva per a les adreces que no existeixen. Ha d'anar l'última. */
export const rutaNoEncontrada: RouteRecordRaw = {
  path: '/:ruta(.*)*',
  name: 'no-encontrada',
  component: () => import('./paginas/PaginaNoEncontrada.vue'),
  meta: { claveTitulo: 'noEncontrada.titulo' },
}
