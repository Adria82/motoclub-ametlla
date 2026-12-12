<script setup lang="ts">
// Botó commutador del tema.
//
// Alterna el tema global entre `carbon` (fosc, per defecte) i `papel` (clar)
// i desa la preferència al navegador (`compartido/tema/preferencia.ts`).
// L'etiqueta i la icona indiquen l'acció, és a dir, el tema contrari a
// l'actiu: "Tema clar" (sol) amb `carbon` i "Tema fosc" (lluna) amb `papel`.
// Com que l'etiqueta ja canvia, és un botó d'acció normal, sense
// `aria-pressed` (si no, un lector de pantalla llegiria "Tema fosc, premut").
// El tema actiu es llegeix del tema global de Vuetify, no del
// `v-theme-provider` que l'envolti (p. ex. una `SeccionPapel` dins d'una
// pàgina fosca): el botó sempre alterna el tema de tota l'aplicació.
// La icona és decorativa.
import { computed } from 'vue'
import { useTheme } from 'vuetify'

import { ICONOS } from '@/compartido/tema/iconos'
import { guardarPreferenciaTema } from '@/compartido/tema/preferencia'
import type { NombreTema } from '@/compartido/tema/temas'

const tema = useTheme()

/** Indica si el tema clar és l'actiu (al tema global). */
const temaClaroActivo = computed(() => tema.global.name.value === 'papel')

/** Icona de l'acció: lluna si passarà al fosc, sol si passarà al clar. */
const icono = computed(() => (temaClaroActivo.value ? ICONOS.temaOscuro : ICONOS.temaClaro))

/** Canvia de tema i en desa la preferència. */
async function conmutar() {
  const nuevoTema: NombreTema = temaClaroActivo.value ? 'carbon' : 'papel'
  await tema.change(nuevoTema)
  guardarPreferenciaTema(nuevoTema)
}
</script>

<template>
  <v-btn variant="outlined" :prepend-icon="icono" data-prueba="conmutador-tema" @click="conmutar">
    {{ temaClaroActivo ? $t('comun.tema.temaOscuro') : $t('comun.tema.temaClaro') }}
  </v-btn>
</template>
