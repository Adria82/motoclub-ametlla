<script setup lang="ts">
// Fitxa d'un esdeveniment de l'arxiu històric (`/historia/<slug>`): el relat,
// la data, el lloc, els protagonistes, les fotografies i els documents, les
// fonts, les col·leccions i l'esdeveniment anterior i el següent de la
// cronologia.
//
// - Les dades surten del repositori (`obtenerAcontecimiento`), que ja les
//   retorna resoltes. La pàgina només les presenta.
// - Estats: carregant, sense connexió (amb «Torna-ho a provar»), no trobat i
//   contingut. Un slug amb un format que no és de slug, o un segment reservat
//   de `/historia/<segment>` (`SEGMENTOS_RESERVADOS_HISTORIA`), es tracta com
//   a no trobat sense consultar el repositori. No trobat mostra la pàgina no
//   trobada (`PaginaNoEncontrada`) sense canviar l'adreça, i ho declara
//   (`usarMarcaPaginaNoEncontrada`) perquè el menú no marqui «La nostra
//   història».
// - A dalt, abans de l'`h1`, la ruta de migues (`RutaMigas`): «Inici › La
//   nostra història › <títol>». Mentre carrega o sense connexió, l'últim
//   element és el títol genèric (el de l'`h1`); a no trobat no es mostra (la
//   pàgina no trobada té la seva pròpia sortida a l'inici).
// - «La nostra història» torna a la cronologia, a la dècada de l'esdeveniment
//   i ancorada a la seva targeta (`rutaCronologiaDeAcontecimiento`). Si s'hi ha
//   arribat des de la cronologia, l'estat de l'historial porta la consulta
//   d'origen (`leerEstadoHistorialCronologia`, validada) i se'n conserven els
//   filtres si l'esdeveniment hi encaixa; si mostrava totes les dècades
//   (`decada=todas`), hi torna en lloc de la dècada de l'esdeveniment.
//   L'anterior i el següent propaguen aquest estat a la fitxa següent. Si s'hi
//   ha arribat des d'una col·lecció, la ruta de migues no canvia (el botó
//   enrere del navegador torna a la col·lecció).
// - El títol de la pàgina és el de l'esdeveniment (`meta.tituloDinamico`): es
//   notifica quan les dades són a punt (`usarTituloPagina`), que el posa a la
//   pestanya i, si s'hi ha arribat navegant, l'anuncia i enfoca l'`h1`. Un
//   sol `h1`: el títol genèric mentre carrega o sense connexió, el de
//   l'esdeveniment amb contingut, o el de la pàgina no trobada.
// - En passar d'una fitxa a una altra, el component es reutilitza: la pàgina
//   torna a carregar quan canvia el slug, i una resposta tardana d'una fitxa
//   anterior s'ignora. En desmuntar-se, s'ignoren totes les càrregues en
//   curs (tampoc no mouen el focus si eren un reintent).
// - Una navegació a la mateixa fitxa (només canvia la consulta o l'ancoratge)
//   no torna a carregar, però és una navegació nova: si la pàgina mostra no
//   trobat, la torna a marcar.
// - Un camp absent es mostra com a «Pendent de documentar» (`TextoPendiente`),
//   mai buit. El relat és text pla: un `<p>` per paràgraf, mai `v-html`.
// - Fotografies i documents: miniatures (`TarjetaMultimedia`) que obren un
//   visor (`VisorMultimedia`, un `v-dialog` muntat en obrir-lo per primer
//   cop). La imatge principal (el primer element, la mateixa que
//   `ResumenAcontecimiento.imagen`) es mostra més gran i a dalt, sigui quin
//   sigui el seu tipus, i no es repeteix a les llistes de fotografies i de
//   documents. Una llista buida no es mostra. El visor recorre els elements
//   en l'ordre de la pàgina (la principal, les fotografies i els documents)
//   i, en tancar-se, torna el focus a la miniatura que l'ha obert.
// - Col·leccions: cada col·lecció de l'esdeveniment enllaça a la seva pàgina
//   (`rutaColeccion`) i, al final de la secció, «Totes les col·leccions»
//   enllaça a la llista (`rutaColecciones`).
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { enfocarTituloPrincipal } from '@/compartido/accesibilidad/navegacion'
import { usarMarcaPaginaNoEncontrada } from '@/compartido/accesibilidad/paginaNoEncontrada'
import { usarTituloPagina } from '@/compartido/accesibilidad/tituloPagina'
import SeccionPapel from '@/compartido/componentes/SeccionPapel.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

