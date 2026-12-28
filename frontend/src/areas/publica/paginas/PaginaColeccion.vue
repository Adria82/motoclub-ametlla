<script setup lang="ts">
// Pàgina d'una col·lecció de l'arxiu (`/historia/colecciones/<slug>`): el nom,
// la descripció, els esdeveniments de la col·lecció i la seva galeria de
// fotografies i documents.
//
// Segueix el patró de la fitxa d'un esdeveniment (`PaginaFichaAcontecimiento`):
//
// - Les dades surten del repositori (`obtenerColeccion`), que ja les retorna
//   resoltes: els esdeveniments en ordre cronològic i els elements en l'ordre
//   de la col·lecció. La pertinença només es desa a la col·lecció: un
//   esdeveniment que és a diverses col·leccions és la mateixa entitat a totes.
// - Estats: carregant, sense connexió (amb «Torna-ho a provar»), no trobat i
//   contingut. Un slug amb un format que no és de slug es tracta com a no
//   trobat sense consultar el repositori. No trobat mostra la pàgina no
//   trobada (`PaginaNoEncontrada`) sense canviar l'adreça, i ho declara
//   (`usarMarcaPaginaNoEncontrada`) perquè el menú no marqui «La nostra
//   història».
// - A dalt, abans de l'`h1`, la ruta de migues: «Inici › La nostra història ›
//   Col·leccions › <nom>». Mentre carrega o sense connexió, l'últim element és
//   el títol genèric (el de l'`h1`); a no trobat no es mostra.
// - El títol de la pàgina és el nom de la col·lecció (`meta.tituloDinamico`):
//   es notifica quan les dades són a punt (`usarTituloPagina`).
// - Desplaçament (`meta.desplazamientoDiferido`): en tornar enrere des d'una
//   fitxa, l'enrutador espera que la pàgina avisi que ha pintat el contingut
//   (`usarDesplazamientoDiferido`) per recuperar la posició.
// - En passar d'una col·lecció a una altra, el component es reutilitza: la
//   pàgina torna a carregar quan canvia el slug, i una resposta tardana d'una
//   col·lecció anterior s'ignora. En desmuntar-se, s'ignoren totes les
//   càrregues en curs.
// - Una navegació a la mateixa col·lecció (només canvia la consulta o
//   l'ancoratge) no torna a carregar: és una navegació nova, que espera el seu
//   avís de contingut pintat i, si la pàgina mostra no trobat, la seva marca.
// - La descripció absent es mostra com a «Pendent de documentar». Una
//   col·lecció sense cap esdeveniment ni element mostra un missatge editorial
//   («encara no té contingut»), i una secció buida no es mostra.
// - Els esdeveniments són targetes (`TarjetaAcontecimiento`) que enllacen a la
//   fitxa sense estat de l'historial: la ruta de migues de la fitxa no canvia,
//   i el botó enrere del navegador torna a la col·lecció.
// - Una sola galeria (`TarjetaMultimedia`), en l'ordre de la col·lecció, amb un
//   visor (`VisorMultimedia`, muntat en obrir-lo per primer cop) que la recorre
//   en el mateix ordre i, en tancar-se, torna el focus a la miniatura.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { usarDesplazamientoDiferido } from '@/compartido/accesibilidad/desplazamientoDiferido'
import { enfocarTituloPrincipal } from '@/compartido/accesibilidad/navegacion'
import { usarMarcaPaginaNoEncontrada } from '@/compartido/accesibilidad/paginaNoEncontrada'
import { usarTituloPagina } from '@/compartido/accesibilidad/tituloPagina'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

