<script setup lang="ts">
// Guia d'estil del tema Heritage Racing + Carbonet.
//
// Pàgina de referència interna: colors i contrast dels dos temes,
// tipografies, icones, textures, vores, logotip i components bàsics, a més
// del commutador de tema. Tots els valors surten dels tokens del tema.
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import ConmutadorTema from '@/compartido/componentes/ConmutadorTema.vue'
import LogotipoClub from '@/compartido/componentes/LogotipoClub.vue'
import SeccionPapel from '@/compartido/componentes/SeccionPapel.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { NOMBRES_TEMA } from '@/compartido/tema/temas'
import MuestraColoresTema from '../componentes/MuestraColoresTema.vue'
import MuestraComponentes from '../componentes/MuestraComponentes.vue'

const { t } = useI18n()
const id = useId()

/** Famílies tipogràfiques i estils que es mostren. */
const TIPOGRAFIAS = [
  {
    familia: 'titular',
    nombre: 'Barlow Condensed',
    estilos: [
      { clave: 'titularCursiva', clase: 'texto-titular', muestra: 'muestraTitular' },
      { clave: 'titularSeminegrita', clase: 'muestra-titular-600', muestra: 'muestraTitular' },
    ],
  },
  {
    familia: 'texto',
    nombre: 'Barlow',
    estilos: [
      { clave: 'textoNormal', clase: '', muestra: 'muestraTexto' },
      { clave: 'textoCursiva', clase: 'font-italic', muestra: 'muestraTexto' },
      { clave: 'textoSeminegrita', clase: 'muestra-texto-600', muestra: 'muestraTexto' },
      { clave: 'textoNegrita', clase: 'font-weight-bold', muestra: 'muestraTexto' },
    ],
  },
  {
    familia: 'anotacion',
    nombre: 'Caveat',
    estilos: [{ clave: 'anotacion', clase: 'texto-anotacion', muestra: 'muestraAnotacion' }],
  },
] as const

/** Icones de l'aplicació, ordenades pel nom. */
const iconos = Object.entries(ICONOS).sort(([a], [b]) => a.localeCompare(b))

// Estat dels components de mostra de les icones internes de Vuetify.
const casillaMarcada = ref(true)
const opciones = computed(() => [
  t('gestion.estilo.iconos.opciones.primera'),
  t('gestion.estilo.iconos.opciones.segunda'),
])
const opcionElegida = ref<string | null>(null)
const etiquetaVisible = ref(true)
const valorCampo = ref(t('gestion.estilo.iconos.valorCampo'))
</script>

