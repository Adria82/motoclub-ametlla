// Textos de la interfície en català, l'idioma per defecte de la plataforma.
// Cada idioma nou ha de tenir les mateixes claus (vegeu `EsquemaMensajes`).
export default {
  aplicacion: {
    nombre: "Moto Club l'Ametlla",
  },
  publica: {
    titulo: 'Inici',
  },
  socios: {
    titulo: 'Àrea de socis',
  },
  gestion: {
    titulo: 'Gestió interna',
    salud: {
      titulo: 'Estat del sistema',
      mensaje: {
        comprobando: "Comprovant l'estat del sistema…",
        correcto: "Correcte: l'aplicació i la base de dades funcionen.",
        degradado: 'Degradat: la base de dades no respon.',
        sinConexion: 'Sense connexió amb el backend.',
      },
      aplicacion: 'Aplicació',
      baseDatos: 'Base de dades',
      valor: {
        comprobando: 'Comprovant…',
        correcto: 'Correcte',
        degradado: 'Degradat',
        noResponde: 'No respon',
        desconocido: 'Desconegut',
      },
      volverAComprobar: 'Torna a comprovar',
    },
  },
  noEncontrada: {
    titulo: 'Pàgina no trobada',
    descripcion: "L'adreça que has demanat no existeix.",
    volverInicio: "Torna a l'inici",
  },
}
