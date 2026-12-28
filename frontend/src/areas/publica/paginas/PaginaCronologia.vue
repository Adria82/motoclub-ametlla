<script setup lang="ts">
// Cronologia de l'arxiu històric (`/historia`): la història del club per
// dècades, anys i esdeveniments, amb filtres per tipus.
//
// - L'estat és a l'adreça (`/historia?decada=1980&tipo=competicion#anio-1984`)
//   i només el llegeixen i l'escriuen les funcions de `patrimonio/enlaces.ts`.
//   Sense `decada`, es mostra la primera dècada amb esdeveniments dels tipus
//   filtrats. Una consulta amb paràmetres invàlids es normalitza
//   (`router.replace`) amb la part vàlida, conservant l'ancoratge.
// - Es mostra una dècada cada vegada o, amb `decada=todas` (`DECADA_TODAS`),
//   totes les dècades amb esdeveniments dels tipus filtrats, en ordre i
//   cadascuna amb el seu `h2`. Les dècades (només les que tenen
//   esdeveniments dels tipus filtrats), precedides de «Totes», són enllaços
//   en una tira horitzontal que es desplaça per dins a mòbil; l'activa porta
//   `aria-current="page"`. Els anys són ancoratges (`#anio-AAAA`) amb un índex
//   d'enllaços (a la vista de totes les dècades, agrupat per dècada); en
//   seguir-ne un, el focus va a la marca de l'any.
// - Els filtres són botons commutadors (`aria-pressed`, etiqueta fixa) dins
//   d'un grup amb nom. Canviar-ne un fa `router.push` (el botó enrere el
//   desfà), conserva la dècada si encara té esdeveniments (o totes, si es
//   mostraven totes) i, si no, mostra la primera que en tingui. Mentre es
//   resol, els botons porten `aria-disabled`.
// - Les dades surten del repositori (`listarDecadas` i
//   `listarAcontecimientos`). Un comptador de càrregues descarta les
//   respostes tardanes, també en desmuntar la pàgina. Mentre carrega una
//   altra dècada o un altre filtre, el contingut anterior es manté (sense
//   salts) i la regió d'estat diu que carrega.
// - Estats en una sola regió `role="status"` sempre present: carregant, sense
//   connexió (amb «Torna-ho a provar»), sense esdeveniments i, amb contingut,
//   el resum de la dècada o de totes (s'anuncia en canviar de dècada o de
//   filtre).
// - Desplaçament (`meta.desplazamientoDiferido`): en tornar enrere de la
//   fitxa o en obrir la pàgina amb un ancoratge, l'enrutador espera que la
//   pàgina avisi que ha pintat el contingut (`usarDesplazamientoDiferido`).
//   En canviar només de dècada o de filtre, la finestra no es mou
//   (`meta.conservarDesplazamientoEnConsulta`).
// - Les targetes enllacen a la fitxa amb la consulta actual a l'estat de
//   l'historial (`destinoFichaAcontecimiento`): la ruta de migues de la fitxa
//   hi torna, ancorada a la targeta (`anclaAcontecimiento`) i amb el focus a
//   l'enllaç de la targeta. Amb el botó enrere (sense ancoratge), el focus va
//   a l'`h1`, com a qualsevol canvi de pàgina.
// - Transició: en canviar de dècada o de filtre (no a la primera càrrega, que
//   pot haver de recuperar una posició), les targetes entren amb una animació
//   CSS breu. Amb `prefers-reduced-motion: reduce`, no n'hi ha cap.
// - A la capçalera, després de la introducció, «Explora les col·leccions»
//   enllaça a la llista de col·leccions (`rutaColecciones`).
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { usarDesplazamientoDiferido } from '@/compartido/accesibilidad/desplazamientoDiferido'
import { enfocarSinDesplazar, enfocarTituloPrincipal } from '@/compartido/accesibilidad/navegacion'
import { ICONOS } from '@/compartido/tema/iconos'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

