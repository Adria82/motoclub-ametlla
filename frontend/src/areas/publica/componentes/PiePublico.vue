<script setup lang="ts">
// Peu de la web pública: el club, el contacte i l'espai dels col·laboradors.
//
// El contacte i els col·laboradors són dades de DEMOSTRACIÓ, clarament
// falses i marcades amb `[DEMO]` (correu d'`example.org`, sense adreça ni
// telèfon, i col·laboradors genèrics en caixes neutres). No s'hi ha de posar
// cap dada real del club fins que la junta no la validi.
//
// Segueix el tema global, com la capçalera i el contingut: fosc amb `carbon`
// i clar amb `papel`. El fons és el token `marco`, com el de la capçalera
// (beix envellit amb `papel`), amb la textura del tema actiu
// (`usarTexturaTema`).
import LogotipoClub from '@/compartido/componentes/LogotipoClub.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

/** Nombre de caixes de col·laboradors de demostració. */
const COLABORADORES_DEMO = [1, 2, 3] as const

const claseTextura = usarTexturaTema()
</script>

<template>
  <footer class="pie-publico bg-marco" :class="claseTextura">
    <v-container class="py-8">
      <div class="pie-publico__columnas">
        <div class="pie-publico__club">
          <LogotipoClub :ancho="96" decorativo />
          <div>
            <p class="texto-titular pie-publico__nombre">{{ $t('publica.pie.club') }}</p>
            <p class="text-medium-emphasis">{{ $t('publica.pie.lema') }}</p>
          </div>
        </div>

        <div>
          <h2 class="pie-publico__titulo">{{ $t('publica.pie.contacto.titulo') }}</h2>
          <p class="text-medium-emphasis">{{ $t('publica.pie.contacto.correo') }}</p>
          <p class="pie-publico__correo" data-prueba="pie-correo">
            <v-icon :icon="ICONOS.correo" size="small" />
            <span>{{ $t('publica.pie.contacto.correoDemo') }}</span>
          </p>
        </div>

        <div>
          <h2 class="pie-publico__titulo">{{ $t('publica.pie.colaboradores.titulo') }}</h2>
          <ul class="pie-publico__colaboradores">
            <li
              v-for="numero in COLABORADORES_DEMO"
              :key="numero"
              class="pie-publico__colaborador bg-surface"
              data-prueba="pie-colaborador"
            >
              {{ $t('publica.pie.colaboradores.nombreDemo', { numero }) }}
            </li>
          </ul>
        </div>
      </div>

      <p class="pie-publico__aviso text-medium-emphasis" data-prueba="pie-aviso-demo">
        {{ $t('publica.pie.avisoDemo') }}
      </p>
    </v-container>
  </footer>
</template>

<style scoped>
/* Separador decoratiu amb el contingut. */
.pie-publico {
  border-top: 1px solid rgba(var(--v-theme-on-marco), 0.16);
}

/* Mòbil primer: una columna; a partir de 840 px (punt `md`), tres. */
.pie-publico__columnas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}

@media (min-width: 840px) {
  .pie-publico__columnas {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.pie-publico__club {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pie-publico__nombre {
  font-size: 1.375rem;
}

.pie-publico__titulo {
  margin-bottom: 12px;
  font-size: 1.375rem;
}

.pie-publico__correo {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-wrap: anywhere;
}

.pie-publico__colaboradores {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/*
 * Caixa neutra: el logotip d'un col·laborador real anirà aquí. La vora
 * discontínua (`on-surface` al 60 % sobre `surface`) fa més de 3:1 als dos
 * temes respecte a la caixa i al marc, també amb la textura (ho comprova el
 * test `PiePublico.spec.ts`).
 */
.pie-publico__colaborador {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 64px;
  padding: 8px;
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.6);
  border-radius: 4px;
  text-align: center;
}

.pie-publico__aviso {
  margin-top: 32px;
  font-size: 0.875rem;
}
</style>
