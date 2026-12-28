<script setup lang="ts">
// Targeta d'un esdeveniment de l'arxiu (cronologia i pàgina d'una col·lecció):
// la imatge principal, el títol enllaçat a la fitxa, la data amb la seva
// precisió, el tipus i el resum.
//
// - Targeta enllaçada: l'enllaç és al títol i s'estén a tota la targeta amb un
//   `::after { inset: 0 }`, de manera que el nom accessible és només el títol.
//   El focus es dibuixa al `::after`.
// - Imatge: la principal de l'esdeveniment (`ResumenAcontecimiento.imagen`),
//   sencera (sense retallar) dins d'una caixa de proporció fixa, amb el seu
//   text alternatiu i l'etiqueta d'autenticitat en text visible al peu. Una
//   recreació artística porta, a més, el marc discontinu `acento` (com
//   `TarjetaMultimedia`): mai no es presenta com a material d'època. Sense
//   imatge, el marcador de posició del tema, decoratiu (`alt=""`), sense cap
//   etiqueta d'autenticitat (no és material de l'arxiu).
// - La data és la de l'esdeveniment amb la seva precisió (`TextoFechaHistorica`).
// - El resum és opcional: si no n'hi ha, no es mostra (la fitxa ja diu què
//   queda pendent de documentar).
import type { RouteLocationRaw } from 'vue-router'

import marcadorHorizontal from '@/compartido/tema/recursos/marcador-horizontal.svg'

import { claveTipoAcontecimiento } from '../../patrimonio/etiquetas'
import type { ResumenAcontecimiento } from '../../patrimonio/repositorio'
import EtiquetaAutenticidad from './EtiquetaAutenticidad.vue'
import TextoFechaHistorica from './TextoFechaHistorica.vue'

withDefaults(
  defineProps<{
    acontecimiento: ResumenAcontecimiento
    /** Destí de l'enllaç a la fitxa (adreça i, si cal, estat de l'historial). */
    destino: RouteLocationRaw
    /** Nivell del títol, segons on és la targeta dins de la pàgina. */
    etiquetaTitulo?: 'h3' | 'h4'
  }>(),
  { etiquetaTitulo: 'h3' },
)
</script>

<template>
  <article
    class="tarjeta-acontecimiento bg-surface"
    :class="{
      'tarjeta-acontecimiento--recreacion': acontecimiento.imagen?.autenticidad === 'recreacion',
    }"
    data-prueba="tarjeta-acontecimiento"
  >
    <figure v-if="acontecimiento.imagen" class="tarjeta-acontecimiento__figura">
      <div class="tarjeta-acontecimiento__marco">
        <img
          :src="acontecimiento.imagen.archivo.url"
          :alt="acontecimiento.imagen.textoAlternativo"
          :width="acontecimiento.imagen.archivo.ancho"
          :height="acontecimiento.imagen.archivo.alto"
          class="tarjeta-acontecimiento__imagen"
          loading="lazy"
          decoding="async"
          data-prueba="tarjeta-acontecimiento-imagen"
        />
      </div>
      <figcaption class="tarjeta-acontecimiento__pie-imagen">
        <EtiquetaAutenticidad :autenticidad="acontecimiento.imagen.autenticidad" />
      </figcaption>
    </figure>
    <div v-else class="tarjeta-acontecimiento__marco" data-prueba="tarjeta-acontecimiento-marcador">
      <img
        :src="marcadorHorizontal"
        alt=""
        width="800"
        height="600"
        class="tarjeta-acontecimiento__imagen"
        loading="lazy"
        decoding="async"
      />
    </div>

    <div class="tarjeta-acontecimiento__cuerpo">
      <component :is="etiquetaTitulo" class="tarjeta-acontecimiento__titulo">
        <router-link
          :to="destino"
          class="tarjeta-acontecimiento__enlace"
          data-prueba="tarjeta-acontecimiento-enlace"
        >
          {{ acontecimiento.titulo }}
        </router-link>
      </component>
      <p class="tarjeta-acontecimiento__datos">
        <TextoFechaHistorica
          :fecha="acontecimiento.fecha"
          class="tarjeta-acontecimiento__fecha"
          data-prueba="tarjeta-acontecimiento-fecha"
        />
        {{ ' · ' }}
        <span class="tarjeta-acontecimiento__tipo" data-prueba="tarjeta-acontecimiento-tipo">{{
          $t(claveTipoAcontecimiento(acontecimiento.tipo))
        }}</span>
      </p>
      <p v-if="acontecimiento.resumen" class="tarjeta-acontecimiento__resumen">
        {{ acontecimiento.resumen }}
      </p>
    </div>
  </article>
</template>

<style scoped>
.tarjeta-acontecimiento {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
}

.tarjeta-acontecimiento__figura {
  margin: 0;
}

/*
 * La imatge sencera, sense retallar (els cartells i els documents són
 * verticals), dins d'una caixa de proporció fixa: l'espai es reserva abans
 * que la imatge arribi, i la posició desada de la pàgina no varia.
 */
.tarjeta-acontecimiento__marco {
  aspect-ratio: 16 / 9;
  padding: 8px;
  background-color: rgb(var(--v-theme-surface-light));
}

/*
 * Recreació artística: marc discontinu `acento` a l'interior de la caixa de la
 * imatge (més de 3:1 sobre `surface-light` als dos temes, com a element no
 * textual), a més de l'etiqueta plena del peu.
 */
.tarjeta-acontecimiento--recreacion .tarjeta-acontecimiento__marco {
  border: 4px dashed rgb(var(--v-theme-acento));
}

.tarjeta-acontecimiento__imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tarjeta-acontecimiento__pie-imagen {
  padding: 12px 16px 0;
}

.tarjeta-acontecimiento__cuerpo {
  display: grid;
  gap: 8px;
  padding: 12px 16px 16px;
}

.tarjeta-acontecimiento__cuerpo p {
  margin: 0;
}

.tarjeta-acontecimiento__titulo {
  margin: 0;
  font-size: 1.375rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

/* Text de l'enllaç en el color del text de la targeta; subratllat en passar-hi. */
.tarjeta-acontecimiento__enlace {
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.tarjeta-acontecimiento__enlace:hover {
  text-decoration: underline;
}

/* L'enllaç cobreix tota la targeta. */
.tarjeta-acontecimiento__enlace::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 8px;
}

/* Focus: contorn `acento` sobre `surface` (parella AA, per tant més de 3:1). */
.tarjeta-acontecimiento__enlace:focus-visible {
  outline: none;
}

.tarjeta-acontecimiento__enlace:focus-visible::after {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: -3px;
}

/* El tipus, en `acento` sobre `surface` (parella AA). */
.tarjeta-acontecimiento__tipo {
  color: rgb(var(--v-theme-acento));
  font-family: var(--mc-fuente-titular);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.tarjeta-acontecimiento__datos {
  font-size: 0.9375rem;
}

.tarjeta-acontecimiento__fecha {
  font-weight: 600;
}

.tarjeta-acontecimiento__resumen {
  overflow-wrap: anywhere;
}
</style>
