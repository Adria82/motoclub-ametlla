<script setup lang="ts">
// Pàgina d'inici de la web pública. La història hi és protagonista: després
// de la portada i dels accessos destacats ve la introducció a l'arxiu
// històric, abans de les activitats, les notícies i les invitacions.
//
// L'únic `h1` és el de la portada; cada secció té el seu `h2` i les targetes,
// `h3`. El títol de la pestanya i de l'anunci de navegació és el de la ruta
// ("Inici", `meta.claveTitulo`).
//
// El contenidor de la pàgina porta la textura del tema actiu
// (`usarTexturaTema`): així la portada i les seccions sobre el fons
// (els accessos destacats, les activitats, les notícies i les invitacions)
// comparteixen un sol mosaic continu. Només la tapa la introducció a l'arxiu
// (`SeccionPapel`, amb fons i textura propis).
import { usarTexturaTema } from '@/compartido/tema/usarTexturaTema'
import AccesosDestacados from '../componentes/AccesosDestacados.vue'
import IntroduccionArchivo from '../componentes/IntroduccionArchivo.vue'
import InvitacionesInicio from '../componentes/InvitacionesInicio.vue'
import NoticiasInicio from '../componentes/NoticiasInicio.vue'
import PortadaInicio from '../componentes/PortadaInicio.vue'
import ProximasActividades from '../componentes/ProximasActividades.vue'

const claseTextura = usarTexturaTema()
</script>

<template>
  <div class="pagina-inicio" :class="claseTextura">
    <PortadaInicio />
    <AccesosDestacados />
    <IntroduccionArchivo />
    <ProximasActividades />
    <NoticiasInicio />
    <InvitacionesInicio />
  </div>
</template>
