// Icones de l'aplicació (Material Design Icons, paquet `@mdi/js`).
//
// Cada icona és el traç SVG (`path`) d'una icona MDI; s'empaqueta amb
// l'aplicació i només s'hi inclouen les que s'importen aquí (cap CDN ni cap
// tipus de lletra d'icones). Es fan servir amb `<v-icon :icon="ICONOS.moto" />`
// o amb les props `prepend-icon`/`append-icon` dels components de Vuetify.
//
// Les icones internes de Vuetify (tancar, desplegable, casella…) les dona el
// joc `mdi-svg` registrat a `plugins/vuetify.ts`.
//
// Per afegir-ne una: importa-la de `@mdi/js` i dona-li un nom en castellà
// segons el seu ús, no segons el dibuix.
import {
  mdiAccountGroup,
  mdiAccountPlus,
  mdiArchive,
  mdiBookOpenPageVariant,
  mdiCalendarMonth,
  mdiCardAccountDetails,
  mdiCheck,
  mdiCheckDecagramOutline,
  mdiChevronLeft,
  mdiChevronRight,
  mdiClose,
  mdiEmailOutline,
  mdiHelpCircleOutline,
  mdiImageMultiple,
  mdiMapMarker,
  mdiMenu,
  mdiMotorbike,
  mdiNewspaperVariantOutline,
  mdiPaletteOutline,
  mdiWeatherNight,
  mdiWeatherSunny,
} from '@mdi/js'

export const ICONOS = {
  /** Activitats i calendari. */
  actividades: mdiCalendarMonth,
  /** Arxiu històric. */
  archivo: mdiArchive,
  /** Material autèntic de l'arxiu (sempre amb el text de l'etiqueta). */
  autentico: mdiCheckDecagramOutline,
  /** Avançar o anar a un detall (enllaços "Veure més", element següent). */
  avanzar: mdiChevronRight,
  /** Carnet digital i àrea de socis. */
  carnet: mdiCardAccountDetails,
  /** Tancar un panell o un menú desplegat. */
  cerrar: mdiClose,
  /** Correu electrònic (contacte). */
  correo: mdiEmailOutline,
  /** Fer-se soci (alta d'un soci nou). */
  hazteSocio: mdiAccountPlus,
  /** Història del club. */
  historia: mdiBookOpenPageVariant,
  /** Lloc d'una activitat. */
  lugar: mdiMapMarker,
  /** Obrir el menú de navegació (mòbil). */
  menu: mdiMenu,
  /** Moto, motociclisme. */
  moto: mdiMotorbike,
  /** Notícies i actualitat. */
  noticias: mdiNewspaperVariantOutline,
  /** Recreació artística de l'arxiu (sempre amb el text de l'etiqueta). */
  recreacion: mdiPaletteOutline,
  /** Records i material històric que aporten els socis. */
  recuerdos: mdiImageMultiple,
  /** Retrocedir (element o esdeveniment anterior). */
  retroceder: mdiChevronLeft,
  /** Material de l'arxiu amb l'autenticitat sense verificar (amb el text de l'etiqueta). */
  sinVerificar: mdiHelpCircleOutline,
  /** Opció seleccionada (botó commutador premut; sempre amb el text del botó). */
  seleccionado: mdiCheck,
  /** Socis i famílies. */
  socios: mdiAccountGroup,
  /** Passar al tema clar (commutador de tema). */
  temaClaro: mdiWeatherSunny,
  /** Passar al tema fosc (commutador de tema). */
  temaOscuro: mdiWeatherNight,
} as const
