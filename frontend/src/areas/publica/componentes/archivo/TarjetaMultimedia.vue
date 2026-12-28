<script setup lang="ts">
// Miniatura d'un element multimèdia de l'arxiu (fotografia, cartell, retall de
// premsa o document), amb el seu peu.
//
// - La imatge és un botó que obre el visor (`aria-haspopup="dialog"`). El seu
//   nom accessible diu el títol, el tipus i l'autenticitat ("Amplia … (Cartell,
//   Recreació artística)"): una recreació s'anuncia sempre com a tal.
// - El peu mostra, en text visible, l'etiqueta d'autenticitat, el títol, el
//   tipus, la data (si en té), la procedència i els drets d'ús.
// - Les recreacions artístiques porten, a més, un marc discontinu `acento` al
//   voltant de la imatge, que les distingeix del material d'època.
// - La imatge porta el text alternatiu de l'element i les mides del fitxer
//   (reserva l'espai mentre es carrega). Com que el nom del botó substitueix
//   el text alternatiu de la imatge, el botó el porta també com a descripció
//   (`aria-describedby`, a un text només per a lectors de pantalla).
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import { claveAutenticidad, claveTipoMultimedia } from '../../patrimonio/etiquetas'
import type { ElementoMultimedia } from '../../patrimonio/tipos'
import DatosMultimedia from './DatosMultimedia.vue'
import EtiquetaAutenticidad from './EtiquetaAutenticidad.vue'
import TextoFechaHistorica from './TextoFechaHistorica.vue'

const props = withDefaults(
  defineProps<{
    elemento: ElementoMultimedia
    /** Imatge principal de l'esdeveniment: es mostra més gran. */
    principal?: boolean
  }>(),
  { principal: false },
)

const emit = defineEmits<{
  /** S'ha activat la miniatura: cal obrir el visor amb aquest element. */
  abrir: [evento: MouseEvent]
}>()

const { t } = useI18n()
/** `id` del text alternatiu que descriu el botó. */
const idDescripcion = useId()

const nombreBoton = computed(() =>
  t('publica.fichaAcontecimiento.multimedia.ampliar', {
    titulo: props.elemento.titulo,
    tipo: t(claveTipoMultimedia(props.elemento.tipo)),
    autenticidad: t(claveAutenticidad(props.elemento.autenticidad)),
  }),
)
</script>

<template>
  <figure
    class="tarjeta-multimedia bg-surface"
    :class="{
      'tarjeta-multimedia--recreacion': elemento.autenticidad === 'recreacion',
      'tarjeta-multimedia--principal': principal,
    }"
    data-prueba="tarjeta-multimedia"
  >
    <button
      type="button"
      class="tarjeta-multimedia__boton"
      aria-haspopup="dialog"
      :aria-label="nombreBoton"
      :aria-describedby="idDescripcion"
      data-prueba="tarjeta-multimedia-boton"
      @click="emit('abrir', $event)"
    >
      <img
        :src="elemento.archivo.url"
        :alt="elemento.textoAlternativo"
        :width="elemento.archivo.ancho"
        :height="elemento.archivo.alto"
        class="tarjeta-multimedia__imagen"
        loading="lazy"
        decoding="async"
      />
    </button>
    <span :id="idDescripcion" class="d-sr-only" data-prueba="tarjeta-multimedia-descripcion">{{
      elemento.textoAlternativo
    }}</span>
    <figcaption class="tarjeta-multimedia__pie">
      <EtiquetaAutenticidad :autenticidad="elemento.autenticidad" />
      <p class="tarjeta-multimedia__titulo">{{ elemento.titulo }}</p>
      <p class="tarjeta-multimedia__tipo text-medium-emphasis">
        <span>{{ $t(claveTipoMultimedia(elemento.tipo)) }}</span>
        <template v-if="elemento.fecha">
          {{ ' · ' }}
          <TextoFechaHistorica :fecha="elemento.fecha" />
        </template>
      </p>
      <DatosMultimedia :elemento="elemento" />
    </figcaption>
  </figure>
</template>

<style scoped>
.tarjeta-multimedia {
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0;
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
}

/*
 * La imatge sencera, sense retallar (els documents són verticals), dins d'una
 * caixa de proporció fixa perquè les miniatures quedin alineades.
 */
.tarjeta-multimedia__boton {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  padding: 8px;
  border: 0;
  background-color: rgb(var(--v-theme-surface-light));
  cursor: zoom-in;
}

.tarjeta-multimedia__boton:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: -4px;
}

.tarjeta-multimedia__imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/*
 * Recreació artística: marc discontinu `acento` a l'interior de la caixa de
 * la imatge (més de 3:1 sobre `surface-light` als dos temes, com a element no
 * textual), a més de l'etiqueta plena del peu.
 */
.tarjeta-multimedia--recreacion .tarjeta-multimedia__boton {
  border: 4px dashed rgb(var(--v-theme-acento));
}

.tarjeta-multimedia__pie {
  display: grid;
  flex: 1;
  align-content: start;
  justify-items: start;
  gap: 8px;
  padding: 16px;
}

.tarjeta-multimedia__pie p {
  margin: 0;
}

.tarjeta-multimedia__titulo {
  font-family: var(--mc-fuente-titular);
  font-size: 1.25rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.tarjeta-multimedia__tipo {
  font-size: 0.9375rem;
}

@media (min-width: 600px) {
  .tarjeta-multimedia--principal .tarjeta-multimedia__boton {
    aspect-ratio: 16 / 9;
  }
}
</style>