import RutaMigas, { type ElementoMiga } from '../componentes/RutaMigas.vue'
import TarjetaAcontecimiento from '../componentes/archivo/TarjetaAcontecimiento.vue'
import TarjetaMultimedia from '../componentes/archivo/TarjetaMultimedia.vue'
import TextoPendiente from '../componentes/archivo/TextoPendiente.vue'
import VisorMultimedia from '../componentes/archivo/VisorMultimedia.vue'
import { RUTA_COLECCION } from '../nombresRutas'
import { rutaColecciones, rutaCronologia, rutaFichaAcontecimiento } from '../patrimonio/enlaces'
import { usarRepositorioPatrimonio } from '../patrimonio/inyeccion'
import type { ColeccionDetallada } from '../patrimonio/repositorio'
import { esSlugValido } from '../patrimonio/slugs'
import type { ElementoMultimedia } from '../patrimonio/tipos'
import PaginaNoEncontrada from './PaginaNoEncontrada.vue'

const props = defineProps<{
  /** Slug de la col·lecció (paràmetre de la ruta, sense descodificar a mà). */
  slug: string
}>()

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'sinConexion' }
  | { tipo: 'noEncontrado' }
  | { tipo: 'listo'; detalle: ColeccionDetallada }

const CLAVE_TITULO_GENERICO = 'publica.coleccion.titulo'

const repositorio = usarRepositorioPatrimonio()
const enrutador = useRouter()
const { prepararNotificacion } = usarTituloPagina()
const { prepararAviso } = usarDesplazamientoDiferido()
const { prepararMarca } = usarMarcaPaginaNoEncontrada()
const { t } = useI18n()
const claseTextura = usarTexturaTema()

const estado = ref<Estado>({ tipo: 'cargando' })
/** S'està tornant a provar després d'una fallada de connexió. */
const reintentando = ref(false)
/** Número de la darrera càrrega: les respostes de càrregues anteriors s'ignoren. */
let ultimaCarga = 0
/** Avís de contingut pintat de la navegació vigent, pendent de la càrrega en curs. */
let avisarListo: (() => void) | null = null
/** Marca de no trobat de la navegació vigent, pendent de la càrrega en curs. */
let marcarNoEncontrada: (() => void) | null = null

// En desmuntar-se, cap càrrega en curs no pot canviar res, tampoc el focus
// d'un reintent (que seria el d'una altra pàgina).
onBeforeUnmount(() => {
  ultimaCarga++
})

/**
 * Carrega la col·lecció del slug actual, en notifica el títol i, quan el
 * contingut és al document, avisa l'enrutador (desplaçament diferit). Si
 * `reintento`, la pàgina continua mostrant l'estat sense connexió (amb el botó
 * `aria-disabled`) fins que arriba la resposta, i després porta el focus a
 * l'`h1`, perquè el botó desapareix.
 */
async function cargar(reintento = false) {
  const carga = ++ultimaCarga
  const notificar = prepararNotificacion()
  avisarListo = prepararAviso()
  marcarNoEncontrada = prepararMarca()
  const slug = props.slug
  let titulo: string
  if (!esSlugValido(slug)) {
    reintentando.value = false
    estado.value = { tipo: 'noEncontrado' }
    marcarNoEncontrada()
    marcarNoEncontrada = null
    titulo = t('noEncontrada.titulo')
  } else {
    if (reintento) {
      reintentando.value = true
    } else {
      estado.value = { tipo: 'cargando' }
    }
    const resultado = await repositorio.obtenerColeccion(slug)
    if (carga !== ultimaCarga) return
    reintentando.value = false
    switch (resultado.tipo) {
      case 'respuesta':
        estado.value = { tipo: 'listo', detalle: resultado.datos }
        titulo = resultado.datos.coleccion.nombre
        break
      case 'noEncontrado':
        estado.value = { tipo: 'noEncontrado' }
        marcarNoEncontrada?.()
        titulo = t('noEncontrada.titulo')
        break
      case 'sinConexion':
        estado.value = { tipo: 'sinConexion' }
        titulo = t(CLAVE_TITULO_GENERICO)
        break
    }
  }
  notificar(titulo)
  await nextTick()
  if (carga !== ultimaCarga) return
  marcarNoEncontrada = null
  avisarListo?.()
  avisarListo = null
  if (reintento && estado.value.tipo !== 'sinConexion') {
    enfocarTituloPrincipal()
  }
}

function reintentar() {
  if (reintentando.value) return
  void cargar(true)
}

const detalle = computed(() => (estado.value.tipo === 'listo' ? estado.value.detalle : null))

