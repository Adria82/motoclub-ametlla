<script setup lang="ts">
// Logotip original del Moto Club l'Ametlla.
//
// Mostra la còpia exacta de `docs/projecte/img/logo.svg` (a
// `compartido/tema/recursos/logo.svg`) amb un `<img>`: mai incrustat ni amb
// `v-html`, i mai modificat. El text alternatiu es tradueix.
import { computed } from 'vue'

import urlLogotipo from '@/compartido/tema/recursos/logo.svg'

/** Proporcions del SVG original (`viewBox` 1160 × 859). */
const ANCHO_ORIGINAL = 1160
const ALTO_ORIGINAL = 859

const props = withDefaults(
  defineProps<{
    /** Amplada en píxels; l'alçada es calcula per mantenir les proporcions. */
    ancho?: number
    /**
     * Si el logotip acompanya un text que ja diu el nom del club, és
     * decoratiu: `alt` buit perquè el lector de pantalla no el repeteixi.
     */
    decorativo?: boolean
  }>(),
  { ancho: 160, decorativo: false },
)

const alto = computed(() => Math.round((props.ancho * ALTO_ORIGINAL) / ANCHO_ORIGINAL))
</script>

<template>
  <img
    :src="urlLogotipo"
    :alt="decorativo ? '' : $t('comun.logotipo.alternativo')"
    :width="ancho"
    :height="alto"
    class="logotipo-club"
    data-prueba="logotipo-club"
  />
</template>

<style scoped>
.logotipo-club {
  display: inline-block;
  max-width: 100%;
  height: auto;
}
</style>
