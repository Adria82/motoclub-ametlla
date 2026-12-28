<script setup lang="ts">
// Capçalera de la web pública: logotip, "Des de 1975", navegació principal,
// accés a l'àrea de socis i indicador d'idioma.
//
// - Segueix el tema global, com el contingut i el peu: fosca amb `carbon` i
//   clara amb `papel`. El fons és el token `marco` (igual que el fons del
//   contingut amb `carbon`; beix envellit amb `papel`, perquè el marc es
//   distingeixi del contingut) i porta la textura del tema actiu
//   (`usarTexturaTema`). El commutador de tema (`ConmutadorTema`) canvia el
//   tema de tota l'aplicació.
// - Una sola `nav`. A partir de 1145 px (punt `lg` de Vuetify) els enllaços
//   es veuen en línia; per sota, es despleguen amb el botó "Menú" (patró
//   de divulgació: `aria-expanded` i `aria-controls`). El menú es tanca en
//   canviar de pàgina, amb Escapada (que torna el focus al botó) i quan el
//   focus surt de la `nav`, perquè el panell no tapi l'element enfocat
//   (WCAG 2.4.11).
// - L'entrada de la pàgina actual porta `aria-current="page"` (quan la ruta
//   és la de l'entrada), i la de la secció de la pàgina actual,
//   `aria-current="true"` (la pàgina en penja pel camí, p. ex.
//   `/historia/<slug>` de «La nostra història»; `compartido/accesibilidad/
//   enlaceActual.ts`). «Inici» només es marca a la mateixa pàgina d'inici, i
//   la pàgina no trobada no marca cap secció: ni la ruta de reserva
//   (`RUTA_NO_ENCONTRADA`) ni una pàgina de detall que la mostra dins de la
//   seva ruta (p. ex. `/historia/no-existeix`; `usarEsPaginaNoEncontrada`, a
//   `compartido/accesibilidad/paginaNoEncontrada.ts`). Per posar `aria-current` amb
//   aquests dos valors, l'enllaç és `custom` i pinta el seu `<a>`.
//   Visualment, totes dues porten a sota la brotxada corba del tema
//   (`TRAZO_MENU`, classe `subrayado-menu`),
//   tant en línia com al panell desplegat: va en un `span` amb el text, de
//   manera que fa l'amplada de la paraula i no la de la fila del panell. Les
//   entrades no actives porten la variant `TRAZO_MENU.claseAlPasar`: la
//   mateixa brotxada, del color del text (`on-marco`), en passar-hi el ratolí
//   o amb el focus de teclat (que conserva el seu contorn).
// - És fixa a dalt de la finestra en fer scroll (`position: sticky`), excepte
//   amb poca alçada de finestra (WCAG 1.4.10). Publica la seva alçada
//   (`usarAltoCabeceraFija`) perquè el document no hi amagui l'element
//   enfocat ni el destí d'un ancoratge (WCAG 2.4.11). El panell del menú
//   plegable no passa de la part visible de la finestra i, si cal, es desplaça
//   per dins.
// - L'idioma és només indicatiu: de moment l'única opció és el català.
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { RUTA_CRONOLOGIA, RUTA_NO_ENCONTRADA } from '@/areas/publica/nombresRutas'

import { usarAltoCabeceraFija } from '@/compartido/accesibilidad/cabeceraFija'
import { usarEsPaginaNoEncontrada } from '@/compartido/accesibilidad/paginaNoEncontrada'
import {
  ariaCurrentDeEnlace,
  estadoEnlaceActual,
  type EstadoEnlaceActual,
} from '@/compartido/accesibilidad/enlaceActual'
import ConmutadorTema from '@/compartido/componentes/ConmutadorTema.vue'
import LogotipoClub from '@/compartido/componentes/LogotipoClub.vue'
import { ICONOS } from '@/compartido/tema/iconos'
import { TRAZO_MENU } from '@/compartido/tema/mascaras'
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'

