<script setup lang="ts">
// Portada de la pàgina d'inici: el títol principal (l'únic `h1` de la pàgina),
// el lema, una presentació breu del club i les dues crides principals.
//
// - El text de presentació només recull fets de la visió del projecte (§1).
// - Segueix el tema global. No pinta fons propi: la textura del tema actiu
//   la posa el contenidor de la pàgina d'inici (`PaginaInicio`), perquè el
//   mosaic continuï sense tall per les seccions de sota.
// - Amb el tema `carbon`, com a la maqueta, porta la vinyeta
//   (`vineta-carbon`: vores enfosquides, sobre la textura) i les brotxades
//   vermelles decoratives de la cantonada superior esquerra
//   (`brochazos-rojos`), totes dues de `compartido/tema/estilos.css`. Les
//   brotxades s'esvaeixen abans d'arribar a la caixa del text, que es declara
//   amb les mateixes mides que el marge de `.portada-inicio__contenido`.
// - La imatge és una il·lustració generada amb IA (un pilot de trial en blanc i
//   negre), no una fotografia d'època ni material de l'arxiu. Com que en té
//   l'aparença, el peu visible (`creditoRecreacion`) diu que és una recreació,
//   i el text alternatiu la descriu com a il·lustració recreada, sense
//   atribuir-li persones, data ni lloc. És a la primera pantalla: no es
//   carrega en diferit i es demana amb prioritat alta. Es publica en WebP a
//   800 i 1600 px d'amplada (`srcset`); `sizes` segueix l'amplada de la
//   columna (vegeu els estils).
import { ICONOS } from '@/compartido/tema/iconos'

import { RUTA_CRONOLOGIA } from '../nombresRutas'
import imagenPortada1600 from '../recursos/portada-recreacion-piloto-1600.webp'
import imagenPortada800 from '../recursos/portada-recreacion-piloto-800.webp'

/** Fonts de la imatge de la portada, per amplada intrínseca. */
const FUENTES_PORTADA = `${imagenPortada800} 800w, ${imagenPortada1600} 1600w`

/**
 * Amplada mostrada de la imatge: a mòbil, la pantalla menys els dos marges
 * laterals de 16 px; a partir de 840 px, la meitat del contingut (1280 px com
 * a màxim) menys els dos marges de 24 px i l'espai de 32 px entre columnes.
 */
const ANCHOS_PORTADA =
  '(min-width: 1280px) 600px, (min-width: 840px) calc(50vw - 40px), calc(100vw - 32px)'
</script>

<template>
  <section
    class="portada-inicio vineta-carbon brochazos-rojos"
    aria-labelledby="portada-inicio-titulo"
  >
    <div class="portada-inicio__contenido">
      <div class="portada-inicio__texto">
        <h1 id="portada-inicio-titulo" class="portada-inicio__titulo">
          <i18n-t
            keypath="publica.inicio.portada.titulo"
            tag="span"
            class="portada-inicio__tiza grano-tiza"
            scope="global"
          >
            <template #aniversario>
              <span class="portada-inicio__aniversario">{{
                $t('publica.inicio.portada.tituloAniversario')
              }}</span>
            </template>
            <template #lema>
              <i18n-t
                keypath="publica.inicio.portada.tituloLema"
                tag="span"
                class="portada-inicio__lema texto-pincel subrayado-pincel"
                scope="global"
              >
                <template #destacado>
                  <span class="portada-inicio__destacado text-acento">{{
                    $t('publica.inicio.portada.tituloDestacado')
                  }}</span>
                </template>
              </i18n-t>
            </template>
          </i18n-t>
        </h1>
        <p class="portada-inicio__subtitulo texto-titular">
          {{ $t('publica.inicio.portada.subtitulo') }}
        </p>
        <p class="portada-inicio__presentacion text-body-large">
          {{ $t('publica.inicio.portada.presentacion') }}
        </p>
        <div class="portada-inicio__acciones">
          <v-btn
            :to="{ name: RUTA_CRONOLOGIA }"
            color="primary"
            size="large"
            :prepend-icon="ICONOS.historia"
            :append-icon="ICONOS.avanzar"
            class="portada-inicio__accion"
            data-prueba="portada-historia"
          >
            {{ $t('publica.inicio.portada.descubrirHistoria') }}
          </v-btn>
          <v-btn
            :to="{ name: 'hazte-socio' }"
            variant="outlined"
            size="large"
            :prepend-icon="ICONOS.hazteSocio"
            :append-icon="ICONOS.avanzar"
            class="portada-inicio__accion"
            data-prueba="portada-hazte-socio"
          >
            {{ $t('publica.inicio.portada.hazteSocio') }}
          </v-btn>
        </div>
      </div>

      <figure class="portada-inicio__imagen" data-prueba="portada-imagen">
        <img
          :src="imagenPortada800"
          :srcset="FUENTES_PORTADA"
          :sizes="ANCHOS_PORTADA"
          :alt="$t('publica.inicio.portada.imagenAlternativo')"
          width="1600"
          height="900"
          fetchpriority="high"
        />
        <figcaption
          class="portada-inicio__credito text-medium-emphasis"
          data-prueba="portada-credito-recreacion"
        >
          {{ $t('publica.inicio.portada.creditoRecreacion') }}
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
/*
 * Mòbil primer: una columna; a partir de 840 px (punt `md`), dues.
 * El marge superior i el lateral del contingut són variables perquè les
 * brotxades (`brochazos-rojos`) en calculin la caixa del text: la vora
 * esquerra del text és el marge lateral més la meitat de l'espai que sobra
 * fora dels 1280 px del contingut.
 */
