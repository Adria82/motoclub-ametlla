<script setup lang="ts">
// Invitacions de la pàgina d'inici: fer-se soci i compartir records
// històrics. Cada invitació és una targeta amb el títol (`h3`), un text breu
// i un botó enllaç a la pàgina corresponent.
import { ICONOS } from '@/compartido/tema/iconos'

/** Invitacions, en ordre. */
const INVITACIONES = [
  {
    id: 'socio',
    nombreRuta: 'hazte-socio',
    icono: ICONOS.hazteSocio,
    clave: 'publica.inicio.invitaciones.socio',
  },
  {
    id: 'recuerdos',
    nombreRuta: 'comparte-recuerdos',
    icono: ICONOS.recuerdos,
    clave: 'publica.inicio.invitaciones.recuerdos',
  },
] as const
</script>

<template>
  <section class="invitaciones-inicio" aria-labelledby="invitaciones-inicio-titulo">
    <h2 id="invitaciones-inicio-titulo" class="invitaciones-inicio__titulo">
      {{ $t('publica.inicio.invitaciones.titulo') }}
    </h2>
    <div class="invitaciones-inicio__lista">
      <article
        v-for="invitacion in INVITACIONES"
        :key="invitacion.id"
        class="invitaciones-inicio__tarjeta bg-surface"
        :data-prueba="`invitacion-${invitacion.id}`"
      >
        <v-icon :icon="invitacion.icono" size="40" color="acento" />
        <h3 class="invitaciones-inicio__subtitulo">{{ $t(`${invitacion.clave}.titulo`) }}</h3>
        <p class="mt-2">{{ $t(`${invitacion.clave}.texto`) }}</p>
        <v-btn
          :to="{ name: invitacion.nombreRuta }"
          color="primary"
          :append-icon="ICONOS.avanzar"
          class="invitaciones-inicio__accion mt-4"
        >
          {{ $t(`${invitacion.clave}.accion`) }}
        </v-btn>
      </article>
    </div>
  </section>
</template>

<style scoped>
.invitaciones-inicio {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 16px 48px;
}

@media (min-width: 840px) {
  .invitaciones-inicio {
    padding: 0 24px 64px;
  }
}

.invitaciones-inicio__titulo {
  margin-bottom: 24px;
  font-size: clamp(2rem, 6vw, 2.5rem);
}

/* Mòbil primer: una columna; dues a partir de 840 px. */
.invitaciones-inicio__lista {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
}

@media (min-width: 840px) {
  .invitaciones-inicio__lista {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Barra lateral `acento` decorativa. */
.invitaciones-inicio__tarjeta {
  padding: 24px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.16);
  border-left: 4px solid rgb(var(--v-theme-acento));
  border-radius: 8px;
}

.invitaciones-inicio__subtitulo {
  margin-top: 8px;
  font-size: 1.75rem;
}

.invitaciones-inicio__accion:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}
</style>
