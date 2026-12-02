# Coneixement del projecte — estat actual

Última actualització: 2026-12-02

Aquest fitxer descriu l'estat actual del sistema. Es **reescriu** quan
l'estat canvia: ha de ser concís i veraç. Les decisions són als ADR
(`docs/adr/`); aquí només n'hi ha l'índex.

## 1. Visió general

Plataforma digital del Moto Club l'Ametlla: web pública amb arxiu històric,
àrea privada de socis i gestió interna. Visió completa a
`docs/projecte/visio.md`.

## 2. Estat actual

- Fase: **M0 Fonaments**. Hi ha el mètode de treball (CLAUDE.md, agents,
  skills, base de coneixement, documentació i CI de documentació).
- **Backend:** esquelet buit a `backend/` (issue #1). Té els set mòduls
  amb les tres capes, la configuració i la fàbrica d'aplicació. Encara no
  té routers ni taules.
- **Persistència** (issue #4, ADR-0010):
  - PostgreSQL 19 (imatge Debian fixada per digest) a `docker-compose.yml`,
    amb les bases de dades `motoclub` i `motoclub_pruebas`.
  - SQLAlchemy 2 síncron amb psycopg 3. `Base`, el motor i la fàbrica de
    sessions són a `compartido/persistencia.py`.
  - Alembic a `backend/migraciones/`, amb una sola migració inicial buida.
  - `MOTOCLUB_BASE_DATOS_URL` és obligatòria (`SecretStr`).
- **Regles d'arquitectura comprovades** (issue #2, ADR-0009):
  - Contractes d'import-linter a `backend/pyproject.toml`: capes, domini i
    aplicació purs, nucli compartit, `motoclub.main` només com a arrel i
    dos contractes d'aïllament per mòdul.
  - Tests d'arquitectura a `backend/tests/arquitectura/`: llista blanca de
    la biblioteca estàndard amb `grimp`, sense importacions dinàmiques,
    estructura de mòduls, i proves que els contractes detecten infraccions.
- **CI:** jobs `docs` i `backend`. El job `backend` té un servei
  `postgres` i fa `uv sync --locked`, ruff, `lint-imports`,
  `alembic upgrade head` i pytest amb `MOTOCLUB_EXIGIR_POSTGRES=1`. Les
  accions estan fixades per SHA i la versió de uv per `required-version`.
- El frontend es crea en un issue següent de M0
  (`docs/projecte/pla-de-treball.md`).

## 3. Arquitectura

Monòlit modular amb capes internes `dominio / aplicacion / infraestructura`
i dependències cap al domini. Detall a `CLAUDE.md` §5 i
`docs/projecte/arquitectura.md`.

## 4. Convencions

- Idiomes: codi en castellà, documentació en català, converses amb l'usuari
  en castellà (ADR-0004).
- Git: issues i milestones a GitHub, branques `<n>-<slug>`, commits atòmics
  Conventional Commits en català, sense menció a la IA (ADR-0002).
- Documentació: MkDocs Material, guia a `docs/contribuir.md` (ADR-0005).
- Repositori públic `Adria82/motoclub-ametlla`. `main` està protegida i
  té com a checks obligatoris els jobs del CI (`docs`; `backend` s'hi
  afegeix en fusionar l'issue #2). Cada job
  nou s'afegeix a la regla en el mateix issue que el crea (ADR-0006).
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
| ADR-0010 | Persistència, migracions i entorn local de base de dades | Acceptat | — |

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
- **Persistència d'un mòdul:** els models ORM van a
  `modulos/<m>/infraestructura/persistencia/` i hereten de
  `compartido.persistencia.Base`. S'han d'importar a
  `backend/migraciones/env.py` perquè Alembic els vegi. El `dominio` i
  l'`aplicacion` no poden importar `compartido.persistencia`.
- **Tests amb PostgreSQL:** porten la marca `postgres`. Llegeixen la URL
  de l'entorn del procés (mai del `.env`) i només accepten bases de dades
  amb nom efectiu acabat en `_pruebas`. En local se salten sense URL. Al
  CI, `MOTOCLUB_EXIGIR_POSTGRES=1` converteix els salts en fallades. Els
  helpers són a `backend/tests/postgres.py`. `conftest.py` només té hooks i
  *fixtures*, i cap test no n'importa res.
- **Secrets als errors:** `SecretStr` i `hide_input_in_errors=True` a la
  configuració, `hide_parameters=True` al motor. Els errors de connexió es
  mostren només amb la primera línia de l'error del driver.
- **La URL mai en text en una variable local:** pytest (i `-l`) mostra els
  arguments i les variables locals dels frames que fallen, també a l'informe
  JUnit del CI. Als tests i a `migraciones/env.py`, la URL es manté com a
  `sqlalchemy.engine.URL` (emmascara la contrasenya) o com a `SecretStr`.
  Només es converteix a text dins de la mateixa crida que la necessita.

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
  dades locals).
- **PostgreSQL 18 o posterior a Docker:** el volum es munta a
  `/var/lib/postgresql`, no a `/var/lib/postgresql/data`.
- **Healthcheck de PostgreSQL:** `pg_isready -h 127.0.0.1` (per TCP).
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

## 9. Regles de negoci

(Pendents de definir amb la junta: categories de socis, quotes, regles
estatutàries d'aprovació i renovació.)

## 10. Historial d'evolució

| Data | Fita | Canvi |
|---|---|---|
| 2026-11-27 | M0 | Creació del mètode de treball i de l'estructura del repositori |
| 2026-11-28 | M0 | Repositori públic a GitHub i `main` protegida (ADR-0006) |
| 2026-11-28 | M0 | Esborranys d'issues per slug i script de creació (ADR-0007) |
| 2026-11-28 | M0 | Esquelet del backend amb uv, ruff, pytest i pydantic-settings (#1, ADR-0008) |
| 2026-11-30 | M0 | Contractes d'arquitectura, tests d'arquitectura i job `backend` al CI (#2, ADR-0009) |
| 2026-12-02 | M0 | PostgreSQL local, SQLAlchemy 2, Alembic i tests amb PostgreSQL al CI (#4, ADR-0010) |
