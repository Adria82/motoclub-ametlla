// Capçalera fixa a dalt de la finestra (`position: sticky`) i desplaçaments
// que no queden tapats (WCAG 2.4.11, focus no ocult).
//
// Una capçalera fixa tapa la part de dalt de la finestra. Perquè no tapi
// l'element enfocat ni el destí d'un ancoratge:
//
// - la capçalera publica la seva alçada a l'arrel del document, a la variable
//   CSS `--mc-alto-cabecera-fija` (`usarAltoCabeceraFija`), mentre està
//   muntada. Si en aquell moment no és fixa (p. ex. amb poca alçada de
//   finestra, on el CSS de la capçalera la deixa estàtica), hi publica 0;
// - `estilos.css` en fa el `scroll-padding-top` del document: el navegador
//   el respecta en portar a la vista l'element enfocat amb el teclat i amb
//   `scrollIntoView` (l'enllaç «Salta al contingut»);
// - el `scrollBehavior` de l'enrutador mou la finestra amb `window.scrollTo`,
//   que no el respecta: en anar a un ancoratge hi resta la mateixa alçada
//   (`desplazamientoCabeceraFija`).
//
// L'alçada es torna a mesurar quan la capçalera canvia de mida (ajust de línia,
// mida del text) i quan la finestra canvia de mida (pot passar a ser fixa o
// deixar de ser-ho). Sense capçalera fixa (àrees de socis i de gestió), la
// variable no hi és i el desplaçament és 0.
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/** Variable CSS de l'arrel amb l'alçada de la capçalera fixa (en px). */
export const VARIABLE_ALTO_CABECERA_FIJA = '--mc-alto-cabecera-fija'

/** Posicions en què l'element queda fix a la finestra en fer scroll. */
const POSICIONES_FIJAS = new Set(['sticky', 'fixed'])

/**
 * Alçada que la capçalera tapa ara a dalt de la finestra: la seva, arrodonida
 * cap amunt, si és fixa, i 0 si no ho és.
 */
export function altoCabeceraFija(cabecera: HTMLElement): number {
  if (!POSICIONES_FIJAS.has(getComputedStyle(cabecera).position)) {
    return 0
  }
  return Math.ceil(cabecera.getBoundingClientRect().height)
}

/**
 * Publica a l'arrel del document l'alçada de la capçalera fixa
 * (`VARIABLE_ALTO_CABECERA_FIJA`) mentre el component que la crida està
 * muntat, i la treu en desmuntar-se.
 */
export function usarAltoCabeceraFija(cabecera: Readonly<Ref<HTMLElement | null>>): void {
  let observador: ResizeObserver | null = null

  function actualizar() {
    const elemento = cabecera.value
    if (elemento === null) {
      return
    }
    document.documentElement.style.setProperty(
      VARIABLE_ALTO_CABECERA_FIJA,
      `${altoCabeceraFija(elemento)}px`,
    )
  }

  onMounted(() => {
    actualizar()
    window.addEventListener('resize', actualizar)
    // jsdom (tests) no té `ResizeObserver`.
    if (typeof ResizeObserver !== 'undefined' && cabecera.value !== null) {
      observador = new ResizeObserver(actualizar)
      observador.observe(cabecera.value)
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', actualizar)
    observador?.disconnect()
    document.documentElement.style.removeProperty(VARIABLE_ALTO_CABECERA_FIJA)
  })
}

/**
 * Alçada (px) que ha de deixar lliure a dalt un desplaçament programat (p. ex.
 * el de l'ancoratge de l'enrutador): la de la capçalera fixa, o 0 si no n'hi
 * ha cap.
 */
export function desplazamientoCabeceraFija(documento: Document = document): number {
  const valor = Number.parseFloat(
    documento.documentElement.style.getPropertyValue(VARIABLE_ALTO_CABECERA_FIJA),
  )
  return Number.isFinite(valor) && valor > 0 ? valor : 0
}
