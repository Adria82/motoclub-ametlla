<script setup lang="ts">
// Accessos destacats de la pàgina d'inici: la història, les activitats, fer-se
// soci i l'àrea de socis.
//
// Cada targeta és un element de llista amb el títol enllaçat (`h3` > enllaç).
// L'enllaç s'estén a tota la targeta amb un pseudoelement, de manera que tota
// la targeta és clicable però el nom accessible de l'enllaç és només el títol.
// La icona i la fletxa són decoratives.
//
// Color de les icones, com a la maqueta: la fletxa sempre en `acento`; la
// icona gran, en `acento` al tema `papel` i en la tinta del text
// (`on-background`, el blanc trencat) al tema `carbon`. Tots dos colors
// formen parelles de contrast amb `background` ja comprovades a
// `PAREJAS_CONTRASTE` (AA de text, per tant més del 3:1 que demana WCAG
// 1.4.11). El tema és l'actiu de Vuetify (el global o el del
// `v-theme-provider` que envolti la franja).
//
// La franja no pinta fons propi: es veu el `background` amb la textura del
// tema que posa el contenidor de la pàgina d'inici (`PaginaInicio`), el
// mateix mosaic continu que la portada, com a la maqueta. La separa de la
// portada una línia fina decorativa. A sota no cal línia: la introducció a
// l'arxiu comença amb la seva vora esquinçada de paper.
import { computed } from 'vue'
import { useTheme } from 'vuetify'

import { ICONOS } from '@/compartido/tema/iconos'
import { esNombreTema, type NombreTema, TEMA_POR_DEFECTO } from '@/compartido/tema/temas'

import { RUTA_CRONOLOGIA } from '../nombresRutas'

/** Accessos, en ordre: ruta, títol, descripció i icona. */
const ACCESOS = [
  {
    nombreRuta: RUTA_CRONOLOGIA,
    claveTitulo: 'publica.historia.titulo',
    claveDescripcion: 'publica.inicio.accesos.historia',
    icono: ICONOS.historia,
  },
  {
    nombreRuta: 'actividades',
    claveTitulo: 'publica.actividades.titulo',
    claveDescripcion: 'publica.inicio.accesos.actividades',
    icono: ICONOS.actividades,
  },
  {
    nombreRuta: 'hazte-socio',
    claveTitulo: 'publica.hazteSocio.titulo',
    claveDescripcion: 'publica.inicio.accesos.hazteSocio',
    icono: ICONOS.hazteSocio,
  },
  {
    nombreRuta: 'socios',
    claveTitulo: 'publica.cabecera.areaSocios',
    claveDescripcion: 'publica.inicio.accesos.socios',
    icono: ICONOS.carnet,
  },
] as const

/**
 * Classe de color de la icona gran per tema: utilitats que genera Vuetify per
 * a cada color del tema. Per als colors `on-*` Vuetify genera `.on-<token>`
 * (no `text-on-*`), i `color="on-background"` a `v-icon` no funciona; per
 * això es fa servir la classe.
 */
const CLASE_COLOR_ICONO: Record<NombreTema, string> = {
  carbon: 'on-background',
  papel: 'text-acento',
}

const tema = useTheme()

/** Classe de color de la icona gran segons el tema actiu. */
const claseColorIcono = computed(() => {
  const nombre = tema.name.value
  return CLASE_COLOR_ICONO[esNombreTema(nombre) ? nombre : TEMA_POR_DEFECTO]
})
</script>