/** Entrades de la navegació principal, en ordre. */
const ENLACES = [
  { nombreRuta: 'inicio', claveTexto: 'publica.titulo' },
  { nombreRuta: RUTA_CRONOLOGIA, claveTexto: 'publica.historia.titulo' },
  { nombreRuta: 'actividades', claveTexto: 'publica.actividades.titulo' },
  { nombreRuta: 'hazte-socio', claveTexto: 'publica.hazteSocio.titulo' },
  { nombreRuta: 'actualidad', claveTexto: 'publica.actualidad.titulo' },
] as const

/** `id` del panell desplegable del menú (per a `aria-controls`). */
const ID_MENU = 'menu-publico'

const menuAbierto = ref(false)
const botonMenu = useTemplateRef<{ $el: HTMLElement }>('botonMenu')
const navegacion = useTemplateRef<HTMLElement>('navegacion')
const cabecera = useTemplateRef<HTMLElement>('cabecera')
const ruta = useRoute()
const enrutador = useRouter()
const claseTextura = usarTexturaTema()
const paginaNoEncontrada = usarEsPaginaNoEncontrada()
usarAltoCabeceraFija(cabecera)

/**
 * Entrades de la navegació amb el seu estat: pàgina actual (la ruta actual és
 * la de l'entrada; cap entrada no té paràmetres, així que coincidir pel nom
 * equival a l'`isExactActive` de `router-link`), secció de la pàgina actual
 * (descendent pel camí) o cap. La pàgina no trobada (la ruta de reserva o una
 * pàgina de detall que la mostra dins de la seva ruta) no marca cap secció.
 */
const enlaces = computed(() => {
  const caminoActual =
    ruta.name === RUTA_NO_ENCONTRADA || paginaNoEncontrada.value ? null : ruta.path
  return ENLACES.map((enlace) => {
    const caminoEnlace = enrutador.resolve({ name: enlace.nombreRuta }).path
    const estado: EstadoEnlaceActual = estadoEnlaceActual(
      ruta.name === enlace.nombreRuta,
      caminoActual,
      caminoEnlace,
    )
    return { ...enlace, estado }
  })
})

// En canviar de pàgina, el menú es tanca (el focus ja va al títol nou).
watch(
  () => ruta.path,
  () => {
    menuAbierto.value = false
  },
)

/** Tanca el menú desplegat i torna el focus al botó que l'obre. */
function cerrarMenu() {
  if (!menuAbierto.value) {
    return
  }
  menuAbierto.value = false
  botonMenu.value?.$el.focus()
}

/**
 * Tanca el menú, sense moure el focus, quan el focus passa a un element de
 * fora de la `nav` (p. ex. tabulant fins al contingut principal). Si no hi ha
 * element de destí (`relatedTarget` nul: clic en una zona no enfocable, la
 * finestra perd el focus o Safari, que no enfoca els botons en fer-hi clic),
 * no es tanca: el focus no va a cap element que el panell pugui tapar i
 * així un clic al botó "Menú" no el tanca i el torna a obrir.
 */
function alSalirFoco(evento: FocusEvent) {
  const destino = evento.relatedTarget
  if (destino instanceof Node && !navegacion.value?.contains(destino)) {
    menuAbierto.value = false
  }
}
</script>

