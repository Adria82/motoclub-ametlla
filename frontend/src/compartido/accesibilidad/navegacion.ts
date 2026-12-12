// Accessibilitat de la navegació entre pàgines (comuna a les tres àrees).
//
// En una aplicació d'una sola pàgina, canviar de ruta no recarrega el
// document: el lector de pantalla no s'assabenta del canvi i el focus es
// queda a l'enllaç que s'ha activat (o desapareix amb ell). Per això, després
// de cada navegació (excepte la càrrega inicial):
//
// - el focus va al títol principal (`h1`) del contingut principal o, si la
//   pàgina no en té, al mateix contingut principal (`main`);
// - una regió `aria-live="polite"` anuncia el títol de la pàgina nova.
//
// L'enllaç "Salta al contingut" porta també al contingut principal.
import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { START_LOCATION, useRouter, type RouteLocationNormalized } from 'vue-router'

/** `id` de l'element `main` (destí de l'enllaç de salt i del focus). */
export const ID_CONTENIDO_PRINCIPAL = 'contenido-principal'

/** Clau del títol de les rutes que no en declaren cap (el nom de l'aplicació). */
export const CLAVE_TITULO_POR_DEFECTO = 'aplicacion.nombre'

/**
 * Clau de traducció del títol d'una ruta: la de `meta.claveTitulo` o, si no
 * en té, el nom de l'aplicació. És l'única font del títol de la pàgina per a
 * la pestanya del navegador, l'anunci en navegar i les pàgines que el
 * mostren.
 */
export function claveTituloDeRuta(ruta: Pick<RouteLocationNormalized, 'meta'>): string {
  return ruta.meta.claveTitulo ?? CLAVE_TITULO_POR_DEFECTO
}

/** Element del contingut principal, si és al document. */
export function obtenerContenidoPrincipal(documento: Document = document): HTMLElement | null {
  return documento.getElementById(ID_CONTENIDO_PRINCIPAL)
}

/**
 * Enfoca un element que no és interactiu sense fer-lo entrar a l'ordre de
 * tabulació (`tabindex="-1"`) i sense desplaçar la pàgina: el desplaçament
 * el decideix el `scrollBehavior` de l'enrutador.
 */
function enfocarSinDesplazar(elemento: HTMLElement): void {
  if (!elemento.hasAttribute('tabindex')) {
    elemento.setAttribute('tabindex', '-1')
  }
  elemento.focus({ preventScroll: true })
}

/**
 * Mou el focus al contingut principal (destí de l'enllaç de salt). Retorna
 * l'element enfocat (o `null` si no hi ha contingut principal).
 */
export function enfocarContenidoPrincipal(documento: Document = document): HTMLElement | null {
  const principal = obtenerContenidoPrincipal(documento)
  if (principal) {
    enfocarSinDesplazar(principal)
  }
  return principal
}

/**
 * Mou el focus al primer `h1` del contingut principal o, si no n'hi ha, al
 * contingut principal. Retorna l'element enfocat (o `null` si no hi ha
 * contingut principal).
 */
export function enfocarTituloPrincipal(documento: Document = document): HTMLElement | null {
  const principal = obtenerContenidoPrincipal(documento)
  if (!principal) {
    return null
  }
  const titulo = principal.querySelector<HTMLElement>('h1') ?? principal
  enfocarSinDesplazar(titulo)
  return titulo
}

/**
 * Indica si una navegació ha de moure el focus i anunciar-se: no a la
 * càrrega inicial, i tampoc si només canvia la consulta o l'ancoratge dins
 * de la mateixa pàgina.
 */
export function esCambioDePagina(
  destino: RouteLocationNormalized,
  origen: RouteLocationNormalized,
): boolean {
  return origen !== START_LOCATION && destino.path !== origen.path
}

/**
 * Registra el focus i l'anunci en canviar de pàgina. Retorna el text de la
 * regió `aria-live`. S'ha de cridar des del `setup` d'un sol component que
 * estigui sempre muntat (`NavegacionAccesible`, a `App.vue`).
 */
export function usarNavegacionAccesible(): { anuncio: Ref<string> } {
  const enrutador = useRouter()
  const { t } = useI18n()
  const anuncio = ref('')

  const quitarGancho = enrutador.afterEach(async (destino, origen, fallo) => {
    if (fallo || !esCambioDePagina(destino, origen)) {
      return
    }
    // Es buida primer perquè el lector de pantalla torni a anunciar el text
    // encara que coincideixi amb l'anterior.
    anuncio.value = ''
    // Espera que la pàgina nova s'hagi pintat.
    await nextTick()
    const titulo = t(claveTituloDeRuta(destino))
    anuncio.value = t('comun.navegacion.paginaCargada', { titulo })
    enfocarTituloPrincipal()
  })

  onBeforeUnmount(quitarGancho)

  return { anuncio }
}
