<script setup lang="ts">
// Pàgina principal de la gestió interna. De moment mostra el títol i l'estat
// de salut del sistema (backend i base de dades).
import IndicadorSalud from '../componentes/IndicadorSalud.vue'
</script>

<template>
  <v-container>
    <h1>{{ $t('gestion.titulo') }}</h1>
    <IndicadorSalud class="mt-4" />
  </v-container>
</template>
