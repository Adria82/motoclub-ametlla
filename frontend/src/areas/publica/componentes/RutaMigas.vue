<script setup lang="ts">
// Ruta de migues de la web pública («Inici › La nostra història › <pàgina>»):
// diu on és la pàgina dins del web i enllaça les pàgines superiors.
//
// - Rep els elements en ordre, de l'inici a la pàgina actual. Cada element té
//   el text visible (ja traduït) i, si no és l'últim, el destí de l'enllaç.
// - Patró accessible: una `nav` amb nom propi (diferent del de la navegació
//   principal) i una llista ordenada. L'últim element és la pàgina actual:
//   sense enllaç i amb `aria-current="page"`. Els enllaços són `custom`, perquè
//   `router-link` no hi posi el seu `aria-current` si mai coincidissin amb la
//   ruta actual: només n'hi ha d'haver un.
// - Els separadors són icones decoratives (`aria-hidden`, de `v-icon`): no
//   surten al nom accessible ni als textos.
// - Els textos llargs (p. ex. el títol d'un esdeveniment) fan salt de línia:
//   a 360 px no hi ha desplaçament horitzontal.
// - La fan servir les pàgines de l'arxiu que pengen de la cronologia (fitxa
//   d'esdeveniment, llista de col·leccions i col·lecció). Va dins del
//   contingut principal, abans de l'`h1`.
import type { RouteLocationRaw } from 'vue-router'

import { ICONOS } from '@/compartido/tema/iconos'

/** Element de la ruta de migues. */
export interface ElementoMiga {
  /** Text visible, ja traduït. */
  texto: string
  /** Destí de l'enllaç. L'últim element (la pàgina actual) no se'n fa mai. */
  destino?: RouteLocationRaw
}

defineProps<{
  /** Elements de la ruta, de l'inici a la pàgina actual. */
  elementos: readonly ElementoMiga[]
}>()
</script>

<template>
  <nav class="ruta-migas" :aria-label="$t('publica.rutaMigas.etiqueta')" data-prueba="ruta-migas">
    <ol class="ruta-migas__lista" role="list">
      <li
        v-for="(elemento, posicion) in elementos"
        :key="posicion"
        class="ruta-migas__elemento"
        data-prueba="ruta-migas-elemento"
      >
        <v-icon
          v-if="posicion > 0"
          :icon="ICONOS.avanzar"
          size="small"
          class="ruta-migas__separador"
        />
        <span
          v-if="posicion === elementos.length - 1"
          class="ruta-migas__actual"
          aria-current="page"
          >{{ elemento.texto }}</span
        >
        <router-link
          v-else-if="elemento.destino !== undefined"
          v-slot="{ href, navigate }"
          :to="elemento.destino"
          custom
        >
          <a :href="href" class="ruta-migas__enlace" @click="navigate">{{ elemento.texto }}</a>
        </router-link>
        <span v-else class="ruta-migas__texto">{{ elemento.texto }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
/*
 * Una línia que fa salt quan no hi cap. Els colors són els del text de la
 * pàgina (els enllaços, el color global dels enllaços); el separador hereta
 * el color del text, amb la mateixa opacitat que el text secundari.
 */
.ruta-migas__lista {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 1rem;
}

.ruta-migas__elemento {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.ruta-migas__separador {
  flex: 0 0 auto;
  margin: 0 4px;
  opacity: 0.7;
}

/* Àrea tàctil de 44 px d'alçada (mòbil primer). */
.ruta-migas__enlace {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: 4px;
  font-weight: 600;
}

.ruta-migas__enlace:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.ruta-migas__actual,
.ruta-migas__texto {
  min-width: 0;
  padding: 10px 0;
  overflow-wrap: anywhere;
}
</style>
