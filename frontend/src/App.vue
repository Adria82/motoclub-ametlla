<script setup lang="ts">
// Component arrel: el marc de Vuetify, les ajudes globals a la navegació i la
// pàgina de la ruta activa.
//
// Les rutes que tenen maquetació pròpia (`meta.maquetacionPropia`, p. ex. la
// web pública) ja posen la capçalera, el contingut principal i el peu. Les
// altres es mostren dins d'un contingut principal sense maquetació.
import { useRoute } from 'vue-router'

import ContenidoPrincipal from './compartido/componentes/ContenidoPrincipal.vue'
import NavegacionAccesible from './compartido/componentes/NavegacionAccesible.vue'

const ruta = useRoute()
</script>

<template>
  <v-app>
    <NavegacionAccesible />
    <router-view v-if="ruta.meta.maquetacionPropia" />
    <ContenidoPrincipal v-else>
      <router-view />
    </ContenidoPrincipal>
  </v-app>
</template>
