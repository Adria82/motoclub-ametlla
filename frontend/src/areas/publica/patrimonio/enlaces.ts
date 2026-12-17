// Adreces de les pàgines de l'arxiu històric.
//
// Són l'únic lloc on es construeixen: les pàgines i els components no escriuen
// mai `/historia/…` a mà. La ruta de la fitxa encara no està registrada (issue
// #23): fins llavors, l'enllaç porta a la pàgina no trobada.

/** Adreça de la fitxa d'un esdeveniment (`/historia/<slug>`), amb el slug codificat. */
export function rutaFichaAcontecimiento(slug: string): string {
  return `/historia/${encodeURIComponent(slug)}`
}
