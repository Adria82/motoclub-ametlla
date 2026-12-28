<script setup lang="ts">
// Indicador de l'estat de salut del backend i de la base de dades.
//
// Consulta `GET /api/salud` en muntar-se i quan es prem "Torna a comprovar".
// No fa consultes periòdiques. L'estat es distingeix pel text (no només pel
// color) i s'anuncia als lectors de pantalla amb una regió `aria-live`.
//
// A la compilació de previsualització (GitHub Pages, sense backend) no
// consulta res: mostra l'estat «no disponible» i no té el botó de tornar a
// comprovar.
import { computed, onMounted, ref, useId } from 'vue'

import { consultarSalud } from '@/compartido/api/salud'
import { esPrevisualizacion } from '@/compartido/entorno'

/** Estat que mostra l'indicador. */
type EstadoIndicador = 'comprobando' | 'correcto' | 'degradado' | 'sinConexion' | 'noDisponible'

/** Presentació de cada estat: color del tema i claus de traducció. */
const PRESENTACION: Record<
  EstadoIndicador,
  { color: string; claveAplicacion: string; claveBaseDatos: string }
> = {
  comprobando: {
    color: 'info',
    claveAplicacion: 'gestion.salud.valor.comprobando',
    claveBaseDatos: 'gestion.salud.valor.comprobando',
  },
  correcto: {
    color: 'success',
    claveAplicacion: 'gestion.salud.valor.correcto',
    claveBaseDatos: 'gestion.salud.valor.correcto',
  },
  degradado: {
    color: 'warning',
    claveAplicacion: 'gestion.salud.valor.degradado',
    claveBaseDatos: 'gestion.salud.valor.noResponde',
  },
  sinConexion: {
    color: 'error',
    claveAplicacion: 'gestion.salud.valor.desconocido',
    claveBaseDatos: 'gestion.salud.valor.desconocido',
  },
  noDisponible: {
    color: 'info',
    claveAplicacion: 'gestion.salud.valor.noDisponible',
    claveBaseDatos: 'gestion.salud.valor.noDisponible',
  },
}

// Es decideix en crear el component: el mode de compilació no canvia.
const sinBackend = esPrevisualizacion()

// Identificador únic del títol, per si l'indicador apareix més d'un cop.
const idTitulo = useId()
const estado = ref<EstadoIndicador>(sinBackend ? 'noDisponible' : 'comprobando')
const presentacion = computed(() => PRESENTACION[estado.value])

/** Consulta el backend i actualitza l'estat. */
async function consultar() {
  estado.value = 'comprobando'
  const resultado = await consultarSalud()
  if (resultado.tipo === 'sinConexion') {
    estado.value = 'sinConexion'
  } else {
    estado.value = resultado.estado === 'correcto' ? 'correcto' : 'degradado'
  }
}

/** Gestiona "Torna a comprovar". */
async function comprobar() {
  // El botó no es deshabilita (perdria el focus): s'ignoren els clics repetits.
  if (estado.value === 'comprobando') return
  await consultar()
}

// Fora de la previsualització, l'estat inicial ja és `comprobando`; per això
// en muntar-se es consulta directament, sense la guarda de `comprobar`. Sense
// backend no es consulta.
onMounted(() => {
  if (!sinBackend) {
    void consultar()
  }
})
</script>

<template>
  <v-card
    tag="section"
    variant="outlined"
    class="indicador-salud"
    :style="{ '--color-estado-salud': `rgb(var(--v-theme-${presentacion.color}))` }"
    :aria-labelledby="idTitulo"
  >
    <!--
      El color del tema només marca la vora (decoratiu): el text es manté amb
      el color per defecte per garantir el contrast, i l'estat el diu el text.
    -->
    <v-card-title>
      <h2 :id="idTitulo" class="text-h6">{{ $t('gestion.salud.titulo') }}</h2>
    </v-card-title>
    <v-card-text>
      <p role="status" aria-live="polite" data-prueba="mensaje-salud">
        {{ $t(`gestion.salud.mensaje.${estado}`) }}
      </p>
      <dl class="mt-2">
        <div>
          <dt class="d-inline font-weight-bold">{{ $t('gestion.salud.aplicacion') }}:</dt>
          {{ ' ' }}
          <dd class="d-inline" data-prueba="estado-aplicacion">
            {{ $t(presentacion.claveAplicacion) }}
          </dd>
        </div>
        <div>
          <dt class="d-inline font-weight-bold">{{ $t('gestion.salud.baseDatos') }}:</dt>
          {{ ' ' }}
          <dd class="d-inline" data-prueba="estado-base-datos">
            {{ $t(presentacion.claveBaseDatos) }}
          </dd>
        </div>
      </dl>
    </v-card-text>
    <v-card-actions v-if="!sinBackend">
      <v-btn
        variant="outlined"
        :aria-disabled="estado === 'comprobando'"
        data-prueba="volver-a-comprobar"
        @click="comprobar"
      >
        {{ $t('gestion.salud.volverAComprobar') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.indicador-salud {
  border-inline-start: 6px solid var(--color-estado-salud);
}
</style>