<template>
  <section class="accesos-destacados" aria-labelledby="accesos-destacados-titulo">
    <h2 id="accesos-destacados-titulo" class="d-sr-only">
      {{ $t('publica.inicio.accesos.titulo') }}
    </h2>
    <ul class="accesos-destacados__lista" role="list">
      <li
        v-for="acceso in ACCESOS"
        :key="acceso.nombreRuta"
        class="accesos-destacados__acceso"
        data-prueba="acceso-destacado"
      >
        <v-icon
          :icon="acceso.icono"
          size="36"
          :class="claseColorIcono"
          data-prueba="acceso-icono"
        />
        <h3 class="accesos-destacados__titulo">
          <router-link
            :to="{ name: acceso.nombreRuta }"
            class="accesos-destacados__enlace"
            :data-prueba="`acceso-${acceso.nombreRuta}`"
          >
            {{ $t(acceso.claveTitulo) }}
          </router-link>
        </h3>
        <p class="accesos-destacados__descripcion text-medium-emphasis">
          {{ $t(acceso.claveDescripcion) }}
        </p>
        <v-icon
          :icon="ICONOS.avanzar"
          color="acento"
          class="accesos-destacados__flecha"
          data-prueba="acceso-flecha"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped>
/*
 * Mòbil primer: una columna; dues a partir de 600 px i quatre a partir de
 * 1145 px.
 *
 * Les línies (la superior, que separa la franja de la portada, i les que
 * separen els accessos) són decoratives: `on-background` a 0,16, la mateixa
 * opacitat que les vores de la resta de la pàgina. El marge lateral és a la
 * secció, de manera que la línia superior té l'amplada del contingut i no
 * toca les vores de la pantalla. Fa servir els mateixos valors que el marge
 * lateral de la portada (`PortadaInicio`): 16 px i, a partir de 840 px, 24 px.
 * Així la línia i les targetes queden alineades amb el text de la portada a
 * qualsevol amplada; a partir de 1280 px, el contingut fa 1280 px menys els
 * dos marges, com el de la portada.
 */
.accesos-destacados {
  padding-inline: 16px;
}

@media (min-width: 840px) {
  .accesos-destacados {
    padding-inline: 24px;
  }
}

.accesos-destacados__lista {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  max-width: calc(1280px - 2 * 24px);
  margin: 0 auto;
  padding: 8px 0;
  border-top: 1px solid rgba(var(--v-theme-on-background), 0.16);
  list-style: none;
}

@media (min-width: 600px) {
  .accesos-destacados__lista {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding-block: 16px;
  }
}

@media (min-width: 1145px) {
  .accesos-destacados__lista {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.accesos-destacados__acceso {
  position: relative;
  padding: 20px 8px;
  border-bottom: 1px solid rgba(var(--v-theme-on-background), 0.16);
}

.accesos-destacados__acceso:last-child {
  border-bottom: 0;
}

/* Dues columnes: línia sota la primera fila i entre les dues columnes. */
@media (min-width: 600px) and (max-width: 1144.98px) {
  .accesos-destacados__acceso {
    padding-inline: 16px;
  }

  .accesos-destacados__acceso:nth-last-child(-n + 2) {
    border-bottom: 0;
  }

  .accesos-destacados__acceso:nth-child(2n) {
    border-left: 1px solid rgba(var(--v-theme-on-background), 0.16);
  }
}

@media (min-width: 1145px) {
  .accesos-destacados__acceso {
    padding: 20px 24px;
    border-bottom: 0;
  }

  .accesos-destacados__acceso + .accesos-destacados__acceso {
    border-left: 1px solid rgba(var(--v-theme-on-background), 0.16);
  }
}

.accesos-destacados__titulo {
  margin-top: 8px;
  font-size: 1.5rem;
}

/* Text de l'enllaç en el color del text del fons; subratllat en passar-hi. */
.accesos-destacados__enlace {
  color: rgb(var(--v-theme-on-background));
  text-decoration: none;
}

.accesos-destacados__enlace:hover {
  text-decoration: underline;
}

/* L'enllaç cobreix tota la targeta. */
.accesos-destacados__enlace::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 4px;
}

/* Focus: contorn `acento` sobre `background` (parella AA, per tant més de 3:1). */
.accesos-destacados__enlace:focus-visible {
  outline: none;
}

.accesos-destacados__enlace:focus-visible::after {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: -2px;
}

.accesos-destacados__descripcion {
  margin-top: 4px;
}

.accesos-destacados__flecha {
  margin-top: 8px;
}
</style>