import TarjetaAcontecimiento from '../componentes/archivo/TarjetaAcontecimiento.vue'
import TextoFechaHistorica from '../componentes/archivo/TextoFechaHistorica.vue'
import { RUTA_CRONOLOGIA } from '../nombresRutas'
import {
  anclaAcontecimiento,
  anclaAnio,
  anclaDeHash,
  type ConsultaCronologia,
  DECADA_TODAS,
  type DecadaCronologia,
  destinoFichaAcontecimiento,
  leerConsultaCronologia,
  rutaColecciones,
  rutaCronologia,
} from '../patrimonio/enlaces'
import { claveTipoAcontecimiento } from '../patrimonio/etiquetas'
import { decadaDe } from '../patrimonio/fechas'
import { usarRepositorioPatrimonio } from '../patrimonio/inyeccion'
import type { ResumenAcontecimiento, ResumenDecada } from '../patrimonio/repositorio'
import {
  TIPOS_ACONTECIMIENTO,
  type FechaHistorica,
  type TipoAcontecimiento,
} from '../patrimonio/tipos'

/** Contingut carregat i pintat. */
interface Contenido {
  /** Consulta d'on surt el contingut. */
  consulta: ConsultaCronologia
  /** Clau de la consulta (la seva adreça canònica, sense ancoratge). */
  clave: string
  /** Dècades amb esdeveniments dels tipus filtrats. */
  decadas: readonly ResumenDecada[]
  /**
   * Dècada mostrada (`DECADA_TODAS`: totes), o `null` si no n'hi ha cap amb
   * esdeveniments dels tipus filtrats.
   */
  decada: DecadaCronologia | null
  /** Esdeveniments de la dècada mostrada (o de totes), en ordre cronològic. */
  acontecimientos: readonly ResumenAcontecimiento[]
}

/** Esdeveniments d'un any. */
interface GrupoAnio {
  anio: number
  /**
   * Data de la marca de l'any: aproximada si totes les dates de l'any ho són
   * (llavors diu "cap al <any>"), perquè la marca no afirmi una precisió que
   * cap esdeveniment no té.
   */
  fecha: FechaHistorica
  acontecimientos: { acontecimiento: ResumenAcontecimiento; posicion: number }[]
}

/** Esdeveniments d'una dècada, agrupats per any. */
interface SeccionDecada {
  decada: number
  grupos: GrupoAnio[]
}

/** Retard màxim (en posicions) de l'entrada escalonada de les targetes. */
const ESCALONES_ANIMACION = 6

const repositorio = usarRepositorioPatrimonio()
const enrutador = useRouter()
const { t } = useI18n()
const { prepararAviso } = usarDesplazamientoDiferido()
const claseTextura = usarTexturaTema()

/** Consulta de l'adreça vigent (la part vàlida). */
const consulta = shallowRef<ConsultaCronologia>({ tipos: [] })
const contenido = shallowRef<Contenido | null>(null)
const cargando = ref(true)
const sinConexion = ref(false)
/** S'està tornant a provar després d'una fallada de connexió. */
const reintentando = ref(false)
/** S'està resolent un canvi de filtre (els botons porten `aria-disabled`). */
const filtrando = ref(false)
/** Les targetes noves entren amb animació (canvi de dècada o de filtre). */
const animar = ref(false)
const tiraDecadas = ref<HTMLElement | null>(null)

/** Número de la darrera càrrega: les respostes de càrregues anteriors s'ignoren. */
let ultimaCarga = 0
/** Clau de la consulta que s'està mostrant o carregant. */
let claveSolicitada: string | null = null
/** Avís de contingut pintat de la navegació vigent, pendent de la càrrega en curs. */
let avisarListo: (() => void) | null = null
let montado = true

onBeforeUnmount(() => {
  montado = false
  ultimaCarga++
})

/**
 * Carrega les dècades i els esdeveniments de la consulta vigent i, quan són
 * al document, avisa l'enrutador (desplaçament diferit). Si `reintento`, en
 * acabar porta el focus a l'`h1`, perquè el botó de tornar-ho a provar
 * desapareix.
 */
