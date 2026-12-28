<script setup lang="ts">
// Llista de les col·leccions temàtiques de l'arxiu (`/historia/colecciones`).
//
// - Les dades surten del repositori (`listarColecciones`), en l'ordre en què
//   s'han de presentar. La pàgina només les presenta, en una graella de
//   targetes (`TarjetaColeccion`): portada, nom enllaçat a la col·lecció i
//   descripció. No hi ha comptadors (el resum de la col·lecció no en porta).
// - A dalt, abans de l'`h1`, la ruta de migues: «Inici › La nostra història ›
//   Col·leccions».
// - Estats en una sola regió `role="status"` sempre present: carregant, sense
//   connexió (amb «Torna-ho a provar») i sense cap col·lecció. Amb contingut,
//   es buida.
// - Desplaçament (`meta.desplazamientoDiferido`): en tornar enrere des d'una
//   col·lecció, l'enrutador espera que la pàgina avisi que ha pintat les
//   targetes (`usarDesplazamientoDiferido`) per recuperar la posició. Una
//   navegació que no canvia el contingut (la mateixa ruta) n'avisa de seguida.
// - Un comptador de càrregues descarta les respostes tardanes, també en
//   desmuntar la pàgina.
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { usarDesplazamientoDiferido } from '@/compartido/accesibilidad/desplazamientoDiferido'
import { enfocarTituloPrincipal } from '@/compartido/accesibilidad/navegacion'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

import RutaMigas, { type ElementoMiga } from '../componentes/RutaMigas.vue'
import TarjetaColeccion from '../componentes/archivo/TarjetaColeccion.vue'
import { RUTA_COLECCIONES } from '../nombresRutas'
import { rutaCronologia } from '../patrimonio/enlaces'
import { usarRepositorioPatrimonio } from '../patrimonio/inyeccion'
import type { ResumenColeccion } from '../patrimonio/repositorio'

const repositorio = usarRepositorioPatrimonio()
const enrutador = useRouter()
const { t } = useI18n()
const { prepararAviso } = usarDesplazamientoDiferido()
const claseTextura = usarTexturaTema()

/** Col·leccions carregades, o `null` si encara no n'hi ha (carregant o sense connexió). */
const colecciones = shallowRef<readonly ResumenColeccion[] | null>(null)
const cargando = ref(true)
const sinConexion = ref(false)
/** S'està tornant a provar després d'una fallada de connexió. */
const reintentando = ref(false)

/** Número de la darrera càrrega: les respostes de càrregues anteriors s'ignoren. */
let ultimaCarga = 0
/** Avís de contingut pintat de la navegació vigent, pendent de la càrrega en curs. */
let avisarListo: (() => void) | null = null

onBeforeUnmount(() => {
  ultimaCarga++
})

/**
 * Carrega les col·leccions i, quan són al document, avisa l'enrutador
 * (desplaçament diferit). Si `reintento`, la regió d'estat diu que carrega,
 * el botó porta `aria-disabled` i, en acabar amb dades, el focus va a l'`h1`
 * (el botó desapareix).
 */
async function cargar(reintento = false) {
  const carga = ++ultimaCarga
  avisarListo = prepararAviso()
  cargando.value = true
  reintentando.value = reintento

  const resultado = await repositorio.listarColecciones()
  if (carga !== ultimaCarga) return

  if (resultado.tipo === 'respuesta') {
    colecciones.value = resultado.datos
    sinConexion.value = false
  } else {
    colecciones.value = null
    sinConexion.value = true
  }
  cargando.value = false
  reintentando.value = false

  await nextTick()
  if (carga !== ultimaCarga) return
  avisarListo?.()
  avisarListo = null
  if (reintento && !sinConexion.value) {
    enfocarTituloPrincipal()
  }
}

function reintentar() {
  if (reintentando.value) return
  void cargar(true)
}

