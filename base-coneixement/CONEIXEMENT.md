# Coneixement del projecte — estat actual

Última actualització: 2026-12-28

Aquest fitxer descriu l'estat actual del sistema. Es **reescriu** quan
l'estat canvia: ha de ser concís i veraç. Les decisions són als ADR
(`docs/adr/`); aquí només n'hi ha l'índex.

## 1. Visió general

Plataforma digital del Moto Club l'Ametlla: web pública amb arxiu històric,
àrea privada de socis i gestió interna. Visió completa a
`docs/projecte/visio.md`.

## 2. Estat actual

- Fase: **preparació de M2 Nucli de plataforma**. M0 Fonaments i M1
  Prototip visual (issues #19–#26) estan completades. Hi ha el mètode de
  treball (CLAUDE.md, agents, skills, base de coneixement, documentació i
  CI de documentació).
- M2 està bloquejada per tres decisions pendents
  (`docs/projecte/pla-de-treball.md`): proveïdor d'identitat i MFA, gestor
  de continguts integrat o *headless*, i allotjament i emmagatzematge
  multimèdia. Cadascuna es resoldrà amb un ADR abans de redactar els issues
  de M2 (`/planificar-issues`). També s'hi han de resoldre el TD-009 i el TD-037. La
  persistència dels mòduls ja està decidida (issue #39, ADR-0017).
- Issue obert fora de fita: #30 (formulari públic per compartir records).
  Depèn de l'emmagatzematge multimèdia i del primer mòdul amb taules.
- **Backend:** esquelet a `backend/` (issue #1). Té els set mòduls amb les
  tres capes, la configuració i la fàbrica d'aplicació. Encara no té taules.
  L'únic endpoint és `GET /api/salud` (mòdul `auditoria_admin`, issue #5,
  PROC-001). És públic i no exposa cap detall intern.
- **Persistència** (issue #4, ADR-0010):
  - PostgreSQL 19 (imatge Debian fixada per digest) a `docker-compose.yml`,
    amb les bases de dades `motoclub` i `motoclub_pruebas`. El projecte de
    Compose es diu `motoclub` (`name:`) i el volum, `motoclub_pg_datos`
    (nom explícit). No es fa servir `container_name:`: el nom del
    contenidor el deriva Compose (`motoclub-postgres-1`). Com que el nom
    del projecte, el volum i el port són fixos, no hi pot haver dues còpies
    del repositori aixecades alhora (TD-024).
  - SQLAlchemy 2 síncron amb psycopg 3. `Base`, el motor, la fàbrica de
    sessions (`expire_on_commit=False`) i `UnidadDeTrabajoSqlAlchemy` són a
    `compartido/persistencia.py`. El port pur `UnidadDeTrabajo` és a
    `compartido/unidad_de_trabajo.py` (issue #39, ADR-0017). `main.py` desa
    el motor i la fàbrica de sessions a `app.state`.
  - Alembic a `backend/migraciones/`, amb una sola migració inicial buida.
    `env.py` treballa amb esquemes (`include_schemas` i el filtre
    `crear_filtro_esquemas` de `compartido/persistencia.py`, que només deixa
    passar l'esquema per defecte, on hi ha `alembic_version`, i els de
    `Base.metadata`). Encara no hi ha cap
    esquema de mòdul.
  - `MOTOCLUB_BASE_DATOS_URL` és obligatòria (`SecretStr`).
  - El motor té un `connect_timeout` de 5 s
    (`TIEMPO_ESPERA_CONEXION_SEGUNDOS`). També val per a Alembic.
- **Regles d'arquitectura comprovades** (issue #2, ADR-0009):
  - Contractes d'import-linter a `backend/pyproject.toml`: capes, domini i
    aplicació purs, nucli compartit, `motoclub.main` només com a arrel i
    dos contractes d'aïllament per mòdul.
  - Tests d'arquitectura a `backend/tests/arquitectura/`: llista blanca de
    la biblioteca estàndard amb `grimp`, sense importacions dinàmiques,
    estructura de mòduls, i proves que els contractes detecten infraccions.
- **Frontend:** esquelet a `frontend/` (issue #3, ADR-0011).
  - Vite 8, Vue 3.5, Vuetify 4, Vue Router 5, vue-i18n 11 i TypeScript 6
    amb vue-tsc. Node 26 a `.nvmrc` i `engine-strict` a `.npmrc`.
  - Web pública amb maquetació (capçalera, navegació i peu; issue #21) a
    `/`, `/historia`, `/actividades`, `/hazte-socio`, `/actualidad`,
    `/comparte-recuerdos` (provisionals excepte `/` i `/historia`; l'última, fora de
    la navegació, i el seu formulari és l'issue #30) i la 404. La capçalera
    és fixa (`sticky`) excepte amb poca alçada de finestra, i el menú marca
    també la secció de les pàgines que en pengen (#23).
  - Pàgina d'inici (issue #22): portada (titular amb lletra de pinzell i
    gra de guix, ADR-0013), accessos, introducció a l'arxiu
    amb una selecció del repositori, activitats i notícies `[DEMO]` locals
    (`areas/publica/inicio/`) i invitacions. La portada, les activitats i el
    collage de l'arxiu mostren il·lustracions generades amb IA, provisionals
    fins a un encàrrec artístic o material real (TD-047). El peu mostra els
    logotips dels tres col·laboradors reals (Ajuntament de l'Ametlla del
    Vallès, L'Ametlla Dolça i GASGAS; autoritzats per l'usuari), amb un
    diàleg per a cadascun (`DialogoColaborador`); el contacte del peu
    continua sent `[DEMO]`. `/socios` i `/gestion` diuen
    que l'àrea encara no està disponible, sense maquetació i sense protegir. Totes es carreguen a
    demanda. Detall a `docs/projecte/disseny.md`.
  - Tema visual Heritage Racing + Carbonet (issue #19, ADR-0012):
    temes `carbon` (fosc, per defecte) i `papel` (clar), fonts OFL i
    icones MDI empaquetades, textures, vores esquinçades, `LogotipoClub`,
    `ConmutadorTema` (a la capçalera pública) i `SeccionPapel`. Guia visual
    a `/gestion/estilo`
    (sense protegir, com tot `/gestion`). Detall a
    `docs/projecte/disseny.md`.
  - Contracte de dades de l'arxiu històric (issue #20) a
    `areas/publica/patrimonio/`: tipus, repositori asíncron i
    implementació de demostració amb dades `[DEMO]` en JSON carregades a
    demanda. `main.ts` proveeix el repositori de demostració. El fan servir
    la pàgina d'inici (#22) i la fitxa d'esdeveniment. Detall a
    `docs/projecte/arxiu-historic.md`.
  - Fitxa d'esdeveniment `/historia/<slug>` (issue #23, PROC-002):
    `PaginaFichaAcontecimiento` i els components de
    `areas/publica/componentes/archivo/` (data, «pendent de documentar»,
    etiqueta d'autenticitat, targeta i visor `v-dialog` del multimèdia), amb
    ruta de migues (`RutaMigas`).
  - Col·leccions (issue #25, PROC-004): llista `/historia/colecciones`
    (`PaginaColecciones`, `TarjetaColeccion`) i pàgina d'una col·lecció
    `/historia/colecciones/<slug>` (`PaginaColeccion`: esdeveniments en ordre
    cronològic i una sola galeria amb visor, en l'ordre de la col·lecció).
    S'hi arriba des de la cronologia, des de la fitxa i des de les
    col·leccions de cada fitxa. Detall a `docs/projecte/arxiu-historic.md`
    (Col·leccions) i `docs/projecte/disseny.md` (Col·leccions).
  - Cronologia `/historia` (issue #24, PROC-003): `PaginaCronologia` i
    `TarjetaAcontecimiento`. Mostra una dècada cada vegada, o totes amb
    «Totes» (`decada=todas`). Té índex d'anys, filtres per tipus a l'adreça,
    desplaçament diferit en tornar enrere, i migues de la fitxa que hi tornen
    amb l'estat d'origen. Detall a `docs/projecte/arxiu-historic.md`
    (Pàgina de la cronologia) i `docs/projecte/disseny.md` (Cronologia).
  - `/gestion` mostra l'estat de salut del backend (#5), excepte a la
    previsualització.
  - **Previsualització a GitHub Pages** (issue #26, ADR-0016): mode de Vite
    `previsualizacion` (`npm run build:previsualizacion`; per veure-la en
    local, `npm run preview:previsualizacion`). El connector
    `frontend/configuracion/previsualizacion.ts` només s'aplica en aquest
    mode i posa la base `/motoclub-ametlla/`, el `noindex` i un `404.html`
    idèntic a `index.html`. L'enrutador fa servir `import.meta.env.BASE_URL`.
    Només en aquest mode, `App.vue` mostra l'avís `AvisoPrevisualizacion`
    a totes les pàgines i `IndicadorSalud` no crida l'API (estat
    `noDisponible`). Adreça: `https://adria82.github.io/motoclub-ametlla/`.
  - En desenvolupament, el proxy de Vite redirigeix `/api` cap a
    `MOTOCLUB_API_URL` (per defecte `http://127.0.0.1:8000`).
- **CI:** jobs `docs`, `backend` i `frontend`. Les accions estan fixades
  per SHA, totes a majors sense el runtime node20, i les manté Dependabot.
  - El job `backend` té un servei `postgres` i fa `uv sync --locked`,
    ruff, `lint-imports`, `alembic upgrade head` i pytest amb
    `MOTOCLUB_EXIGIR_POSTGRES=1`. La versió de uv es fixa amb
    `required-version`.
  - El job `frontend` llegeix Node de `.nvmrc` i fa `npm ci`, lint,
    `format:check`, test, build i `build:previsualizacion`.
  - El workflow `pages.yml` (ADR-0016) publica la previsualització a
    GitHub Pages a cada push a `main` (i amb `workflow_dispatch`, que només
    publica des de `main`). No s'executa als PR i no és un check
    obligatori: la compilació la valida el job `frontend`. Permisos per
    job: `pages: read` a `compilar`; `pages: write` i `id-token: write`
    només a `publicar` (entorn `github-pages`). Requisit del repositori:
    Settings → Pages → Source «GitHub Actions».
- **Seguretat del repositori** (issue #6, versió mínima): només funcions
  de GitHub; cap no és un check obligatori del CI (la *push protection*
  bloqueja el push, no el PR):
  - *secret scanning* amb *push protection*;
  - CodeQL amb el *default setup* (sense workflow propi);
  - Dependabot alerts i *security updates*;
  - *private vulnerability reporting*.

  `.github/dependabot.yml` proposa cada mes PR per a `github-actions`,
  `npm` (frontend) i `pip` (docs). Agrupa les menors i els pegats (a
  `github-actions`, també les majors), i espera 7 dies abans de proposar
  una versió nova. El backend (`uv`) està desactivat (TD-026). Els controls bloquejants al CI estan ajornats
  (TD-025). Detall a `SECURITY.md`.

## 3. Arquitectura

Monòlit modular amb capes internes `dominio / aplicacion / infraestructura`
i dependències cap al domini. Detall a `CLAUDE.md` §5 i
`docs/projecte/arquitectura.md`.

## 4. Convencions

- Idiomes: codi en castellà, documentació en català, converses amb l'usuari
  en castellà (ADR-0004).
- Git: issues i milestones a GitHub, branques `<n>-<slug>`, commits atòmics
  Conventional Commits en català (excepte els de Dependabot, en anglès,
  imposat per l'eina), sense menció a la IA (ADR-0002).
- Documentació: MkDocs Material, guia a `docs/contribuir.md` (ADR-0005).
- Repositori públic `Adria82/motoclub-ametlla`. `main` està protegida i
  té com a checks obligatoris els jobs del CI (`docs`, `backend` i
  `frontend`, amb origen GitHub Actions). Cada job nou s'afegeix a la
  regla en el mateix issue que el crea (ADR-0006).
- Frontend: tot text visible passa per i18n
  (`vue/no-bare-strings-in-template` és un error del linter). Prettier fa
  el format i els fitxers de `frontend/` són sempre LF
  (`frontend/.gitattributes`). Cap recurs no es carrega des d'un CDN
  (ADR-0011).
- Esborranys d'issues per slug (`drafts/issues/<slug>.md`, referències
  `#<slug>`); l'usuari els crea amb el script de `/planificar-issues`,
  que hi posa els números reals (ADR-0007).

## 5. Índex d'ADR

| ADR | Títol | Estat | Relacions |
|---|---|---|---|
| ADR-0001 | Monòlit modular amb capes internes | Acceptat | — |
| ADR-0002 | GitHub, issues i flux de treball per PR | Acceptat | Parcialment substituït per ADR-0006 i ADR-0007 |
| ADR-0003 | Sistema d'agents i base de coneixement | Acceptat | — |
| ADR-0004 | Idiomes del projecte | Acceptat | — |
| ADR-0005 | Documentació amb MkDocs Material | Acceptat | — |
| ADR-0006 | Repositori públic i protecció de `main` | Acceptat | Substitueix parcialment ADR-0002 |
| ADR-0007 | Esborranys d'issues identificats per slug | Acceptat | Substitueix parcialment ADR-0002 |
| ADR-0008 | Eines del backend Python | Acceptat | — |
| ADR-0009 | Dependències permeses per capa | Acceptat | Concreta ADR-0001 |
| ADR-0010 | Persistència, migracions i entorn local de base de dades | Acceptat | Decisions ajornades d'esquemes i unitat de treball resoltes per ADR-0017 |
| ADR-0011 | Eines del frontend | Acceptat | Concreta la pila de l'arquitectura §3 (Vuetify 4) |
| ADR-0012 | Tipografies i icones del frontend | Acceptat | Concreta ADR-0011 (sense CDN); ampliat per ADR-0013 |
| ADR-0013 | Tipografia de pinzell per al titular de la portada | Acceptat | Amplia ADR-0012 (Kaushan Script, ús restringit); criteri de contrast del gra substituït per ADR-0014 |
| ADR-0014 | Criteri de contrast del gra de guix del titular | Acceptat | Color mitjà en lloc del pitjor punt; forats transparents només al titular |
| ADR-0015 | Contingut il·lustratiu versemblant als destacats de l'arxiu de demostració | Acceptat | Excepció tancada a la marca `[DEMO]` |
| ADR-0016 | Previsualització del prototip a GitHub Pages | Acceptat | Concreta ADR-0006 (ús de Pages); no decideix l'allotjament de producció; publica l'ADR-0015 sota l'avís de prototip |
| ADR-0017 | Esquemes per mòdul, unitat de treball i aïllament dels tests de base de dades | Acceptat | Resol les decisions ajornades de l'ADR-0010 (TD-010, TD-011) |

## 6. Patrons reutilitzables

- **Fàbrica d'aplicació:** `motoclub/main.py` és l'arrel de composició.
  `crear_aplicacion(configuracion)` rep la configuració com a paràmetre,
  i així els tests creen aplicacions aïllades. Els routers es registren
  aquí.
- **Configuració:** `motoclub/compartido/configuracion.py`, amb
  `pydantic-settings` i variables `MOTOCLUB_*` (referència a
  `backend/.env.example`). És segura per defecte a producció: no publica
  la documentació de l'API i no admet la depuració. Cap `dominio` no la
  pot importar.
- **Mòdul nou:** carpeta a `modulos/` amb només `__init__.py` (sense
  importacions) i les tres capes, i els contractes
  `aislamiento-dominio-<modulo>` i `aislamiento-infraestructura-<modulo>`
  a `backend/pyproject.toml`. Ho comprova
  `tests/arquitectura/test_estructura_modulos.py`.
- **DTO de l'aplicació:** `dataclasses`. Pydantic només als adaptadors
  d'infraestructura, que converteixen esquemes en DTO (ADR-0009).
- **Proves de contractes:** `tests/arquitectura/` copia `motoclub` a
  `tmp_path`, hi injecta importacions i executa `lint-imports` en un
  subprocés amb `PYTHONPATH` i `-P`. Verifica que `find_spec("motoclub")`
  apunta a la còpia, perquè no s'analitzi el paquet instal·lat en mode
  editable.
- **Tests de configuració:** el *fixture* autouse de
  `backend/tests/conftest.py` aïlla l'entorn (variables `MOTOCLUB_*`,
  `.env` local i memòria cau) i hi posa una URL de base de dades fictícia.
- **Persistència d'un mòdul** (ADR-0017): els models ORM van a
  `modulos/<m>/infraestructura/persistencia/`, hereten de
  `compartido.persistencia.Base` i declaren
  `__table_args__ = {"schema": "<m>"}`. S'han d'importar a
  `backend/migraciones/env.py` perquè Alembic els vegi (TD-066). La primera
  migració del mòdul crea el seu esquema (`--autogenerate` no ho fa) i el
  `downgrade` l'esborra. Taules en plural, en castellà i sense prefix; clau
  primària `id: Mapped[uuid.UUID]` generada al domini; cap clau forana ni
  `relationship` cap a un altre mòdul. Ho comprova
  `tests/arquitectura/test_persistencia_modulos.py`. El `dominio` i
  l'`aplicacion` no poden importar `compartido.persistencia`.
- **Unitat de treball** (ADR-0017): cada mòdul amplia el port
  `compartido.unidad_de_trabajo.UnidadDeTrabajo` a la seva `aplicacion` amb
  els seus repositoris, i la implementació hereta de
  `UnidadDeTrabajoSqlAlchemy` i els crea a `_al_abrir(sesion)`. El cas d'ús
  rep `Callable[[], <UdT del mòdul>]`, construïda a la dependència de
  `main.py` amb `request.app.state.fabrica_sesiones`, i fa
  `with self._uow() as uow: ...; uow.confirmar()`. El que no es confirma es
  desfà en sortir; no és reentrant. Cada fatxada confirma la seva part: no
  hi ha transaccions entre mòduls. Els casos d'ús no fan servir mai el motor
  directament.
- **Tests amb PostgreSQL:** porten la marca `postgres`. Llegeixen la URL
  de l'entorn del procés (mai del `.env`) i només accepten bases de dades
  amb nom efectiu acabat en `_pruebas`. En local se salten sense URL. Al
  CI, `MOTOCLUB_EXIGIR_POSTGRES=1` converteix els salts en fallades. Els
  helpers són a `backend/tests/postgres.py`. `conftest.py` només té hooks i
  *fixtures*, i cap test no n'importa res. Aïllament (ADR-0017):
  - Tests amb dades: *fixture* `fabrica_sesiones_pruebas` (transacció
    externa i `join_transaction_mode="create_savepoint"`; també desfà el
    DDL). El codi provat pot confirmar.
  - Tests que no caben en una transacció (migracions): *fixture*
    `url_base_datos_efimera`, que crea i esborra
    `motoclub_efimera_<hex>_pruebas` (cal `CREATEDB`).
  - Cap test no deixa canvis a `motoclub_pruebas`, que s'ha de tenir a
    `head` (`alembic upgrade head`) abans dels tests.
  - Els models només de tests fan servir una `MetaData` pròpia, mai la de
    `Base`.
- **Secrets als errors:** `SecretStr` i `hide_input_in_errors=True` a la
  configuració, `hide_parameters=True` al motor. Els errors de connexió es
  mostren només amb la primera línia de l'error del driver.
- **La URL mai en text en una variable local:** pytest (i `-l`) mostra els
  arguments i les variables locals dels frames que fallen, també a l'informe
  JUnit del CI. Als tests i a `migraciones/env.py`, la URL es manté com a
  `sqlalchemy.engine.URL` (emmascara la contrasenya) o com a `SecretStr`.
  Només es converteix a text dins de la mateixa crida que la necessita.
- **Tema visual** (`frontend/src/compartido/tema/`):
  - Els colors només s'escriuen a `paleta.ts` i als SVG de `recursos/`.
    Els components fan servir tokens: `color="primary"`, `bg-surface`,
    `text-acento` o `rgb(var(--v-theme-…))`. Un test recorre `src/` i falla
    si troba colors literals fora de `compartido/tema/`.
  - Les parelles text/fons permeses són a `PAREJAS_CONTRASTE` (`temas.ts`)
    i un test hi exigeix l'AA. Per a text vermell sobre fosc, `acento`, mai
    `primary`.
  - Una secció clara dins d'una pàgina fosca: `SeccionPapel` o
    `<v-theme-provider theme="papel" with-background>`.
  - Textura segons el tema actiu: `usarTexturaTema()` (`textura-grafito` o
    `textura-papel`, sortides de `TEXTURAS`). La capçalera i el peu públics
    segueixen el tema global, sense `v-theme-provider` propi, amb el fons
    `marco` (`bg-marco` i la classe de textura: la utilitat `bg-*`
    substitueix el color de fons de la textura i en conserva la imatge).
  - Elements no textuals (barres, focus, vores): `PAREJAS_NO_TEXTO`, amb
    3:1 també sobre la textura. `acento` sobre `marco` només és no textual.
  - La preferència de tema és a `localStorage` (`motoclub.tema`), validada,
    i `main.ts` la passa a `crearVuetify(i18n, temaInicial)`.
  - Icones: les de Vuetify surten de `mdi-svg`; les de l'aplicació, de
    `ICONOS` (`iconos.ts`, amb `@mdi/js`).
  - Marcadors de posició d'imatges: `recursos/marcador-*.svg`, amb colors
    de `PALETA` i sense contingut actiu (ho comprova un test). Dins d'un
    `<img>`, `currentColor` no hereta el color del tema: el SVG ha de
    portar els colors de la paleta.
  - Imatges de contingut (no del tema): a `areas/<àrea>/recursos/`, en WebP
    sense EXIF ni XMP, mai ampliades per sobre de l'original i amb
    `width`/`height` reals. `compartido/tema/recursos/` és només per a
    peces del tema.
  - Il·lustracions generades amb IA (`*-recreacion-*.webp`): sempre amb un
    text visible de recreació (peu o avís de secció, via i18n) i un `alt`
    que comença per «Il·lustració recreada», sense atribuir persones, data
    ni lloc. Mai es presenten com a material d'època.
  - Logotips de tercers (`colaborador-*.webp`): només amb autorització de
    l'organització; sobre una caixa `v-theme-provider theme="papel"` amb
    `bg-surface` i vora `on-surface` al 57 % (3:1 en tots dos temes).
  - Color segons el tema actiu: `useTheme()` i un mapa per `NombreTema`
    (patró d'`usarTexturaTema`), no selectors `.v-theme--*`. Per pintar amb
    un token `on-*`, la classe `on-<token>` que genera Vuetify (p. ex.
    `on-background`); `color="on-background"` no funciona.
  - Text gran amb aire de cartell (ADR-0013 i ADR-0014): `texto-pincel`
    (Kaushan Script, només al lema de `PortadaInicio`, ho comprova un
    test), `grano-tiza` (màscara de gra) i `subrayado-pincel` (traç
    `acento`). Els paràmetres són a `mascaras.ts` (`GRANO_TIZA`,
    `TRAZO_PINCEL`) i les parelles permeses amb gra, a `PAREJAS_CON_GRANO`.
  - Patró de màscara amb forats: una capa sencera a l'opacitat dels forats
    i, a sobre, una capa opaca amb els forats (`evenodd`). El contrast es
    valida amb el color mitjà (`opacidadMediaGrano`: `1 − cobertura ×
    (1 − opacitatForats)`), i la cobertura declarada la verifica un test
    amb la geometria real del SVG (mostreig `evenodd` de tota la capa, com el
    navegador, i sense costures). El SVG es regenera amb `frontend/scripts/generar-grano-tiza.mjs`.
    Tot desapareix amb `forced-colors` i `prefers-contrast: more`. El gra té
    una variant per tema amb la mateixa geometria (forats a 0 a `carbon`, a
    0,5 a `papel`).
  - Variants d'estat amb màscara (menú): la classe va al `span` del text,
    fill directe de l'element interactiu, i comparteix la regla del
    pseudoelement amb `:where(:hover, :focus-visible) > .variant`; una regla
    curta posterior només en canvia el color. Amb colors forçats o
    `prefers-contrast: more`, tornen als indicadors nadius (subratllat o barra
    sòlida).
  - Recurs CSS segons el tema: cada `.v-theme--<tema>` defineix una propietat
    heretada (`--mc-…: url(…)`) i la classe d'ús en fa `var(--mc-…, <per
    defecte>)`. Guanya el tema més proper (temes niats, `v-theme-provider`
    amb `with-background`, canvi de tema en calent). No serveix dins d'un
    `v-theme-provider` sense `with-background`, que no afegeix la classe.
  - Textures en mosaic: les capes del SVG són grups amb `opacity`, perquè
    l'opacitat composta declarada (`opacidadMaxima`) sigui exacta encara que
    els traços se solapin. La de carbonet es regenera amb
    `frontend/scripts/generar-textura-grafito.mjs`. La pàgina d'inici aplica
    la textura al contenidor de la pàgina perquè el mosaic sigui continu.
    Milers de punts pesen poc com a subcamins de longitud zero amb moviments
    relatius (~7 bytes per punt), i els núvols de vora difusa es fan amb
    densitat de tocs dins d'un grup d'opacitat, sense filtres ni degradats.
  - Decoració que depèn del tema (vinyeta i pinzellades vermelles, només a
    `carbon`): propietat heretada definida a `.v-theme--carbon`, amb `none` a
    `.v-theme--papel`. Les claus de `variables` d'un tema de Vuetify amb valor
    `#hex` es publiquen com a components RGB (`--v-<clau>: r, g, b`) dins de
    `.v-theme--<tema>`, i serveixen per a degradats amb colors de la paleta:
    `rgba(var(--v-<clau>), a)`.
- **Dades d'un domini al frontend abans de l'API** (model:
  `areas/publica/patrimonio/`):
  - Interfície de repositori asíncrona amb resultats discriminats
    (`respuesta` / `sinConexion`, i `noEncontrado` a les consultes per
    slug), sense excepcions, i resultats `readonly`.
  - Un `InjectionKey`, una funció `usar…()` per als components i el
    `provide` a `main.ts`, l'únic lloc on es tria la implementació.
  - La implementació de demostració és a `demo/` i només la pot importar
    `main.ts` (un test recorre `src/`). El repositori en memòria de `demo/`
    serveix també per als falsos dels tests (`tests/utilidades/patrimonio.ts`).
  - `montarConConectores` i `montarAplicacion` accepten
    `repositorioPatrimonio`; per defecte en creen un de demostració nou.
  - Les dades `[DEMO]` porten la marca al nom i als textos lliures, mai
    associen un esdeveniment real del club a una data o un lloc, i mai
    són `autentico` (ho comproven tests).
  - Excepció (ADR-0015): els 5 destacats i les entitats que referencien
    tenen contingut il·lustratiu inventat però versemblant, sense
    `[DEMO]`. La llista tancada és `IDS_CONTENIDO_ILUSTRATIVO`
    (`demo/repositorioDemo.ts`) i els tests exigeixen que coincideixi
    exactament amb els destacats i les seves referències. A l'`archivo`
    del JSON, un element multimèdia fa servir `{ marcador }` (gris) o
    `{ ilustracion }` (SVG de `demo/ilustraciones/`, declarat a
    `ILUSTRACIONES`). Cal retirar-lo abans de publicar (TD-053).
  - Els SVG han de passar `svgSeguro` (sense `url()` ni `style`), cosa
    que impedeix degradats, filtres i retalls: les textures es fan amb
    geometria (punts amb llavor fixa, marcs semitransparents, retalls
    amb `evenodd`).
  - Les adreces de les pàgines de l'arxiu només es construeixen a
    `patrimonio/enlaces.ts` (`rutaCronologia`, `rutaFichaAcontecimiento`,
    `rutaColecciones` i `rutaColeccion`). Els noms de ruta que el codi
    consulta són a `nombresRutas.ts` (`RUTA_CRONOLOGIA`,
    `RUTA_FICHA_ACONTECIMIENTO`, `RUTA_COLECCIONES`, `RUTA_COLECCION`,
    `RUTA_NO_ENCONTRADA`), mai escrits a mà.
  - Una pàgina de detall per slug (model: `PaginaFichaAcontecimiento`) rep
    el slug com a prop (`props: true`, perquè en sortir de la ruta no es
    torni a carregar), el valida amb `esSlugValido` i descarta els segments
    reservats sense consultar, i torna a carregar amb un `watch` immediat
    del slug. Un comptador de càrregues descarta les respostes tardanes i
    s'incrementa en desmuntar la pàgina. `noEncontrado` mostra
    `PaginaNoEncontrada` dins de la pàgina, sense canviar l'adreça, i ho
    marca perquè la capçalera no marqui la secció (vegeu «Pàgina no trobada
    dins d'una ruta»). Un `watch` de `currentRoute` atén les navegacions a la
    mateixa ruta amb el mateix slug (només canvia la consulta o l'ancoratge):
    torna a marcar el no trobat i, si la ruta té desplaçament diferit, avisa
    o substitueix l'avís pendent. Model: `PaginaColeccion`.
  - Components de presentació de l'arxiu a
    `areas/publica/componentes/archivo/`: `TextoFechaHistorica`,
    `TextoPendiente`, `EtiquetaAutenticidad`, `DatosMultimedia`,
    `TarjetaMultimedia` i `VisorMultimedia`. L'autenticitat es mostra
    sempre amb text visible (recreació: etiqueta plena `acento` i marc
    discontinu). Detall a `docs/projecte/disseny.md` (Fitxa d'esdeveniment).
- **Estat d'una pàgina a l'adreça** (model: la cronologia,
  `patrimonio/enlaces.ts`):
  - Un sol mòdul llegeix i escriu la consulta: `leerConsultaCronologia`
    retorna `{ consulta, canonica }` i `rutaCronologia` dona sempre la forma
    canònica (ordre fix, sense repetits). Són inverses, i un test ho comprova.
  - Si la consulta no és canònica, la pàgina la normalitza amb `replace`. Els
    canvis de l'usuari (dècada, filtres) fan `push`.
  - Els valors exclusius de la pàgina (`DECADA_TODAS = 'todas'`) no arriben
    mai al repositori: ho garanteix el tipus del filtre (`decada: number`).
  - La pàgina vigila `currentRoute`, ignora les rutes que no són la seva i
    descarta les respostes tardanes amb un comptador de càrregues.
  - Un botó que llança una navegació porta `aria-disabled` amb una guarda
    fins que acaba el `push` (`try/finally`).
- **Context de navegació a l'historial** (migues de la fitxa): el context
  d'origen viatja amb l'opció `state` de vue-router, com a dades simples que
  es poden clonar (mai objectes reactius). Es llegeix amb
  `enrutador.options.history.state` i es valida sempre amb la mateixa
  lectura que l'adreça. Sense estat, hi ha un destí de reserva.
- **Ancoratges derivats d'un slug:** `anclaAcontecimiento` dona
  `acontecimiento-<slug>` si el slug és vàlid i, si no ho és, el codifica
  sencer en hexadecimal (`acontecimiento_<hex>`), sense escapaments
  parcials. `anclaDeHash` valida l'ancoratge llegit.
- **Desplaçament diferit** (`compartido/accesibilidad/desplazamientoDiferido.ts`):
  - Una ruta amb `meta.desplazamientoDiferido` fa que el `scrollBehavior`
    (`crearComportamientoDesplazamiento`) esperi l'avís de la pàgina, amb un
    màxim de `TIEMPO_MAXIMO_DESPLAZAMIENTO_DIFERIDO` (1500 ms), abans de
    tornar a la posició desada o a l'ancoratge.
  - La pàgina crida `usarDesplazamientoDiferido().prepararAviso()` en
    començar la càrrega, abans de cap `await`, i després de pintar
    (`await nextTick()`) crida l'avís. Si una navegació no canvia el
    contingut, n'ha d'avisar de seguida.
  - L'estat és per enrutador (`WeakMap`) i cada navegació s'identifica per
    l'objecte de ruta de destinació. vue-router només desplaça si la
    destinació continua sent la ruta actual, de manera que una espera d'una
    navegació antiga no desplaça mai.
  - Les rutes sense aquest `meta` es comporten com abans, de manera síncrona.
  - `meta.conservarDesplazamientoEnConsulta`: si només canvia la consulta
    (mateix camí, sense ancoratge ni posició desada), no es desplaça.
- **Focus a un element de destinació en tornar a una pàgina:** després de
  l'avís de pàgina llesta, la pàgina enfoca l'element de l'ancoratge (p. ex.
  l'enllaç d'una targeta) amb `focus({ preventScroll: true })`. Arriba
  després del focus a l'`h1` de `usarNavegacionAccesible`, i el guanya. No es
  fa servir `enfocarSinDesplazar` en un element enfocable: hi posa
  `tabindex="-1"` i el trauria de l'ordre de tabulació.
- **Dades de demostració locals d'una pàgina** (sense repositori, perquè el
  seu mòdul encara no existeix): un fitxer TS propi
  (`areas/publica/inicio/datosDemo.ts`), amb `[DEMO]` als textos, dates
  fixes, llocs ficticis, un test que en comprova la marca i un avís visible.
  Les targetes no enllacen enlloc mentre no hi hagi pàgines de detall.
- **Patrons d'accessibilitat de la web pública** (pàgina d'inici):
  - Estat d'una càrrega: un `<p role="status" aria-live="polite">` sempre
    present, que es buida quan hi ha dades.
  - Targeta enllaçada: l'enllaç és a l'`h3` i s'estén amb `::after
    { inset: 0 }`; el focus es dibuixa al `::after`.
  - Llistes sense pics (`list-style: none`): `role="list"`, perquè Safari
    no en perdi la semàntica.
  - Un títol en majúscules s'escriu en minúscules als missatges i es
    transforma per CSS: alguns lectors de pantalla lletregen les paraules
    en majúscules.
  - Una data aproximada no porta `<time datetime>`.
  - Seccions amb títol dins d'una pàgina (p. ex. les dècades de la
    cronologia): sense `aria-labelledby`, perquè no es tornin landmarks
    `region` que allarguin la llista del lector de pantalla. Els títols ja
    hi donen la navegació.
  - Un indicador d'estat actiu pintat amb fons (p. ex. la dècada activa) es
    pinta amb `Highlight`/`HighlightText` i `forced-color-adjust: none` en
    mode de colors forçats.
  - Dates de calendari (ISO d'un dia): `Intl` amb l'idioma actiu i en UTC
    (`areas/publica/inicio/fechasCalendario.ts`).
- **Pàgina nova del frontend:**
  1. Component a `frontend/src/areas/<area>/paginas/`, amb un sol `h1`.
  2. Ruta al `rutas.ts` de l'àrea, carregada a demanda
     (`() => import(...)`) i amb `meta.claveTitulo`, que dona el títol de
     la pestanya i el de l'anunci de canvi de pàgina
     (`claveTituloDeRuta`). Una pàgina pública és filla de la ruta pare de
     `areas/publica/rutas.ts`. Una secció pendent pot fer servir
     `PaginaEnConstruccion`.
  3. Textos a `src/compartido/i18n/mensajes/ca.ts`. El tipus
     `EsquemaMensajes` obliga els altres idiomes a tenir les mateixes
     claus.
  4. Test a `frontend/tests/areas/<area>/` amb `montarConConectores`
     (`tests/utilidades/montar.ts`). Una clau de traducció inexistent fa
     fallar el test. Per provar l'aplicació sencera (maquetació, focus,
     navegació): `montarAplicacion(ruta, { temaInicial })` i `navegar()`.
- **Maquetació d'una àrea:** una ruta pare amb el component de maquetació i
  `meta.maquetacionPropia: true`; la maquetació posa el seu
  `ContenidoPrincipal` (el `main`). Les rutes sense aquest camp es mostren
  dins del `ContenidoPrincipal` d'`App.vue`. Cada pàgina té un sol `main`.
- **Accessibilitat de la navegació:** `NavegacionAccesible` (a `App.vue`)
  posa l'enllaç de salt i la regió `aria-live`. `usarNavegacionAccesible`
  (`compartido/accesibilidad/navegacion.ts`) mou el focus a l'`h1` i
  anuncia la pàgina en cada canvi de camí, però no a la càrrega inicial ni
  quan només canvien la consulta o l'ancoratge. El router té un
  `scrollBehavior` (posició desada, ancoratge o a dalt; mai suau).
- **Pàgina amb títol dinàmic** (el títol depèn de dades asíncrones): la ruta
  porta `meta.tituloDinamico: true` i `meta.claveTitulo` genèric (títol de
  la pestanya mentre carrega). La pàgina crida
  `usarTituloPagina().prepararNotificacion()` en començar cada càrrega,
  abans de cap `await`, i la funció retornada amb el títol quan el té
  (també a no trobat i sense connexió). Llavors s'actualitza la pestanya i,
  si venia d'una navegació, s'anuncia i s'enfoca l'`h1`. L'estat és per
  enrutador (`WeakMap`) i identifica cada navegació, de manera que una
  notificació d'una navegació anterior o d'una pàgina desmuntada s'ignora
  (`compartido/accesibilidad/tituloPagina.ts`).
- **Capçalera fixa** (`compartido/accesibilidad/cabeceraFija.ts`): la
  capçalera crida `usarAltoCabeceraFija(ref)`, que mesura l'alçada real amb
  `ResizeObserver` i la publica a `--mc-alto-cabecera-fija` (0 si no és
  `sticky`/`fixed`; s'elimina en desmuntar). El document la fa servir de
  `scroll-padding-top` i el `scrollBehavior` la resta als ancoratges
  (`desplazamientoCabeceraFija`).
- **Entrada activa d'una navegació** (`compartido/accesibilidad/enlaceActual.ts`):
  coincidència exacta → `aria-current="page"`; secció per prefix de camí
  (segment sencer, mai l'arrel) → `aria-current="true"`, amb la mateixa
  brotxada. Cal `router-link custom` amb un `<a>` propi per controlar
  `aria-current`.
- **Ruta de migues** (`areas/publica/componentes/RutaMigas.vue`): rep
  elements `{ texto, destino? }`; `nav` amb nom, `ol role="list"`, últim
  element sense enllaç amb `aria-current="page"`, separadors `aria-hidden`.
  Per a les pàgines de detall (fitxa, llista de col·leccions i col·lecció).
- **Pàgina no trobada dins d'una ruta**
  (`compartido/accesibilidad/paginaNoEncontrada.ts`): una pàgina de detall
  que mostra `PaginaNoEncontrada` sense canviar l'adreça crida
  `usarMarcaPaginaNoEncontrada().prepararMarca()` en començar la càrrega
  (abans de cap `await`) i la funció retornada quan el resultat és
  `noEncontrado`. `usarEsPaginaNoEncontrada()` (la fa servir
  `CabeceraPublica`) compara la marca amb `currentRoute`. L'estat és per
  enrutador (`WeakMap`) i identifica cada navegació per l'objecte de ruta:
  la marca caduca sola en qualsevol navegació, i una marca d'una navegació
  anterior o d'una pàgina desmuntada s'ignora.
- **Router d'un mòdul** (el model és `auditoria_admin/infraestructura/http/salud.py`):
  1. La fàbrica `crear_router_<recurs>(obtener_<cas_d_us>)` és a
     `infraestructura/http/`. Rep una dependència de FastAPI que retorna el
     cas d'ús. El router declara les rutes sense `/api` i no llegeix mai
     `app.state`.
  2. A `main.py`, una dependència `obtener_<cas_d_us>(request)` llegeix
     `request.app.state` (p. ex. el motor) i munta l'adaptador i el cas
     d'ús. Després, `include_router(..., prefix=PREFIJO_API)`.
  3. Els tests passen a la fàbrica una dependència amb dobles. No es fa
     servir `dependency_overrides`.
  4. Els tests de cada mòdul són a `backend/tests/modulos/<modulo>/`, amb
     els dobles a `falsos.py`.
- **Respostes públiques sense detalls interns:**
  - L'error es registra al log amb `logging.getLogger(__name__)`, només
    amb el tipus d'excepció i la primera línia de l'error del driver.
  - La resposta només porta els camps del contracte.
- **Client de l'API del frontend** (convenció a
  `frontend/src/compartido/api/README.md`):
  - `cliente.ts` fa servir `fetch` nativ, rutes relatives a `/api` i un
    temps d'espera. No llança excepcions: retorna
    `{ tipo: 'respuesta' | 'sinConexion' }`.
  - Hi ha un fitxer per recurs, que valida el cos rebut.
  - Els components no criden mai `fetch` directament.
  - El temps d'espera d'una crida ha de ser més llarg que el pitjor temps
    de resposta del backend. Per exemple, la salut espera 15 s i el
    `connect_timeout` és de 5 s.
- **Estats accessibles al frontend:**
  - El missatge d'estat va en un `role="status"` amb `aria-live="polite"`.
  - El color només és decoratiu.
  - No es fa servir `v-alert`, que posa `role="alert"` i espera icones MDI.
  - Mentre una acció està en curs, el botó porta `aria-disabled` amb una
    guarda, i no `disabled`, perquè l'usuari de teclat no perdi el focus.
  - Un botó amb una etiqueta que canvia segons l'estat (p. ex.
    `ConmutadorTema`) no porta `aria-pressed`. Un botó commutador amb
    `aria-pressed` té l'etiqueta fixa. Mai les dues coses alhora.
- **Mode de previsualització al frontend:** el codi de l'aplicació només el
  consulta amb `esPrevisualizacion()` (`compartido/entorno.ts`), que compara
  `import.meta.env.MODE` amb `MODO_PREVISUALIZACION`. Cap altre mòdul no
  llegeix el mode. Els tests el simulen amb
  `vi.stubEnv('MODE', MODO_PREVISUALIZACION)` i `vi.unstubAllEnvs()`. Un
  comportament que només val a la previsualització (avís, cap crida a
  l'API) es decideix així, i no amb variables `.env` (el `.gitignore` les
  ignora). La base de l'enrutador es prova amb `vi.stubEnv('BASE_URL', …)`.
- **Fàbriques del frontend:** `crearI18n()`, `crearVuetify(i18n)` i
  `crearEnrutador(historial)` creen instàncies noves, i així cada test té
  la seva amb un historial en memòria. L'arrel de composició és
  `src/main.ts`, juntament amb `src/router/` i `src/plugins/`. Les
  traduccions de Vuetify són als missatges de vue-i18n, sota `$vuetify`.

## 7. Integracions externes

(Encara cap. Proveïdor d'identitat, pagaments, correu i emmagatzematge són
decisions pendents: `docs/projecte/arquitectura.md` §12.)

## 8. Problemes coneguts i solucions

- **`fastapi dev` en segon pla a Windows:** amb la recàrrega activa crea
  un procés de recàrrega i un de treball. Per alliberar el port cal
  aturar tots dos.
- **`lint-imports` a la consola de Windows:** els noms de contracte amb
  caràcters fora de cp1252 (p. ex. `→`) fan petar la sortida amb
  `UnicodeEncodeError`. Cal fer servir ASCII o accents llatins.
- **Sortida d'import-linter dins de tests:** rich talla les línies a 80
  columnes quan no hi ha terminal. Per llegir `<nom> KEPT|BROKEN` cal
  `COLUMNS` gran i `NO_COLOR=1`.
- **`POSTGRES_PASSWORD` només s'aplica en crear el volum:** si es canvia
  després, l'autenticació falla. Cal `docker compose down -v` (esborra les
  dades locals). Amb el nom explícit, el volum el continua gestionant
  Compose i `down -v` l'esborra igualment.
- **Nom del projecte de Compose:** sense `name:` a `docker-compose.yml`,
  Compose fa servir el nom de la carpeta (`App` → `app`) com a prefix de
  contenidors i volums. Un volum declarat sense `name:` rep aquest prefix
  (p. ex. `app_motoclub_pg_datos`).
- **PostgreSQL 18 o posterior a Docker:** el volum es munta a
  `/var/lib/postgresql`, no a `/var/lib/postgresql/data`.
- **Healthcheck de PostgreSQL:** `pg_isready -h 127.0.0.1` (per TCP).
- **Filtre `include_name` d'Alembic:** l'esquema per defecte (on hi ha
  `alembic_version`) arriba com a `None`, no com a `"public"`. El filtre
  l'ha d'acceptar. Pel mateix motiu, no es pot posar
  `version_table_schema="public"`: l'autogenerat compara `None` amb
  `"public"` i proposa esborrar `alembic_version`
  (`test_autogenerate_ignora_los_esquemas_ajenos` ho detecta).
- **`Session.rollback()` caduca els objectes confirmats:** si després de
  `commit()` s'ha fet una altra consulta, un `rollback()` caduca també els
  objectes ja confirmats, encara que `expire_on_commit=False`, i llegir-los
  fora de la sessió dona `DetachedInstanceError`. Per això la unitat de
  treball només fa `close()` en sortir.
- **Build de previsualització en local:** `npm run preview` la serveix amb
  la base `/` i els recursos (demanats a `/motoclub-ametlla/…`) no es
  troben. Cal `npm run preview:previsualizacion`.
- **Captures amb Chrome sense finestra:** per sota d'uns 500 px d'amplada
  (`--window-size`), la captura surt retallada per l'amplada mínima de
  finestra. Per a la vista de mòbil cal fer servir uns 520 px o l'emulació
  de dispositiu.
  Pel socket, dona el servidor per llest durant `initdb`.
- **Scripts d'inicialització a Windows:** en SQL i no en `.sh`, perquè els
  finals de línia CRLF trenquen els scripts de shell dins del contenidor.
- **pydantic-settings mostra els secrets als errors** si no s'activa
  `hide_input_in_errors`, fins i tot quan l'error és d'un altre camp.
- **Salvaguarda de la base de dades de proves:** el nom del camí de la URL
  no n'hi ha prou. Amb psycopg, paràmetres com `?dbname=`, `?service=` o
  `?options=` canvien la base de dades de destí.
- **grimp i paquets externs:** amb `include_external_packages=True`, grimp
  inclou com a externs la biblioteca estàndard i també els paquets no
  instal·lats. Els contractes `forbidden` sobre paquets no instal·lats
  funcionen igualment.
- **TypeScript 7 i el frontend:** `vue-tsc` falla amb TS 7
  (`ERR_PACKAGE_PATH_NOT_EXPORTED`, perquè TS 7 no exposa l'API de JS) i
  `typescript-eslint` no l'admet. Per això fem servir TS 6 (TD-014).
- **Finals de línia i Prettier a Windows:** amb `core.autocrlf=true`, els
  fitxers surten en CRLF i `format:check` falla. Ho resol
  `frontend/.gitattributes` (`eol=lf`).
- **Vitest i Vuetify:** cal `server.deps.inline: ['vuetify']` a la
  configuració de Vitest.
- **Configuració de Vitest:** importa `./vite.config.ts` amb l'extensió,
  perquè sense extensió Vite avisa (`configLoader: 'native'`).
- **Veure el DOM del frontend sense navegador gràfic:**
  `msedge --headless=new --dump-dom <url>`. Amb `--virtual-time-budget`, el
  temps és virtual i no venç cap `AbortSignal.timeout`. No serveix per
  provar els temps d'espera.
- **FastAPI 0.165 i els routers inclosos:** es registren de manera diferida
  (`_IncludedRouter`) i `app.routes` no llista les seves rutes. Als tests
  cal fer servir `app.openapi()["paths"]` o peticions.
- **`compartido` → `main`:** com que `main` importa mòduls, una importació
  d'aquest tipus trenca també `compartido-sin-modulos`, a més de
  `main-solo-raiz`.
- **Port tancat a Windows:** connectar a un port tancat de `127.0.0.1` no
  falla a l'instant. Esgota el `connect_timeout` (5 s). A Linux, la
  fallada és immediata.
- **Dependabot i `uv`:** Dependabot executa la seva pròpia versió d'uv i
  respecta `[tool.uv] required-version`. Si la fita del projecte l'exclou,
  les actualitzacions fallen. A més, Dependabot no fa servir les fites `<`
  del `pyproject.toml` com a límit: quan proposa una versió que no hi cap,
  les reescriu al mateix PR.
- **Ports ocupats en local:** `mkdocs serve` i `fastapi dev` fan servir
  tots dos el port 8000. Cal arrencar l'API en un altre port i fer servir
  `MOTOCLUB_API_URL` al frontend (`README.md`).
- **Vitest des de Git Bash a Windows:** `npx vitest` falla a tots els
  tests amb «Vitest failed to find the current suite» (o `reading
  'config'`). Des de PowerShell funciona.
- **`npm ci` amb el servidor de Vite obert a Windows:** falla amb `EPERM`
  perquè el binari de rolldown està bloquejat, i deixa `node_modules` a
  mitges. Cal aturar `npm run dev` abans.
- **Vuetify 4 i la tipografia:**
  - No té `text-h1`…`text-h6`; ara són `text-display-*`,
    `text-headline-*`, `text-title-*`…
  - Les fonts es configuren amb les variables CSS `--v-font-body` i
    `--v-font-heading`, no amb SASS.
  - Els estils de components són a la capa `vuetify-components`, i la capa
    `vuetify-overrides` els guanya sigui quina sigui l'especificitat. Per
    això una regla global (p. ex. sobre `a`) pot pintar els components de
    Vuetify que es mostren com a enllaç.
- **Ordre de les capes CSS de Vuetify:** el navegador fixa l'ordre d'una
  capa la primera vegada que la veu. Si el CSS d'un component `.vue`
  arriba abans de `vuetify/styles`, `vuetify-core` (el reset) guanya als
  components. Per això `main.ts` importa `./plugins/vuetify` abans
  d'`App.vue`, i `tests/main.spec.ts` ho comprova.
- **Vuetify calcula els `on-*` que falten** (blanc o negre segons la
  luminància). Al tema es declaren tots perquè el test de contrast els
  comprovi.
- **Rutes de fitxers als tests amb jsdom:** `new URL(rel, import.meta.url)`
  amb `fileURLToPath` pot fallar («The URL must be of scheme file»). Cal
  fer servir `resolve(import.meta.dirname, …)`.
- **Captures a 360 px amb Edge headless:** la finestra no baixa d'uns
  500 px. Cal posar la pàgina en un `iframe` de 360 px.
- **L'arrova a vue-i18n:** una `@` en un missatge (p. ex. un correu) dona
  «Invalid linked format», perquè s'interpreta com un missatge enllaçat.
  Cal escriure `{'@'}`.
- **`router.isReady()` després de desmuntar l'aplicació:** quan es desmunta
  l'última app, l'enrutador torna a `START_LOCATION` i un `isReady()`
  demanat després no es resol mai. Als tests, la promesa es crea abans
  d'instal·lar-lo.
- **Càrrega diferida de rutes als tests:** si el test acaba abans que
  l'enrutador carregui la ruta inicial, surt `EnvironmentTeardownError`.
  `montarConConectores` ho espera.
- **jsdom no implementa `window.scrollTo` ni `scrollIntoView`**, i el
  `scrollBehavior` de l'enrutador crida `window.scrollTo`: les utilitats de
  `tests/utilidades/montar.ts` els simulen.
- **Enllaç de salt amb l'historial HTML5:** un `href="#…"` passa per
  l'enrutador com una navegació nova. L'enllaç «Salta al contingut» enfoca
  el `main` per JS amb `preventDefault`.
- **`text-medium-emphasis` de Vuetify 4** pinta sempre amb
  `on-background`, sigui quin sigui el fons. Un token de fons nou ha de
  tenir un `on-*` igual que `on-background` (com `on-marco`, comprovat per
  un test), o el text secundari s'ha de pintar d'una altra manera.
- **PostgreSQL sense `.env` a l'arrel:**
  `docker compose --env-file .env.example up -d --wait`.
- **Accents i Windows PowerShell 5.1:** `Get-Content` i `Set-Content`
  llegeixen els fitxers UTF-8 sense BOM com a ANSI i n'hi afegeixen un:
  malmeten els accents. Cal editar amb les eines d'edició o passar
  `-Encoding utf8` en llegir i en escriure.
- **Espais entre elements i noms accessibles:** un fill flex que només conté
  espais no es pinta, i Vue elimina els espais entre elements separats per
  salts de línia. El nom accessible i el `textContent` ajunten els textos
  («1977[DEMO]…»). Cal un contenidor que no sigui flex i `{{ ' ' }}`
  explícits.
- **Utilitats de tipografia de Vuetify 4 sobre títols:** `text-title-*` és
  a la capa `vuetify-utilities`, que guanya les regles base dels títols, i
  els deixa amb `font-weight: 400`. En un `h2`/`h3` amb estil propi, la mida
  es posa al CSS amb àmbit i no s'hi afegeix la utilitat.
- **Fons en mosaic i Vuetify 4:** el reinici de Vuetify
  (`@layer vuetify-core.reset`) posa `background-repeat: no-repeat` a tots
  els elements. Una textura sense `background-repeat: repeat` explícit només
  pinta el primer mosaic, a la cantonada superior esquerra.
- **Indicadors pintats amb fons i colors forçats:** en mode `forced-colors`,
  el navegador substitueix el `background-color` d'un pseudoelement
  indicador (barra o brotxada de l'entrada activa) pel fons de la pàgina, i
  desapareix. Cal `forced-color-adjust: none` i un color de sistema
  (`Highlight`).
- **`mask-image` retalla el contorn de focus** i els glifs que sobresurten
  de la caixa (les cues d'una lletra de pinzell). La màscara va en un
  `span` interior de l'element enfocable, amb farciment i marge negatiu.
  Un SVG fet servir com a `<img>` o com a màscara només aporta l'alfa: els
  colors que porti no compten.
- **Text interpolat en un `new RegExp` (tests del frontend):** passa sempre
  per `escaparRegExp` (`frontend/tests/utilidades/expresiones.ts`), mai per
  un escapament parcial amb `replace`. CodeQL marca l'escapament parcial com
  a `js/incomplete-sanitization` (gravetat alta) i fa fallar el check del PR.
- **Importar `@/main` en un test** transforma tota l'aplicació: en fred i
  amb la suite en paral·lel, passa dels 5 s del temps d'espera per defecte
  de Vitest (TD-035).
- **Convertir imatges a WebP sense Pillow:** en aquest entorn, `uvx`/`pip`
  no instal·len Pillow (el hash SHA-256 de la baixada de PyPI no quadra; no
  s'ha d'instal·lar cap paquet que falli la comprovació). Es fa amb Edge
  headless i `canvas.toDataURL('image/webp', q)`: `q = 1` dona WebP sense
  pèrdua; per sota, amb pèrdua. El resultat no porta EXIF ni XMP, però sí
  un bloc `ICCP` (perfil de color) que hi afegeix el navegador (TD-049).
- **`v-dialog` als tests:** un `v-dialog` muntat afegeix una guarda a
  l'enrutador (`close-on-back`) amb un `setTimeout`, i un sol
  `flushPromises` després de navegar ja no n'hi ha prou. Els diàlegs que no
  calen d'entrada es munten amb `v-if`. A jsdom les transicions no acaben
  (cal emetre `afterLeave` a mà), cal `vi.stubGlobal('visualViewport',
  null)` a `beforeAll` i restaurar-lo a `afterAll`, i el diàleg es busca a
  `document` (`.v-overlay--active`).
- **Fons als components:** un test prohibeix `background:`; cal fer servir
  `background-color`.
- **Marge dels `<p>`:** Vuetify 4 no el reinicia (1em del navegador). Dins
  d'una graella o un flex amb `gap`, dobla l'espai: cal posar-lo a zero al
  component.
- **Mesurar a 360 px amb Edge headless:** l'HTML amb l'`iframe` s'ha de
  servir des del mateix origen que l'aplicació (p. ex. copiat temporalment a
  `dist/` amb `vite preview`); des de `file://`, l'`iframe` surt buit.
- **`watch(..., { immediate: true })` al `setup`:** s'executa en declarar-lo.
  Si fa servir constants (`const`) declarades més avall, falla per la zona
  morta temporal: el `watch` va al final.
- **`scrollBehavior` i capçalera fixa:** vue-router va a l'ancoratge amb
  `window.scrollTo`, que no respecta `scroll-padding-top`: cal retornar
  `{ el, top: <alçada> }`. `scrollIntoView` (enllaç de salt) sí que el
  respecta.
- **`aria-current` en un `router-link` no `custom`:** un `aria-current`
  passat com a atribut sobreescriu el del `router-link`, i un `undefined`
  l'elimina. Per decidir-lo a mà, `router-link custom`.
- **Primera càrrega d'una pàgina diferida en un test:** després d'un clic, un
  sol `flushPromises` no n'hi ha prou; cal `vi.waitFor`.
- **Ela geminada amb el punt damunt de la `l` (Barlow i Barlow
  Condensed):** amb `lang="ca"`, el navegador aplica la funció OpenType
  `locl` del català, que substitueix `l` + `·` pel glif `ldot`, mal
  dibuixat en aquestes fonts (el punt queda per sobre de la `l`). Solució:
  `estilos.css` declara `font-feature-settings: 'locl' 0` a `:root` i tots
  els elements l'hereten. Com que `font-feature-settings` se substitueix
  sencer, qualsevol element que el redefineixi hi ha d'incloure `'locl' 0`
  (ho comprova `tests/compartido/tema/tipografia.spec.ts`). No es pot
  treure `lang="ca"`.
- **CodeQL també analitza els tests:** treure comentaris HTML amb un sol
  `replace(/<!--[\s\S]*?-->/g, '')` dispara «Incomplete
  multi-character sanitization» (High) encara que sigui en un test, i el
  check obligatori `CodeQL` bloqueja el PR. No es fa servir aquest patró
  (ni regex amb `\s*` encadenats amb parts opcionals): cal evitar el
  tractament o fer-lo sense regex. No es descarta l'alerta a mà.
- **vue-router i la navegació duplicada:** en navegar a la mateixa adreça
  (p. ex. tornar a clicar l'any que ja és a l'ancoratge), vue-router no
  navega, però crida `handleScroll(from, from)` i torna a desplaçar a
  l'ancoratge.
- **L'historial en memòria no desa posicions de desplaçament:** als tests,
  el botó enrere no porta `savedPosition`. Per provar-ho, la posició
  s'injecta al `scrollBehavior`.
- **Una pàgina que vigila `currentRoute`** rep la ruta de sortida abans de
  desmuntar-se: cal comprovar el nom de la ruta abans de carregar res.
- **Pàgina sense props que carrega segons `currentRoute`:** amb un `watch
  immediate` filtrat pel nom de ruta, no carrega quan es munta aïllada amb
  `montarConConectores` (la ruta de prova és `/`). La càrrega inicial va al
  `setup` i el `watch` (sense `immediate`) només atén les navegacions
  següents (model: `PaginaColecciones`).

## 9. Regles de negoci

- **Arxiu històric:** l'autenticitat del multimèdia té tres estats
  (`autentico`, `recreacion`, `sinVerificar`); una recreació mai es
  presenta com a autèntica; la procedència i els drets tenen un estat
  `pendiente` explícit; un camp absent es mostra com a «pendent de
  documentar». Les dates porten precisió i l'ordre cronològic és fix.
  Detall a `docs/projecte/arxiu-historic.md`.
- **Destacats de l'arxiu:** `destacado` és una marca editorial (absent = no
  destacat; no és «pendent de documentar»). La pàgina d'inici mostra fins a
  sis destacats en ordre cronològic o, si no n'hi ha cap, els sis més
  recents.
- Pendents de definir amb la junta: categories de socis, quotes, regles
  estatutàries d'aprovació i renovació, i si es pot publicar material amb
  drets pendents (TD-037).

## 10. Historial d'evolució

| Data | Fita | Canvi |
|---|---|---|
| 2026-11-27 | M0 | Creació del mètode de treball i de l'estructura del repositori |
| 2026-11-28 | M0 | Repositori públic a GitHub i `main` protegida (ADR-0006) |
| 2026-11-28 | M0 | Esborranys d'issues per slug i script de creació (ADR-0007) |
| 2026-11-28 | M0 | Esquelet del backend amb uv, ruff, pytest i pydantic-settings (#1, ADR-0008) |
| 2026-11-30 | M0 | Contractes d'arquitectura, tests d'arquitectura i job `backend` al CI (#2, ADR-0009) |
| 2026-12-02 | M0 | PostgreSQL local, SQLAlchemy 2, Alembic i tests amb PostgreSQL al CI (#4, ADR-0010) |
| 2026-12-02 | M0 | Esquelet del frontend amb les tres àrees, i18n i job `frontend` al CI (#3, ADR-0011) |
| 2026-12-02 | M0 | Frontend i backend connectats amb `GET /api/salud`, patró de routers i client de l'API (#5, PROC-001) |
| 2026-12-02 | M0 | Controls de seguretat de GitHub i Dependabot, sense controls bloquejants al CI (#6, TD-025) |
| 2026-12-03 | M1 | Tema visual Heritage Racing + Carbonet, fonts i icones empaquetades i guia `/gestion/estilo` (#19, ADR-0012) |
| 2026-12-03 | M1 | Maquetació pública, rutes provisionals i accessibilitat de la navegació (#21) |
| 2026-12-12 | M1 | Contracte de dades de l'arxiu històric, repositori injectat i dades `[DEMO]` (#20) |
| 2026-12-12 | M1 | Pàgina d'inici, destacats de l'arxiu i ruta provisional `/comparte-recuerdos` (#22); Kaushan Script i gra de guix al titular (ADR-0013 i ADR-0014); textures en mosaic real, gra de carbonet, vinyeta i pinzellades vermelles a la portada, i vermell `acento` del tema fosc a `#FF5C5C` |
| 2026-12-28 | M1 | Fitxa d'esdeveniment `/historia/<slug>` amb galeria i visor accessibles, distinció d'autenticitat, mecanisme comú de títol dinàmic, ruta de migues, capçalera pública fixa i secció activa al menú (#23) |
| 2026-12-28 | M1 | Cronologia interactiva `/historia` per dècades (i «Totes»), anys i tipus, amb l'estat a l'adreça, desplaçament diferit i retorn des de la fitxa (#24, PROC-003) |
| 2026-12-28 | M1 | Col·leccions temàtiques: llista i pàgina de col·lecció, accessos des de la cronologia i la fitxa, i marca de «pàgina no trobada» dins d'una ruta per a la capçalera (#25, PROC-004, tanca el TD-051) |
| 2026-12-28 | M1 | Previsualització del prototip a GitHub Pages: mode `previsualizacion`, avís de prototip, `noindex`, `404.html` i workflow `pages.yml` (#26, ADR-0016) |
| 2026-12-28 | M1 | Tancament de M1: web pública i arxiu històric navegables amb dades de demostració i publicats com a previsualització. Comença la preparació de M2 |
| 2026-12-28 | M2 | Persistència dels mòduls: un esquema per mòdul, unitat de treball controlada pel cas d'ús, convenció de noms i aïllament dels tests de base de dades (#39, ADR-0017, tanca els TD-010 i TD-011) |
