# Moto Club l'Ametlla — plataforma digital

Plataforma digital per a la reactivació del Moto Club l'Ametlla (l'Ametlla
del Vallès, des de 1975): web pública amb arxiu històric, àrea privada de
socis i gestió interna.

## Estat

**M0 Fonaments.** El repositori conté el mètode de treball i la
documentació. El backend, el frontend i la base de dades es creen als
issues de M0 ([pla de treball](docs/projecte/pla-de-treball.md)).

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

Les ordres del backend i del frontend s'hi afegiran amb els issues de M0.

## Treballar amb Claude Code

- `/planificar-issues [àmbit]`: redacta esborranys d'issues a
  `drafts/issues/`.
- `/implementar-issue <n> <branca>`: porta un issue fins als commits i el
  text del PR.
