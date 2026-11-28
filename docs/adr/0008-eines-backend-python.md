# ADR-0008 — Eines del backend Python

- **Estat:** Acceptat
- **Data:** 2026-11-28

## Motiu

El backend necessita:

- un gestor d'entorns i dependències reproduïble;
- un linter i formatador;
- un framework de tests;
- una manera de llegir la configuració sense secrets al codi;
- un *build backend* per al paquet `motoclub`, amb layout `src/`.

La pila general (Python i FastAPI) ja està decidida a
l'[arquitectura](../projecte/arquitectura.md) §3. Aquest ADR fixa les eines
que l'acompanyen.

## Decisió

- **Python 3.13**, la mateixa versió que el CI de la documentació.
- **`uv`** com a gestor del projecte, dels entorns, de les versions de
  Python i del lockfile. `uv.lock` es versiona.
- **`uv_build`** com a *build backend*.
- **`ruff`** com a linter i formatador (88 columnes; regles E, W, F, I, B,
  UP, S, SIM i N).
- **`pytest`** per als tests, amb el `TestClient` de FastAPI.
- **`pydantic-settings`** per a la configuració:
  - Es llegeix de variables d'entorn amb el prefix `MOTOCLUB_` i d'un
    `.env` local opcional, no versionat.
  - Viu a `motoclub/compartido/configuracion.py`. Com que depèn de
    Pydantic, cap `dominio` no la pot importar.
- **Dependències d'execució mínimes:** `fastapi`, `uvicorn[standard]` i
  `pydantic-settings`. Les eines de desenvolupament van al grup `dev`:
  `fastapi-cli` (sense l'extra `standard`), `ruff`, `pytest` i `httpx2`,
  que el `TestClient` de Starlette necessita. Així no arriben a producció
  clients de telemetria ni de serveis al núvol que el projecte no ha
  decidit fer servir.
- **Fites de versió:** les dependències s'acoten a la versió major, o a la
  menor si són 0.x. Les versions exactes queden a `uv.lock`.
- **Valors segurs per defecte:**
  - A producció, la documentació de l'API (`/docs` i `/openapi.json`) no
    es publica si no s'activa explícitament.
  - L'aplicació no arrenca amb la depuració activada a producció.

## Alternatives considerades

- **pip + venv + pip-tools:** més eines i més lent.
- **Poetry:** més pesat, amb un lock i una configuració propis.
- **hatchling o setuptools com a *build backend*:** afegeixen un tercer
  sense cap avantatge per a un paquet sense requisits d'empaquetat.
- **Black + isort + flake8:** tres eines on `ruff` en fa servir una.
- **unittest:** més verbós i sense *fixtures*.
- **Llegir `os.environ` a mà:** sense validació ni tipatge.
- **`fastapi[standard]` com a dependència d'execució:** és còmode, però
  arrossega telemetria i la CLI de FastAPI Cloud a producció.

## Conseqüències

- (+) Una sola eina reproduïble per a entorns, Python i dependències.
- (+) Lint, format i tests ràpids, preparats per al CI.
- (+) Configuració validada i tipada, segura per defecte.
- (−) `uv` i `uv_build` són eines joves, amb un cicle de versions ràpid.
- (−) Les fites estretes (`fastapi` 0.x i `ruff`) obliguen a pujar-les a
  mà o amb Dependabot.
- (−) La regla que el domini no importi la configuració l'ha de comprovar
  import-linter (issue #2).