<template>
  <v-container class="pagina-estilo">
    <h1>{{ $t('gestion.estilo.titulo') }}</h1>
    <p class="mt-2">{{ $t('gestion.estilo.introduccion') }}</p>

    <section class="mt-8" :aria-labelledby="`${id}-preferencia`">
      <h2 :id="`${id}-preferencia`">{{ $t('gestion.estilo.preferencia.titulo') }}</h2>
      <p class="mt-2">{{ $t('gestion.estilo.preferencia.descripcion') }}</p>
      <ConmutadorTema class="mt-3" />
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-logotipo`">
      <h2 :id="`${id}-logotipo`">{{ $t('gestion.estilo.logotipo.titulo') }}</h2>
      <p class="mt-2">{{ $t('gestion.estilo.logotipo.descripcion') }}</p>
      <div class="d-flex flex-wrap align-end ga-6 mt-3">
        <LogotipoClub :ancho="240" />
        <LogotipoClub :ancho="96" decorativo />
      </div>
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-colores`">
      <h2 :id="`${id}-colores`">{{ $t('gestion.estilo.colores.titulo') }}</h2>
      <p class="mt-2">{{ $t('gestion.estilo.colores.descripcion') }}</p>
      <MuestraColoresTema
        v-for="nombreTema in NOMBRES_TEMA"
        :key="nombreTema"
        :nombre-tema="nombreTema"
        class="mt-4"
      />
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-tipografia`">
      <h2 :id="`${id}-tipografia`">{{ $t('gestion.estilo.tipografia.titulo') }}</h2>
      <div v-for="tipografia in TIPOGRAFIAS" :key="tipografia.familia" class="mt-4">
        <h3>
          {{
            $t('gestion.estilo.tipografia.encabezado', {
              familia: $t(`gestion.estilo.tipografia.familias.${tipografia.familia}`),
              nombre: tipografia.nombre,
            })
          }}
        </h3>
        <dl class="mt-2">
          <div v-for="estilo in tipografia.estilos" :key="estilo.clave" class="mt-2">
            <dt class="text-medium-emphasis">
              {{ $t(`gestion.estilo.tipografia.estilos.${estilo.clave}`) }}
            </dt>
            <dd class="muestra-tipografia" :class="estilo.clase">
              {{ $t(`gestion.estilo.tipografia.${estilo.muestra}`) }}
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-iconos`">
      <h2 :id="`${id}-iconos`">{{ $t('gestion.estilo.iconos.titulo') }}</h2>
      <p class="mt-2">{{ $t('gestion.estilo.iconos.descripcion') }}</p>

      <h3 class="mt-4">{{ $t('gestion.estilo.iconos.propios') }}</h3>
      <ul class="lista-iconos mt-2" data-prueba="iconos-propios">
        <li v-for="[nombre, trazo] in iconos" :key="nombre">
          <v-icon :icon="trazo" />
          <code>{{ nombre }}</code>
        </li>
      </ul>

      <h3 class="mt-4">{{ $t('gestion.estilo.iconos.internos') }}</h3>
      <div class="iconos-internos mt-2" data-prueba="iconos-internos">
        <v-checkbox
          v-model="casillaMarcada"
          :label="$t('gestion.estilo.iconos.casilla')"
          hide-details
        />
        <v-select
          v-model="opcionElegida"
          :items="opciones"
          :label="$t('gestion.estilo.iconos.selector')"
          variant="outlined"
          hide-details
        />
        <div>
          <v-chip v-if="etiquetaVisible" closable @click:close="etiquetaVisible = false">
            {{ $t('gestion.estilo.iconos.etiquetaTancable') }}
          </v-chip>
        </div>
        <v-text-field
          v-model="valorCampo"
          :label="$t('gestion.estilo.iconos.campoBorrable')"
          variant="outlined"
          clearable
          hide-details
        />
      </div>
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-texturas`">
      <h2 :id="`${id}-texturas`">{{ $t('gestion.estilo.texturas.titulo') }}</h2>
      <p class="mt-2">{{ $t('gestion.estilo.texturas.descripcion') }}</p>
      <SeccionPapel tag="div" borde-superior borde-inferior class="px-4 mt-4">
        <p class="texto-titular text-headline-small">
          {{ $t('gestion.estilo.texturas.papel') }}
        </p>
      </SeccionPapel>
      <!-- La secció de grafit va sobre paper perquè se'n vegin les vores. -->
      <SeccionPapel tag="div" :textura="false" class="pa-4 mt-4">
        <v-theme-provider
          theme="carbon"
          with-background
          class="textura-grafito borde-rasgado-ambos px-4"
        >
          <p class="texto-titular text-headline-small">
            {{ $t('gestion.estilo.texturas.grafito') }}
          </p>
        </v-theme-provider>
      </SeccionPapel>
    </section>

    <section class="mt-8" :aria-labelledby="`${id}-componentes`">
      <h2 :id="`${id}-componentes`">{{ $t('gestion.estilo.componentes.titulo') }}</h2>
      <v-theme-provider theme="carbon" with-background class="textura-grafito pa-4 mt-4">
        <h3>{{ $t('gestion.estilo.componentes.sobreCarbon') }}</h3>
        <MuestraComponentes class="mt-3" />
      </v-theme-provider>
      <SeccionPapel tag="div" class="pa-4 mt-4">
        <h3>{{ $t('gestion.estilo.componentes.sobrePapel') }}</h3>
        <MuestraComponentes class="mt-3" />
      </SeccionPapel>
    </section>
  </v-container>
</template>

<style scoped>
.muestra-tipografia {
  font-size: 1.25rem;
}

.texto-titular.muestra-tipografia {
  font-size: 2rem;
  line-height: 1.1;
}

.muestra-titular-600 {
  font-family: var(--mc-fuente-titular);
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.1;
}

.muestra-texto-600 {
  font-weight: 600;
}

.texto-anotacion.muestra-tipografia {
  font-size: 1.75rem;
}

.lista-iconos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px 16px;
  padding: 0;
  list-style: none;
}

.lista-iconos li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.iconos-internos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  align-items: center;
}
</style>