import RutaMigas, { type ElementoMiga } from '../componentes/RutaMigas.vue'
import TarjetaMultimedia from '../componentes/archivo/TarjetaMultimedia.vue'
import TextoFechaHistorica from '../componentes/archivo/TextoFechaHistorica.vue'
import TextoPendiente from '../componentes/archivo/TextoPendiente.vue'
import VisorMultimedia from '../componentes/archivo/VisorMultimedia.vue'
import { RUTA_FICHA_ACONTECIMIENTO } from '../nombresRutas'
import {
  type ConsultaCronologia,
  destinoFichaAcontecimiento,
  leerEstadoHistorialCronologia,
  rutaColeccion,
  rutaColecciones,
  rutaCronologia,
  rutaCronologiaDeAcontecimiento,
} from '../patrimonio/enlaces'
import { claveTipoAcontecimiento } from '../patrimonio/etiquetas'
import { usarRepositorioPatrimonio } from '../patrimonio/inyeccion'
import { parrafosRelato } from '../patrimonio/relato'
import type { FichaAcontecimiento } from '../patrimonio/repositorio'
import { esSlugValido, SEGMENTOS_RESERVADOS_HISTORIA } from '../patrimonio/slugs'
import type { ElementoMultimedia } from '../patrimonio/tipos'
import PaginaNoEncontrada from './PaginaNoEncontrada.vue'

const props = defineProps<{
  /** Slug de l'esdeveniment (paràmetre de la ruta, sense descodificar a mà). */
  slug: string
}>()

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'sinConexion' }
  | { tipo: 'noEncontrado' }
  | { tipo: 'listo'; ficha: FichaAcontecimiento }

const CLAVE_TITULO_GENERICO = 'publica.fichaAcontecimiento.titulo'

const repositorio = usarRepositorioPatrimonio()
const enrutador = useRouter()
const { prepararNotificacion } = usarTituloPagina()
const { prepararMarca } = usarMarcaPaginaNoEncontrada()
const { t } = useI18n()
const claseTextura = usarTexturaTema()

const estado = ref<Estado>({ tipo: 'cargando' })
/** S'està tornant a provar després d'una fallada de connexió. */
const reintentando = ref(false)
/** Número de la darrera càrrega: les respostes de càrregues anteriors s'ignoren. */
let ultimaCarga = 0
/** Marca de no trobat de la navegació vigent, pendent de la càrrega en curs. */
let marcarNoEncontrada: (() => void) | null = null
/**
 * Consulta de la cronologia des d'on s'ha arribat a la fitxa (estat de
 * l'historial de la navegació), o `null` (entrada directa, pestanya nova…).
 */
const consultaOrigen = shallowRef<ConsultaCronologia | null>(null)

// En desmuntar-se, cap càrrega en curs no pot canviar res, tampoc el focus
// d'un reintent (que seria el d'una altra pàgina).
onBeforeUnmount(() => {
  ultimaCarga++
})

/**
 * Carrega la fitxa del slug actual i en notifica el títol. Si `reintento`, la
 * pàgina continua mostrant l'estat sense connexió (amb el botó
 * `aria-disabled`) fins que arriba la resposta, i després porta el focus a
 * l'`h1`, perquè el botó desapareix.
 */
