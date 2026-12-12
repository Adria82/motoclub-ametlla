<script setup lang="ts">
// Ajudes globals a la navegació, per a les tres àrees (va a `App.vue`):
//
// - l'enllaç "Salta al contingut", que ha de ser el primer element
//   enfocable de la pàgina; només es veu quan té el focus;
// - la regió `aria-live` que anuncia la pàgina nova i el focus al títol en
//   canviar de ruta (`compartido/accesibilidad/navegacion.ts`).
import {
  enfocarContenidoPrincipal,
  ID_CONTENIDO_PRINCIPAL,
  usarNavegacionAccesible,
} from '@/compartido/accesibilidad/navegacion'

const { anuncio } = usarNavegacionAccesible()

/**
 * Porta el focus al contingut principal (`main`) sense canviar l'adreça:
 * amb l'historial HTML5, un `#ancoratge` passaria per l'enrutador com una
 * navegació nova.
 */
function saltarAlContenido() {
  const destino = enfocarContenidoPrincipal()
  destino?.scrollIntoView()
}
</script>

<template>
  <a
    :href="`#${ID_CONTENIDO_PRINCIPAL}`"
    class="enlace-salto d-sr-only-focusable"
    data-prueba="enlace-salto"
    @click.prevent="saltarAlContenido"
  >
    {{ $t('comun.navegacion.saltarAlContenido') }}
  </a>
  <div class="d-sr-only" role="status" aria-live="polite" data-prueba="anuncio-navegacion">
    {{ anuncio }}
  </div>
</template>

<style scoped>
/* Quan té el focus, l'enllaç es mostra damunt de tot, a dalt a l'esquerra. */
.enlace-salto:focus {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 10000;
  padding: 8px 16px;
  border-radius: 4px;
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-weight: 600;
  text-decoration: underline;
  outline: 3px solid rgb(var(--v-theme-on-background));
  outline-offset: 2px;
}
</style>
