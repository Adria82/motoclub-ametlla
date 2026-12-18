<script setup lang="ts">
// Properes activitats de la pàgina d'inici.
//
// De moment mostra dades de DEMOSTRACIÓ (`inicio/datosDemo.ts`), marcades amb
// `[DEMO]`. Les targetes no són enllaços: encara no hi ha pàgines de detall.
// La data es formata amb `Intl` en l'idioma actiu: la insígnia de calendari
// és visual (`aria-hidden`) i els lectors de pantalla llegeixen la data
// completa.
//
// Les imatges són il·lustracions RECREADES AMB IA (provisionals fins que hi
// hagi un encàrrec artístic o material real), no fotografies de les
// activitats. Cada una té un text alternatiu que comença per «Il·lustració
// recreada» i, sota la llista, un avís visible (`avisoRecreacion`) ho diu per
// a totes tres alhora: un peu per targeta repetiria el mateix text tres
// vegades en una graella petita. Estan fora de la primera pantalla: es
// carreguen en diferit. Es publiquen en una sola mida, la original (~580 px
// d'amplada), que cobreix l'amplada màxima de la targeta (568 px a mòbil).
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { ICONOS } from '@/compartido/tema/iconos'

import { ACTIVIDADES_DEMO } from '../inicio/datosDemo'
import { partesFechaCalendario } from '../inicio/fechasCalendario'
import EncabezadoSeccionInicio from './EncabezadoSeccionInicio.vue'

const { locale } = useI18n()

const actividades = computed(() =>
  ACTIVIDADES_DEMO.map((actividad) => ({
    ...actividad,
    partesFecha: partesFechaCalendario(actividad.fecha, locale.value),
  })),
)
</script>

<template>
  <section class="proximas-actividades" aria-labelledby="proximas-actividades-titulo">
    <EncabezadoSeccionInicio
      id-titulo="proximas-actividades-titulo"
      clave-titulo="publica.inicio.actividades.titulo"
      :icono="ICONOS.actividades"
      :destino="{ name: 'actividades' }"
      clave-enlace="publica.inicio.actividades.verCalendario"
    />
    <ul class="proximas-actividades__lista" role="list">
      <li
        v-for="actividad in actividades"
        :key="actividad.id"
        class="proximas-actividades__tarjeta bg-surface"
        data-prueba="actividad"
      >
        <div class="proximas-actividades__cabecera">
          <img
            :src="actividad.imagen.url"
            :alt="$t(actividad.imagen.claveAlternativo)"
            :width="actividad.imagen.ancho"
            :height="actividad.imagen.alto"
            loading="lazy"
            decoding="async"
          />
          <span class="proximas-actividades__insignia bg-secondary" aria-hidden="true">
            <span>{{ actividad.partesFecha.diaSemana }}</span>
            <span class="proximas-actividades__dia">{{ actividad.partesFecha.dia }}</span>
            <span>{{ actividad.partesFecha.mes }}</span>
          </span>
        </div>
        <div class="proximas-actividades__cuerpo">
          <h3 class="proximas-actividades__titulo">{{ actividad.titulo }}</h3>
          <p class="d-sr-only">
            <time :datetime="actividad.fecha">{{ actividad.partesFecha.completa }}</time>
          </p>
          <p class="proximas-actividades__lugar">
            <v-icon :icon="ICONOS.lugar" size="small" class="proximas-actividades__icono-lugar" />
            <span class="d-sr-only">{{ $t('publica.inicio.actividades.lugar') }}</span>
            {{ ' ' }}
            <span>{{ actividad.lugar }}</span>
          </p>
        </div>
      </li>
    </ul>
    <p class="proximas-actividades__aviso text-medium-emphasis" data-prueba="actividades-aviso">
      {{ $t('publica.inicio.actividades.avisoDemo') }}
    </p>
    <p
      class="proximas-actividades__aviso proximas-actividades__aviso--recreacion text-medium-emphasis"
      data-prueba="actividades-aviso-recreacion"
    >
      {{ $t('publica.inicio.actividades.avisoRecreacion') }}
    </p>
  </section>
</template>

<style scoped>
.proximas-actividades {
  max-width: 1280px;
  margin: 0 auto;
  padding: 40px 16px;
}

@media (min-width: 840px) {
  .proximas-actividades {
    padding: 56px 24px;
  }
}

/* Mòbil primer: una columna; dues a partir de 600 px i tres a partir de 840 px. */
.proximas-actividades__lista {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .proximas-actividades__lista {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 840px) {
  .proximas-actividades__lista {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.proximas-actividades__tarjeta {
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-radius: 8px;
}

.proximas-actividades__cabecera {
  position: relative;
}

.proximas-actividades__cabecera img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

/* Insígnia de calendari (`on-secondary` sobre `secondary`, parella AA). */
.proximas-actividades__insignia {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 56px;
  padding: 4px 8px;
  border-radius: 6px;
  font-family: var(--mc-fuente-titular);
  font-weight: 600;
  line-height: 1.1;
  text-transform: uppercase;
}

.proximas-actividades__dia {
  font-size: 1.75rem;
  font-style: italic;
  font-weight: 700;
}

.proximas-actividades__cuerpo {
  padding: 16px;
}

.proximas-actividades__titulo {
  font-size: 1.5rem;
}

/* Sense `flex`, perquè l'espai entre "Lloc:" i el nom es mantingui. */
.proximas-actividades__lugar {
  margin-top: 8px;
  overflow-wrap: anywhere;
}

.proximas-actividades__icono-lugar {
  margin-right: 6px;
  vertical-align: text-bottom;
}

.proximas-actividades__aviso {
  margin-top: 16px;
  font-size: 0.875rem;
}

.proximas-actividades__aviso--recreacion {
  margin-top: 4px;
}
</style>
