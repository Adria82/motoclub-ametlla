<script setup lang="ts">
// Peu de la web pública: el club, el contacte i l'espai dels col·laboradors.
//
// El contacte és una dada de DEMOSTRACIÓ, clarament falsa i marcada amb
// `[DEMO]` (correu d'`example.org`, sense adreça ni telèfon). No s'hi ha de
// posar cap dada real de contacte fins que la junta no la validi.
//
// Els col·laboradors són REALS: l'usuari n'ha confirmat les tres
// organitzacions i l'autorització per fer servir els logotips
// (`../pie/colaboradores.ts`). Van sense enllaç, perquè no se n'ha facilitat
// cap URL. Cada logotip és un botó que obre un únic diàleg
// (`DialogoColaborador.vue`) amb el logotip en gran i la descripció; en
// tancar-lo, el focus torna al botó que l'ha obert.
//
// Segueix el tema global, com la capçalera i el contingut: fosc amb `carbon`
// i clar amb `papel`. El fons és el token `marco`, com el de la capçalera
// (beix envellit amb `papel`), amb la textura del tema actiu
// (`usarTexturaTema`).
import { ref } from 'vue'

import LogotipoClub from '@/compartido/componentes/LogotipoClub.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'
import { type Colaborador, COLABORADORES } from '../pie/colaboradores'
import DialogoColaborador from './DialogoColaborador.vue'

const claseTextura = usarTexturaTema()

/** Col·laborador del diàleg. Es conserva en tancar-lo, durant la transició. */
const colaboradorSeleccionado = ref<Colaborador | null>(null)
const dialogoAbierto = ref(false)
/** Botó que ha obert el diàleg, on torna el focus quan es tanca. */
let botonOrigen: HTMLElement | null = null

/** Obre el diàleg del col·laborador i recorda el botó que l'ha obert. */
function abrirDialogo(colaborador: Colaborador, evento: MouseEvent) {
  botonOrigen = evento.currentTarget instanceof HTMLElement ? evento.currentTarget : null
  colaboradorSeleccionado.value = colaborador
  dialogoAbierto.value = true
}

/** Torna el focus al botó del logotip quan el diàleg ja s'ha tancat. */
function alCerrarDialogo() {
  botonOrigen?.focus()
  botonOrigen = null
}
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
              v-for="colaborador in COLABORADORES"
              :key="colaborador.id"
              data-prueba="pie-colaborador"
            >
              <button
                type="button"
                class="pie-publico__boton"
                aria-haspopup="dialog"
                :aria-label="
                  $t('publica.pie.colaboradores.masInformacion', {
                    nombre: $t(colaborador.claveNombre),
                  })
                "
                data-prueba="pie-colaborador-boton"
                @click="abrirDialogo(colaborador, $event)"
              >
                <!--
                  Cada logotip va sobre paper clar (`surface` del tema
                  `papel`) en tots dos temes: els logotips porten fons blanc i,
                  sobre el carbonet, quedarien com un rectangle blanc retallat.
                -->
                <v-theme-provider
                  theme="papel"
                  with-background
                  tag="span"
                  class="pie-publico__colaborador bg-surface"
                  data-prueba="pie-colaborador-caja"
                >
                  <img
                    :src="colaborador.logotipo.url"
                    :width="colaborador.logotipo.ancho"
                    :height="colaborador.logotipo.alto"
                    :alt="$t(colaborador.claveNombre)"
                    class="pie-publico__logotipo"
                    loading="lazy"
                    decoding="async"
                  />
                </v-theme-provider>
              </button>
            </li>
          </ul>
          <!--
            Es munta en obrir-lo per primer cop: un `v-dialog` muntat afegeix
            a l'enrutador una guarda (`close-on-back`, que el tanca amb el
            botó Enrere) que endarrereix cada navegació un torn.
          -->
          <DialogoColaborador
            v-if="colaboradorSeleccionado"
            v-model="dialogoAbierto"
            :colaborador="colaboradorSeleccionado"
            @cerrado="alCerrarDialogo"
          />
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

/*
 * Tres caixes en una fila a totes les amplades. L'amplada màxima limita la
 * mida dels logotips a mòbil (una sola columna): cada caixa fa com a molt
 * (400 - 2 × 12) / 3 ≈ 125 px, és a dir, ~103 px de logotip (sense el
 * farciment ni la vora) i 68 px d'alçada. Els WebP de `recursos/` en tenen
 * almenys el doble de la mida mostrada (2x).
 */
.pie-publico__colaboradores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  max-width: 400px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/*
 * Caixa de paper clar del logotip (`surface` del tema `papel`, per
 * `v-theme-provider`). La vora (`on-surface` del paper al 57 % sobre la
 * caixa) en marca el límit amb més de 3:1 respecte a la caixa i al marc dels
 * dos temes, també amb la textura (ho comprova `PiePublico.spec.ts`): sobre el
 * beix del tema `papel` la caixa sola no es distingiria.
 */
.pie-publico__colaborador {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88px;
  padding: 10px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.57);
  border-radius: 8px;
}

/*
 * Botó del logotip: sense estils propis de botó; la caixa és la part visible.
 * Focus: contorn `acento` fora de la caixa, sobre el marc (més de 3:1 als dos
 * temes, també amb la textura; ho comprova `PiePublico.spec.ts`).
 */
.pie-publico__boton {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background-color: transparent;
  cursor: pointer;
}

.pie-publico__boton:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

/* El logotip cap sencer dins la caixa, sense deformar-se. */
.pie-publico__logotipo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.pie-publico__aviso {
  margin-top: 32px;
  font-size: 0.875rem;
}
</style>
