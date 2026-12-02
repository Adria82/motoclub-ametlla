# ADR-0011 — Eines del frontend

- **Estat:** Acceptat
- **Data:** 2026-12-02

## Motiu

El frontend necessita:

- un entorn d'execució i un gestor de paquets reproduïbles;
- un servidor de desenvolupament i un empaquetador;
- un enrutador per a les tres àrees;
- un sistema de traduccions, perquè la interfície és en català i ha d'estar
  preparada per a altres idiomes;
- comprovació de tipus, linter, formatador i framework de tests.

L'[arquitectura](../projecte/arquitectura.md) §3 ja fixa Vue 3, TypeScript i
Vuetify. Aquest ADR fixa les eines que els acompanyen i la versió major de
Vuetify.

## Decisió

- **Node 26 LTS**, fixat a `frontend/.nvmrc` i a `engines` de
  `package.json`. `frontend/.npmrc` activa `engine-strict`, de manera que
  `npm ci` falla amb un Node d'una altra major. El CI llegeix la versió de
  `.nvmrc`.
- **npm** com a gestor de paquets. `package-lock.json` es versiona i el CI
  instal·la amb `npm ci`.
- **Fites de versió:** les dependències s'acoten a la versió major (`^`),
  com al backend (ADR-0008). Les versions exactes queden al lockfile.
- **Vite** per al desenvolupament i el build, amb `@vitejs/plugin-vue` i
  `vite-plugin-vuetify`, que importa només els components de Vuetify que
  es fan servir.
- **Vuetify 4**, i no la 3 que deia l'arquitectura. La 3 és en
  manteniment i no hi havia codi de frontend per migrar. Les traduccions
  de Vuetify (locale `ca`) passen per vue-i18n amb `createVueI18nAdapter`,
  perquè hi hagi un sol idioma actiu.
- **Vue Router**, amb un fitxer de rutes per àrea i les pàgines carregades
  a demanda.
- **vue-i18n** en mode Composition (`legacy: false`), amb el català com a
  idioma per defecte i de reserva. Les claus en català defineixen l'esquema
  que han de seguir els altres idiomes. No cal `unsafe-eval` a la CSP.
- **TypeScript 6** amb **vue-tsc**. El `build` comprova els tipus abans
  d'empaquetar. TypeScript 7 (el compilador natiu) encara no és compatible
  amb vue-tsc ni amb typescript-eslint.
- **ESLint** (configuració *flat*) amb `typescript-eslint` i
  `eslint-plugin-vue`. La regla `vue/no-bare-strings-in-template` és un
  error: cap text visible no es pot escriure directament a una plantilla.
- **Prettier** com a formatador, amb `eslint-config-prettier` perquè les
  dues eines no xoquin. El CI executa `format:check`.
  `frontend/.gitattributes` força els finals de línia LF, perquè
  `format:check` també passi en una còpia de Windows.
- **Vitest** amb **jsdom** i **@vue/test-utils**. Els tests són a
  `frontend/tests/`, amb la mateixa estructura que `src/`.
- **Cap recurs des d'un CDN extern** (fonts, icones, scripts), per
  privacitat (RGPD). Les fonts i les icones s'empaqueten amb l'aplicació.

## Alternatives considerades

- **Vuetify 3:** encaixava amb l'arquitectura, però hauríem començat en una
  branca de manteniment i hauríem hagut de migrar quan ja hi hagués
  pantalles.
- **TypeScript 7:** `vue-tsc` no hi funciona i `typescript-eslint` no
  l'admet.
- **pnpm o yarn:** no aporten res en un sol paquet i afegeixen una eina.
- **Node 24 LTS:** és en manteniment. La 26 és la LTS activa i té més
  temps de suport.
- **Sense formatador:** el backend ja en té un (ruff format). Començar sense
  formatador obligaria a reformatar-ho tot més tard.
- **`@vue/eslint-config-*` i `@vue/tsconfig`:** són dependències que no
  calen. La configuració és curta i s'entén sense elles.
- **`@intlify/unplugin-vue-i18n`:** no cal per complir una CSP sense
  `unsafe-eval`.
- **happy-dom:** és més ràpid, però s'assembla menys a un navegador real
  que jsdom.

## Conseqüències

- (+) Una sola configuració de Vite per al desenvolupament, el build i els
  tests.
- (+) La regla de textos traduïts i la comprovació de tipus s'apliquen
  automàticament al lint, al build i al CI.
- (+) Partim de les versions actuals de Vue, Vuetify i les seves eines.
- (−) Les versions actuals tenen poc recorregut. Les guies i exemples de
  Vuetify 3 no sempre serveixen per a la 4.
- (−) Pujar a TypeScript 7 depèn de l'ecosistema (vue-tsc i
  typescript-eslint).
- (−) `engine-strict` obliga a tenir Node 26 en local per instal·lar les
  dependències.
- (−) Les dependències de desenvolupament tenen avisos de `npm audit`
  pendents de revisar amb els controls de seguretat del CI (#6).
