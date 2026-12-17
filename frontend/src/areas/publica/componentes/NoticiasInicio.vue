<script setup lang="ts">
// Notícies de la pàgina d'inici.
//
// De moment mostra dades de DEMOSTRACIÓ (`inicio/datosDemo.ts`), marcades amb
// `[DEMO]`. Les targetes no són enllaços: encara no hi ha pàgines de detall.
// La data de publicació es formata amb `Intl` en l'idioma actiu.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { ICONOS } from '@/compartido/tema/iconos'

import { NOTICIAS_DEMO } from '../inicio/datosDemo'
import { partesFechaCalendario } from '../inicio/fechasCalendario'
import EncabezadoSeccionInicio from './EncabezadoSeccionInicio.vue'

const { locale } = useI18n()

const noticias = computed(() =>
  NOTICIAS_DEMO.map((noticia) => ({
    ...noticia,
    fechaTexto: partesFechaCalendario(noticia.fecha, locale.value).completa,
  })),
)
</script>

<template>
  <section class="noticias-inicio" aria-labelledby="noticias-inicio-titulo">
    <EncabezadoSeccionInicio
      id-titulo="noticias-inicio-titulo"
      clave-titulo="publica.inicio.noticias.titulo"
      :icono="ICONOS.noticias"
      :destino="{ name: 'actualidad' }"
      clave-enlace="publica.inicio.noticias.verTodas"
    />
    <ul class="noticias-inicio__lista" role="list">
      <li
        v-for="noticia in noticias"
        :key="noticia.id"
        class="noticias-inicio__tarjeta bg-surface"
        data-prueba="noticia"
      >
        <h3 class="noticias-inicio__titulo">{{ noticia.titulo }}</h3>
        <p class="noticias-inicio__fecha text-medium-emphasis">
          <time :datetime="noticia.fecha">{{ noticia.fechaTexto }}</time>
        </p>
        <p class="mt-2">{{ noticia.resumen }}</p>
      </li>
    </ul>
    <p class="noticias-inicio__aviso text-medium-emphasis" data-prueba="noticias-aviso">
      {{ $t('publica.inicio.noticias.avisoDemo') }}
    </p>
  </section>
</template>

<style scoped>
.noticias-inicio {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 16px 40px;
}

@media (min-width: 840px) {
  .noticias-inicio {
    padding: 0 24px 56px;
  }
}

/* Mòbil primer: una columna; tres a partir de 840 px. */
.noticias-inicio__lista {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 840px) {
  .noticias-inicio__lista {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Barra superior `acento` decorativa, com la vora d'un retall de premsa. */
.noticias-inicio__tarjeta {
  padding: 16px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-top: 4px solid rgb(var(--v-theme-acento));
  border-radius: 8px;
}

.noticias-inicio__titulo {
  font-size: 1.5rem;
}

.noticias-inicio__fecha {
  margin-top: 4px;
}

.noticias-inicio__aviso {
  margin-top: 16px;
  font-size: 0.875rem;
}
</style>
