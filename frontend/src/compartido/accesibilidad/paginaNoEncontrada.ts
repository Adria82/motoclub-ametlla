// Estat compartit «pàgina no trobada» de la navegació vigent.
//
// Una pàgina de detall per slug (la fitxa d'un esdeveniment, una col·lecció…)
// mostra la pàgina no trobada dins de la seva pròpia ruta, sense canviar
// l'adreça, quan el slug no és vàlid o no existeix. Per a l'enrutador, però,
// la ruta continua sent la de la pàgina de detall: la capçalera marcaria la
// secció que té al davant (p. ex. «La nostra història» a
// `/historia/no-existeix`). La pàgina ho declara amb aquest mòdul, i la
// capçalera ho consulta (`usarEsPaginaNoEncontrada`).
//
// Ús, al `setup` de la pàgina:
//
//   const { prepararMarca } = usarMarcaPaginaNoEncontrada()
//
//   async function cargar() {
//     // En començar la càrrega, abans de cap `await`.
//     const marcarNoEncontrada = prepararMarca()
//     const resultado = await repositorio.obtener…()
//     if (resultado.tipo === 'noEncontrado') marcarNoEncontrada()
//   }
//
// La marca és de la navegació (l'objecte de ruta) vigent en preparar-la, i
// només val mentre aquesta navegació és la vigent: en canviar de ruta (també
// a la mateixa adreça), la marca deixa de valer sola, sense haver-la
// d'esborrar. Una marca d'una navegació antiga, o d'una pàgina desmuntada,
// s'ignora. L'estat és per enrutador (cada aplicació, i cada test, en té el
// seu), com el del títol dinàmic (`tituloPagina.ts`) i el del desplaçament
// diferit (`desplazamientoDiferido.ts`).
import { computed, onBeforeUnmount, shallowRef, type ComputedRef, type ShallowRef } from 'vue'
import { useRouter, type RouteLocationNormalizedLoaded, type Router } from 'vue-router'

/** Navegació marcada com a «pàgina no trobada», per enrutador. */
const ESTADOS = new WeakMap<Router, ShallowRef<RouteLocationNormalizedLoaded | null>>()

function estadoDe(enrutador: Router): ShallowRef<RouteLocationNormalizedLoaded | null> {
  let estado = ESTADOS.get(enrutador)
  if (estado === undefined) {
    estado = shallowRef(null)
    ESTADOS.set(enrutador, estado)
  }
  return estado
}

/**
 * Indica si la pàgina de la navegació vigent de l'enrutador mostra la pàgina
 * no trobada dins de la seva ruta.
 */
export function esPaginaNoEncontrada(enrutador: Router): boolean {
  return estadoDe(enrutador).value === enrutador.currentRoute.value
}

/**
 * Valor reactiu: la pàgina vigent mostra la pàgina no trobada dins de la seva
 * ruta. S'ha de cridar dins del `setup` d'un component (p. ex. la capçalera).
 */
export function usarEsPaginaNoEncontrada(): ComputedRef<boolean> {
  const enrutador = useRouter()
  return computed(() => esPaginaNoEncontrada(enrutador))
}

/**
 * Marca de «pàgina no trobada» d'una pàgina de detall. S'ha de cridar dins
 * del `setup` de la pàgina.
 */
export function usarMarcaPaginaNoEncontrada(): { prepararMarca: () => () => void } {
  const enrutador = useRouter()
  let montado = true

  onBeforeUnmount(() => {
    montado = false
  })

  /**
   * Associa una marca a la navegació vigent. S'ha de cridar en començar a
   * preparar el contingut d'aquesta navegació, abans de cap `await`. La funció
   * retornada marca la navegació com a «pàgina no trobada».
   */
  function prepararMarca(): () => void {
    const ruta = enrutador.currentRoute.value
    return () => {
      if (!montado || enrutador.currentRoute.value !== ruta) {
        return
      }
      estadoDe(enrutador).value = ruta
    }
  }

  return { prepararMarca }
}
