<script setup lang="ts">
// Introducció a l'arxiu històric a la pàgina d'inici: una secció de paper amb
// el text de presentació, l'enllaç a l'arxiu i una selecció d'esdeveniments
// (`obtenerSeleccionDestacados`), cadascun enllaçat a la seva fitxa.
//
// - Les dades surten del repositori de l'arxiu (`usarRepositorioPatrimonio`),
//   mai de la maqueta: la cronologia de la maqueta no està verificada.
// - De cada esdeveniment només es mostra l'any (o "cap al <any>" si la data
//   és aproximada), mai una precisió que la data no té.
// - L'estat (carregant, sense connexió, sense esdeveniments) s'anuncia en una
//   regió `role="status"` que és sempre al document, perquè els lectors de
//   pantalla en detectin els canvis.
// - El collage mostra dues il·lustracions RECREADES AMB IA en to sèpia
//   (provisionals fins que hi hagi un encàrrec artístic o material real). Com
//   que imiten fotografies d'època i una porta el nom del club en una
//   pancarta, van dins un `figure` amb un peu visible (`creditoRecreacion`)
//   que diu que no són material de l'arxiu ni representen persones, llocs o
//   fets reals, i els textos alternatius comencen per «Il·lustració
//   recreada». No són a la primera pantalla: es carreguen en diferit. Es
//   publiquen en una sola mida, l'original (627 i 545 px d'amplada), més gran
//   que l'amplada mostrada (menys de 320 px).
import { computed, onMounted, ref } from 'vue'

import SeccionPapel from '@/compartido/componentes/SeccionPapel.vue'
import { ICONOS } from '@/compartido/tema/iconos'

import { obtenerSeleccionDestacados } from '../inicio/destacados'
import { rutaFichaAcontecimiento } from '../patrimonio/enlaces'
import { claveAnioHistorico } from '../patrimonio/etiquetas'
import { usarRepositorioPatrimonio } from '../patrimonio/inyeccion'
import type { ResumenAcontecimiento } from '../patrimonio/repositorio'
import imagenOrigenes from '../recursos/archivo-recreacion-origenes.webp'
import imagenTrialIndoor from '../recursos/archivo-recreacion-trial-indoor.webp'

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'sinConexion' }
  | { tipo: 'listo'; acontecimientos: readonly ResumenAcontecimiento[] }

const repositorio = usarRepositorioPatrimonio()
const estado = ref<Estado>({ tipo: 'cargando' })

/** Clau del missatge d'estat, o `null` si hi ha esdeveniments per mostrar. */
const claveMensaje = computed(() => {
  switch (estado.value.tipo) {
    case 'cargando':
      return 'publica.inicio.archivo.cargando'
    case 'sinConexion':
      return 'publica.inicio.archivo.sinConexion'
    case 'listo':
      return estado.value.acontecimientos.length === 0 ? 'publica.inicio.archivo.vacio' : null
  }
  return null
})

const acontecimientos = computed(() =>
  estado.value.tipo === 'listo' ? estado.value.acontecimientos : [],
)

onMounted(async () => {
  const resultado = await obtenerSeleccionDestacados(repositorio)
  estado.value =
    resultado.tipo === 'respuesta'
      ? { tipo: 'listo', acontecimientos: resultado.datos }
      : { tipo: 'sinConexion' }
})
</script>

<template>
  <SeccionPapel
    class="introduccion-archivo"
    borde-superior
    borde-inferior
    aria-labelledby="introduccion-archivo-titulo"
  >
    <div class="introduccion-archivo__contenido">
      <figure class="introduccion-archivo__collage" data-prueba="archivo-collage">
        <div class="introduccion-archivo__fotos">
          <img
            class="introduccion-archivo__foto introduccion-archivo__foto--principal"
            :src="imagenOrigenes"
            :alt="$t('publica.inicio.archivo.imagenes.origenes')"
            width="627"
            height="448"
            loading="lazy"
            decoding="async"
          />
          <img
            class="introduccion-archivo__foto introduccion-archivo__foto--secundaria"
            :src="imagenTrialIndoor"
            :alt="$t('publica.inicio.archivo.imagenes.trialIndoor')"
            width="545"
            height="448"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption
          class="introduccion-archivo__credito text-medium-emphasis"
          data-prueba="archivo-credito-recreacion"
        >
          {{ $t('publica.inicio.archivo.creditoRecreacion') }}
        </figcaption>
      </figure>

      <div class="introduccion-archivo__texto">
        <p class="introduccion-archivo__antetitulo texto-titular text-acento">
          {{ $t('publica.inicio.archivo.antetitulo') }}
        </p>
        <h2 id="introduccion-archivo-titulo" class="introduccion-archivo__titulo">
          {{ $t('publica.inicio.archivo.titulo') }}
        </h2>
        <p class="mt-4">{{ $t('publica.inicio.archivo.texto') }}</p>
        <v-btn
          :to="{ name: 'historia' }"
          color="acento"
          variant="outlined"
          :append-icon="ICONOS.avanzar"
          class="introduccion-archivo__explorar mt-6"
          data-prueba="archivo-explorar"
        >
          {{ $t('publica.inicio.archivo.explorar') }}
        </v-btn>
      </div>

      <div class="introduccion-archivo__seleccion">
        <h3 class="introduccion-archivo__subtitulo">
          {{ $t('publica.inicio.archivo.seleccion') }}
        </h3>
        <p role="status" aria-live="polite" data-prueba="archivo-estado">
          <template v-if="claveMensaje !== null">{{ $t(claveMensaje) }}</template>
        </p>
        <ol v-if="acontecimientos.length > 0" class="introduccion-archivo__cronologia" role="list">
          <li
            v-for="acontecimiento in acontecimientos"
            :key="acontecimiento.id"
            class="introduccion-archivo__hito"
            data-prueba="archivo-destacado"
          >
            <router-link
              :to="rutaFichaAcontecimiento(acontecimiento.slug)"
              class="introduccion-archivo__enlace"
            >
              <time
                v-if="!acontecimiento.fecha.aproximada"
                :datetime="String(acontecimiento.fecha.anio)"
                class="introduccion-archivo__anio texto-titular"
              >
                {{
                  $t(claveAnioHistorico(acontecimiento.fecha), { anio: acontecimiento.fecha.anio })
                }}
              </time>
              <span v-else class="introduccion-archivo__anio texto-titular">
                {{
                  $t(claveAnioHistorico(acontecimiento.fecha), { anio: acontecimiento.fecha.anio })
                }}
              </span>
              {{ ' ' }}
              <span class="introduccion-archivo__titulo-hito">{{ acontecimiento.titulo }}</span>
            </router-link>
          </li>
        </ol>
      </div>
    </div>
  </SeccionPapel>
