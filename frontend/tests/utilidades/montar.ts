// Utilitats per muntar components als tests amb els mateixos connectors que
// l'aplicació (vue-i18n, Vuetify i l'enrutador en memòria) i els mateixos
// serveis proveïts (el repositori de l'arxiu històric).
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { onTestFinished, vi } from 'vitest'
import type { Component } from 'vue'
import { createMemoryHistory, type Router } from 'vue-router'

import App from '@/App.vue'
import { crearRepositorioDemo } from '@/areas/publica/patrimonio/demo/repositorioDemo'
import { CLAVE_REPOSITORIO_PATRIMONIO } from '@/areas/publica/patrimonio/inyeccion'
import type { RepositorioPatrimonio } from '@/areas/publica/patrimonio/repositorio'
import { crearI18n } from '@/compartido/i18n'
import type { NombreTema } from '@/compartido/tema/temas'
import { crearVuetify } from '@/plugins/vuetify'
import { crearEnrutador } from '@/router'

/**
 * Crea una instància de vue-i18n que fa fallar el test si es demana una clau
 * de traducció inexistent.
 */
export function crearI18nEstricto() {
  return crearI18n({
    alFaltarClave: (clave, idioma) => {
      throw new Error(`Falta la clau de traducció "${clave}" (idioma "${idioma}")`)
    },
  })
}

/** Opcions de `montarConConectores`. */
export interface OpcionesMontaje {
  /** Tema global inicial de Vuetify (per defecte, el de l'aplicació). */
  temaInicial?: NombreTema
  /** Props del component. */
  props?: Record<string, unknown>
  /** Contingut de la ranura per defecte (HTML). */
  ranura?: string
  /**
   * Repositori de l'arxiu històric (per defecte, un de demostració nou, com a
   * `main.ts`). Els tests de les pàgines hi poden passar un de fals
   * (`tests/utilidades/patrimonio.ts`).
   */
  repositorioPatrimonio?: RepositorioPatrimonio
}

/** Serveis que `main.ts` proveeix a l'aplicació, per a `global.provide`. */
function serviciosProveidos(opciones: Pick<OpcionesMontaje, 'repositorioPatrimonio'>) {
  return {
    [CLAVE_REPOSITORIO_PATRIMONIO]: opciones.repositorioPatrimonio ?? crearRepositorioDemo(),
  }
}

/**
 * Crea un enrutador en memòria que comença a `rutaInicial`. En instal·lar-lo,
 * l'enrutador hi navega (com a l'aplicació real, des de `START_LOCATION`) i
 * carrega a demanda els seus components. El test espera que
 * acabi abans de tancar-se: si no, la càrrega continuaria quan l'entorn de
 * proves ja no existeix (`EnvironmentTeardownError`).
 */
function crearEnrutadorDePrueba(rutaInicial = '/'): Router {
  const historial = createMemoryHistory()
  historial.replace(rutaInicial)
  const enrutador = crearEnrutador(historial)
  // La promesa es crea abans d'instal·lar l'enrutador: si es demanés en
  // acabar el test, després de desmuntar l'aplicació, no es resoldria mai
  // (en desmuntar-se, l'enrutador torna a l'estat inicial).
  const listo = enrutador.isReady().catch(() => undefined)
  // jsdom no implementa `window.scrollTo`, que fa servir el `scrollBehavior`
  // de l'enrutador: se simula perquè no s'hi queixi.
  const desplazamiento = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  onTestFinished(async () => {
    await listo
    // El desplaçament s'aplica després que l'enrutador estigui llest.
    await flushPromises()
    desplazamiento.mockRestore()
  })
  return enrutador
}

/** Munta un component amb tots els connectors de l'aplicació. */
export function montarConConectores(componente: Component, opciones: OpcionesMontaje = {}) {
  const i18n = crearI18nEstricto()
  return mount(componente, {
    props: opciones.props,
    slots: opciones.ranura === undefined ? undefined : { default: opciones.ranura },
    global: {
      plugins: [i18n, crearVuetify(i18n, opciones.temaInicial), crearEnrutadorDePrueba()],
      provide: serviciosProveidos(opciones),
    },
  })
}

/** Aplicació muntada per `montarAplicacion`. */
export interface AplicacionMontada {
  envoltorio: VueWrapper
  enrutador: Router
}

/**
 * Munta l'aplicació sencera (`App.vue`) a la ruta indicada i espera que la
 * pàgina inicial s'hagi pintat, com en carregar la pàgina al navegador. Es
 * munta dins del document perquè el focus funcioni, i es desmunta en acabar
 * el test. `temaInicial` fa el paper de la preferència desada que llegeix
 * `main.ts` (per defecte, el tema de l'aplicació). `repositorioPatrimonio` fa
 * el paper del repositori que proveeix `main.ts` (per defecte, el de
 * demostració).
 */
export async function montarAplicacion(
  rutaInicial = '/',
  opciones: Pick<OpcionesMontaje, 'temaInicial' | 'repositorioPatrimonio'> = {},
): Promise<AplicacionMontada> {
  // jsdom no implementa `scrollIntoView` (enllaç de salt): se simula.
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => undefined
    onTestFinished(() => {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    })
  }
  const i18n = crearI18nEstricto()
  const enrutador = crearEnrutadorDePrueba(rutaInicial)
  const contenedor = document.createElement('div')
  document.body.appendChild(contenedor)
  const envoltorio = mount(App, {
    attachTo: contenedor,
    global: {
      plugins: [i18n, crearVuetify(i18n, opciones.temaInicial), enrutador],
      provide: serviciosProveidos(opciones),
    },
  })
  onTestFinished(() => {
    envoltorio.unmount()
    contenedor.remove()
  })
  await enrutador.isReady()
  await flushPromises()
  return { envoltorio, enrutador }
}

/**
 * Navega amb l'enrutador i espera que la pàgina nova s'hagi pintat i que les
 * ajudes d'accessibilitat (focus i anunci) hagin acabat.
 */
export async function navegar(enrutador: Router, ruta: string): Promise<void> {
  await enrutador.push(ruta)
  await flushPromises()
}
