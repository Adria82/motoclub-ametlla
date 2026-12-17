// Rutes de la web pública.
//
// Totes són filles d'una ruta pare amb la maquetació pública (capçalera,
// navegació i peu). Les àrees de socis i de gestió en queden fora.
import type { RouteRecordRaw } from 'vue-router'

/** Pàgina provisional de les seccions que encara no estan fetes. */
const PaginaEnConstruccion = () => import('./paginas/PaginaEnConstruccion.vue')

export const rutasPublica: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('./componentes/MaquetacionPublica.vue'),
    meta: { maquetacionPropia: true },
    children: [
      {
        path: '',
        name: 'inicio',
        component: () => import('./paginas/PaginaInicio.vue'),
        meta: { claveTitulo: 'publica.titulo' },
      },
      {
        // La substituirà la pàgina de la història del club.
        path: 'historia',
        name: 'historia',
        component: PaginaEnConstruccion,
        meta: { claveTitulo: 'publica.historia.titulo' },
      },
      {
        path: 'actividades',
        name: 'actividades',
        component: PaginaEnConstruccion,
        meta: { claveTitulo: 'publica.actividades.titulo' },
      },
      {
        path: 'hazte-socio',
        name: 'hazte-socio',
        component: PaginaEnConstruccion,
        meta: { claveTitulo: 'publica.hazteSocio.titulo' },
      },
      {
        path: 'actualidad',
        name: 'actualidad',
        component: PaginaEnConstruccion,
        meta: { claveTitulo: 'publica.actualidad.titulo' },
      },
      {
        // Invitació a aportar records històrics (enllaçada des de la pàgina
        // d'inici; no és a la navegació principal). El formulari arribarà en
        // un issue posterior.
        path: 'comparte-recuerdos',
        name: 'comparte-recuerdos',
        component: PaginaEnConstruccion,
        meta: { claveTitulo: 'publica.compartirRecuerdos.titulo' },
      },
      {
        // Ruta de reserva per a les adreces que no existeixen, també amb la
        // maquetació pública. Vue Router ordena les rutes per especificitat:
        // aquesta és la menys específica de totes i només casa si no ho fa
        // cap altra (també les de socis i gestió).
        path: ':ruta(.*)*',
        name: 'no-encontrada',
        component: () => import('./paginas/PaginaNoEncontrada.vue'),
        meta: { claveTitulo: 'noEncontrada.titulo' },
      },
    ],
  },
]
