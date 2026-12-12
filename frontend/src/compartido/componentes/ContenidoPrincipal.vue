<script setup lang="ts">
// Contingut principal de la pàgina (`<main>`), comú a les tres àrees.
//
// És el destí de l'enllaç "Salta al contingut" i el contenidor on es busca
// el títol (`h1`) que rep el focus en canviar de pàgina
// (`compartido/accesibilidad/navegacion.ts`). Només n'hi pot haver un per
// pàgina: el posa la maquetació de l'àrea o, si l'àrea no en té, `App.vue`.
import { ID_CONTENIDO_PRINCIPAL } from '@/compartido/accesibilidad/navegacion'
</script>

<template>
  <v-main :id="ID_CONTENIDO_PRINCIPAL" tabindex="-1" class="contenido-principal">
    <slot />
  </v-main>
</template>

<style scoped>
/*
 * El `main` i el títol només reben el focus per programa (no són
 * interactius): no hi cal l'indicador de focus dels controls.
 */
.contenido-principal:focus,
.contenido-principal :deep(h1:focus) {
  outline: none;
}
</style>
