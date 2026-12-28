// Títol de les pàgines amb títol dinàmic (`meta.tituloDinamico`).
//
// Algunes pàgines (la fitxa d'un esdeveniment, una col·lecció…) no saben el
// seu títol fins que no han carregat les dades. A les seves rutes,
// `usarNavegacionAccesible` no anuncia ni enfoca res en navegar-hi: ho fa la
// pàgina quan notifica el títol.
//
// Ús, al `setup` de la pàgina:
//
//   const { prepararNotificacion } = usarTituloPagina()
//
//   async function cargar() {
//     // En començar la càrrega, abans de cap `await`.
//     const notificar = prepararNotificacion()
//     const resultado = await repositorio.obtener…()
//     …
//     notificar(titulo) // un cop el títol ja és a l'estat de la pàgina
//   }
//
// La notificació:
//
// - posa el títol a la pestanya ("<títol> · <nom de l'aplicació>");
// - si s'ha arribat a la pàgina navegant (no a la càrrega inicial), anuncia
//   "Pàgina carregada: <títol>" i enfoca l'`h1`, només una vegada per
//   navegació (una segona notificació de la mateixa navegació, p. ex. després
//   de reintentar, només canvia el títol de la pestanya);
// - s'ignora si ja no correspon a la pàgina visible: si hi ha hagut un canvi
//   de pàgina des de `prepararNotificacion()` (p. ex. d'una fitxa a una altra
//   amb el mateix component, o d'A a B i tornar a A: la navegació és una
//   altra encara que el camí coincideixi) o si el component ja s'ha
//   desmuntat. Les navegacions les numera `usarNavegacionAccesible`
//   (`EstadoTituloDinamico.navegacion`, a `navegacion.ts`).
import { onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import {
  CLAVE_TITULO_POR_DEFECTO,
  componerTituloDocumento,
  estadoTituloDinamico,
} from './navegacion'

/** Notifica el títol de la pàgina (vegeu `usarTituloPagina`). */
export type NotificarTituloPagina = (titulo: string) => void

/**
 * Notificació del títol d'una pàgina amb títol dinàmic. S'ha de cridar dins
 * del `setup` de la pàgina.
 */
export function usarTituloPagina(): { prepararNotificacion: () => NotificarTituloPagina } {
  const enrutador = useRouter()
  const { t } = useI18n()
  let montado = true

  onBeforeUnmount(() => {
    montado = false
  })

  /**
   * Associa una notificació a la navegació vigent. S'ha de cridar en començar
   * la càrrega, abans de cap `await`.
   */
  function prepararNotificacion(): NotificarTituloPagina {
    const estado = estadoTituloDinamico(enrutador)
    const navegacion = estado.navegacion
    return (titulo) => {
      if (!montado || estado.navegacion !== navegacion) {
        return
      }
      document.title = componerTituloDocumento(titulo, t(CLAVE_TITULO_POR_DEFECTO))
      if (estado.navegacionPendiente === navegacion) {
        estado.navegacionPendiente = null
        void estado.anunciar?.(titulo)
      }
    }
  }

  return { prepararNotificacion }
}