async function cargar(reintento = false) {
  const carga = ++ultimaCarga
  const notificar = prepararNotificacion()
  marcarNoEncontrada = prepararMarca()
  const slug = props.slug
  if (!reintento) {
    consultaOrigen.value = leerEstadoHistorialCronologia(enrutador.options.history.state)
  }
  if (!esSlugValido(slug) || SEGMENTOS_RESERVADOS_HISTORIA.includes(slug)) {
    reintentando.value = false
    estado.value = { tipo: 'noEncontrado' }
    marcarNoEncontrada()
    marcarNoEncontrada = null
    notificar(t('noEncontrada.titulo'))
    return
  }
  if (reintento) {
    reintentando.value = true
  } else {
    estado.value = { tipo: 'cargando' }
  }
  const resultado = await repositorio.obtenerAcontecimiento(slug)
  if (carga !== ultimaCarga) {
    return
  }
  reintentando.value = false
  const marcar = marcarNoEncontrada
  marcarNoEncontrada = null
  let titulo: string
  switch (resultado.tipo) {
    case 'respuesta':
      estado.value = { tipo: 'listo', ficha: resultado.datos }
      titulo = resultado.datos.acontecimiento.titulo
      break
    case 'noEncontrado':
      estado.value = { tipo: 'noEncontrado' }
      marcar?.()
      titulo = t('noEncontrada.titulo')
      break
    case 'sinConexion':
      estado.value = { tipo: 'sinConexion' }
      titulo = t(CLAVE_TITULO_GENERICO)
      break
  }
  notificar(titulo)
  if (reintento && estado.value.tipo !== 'sinConexion') {
    await nextTick()
    if (carga === ultimaCarga) {
      enfocarTituloPrincipal()
    }
  }
}

function reintentar() {
  if (reintentando.value) return
  void cargar(true)
}

const ficha = computed(() => (estado.value.tipo === 'listo' ? estado.value.ficha : null))

/**
 * Adreça de la cronologia de la ruta de migues: amb la fitxa, la dècada de
 * l'esdeveniment (o totes, si la consulta d'origen les mostrava) ancorada a
 * la seva targeta (amb els filtres d'origen, si hi encaixa); mentre carrega
 * o sense connexió, la consulta d'origen, si n'hi ha.
 */
const destinoCronologia = computed(() => {
  if (ficha.value !== null) {
    return rutaCronologiaDeAcontecimiento(ficha.value.acontecimiento, consultaOrigen.value)
  }
  return rutaCronologia(consultaOrigen.value ?? {})
})

/**
 * Ruta de migues: inici, la cronologia i la fitxa. Mentre carrega o sense
 * connexió, l'últim element és el títol genèric (el mateix que l'`h1`), de
 * manera que la ruta no canvia de forma i ja permet sortir cap amunt.
 */
const migas = computed<ElementoMiga[]>(() => [
  { texto: t('publica.titulo'), destino: { name: 'inicio' } },
  { texto: t('publica.historia.titulo'), destino: destinoCronologia.value },
  { texto: ficha.value?.acontecimiento.titulo ?? t(CLAVE_TITULO_GENERICO) },
])

/** Clau del missatge de la regió d'estat, o `null` si no n'hi ha cap. */
const claveMensaje = computed(() => {
  if (estado.value.tipo === 'cargando' || reintentando.value) {
    return 'publica.fichaAcontecimiento.cargando'
  }
  if (estado.value.tipo === 'sinConexion') {
    return 'publica.fichaAcontecimiento.sinConexion'
  }
  return null
})

const parrafos = computed(() => {
  const relato = ficha.value?.acontecimiento.relato
  return relato === undefined ? [] : parrafosRelato(relato)
})

/** Imatge principal (el primer element), a dalt, sigui quin sigui el seu tipus. */
const principal = computed(() => ficha.value?.multimedia[0])
/** La resta d'elements, sense la principal. */
const secundarios = computed(() => ficha.value?.multimedia.slice(1) ?? [])
const fotografias = computed(() =>
  secundarios.value.filter((elemento) => elemento.tipo === 'fotografia'),
)
const documentos = computed(() =>
  secundarios.value.filter((elemento) => elemento.tipo !== 'fotografia'),
)
/** Elements del visor, en l'ordre de la pàgina. */
const elementosVisor = computed(() => [
  ...(principal.value === undefined ? [] : [principal.value]),
  ...fotografias.value,
  ...documentos.value,
])

