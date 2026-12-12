// Textos de la interfície en català, l'idioma per defecte de la plataforma.
// Cada idioma nou ha de tenir les mateixes claus (vegeu `EsquemaMensajes`).
export default {
  aplicacion: {
    nombre: "Moto Club l'Ametlla",
  },
  comun: {
    logotipo: {
      alternativo: "Logotip del Moto Club l'Ametlla",
    },
    tema: {
      temaClaro: 'Tema clar',
      temaOscuro: 'Tema fosc',
    },
    navegacion: {
      saltarAlContenido: 'Salta al contingut',
      paginaCargada: 'Pàgina carregada: {titulo}',
    },
  },
  publica: {
    titulo: 'Inici',
    historia: {
      titulo: 'La nostra història',
    },
    // Etiquetes de l'arxiu històric (`areas/publica/patrimonio/tipos.ts`).
    patrimonio: {
      tipoAcontecimiento: {
        competicion: 'Competició',
        actividadSocial: 'Activitat social',
        concentracion: 'Concentració',
        hito: 'Fita del club',
      },
      tipoMultimedia: {
        fotografia: 'Fotografia',
        cartel: 'Cartell',
        recortePrensa: 'Retall de premsa',
        documento: 'Document',
      },
      autenticidad: {
        autentico: 'Material autèntic',
        recreacion: 'Recreació artística',
        sinVerificar: 'Autenticitat sense verificar',
      },
      pendienteDocumentar: 'Pendent de documentar',
    },
    actividades: {
      titulo: 'Activitats',
    },
    hazteSocio: {
      titulo: 'Fes-te soci',
    },
    actualidad: {
      titulo: 'Actualitat',
    },
    enConstruccion: {
      mensaje: 'Aquesta secció està en construcció. Aviat hi trobaràs el contingut.',
      volverInicio: "Torna a l'inici",
    },
    cabecera: {
      enlaceInicio: "Moto Club l'Ametlla: pàgina d'inici",
      desde: 'Des de 1975',
      navegacionPrincipal: 'Navegació principal',
      menu: 'Menú',
      areaSocios: 'Àrea de socis',
      idioma: {
        abreviatura: 'CA',
        nombreAccesible: 'Idioma: català',
      },
    },
    pie: {
      club: "Moto Club l'Ametlla",
      lema: "Des de 1975 · L'Ametlla del Vallès",
      contacto: {
        titulo: 'Contacte',
        correo: 'Correu electrònic',
        // L'arrova s'escriu com a interpolació literal: sola, vue-i18n la
        // interpreta com un missatge enllaçat (`@:clau`).
        correoDemo: "[DEMO] contacte{'@'}example.org",
      },
      colaboradores: {
        titulo: 'Col·laboradors',
        nombreDemo: '[DEMO] Col·laborador {numero}',
      },
      avisoDemo:
        "[DEMO] Dades de demostració: el contacte i els col·laboradors d'aquest peu no són reals.",
    },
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
    estilo: {
      titulo: "Guia d'estil",
      introduccion:
        'Referència del tema visual Heritage Racing + Carbonet: colors, contrast, tipografies, icones, textures i components. Els valors surten dels tokens del tema.',
      preferencia: {
        titulo: 'Preferència de tema',
        descripcion:
          "El tema fosc (carbó) és el per defecte. El botó alterna entre el tema fosc i el clar (paper) a tota l'aplicació, i el navegador recorda la preferència.",
      },
      logotipo: {
        titulo: 'Logotip',
        descripcion:
          "Còpia exacta del logotip original validat. No es modifica mai: només se'n canvia la mida.",
      },
      colores: {
        titulo: 'Colors i contrast',
        descripcion:
          "Cada tema declara les parelles de text i fons permeses. Totes han d'arribar al contrast AA de les WCAG per a text normal (4,5:1). Qualsevol altra combinació no està permesa.",
        temas: {
          carbon: 'Tema carbó (fosc, per defecte)',
          papel: 'Tema paper (clar)',
        },
        tokens: 'Tokens de color',
        muestra: 'Aa',
        parejas: 'Parelles de text i fons',
        columnas: {
          ejemplo: 'Exemple',
          texto: 'Text',
          fondo: 'Fons',
          ratio: 'Ràtio',
          resultado: 'AA',
        },
        secundario: '{token} (secundari)',
        ratio: '{ratio}:1',
        cumple: 'Compleix',
        noCumple: 'No compleix',
      },
      tipografia: {
        titulo: 'Tipografia',
        encabezado: '{familia} · {nombre}',
        familias: {
          titular: 'Titulars',
          texto: 'Text',
          anotacion: 'Anotacions',
        },
        estilos: {
          titularCursiva: 'Negreta cursiva',
          titularSeminegrita: 'Seminegreta',
          textoNormal: 'Normal',
          textoCursiva: 'Cursiva',
          textoSeminegrita: 'Seminegreta',
          textoNegrita: 'Negreta',
          anotacion: 'Manuscrita',
        },
        muestraTitular: 'Col·lecció de cartells de curses',
        muestraTexto: "Jove xef, porti whisky amb quinze glaçons d'hidrogen, coi!",
        muestraAnotacion: 'Anotació feta a mà',
      },
      iconos: {
        titulo: 'Icones',
        descripcion:
          "Icones SVG empaquetades amb l'aplicació. Les pròpies són a ICONOS; les internes de Vuetify surten als components.",
        propios: "Icones de l'aplicació",
        internos: 'Icones internes de Vuetify',
        casilla: 'Casella de selecció',
        selector: 'Selector desplegable',
        opciones: {
          primera: 'Primera opció',
          segunda: 'Segona opció',
        },
        etiquetaTancable: 'Etiqueta que es pot tancar',
        campoBorrable: 'Camp amb botó per esborrar',
        valorCampo: 'Text per esborrar',
      },
      texturas: {
        titulo: 'Textures i vores',
        descripcion:
          'Textures molt subtils de paper envellit i de grafit, i vores esquinçades. A mòbil, les textures no es mostren.',
        papel: 'Secció de paper amb textura i vores esquinçades.',
        grafito: 'Secció de grafit amb textura i vores esquinçades, sobre paper.',
      },
      componentes: {
        titulo: 'Components',
        sobreCarbon: 'Sobre carbó',
        sobrePapel: 'Sobre paper',
        principal: 'Acció principal',
        secundaria: 'Acció secundària',
        terciaria: 'Acció de text',
        tarjetaTitulo: 'Targeta',
        tarjetaTexto:
          "[DEMO] Text de mostra d'una targeta. No correspon a cap activitat ni fet real del club.",
        campo: 'Camp de text',
        ayudaCampo: "Text d'ajuda del camp",
        etiqueta: 'Etiqueta',
        enlace: 'Enllaç a la gestió interna',
        botonEnlace: 'Botó enllaç sense color',
      },
    },
  },
  noEncontrada: {
    titulo: 'Pàgina no trobada',
    descripcion: "L'adreça que has demanat no existeix.",
    volverInicio: "Torna a l'inici",
  },
}
