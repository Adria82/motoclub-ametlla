<script setup lang="ts">
// Encapçalament d'una secció de la pàgina d'inici: una icona decorativa, el
// títol (`h2`) i un enllaç a la pàgina completa de la secció ("Veure calendari
// complet", "Totes les notícies").
import type { RouteLocationRaw } from 'vue-router'

import { ICONOS } from '@/compartido/tema/iconos'

defineProps<{
  /** `id` del títol, perquè la secció hi faci referència (`aria-labelledby`). */
  idTitulo: string
  claveTitulo: string
  /** Traç SVG de la icona (d'`ICONOS`). */
  icono: string
  destino: RouteLocationRaw
  claveEnlace: string
}>()
</script>

<template>
  <div class="encabezado-seccion">
    <h2 :id="idTitulo" class="encabezado-seccion__titulo">
      <v-icon :icon="icono" size="36" />
      <span>{{ $t(claveTitulo) }}</span>
    </h2>
    <router-link :to="destino" class="encabezado-seccion__enlace" data-prueba="enlace-seccion">
      <span>{{ $t(claveEnlace) }}</span>
      <v-icon :icon="ICONOS.avanzar" />
    </router-link>
  </div>
</template>

<style scoped>
.encabezado-seccion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
  margin-bottom: 24px;
}

.encabezado-seccion__titulo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: clamp(2rem, 6vw, 2.5rem);
}

/* Enllaç de text en `acento` (color dels enllaços), en la lletra dels titulars. */
.encabezado-seccion__enlace {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  border-radius: 4px;
  font-family: var(--mc-fuente-titular);
  font-size: 1.125rem;
  font-weight: 600;
}

.encabezado-seccion__enlace:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}
</style>