async function cargar(reintento = false) {
  const carga = ++ultimaCarga
  avisarListo = prepararAviso()
  const consultaCarga = consulta.value
  const clave = rutaCronologia(consultaCarga)
  const { tipos } = consultaCarga
  cargando.value = true
  reintentando.value = reintento

  const decadaConsulta = consultaCarga.decada
  // Totes les dècades: els esdeveniments dels tipus filtrats, sense filtre de
  // dècada (`DECADA_TODAS` no arriba mai al repositori).
  const [resultadoDecadas, resultadoDecada] = await Promise.all([
    repositorio.listarDecadas({ tipos }),
    decadaConsulta === undefined
      ? null
      : repositorio.listarAcontecimientos(
          decadaConsulta === DECADA_TODAS ? { tipos } : { decada: decadaConsulta, tipos },
        ),
  ])
  if (carga !== ultimaCarga) return

  let decada: DecadaCronologia | null = null
  let acontecimientos: readonly ResumenAcontecimiento[] = []
  let conectado = resultadoDecadas.tipo === 'respuesta' && resultadoDecada?.tipo !== 'sinConexion'
  if (conectado && resultadoDecadas.tipo === 'respuesta') {
    if (decadaConsulta === DECADA_TODAS) {
      // Sense cap dècada amb resultats, l'estat «sense resultats».
      decada = resultadoDecadas.datos.length > 0 ? DECADA_TODAS : null
    } else {
      decada = decadaConsulta ?? resultadoDecadas.datos[0]?.decada ?? null
    }
    if (resultadoDecada?.tipo === 'respuesta') {
      acontecimientos = resultadoDecada.datos
    } else if (decada !== null && decada !== DECADA_TODAS) {
      const resultado = await repositorio.listarAcontecimientos({ decada, tipos })
      if (carga !== ultimaCarga) return
      conectado = resultado.tipo === 'respuesta'
      acontecimientos = resultado.tipo === 'respuesta' ? resultado.datos : []
    }
  }

  if (conectado && resultadoDecadas.tipo === 'respuesta') {
    // Només s'anima un canvi de contingut, no la primera càrrega (que pot
    // haver de recuperar una posició desada o anar a un ancoratge).
    animar.value = contenido.value !== null && contenido.value.clave !== clave
    contenido.value = {
      consulta: consultaCarga,
      clave,
      decadas: resultadoDecadas.datos,
      decada,
      acontecimientos,
    }
    sinConexion.value = false
  } else {
    contenido.value = null
    sinConexion.value = true
  }
  cargando.value = false
  reintentando.value = false

  await nextTick()
  if (carga !== ultimaCarga) return
  centrarDecadaActiva()
  avisarListo?.()
  avisarListo = null
  if (reintento && !sinConexion.value) {
    enfocarTituloPrincipal()
  } else {
    enfocarTarjetaDelAncla()
  }
}

/**
 * Si l'ancoratge de la ruta és el d'una targeta (en tornar de la fitxa per la
 * ruta de migues), porta el focus a l'enllaç de la targeta, sense desplaçar
 * (el desplaçament el fa l'enrutador). Substitueix el focus a l'`h1` del canvi
 * de pàgina (`usarNavegacionAccesible`), que ja s'ha fet: aquest s'aplica
 * quan el contingut ja és al document, després de les esperes de la càrrega.
 * L'enllaç ja és enfocable: no se li posa `tabindex` (`enfocarSinDesplazar`
 * el trauria de l'ordre de tabulació).
 */
function enfocarTarjetaDelAncla() {
  const ancla = anclaDeHash(enrutador.currentRoute.value.hash)
  if (ancla === undefined) return
  const evento = document.getElementById(ancla)
  if (!evento?.classList.contains('cronologia__evento')) return
  evento.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true })
}

function reintentar() {
  if (reintentando.value) return
  void cargar(true)
}

/**
 * Desplaça la tira de dècades (per dins, sense moure la pàgina) perquè la
 * dècada activa quedi al mig si la tira no hi cap sencera (mòbil).
 */
function centrarDecadaActiva() {
  const tira = tiraDecadas.value
  const activa = tira?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!tira || !activa) return
  tira.scrollLeft = activa.offsetLeft - (tira.clientWidth - activa.offsetWidth) / 2
}

/**
 * Canvia un filtre de tipus: afegeix l'adreça nova a l'historial, amb la
 * dècada mostrada si encara té esdeveniments dels tipus nous o, si no, sense
 * dècada (la primera que en tingui). A la vista de totes les dècades, s'hi
 * queda.
 */
