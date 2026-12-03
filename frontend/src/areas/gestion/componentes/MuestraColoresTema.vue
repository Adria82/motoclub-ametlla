<script setup lang="ts">
// Mostra dels colors d'un tema: els tokens amb el seu valor i les parelles
// de text i fons permeses, amb la ràtio de contrast calculada i si passa l'AA.
//
// Els valors hexadecimals no s'escriuen aquí: surten de `TEMAS` i les ràtios
// es calculen amb `compartido/tema/contraste.ts`.
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'

import { cumpleAA, ratioContraste } from '@/compartido/tema/contraste'
import {
  coloresDePareja,
  PAREJAS_CONTRASTE,
  TEMAS,
  type NombreTema,
  type ParejaContraste,
} from '@/compartido/tema/temas'

const props = defineProps<{
  /** Tema que es mostra. */
  nombreTema: NombreTema
}>()

const { t, locale } = useI18n()
const idTitulo = useId()

/** Tokens de color del tema (sense els `on-*`, que surten a les parelles). */
const tokens = computed(() =>
  Object.entries(TEMAS[props.nombreTema].colors)
    .filter(([token]) => !token.startsWith('on-'))
    .map(([token, valor]) => ({ token, valor })),
)

/** Classe de Vuetify que pinta el text amb un token. */
function claseTexto(token: string) {
  return token.startsWith('on-') ? token : `text-${token}`
}

/** Parelles amb els colors efectius, la ràtio i el resultat. */
const parejas = computed(() => {
  const formato = new Intl.NumberFormat(locale.value, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return PAREJAS_CONTRASTE.map((pareja: ParejaContraste, indice) => {
    const colores = coloresDePareja(props.nombreTema, pareja)
    const ratio = ratioContraste(colores.texto, colores.fondo)
    return {
      clave: `${indice}-${pareja.texto}-${pareja.fondo}`,
      pareja,
      nombreTexto:
        pareja.enfasis === 'media'
          ? t('gestion.estilo.colores.secundario', { token: pareja.texto })
          : pareja.texto,
      ratio: t('gestion.estilo.colores.ratio', { ratio: formato.format(ratio) }),
      cumple: cumpleAA(ratio),
      // El text secundari es pinta amb l'opacitat del tema, com a Vuetify.
      estiloTexto:
        pareja.enfasis === 'media'
          ? {
              color: `rgba(var(--v-theme-${pareja.texto}), var(--v-medium-emphasis-opacity))`,
            }
          : undefined,
    }
  })
})
</script>

<template>
  <v-theme-provider
    :theme="nombreTema"
    with-background
    tag="section"
    class="muestra-colores pa-4"
    :aria-labelledby="idTitulo"
  >
    <h3 :id="idTitulo">{{ $t(`gestion.estilo.colores.temas.${nombreTema}`) }}</h3>

    <h4 class="mt-4">{{ $t('gestion.estilo.colores.tokens') }}</h4>
    <ul class="muestra-colores__tokens mt-2">
      <li v-for="{ token, valor } in tokens" :key="token" class="muestra-colores__token">
        <span :class="`bg-${token}`" class="muestra-colores__color" aria-hidden="true">
          {{ $t('gestion.estilo.colores.muestra') }}
        </span>
        <code>{{ token }}</code>
        <span>{{ valor }}</span>
      </li>
    </ul>

    <h4 class="mt-6">{{ $t('gestion.estilo.colores.parejas') }}</h4>
    <v-table density="compact" class="mt-2 muestra-colores__tabla">
      <thead>
        <tr>
          <th scope="col">{{ $t('gestion.estilo.colores.columnas.ejemplo') }}</th>
          <th scope="col">{{ $t('gestion.estilo.colores.columnas.texto') }}</th>
          <th scope="col">{{ $t('gestion.estilo.colores.columnas.fondo') }}</th>
          <th scope="col">{{ $t('gestion.estilo.colores.columnas.ratio') }}</th>
          <th scope="col">{{ $t('gestion.estilo.colores.columnas.resultado') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fila in parejas" :key="fila.clave" data-prueba="pareja-contraste">
          <td>
            <span
              :class="[`bg-${fila.pareja.fondo}`, claseTexto(fila.pareja.texto)]"
              :style="fila.estiloTexto"
              class="muestra-colores__ejemplo"
              aria-hidden="true"
            >
              {{ $t('gestion.estilo.colores.muestra') }}
            </span>
          </td>
          <td>
            <code>{{ fila.nombreTexto }}</code>
          </td>
          <td>
            <code>{{ fila.pareja.fondo }}</code>
          </td>
          <td data-prueba="ratio-contraste">{{ fila.ratio }}</td>
          <td data-prueba="resultado-contraste">
            {{
              fila.cumple
                ? $t('gestion.estilo.colores.cumple')
                : $t('gestion.estilo.colores.noCumple')
            }}
          </td>
        </tr>
      </tbody>
    </v-table>
  </v-theme-provider>
</template>

<style scoped>
.muestra-colores__tokens {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  padding: 0;
  list-style: none;
}

.muestra-colores__token {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.muestra-colores__color {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 4px;
  font-weight: 600;
}

.muestra-colores__ejemplo {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 4px;
  font-weight: 600;
}

.muestra-colores__tabla code {
  overflow-wrap: anywhere;
}

/*
 * A mòbil, la taula ha de cabre sencera: cel·les més estretes, noms de token
 * més petits i sense la columna d'exemple (és decorativa).
 */
@media (max-width: 599.98px) {
  .muestra-colores__tabla :deep(th),
  .muestra-colores__tabla :deep(td) {
    padding-inline: 6px;
  }

  .muestra-colores__tabla :deep(th:first-child),
  .muestra-colores__tabla :deep(td:first-child) {
    display: none;
  }

  .muestra-colores__tabla code {
    font-size: 0.8125rem;
  }
}
</style>
