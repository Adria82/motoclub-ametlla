<script setup lang="ts">
// Pàgina que es mostra quan l'adreça no correspon a cap ruta.
</script>

<template>
  <v-container>
    <h1>{{ $t('noEncontrada.titulo') }}</h1>
    <p>{{ $t('noEncontrada.descripcion') }}</p>
    <router-link :to="{ name: 'inicio' }">{{ $t('noEncontrada.volverInicio') }}</router-link>
  </v-container>
</template>