.portada-inicio {
  --portada-margen-superior: 32px;
  --portada-margen-lateral: 16px;
  --mc-brochazos-limite-x: calc(max(0px, (100% - 1280px) / 2) + var(--portada-margen-lateral));
  --mc-brochazos-limite-y: var(--portada-margen-superior);
}

.portada-inicio__contenido {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--portada-margen-superior) var(--portada-margen-lateral) 40px;
}

@media (min-width: 840px) {
  .portada-inicio {
    --portada-margen-superior: 56px;
    --portada-margen-lateral: 24px;
  }

  .portada-inicio__contenido {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    padding-bottom: 64px;
  }
}

/*
 * Títol de cartell, amb gra de guix (`grano-tiza`) sobre tot el text:
 * - «50 anys»: lletra de titulars, cursiva i majúscules.
 * - El lema: lletra de pinzell (`texto-pincel`), en minúscula, una mica
 *   inclinat i amb un traç de pinzell a sota (`subrayado-pincel`). La part
 *   destacada va en una línia pròpia. El destacat i el traç van en `acento`.
 * Les mides mínimes són de text gran (≥ 24 px): el gra només hi garanteix el
 * 3:1 del text gran (`mascaras.ts`). La màscara no es posa a l'`h1` perquè
 * no retalli el contorn de focus (el focus hi va en canviar de pàgina).
 */
.portada-inicio__titulo {
  overflow-wrap: break-word;
}

/* El marge interior evita que la màscara retalli les lletres que sobresurten. */
.portada-inicio__tiza {
  display: block;
  padding: 0.1em 0.25em 0.2em;
  margin: -0.1em -0.25em -0.2em;
}

.portada-inicio__aniversario {
  display: block;
  font-size: clamp(3.5rem, 20vw, 7rem);
  line-height: 0.95;
  text-transform: uppercase;
}

.portada-inicio__lema {
  --mc-alto-subrayado-pincel: 0.3em;

  position: relative;
  display: inline-block;
  max-width: 100%;
  margin-top: 0.1em;
  padding-bottom: 0.3em;
  font-size: clamp(2.5rem, 15vw, 5rem);
  line-height: 1.05;
  /*
   * Inclinació amb `skewY`, no amb `rotate`: només desplaça els punts en
   * vertical (la dreta puja), de manera que les vores esquerra i dreta queden
   * exactament on són sense girar. Així el lema no surt mai de la columna del
   * text, sigui quin sigui el nombre de línies o la mida de la lletra: ni
   * entra a la franja de les brotxades ni el retalla la màscara del gra. Un
   * gir desplaçaria la part de dalt cap a l'esquerra (o la de baix cap a la
   * dreta) en proporció a l'alçada del lema. La pujada de la dreta
   * (amplada × tan 4°: menys de 60 px fins i tot amb la columna única de
   * 839 px) queda dins la caixa del text, sobre la línia de «50 anys»
   * (com a mínim 3,5rem d'alt), mai a la franja superior de les brotxades.
   */
  transform: skewY(-4deg);
  transform-origin: left bottom;
}

.portada-inicio__destacado {
  display: block;
}

/* Amb colors forçats o més contrast, el lema va recte (sense traç ni gra). */
@media (forced-colors: active), (prefers-contrast: more) {
  .portada-inicio__lema {
    transform: none;
  }
}

.portada-inicio__subtitulo {
  margin-top: 16px;
  font-size: 1.375rem;
}

.portada-inicio__presentacion {
  max-width: 36rem;
  margin-top: 16px;
}

.portada-inicio__acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

/* A mòbil, el text dels botons pot ocupar més d'una línia sense desbordar. */
.portada-inicio__accion {
  max-width: 100%;
  height: auto;
  min-height: 44px;
  padding-block: 8px;
}

.portada-inicio__accion :deep(.v-btn__content) {
  white-space: normal;
}

.portada-inicio__accion:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.portada-inicio__imagen {
  margin: 0;
}

.portada-inicio__imagen img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 4px;
}

/* Peu discret però llegible: text secundari del tema (contrast comprovat). */
.portada-inicio__credito {
  margin-top: 8px;
  font-size: 0.875rem;
}
</style>