/**
 * Ruta de migues: inici, la cronologia, la llista de col·leccions i la
 * col·lecció. Mentre carrega o sense connexió, l'últim element és el títol
 * genèric (el mateix que l'`h1`).
 */
const migas = computed<ElementoMiga[]>(() => [
  { texto: t('publica.titulo'), destino: { name: 'inicio' } },
  { texto: t('publica.historia.titulo'), destino: rutaCronologia() },
  { texto: t('publica.colecciones.titulo'), destino: rutaColecciones() },
  { texto: detalle.value?.coleccion.nombre ?? t(CLAVE_TITULO_GENERICO) },
])

/** Clau del missatge de la regió d'estat, o `null` si no n'hi ha cap. */
const claveMensaje = computed(() => {
  if (estado.value.tipo === 'cargando' || reintentando.value) {
    return 'publica.coleccion.cargando'
  }
  if (estado.value.tipo === 'sinConexion') {
    return 'publica.coleccion.sinConexion'
  }
  return null
})

const acontecimientos = computed(() => detalle.value?.acontecimientos ?? [])
const multimedia = computed(() => detalle.value?.multimedia ?? [])
/** La col·lecció no té cap esdeveniment ni cap element. */
const sinContenido = computed(
  () => acontecimientos.value.length === 0 && multimedia.value.length === 0,
)

// --- Visor ---------------------------------------------------------------

/** El visor es munta en obrir-lo per primer cop (vegeu `PiePublico.vue`). */
const visorMontado = ref(false)
const visorAbierto = ref(false)
const indiceVisor = ref(0)
/** Miniatura que ha obert el visor, on torna el focus quan es tanca. */
let botonOrigen: HTMLElement | null = null

function abrirVisor(elemento: ElementoMultimedia, evento: MouseEvent) {
  botonOrigen = evento.currentTarget instanceof HTMLElement ? evento.currentTarget : null
  indiceVisor.value = Math.max(0, multimedia.value.indexOf(elemento))
  visorMontado.value = true
  visorAbierto.value = true
}

function alCerrarVisor() {
  botonOrigen?.focus()
  botonOrigen = null
}

/** En canviar de col·lecció, el visor es tanca i el focus el gestiona la navegació. */
function cerrarVisorSinFoco() {
  botonOrigen = null
  visorAbierto.value = false
}

