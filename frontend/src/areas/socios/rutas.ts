// Rutes de l'àrea privada de socis.
//
// Encara NO estan protegides: la protecció de rutes arribarà amb
// l'autenticació. En qualsevol cas, l'autorització la fa sempre el backend;
// amagar o protegir rutes al frontend no la substitueix mai.
import type { RouteRecordRaw } from 'vue-router'

export const rutasSocios: RouteRecordRaw[] = [
  {
    path: '/socios',
    name: 'socios',
    component: () => import('./paginas/PaginaSocios.vue'),
    meta: { claveTitulo: 'socios.titulo' },
  },
]
