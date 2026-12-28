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
//
// Rutes amb títol dinàmic (`meta.tituloDinamico`, p. ex. la fitxa d'un
// esdeveniment): el títol depèn de dades que la pàgina carrega després de
// navegar. En aquestes rutes, l'anunci i el focus s'ajornen fins que la
// pàgina té el títol i el notifica (`usarTituloPagina`, a `tituloPagina.ts`).
// Mentrestant, la pestanya mostra el títol genèric de `meta.claveTitulo`.
import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { START_LOCATION, useRouter, type RouteLocationNormalized, type Router } from 'vue-router'

/** `id` de l'element `main` (destí de l'enllaç de salt i del focus). */
export const ID_CONTENIDO_PRINCIPAL = 'contenido-principal'

/** Clau del títol de les rutes que no en declaren cap (el nom de l'aplicació). */
export const CLAVE_TITULO_POR_DEFECTO = 'aplicacion.nombre'

/**
 * Clau de traducció del títol d'una ruta: la de `meta.claveTitulo` o, si no
 * en té, el nom de l'aplicació. És l'única font del títol de la pàgina per a
 * la pestanya del navegador, l'anunci en navegar i les pàgines que el
 * mostren, excepte a les rutes amb `meta.tituloDinamico`, on només és el
 * títol genèric mentre la pàgina no notifica el seu (`usarTituloPagina`).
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
 * el decideix el `scrollBehavior` de l'enrutador (p. ex. la marca d'un any de
 * la cronologia, en seguir l'enllaç del seu ancoratge).
 */
export function enfocarSinDesplazar(elemento: HTMLElement): void {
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
 * Títol de la pestanya del navegador: "<títol> · <nom de l'aplicació>", o
 * només el nom de l'aplicació si el títol és el mateix nom.
 */
export function componerTituloDocumento(titulo: string, nombreAplicacion: string): string {
  return titulo === nombreAplicacion ? nombreAplicacion : `${titulo} · ${nombreAplicacion}`
}

/**
 * Estat de les rutes amb títol dinàmic d'una aplicació. N'hi ha un per
 * enrutador (cada aplicació, i cada test, en té el seu).
 */
export interface EstadoTituloDinamico {
  /**
   * Número de la navegació vigent: augmenta a cada canvi de pàgina
   * (`esCambioDePagina`), tingui o no títol dinàmic la ruta de destinació.
   * Identifica cada navegació, encara que torni a un camí ja visitat
   * (A → B → A), i permet ignorar les notificacions d'una navegació anterior.
   * A la càrrega inicial és 0.
   */
  navegacion: number
  /**
   * Número de l'última navegació a una ruta amb títol dinàmic que encara
   * s'ha d'anunciar, o `null` si no n'hi ha cap (càrrega inicial, ruta sense
   * títol dinàmic o anunci ja fet).
   */
  navegacionPendiente: number | null
  /**
   * Anuncia una pàgina amb el títol indicat i enfoca el seu `h1`. El
   * registra `usarNavegacionAccesible`; `null` si no està muntat.
   */
  anunciar: ((titulo: string) => Promise<void>) | null
}

const ESTADOS_TITULO_DINAMICO = new WeakMap<Router, EstadoTituloDinamico>()

/** Estat de les rutes amb títol dinàmic de l'aplicació d'un enrutador. */
export function estadoTituloDinamico(enrutador: Router): EstadoTituloDinamico {
  let estado = ESTADOS_TITULO_DINAMICO.get(enrutador)
  if (estado === undefined) {
    estado = { navegacion: 0, navegacionPendiente: null, anunciar: null }
    ESTADOS_TITULO_DINAMICO.set(enrutador, estado)
  }
  return estado
}

/**
 * Registra el focus i l'anunci en canviar de pàgina. Retorna el text de la
 * regió `aria-live`. S'ha de cridar des del `setup` d'un sol component que
 * estigui sempre muntat (`NavegacionAccesible`, a `App.vue`).
 *
 * A cada canvi de pàgina, augmenta el número de navegació de l'estat del
 * títol dinàmic. Si la ruta de destinació té `meta.tituloDinamico`, no anuncia
 * ni enfoca res: desa la navegació com a pendent, i ho fa la pàgina quan
 * notifica el títol (`usarTituloPagina`).
 */
export function usarNavegacionAccesible(): { anuncio: Ref<string> } {
  const enrutador = useRouter()
  const { t } = useI18n()
  const anuncio = ref('')
  const estado = estadoTituloDinamico(enrutador)

  async function anunciarPagina(titulo: string): Promise<void> {
    // Es buida primer perquè el lector de pantalla torni a anunciar el text
    // encara que coincideixi amb l'anterior.
    anuncio.value = ''
    // Espera que la pàgina nova s'hagi pintat.
    await nextTick()
    anuncio.value = t('comun.navegacion.paginaCargada', { titulo })
    enfocarTituloPrincipal()
  }

  estado.anunciar = anunciarPagina

  const quitarGancho = enrutador.afterEach(async (destino, origen, fallo) => {
    if (fallo || !esCambioDePagina(destino, origen)) {
      return
    }
    // Abans de cap `await`: la pàgina nova encara no s'ha muntat (ni ha
    // rebut el slug nou), i les notificacions que prepari ja seran d'aquesta
    // navegació.
    estado.navegacion += 1
    if (destino.meta.tituloDinamico) {
      // L'anunci anterior ja no correspon a la pàgina visible.
      anuncio.value = ''
      estado.navegacionPendiente = estado.navegacion
      return
    }
    estado.navegacionPendiente = null
    await anunciarPagina(t(claveTituloDeRuta(destino)))
  })

  onBeforeUnmount(() => {
    quitarGancho()
    if (estado.anunciar === anunciarPagina) {
      estado.anunciar = null
    }
  })

  return { anuncio }
}