<template>
  <header ref="cabecera" class="cabecera-publica bg-marco" :class="claseTextura">
    <div class="cabecera-publica__barra">
      <router-link
        :to="{ name: 'inicio' }"
        class="cabecera-publica__marca"
        :aria-label="$t('publica.cabecera.enlaceInicio')"
        data-prueba="enlace-marca"
      >
        <LogotipoClub :ancho="120" decorativo />
      </router-link>
      <span class="cabecera-publica__desde texto-titular">{{ $t('publica.cabecera.desde') }}</span>

      <nav
        ref="navegacion"
        class="cabecera-publica__navegacion"
        :aria-label="$t('publica.cabecera.navegacionPrincipal')"
        @keydown.esc="cerrarMenu"
        @focusout="alSalirFoco"
      >
        <v-btn
          ref="botonMenu"
          class="cabecera-publica__boton-menu"
          variant="text"
          :prepend-icon="menuAbierto ? ICONOS.cerrar : ICONOS.menu"
          :aria-expanded="menuAbierto ? 'true' : 'false'"
          :aria-controls="ID_MENU"
          data-prueba="boton-menu"
          @click="menuAbierto = !menuAbierto"
        >
          {{ $t('publica.cabecera.menu') }}
        </v-btn>

        <div
          :id="ID_MENU"
          class="cabecera-publica__menu bg-marco"
          :class="[claseTextura, { 'cabecera-publica__menu--abierto': menuAbierto }]"
        >
          <ul class="cabecera-publica__enlaces">
            <li v-for="enlace in enlaces" :key="enlace.nombreRuta">
              <router-link v-slot="{ href, navigate }" :to="{ name: enlace.nombreRuta }" custom>
                <a
                  :href="href"
                  class="cabecera-publica__enlace"
                  :aria-current="ariaCurrentDeEnlace(enlace.estado)"
                  :data-prueba="`enlace-${enlace.nombreRuta}`"
                  @click="navigate"
                >
                  <span
                    class="cabecera-publica__texto-enlace"
                    :class="enlace.estado === null ? TRAZO_MENU.claseAlPasar : TRAZO_MENU.clase"
                  >
                    {{ $t(enlace.claveTexto) }}
                  </span>
                </a>
              </router-link>
            </li>
          </ul>

          <div class="cabecera-publica__acciones">
            <v-btn
              :to="{ name: 'socios' }"
              variant="outlined"
              :prepend-icon="ICONOS.carnet"
              class="cabecera-publica__socios"
              data-prueba="enlace-socios"
            >
              {{ $t('publica.cabecera.areaSocios') }}
            </v-btn>

            <ConmutadorTema class="cabecera-publica__tema" />

            <span class="cabecera-publica__idioma texto-titular" data-prueba="indicador-idioma">
              <span aria-hidden="true">{{ $t('publica.cabecera.idioma.abreviatura') }}</span>
              <span class="d-sr-only">{{ $t('publica.cabecera.idioma.nombreAccesible') }}</span>
            </span>
          </div>
        </div>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/*
 * Mòbil primer: per defecte, el menú és plegable; a partir de 1145 px (punt
 * `lg` de Vuetify) els enllaços es mostren en línia. Els colors són tokens
 * del tema global (`carbon` o `papel`): `marco` per al fons (classe
 * `bg-marco`) i `on-marco` per al text. El panell desplegable porta el mateix
 * fons i la mateixa textura que la capçalera; en línia és transparent i sense
 * textura, perquè no es pinti dues vegades. Les vores són separadors
 * decoratius.
 */
.cabecera-publica {
  /*
   * Fixa a dalt en fer scroll, per sobre del contingut però per sota dels
   * overlays de Vuetify (diàlegs, a partir de 2000) i de l'enllaç de salt.
   * Sense animacions.
   */
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid rgba(var(--v-theme-on-marco), 0.16);
}

/*
 * Amb poca alçada de finestra (mòbil apaïsat, o text ampliat al 200 % amb el
 * zoom del navegador), deixa de ser fixa perquè no ocupi massa pantalla
 * (WCAG 1.4.10). Llavors publica una alçada de 0 (`usarAltoCabeceraFija`).
 */
@media (max-height: 500px) {
  .cabecera-publica {
    position: relative;
  }
}

.cabecera-publica__barra {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 1280px;
  margin: 0 auto;
  padding: 8px 12px;
}

.cabecera-publica__marca {
  display: inline-flex;
  flex: 0 0 auto;
  border-radius: 4px;
}

.cabecera-publica__marca :deep(img) {
  width: 88px;
}

.cabecera-publica__desde {
  flex: 0 1 auto;
  min-width: 0;
  padding-left: 12px;
  border-left: 1px solid rgba(var(--v-theme-on-marco), 0.4);
  font-size: 1.125rem;
  line-height: 1.1;
  color: rgb(var(--v-theme-on-marco));
}

.cabecera-publica__navegacion {
  margin-left: auto;
}

