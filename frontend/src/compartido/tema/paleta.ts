// Paleta base de la identitat Heritage Racing + Carbonet.
//
// És l'ÚNIC lloc del frontend on s'escriuen colors literals (juntament amb
// els recursos SVG de `recursos/`). Els temes (`temas.ts`) els combinen en
// tokens amb nom; els components fan servir sempre aquests tokens, mai
// aquests valors directament (ho comprova `tests/compartido/tema/`).

/** Colors base, en hexadecimal `#RRGGBB`. */
export const PALETA = {
  // --- Colors del logotip validat (`docs/projecte/img/logo.svg`) ---------
  // Es copien tal com són al SVG. No s'hi afegeix cap altre color de marca.

  /** Vermell del logotip. També és el "vermell de competició". */
  rojoLogo: '#C8102E',
  /** Blau del logotip. Sobre fons fosc no té contrast: només com a fons. */
  azulLogo: '#012169',
  /** Crema del logotip. Text sobre vermell i blau del logotip. */
  cremaLogo: '#FFF4D9',

  // --- Carbonet: fons foscos ----------------------------------------------

  /** Negre carbó: fons principal del tema fosc. */
  negroCarbon: '#161514',
  /**
   * Negre profund: més fosc que el negre carbó. Només per a la vinyeta del
   * tema fosc (`vineta-carbon`), que enfosqueix les vores de la portada.
   */
  negroProfundo: '#0A0908',
  /** Gris grafit: superfícies (targetes, panells) sobre el negre carbó. */
  grisGrafito: '#24221F',
  /** Grafit clar: superfícies elevades i camps sobre el gris grafit. */
  grafitoClaro: '#34312D',

  // --- Paper: fons clars --------------------------------------------------

  /** Blanc trencat: fons del paper i text principal sobre fons fosc. */
  blancoRoto: '#F5F0E6',
  /** Paper clar: superfícies (targetes) sobre el blanc trencat. */
  papelClaro: '#FBF8F1',
  /** Beix envellit: paper antic, superfícies secundàries del tema clar. */
  beigeEnvejecido: '#EDE3CF',
  /** Tinta sèpia: només per a la textura de paper (taques i fibres). */
  tintaSepia: '#5B4A32',

  // --- Derivats per complir el contrast AA --------------------------------

  /**
   * Vermell per a text sobre fons fosc. El vermell del logotip només hi
   * arriba a ~3:1, per sota de l'AA; aquest n'és una variant clara i viva
   * (4,67:1 sobre el negre carbó amb la textura de carbonet al màxim).
   */
  rojoClaro: '#FF5C5C',
  /** Vermell fosc: variant fosca del vermell del logotip (estat d'error al paper). */
  rojoOscuro: '#A50E26',

  // --- Colors semàntics ---------------------------------------------------
  // Una variant clara per al tema fosc i una de fosca per al tema clar, de
  // manera que totes dues serveixen com a text i com a fons (amb el seu
  // `on-*`) amb contrast AA.

  verdeClaro: '#7CC47F',
  verdeOscuro: '#2E6B30',
  azulInfoClaro: '#8AB4F8',
  azulInfoOscuro: '#1F4E9A',
  ambarClaro: '#E8B04A',
  ambarOscuro: '#8A5A00',
} as const
