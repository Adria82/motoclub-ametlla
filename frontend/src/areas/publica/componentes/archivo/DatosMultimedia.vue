<script setup lang="ts">
// Dades d'un element multimèdia de l'arxiu: la procedència (amb l'autoria) i
// els drets d'ús i, a la versió `detallada` (visor), també el tipus, la data
// (si en té) i la descripció.
//
// Un camp pendent mai no surt buit: diu "Pendent de documentar"
// (`TextoPendiente`). Els elements amb els drets pendents es mostren igualment,
// amb "Drets d'ús: Pendent de documentar" visible (TD-037).
import { claveTipoMultimedia } from '../../patrimonio/etiquetas'
import type { ElementoMultimedia } from '../../patrimonio/tipos'
import TextoFechaHistorica from './TextoFechaHistorica.vue'
import TextoPendiente from './TextoPendiente.vue'

withDefaults(
  defineProps<{
    elemento: ElementoMultimedia
    /** Inclou el tipus, la data i la descripció. */
    detallada?: boolean
  }>(),
  { detallada: false },
)
</script>

<template>
  <dl class="datos-multimedia" data-prueba="datos-multimedia">
    <template v-if="detallada">
      <div class="datos-multimedia__dato">
        <dt>{{ $t('publica.fichaAcontecimiento.elemento.tipo') }}</dt>
        <dd>{{ $t(claveTipoMultimedia(elemento.tipo)) }}</dd>
      </div>
      <div v-if="elemento.fecha" class="datos-multimedia__dato">
        <dt>{{ $t('publica.fichaAcontecimiento.elemento.fecha') }}</dt>
        <dd><TextoFechaHistorica :fecha="elemento.fecha" /></dd>
      </div>
      <div class="datos-multimedia__dato">
        <dt>{{ $t('publica.fichaAcontecimiento.elemento.descripcion') }}</dt>
        <dd>
          <template v-if="elemento.descripcion">{{ elemento.descripcion }}</template>
          <TextoPendiente v-else />
        </dd>
      </div>
    </template>
    <div class="datos-multimedia__dato" data-prueba="dato-procedencia">
      <dt>{{ $t('publica.fichaAcontecimiento.elemento.procedencia') }}</dt>
      <dd>
        <template v-if="elemento.procedencia.estado === 'documentada'">{{
          elemento.procedencia.descripcion
        }}</template>
        <TextoPendiente v-else />
      </dd>
    </div>
    <div
      v-if="elemento.procedencia.estado === 'documentada'"
      class="datos-multimedia__dato"
      data-prueba="dato-autoria"
    >
      <dt>{{ $t('publica.fichaAcontecimiento.elemento.autoria') }}</dt>
      <dd>
        <template v-if="elemento.procedencia.autoria">{{ elemento.procedencia.autoria }}</template>
        <TextoPendiente v-else />
      </dd>
    </div>
    <div class="datos-multimedia__dato" data-prueba="dato-derechos">
      <dt>{{ $t('publica.fichaAcontecimiento.elemento.derechos') }}</dt>
      <dd>
        <template v-if="elemento.derechos.estado === 'documentados'">{{
          elemento.derechos.descripcion
        }}</template>
        <TextoPendiente v-else />
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.datos-multimedia {
  display: grid;
  gap: 8px;
  margin: 0;
  font-size: 0.9375rem;
}

.datos-multimedia__dato dt {
  font-weight: 700;
}

.datos-multimedia__dato dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