async function alternarTipo(tipo: TipoAcontecimiento) {
  if (filtrando.value) return
  const ruta = enrutador.currentRoute.value
  const actual = consulta.value
  const tipos = actual.tipos.includes(tipo)
    ? actual.tipos.filter((candidato) => candidato !== tipo)
    : [...actual.tipos, tipo]
  const decadaMostrada = actual.decada ?? contenido.value?.decada
  filtrando.value = true
  // Els botons es tornen a habilitar quan acaba la navegació (`push`), no
  // abans: un segon clic mentrestant partiria de la consulta antiga.
  try {
    const resultado = await repositorio.listarDecadas({ tipos })
    // Si mentrestant s'ha navegat (o s'ha sortit de la pàgina), el canvi ja no
    // correspon a la pàgina que l'ha demanat.
    if (!montado || enrutador.currentRoute.value !== ruta) return
    let decada: DecadaCronologia | undefined
    if (decadaMostrada === DECADA_TODAS) {
      decada = DECADA_TODAS
    } else if (resultado.tipo === 'respuesta') {
      decada =
        decadaMostrada !== undefined &&
        decadaMostrada !== null &&
        resultado.datos.some((candidata) => candidata.decada === decadaMostrada)
          ? decadaMostrada
          : undefined
    } else {
      // Sense connexió: la càrrega de l'adreça nova ho dirà.
      decada = actual.decada
    }
    await enrutador.push(rutaCronologia({ decada, tipos }))
  } finally {
    filtrando.value = false
  }
}

/**
 * Segueix un enllaç de l'índex d'anys i porta el focus a la marca de l'any
 * (sense desplaçar: el desplaçament el fa l'enrutador, també si l'adreça ja
 * era la de l'any).
 */
async function irAAnio(
  evento: MouseEvent,
  navegar: (evento?: MouseEvent) => Promise<unknown>,
  anio: number,
) {
  await navegar(evento)
  // Clic amb una tecla modificadora (pestanya nova…): no ha navegat.
  if (!evento.defaultPrevented) return
  const marca = document.getElementById(anclaAnio(anio))
  if (marca !== null) {
    enfocarSinDesplazar(marca)
  }
}

/** Text de la regió d'estat, o `null`. */
const mensaje = computed((): string | null => {
  if (cargando.value || reintentando.value) return t('publica.historia.estado.cargando')
  if (sinConexion.value) return t('publica.historia.estado.sinConexion')
  const actual = contenido.value
  if (actual === null) return null
  const conFiltros = actual.consulta.tipos.length > 0
  const n = actual.acontecimientos.length
  if (actual.decada === null || (actual.decada === DECADA_TODAS && n === 0)) {
    return t(
      conFiltros
        ? 'publica.historia.estado.sinResultadosTipos'
        : 'publica.historia.estado.archivoVacio',
    )
  }
  if (actual.decada === DECADA_TODAS) {
    return t('publica.historia.estado.resumenTodas', { n }, n)
  }
  if (n === 0) {
    return t(
      conFiltros
        ? 'publica.historia.estado.decadaVaciaTipos'
        : 'publica.historia.estado.decadaVacia',
      { decada: actual.decada },
    )
  }
  return t('publica.historia.estado.resumen', { decada: actual.decada, n }, n)
})

/**
 * Esdeveniments mostrats agrupats per dècada i per any, en ordre: una sola
 * dècada, o totes a la vista de totes les dècades. La posició (per a
 * l'alternança a banda i banda de l'eix i l'entrada escalonada) és la de
 * l'esdeveniment a la llista sencera.
 */
const secciones = computed((): SeccionDecada[] => {
  const resultado: SeccionDecada[] = []
  contenido.value?.acontecimientos.forEach((acontecimiento, posicion) => {
    const { anio, aproximada } = acontecimiento.fecha
    const decada = decadaDe(anio)
    let seccion = resultado.at(-1)
    if (seccion?.decada !== decada) {
      seccion = { decada, grupos: [] }
      resultado.push(seccion)
    }
    let grupo = seccion.grupos.at(-1)
    if (grupo?.anio !== anio) {
      grupo = { anio, fecha: { anio, aproximada: true }, acontecimientos: [] }
      seccion.grupos.push(grupo)
    }
    if (!aproximada) {
      grupo.fecha = { anio, aproximada: false }
    }
    grupo.acontecimientos.push({ acontecimiento, posicion })
  })
  return resultado
})

/** Es mostren totes les dècades alhora. */
const vistaTodas = computed(() => contenido.value?.decada === DECADA_TODAS)

/** `id` de l'etiqueta d'un grup de l'índex d'anys per dècades. */
function idGrupoIndice(decada: number): string {
  return `cronologia-indice-${decada}`
}

