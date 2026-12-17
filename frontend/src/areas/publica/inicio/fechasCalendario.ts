// Format de les dates de calendari (activitats i notícies) segons l'idioma.
//
// Les dates arriben en format ISO (`AAAA-MM-DD`) i representen un dia, sense
// hora: es tracten en UTC perquè la zona horària del navegador no les mogui
// al dia anterior.

/** Parts d'una data per a la insígnia de calendari i el text complet. */
export interface PartesFechaCalendario {
  /** Dia de la setmana abreujat (p. ex. "dg."). */
  diaSemana: string
  /** Dia del mes (p. ex. "14"). */
  dia: string
  /** Mes abreujat (p. ex. "març"). */
  mes: string
  /** Data completa per als lectors de pantalla (p. ex. "diumenge, 14 de març del 2027"). */
  completa: string
}

/** Converteix una data ISO (`AAAA-MM-DD`) en una `Date` a les 00:00 UTC. */
function fechaUtc(iso: string): Date {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (coincidencia === null) {
    throw new Error(`Data de calendari no vàlida: "${iso}" (cal AAAA-MM-DD)`)
  }
  const [, anio, mes, dia] = coincidencia.map(Number)
  return new Date(Date.UTC(anio!, mes! - 1, dia!))
}

function formatear(idioma: string, fecha: Date, opciones: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(idioma, { ...opciones, timeZone: 'UTC' }).format(fecha)
}

/** Parts formatades d'una data ISO en l'idioma indicat. */
export function partesFechaCalendario(iso: string, idioma: string): PartesFechaCalendario {
  const fecha = fechaUtc(iso)
  return {
    diaSemana: formatear(idioma, fecha, { weekday: 'short' }),
    dia: formatear(idioma, fecha, { day: 'numeric' }),
    mes: formatear(idioma, fecha, { month: 'short' }),
    completa: formatear(idioma, fecha, { dateStyle: 'full' }),
  }
}