// Una navegació a la mateixa col·lecció (p. ex. només amb un ancoratge) no
// canvia el contingut: està llesta quan ho estigui la càrrega en curs, o ara,
// i, si la pàgina mostra no trobat, s'ha de tornar a marcar. Un canvi de slug
// el gestiona la càrrega. Es vigila la ruta: en sortir de la pàgina, la ruta
// canvia abans que es desmunti, i aquesta ruta s'ignora.
watch(
  () => enrutador.currentRoute.value,
  (ruta) => {
    if (ruta.name !== RUTA_COLECCION || ruta.params.slug !== props.slug) return
    if (estado.value.tipo === 'cargando' || reintentando.value) {
      avisarListo = prepararAviso()
      marcarNoEncontrada = prepararMarca()
      return
    }
    const avisar = prepararAviso()
    if (estado.value.tipo === 'noEncontrado') {
      prepararMarca()()
    }
    void nextTick().then(avisar)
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
  <div class="coleccion" :class="claseTextura">
    <PaginaNoEncontrada v-if="estado.tipo === 'noEncontrado'" />

    <template v-else>
      <div class="coleccion__franja">
        <RutaMigas :elementos="migas" />

        <h1 v-if="detalle === null" class="coleccion__titulo">
          {{ $t(CLAVE_TITULO_GENERICO) }}
        </h1>
        <p
          role="status"
          aria-live="polite"
          class="coleccion__estado"
          data-prueba="coleccion-estado"
        >
          <template v-if="claveMensaje !== null">{{ $t(claveMensaje) }}</template>
        </p>
        <v-btn
          v-if="estado.tipo === 'sinConexion'"
          color="primary"
          :aria-disabled="reintentando ? 'true' : undefined"
          class="coleccion__reintentar"
          data-prueba="coleccion-reintentar"
          @click="reintentar"
        >
          {{ $t('publica.coleccion.reintentar') }}
        </v-btn>
      </div>

      <article v-if="detalle" class="coleccion__articulo" data-prueba="coleccion">
        <header class="coleccion__franja coleccion__cabecera">
          <p class="coleccion__antetitulo texto-titular text-acento">
            {{ $t('publica.coleccion.antetitulo') }}
          </p>
          <h1 class="coleccion__titulo">{{ detalle.coleccion.nombre }}</h1>
          <p class="coleccion__descripcion" data-prueba="coleccion-descripcion">
            <template v-if="detalle.coleccion.descripcion">{{
              detalle.coleccion.descripcion
            }}</template>
            <TextoPendiente v-else />
          </p>
          <p v-if="sinContenido" class="coleccion__vacia" data-prueba="coleccion-sin-contenido">
            {{ $t('publica.coleccion.sinContenido') }}
          </p>
        </header>

        <section
          v-if="acontecimientos.length > 0"
          class="coleccion__franja"
          aria-labelledby="coleccion-acontecimientos-titulo"
          data-prueba="coleccion-acontecimientos"
        >
          <h2 id="coleccion-acontecimientos-titulo" class="coleccion__subtitulo">
            {{ $t('publica.coleccion.acontecimientos.titulo') }}
          </h2>
          <ul class="coleccion__galeria" role="list">
            <li
              v-for="acontecimiento in acontecimientos"
              :key="acontecimiento.id"
              data-prueba="coleccion-acontecimiento"
            >
              <TarjetaAcontecimiento
                :acontecimiento="acontecimiento"
                :destino="rutaFichaAcontecimiento(acontecimiento.slug)"
                etiqueta-titulo="h3"
              />
            </li>
          </ul>
        </section>

        <section
          v-if="multimedia.length > 0"
          class="coleccion__franja"
          aria-labelledby="coleccion-multimedia-titulo"
          data-prueba="coleccion-multimedia"
        >
          <h2 id="coleccion-multimedia-titulo" class="coleccion__subtitulo">
            {{ $t('publica.coleccion.multimedia.titulo') }}
          </h2>
          <ul class="coleccion__galeria" role="list" data-prueba="coleccion-galeria">
            <li v-for="elemento in multimedia" :key="elemento.id">
              <TarjetaMultimedia :elemento="elemento" @abrir="abrirVisor(elemento, $event)" />
            </li>
          </ul>

          <VisorMultimedia
            v-if="visorMontado"
            v-model="visorAbierto"
            v-model:indice="indiceVisor"
            :elementos="multimedia"
            @cerrado="alCerrarVisor"
          />
        </section>
      </article>
    </template>
  </div>
</template>

<style scoped>
/* Mòbil primer: una columna de contingut, amb l'amplada màxima de la web pública. */
.coleccion__franja {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 840px) {
  .coleccion__franja {
    padding: 32px 24px;
  }
}

.coleccion__articulo > .coleccion__cabecera {
  padding-top: 0;
}

.coleccion__antetitulo {
  margin: 0;
  font-size: 1.25rem;
}

.coleccion__titulo {
  margin-top: 4px;
  font-size: clamp(2rem, 7vw, 3.25rem);
  overflow-wrap: anywhere;
}

.coleccion__estado {
  margin: 16px 0 0;
}

.coleccion__reintentar {
  margin-top: 16px;
}

.coleccion__reintentar:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.coleccion__descripcion,
.coleccion__vacia {
  max-width: 70ch;
  margin: 12px 0 0;
  font-size: 1.0625rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.coleccion__vacia {
  margin-top: 24px;
  font-weight: 600;
}

.coleccion__subtitulo {
  margin-bottom: 16px;
  font-size: clamp(1.75rem, 5vw, 2.25rem);
}

/* Graelles: una columna a mòbil, dues a partir de 600 px i tres a partir de 960 px. */
.coleccion__galeria {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .coleccion__galeria {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .coleccion__galeria {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