</template>

<style scoped>
/*
 * Mòbil primer: una columna (text i selecció); a partir de 840 px, dues; a
 * partir de 1145 px, tres, amb el collage d'il·lustracions recreades i el seu
 * peu a l'esquerra (per sota, no es mostra).
 */
.introduccion-archivo__contenido {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
  max-width: 1280px;
  margin: 0 auto;
  padding: 32px 16px;
}

.introduccion-archivo__collage {
  display: none;
}

@media (min-width: 840px) {
  .introduccion-archivo__contenido {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    padding: 48px 24px;
  }
}

@media (min-width: 1145px) {
  .introduccion-archivo__contenido {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1fr);
  }

  .introduccion-archivo__collage {
    display: block;
    margin: 0;
  }
}

/*
 * Les dues il·lustracions són apaïsades: es mostren senceres, amb la seva
 * proporció (`height: auto`), sense retallar ni deformar. La caixa segueix
 * l'amplada de la columna (`aspect-ratio`), de manera que la superposició
 * és la mateixa a qualsevol amplada.
 */
.introduccion-archivo__fotos {
  position: relative;
  aspect-ratio: 6 / 5;
}

/* Il·lustracions lleugerament girades, com fotografies sobre la taula. */
.introduccion-archivo__foto {
  position: absolute;
  height: auto;
  border: 6px solid rgb(var(--v-theme-surface));
  border-radius: 2px;
}

.introduccion-archivo__foto--principal {
  top: 0;
  left: 0;
  width: 78%;
  transform: rotate(-3deg);
}

.introduccion-archivo__foto--secundaria {
  right: 0;
  bottom: 0;
  width: 58%;
  transform: rotate(4deg);
}

/* Peu sobre el paper: text secundari del tema `papel` (contrast comprovat). */
.introduccion-archivo__credito {
  margin-top: 12px;
  font-size: 0.875rem;
}

.introduccion-archivo__antetitulo {
  font-size: 1.25rem;
}

.introduccion-archivo__titulo {
  font-size: clamp(2rem, 6vw, 2.75rem);
}

.introduccion-archivo__explorar {
  max-width: 100%;
}

.introduccion-archivo__explorar:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.introduccion-archivo__subtitulo {
  margin-bottom: 8px;
}

/*
 * Cronologia vertical: una línia i un punt per esdeveniment, en `acento`
 * (decoratius; sobre el paper fan més de 3:1). L'any i el títol formen un
 * sol enllaç; el títol va subratllat perquè l'enllaç no depengui del color.
 */
.introduccion-archivo__cronologia {
  margin: 0;
  padding: 0;
  list-style: none;
}

.introduccion-archivo__hito {
  position: relative;
  padding: 0 0 4px 28px;
}

.introduccion-archivo__hito::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 6px;
  width: 2px;
  background-color: rgb(var(--v-theme-acento));
}

.introduccion-archivo__hito:first-child::before {
  top: 18px;
}

.introduccion-archivo__hito:last-child::before {
  bottom: calc(100% - 18px);
}

.introduccion-archivo__hito::after {
  content: '';
  position: absolute;
  top: 12px;
  left: 1px;
  width: 12px;
  height: 12px;
  border: 2px solid rgb(var(--v-theme-acento));
  border-radius: 50%;
  background-color: rgb(var(--v-theme-background));
}

/*
 * L'enllaç no és flexible: així l'espai entre l'any i el títol es pinta i el
 * nom accessible de l'enllaç els separa ("1984 Títol", no "1984Títol").
 */
.introduccion-archivo__enlace {
  display: block;
  min-height: 44px;
  padding: 6px 4px;
  border-radius: 4px;
  color: rgb(var(--v-theme-on-background));
  text-decoration: none;
}

.introduccion-archivo__enlace:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.introduccion-archivo__anio {
  display: inline-block;
  min-width: 4.5rem;
  margin-right: 8px;
  font-size: 1.25rem;
  color: rgb(var(--v-theme-acento));
}

.introduccion-archivo__titulo-hito {
  overflow-wrap: anywhere;
  text-decoration: underline;
}

.introduccion-archivo__enlace:hover .introduccion-archivo__titulo-hito {
  text-decoration-thickness: 2px;
}
</style>
