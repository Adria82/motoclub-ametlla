<script setup lang="ts">
// Secció de paper: aplica el tema clar `papel` al contingut, amb la textura
// de paper envellit i, opcionalment, les vores esquinçades.
//
// Dins de la secció, tots els tokens (`surface`, `primary`, `acento`…) són
// els del tema `papel`, de manera que els components hi tenen el contrast
// correcte sense fer res més.
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Element HTML de la secció. */
    tag?: string
    /** Vora superior esquinçada. */
    bordeSuperior?: boolean
    /** Vora inferior esquinçada. */
    bordeInferior?: boolean
    /** Textura de paper (a mòbil no es mostra mai). */
    textura?: boolean
  }>(),
  { tag: 'section', bordeSuperior: false, bordeInferior: false, textura: true },
)

const clases = computed(() => ({
  'seccion-papel': true,
  'textura-papel': props.textura,
  'borde-rasgado-superior': props.bordeSuperior && !props.bordeInferior,
  'borde-rasgado-inferior': props.bordeInferior && !props.bordeSuperior,
  'borde-rasgado-ambos': props.bordeSuperior && props.bordeInferior,
}))
</script>

<template>
  <v-theme-provider theme="papel" with-background :tag="tag" :class="clases">
    <slot />
  </v-theme-provider>
</template>
