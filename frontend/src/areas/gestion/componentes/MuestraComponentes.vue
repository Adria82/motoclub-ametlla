<script setup lang="ts">
// Mostra dels components bàsics de Vuetify amb el tema que els envolta
// (botons, targeta, camp de text, etiqueta i enllaç). La pàgina d'estil la
// fa servir sobre fons carbó i sobre fons de paper.
import { ICONOS } from '@/compartido/tema/iconos'
</script>

<template>
  <div class="muestra-componentes">
    <div class="d-flex flex-wrap ga-3">
      <v-btn color="primary" :append-icon="ICONOS.avanzar">
        {{ $t('gestion.estilo.componentes.principal') }}
      </v-btn>
      <v-btn color="secondary" variant="outlined">
        {{ $t('gestion.estilo.componentes.secundaria') }}
      </v-btn>
      <v-btn color="acento" variant="text">
        {{ $t('gestion.estilo.componentes.terciaria') }}
      </v-btn>
    </div>

    <v-card class="mt-4" max-width="420">
      <v-card-item :prepend-icon="ICONOS.actividades">
        <v-card-title>{{ $t('gestion.estilo.componentes.tarjetaTitulo') }}</v-card-title>
      </v-card-item>
      <v-card-text>
        <p>{{ $t('gestion.estilo.componentes.tarjetaTexto') }}</p>
        <v-chip class="mt-3" color="acento" variant="outlined" :prepend-icon="ICONOS.lugar">
          {{ $t('gestion.estilo.componentes.etiqueta') }}
        </v-chip>
      </v-card-text>
      <v-card-actions>
        <v-btn color="acento" variant="text" :append-icon="ICONOS.avanzar">
          {{ $t('gestion.estilo.componentes.terciaria') }}
        </v-btn>
      </v-card-actions>
    </v-card>

    <v-text-field
      class="mt-4 muestra-componentes__campo"
      :label="$t('gestion.estilo.componentes.campo')"
      :hint="$t('gestion.estilo.componentes.ayudaCampo')"
      persistent-hint
      variant="outlined"
    />

    <p class="mt-4">
      <router-link to="/gestion">{{ $t('gestion.estilo.componentes.enlace') }}</router-link>
    </p>
    <!-- Botó que és un enllaç (`<a>`) sense color: no ha de sortir en vermell. -->
    <v-btn class="mt-2" to="/gestion" variant="text" data-prueba="boton-enlace">
      {{ $t('gestion.estilo.componentes.botonEnlace') }}
    </v-btn>
  </div>
</template>

<style scoped>
.muestra-componentes__campo {
  max-width: 420px;
}
</style>
