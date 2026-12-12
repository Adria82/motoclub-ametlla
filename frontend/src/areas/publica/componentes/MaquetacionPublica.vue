<script setup lang="ts">
// Maquetació de la web pública: capçalera, contingut principal i peu.
//
// És el component de la ruta pare de totes les rutes públiques
// (`areas/publica/rutas.ts`, amb `meta.maquetacionPropia`). Les pàgines es
// mostren dins del contingut principal (`main`).
import ContenidoPrincipal from '@/compartido/componentes/ContenidoPrincipal.vue'
import CabeceraPublica from './CabeceraPublica.vue'
import PiePublico from './PiePublico.vue'
</script>

<template>
  <CabeceraPublica />
  <ContenidoPrincipal>
    <router-view />
  </ContenidoPrincipal>
  <PiePublico />
</template>
