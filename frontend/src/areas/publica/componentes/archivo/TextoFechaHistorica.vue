<script setup lang="ts">
// Data històrica amb la seva precisió: "1979", "juny del 1979" o "17 de juny
// del 1979", amb "cap al …" o "(data aproximada)" si és aproximada
// (`formatoFechas.ts`, `claveFechaCompleta`). Una data exacta va en un
// `<time datetime>` amb la mateixa precisió; una aproximada, en un `<span>`,
// perquè no transmeti a les màquines una precisió que no té.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { claveFechaCompleta } from '../../patrimonio/etiquetas'
import { textoFechaHistorica, valorDatetime } from '../../patrimonio/formatoFechas'
import type { FechaHistorica } from '../../patrimonio/tipos'

const props = defineProps<{
  fecha: FechaHistorica
}>()

const { locale, t } = useI18n()

const texto = computed(() =>
  t(claveFechaCompleta(props.fecha), {
    fecha: textoFechaHistorica(props.fecha, locale.value),
  }),
)

const datetime = computed(() => valorDatetime(props.fecha))
</script>

<template>
  <time v-if="datetime !== null" :datetime="datetime">{{ texto }}</time>
  <span v-else>{{ texto }}</span>
</template>