// --- Visor ---------------------------------------------------------------

/** El visor es munta en obrir-lo per primer cop (vegeu `PiePublico.vue`). */
const visorMontado = ref(false)
const visorAbierto = ref(false)
const indiceVisor = ref(0)
/** Miniatura que ha obert el visor, on torna el focus quan es tanca. */
let botonOrigen: HTMLElement | null = null

function abrirVisor(elemento: ElementoMultimedia, evento: MouseEvent) {
  botonOrigen = evento.currentTarget instanceof HTMLElement ? evento.currentTarget : null
  indiceVisor.value = Math.max(0, elementosVisor.value.indexOf(elemento))
  visorMontado.value = true
  visorAbierto.value = true
}

function alCerrarVisor() {
  botonOrigen?.focus()
  botonOrigen = null
}

/** En canviar de fitxa, el visor es tanca i el focus el gestiona la navegació. */
function cerrarVisorSinFoco() {
  botonOrigen = null
  visorAbierto.value = false
}

// Una navegació a la mateixa fitxa (p. ex. només amb un ancoratge) no canvia
// el contingut, però la marca de no trobat és de cada navegació: es torna a
// marcar ara o, si carrega, quan acabi la càrrega en curs. Un canvi de slug el
// gestiona la càrrega. Es vigila la ruta: en sortir de la pàgina, la ruta
// canvia abans que es desmunti, i aquesta ruta s'ignora.
watch(
  () => enrutador.currentRoute.value,
  (ruta) => {
    if (ruta.name !== RUTA_FICHA_ACONTECIMIENTO || ruta.params.slug !== props.slug) return
    if (estado.value.tipo === 'cargando' || reintentando.value) {
      marcarNoEncontrada = prepararMarca()
    } else if (estado.value.tipo === 'noEncontrado') {
      prepararMarca()()
    }
  },
)

// Al final del `setup`, perquè la primera càrrega (`immediate`) ja tingui
// tot l'estat declarat.
watch(
  () => props.slug,
  () => {
    cerrarVisorSinFoco()
    void cargar()
  },
  { immediate: true },
)
</script>

