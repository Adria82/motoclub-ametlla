// Rutes de la gestió interna.
//
// Encara NO estan protegides: la protecció de rutes arribarà amb
// l'autenticació. En qualsevol cas, l'autorització la fa sempre el backend;
// amagar o protegir rutes al frontend no la substitueix mai.
import type { RouteRecordRaw } from 'vue-router'

export const rutasGestion: RouteRecordRaw[] = [
  {
    path: '/gestion',
    name: 'gestion',
    component: () => import('./paginas/PaginaGestion.vue'),
    meta: { claveTitulo: 'gestion.titulo' },
  },
  {
    // Guia d'estil del tema visual (referència interna per a qui desenvolupa).
    path: '/gestion/estilo',
    name: 'gestion-estilo',
    component: () => import('./paginas/PaginaEstilo.vue'),
    meta: { claveTitulo: 'gestion.estilo.titulo' },
  },
]
