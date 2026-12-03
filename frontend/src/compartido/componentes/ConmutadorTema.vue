<script setup lang="ts">
// Botó commutador del tema clar.
//
// Alterna el tema global entre `carbon` (fosc, per defecte) i `papel` (clar)
// i desa la preferència al navegador (`compartido/tema/preferencia.ts`).
// És un botó de commutació accessible: l'etiqueta no canvia ("Tema clar") i
// l'estat el diu `aria-pressed`. La icona és decorativa.
import { computed } from 'vue'
import { useTheme } from 'vuetify'

import { ICONOS } from '@/compartido/tema/iconos'
import { guardarPreferenciaTema } from '@/compartido/tema/preferencia'
import type { NombreTema } from '@/compartido/tema/temas'

const tema = useTheme()

/** Indica si el tema clar és l'actiu. */
const temaClaroActivo = computed(() => tema.global.name.value === 'papel')

/** Canvia de tema i en desa la preferència. */
async function conmutar() {
  const nuevoTema: NombreTema = temaClaroActivo.value ? 'carbon' : 'papel'
  await tema.change(nuevoTema)
  guardarPreferenciaTema(nuevoTema)
}
</script>

<template>
  <v-btn
    variant="outlined"
    :prepend-icon="ICONOS.temaClaro"
    :aria-pressed="temaClaroActivo ? 'true' : 'false'"
    data-prueba="conmutador-tema"
    @click="conmutar"
  >
    {{ $t('comun.tema.temaClaro') }}
  </v-btn>
</template>