/** Ruta de migues: inici, la cronologia i la llista de col·leccions. */
const migas = computed<ElementoMiga[]>(() => [
  { texto: t('publica.titulo'), destino: { name: 'inicio' } },
  { texto: t('publica.historia.titulo'), destino: rutaCronologia() },
  { texto: t('publica.colecciones.titulo') },
])

/** Clau del missatge de la regió d'estat, o `null` si no n'hi ha cap. */
const claveMensaje = computed(() => {
  if (cargando.value || reintentando.value) return 'publica.colecciones.cargando'
  if (sinConexion.value) return 'publica.colecciones.sinConexion'
  if (colecciones.value?.length === 0) return 'publica.colecciones.vacio'
  return null
})

// Una navegació a la mateixa pàgina (p. ex. amb una consulta) no canvia el
// contingut: està llesta quan ho estigui la càrrega en curs, o ara. Es vigila
// la ruta: en sortir de la pàgina, la ruta canvia abans que es desmunti, i
// aquesta ruta s'ignora.
watch(
  () => enrutador.currentRoute.value,
  (ruta) => {
    if (ruta.name !== RUTA_COLECCIONES) return
    if (cargando.value) {
      avisarListo = prepararAviso()
    } else {
      const avisar = prepararAviso()
      void nextTick().then(avisar)
    }
  },
)

// Al final del `setup`, perquè la càrrega ja tingui tot l'estat declarat.
void cargar()
</script>

<template>
  <div class="colecciones" :class="claseTextura">
    <div class="colecciones__franja colecciones__cabecera">
      <RutaMigas :elementos="migas" />

      <p class="colecciones__antetitulo texto-titular text-acento">
        {{ $t('publica.colecciones.antetitulo') }}
      </p>
      <h1 class="colecciones__titulo">{{ $t('publica.colecciones.titulo') }}</h1>
      <p class="colecciones__introduccion">{{ $t('publica.colecciones.introduccion') }}</p>

      <p
        role="status"
        aria-live="polite"
        class="colecciones__estado"
        data-prueba="colecciones-estado"
      >
        <template v-if="claveMensaje !== null">{{ $t(claveMensaje) }}</template>
      </p>
      <v-btn
        v-if="sinConexion"
        color="primary"
        :aria-disabled="reintentando ? 'true' : undefined"
        class="colecciones__reintentar"
        data-prueba="colecciones-reintentar"
        @click="reintentar"
      >
        {{ $t('publica.colecciones.reintentar') }}
      </v-btn>
    </div>

    <div v-if="colecciones && colecciones.length > 0" class="colecciones__franja">
      <ul class="colecciones__lista" role="list" data-prueba="colecciones-lista">
        <li v-for="coleccion in colecciones" :key="coleccion.id">
          <TarjetaColeccion :coleccion="coleccion" etiqueta-titulo="h2" />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
/* Mòbil primer: una columna de contingut, amb l'amplada màxima de la web pública. */
.colecciones__franja {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;
}

@media (min-width: 840px) {
  .colecciones__franja {
    padding: 32px 24px;
  }
}

.colecciones__cabecera p {
  margin: 0;
}

.colecciones__antetitulo {
  font-size: 1.25rem;
}

.colecciones__titulo {
  margin-top: 4px;
  font-size: clamp(2rem, 7vw, 3.25rem);
  overflow-wrap: anywhere;
}

.colecciones__cabecera .colecciones__introduccion {
  max-width: 70ch;
  margin-top: 12px;
  font-size: 1.0625rem;
  line-height: 1.6;
}

.colecciones__cabecera .colecciones__estado {
  margin-top: 16px;
}

.colecciones__reintentar {
  margin-top: 16px;
}

.colecciones__reintentar:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

/* Graella: una columna a mòbil, dues a partir de 600 px i tres a partir de 960 px. */
.colecciones__lista {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .colecciones__lista {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .colecciones__lista {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
