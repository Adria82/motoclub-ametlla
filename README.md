# Moto Club l'Ametlla — plataforma digital

Plataforma digital per a la reactivació del Moto Club l'Ametlla (l'Ametlla
del Vallès, des de 1975): web pública amb arxiu històric, àrea privada de
socis i gestió interna.

## Estat

**M1 Prototip visual.** Sobre els fonaments de M0 (mètode de treball,
documentació, esquelet del backend amb PostgreSQL i migracions, i frontend
amb les tres àrees connectat per un endpoint de salut), la web pública té el
tema Heritage Racing + Carbonet, la pàgina d'inici i l'arxiu històric
navegable (cronologia, fitxes i col·leccions) amb dades de demostració
([pla de treball](docs/projecte/pla-de-treball.md)).

**Previsualització del prototip:**
<https://adria82.github.io/motoclub-ametlla/>. És el frontend amb dades de
demostració, sense backend, i s'actualitza a cada fusió a `main`
([ADR-0016](docs/adr/0016-previsualitzacio-del-prototip-a-github-pages.md)).
El contingut és inventat o il·lustratiu: no és la web del club.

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
docker/             scripts d'inicialització de PostgreSQL
backend/            (M0) FastAPI
frontend/           (M0) Vue 3 + Vuetify 4
```

## Ordres

### Documentació

Amb [uv](https://docs.astral.sh/uv/), sense instal·lar res (des de
l'arrel):

```bash
uvx --python 3.13 --with-requirements docs/requirements.txt mkdocs serve          # vista prèvia a http://127.0.0.1:8000
uvx --python 3.13 --with-requirements docs/requirements.txt mkdocs build --strict # el mateix que comprova el CI
```

O bé amb pip, en un entorn virtual:

```bash
pip install -r docs/requirements.txt
mkdocs serve
mkdocs build --strict
```

### Base de dades local

Cal tenir Docker. PostgreSQL s'aixeca amb Docker Compose des de l'arrel
del repositori, amb la mateixa imatge que fa servir el CI:

```bash
cp .env.example .env         # credencials només de desenvolupament
docker compose up -d         # PostgreSQL a 127.0.0.1:5432
docker compose ps            # ha de sortir "healthy"
docker compose down          # atura (conserva les dades)
docker compose down -v       # atura i ESBORRA les dades locals
```

Es creen dues bases de dades: `motoclub`, per desenvolupar, i
`motoclub_pruebas`, per als tests.

El projecte de Compose es diu `motoclub`: el contenidor surt com a
`motoclub-postgres-1` i les dades es desen al volum `motoclub_pg_datos`.

Si el port 5432 ja l'ocupa un altre PostgreSQL local, cal aturar-lo abans
d'aixecar el del projecte.

> [!NOTE]
> **Si tens el volum antic `app_motoclub_pg_datos`.** Abans, el projecte
> agafava el nom de la carpeta del clon en minúscules (`app` si la carpeta
> es diu `App`). Si el teu clon té un altre nom, consulta el prefix amb
> `docker volume ls` i canvia `app` per aquest prefix a les ordres de
> sota. Amb el nom nou, Compose crea un volum nou i buit, i el contenidor
> antic continua ocupant el port 5432. Per passar-hi (es perden les dades
> locals, que són només de desenvolupament):
>
> ```bash
> docker compose -p app down             # arrel; sense -v: esborraria el volum nou
> docker compose up -d --wait            # crea motoclub_pg_datos (buit)
> cd backend && uv run alembic upgrade head
> docker volume rm app_motoclub_pg_datos # esborra el volum antic
> ```

> [!WARNING]
> **Canviar la contrasenya local exigeix recrear el volum.**
> `POSTGRES_USER`, `POSTGRES_PASSWORD` i `POSTGRES_DB` només s'apliquen
> quan es crea el volum. Si es canvien després, el backend falla amb
> `password authentication failed`. Cal `docker compose down -v`, que
> esborra les dades locals, i tornar a fer `docker compose up -d`.

### Backend

Cal tenir [uv](https://docs.astral.sh/uv/) instal·lat; uv descarrega
Python 3.13 si no hi és. Totes les ordres s'executen des de `backend/`:

```bash
cp .env.example .env         # inclou MOTOCLUB_BASE_DATOS_URL (obligatòria)
uv sync                      # instal·la Python i les dependències
uv run alembic upgrade head  # aplica les migracions
uv run pytest                # tests
uv run ruff check            # linter
uv run ruff format --check   # format (sense --check, el corregeix)
uv run lint-imports          # contractes d'arquitectura (import-linter)
uv run fastapi dev           # arrenca l'API a http://127.0.0.1:8000
```

La configuració es fa amb variables d'entorn `MOTOCLUB_*` (referència a
`backend/.env.example`). `MOTOCLUB_BASE_DATOS_URL` és obligatòria: sense
aquesta variable l'API no arrenca. Si `backend/.env` i el `.env` de l'arrel
tenen contrasenyes diferents, Alembic no es pot connectar. Els dos exemples
ja vénen coherents.

#### Migracions

```bash
uv run alembic revision -m "afegeix taula socios"   # nova migració buida
uv run alembic upgrade head                         # aplica-les
uv run alembic downgrade -1                         # desfà l'última
```

Les migracions són a `backend/migraciones/versiones/`. Escriu el missatge
sense accents, perquè forma part del nom del fitxer. Revisa sempre a mà
cada migració abans de fer-ne el commit.

#### Tests amb PostgreSQL

Els tests marcats `postgres` necessiten la base de dades de proves. Llegeixen
la URL de l'entorn del procés, **mai** del `.env`, i només accepten bases de
dades acabades en `_pruebas`. Sense la variable, se salten:

```bash
MOTOCLUB_BASE_DATOS_URL=postgresql+psycopg://motoclub:solo-desarrollo-cambiame@127.0.0.1:5432/motoclub_pruebas uv run pytest
```

Si exportes `MOTOCLUB_BASE_DATOS_URL` a la sessió apuntant a la base de dades
de desenvolupament, els tests `postgres` fallen en lloc de saltar-se. És
intencionat: així mai no esborren les dades de desenvolupament.

Cap test no deixa canvis a `motoclub_pruebas`: els tests amb dades es
desfan en acabar i el de migracions fa servir una base de dades efímera
(ADR-0017). Per això:

- `motoclub_pruebas` ha d'estar a la darrera migració abans dels tests
  (`uv run alembic upgrade head` amb la mateixa URL de proves).
- L'usuari de proves ha de poder crear bases de dades (`CREATEDB`). El de
  Docker Compose ja pot.
- Si el procés s'interromp a la força, pot quedar alguna base de dades
  `motoclub_efimera_<hex>_pruebas`. Es pot esborrar així:

  ```bash
  docker compose exec postgres psql -U motoclub -d motoclub_pruebas -c "\l motoclub_efimera_*"
  docker compose exec postgres psql -U motoclub -d motoclub_pruebas -c 'DROP DATABASE "<nom>" WITH (FORCE)'
  ```

### Frontend

Cal tenir Node 26 (la versió de `frontend/.nvmrc`). Amb una altra versió
major, `npm ci` falla perquè `engine-strict` és actiu. Totes les ordres
s'executen des de `frontend/`:

```bash
npm ci                 # instal·la les dependències del package-lock.json
npm run dev            # servidor de desenvolupament a http://localhost:5173
npm run lint           # ESLint (inclou la regla de textos sense traduir)
npm run format:check   # format amb Prettier (npm run format el corregeix)
npm test               # tests amb Vitest
npm run build          # comprovació de tipus (vue-tsc) i build a dist/
npm run build:previsualizacion    # build de la previsualització de GitHub Pages
npm run preview:previsualizacion  # serveix-la a http://localhost:4173/motoclub-ametlla/
```

La compilació de previsualització és la que publica
`.github/workflows/pages.yml`: base `/motoclub-ametlla/`, avís de prototip a
totes les pàgines, `noindex`, un `404.html` per a les rutes i cap crida a
l'API. El CI la comprova a cada PR. Perquè es publiqui, el repositori ha de
tenir Settings → Pages → Source: «GitHub Actions».

Les pàgines són `/` (pública), `/socios` i `/gestion`. Cap text visible no
s'escriu directament als components: els textos en català són a
`src/compartido/i18n/mensajes/ca.ts`.

En desenvolupament, Vite redirigeix les peticions a `/api` cap al backend
(per defecte `http://127.0.0.1:8000`), sense reescriure el camí. Per fer
servir una altra adreça, defineix `MOTOCLUB_API_URL` a l'entorn del procés
abans de `npm run dev`. No es llegeix de cap fitxer `.env` i no arriba mai
al build.

