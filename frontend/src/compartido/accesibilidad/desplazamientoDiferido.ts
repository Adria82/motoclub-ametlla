// Desplaçament diferit de les pàgines que pinten el contingut amb dades
// asíncrones (`meta.desplazamientoDiferido`, p. ex. la cronologia).
//
// En tornar enrere a una pàgina així, o en obrir-la amb un ancoratge
// (`#anio-1984`), l'enrutador desplaça la finestra just després de muntar-la,
// quan el contingut encara no hi és: la posició desada no es pot recuperar
// (la pàgina encara és curta) i l'element de l'ancoratge no existeix. A les
// rutes amb `meta.desplazamientoDiferido`, el `scrollBehavior` de l'enrutador
// (`router/index.ts`) espera que la pàgina avisi que el contingut ja s'ha
// pintat, amb un temps màxim (`TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO`): si
// l'avís no arriba (una càrrega molt lenta), es desplaça igualment.
//
// Ús, al `setup` de la pàgina:
//
//   const { prepararAviso } = usarDesplazamientoDiferido()
//
//   async function cargar() {
//     // En començar la càrrega, abans de cap `await`.
//     const avisar = prepararAviso()
//     const resultado = await repositorio.listar…()
//     …
//     await nextTick() // el contingut ja és al DOM
//     avisar()
//   }
//
// Cada navegació (cada `RouteLocation` de destinació, encara que el camí
// coincideixi amb el d'una altra) espera el seu avís. Un avís s'ignora si la
// pàgina ja s'ha desmuntat o si correspon a una navegació que ja no és la
// vigent (l'enrutador tampoc no desplaça per a una navegació antiga). Si una
// navegació no canvia el contingut (p. ex. només l'ancoratge), la pàgina
// n'avisa de seguida. L'estat és per enrutador (cada aplicació, i cada test,
// en té el seu), com el del títol dinàmic (`tituloPagina.ts`).
import { onBeforeUnmount } from 'vue'
import { useRouter, type RouteLocationNormalized, type Router } from 'vue-router'

/**
 * Temps màxim (ms) que el `scrollBehavior` espera l'avís de la pàgina abans
 * de desplaçar-se igualment.
 */
export const TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO = 1500

/** Espera en curs del `scrollBehavior` d'una navegació. */
interface EsperaDesplazamiento {
  destino: RouteLocationNormalized
  terminar: () => void
}

/** Estat del desplaçament diferit d'una aplicació (un per enrutador). */
interface EstadoDesplazamientoDiferido {
  /** Última navegació que la pàgina ha avisat que té el contingut pintat. */
  lista: RouteLocationNormalized | null
  /** Espera en curs, si n'hi ha. */
  espera: EsperaDesplazamiento | null
}

const ESTADOS = new WeakMap<Router, EstadoDesplazamientoDiferido>()

function estadoDe(enrutador: Router): EstadoDesplazamientoDiferido {
  let estado = ESTADOS.get(enrutador)
  if (estado === undefined) {
    estado = { lista: null, espera: null }
    ESTADOS.set(enrutador, estado)
  }
  return estado
}

/**
 * Acaba l'espera en curs, si n'hi ha (p. ex. perquè una navegació nova l'ha
 * deixada enrere). L'enrutador no desplaça per a una navegació que ja no és
 * la vigent.
 */
export function cancelarEsperaDesplazamiento(enrutador: Router): void {
  estadoDe(enrutador).espera?.terminar()
}

/**
 * Promesa que es resol quan la pàgina avisa que el contingut de la navegació
 * `destino` ja s'ha pintat, o quan passa el temps màxim. Si ja n'havia avisat
 * (la pàgina ha estat més ràpida que l'enrutador), es resol de seguida.
 */
export function esperarPaginaLista(
  enrutador: Router,
  destino: RouteLocationNormalized,
  tiempoMaximo = TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO,
): Promise<void> {
  const estado = estadoDe(enrutador)
  cancelarEsperaDesplazamiento(enrutador)
  if (estado.lista === destino) {
    return Promise.resolve()
  }
  return new Promise<void>((resolver) => {
    const temporizador = setTimeout(terminar, tiempoMaximo)
    const espera: EsperaDesplazamiento = { destino, terminar }
    function terminar() {
      clearTimeout(temporizador)
      if (estado.espera === espera) {
        estado.espera = null
      }
      resolver()
    }
    estado.espera = espera
  })
}

/** Registra que el contingut de la navegació `ruta` ja s'ha pintat. */
function avisarPaginaLista(enrutador: Router, ruta: RouteLocationNormalized): void {
  const estado = estadoDe(enrutador)
  estado.lista = ruta
  if (estado.espera?.destino === ruta) {
    estado.espera.terminar()
  }
}

/**
 * Avís de contingut pintat d'una pàgina amb desplaçament diferit. S'ha de
 * cridar dins del `setup` de la pàgina.
 */
export function usarDesplazamientoDiferido(): { prepararAviso: () => () => void } {
  const enrutador = useRouter()
  let montado = true

  onBeforeUnmount(() => {
    montado = false
  })

  /**
   * Associa un avís a la navegació vigent. S'ha de cridar en començar a
   * preparar el contingut d'aquesta navegació, abans de cap `await`.
   */
  function prepararAviso(): () => void {
    const ruta = enrutador.currentRoute.value
    return () => {
      if (!montado || enrutador.currentRoute.value !== ruta) {
        return
      }
      avisarPaginaLista(enrutador, ruta)
    }
  }

  return { prepararAviso }
}