<template>
  <div class="ficha-acontecimiento" :class="claseTextura">
    <PaginaNoEncontrada v-if="estado.tipo === 'noEncontrado'" />

    <template v-else>
      <div class="ficha-acontecimiento__franja">
        <RutaMigas :elementos="migas" />

        <h1 v-if="ficha === null" class="ficha-acontecimiento__titulo">
          {{ $t(CLAVE_TITULO_GENERICO) }}
        </h1>
        <p
          role="status"
          aria-live="polite"
          class="ficha-acontecimiento__estado"
          data-prueba="ficha-estado"
        >
          <template v-if="claveMensaje !== null">{{ $t(claveMensaje) }}</template>
        </p>
        <v-btn
          v-if="estado.tipo === 'sinConexion'"
          color="primary"
          :aria-disabled="reintentando ? 'true' : undefined"
          class="mt-4"
          data-prueba="ficha-reintentar"
          @click="reintentar"
        >
          {{ $t('publica.fichaAcontecimiento.reintentar') }}
        </v-btn>
      </div>

      <article v-if="ficha" class="ficha-acontecimiento__articulo" data-prueba="ficha">
        <header class="ficha-acontecimiento__franja ficha-acontecimiento__cabecera">
          <p class="ficha-acontecimiento__antetitulo texto-titular text-acento">
            {{ $t('publica.fichaAcontecimiento.antetitulo') }}
          </p>
          <h1 class="ficha-acontecimiento__titulo">{{ ficha.acontecimiento.titulo }}</h1>
          <dl class="ficha-acontecimiento__datos">
            <div class="ficha-acontecimiento__dato" data-prueba="ficha-tipo">
              <dt>{{ $t('publica.fichaAcontecimiento.datos.tipo') }}</dt>
              <dd>{{ $t(claveTipoAcontecimiento(ficha.acontecimiento.tipo)) }}</dd>
            </div>
            <div class="ficha-acontecimiento__dato" data-prueba="ficha-fecha">
              <dt>{{ $t('publica.fichaAcontecimiento.datos.fecha') }}</dt>
              <dd><TextoFechaHistorica :fecha="ficha.acontecimiento.fecha" /></dd>
            </div>
            <div class="ficha-acontecimiento__dato" data-prueba="ficha-lugar">
              <dt>{{ $t('publica.fichaAcontecimiento.datos.lugar') }}</dt>
              <dd>
                <template v-if="ficha.lugar">{{ ficha.lugar.nombre }}</template>
                <TextoPendiente v-else />
              </dd>
            </div>
          </dl>
        </header>

        <SeccionPapel tag="div" borde-superior borde-inferior>
          <div class="ficha-acontecimiento__franja ficha-acontecimiento__papel">
            <section
              class="ficha-acontecimiento__relato"
              aria-labelledby="ficha-relato-titulo"
              data-prueba="ficha-relato"
            >
              <h2 id="ficha-relato-titulo" class="ficha-acontecimiento__subtitulo">
                {{ $t('publica.fichaAcontecimiento.relato.titulo') }}
              </h2>
              <template v-if="parrafos.length > 0">
                <p v-for="(parrafo, posicion) in parrafos" :key="posicion">{{ parrafo }}</p>
              </template>
              <p v-else><TextoPendiente /></p>
            </section>

            <div class="ficha-acontecimiento__lateral">
              <section aria-labelledby="ficha-lugar-titulo" data-prueba="ficha-seccion-lugar">
                <h2 id="ficha-lugar-titulo" class="ficha-acontecimiento__subtitulo">
                  {{ $t('publica.fichaAcontecimiento.lugar.titulo') }}
                </h2>
                <template v-if="ficha.lugar">
                  <p class="ficha-acontecimiento__nombre">{{ ficha.lugar.nombre }}</p>
                  <p>
                    <template v-if="ficha.lugar.descripcion">{{
                      ficha.lugar.descripcion
                    }}</template>
                    <TextoPendiente v-else />
                  </p>
                </template>
                <p v-else><TextoPendiente /></p>
              </section>

              <section
                aria-labelledby="ficha-protagonistas-titulo"
                data-prueba="ficha-protagonistas"
              >
                <h2 id="ficha-protagonistas-titulo" class="ficha-acontecimiento__subtitulo">
                  {{ $t('publica.fichaAcontecimiento.protagonistas.titulo') }}
                </h2>
                <ul
                  v-if="ficha.protagonistas.length > 0"
                  class="ficha-acontecimiento__lista"
                  role="list"
                >
                  <li
                    v-for="persona in ficha.protagonistas"
                    :key="persona.id"
                    class="ficha-acontecimiento__persona"
                    data-prueba="ficha-protagonista"
                  >
                    <p class="ficha-acontecimiento__nombre">{{ persona.nombre }}</p>
                    <p>
                      <template v-if="persona.descripcion">{{ persona.descripcion }}</template>
                      <TextoPendiente v-else />
                    </p>
                  </li>
                </ul>
                <p v-else><TextoPendiente /></p>
              </section>
            </div>
          </div>
        </SeccionPapel>

        <section
          class="ficha-acontecimiento__franja"
          aria-labelledby="ficha-multimedia-titulo"
          data-prueba="ficha-multimedia"
        >
          <h2 id="ficha-multimedia-titulo" class="ficha-acontecimiento__subtitulo">
            {{ $t('publica.fichaAcontecimiento.multimedia.titulo') }}
          </h2>
          <p v-if="principal === undefined"><TextoPendiente /></p>
          <div v-else class="ficha-acontecimiento__principal" data-prueba="ficha-principal">
            <TarjetaMultimedia
              :elemento="principal"
              principal
              @abrir="abrirVisor(principal, $event)"
            />
          </div>

          <template v-if="fotografias.length > 0">
            <h3 class="ficha-acontecimiento__apartado">
              {{ $t('publica.fichaAcontecimiento.multimedia.fotografias') }}
            </h3>
            <ul
              class="ficha-acontecimiento__galeria"
              role="list"
              data-prueba="ficha-galeria-fotografias"
            >
              <li v-for="elemento in fotografias" :key="elemento.id">
                <TarjetaMultimedia :elemento="elemento" @abrir="abrirVisor(elemento, $event)" />
              </li>
            </ul>
          </template>

          <template v-if="documentos.length > 0">
            <h3 class="ficha-acontecimiento__apartado">
              {{ $t('publica.fichaAcontecimiento.multimedia.documentos') }}
            </h3>
            <ul
              class="ficha-acontecimiento__galeria"
              role="list"
              data-prueba="ficha-galeria-documentos"
            >
              <li v-for="elemento in documentos" :key="elemento.id">
                <TarjetaMultimedia :elemento="elemento" @abrir="abrirVisor(elemento, $event)" />
              </li>
            </ul>
          </template>

          <VisorMultimedia
            v-if="visorMontado"
            v-model="visorAbierto"
            v-model:indice="indiceVisor"
            :elementos="elementosVisor"
            @cerrado="alCerrarVisor"
          />
        </section>

        <div class="ficha-acontecimiento__franja ficha-acontecimiento__referencias">
          <section aria-labelledby="ficha-fuentes-titulo" data-prueba="ficha-fuentes">
            <h2 id="ficha-fuentes-titulo" class="ficha-acontecimiento__subtitulo">
              {{ $t('publica.fichaAcontecimiento.fuentes.titulo') }}
            </h2>
            <ul v-if="ficha.fuentes.length > 0" class="ficha-acontecimiento__lista" role="list">
              <li
                v-for="fuente in ficha.fuentes"
                :key="fuente.id"
                class="ficha-acontecimiento__fuente bg-surface"
                data-prueba="ficha-fuente"
              >
                <h3 class="ficha-acontecimiento__nombre-fuente">{{ fuente.titulo }}</h3>
                <p>
                  <template v-if="fuente.descripcion">{{ fuente.descripcion }}</template>
                  <TextoPendiente v-else />
                </p>
                <dl class="ficha-acontecimiento__datos-fuente">
                  <div>
                    <dt>{{ $t('publica.fichaAcontecimiento.fuentes.referencia') }}</dt>
                    <dd>
                      <template v-if="fuente.referencia">{{ fuente.referencia }}</template>
                      <TextoPendiente v-else />
                    </dd>
                  </div>
                  <div>
                    <dt>{{ $t('publica.fichaAcontecimiento.fuentes.fecha') }}</dt>
                    <dd>
                      <TextoFechaHistorica v-if="fuente.fecha" :fecha="fuente.fecha" />
                      <TextoPendiente v-else />
                    </dd>
                  </div>
                </dl>
              </li>
            </ul>
            <p v-else><TextoPendiente /></p>
          </section>

          <section aria-labelledby="ficha-colecciones-titulo" data-prueba="ficha-colecciones">
            <h2 id="ficha-colecciones-titulo" class="ficha-acontecimiento__subtitulo">
              {{ $t('publica.fichaAcontecimiento.colecciones.titulo') }}
            </h2>
            <ul v-if="ficha.colecciones.length > 0" class="ficha-acontecimiento__lista" role="list">
              <li
                v-for="coleccion in ficha.colecciones"
                :key="coleccion.id"
                data-prueba="ficha-coleccion"
              >
                <router-link
                  :to="rutaColeccion(coleccion.slug)"
                  class="ficha-acontecimiento__enlace-coleccion"
                >
                  {{ coleccion.nombre }}
                </router-link>
                <p>
                  <template v-if="coleccion.descripcion">{{ coleccion.descripcion }}</template>
                  <TextoPendiente v-else />
                </p>
              </li>
            </ul>
            <p v-else>{{ $t('publica.fichaAcontecimiento.colecciones.ninguna') }}</p>
            <v-btn
              :to="rutaColecciones()"
              color="acento"
              variant="outlined"
              :append-icon="ICONOS.avanzar"
              class="ficha-acontecimiento__todas-colecciones"
              data-prueba="ficha-todas-colecciones"
            >
              {{ $t('publica.fichaAcontecimiento.colecciones.todas') }}
            </v-btn>
          </section>
        </div>

        <nav
          v-if="ficha.anterior || ficha.siguiente"
          class="ficha-acontecimiento__franja"
          :aria-label="$t('publica.fichaAcontecimiento.cronologia.etiqueta')"
          data-prueba="ficha-cronologia"
        >
          <ul class="ficha-acontecimiento__cronologia" role="list">
            <li v-if="ficha.anterior" class="ficha-acontecimiento__paso">
              <router-link
                :to="destinoFichaAcontecimiento(ficha.anterior.slug, consultaOrigen)"
                rel="prev"
                class="ficha-acontecimiento__enlace-paso bg-surface"
                data-prueba="ficha-anterior"
              >
                <span class="ficha-acontecimiento__sentido texto-titular text-acento">
                  <v-icon :icon="ICONOS.retroceder" size="small" />
                  {{ $t('publica.fichaAcontecimiento.cronologia.anterior') }}
                </span>
                {{ ' ' }}
                <TextoFechaHistorica
                  :fecha="ficha.anterior.fecha"
                  solo-anio
                  class="ficha-acontecimiento__anio-paso texto-titular"
                />
                {{ ' ' }}
                <span class="ficha-acontecimiento__titulo-paso">{{ ficha.anterior.titulo }}</span>
              </router-link>
            </li>
            <li
              v-if="ficha.siguiente"
              class="ficha-acontecimiento__paso ficha-acontecimiento__paso--siguiente"
            >
              <router-link
                :to="destinoFichaAcontecimiento(ficha.siguiente.slug, consultaOrigen)"
                rel="next"
                class="ficha-acontecimiento__enlace-paso bg-surface"
                data-prueba="ficha-siguiente"
              >
                <span class="ficha-acontecimiento__sentido texto-titular text-acento">
                  {{ $t('publica.fichaAcontecimiento.cronologia.siguiente') }}
                  <v-icon :icon="ICONOS.avanzar" size="small" />
                </span>
                {{ ' ' }}
                <TextoFechaHistorica
                  :fecha="ficha.siguiente.fecha"
                  solo-anio
                  class="ficha-acontecimiento__anio-paso texto-titular"
                />
                {{ ' ' }}
                <span class="ficha-acontecimiento__titulo-paso">{{ ficha.siguiente.titulo }}</span>
              </router-link>
            </li>
          </ul>
        </nav>
      </article>
    </template>
  </div>
