# Coneixement del projecte — estat actual

Última actualització: 2026-11-28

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
  té routers, base de dades ni import-linter.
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
  té com a checks obligatoris els jobs del CI (ara només `docs`). Cada job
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
