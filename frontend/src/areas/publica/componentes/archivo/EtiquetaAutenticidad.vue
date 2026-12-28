<script setup lang="ts">
// Etiqueta d'autenticitat d'un element de l'arxiu, sempre amb el text visible
// (`claveAutenticidad`): la icona i el color són decoratius i mai no són
// l'única indicació.
//
// Cada estat es distingeix també per la forma, no només pel color:
// - `autentico`: vora contínua;
// - `recreacion`: etiqueta plena en `acento` (amb `on-acento`, parella AA) i
//   vora discontínua; mai no comparteix l'estil de les altres;
// - `sinVerificar`: vora puntejada (no es presenta com a autèntic).
import { computed } from 'vue'

import { ICONOS } from '@/compartido/tema/iconos'

import { claveAutenticidad } from '../../patrimonio/etiquetas'
import type { Autenticidad } from '../../patrimonio/tipos'

const props = defineProps<{
  autenticidad: Autenticidad
}>()

const ICONO_AUTENTICIDAD: Record<Autenticidad, string> = {
  autentico: ICONOS.autentico,
  recreacion: ICONOS.recreacion,
  sinVerificar: ICONOS.sinVerificar,
}

const icono = computed(() => ICONO_AUTENTICIDAD[props.autenticidad])
</script>

<template>
  <span
    class="etiqueta-autenticidad"
    :class="[
      `etiqueta-autenticidad--${autenticidad}`,
      { 'bg-acento': autenticidad === 'recreacion' },
    ]"
    :data-autenticidad="autenticidad"
    data-prueba="etiqueta-autenticidad"
  >
    <v-icon :icon="icono" size="18" class="etiqueta-autenticidad__icono" />
    {{ ' ' }}
    <span>{{ $t(claveAutenticidad(autenticidad)) }}</span>
  </span>
</template>

<style scoped>
/* Sense `flex`, perquè l'espai entre la icona i el text es mantingui. */
.etiqueta-autenticidad {
  display: inline-block;
  padding: 2px 10px 2px 8px;
  border: 2px solid currentColor;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.5;
}

.etiqueta-autenticidad__icono {
  vertical-align: -3px;
}

.etiqueta-autenticidad--recreacion {
  border-style: dashed;
  border-color: rgb(var(--v-theme-on-acento));
}

.etiqueta-autenticidad--sinVerificar {
  border-style: dotted;
}
</style>
