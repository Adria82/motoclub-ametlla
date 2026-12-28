<script setup lang="ts">
// Pàgina principal de la gestió interna. De moment mostra el títol, un
// missatge que diu que l'àrea encara no té contingut (també al prototip
// publicat a GitHub Pages) i l'estat de salut del sistema (backend i base de
// dades).
import IndicadorSalud from '../componentes/IndicadorSalud.vue'
</script>

<template>
  <v-container>
    <h1>{{ $t('gestion.titulo') }}</h1>
    <p class="mt-4" data-prueba="area-no-disponible">{{ $t('gestion.noDisponible') }}</p>
    <IndicadorSalud class="mt-4" />
  </v-container>
</template>
