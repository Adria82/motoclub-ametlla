<script setup lang="ts">
// Targeta d'una col·lecció de l'arxiu (llista de col·leccions): la portada, el
// nom enllaçat a la pàgina de la col·lecció i la descripció.
//
// - Targeta enllaçada (com `TarjetaAcontecimiento`): l'enllaç és al nom i
//   s'estén a tota la targeta amb un `::after { inset: 0 }`, de manera que el
//   nom accessible és només el nom. El focus es dibuixa al `::after`.
// - Portada: el primer element multimèdia de la col·lecció
//   (`ResumenColeccion.portada`), sencer (sense retallar) dins d'una caixa de
//   proporció fixa, amb el seu text alternatiu i l'etiqueta d'autenticitat en
//   text visible al peu. Una recreació artística porta, a més, el marc
//   discontinu `acento`: mai no es presenta com a material d'època. Sense
//   portada, el marcador de posició del tema, decoratiu (`alt=""`), sense cap
//   etiqueta d'autenticitat (no és material de l'arxiu).
// - La descripció absent es mostra com a «Pendent de documentar».
// - L'adreça es construeix amb `rutaColeccion` (`patrimonio/enlaces.ts`).
import marcadorHorizontal from '@/compartido/tema/recursos/marcador-horizontal.svg'

import { rutaColeccion } from '../../patrimonio/enlaces'
import type { ResumenColeccion } from '../../patrimonio/repositorio'
import EtiquetaAutenticidad from './EtiquetaAutenticidad.vue'
import TextoPendiente from './TextoPendiente.vue'

withDefaults(
  defineProps<{
    coleccion: ResumenColeccion
    /** Nivell del títol, segons on és la targeta dins de la pàgina. */
    etiquetaTitulo?: 'h2' | 'h3'
  }>(),
  { etiquetaTitulo: 'h2' },
)
</script>

<template>
  <article
    class="tarjeta-coleccion bg-surface"
    :class="{
      'tarjeta-coleccion--recreacion': coleccion.portada?.autenticidad === 'recreacion',
    }"
    data-prueba="tarjeta-coleccion"
  >
    <figure v-if="coleccion.portada" class="tarjeta-coleccion__figura">
      <div class="tarjeta-coleccion__marco">
        <img
          :src="coleccion.portada.archivo.url"
          :alt="coleccion.portada.textoAlternativo"
          :width="coleccion.portada.archivo.ancho"
          :height="coleccion.portada.archivo.alto"
          class="tarjeta-coleccion__imagen"
          loading="lazy"
          decoding="async"
          data-prueba="tarjeta-coleccion-portada"
        />
      </div>
      <figcaption class="tarjeta-coleccion__pie-imagen">
        <EtiquetaAutenticidad :autenticidad="coleccion.portada.autenticidad" />
      </figcaption>
    </figure>
    <div v-else class="tarjeta-coleccion__marco" data-prueba="tarjeta-coleccion-marcador">
      <img
        :src="marcadorHorizontal"
        alt=""
        width="800"
        height="600"
        class="tarjeta-coleccion__imagen"
        loading="lazy"
        decoding="async"
      />
    </div>

    <div class="tarjeta-coleccion__cuerpo">
      <component :is="etiquetaTitulo" class="tarjeta-coleccion__titulo">
        <router-link
          :to="rutaColeccion(coleccion.slug)"
          class="tarjeta-coleccion__enlace"
          data-prueba="tarjeta-coleccion-enlace"
        >
          {{ coleccion.nombre }}
        </router-link>
      </component>
      <p class="tarjeta-coleccion__descripcion" data-prueba="tarjeta-coleccion-descripcion">
        <template v-if="coleccion.descripcion">{{ coleccion.descripcion }}</template>
        <TextoPendiente v-else />
      </p>
    </div>
  </article>
</template>

<style scoped>
.tarjeta-coleccion {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
}

.tarjeta-coleccion__figura {
  margin: 0;
}

/*
 * La imatge sencera, sense retallar (els cartells i els documents són
 * verticals), dins d'una caixa de proporció fixa: l'espai es reserva abans
 * que la imatge arribi, i la posició desada de la pàgina no varia.
 */
.tarjeta-coleccion__marco {
  aspect-ratio: 16 / 9;
  padding: 8px;
  background-color: rgb(var(--v-theme-surface-light));
}

/*
 * Recreació artística: marc discontinu `acento` a l'interior de la caixa de la
 * imatge (més de 3:1 sobre `surface-light` als dos temes, com a element no
 * textual), a més de l'etiqueta plena del peu.
 */
.tarjeta-coleccion--recreacion .tarjeta-coleccion__marco {
  border: 4px dashed rgb(var(--v-theme-acento));
}

.tarjeta-coleccion__imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tarjeta-coleccion__pie-imagen {
  padding: 12px 16px 0;
}

.tarjeta-coleccion__cuerpo {
  display: grid;
  gap: 8px;
  padding: 12px 16px 16px;
}

.tarjeta-coleccion__cuerpo p {
  margin: 0;
}

.tarjeta-coleccion__titulo {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

/* Text de l'enllaç en el color del text de la targeta; subratllat en passar-hi. */
.tarjeta-coleccion__enlace {
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.tarjeta-coleccion__enlace:hover {
  text-decoration: underline;
}

/* L'enllaç cobreix tota la targeta. */
.tarjeta-coleccion__enlace::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 8px;
}

/* Focus: contorn `acento` sobre `surface` (parella AA, per tant més de 3:1). */
.tarjeta-coleccion__enlace:focus-visible {
  outline: none;
}

.tarjeta-coleccion__enlace:focus-visible::after {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: -3px;
}

.tarjeta-coleccion__descripcion {
  overflow-wrap: anywhere;
}
</style>