</template>

<style scoped>
/* Mòbil primer: una columna de contingut, amb l'amplada màxima de la web pública. */
.ficha-acontecimiento__franja {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 840px) {
  .ficha-acontecimiento__franja {
    padding: 32px 24px;
  }
}

.ficha-acontecimiento__articulo > .ficha-acontecimiento__cabecera {
  padding-top: 0;
}

.ficha-acontecimiento__enlace-coleccion:focus-visible,
.ficha-acontecimiento__enlace-paso:focus-visible,
.ficha-acontecimiento__todas-colecciones:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.ficha-acontecimiento__antetitulo {
  font-size: 1.25rem;
}

.ficha-acontecimiento__titulo {
  margin-top: 4px;
  font-size: clamp(2rem, 7vw, 3.25rem);
  overflow-wrap: anywhere;
}

.ficha-acontecimiento__estado {
  margin: 16px 0 0;
}

/* Dades de la capçalera: una columna a mòbil, en línia a partir de 600 px. */
.ficha-acontecimiento__datos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px 32px;
  margin: 20px 0 0;
}

@media (min-width: 600px) {
  .ficha-acontecimiento__datos {
    grid-template-columns: repeat(3, auto);
    justify-content: start;
  }
}

.ficha-acontecimiento__dato dt {
  font-family: var(--mc-fuente-titular);
  font-size: 0.9375rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.ficha-acontecimiento__dato dd {
  margin: 0;
  font-size: 1.125rem;
  overflow-wrap: anywhere;
}

/* Relat i lateral (lloc i protagonistes) sobre el paper. */
.ficha-acontecimiento__papel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}

