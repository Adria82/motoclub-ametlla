<script setup lang="ts">
// Pàgina provisional per a les seccions públiques que encara no estan fetes.
//
// Una sola pàgina per a totes: el títol surt de la clau `meta.claveTitulo`
// de la ruta activa, de manera que coincideix amb el de la pestanya i amb
// l'entrada de la navegació.
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { claveTituloDeRuta } from '@/compartido/accesibilidad/navegacion'

const ruta = useRoute()

const claveTitulo = computed(() => claveTituloDeRuta(ruta))
</script>

<template>
  <v-container class="py-8">
    <h1>{{ $t(claveTitulo) }}</h1>
    <p class="mt-4">{{ $t('publica.enConstruccion.mensaje') }}</p>
    <p class="mt-4">
      <router-link :to="{ name: 'inicio' }">{{
        $t('publica.enConstruccion.volverInicio')
      }}</router-link>
    </p>
  </v-container>
</template>