### Arrencar-ho tot

Amb les dependències ja instal·lades i els `.env` copiats (vegeu les
seccions anteriors), en tres terminals:

```bash
docker compose up -d                          # 1. arrel: PostgreSQL
cd backend && uv run alembic upgrade head \
  && uv run fastapi dev                       # 2. API a http://127.0.0.1:8000
cd frontend && npm run dev                    # 3. web a http://localhost:5173
```

La pàgina `http://localhost:5173/gestion` mostra l'estat de l'aplicació i de
la base de dades, que consulta a `GET /api/salud`. Per comprovar-ho:

- Amb tot arrencat, l'indicador diu *Correcte*.
- Amb `docker compose stop` (la base de dades aturada), diu *Degradat*
  després d'uns segons, i l'endpoint respon `503`.
- Amb el backend aturat, diu *Sense connexió amb el backend*.

Si el port 8000 està ocupat (per exemple, per `mkdocs serve`, que fa servir
el mateix port), arrenca l'API en un altre port i indica-ho al frontend:

```bash
uv run fastapi dev --port 8001                          # des de backend/
MOTOCLUB_API_URL=http://127.0.0.1:8001 npm run dev     # des de frontend/
```

## Treballar amb Claude Code

- `/planificar-issues [àmbit]`: redacta esborranys d'issues a
  `drafts/issues/`.
- `/implementar-issue <n> <branca>`: porta un issue fins als commits i el
  text del PR.
