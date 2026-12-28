<script setup lang="ts">
// Visor dels elements multimèdia d'una fitxa (`v-dialog`): l'element en gran,
// amb l'etiqueta d'autenticitat, les seves dades (tipus, data, descripció,
// procedència i drets) i la posició ("2 de 5").
//
// - Botons «Anterior» i «Següent», i també les fletxes esquerra i dreta del
//   teclat. El recorregut és circular: cap botó no es desactiva, de manera
//   que el focus no es perd mai. Amb un sol element no n'hi ha.
// - Una regió `aria-live` anuncia l'element nou en canviar: posició, títol i
//   autenticitat.
// - Vuetify el tanca amb Escapada i clicant fora; el botó «Tanca» també. La
//   pàgina torna el focus a la miniatura que l'ha obert quan s'acaba de
//   tancar (`cerrado`, després de la transició).
// - El títol (`h2`) és el de l'element i dona nom al diàleg.
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import { ICONOS } from '@/compartido/tema/iconos'

import { claveAutenticidad } from '../../patrimonio/etiquetas'
import type { ElementoMultimedia } from '../../patrimonio/tipos'
import DatosMultimedia from './DatosMultimedia.vue'
import EtiquetaAutenticidad from './EtiquetaAutenticidad.vue'

const props = defineProps<{
  /** Elements que es poden recórrer, en l'ordre de la pàgina. */
  elementos: readonly ElementoMultimedia[]
}>()

const emit = defineEmits<{
  /** El visor ha acabat de tancar-se (després de la transició). */
  cerrado: []
}>()

const abierto = defineModel<boolean>({ required: true })
/** Posició (des de 0) de l'element visible dins d'`elementos`. */
const indice = defineModel<number>('indice', { required: true })

const { t } = useI18n()
const idTitulo = useId()

const total = computed(() => props.elementos.length)
const elemento = computed(() => props.elementos[indice.value])

const anuncio = computed(() =>
  elemento.value === undefined
    ? ''
    : t('publica.fichaAcontecimiento.visor.posicionAccesible', {
        actual: indice.value + 1,
        total: total.value,
        titulo: elemento.value.titulo,
        autenticidad: t(claveAutenticidad(elemento.value.autenticidad)),
      }),
)

/** Avança (`1`) o retrocedeix (`-1`) un element, de manera circular. */
function mover(paso: 1 | -1) {
  if (total.value < 2) return
  indice.value = (indice.value + paso + total.value) % total.value
}

/** Fletxes esquerra i dreta: element anterior i següent. */
function alPulsarTecla(evento: KeyboardEvent) {
  if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return
  if (evento.key === 'ArrowLeft') {
    evento.preventDefault()
    mover(-1)
  } else if (evento.key === 'ArrowRight') {
    evento.preventDefault()
    mover(1)
  }
}
</script>

<template>
  <v-dialog
    v-model="abierto"
    max-width="960"
    scrollable
    :aria-labelledby="idTitulo"
    data-prueba="visor-multimedia"
    @after-leave="emit('cerrado')"
  >
    <v-card v-if="elemento" class="visor-multimedia" @keydown="alPulsarTecla">
      <v-card-title :id="idTitulo" tag="h2" class="visor-multimedia__titulo">
        {{ elemento.titulo }}
      </v-card-title>

      <v-card-text class="visor-multimedia__cuerpo">
        <p class="visor-multimedia__posicion" aria-hidden="true" data-prueba="visor-posicion">
          {{
            $t('publica.fichaAcontecimiento.visor.posicion', { actual: indice + 1, total: total })
          }}
        </p>
        <p class="d-sr-only" aria-live="polite" aria-atomic="true" data-prueba="visor-anuncio">
          {{ anuncio }}
        </p>
        <figure
          class="visor-multimedia__figura"
          :class="{
            'visor-multimedia__figura--recreacion': elemento.autenticidad === 'recreacion',
          }"
        >
          <div class="visor-multimedia__marco">
            <img
              :key="elemento.id"
              :src="elemento.archivo.url"
              :alt="elemento.textoAlternativo"
              :width="elemento.archivo.ancho"
              :height="elemento.archivo.alto"
              class="visor-multimedia__imagen"
              decoding="async"
            />
          </div>
          <figcaption class="visor-multimedia__pie">
            <EtiquetaAutenticidad :autenticidad="elemento.autenticidad" />
          </figcaption>
        </figure>
        <DatosMultimedia :elemento="elemento" detallada />
        <p v-if="total > 1" class="visor-multimedia__ayuda text-medium-emphasis">
          {{ $t('publica.fichaAcontecimiento.visor.ayudaTeclado') }}
        </p>
      </v-card-text>

      <v-card-actions class="visor-multimedia__acciones">
        <template v-if="total > 1">
          <v-btn
            variant="text"
            :prepend-icon="ICONOS.retroceder"
            data-prueba="visor-anterior"
            @click="mover(-1)"
          >
            {{ $t('publica.fichaAcontecimiento.visor.anterior') }}
          </v-btn>
          <v-btn
            variant="text"
            :append-icon="ICONOS.avanzar"
            data-prueba="visor-siguiente"
            @click="mover(1)"
          >
            {{ $t('publica.fichaAcontecimiento.visor.siguiente') }}
          </v-btn>
        </template>
        <v-spacer />
        <v-btn variant="text" data-prueba="visor-cerrar" @click="abierto = false">
          {{ $t('publica.fichaAcontecimiento.visor.cerrar') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.visor-multimedia__titulo {
  padding-top: 20px;
  font-size: 1.5rem;
  white-space: normal;
  overflow-wrap: anywhere;
}

.visor-multimedia__posicion {
  margin: 0 0 8px;
  font-family: var(--mc-fuente-titular);
  font-size: 1.125rem;
  font-weight: 600;
}

.visor-multimedia__figura {
  margin: 0 0 16px;
}

/* La imatge sencera, sense retallar ni ampliar, dins de l'alçada de la pantalla. */
.visor-multimedia__marco {
  display: flex;
  justify-content: center;
  padding: 8px;
  border-radius: 4px;
  background-color: rgb(var(--v-theme-surface-light));
}

.visor-multimedia__figura--recreacion .visor-multimedia__marco {
  border: 4px dashed rgb(var(--v-theme-acento));
}

.visor-multimedia__imagen {
  display: block;
  max-width: 100%;
  max-height: 60vh;
  width: auto;
  height: auto;
  object-fit: contain;
}

.visor-multimedia__pie {
  margin-top: 8px;
}

.visor-multimedia__ayuda {
  margin: 16px 0 0;
  font-size: 0.875rem;
}

/* A 360 px els tres botons poden no cabre en una línia. */
.visor-multimedia__acciones {
  flex-wrap: wrap;
}
</style>