/*
 * Panell desplegable: sota la barra, a tota l'amplada de la capçalera. Com
 * que la capçalera és fixa, el panell no pot passar de la part visible de la
 * finestra: si és més alt (text gran, finestra baixa), es desplaça per dins.
 */
.cabecera-publica__menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  max-height: calc(100vh - var(--mc-alto-cabecera-fija, 0px));
  max-height: calc(100dvh - var(--mc-alto-cabecera-fija, 0px));
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 12px 16px;
  border-bottom: 1px solid rgba(var(--v-theme-on-marco), 0.16);
}

.cabecera-publica__menu--abierto {
  display: block;
}

.cabecera-publica__enlaces {
  margin: 0;
  padding: 0;
  list-style: none;
}

.cabecera-publica__enlace {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 4px;
  border-radius: 4px;
  color: rgb(var(--v-theme-on-marco));
  font-family: var(--mc-fuente-titular);
  font-size: 1.125rem;
  font-weight: 600;
  text-decoration: none;
}

/*
 * Text de l'entrada: posicionat, perquè hi pengi la brotxada de l'entrada
 * activa (`subrayado-menu`, del tema: `acento` amb un cos de ~4 px; sobre el
 * marc amb textura, en el pitjor punt, 4,67:1 a `carbon` i 4,05:1 a `papel`,
 * més que el 3:1 dels elements no textuals, `PAREJAS_NO_TEXTO`). L'estat el
 * dona `aria-current`; la brotxada és una forma i no depèn només del color.
 * L'interlineat ajustat acosta la brotxada a la línia del text, i el
 * desbordament la fa una mica més ampla que la paraula, com a la maqueta.
 * Al panell plegable és de 4 px, el `padding` horitzontal de l'enllaç: la
 * punta arriba just a la vora de l'enllaç i no travessa el contorn de focus
 * (que en queda 2 px fora). En línia, a partir de 1145 px, és de 10 px, sense
 * arribar a l'entrada del costat. En passar el
 * ratolí per una entrada no activa (o enfocar-la amb el teclat), el tema hi
 * pinta la mateixa brotxada en `on-marco` (`subrayado-menu-al-pasar`), en
 * lloc d'un subratllat de text; amb colors forçats o més contrast, el tema
 * torna al subratllat.
 */
.cabecera-publica__texto-enlace {
  position: relative;
  line-height: 1.2;
  --mc-subrayado-menu-desborde: 4px;
}

/*
 * Indicador de focus: `acento` sobre el marc (les mateixes ràtios que la
 * brotxada: 4,67:1 i 4,05:1 amb la textura). El mateix per als enllaços i per
 * als botons (Menú, Àrea de socis i tema).
 */
.cabecera-publica__enlace:focus-visible,
.cabecera-publica__marca:focus-visible,
.cabecera-publica__boton-menu:focus-visible,
.cabecera-publica__socios:focus-visible,
.cabecera-publica__tema:focus-visible {
  outline: 2px solid rgb(var(--v-theme-acento));
  outline-offset: 2px;
}

.cabecera-publica__acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 12px;
}

.cabecera-publica__idioma {
  color: rgb(var(--v-theme-on-marco));
}

@media (min-width: 1145px) {
  .cabecera-publica__barra {
    gap: 20px;
    padding: 12px 24px;
  }

  .cabecera-publica__marca :deep(img) {
    width: 120px;
  }

  .cabecera-publica__desde {
    padding-left: 20px;
    font-size: 1.375rem;
  }

  .cabecera-publica__boton-menu {
    display: none;
  }

  .cabecera-publica__menu,
  .cabecera-publica__menu--abierto {
    display: flex;
    align-items: center;
    gap: 16px;
    position: static;
    max-height: none;
    overflow-y: visible;
    padding: 0;
    background-color: transparent;
    background-image: none;
    border-bottom: 0;
  }

  .cabecera-publica__enlaces {
    display: flex;
    gap: 8px;
  }

  .cabecera-publica__enlace {
    padding: 0 8px;
  }

  .cabecera-publica__texto-enlace {
    --mc-subrayado-menu-desborde: 10px;
  }

  .cabecera-publica__acciones {
    margin-top: 0;
  }
}
</style>
