<script setup lang="ts">
// Component arrel: el marc de Vuetify, les ajudes globals a la navegació i la
// pàgina de la ruta activa.
//
// Les rutes que tenen maquetació pròpia (`meta.maquetacionPropia`, p. ex. la
// web pública) ja posen la capçalera, el contingut principal i el peu. Les
// altres es mostren dins d'un contingut principal sense maquetació.
//
// A la compilació de previsualització (GitHub Pages), l'avís de prototip va
// damunt de totes les pàgines, després de les ajudes a la navegació perquè
// l'enllaç de salt continuï sent el primer element enfocable.
import { useRoute } from 'vue-router'

import AvisoPrevisualizacion from './compartido/componentes/AvisoPrevisualizacion.vue'
import ContenidoPrincipal from './compartido/componentes/ContenidoPrincipal.vue'
import NavegacionAccesible from './compartido/componentes/NavegacionAccesible.vue'
import { esPrevisualizacion } from './compartido/entorno'

const ruta = useRoute()
const mostrarAvisoPrevisualizacion = esPrevisualizacion()
</script>

<template>
  <v-app>
    <NavegacionAccesible />
    <AvisoPrevisualizacion v-if="mostrarAvisoPrevisualizacion" />
    <router-view v-if="ruta.meta.maquetacionPropia" />
    <ContenidoPrincipal v-else>
      <router-view />
    </ContenidoPrincipal>
  </v-app>
</template>
