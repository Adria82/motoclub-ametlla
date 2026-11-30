# Coneixement del projecte — estat actual

Última actualització: 2026-11-30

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
  té routers ni base de dades.
- **Regles d'arquitectura comprovades** (issue #2, ADR-0009):
  - Contractes d'import-linter a `backend/pyproject.toml`: capes, domini i
    aplicació purs, nucli compartit, `motoclub.main` només com a arrel i
    dos contractes d'aïllament per mòdul.
  - Tests d'arquitectura a `backend/tests/arquitectura/`: llista blanca de
    la biblioteca estàndard amb `grimp`, sense importacions dinàmiques,
    estructura de mòduls, i proves que els contractes detecten infraccions.
- **CI:** jobs `docs` i `backend`. El job `backend` fa `uv sync --locked`,
  ruff, `lint-imports` i pytest. Les accions estan fixades per SHA i la
  versió de uv per `required-version`.
- El frontend i la base de dades es creen als issues següents de M0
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
  `.env` local i memòria cau).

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