@media (min-width: 840px) {
  .ficha-acontecimiento__papel {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}

.ficha-acontecimiento__relato p {
  max-width: 70ch;
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.ficha-acontecimiento__relato p + p {
  margin-top: 1em;
}

/* Els espais entre blocs els donen els `gap` de les graelles i les llistes. */
.ficha-acontecimiento__lateral p,
.ficha-acontecimiento__lista p,
.ficha-acontecimiento__antetitulo {
  margin: 0;
}

.ficha-acontecimiento__lateral section p + p,
.ficha-acontecimiento__persona p + p {
  margin-top: 4px;
}

.ficha-acontecimiento__lateral {
  display: grid;
  align-content: start;
  gap: 32px;
}

.ficha-acontecimiento__subtitulo {
  margin-bottom: 12px;
  font-size: clamp(1.75rem, 5vw, 2.25rem);
}

.ficha-acontecimiento__apartado {
  margin: 24px 0 12px;
  font-size: 1.5rem;
}

.ficha-acontecimiento__nombre {
  font-weight: 700;
  overflow-wrap: anywhere;
}

.ficha-acontecimiento__lista {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Imatge principal: a dalt, amb l'amplada de dues columnes de la galeria a partir de 960 px. */
@media (min-width: 960px) {
  .ficha-acontecimiento__principal {
    /* Dues de tres columnes amb un espai de 24 px entre elles. */
    max-width: calc(200% / 3 - 8px);
  }
}

/* Galeria: una columna a mòbil, dues a partir de 600 px i tres a partir de 960 px. */
.ficha-acontecimiento__galeria {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .ficha-acontecimiento__galeria {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .ficha-acontecimiento__galeria {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Fonts i col·leccions: una columna a mòbil, dues a partir de 840 px. */
.ficha-acontecimiento__referencias {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}

@media (min-width: 840px) {
  .ficha-acontecimiento__referencias {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}

.ficha-acontecimiento__fuente {
  display: grid;
  gap: 8px;
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
}

.ficha-acontecimiento__nombre-fuente {
  font-size: 1.25rem;
  overflow-wrap: anywhere;
}

.ficha-acontecimiento__datos-fuente {
  display: grid;
  gap: 8px;
  margin: 0;
}

.ficha-acontecimiento__datos-fuente dt {
  font-weight: 700;
}

.ficha-acontecimiento__datos-fuente dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.ficha-acontecimiento__todas-colecciones {
  max-width: 100%;
  margin-top: 16px;
}

.ficha-acontecimiento__enlace-coleccion {
  display: inline-block;
  min-height: 44px;
  padding: 8px 0;
  border-radius: 4px;
  font-family: var(--mc-fuente-titular);
  font-size: 1.25rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

/* Anterior i següent: una columna a mòbil, dues a partir de 600 px. */
.ficha-acontecimiento__cronologia {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .ficha-acontecimiento__cronologia {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ficha-acontecimiento__paso--siguiente {
    grid-column: 2;
    text-align: right;
  }
}

/*
 * Cada enllaç és un bloc (no flexible), perquè els espais entre el sentit,
 * l'any i el títol es pintin i el nom accessible els separi.
 */
.ficha-acontecimiento__enlace-paso {
  display: block;
  height: 100%;
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.ficha-acontecimiento__sentido {
  display: block;
  font-size: 1.125rem;
}

.ficha-acontecimiento__anio-paso {
  display: inline-block;
  margin-right: 8px;
  font-size: 1.25rem;
}

.ficha-acontecimiento__titulo-paso {
  overflow-wrap: anywhere;
  text-decoration: underline;
}

.ficha-acontecimiento__enlace-paso:hover .ficha-acontecimiento__titulo-paso {
  text-decoration-thickness: 2px;
}
</style>
