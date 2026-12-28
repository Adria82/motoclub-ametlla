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
    // Avís global de la compilació de previsualització (GitHub Pages;
    // `compartido/componentes/AvisoPrevisualizacion.vue`). `{marca}`
    // (`marca`) es mostra com una etiqueta destacada; el conjunt es llegeix
    // com una sola frase.
    previsualizacion: {
      etiqueta: 'Avís de prototip',
      aviso:
        '{marca} amb dades de demostració: els textos, les persones i les imatges són inventats o il·lustratius.',
      marca: 'Prototip',
    },
  },
  publica: {
    titulo: 'Inici',
    // Pàgina d'inici (`areas/publica/paginas/PaginaInicio.vue`).
    inicio: {
      portada: {
        // El títol sencer és l'únic `h1` de la pàgina. `{aniversario}`
        // (`tituloAniversario`) va en lletra de titulars i majúscules; `{lema}`
        // (`tituloLema`), en lletra de pinzell, amb la part `{destacado}`
        // (`tituloDestacado`) en vermell i en una línia pròpia.
        titulo: '{aniversario} {lema}',
        tituloAniversario: '50 anys',
        // En les traduccions, `{destacado}` ha d'anar al principi o al final
        // del lema: com que va en una línia pròpia, si queda al mig la frase
        // es parteix en tres línies.
        tituloLema: '{destacado} per la moto',
        tituloDestacado: 'de passió',
        subtitulo: "Des de 1975 · L'Ametlla del Vallès",
        // Només fets de la visió del projecte (§1): cap xifra, nom ni fet més.
        presentacion:
          "El Moto Club l'Ametlla es va fundar el 1975 a l'Ametlla del Vallès. Entre les seves activitats més emblemàtiques hi ha el Trial Indoor de l'Ametlla, la Pujada a Sant Bartomeu i les concentracions de motocicletes clàssiques.",
        descubrirHistoria: 'Descobreix la nostra història',
        hazteSocio: 'Fes-te soci',
        // La imatge de la portada està generada amb IA: el text alternatiu i
        // el peu han de dir sempre que és una recreació, sense atribuir-li
        // persones, data ni lloc.
        imagenAlternativo:
          "Il·lustració recreada d'un pilot de trial amb el dorsal 27 baixant per unes roques davant del públic",
        creditoRecreacion: "Il·lustració recreada amb IA. No és una fotografia d'època.",
      },
      accesos: {
        titulo: 'Accessos destacats',
        historia: 'Cronologia, arxiu i grans moments de la història del club.',
        actividades: 'Calendari i esdeveniments del club.',
        hazteSocio: "Uneix-te al club i forma'n part.",
        socios: 'El teu espai personal com a soci del club.',
      },
      archivo: {
        antetitulo: 'Arxiu històric',
        titulo: 'La memòria del club',
        texto:
          "Esdeveniments, persones, fotografies i documents de la història del club. L'arxiu creix amb cada record que s'hi documenta.",
        explorar: "Explora l'arxiu",
        seleccion: "Una selecció de l'arxiu",
        cargando: 'Carregant els esdeveniments…',
        sinConexion: "No s'han pogut carregar els esdeveniments. Torna-ho a provar més tard.",
        vacio: "Encara no hi ha cap esdeveniment a l'arxiu.",
        // Les imatges del collage estan generades amb IA i imiten fotografies
        // d'època: el peu i els textos alternatius han de dir sempre que són
        // recreacions, mai material de l'arxiu, i no poden atribuir-los
        // persones, data ni lloc.
        creditoRecreacion:
          "Recreacions amb IA. No són material de l'arxiu del club ni representen persones, llocs o fets reals.",
        imagenes: {
          origenes:
            "Il·lustració recreada en to sèpia d'una filera de pilots amb dorsal, drets darrere les seves motos en un camí de bosc",
          trialIndoor:
            "Il·lustració recreada en to sèpia d'un pilot de trial damunt d'un obstacle de fusta en un pavelló ple de públic",
        },
      },
      actividades: {
        titulo: 'Properes activitats',
        verCalendario: 'Veure calendari complet',
        lugar: 'Lloc:',
        avisoDemo: '[DEMO] Activitats de demostració: no són activitats reals del club.',
        // Les imatges de les activitats estan generades amb IA: l'avís i els
        // textos alternatius han de dir sempre que són recreacions, sense
        // atribuir-los persones, data ni lloc.
        avisoRecreacion:
          'Les imatges són il·lustracions recreades amb IA: no són fotografies de les activitats.',
        imagenes: {
          motosClasicas: "Il·lustració recreada d'una filera de motocicletes clàssiques aparcades",
          trial:
            "Il·lustració recreada d'un pilot de trial amb equipació vermella superant unes roques",
          trialIndoor:
            "Il·lustració recreada d'un pilot de trial damunt d'un obstacle en un pavelló amb públic",
        },
      },
      noticias: {
        titulo: 'Notícies',
        verTodas: 'Totes les notícies',
        avisoDemo: '[DEMO] Notícies de demostració: no són notícies reals del club.',
      },
      invitaciones: {
        titulo: 'Participa',
        socio: {
          titulo: 'Fes-te soci',
          texto: "Fes-te soci del Moto Club l'Ametlla i ajuda'ns a continuar la seva història.",
          accion: 'Fes-te soci',
        },
        recuerdos: {
          titulo: 'Comparteix els teus records',
          texto:
            "Tens fotografies, documents o records del club? Ajuda'ns a completar l'arxiu històric.",
          accion: 'Comparteix records',
        },
      },
    },
    compartirRecuerdos: {
      titulo: 'Comparteix els teus records',
    },
    // Cronologia de l'arxiu (`areas/publica/paginas/PaginaCronologia.vue`).
    historia: {
      titulo: 'La nostra història',
      antetitulo: 'Arxiu històric',
      introduccion:
        "Recorre la història del club dècada a dècada: competicions, activitats socials, concentracions i fites. Tria una dècada i, si vols, filtra pel tipus d'esdeveniment. Cada esdeveniment té la seva fitxa.",
      decadas: {
        // Nom de la `nav` de la tira de dècades.
        etiqueta: 'Dècades',
        // Nom accessible de cada dècada (el text visible és l'any, `{decada}`)
        // i títol de la secció de la dècada mostrada. A la vista de totes les
        // dècades, també és l'etiqueta de cada grup de l'índex d'anys.
        decada: 'Dècada del {decada}',
        // Primera entrada de la tira (`decada=todas`): text visible i nom
        // accessible (que conté el text visible).
        todas: 'Totes',
        todasEtiqueta: 'Totes les dècades',
      },
      filtros: {
        titulo: "Tipus d'esdeveniment",
        ayuda: 'Sense cap tipus marcat, es mostren tots.',
      },
      anios: {
        // Nom de la `nav` de l'índex d'anys de la dècada mostrada.
        etiqueta: 'Anys de la dècada del {decada}',
        // Nom de la `nav` de l'índex d'anys agrupat per dècada (vista de totes).
        etiquetaTodas: 'Anys de totes les dècades',
      },
      estado: {
        cargando: 'Carregant la cronologia…',
        sinConexion: "No s'ha pogut carregar la cronologia. Torna-ho a provar d'aquí a una estona.",
        // Resultat de la dècada mostrada (també s'anuncia en canviar de
        // dècada o de filtre).
        resumen: 'Dècada del {decada}: {n} esdeveniment. | Dècada del {decada}: {n} esdeveniments.',
        // Resultat de la vista de totes les dècades.
        resumenTodas:
          'Totes les dècades: {n} esdeveniment. | Totes les dècades: {n} esdeveniments.',
        archivoVacio: "Encara no hi ha cap esdeveniment a l'arxiu.",
        sinResultadosTipos: "No hi ha cap esdeveniment dels tipus marcats a l'arxiu.",
        decadaVacia: 'No hi ha cap esdeveniment a la dècada del {decada}. Tria una altra dècada.',
        decadaVaciaTipos:
          'No hi ha cap esdeveniment dels tipus marcats a la dècada del {decada}. Tria una altra dècada o canvia els filtres.',
      },
      reintentar: 'Torna-ho a provar',
      // Accés a la llista de col·leccions, a la capçalera de la cronologia.
      explorarColecciones: 'Explora les col·leccions',
    },
    // Llista de col·leccions de l'arxiu (`areas/publica/paginas/PaginaColecciones.vue`).
    colecciones: {
      titulo: 'Col·leccions',
      antetitulo: 'Arxiu històric',
      introduccion:
        "Les col·leccions agrupen per temes els esdeveniments, les fotografies i els documents de l'arxiu. Un mateix esdeveniment pot formar part de diverses col·leccions.",
      cargando: 'Carregant les col·leccions…',
      sinConexion:
        "No s'han pogut carregar les col·leccions. Torna-ho a provar d'aquí a una estona.",
      vacio: "Encara no hi ha cap col·lecció a l'arxiu.",
      reintentar: 'Torna-ho a provar',
    },
    // Pàgina d'una col·lecció (`areas/publica/paginas/PaginaColeccion.vue`).
    coleccion: {
      // Títol genèric: pestanya mentre carrega, títol de la pàgina sense
      // connexió i últim element de la ruta de migues mentrestant.
      titulo: 'Col·lecció',
      antetitulo: 'Col·lecció',
      cargando: 'Carregant la col·lecció…',
      sinConexion: "No s'ha pogut carregar la col·lecció. Torna-ho a provar d'aquí a una estona.",
      reintentar: 'Torna-ho a provar',
      // Missatge editorial d'una col·lecció sense esdeveniments ni elements
      // (no és un camp «pendent de documentar»).
      sinContenido: 'Aquesta col·lecció encara no té contingut.',
      acontecimientos: {
        titulo: 'Esdeveniments',
      },
      multimedia: {
        titulo: 'Fotografies i documents',
      },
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
      // Any d'una data històrica (`claveAnioHistorico`) i data sencera amb la
      // seva precisió (`claveFechaCompleta`; `{fecha}` ve d'`Intl`).
      fecha: {
        anio: '{anio}',
        anioAproximado: 'cap al {anio}',
        completa: '{fecha}',
        // Data aproximada: "cap al" només amb l'any; amb mes, l'article
        // dependria del mes ("cap a l'abril").
        completaAproximadaAnio: 'cap al {fecha}',
        completaAproximada: '{fecha} (data aproximada)',
      },
      pendienteDocumentar: 'Pendent de documentar',
    },
    // Fitxa d'un esdeveniment (`areas/publica/paginas/PaginaFichaAcontecimiento.vue`).
    fichaAcontecimiento: {
      // Títol genèric: pestanya mentre carrega i títol de la pàgina sense connexió.
      titulo: "Fitxa d'esdeveniment",
      antetitulo: 'Arxiu històric',
      cargando: "Carregant l'esdeveniment…",
      sinConexion: "No s'ha pogut carregar l'esdeveniment. Torna-ho a provar d'aquí a una estona.",
      reintentar: 'Torna-ho a provar',
      datos: {
        tipo: 'Tipus',
        fecha: 'Data',
        lugar: 'Lloc',
      },
      relato: {
        titulo: 'Relat',
      },
      lugar: {
        titulo: 'Lloc',
      },
      protagonistas: {
        titulo: 'Protagonistes',
      },
      multimedia: {
        titulo: 'Fotografies i documents',
        fotografias: 'Fotografies',
        documentos: 'Documents',
        // Nom accessible del botó de cada miniatura, que obre el visor.
        // Sempre amb l'autenticitat: una recreació s'ha d'anunciar com a tal.
        ampliar: 'Amplia {titulo} ({tipo}, {autenticidad})',
      },
      elemento: {
        tipo: 'Tipus',
        fecha: 'Data',
        descripcion: 'Descripció',
        procedencia: 'Procedència',
        autoria: 'Autoria',
        derechos: "Drets d'ús",
      },
      visor: {
        posicion: '{actual} de {total}',
        // Text de la regió `aria-live` del visor en canviar d'element.
        posicionAccesible: '{actual} de {total}: {titulo} ({autenticidad})',
        ayudaTeclado: "Amb les fletxes esquerra i dreta del teclat també pots canviar d'element.",
        anterior: 'Anterior',
        siguiente: 'Següent',
        cerrar: 'Tanca',
      },
      fuentes: {
        titulo: 'Fonts',
        referencia: 'Referència',
        fecha: 'Data',
      },
      colecciones: {
        titulo: 'Col·leccions',
        ninguna: 'Aquest esdeveniment encara no forma part de cap col·lecció.',
        // Enllaç a la llista de col·leccions, al final de la secció.
        todas: 'Totes les col·leccions',
      },
      cronologia: {
        etiqueta: 'Esdeveniment anterior i següent de la cronologia',
        anterior: 'Anterior',
        siguiente: 'Següent',
      },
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
    // Ruta de migues de les pàgines de detall (`componentes/RutaMigas.vue`).
    rutaMigas: {
      etiqueta: 'Ruta de navegació',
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
        // Noms de les organitzacions: també són el text alternatiu dels logotips.
        nombres: {
          ajuntament: "Ajuntament de l'Ametlla del Vallès",
          ametllaDolca: "L'Ametlla Dolça",
          gasgas: 'GASGAS',
        },
        descripciones: {
          ajuntament: 'Col·laboració institucional i vinculació amb el municipi.',
          ametllaDolca:
            'Comerç de proximitat. Representa la connexió amb les famílies i el teixit comercial del poble.',
          gasgas: 'Vinculació amb el trial, la competició i la indústria del motociclisme.',
        },
        // Nom accessible del botó de cada logotip, que obre el diàleg.
        masInformacion: 'Més informació sobre {nombre}',
        cerrarDialogo: 'Tanca',
      },
      avisoDemo: "[DEMO] Dades de demostració: el contacte d'aquest peu no és real.",
    },
  },
  socios: {
    titulo: 'Àrea de socis',
    noDisponible: "L'àrea de socis encara no està disponible: de moment no té contingut.",
  },
  gestion: {
    titulo: 'Gestió interna',
    noDisponible: 'La gestió interna encara no està disponible: de moment no té contingut.',
    salud: {
      titulo: 'Estat del sistema',
      mensaje: {
        comprobando: "Comprovant l'estat del sistema…",
        correcto: "Correcte: l'aplicació i la base de dades funcionen.",
        degradado: 'Degradat: la base de dades no respon.',
        sinConexion: 'Sense connexió amb el backend.',
        noDisponible:
          "No disponible a la previsualització: aquest prototip no té backend i no se'n consulta l'estat.",
      },
      aplicacion: 'Aplicació',
      baseDatos: 'Base de dades',
      valor: {
        comprobando: 'Comprovant…',
        correcto: 'Correcte',
        degradado: 'Degradat',
        noResponde: 'No respon',
        desconocido: 'Desconegut',
        noDisponible: 'No disponible',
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
          'Textures de paper envellit i de carbonet, i vores esquinçades. A mòbil, les textures no es mostren.',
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
