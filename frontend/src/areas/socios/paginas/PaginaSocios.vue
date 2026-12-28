<script setup lang="ts">
// Pàgina principal de l'àrea privada de socis. De moment només mostra el títol
// i un missatge que diu que l'àrea encara no té contingut (també al prototip
// publicat a GitHub Pages).
</script>

<template>
  <v-container>
    <h1>{{ $t('socios.titulo') }}</h1>
    <p class="mt-4" data-prueba="area-no-disponible">{{ $t('socios.noDisponible') }}</p>
  </v-container>
</template>
