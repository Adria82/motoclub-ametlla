# ADR-0012 — Tipografies i icones del frontend

- **Estat:** Acceptat
- **Data:** 2026-12-03

## Motiu

La identitat visual Heritage Racing + Carbonet ([visió](../projecte/visio.md)
§5) demana titulars contundents d'aire esportiu, un text llegible i
anotacions manuscrites. A més:

- Vuetify espera per defecte les icones MDI, que no estaven instal·lades
  (TD-017), i els seus components interns (tancar, desplegable, caselles…)
  no mostraven cap icona.
- L'[ADR-0011](0011-eines-frontend.md) prohibeix carregar fonts o icones des
  d'un CDN (privacitat, RGPD).

Cal triar quines tipografies i quin joc d'icones s'empaqueten amb
l'aplicació.

## Decisió

- **Tipografies amb llicència OFL-1.1, instal·lades amb npm des de
  [Fontsource](https://fontsource.org/)**:
  - `@fontsource/barlow-condensed` per als titulars (pesos 600, i 600 i 700
    en cursiva);
  - `@fontsource/barlow` per al text (400, 400 en cursiva, 600 i 700);
  - `@fontsource/caveat` per a les anotacions manuscrites breus (600).

  Només s'importen els fitxers CSS dels pesos que es fan servir i del
  subconjunt `latin`, que inclou tots els caràcters del català (`à`, `ç`,
  `l·l`…). Es fan servir els paquets estàtics: Barlow i Barlow Condensed no
  tenen variant variable, i de Caveat només cal un pes.
- **Icones MDI en SVG:** el joc `mdi-svg` de Vuetify per a les icones
  internes dels components (porta els traços incrustats, sense dependències)
  i `@mdi/js` (Apache-2.0) per a les icones de l'aplicació. `@mdi/js` exporta
  cada icona com una constant: l'empaquetador només inclou les que
  s'importen.
- `build.assetsInlineLimit: 0` a `vite.config.ts`: les fonts, les textures i
  el logotip se serveixen sempre com a fitxers del mateix origen, mai com a
  URI `data:`. Així la CSP futura podrà limitar `font-src` i `img-src` a
  `'self'` (TD-015).
- Les dependències van a `dependencies` amb fita `^`, com la resta
  (ADR-0011), i les actualitza Dependabot (`npm`).

## Alternatives considerades

- **Altres famílies** (Oswald amb Source Sans 3, Permanent Marker per a les
  anotacions): Barlow Condensed i Barlow són de la mateixa família i
  combinen sense esforç. Permanent Marker té més aire de pinzell, però es
  llegeix pitjor.
- **Copiar els fitxers `woff2` al repositori:** evita una dependència, però
  les actualitzacions i el text de la llicència s'haurien de mantenir a mà.
- **Lucide:** el seu traç s'assembla més a les icones del mockup, però a
  Vuetify 4 el joc `lucide` necessita UnoCSS (una eina més i un altre ADR) o
  un joc d'icones propi.
- **Fonts d'icones (`@mdi/font`):** carreguen el joc sencer (centenars de
  kB) encara que se'n facin servir poques.
- **SVG propis per a tot:** dibuixar i mantenir les icones internes de
  Vuetify no aporta res mentre l'estil MDI encaixi.

## Conseqüències

- (+) Cap petició a dominis externs per a fonts o icones.
- (+) Les icones internes de Vuetify es veuen, i al build només hi ha les
  icones que es fan servir (TD-017 tancat).
- (+) Un pes o una icona nova és una línia d'importació.
- (−) Unes 213 kB de fonts `woff2`, que el navegador només descarrega si es
  fan servir. Els CSS de Fontsource també emeten els `.woff` de reserva al
  `dist/`, encara que no es descarreguin.
- (−) L'estil de les icones MDI no reprodueix exactament el traç del mockup.
- (−) Les llicències OFL-1.1 i Apache-2.0 demanen distribuir-ne l'avís amb
  l'aplicació, i el build encara no ho fa (TD-027).
