// Rutes de la web pública.
//
// Totes són filles d'una ruta pare amb la maquetació pública (capçalera,
// navegació i peu). Les àrees de socis i de gestió en queden fora.
import type { RouteRecordRaw } from 'vue-router'

import { RUTA_CRONOLOGIA, RUTA_NO_ENCONTRADA } from './nombresRutas'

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
        // Cronologia de l'arxiu. L'adreça porta la dècada, els filtres i
        // l'ancoratge, i es construeix amb `rutaCronologia`
        // (`patrimonio/enlaces.ts`). El contingut arriba del repositori: el
        // desplaçament (tornar enrere, ancoratge) espera que la pàgina l'hagi
        // pintat (`desplazamientoDiferido`), i en canviar de dècada o de filtre
        // la finestra no es mou (`conservarDesplazamientoEnConsulta`).
        path: 'historia',
        name: RUTA_CRONOLOGIA,
        component: () => import('./paginas/PaginaCronologia.vue'),
        meta: {
          claveTitulo: 'publica.historia.titulo',
          desplazamientoDiferido: true,
          conservarDesplazamientoEnConsulta: true,
        },
      },
      {
        // Fitxa d'un esdeveniment de l'arxiu. L'adreça es construeix amb
        // `rutaFichaAcontecimiento` (`patrimonio/enlaces.ts`) i el slug arriba
        // a la pàgina com a prop. El títol és el de l'esdeveniment
        // (`tituloDinamico`): mentre carrega, el genèric.
        //
        // `colecciones` és un segment reservat (`SEGMENTOS_RESERVADOS_HISTORIA`):
        // l'issue #25 hi ha de declarar `historia/colecciones` (i
        // `historia/colecciones/:slug`), rutes estàtiques més específiques que
        // aquesta, que Vue Router prova abans.
        path: 'historia/:slug',
        name: 'ficha-acontecimiento',
        component: () => import('./paginas/PaginaFichaAcontecimiento.vue'),
        props: true,
        meta: { claveTitulo: 'publica.fichaAcontecimiento.titulo', tituloDinamico: true },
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
        name: RUTA_NO_ENCONTRADA,
        component: () => import('./paginas/PaginaNoEncontrada.vue'),
        meta: { claveTitulo: 'noEncontrada.titulo' },
      },
    ],
  },
]
