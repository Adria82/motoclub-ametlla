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

Botó que activa o desactiva el tema clar (`papel`) a tota l'aplicació i en
desa la preferència al navegador. És un botó de commutació accessible:
l'etiqueta és fixa ("Tema clar") i l'estat el diu `aria-pressed`. La icona
és decorativa. De moment només és a `/gestion/estilo`.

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
