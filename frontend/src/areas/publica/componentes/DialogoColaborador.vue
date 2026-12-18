<script setup lang="ts">
// Diàleg d'un col·laborador del peu: el logotip en gran, el nom (títol del
// diàleg) i la descripció de la col·laboració. Sense enllaços: no se n'ha
// facilitat cap URL.
//
// Un sol diàleg per a tots els col·laboradors: el peu (`PiePublico.vue`) li
// passa el seleccionat i en controla l'obertura (`v-model`). Vuetify el tanca
// amb Escapada i clicant fora; el botó «Tanca» també. El focus el torna el
// peu al botó del logotip quan el diàleg acaba de tancar-se (`afterLeave`),
// perquè els botons no són l'activador del diàleg.
//
// Segueix el tema actiu (targeta `surface`); el logotip va, com al peu, dins
// d'una caixa de paper clar (`surface` del tema `papel`), perquè els
// logotips porten fons blanc. El text alternatiu del logotip és buit: el nom
// ja és el títol visible del diàleg, just a sobre, i repetir-lo seria
// redundant per als lectors de pantalla.
import { useId } from 'vue'

import type { Colaborador } from '../pie/colaboradores'

defineProps<{
  /** Col·laborador que es mostra (el peu el conserva mentre el diàleg es tanca). */
  colaborador: Colaborador
}>()

const emit = defineEmits<{
  /** El diàleg ha acabat de tancar-se (després de la transició). */
  cerrado: []
}>()

const abierto = defineModel<boolean>({ required: true })

const idTitulo = useId()
</script>

<template>
  <v-dialog
    v-model="abierto"
    max-width="520"
    :aria-labelledby="idTitulo"
    data-prueba="dialogo-colaborador"
    @after-leave="emit('cerrado')"
  >
    <v-card class="dialogo-colaborador">
      <v-card-title :id="idTitulo" tag="h2" class="texto-titular dialogo-colaborador__titulo">
        {{ $t(colaborador.claveNombre) }}
      </v-card-title>

      <v-card-text>
        <v-theme-provider
          theme="papel"
          with-background
          class="dialogo-colaborador__caja bg-surface"
          data-prueba="dialogo-colaborador-caja"
        >
          <img
            :src="colaborador.logotipoGrande.url"
            :width="colaborador.logotipoGrande.ancho"
            :height="colaborador.logotipoGrande.alto"
            alt=""
            class="dialogo-colaborador__logotipo"
            decoding="async"
          />
        </v-theme-provider>
        <p class="dialogo-colaborador__descripcion" data-prueba="dialogo-colaborador-descripcion">
          {{ $t(colaborador.claveDescripcion) }}
        </p>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" data-prueba="dialogo-colaborador-cerrar" @click="abierto = false">
          {{ $t('publica.pie.colaboradores.cerrarDialogo') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.dialogo-colaborador__titulo {
  padding-top: 20px;
  font-size: 1.5rem;
  white-space: normal;
}

/*
 * Caixa del logotip: la mateixa vora que la del peu (vegeu
 * `PiePublico.vue`), que arriba al 3:1 respecte a la caixa i al `surface`
 * dels dos temes (ho comprova `PiePublico.spec.ts`). El logotip hi fa com a
 * molt 180 px d'alçada; els WebP grans en tenen el doble (2x).
 */
.dialogo-colaborador__caja {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 212px;
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.57);
  border-radius: 8px;
}

.dialogo-colaborador__logotipo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.dialogo-colaborador__descripcion {
  margin-top: 16px;
  font-size: 1rem;
}

/* A mòbil, la caixa s'encongeix perquè el diàleg no ocupi tota la pantalla. */
@media (max-width: 599.98px) {
  .dialogo-colaborador__caja {
    height: 164px;
  }
}
</style>
