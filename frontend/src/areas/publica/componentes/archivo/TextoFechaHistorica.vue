<script setup lang="ts">
// Data històrica amb la seva precisió: "1979", "juny del 1979" o "17 de juny
// del 1979", amb "cap al …" o "(data aproximada)" si és aproximada
// (`formatoFechas.ts`, `claveFechaCompleta`). Una data exacta va en un
// `<time datetime>` amb la mateixa precisió; una aproximada, en un `<span>`,
// perquè no transmeti a les màquines una precisió que no té.
//
// Variant `solo-anio`: només l'any ("1979" o "cap al 1979",
// `claveAnioHistorico`), sigui quina sigui la precisió de la data (mai no
// s'inventa un mes ni un dia). Una data exacta porta `datetime="AAAA"`. La fan
// servir les llistes breus d'esdeveniments (la selecció de la pàgina d'inici)
// i les marques d'any de la cronologia.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { claveAnioHistorico, claveFechaCompleta } from '../../patrimonio/etiquetas'
import { textoFechaHistorica, valorDatetime } from '../../patrimonio/formatoFechas'
import type { FechaHistorica } from '../../patrimonio/tipos'

const props = withDefaults(
  defineProps<{
    fecha: FechaHistorica
    /** Mostra només l'any. */
    soloAnio?: boolean
  }>(),
  { soloAnio: false },
)

const { locale, t } = useI18n()

const texto = computed(() =>
  props.soloAnio
    ? t(claveAnioHistorico(props.fecha), { anio: props.fecha.anio })
    : t(claveFechaCompleta(props.fecha), {
        fecha: textoFechaHistorica(props.fecha, locale.value),
      }),
)

/** Amb `soloAnio`, el `datetime` només porta l'any (`AAAA`). */
const datetime = computed(() =>
  valorDatetime(
    props.soloAnio ? { anio: props.fecha.anio, aproximada: props.fecha.aproximada } : props.fecha,
  ),
)
</script>

<template>
  <time v-if="datetime !== null" :datetime="datetime">{{ texto }}</time>
  <span v-else>{{ texto }}</span>
</template>
