# Components comuns

Components Vue reutilitzats per més d'una àrea (pública, socis i gestió).
Els textos visibles surten de les traduccions (`comun.*` a
`compartido/i18n/mensajes/ca.ts`) i els colors, dels tokens del tema
(`compartido/tema/README.md`).

## `LogotipoClub`

Logotip original del club, amb un `<img>` (mai incrustat ni amb `v-html`).
Mostra la còpia exacta de `docs/projecte/img/logo.svg`, que no es modifica
mai (ho comprova un test).

| Prop         | Tipus     | Per defecte | Descripció                                              |
| ------------ | --------- | ----------- | ------------------------------------------------------- |
| `ancho`      | `number`  | `160`       | Amplada en píxels. L'alçada manté les proporcions.      |
| `decorativo` | `boolean` | `false`     | `alt` buit quan el nom del club ja és escrit al costat. |

```vue
<LogotipoClub :ancho="96" />
```

## `ConmutadorTema`

Botó que alterna el tema global entre `carbon` (fosc) i `papel` (clar) a
tota l'aplicació i en desa la preferència al navegador. L'etiqueta i la
icona indiquen l'acció, és a dir, el tema contrari a l'actiu: "Tema clar"
(sol) amb `carbon` i "Tema fosc" (lluna) amb `papel`. És un botó d'acció
normal, sense `aria-pressed`, perquè l'etiqueta ja canvia. El tema actiu es
llegeix del tema global de Vuetify, no del `v-theme-provider` on estigui
el botó. La icona és decorativa. És a la capçalera pública i a
`/gestion/estilo`.

## `NavegacionAccesible`

Ajudes globals a la navegació, per a les tres àrees. Va una sola vegada a
`App.vue`, com a primer fill de `v-app`:

- l'enllaç "Salta al contingut", primer element enfocable de la pàgina, que
  només es veu quan té el focus i porta el focus al `main` sense canviar
  l'adreça;
- una regió `role="status"` (`aria-live="polite"`) que anuncia la pàgina
  nova en canviar de ruta;
- el focus al primer `h1` del `main` (o al `main`, si no n'hi ha) en
  canviar de ruta. No es mou a la càrrega inicial ni quan només canvien la
  consulta o l'ancoratge.

La lògica és a `compartido/accesibilidad/navegacion.ts`. Cada pàgina ha de
tenir un sol `h1`.

## `AvisoPrevisualizacion`

Franja d'avís de la compilació de previsualització (el prototip publicat a
GitHub Pages): "Prototip amb dades de demostració…". La mostra `App.vue`,
després de `NavegacionAccesible`, només quan `esPrevisualizacion()`
(`compartido/entorno.ts`), a totes les pàgines de les tres àrees. És una
regió complementària amb nom, sense `aria-live` ni elements enfocables, i no
és fixa. Fa servir les parelles `crema-club` i `rojo-club` del tema.

## `ContenidoPrincipal`

El `<main>` de la pàgina (`v-main` amb `id="contenido-principal"` i
`tabindex="-1"`), destí de l'enllaç de salt i del focus. Només n'hi pot
haver un: el posa la maquetació de l'àrea (p. ex. `MaquetacionPublica`) o,
si la ruta no té `meta.maquetacionPropia`, `App.vue`.

## `SeccionPapel`

Secció amb el tema `papel` i la textura de paper. Dins, tots els tokens són
els del tema clar, de manera que els components hi tenen el contrast
correcte.

| Prop            | Tipus     | Per defecte | Descripció                     |
| --------------- | --------- | ----------- | ------------------------------ |
| `tag`           | `string`  | `'section'` | Element HTML                   |
| `bordeSuperior` | `boolean` | `false`     | Vora superior esquinçada       |
| `bordeInferior` | `boolean` | `false`     | Vora inferior esquinçada       |
| `textura`       | `boolean` | `true`      | Textura de paper (mai a mòbil) |

```vue
<SeccionPapel borde-superior borde-inferior class="px-4">
  <h2>…</h2>
</SeccionPapel>
```

Una `section` necessita un nom accessible si ha de ser una regió
(`aria-labelledby` amb l'encapçalament).
