<script setup lang="ts">
// Avís global de la compilació de previsualització (el prototip publicat a
// GitHub Pages): diu que les dades són de demostració i que els textos, les
// persones i les imatges són inventats o il·lustratius (inclòs el contingut
// il·lustratiu de l'ADR-0015).
//
// El mostra `App.vue` damunt de totes les pàgines de les tres àrees (també la
// 404), només quan `esPrevisualizacion()`. És una franja estàtica abans de la
// capçalera: no és fixa (la capçalera pública continua sent l'única fixa) i
// no té cap element enfocable, de manera que l'enllaç «Salta al contingut»
// continua sent el primer. És una regió complementària amb nom (es pot trobar
// amb el lector de pantalla), sense `aria-live`: no és un canvi d'estat.
//
// Colors: parelles `crema-club`/`on-crema-club` i `rojo-club`/`on-rojo-club`
// del tema, que passen l'AA als dos temes (`temas.spec.ts`).
</script>

<template>
  <aside
    class="aviso-previsualizacion bg-crema-club"
    :aria-label="$t('comun.previsualizacion.etiqueta')"
    data-prueba="aviso-previsualizacion"
  >
    <i18n-t keypath="comun.previsualizacion.aviso" tag="p" class="aviso-previsualizacion__texto">
      <template #marca>
        <strong class="aviso-previsualizacion__marca bg-rojo-club texto-titular">{{
          $t('comun.previsualizacion.marca')
        }}</strong>
      </template>
    </i18n-t>
  </aside>
</template>

<style scoped>
.aviso-previsualizacion {
  /* Línia vermella inferior, com les franges de les fitxes de competició. */
  border-block-end: 3px solid rgb(var(--v-theme-rojo-club));
  padding: 6px 16px;
  text-align: center;
}

.aviso-previsualizacion__texto {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
}

.aviso-previsualizacion__marca {
  display: inline-block;
  margin-inline-end: 0.15em;
  padding: 0 0.5em;
  border-radius: 2px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
</style>
