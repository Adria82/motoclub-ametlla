<script setup lang="ts">
// Text que substitueix un camp de l'arxiu pendent de documentar: mai no es
// mostra un camp buit. En cursiva i amb text secundari, perquè es distingeixi
// de les dades documentades.
import { CLAVE_PENDIENTE_DOCUMENTAR } from '../../patrimonio/etiquetas'
</script>

<template>
  <span class="texto-pendiente text-medium-emphasis" data-prueba="pendiente-documentar">{{
    $t(CLAVE_PENDIENTE_DOCUMENTAR)
  }}</span>
</template>

<style scoped>
.texto-pendiente {
  font-style: italic;
}
</style>
