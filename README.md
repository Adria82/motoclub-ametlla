# Moto Club l'Ametlla — plataforma digital

Plataforma digital per a la reactivació del Moto Club l'Ametlla (l'Ametlla
del Vallès, des de 1975): web pública amb arxiu històric, àrea privada de
socis i gestió interna.

## Estat

**M0 Fonaments.** El repositori conté el mètode de treball, la
documentació i l'esquelet buit del backend. El frontend i la base de
dades es creen als issues de M0
([pla de treball](docs/projecte/pla-de-treball.md)).

## Documentació

| Document | Contingut |
|---|---|
| [Visió](docs/projecte/visio.md) | Què volem construir i transmetre |
| [Arquitectura](docs/projecte/arquitectura.md) | Monòlit modular, capes, tecnologia i seguretat |
| [Pla de treball](docs/projecte/pla-de-treball.md) | Milestones i issues |
| [ADR](docs/adr/index.md) | Decisions d'arquitectura |
| [Com contribuir](docs/contribuir.md) | Flux de treball, commits i guia d'estil |
| [CLAUDE.md](CLAUDE.md) | Com treballa Claude Code en aquest repositori |
| [SECURITY.md](SECURITY.md) | Política de seguretat |

## Estructura

```text
.claude/            agents, skills i permisos de Claude Code
.github/            CI i plantilles d'issue i de PR
base-coneixement/   memòria permanent de l'arquitecte
docs/               documentació (MkDocs Material)
backend/            (M0) FastAPI
frontend/           (M0) Vue 3 + Vuetify
```

## Ordres

### Documentació

```bash
pip install -r docs/requirements.txt
mkdocs serve          # vista prèvia a http://127.0.0.1:8000
mkdocs build --strict # el mateix que comprova el CI
```

### Backend

Cal tenir [uv](https://docs.astral.sh/uv/) instal·lat; uv descarrega
Python 3.13 si no hi és. Totes les ordres s'executen des de `backend/`:

```bash
uv sync                      # instal·la Python i les dependències
uv run pytest                # tests
uv run ruff check            # linter
uv run ruff format --check   # format (sense --check, el corregeix)
uv run lint-imports          # contractes d'arquitectura (import-linter)
uv run fastapi dev           # arrenca l'API a http://127.0.0.1:8000
```

La configuració es fa amb variables d'entorn `MOTOCLUB_*`. Per canviar-la
en local, copia `.env.example` a `.env`.

Les ordres del frontend s'hi afegiran amb el seu issue de M0.

## Treballar amb Claude Code

- `/planificar-issues [àmbit]`: redacta esborranys d'issues a
  `drafts/issues/`.
- `/implementar-issue <n> <branca>`: porta un issue fins als commits i el
  text del PR.