// Al final del `setup`, perquè la primera execució (`immediate`) ja tingui
// tot l'estat declarat. Es vigila la ruta (no les props): en sortir de la
// pàgina, la ruta canvia abans que es desmunti, i aquesta ruta s'ignora.
watch(
  () => enrutador.currentRoute.value,
  (ruta) => {
    if (ruta.name !== RUTA_CRONOLOGIA) return
    const lectura = leerConsultaCronologia(ruta.query)
    if (!lectura.canonica) {
      void enrutador.replace(rutaCronologia({ ...lectura.consulta, ancla: anclaDeHash(ruta.hash) }))
    }
    const clave = rutaCronologia(lectura.consulta)
    if (clave !== claveSolicitada) {
      claveSolicitada = clave
      consulta.value = lectura.consulta
      void cargar()
      return
    }
    // El contingut no canvia (només l'ancoratge, o l'adreça normalitzada): la
    // navegació nova està llesta quan ho estigui la càrrega en curs, o ara.
    if (cargando.value) {
      avisarListo = prepararAviso()
    } else {
      const avisar = prepararAviso()
      void nextTick().then(avisar)
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="cronologia" :class="claseTextura">
    <div class="cronologia__franja cronologia__cabecera">
      <p class="cronologia__antetitulo texto-titular text-acento">
        {{ $t('publica.historia.antetitulo') }}
      </p>
      <h1 class="cronologia__titulo">{{ $t('publica.historia.titulo') }}</h1>
      <p class="cronologia__introduccion">{{ $t('publica.historia.introduccion') }}</p>
      <v-btn
        :to="rutaColecciones()"
        color="acento"
        variant="outlined"
        :append-icon="ICONOS.avanzar"
        class="cronologia__colecciones"
        data-prueba="cronologia-colecciones"
      >
        {{ $t('publica.historia.explorarColecciones') }}
      </v-btn>
    </div>

    <div class="cronologia__franja cronologia__controles">
      <nav
        v-if="contenido && contenido.decadas.length > 0"
        class="cronologia__decadas"
        :aria-label="$t('publica.historia.decadas.etiqueta')"
        data-prueba="cronologia-decadas"
      >
        <ol ref="tiraDecadas" class="cronologia__tira" role="list">
          <li>
            <router-link
              v-slot="{ href, navigate }"
              :to="rutaCronologia({ decada: DECADA_TODAS, tipos: contenido.consulta.tipos })"
              custom
            >
              <a
                :href="href"
                class="cronologia__decada texto-titular"
                :class="{ 'cronologia__decada--activa bg-acento': vistaTodas }"
                :aria-current="vistaTodas ? 'page' : undefined"
                :aria-label="$t('publica.historia.decadas.todasEtiqueta')"
                data-prueba="cronologia-decada-todas"
                @click="navigate"
                >{{ $t('publica.historia.decadas.todas') }}</a
              >
            </router-link>
          </li>
          <li v-for="resumen in contenido.decadas" :key="resumen.decada">
            <router-link
              v-slot="{ href, navigate }"
              :to="rutaCronologia({ decada: resumen.decada, tipos: contenido.consulta.tipos })"
              custom
            >
              <a
                :href="href"
                class="cronologia__decada texto-titular"
                :class="{
                  'cronologia__decada--activa bg-acento': resumen.decada === contenido.decada,
                }"
                :aria-current="resumen.decada === contenido.decada ? 'page' : undefined"
                :aria-label="$t('publica.historia.decadas.decada', { decada: resumen.decada })"
                data-prueba="cronologia-decada"
                @click="navigate"
                >{{ resumen.decada }}</a
              >
            </router-link>
          </li>
        </ol>
      </nav>

      <div
        class="cronologia__filtros"
        role="group"
        aria-labelledby="cronologia-filtros-titulo"
        aria-describedby="cronologia-filtros-ayuda"
        data-prueba="cronologia-filtros"
      >
        <p id="cronologia-filtros-titulo" class="cronologia__filtros-titulo texto-titular">
          {{ $t('publica.historia.filtros.titulo') }}
        </p>
        <p id="cronologia-filtros-ayuda" class="cronologia__filtros-ayuda text-medium-emphasis">
          {{ $t('publica.historia.filtros.ayuda') }}
        </p>
        <ul class="cronologia__lista-filtros" role="list">
          <li v-for="tipo in TIPOS_ACONTECIMIENTO" :key="tipo">
            <v-btn
              :variant="consulta.tipos.includes(tipo) ? 'flat' : 'outlined'"
              color="acento"
              :prepend-icon="consulta.tipos.includes(tipo) ? ICONOS.seleccionado : undefined"
              :aria-pressed="consulta.tipos.includes(tipo) ? 'true' : 'false'"
              :aria-disabled="filtrando ? 'true' : undefined"
              class="cronologia__filtro"
              :data-tipo="tipo"
              data-prueba="cronologia-filtro"
              @click="alternarTipo(tipo)"
            >
              {{ $t(claveTipoAcontecimiento(tipo)) }}
            </v-btn>
          </li>
        </ul>
      </div>

      <p
        role="status"
        aria-live="polite"
        class="cronologia__estado"
        data-prueba="cronologia-estado"
      >
        <template v-if="mensaje !== null">{{ mensaje }}</template>
      </p>
      <v-btn
        v-if="sinConexion"
        color="primary"
        :aria-disabled="reintentando ? 'true' : undefined"
        class="mt-4"
        data-prueba="cronologia-reintentar"
        @click="reintentar"
      >
        {{ $t('publica.historia.reintentar') }}
      </v-btn>
    </div>

    <div
      v-if="contenido && secciones.length > 0"
      class="cronologia__franja cronologia__decada-mostrada"
      data-prueba="cronologia-decada-mostrada"
    >
      <!-- Totes les dècades: un sol índex d'anys, agrupat per dècada. -->
      <nav
        v-if="vistaTodas"
        class="cronologia__indice"
        :aria-label="$t('publica.historia.anios.etiquetaTodas')"
        data-prueba="cronologia-indice-anios"
      >
        <ol class="cronologia__grupos-indice" role="list">
          <li
            v-for="seccion in secciones"
            :key="seccion.decada"
            class="cronologia__grupo-indice"
            data-prueba="cronologia-grupo-indice"
          >
            <p :id="idGrupoIndice(seccion.decada)" class="cronologia__etiqueta-grupo texto-titular">
              {{ $t('publica.historia.decadas.decada', { decada: seccion.decada }) }}
            </p>
            <ol
              class="cronologia__lista-anios"
              role="list"
              :aria-labelledby="idGrupoIndice(seccion.decada)"
            >
              <li v-for="grupo in seccion.grupos" :key="grupo.anio">
                <router-link
                  v-slot="{ href, navigate }"
                  :to="
                    rutaCronologia({
                      decada: contenido.consulta.decada,
                      tipos: contenido.consulta.tipos,
                      ancla: anclaAnio(grupo.anio),
                    })
                  "
                  custom
                >
                  <a
                    :href="href"
                    class="cronologia__enlace-anio texto-titular"
                    data-prueba="cronologia-enlace-anio"
                    @click="irAAnio($event, navigate, grupo.anio)"
                    ><TextoFechaHistorica :fecha="grupo.fecha" solo-anio
                  /></a>
                </router-link>
              </li>
            </ol>
          </li>
        </ol>
      </nav>

      <section
        v-for="seccion in secciones"
        :key="seccion.decada"
        class="cronologia__seccion-decada"
        data-prueba="cronologia-seccion-decada"
      >
        <h2 class="cronologia__subtitulo">
          {{ $t('publica.historia.decadas.decada', { decada: seccion.decada }) }}
        </h2>

        <nav
          v-if="!vistaTodas"
          class="cronologia__indice"
          :aria-label="$t('publica.historia.anios.etiqueta', { decada: seccion.decada })"
          data-prueba="cronologia-indice-anios"
        >
          <ol class="cronologia__lista-anios" role="list">
            <li v-for="grupo in seccion.grupos" :key="grupo.anio">
              <router-link
                v-slot="{ href, navigate }"
                :to="
                  rutaCronologia({
                    decada: contenido.consulta.decada,
                    tipos: contenido.consulta.tipos,
                    ancla: anclaAnio(grupo.anio),
                  })
                "
                custom
              >
                <a
                  :href="href"
                  class="cronologia__enlace-anio texto-titular"
                  data-prueba="cronologia-enlace-anio"
                  @click="irAAnio($event, navigate, grupo.anio)"
                  ><TextoFechaHistorica :fecha="grupo.fecha" solo-anio
                /></a>
              </router-link>
            </li>
          </ol>
        </nav>

        <ol
          :key="`${contenido.clave}|${seccion.decada}`"
          class="cronologia__linea"
          :class="{ 'cronologia__linea--animada': animar }"
          role="list"
          data-prueba="cronologia-linea"
        >
          <li
            v-for="grupo in seccion.grupos"
            :key="grupo.anio"
            class="cronologia__anio"
            data-prueba="cronologia-anio"
          >
            <h3 :id="anclaAnio(grupo.anio)" class="cronologia__marca-anio texto-titular">
              <TextoFechaHistorica :fecha="grupo.fecha" solo-anio />
            </h3>
            <ol class="cronologia__eventos" role="list">
              <li
                v-for="{ acontecimiento, posicion } in grupo.acontecimientos"
                :id="anclaAcontecimiento(acontecimiento.slug)"
                :key="acontecimiento.id"
                class="cronologia__evento"
                :class="
                  posicion % 2 === 0
                    ? 'cronologia__evento--izquierda'
                    : 'cronologia__evento--derecha'
                "
                :style="{ '--cronologia-escalon': Math.min(posicion, ESCALONES_ANIMACION) }"
                data-prueba="cronologia-evento"
              >
                <TarjetaAcontecimiento
                  :acontecimiento="acontecimiento"
                  :destino="destinoFichaAcontecimiento(acontecimiento.slug, contenido.consulta)"
                  etiqueta-titulo="h4"
                />
              </li>
            </ol>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Mòbil primer: una columna de contingut, amb l'amplada màxima de la web pública. */
.cronologia__franja {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 840px) {
  .cronologia__franja {
    padding: 32px 24px;
  }
}

.cronologia__cabecera {
  padding-bottom: 0;
}

.cronologia__antetitulo {
  margin: 0;
  font-size: 1.25rem;
}

.cronologia__titulo {
  margin-top: 4px;
  font-size: clamp(2rem, 7vw, 3.25rem);
  overflow-wrap: anywhere;
}

.cronologia__introduccion {
  max-width: 70ch;
  margin: 12px 0 0;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.cronologia__colecciones {
  max-width: 100%;
  margin-top: 16px;
}

.cronologia__colecciones:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.cronologia__controles {
  display: grid;
  gap: 20px;
}

/* Els espais entre blocs els dona el `gap`. */
.cronologia__controles p,
.cronologia__filtros p {
  margin: 0;
}

/*
 * Tira de dècades: una fila que, si no hi cap (360 px), es desplaça per dins
 * sense desplaçar la pàgina. El farciment deixa lloc al contorn de focus, que
 * el desplaçament retallaria.
 */
.cronologia__decadas {
  min-width: 0;
}

.cronologia__tira {
  position: relative;
  display: flex;
  gap: 8px;
  margin: 0;
  padding: 6px 4px 10px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  list-style: none;
}

.cronologia__tira > li {
  flex: 0 0 auto;
}

/*
 * Cada dècada: àrea tàctil de 44 px. L'activa, plena (`acento` amb el text
 * `on-acento`, parella AA); les altres, amb vora. Es distingeixen pel farciment,
 * no només pel color. Amb colors forçats, el navegador substituiria el
 * farciment pel fons de la pàgina: l'activa pren els colors de sistema de la
 * selecció (`Highlight` i `HighlightText`).
 */
.cronologia__decada {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 4px 16px;
  border: 2px solid rgb(var(--v-theme-acento));
  border-radius: 4px;
  color: rgb(var(--v-theme-on-background));
  font-size: 1.5rem;
  font-weight: 700;
  text-decoration: none;
}

.cronologia__decada:hover {
  text-decoration: underline;
}

.cronologia__decada--activa {
  color: rgb(var(--v-theme-on-acento));
}

.cronologia__decada:focus-visible,
.cronologia__enlace-anio:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

/* Després del focus: amb colors forçats, ha de guanyar el contorn de sistema. */
@media (forced-colors: active) {
  .cronologia__decada--activa {
    forced-color-adjust: none;
    border-color: Highlight;
    background-color: Highlight;
    color: HighlightText;
  }

  /* Sense ajust forçat, el contorn de focus també ha de ser de sistema. */
  .cronologia__decada--activa:focus-visible {
    outline-color: CanvasText;
  }
}

.cronologia__filtros {
  display: grid;
  gap: 8px;
}

.cronologia__filtros-titulo {
  font-size: 1.125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.cronologia__lista-filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cronologia__filtro {
  max-width: 100%;
}

.cronologia__filtro:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.cronologia__decada-mostrada {
  padding-top: 0;
}

.cronologia__subtitulo {
  font-size: clamp(1.75rem, 5vw, 2.25rem);
}

/* Vista de totes les dècades: espai entre les seccions de cada dècada. */
.cronologia__seccion-decada + .cronologia__seccion-decada {
  margin-top: 48px;
}

.cronologia__indice + .cronologia__seccion-decada {
  margin-top: 24px;
}

/*
 * Índex d'anys agrupat per dècada (vista de totes): una fila per dècada, amb
 * l'etiqueta a sobre i els anys que es pleguen; mai més ample que la pàgina.
 */
.cronologia__grupos-indice {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Amb amplada, els grups en columnes, perquè l'índex no s'allargui. */
@media (min-width: 600px) {
  .cronologia__grupos-indice {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}

.cronologia__grupo-indice {
  min-width: 0;
  padding-left: 12px;
  border-left: 3px solid rgb(var(--v-theme-acento));
}

.cronologia__etiqueta-grupo {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.cronologia__grupo-indice .cronologia__lista-anios {
  margin-top: 0;
}

/* Índex d'anys: enllaços d'ancoratge en línia, amb àrea tàctil de 44 px. */
.cronologia__lista-anios {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.cronologia__enlace-anio {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: 4px;
  font-size: 1.25rem;
  font-weight: 600;
}

/*
 * Línia de temps. Mòbil: l'eix a l'esquerra (una línia `acento`, decorativa),
 * amb les marques d'any i un punt per esdeveniment, i les targetes a la dreta
 * en una sola columna.
 */
.cronologia__linea {
  position: relative;
  margin: 24px 0 0;
  padding: 0 0 0 32px;
  list-style: none;
}

.cronologia__linea::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 10px;
  width: 3px;
  background-color: rgb(var(--v-theme-acento));
}

.cronologia__anio + .cronologia__anio {
  margin-top: 40px;
}

.cronologia__marca-anio {
  position: relative;
  margin: 0;
  display: inline-block;
  padding: 2px 12px;
  border: 2px solid rgb(var(--v-theme-acento));
  border-radius: 4px;
  background-color: rgb(var(--v-theme-background));
  color: rgb(var(--v-theme-acento));
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
}

/* Punt de l'any sobre l'eix (mòbil). */
.cronologia__marca-anio::before {
  content: '';
  position: absolute;
  top: calc(50% - 8px);
  left: -31px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: rgb(var(--v-theme-acento));
}

.cronologia__eventos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.cronologia__evento {
  position: relative;
}

/* Punt de cada esdeveniment sobre l'eix (mòbil). */
.cronologia__evento::before {
  content: '';
  position: absolute;
  top: 24px;
  left: -28px;
  width: 10px;
  height: 10px;
  border: 2px solid rgb(var(--v-theme-acento));
  border-radius: 50%;
  background-color: rgb(var(--v-theme-background));
}

/*
 * Escriptori: l'eix al mig, les marques d'any centrades a sobre i les
 * targetes alternades a banda i banda.
 */
@media (min-width: 960px) {
  .cronologia__linea {
    padding-left: 0;
  }

  .cronologia__linea::before {
    left: calc(50% - 1.5px);
  }

  .cronologia__anio {
    display: grid;
    justify-items: center;
  }

  .cronologia__marca-anio::before {
    display: none;
  }

  .cronologia__eventos {
    justify-self: stretch;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    column-gap: 64px;
  }

  .cronologia__evento--izquierda {
    grid-column: 1;
  }

  .cronologia__evento--derecha {
    grid-column: 2;
  }

  .cronologia__evento--izquierda::before {
    left: auto;
    right: -39px;
  }

  .cronologia__evento--derecha::before {
    left: -39px;
  }
}

/*
 * Transició en canviar de dècada o de filtre: les targetes noves entren amb un
 * fos i un desplaçament breu, escalonats. Sense moviment si l'usuari ho
 * demana (`prefers-reduced-motion: reduce`).
 */
@keyframes cronologia-entrada {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.cronologia__linea--animada .cronologia__evento {
  animation: cronologia-entrada 240ms ease-out both;
  animation-delay: calc(var(--cronologia-escalon, 0) * 40ms);
}

@media (prefers-reduced-motion: reduce) {
  .cronologia__linea--animada .cronologia__evento {
    animation: none;
  }
}
</style>
