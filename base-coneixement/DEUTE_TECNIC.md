# Deute tècnic

Ítems de deute tècnic pendents. Quan un ítem es resol, **s'elimina de la
taula** i s'afegeix una línia a `## Tancats` amb el format:

`- **TD-NNN** (tancat AAAA-MM-DD) — resum del que s'ha fet.`

Mai no deixis un ítem ratllat o en estat "tancat" dins de la taula activa.

Prioritats: 🔴 alta · 🟠 mitjana · 🟡 baixa. Estats: obert · en curs.

| ID | Prio | Descripció | Responsable | Estat |
|---|---|---|---|---|
| TD-001 | 🟠 | Si el desplegament no defineix `MOTOCLUB_ENTORNO`, el backend es comporta com a desenvolupament i publica la documentació de l'API. Cal fer-lo obligatori a producció o canviar el valor per defecte (`backend/src/motoclub/compartido/configuracion.py`). | Issue de desplegament (M6) | obert |
| TD-002 | 🟠 | Desplegament del backend: fixar l'adreça d'escolta (`fastapi run` escolta a `0.0.0.0`), els proxies de confiança (`--forwarded-allow-ips`) i les capçaleres de seguretat. | Issue de desplegament (M6) | obert |
| TD-003 | 🟡 | Encara arriben a producció dues dependències que no calen per servir l'API: `opentelemetry-api` (obligatòria de FastAPI 0.165) i `watchfiles` (de `uvicorn[standard]`, només per a la recàrrega). Cal revisar-ho quan es defineixi la imatge de desplegament. | Issue de desplegament (M6) | obert |
| TD-004 | 🟠 | Les accions del CI estan fixades per SHA, però a majors antigues (`actions/checkout` i `upload-artifact` v4, `setup-python` v5), que fan servir el runtime node20 que GitHub retirarà. Cal pujar-les de versió i mantenir-les amb Dependabot (`github-actions`). | #6 (controls de seguretat al CI) | obert |
| TD-005 | 🟡 | Els tests que demostren els contractes (`backend/tests/arquitectura/test_contratos_detectan_infracciones.py`) llancen un subprocés de `lint-imports` per cas (uns 25 s a Windows). Quan la suite superi ~60 s, cal agrupar casos o marcar-los com a lents. | Arquitecte | obert |
| TD-006 | 🟡 | El test d'importacions dinàmiques (`backend/tests/arquitectura/importaciones_dinamicas.py`) detecta `importlib` i `__import__`, però no `exec`, `eval`, `compile` ni `runpy`, que també permetrien carregar codi fora del graf d'importacions a `dominio` i `aplicacion`. Cal valorar si es prohibeixen. | Arquitecte | obert |
| TD-007 | 🟠 | L'API i les migracions es connecten amb el superusuari que crea la imatge oficial de PostgreSQL (`POSTGRES_USER`). Abans de producció calen rols de mínim privilegi: un per a l'API (només DML) i un altre per a les migracions (DDL). En local es poden crear al script de `docker/postgres/init/`. | Issue de desplegament (M6) | obert |
| TD-008 | 🟠 | La imatge de PostgreSQL està fixada per digest a `docker-compose.yml` i a `.github/workflows/ci.yml`, però s'actualitza a mà. Cal Dependabot per als ecosistemes `docker` i `docker-compose` (el test de coherència obliga a actualitzar tots dos fitxers alhora). | #6 (controls de seguretat al CI) | obert |
| TD-009 | 🟡 | El port de PostgreSQL és fix (`127.0.0.1:5432`) i xoca amb altres PostgreSQL locals. Cal fer-lo configurable (p. ex. `${POSTGRES_PUERTO:-5432}`) i adaptar el test de coherència i els exemples de `.env`. | Arquitecte | obert |
| TD-010 | 🟡 | El test de migracions fa `downgrade base` sobre la base de dades de proves compartida. Avui és inofensiu perquè no hi ha taules, però quan n'hi hagi cal aïllar els tests de base de dades (transacció per test o base de dades efímera). | Primer issue amb taules (M2) | obert |
| TD-011 | 🟡 | Decisions de persistència ajornades a l'ADR-0010: esquemes de PostgreSQL per mòdul o un de sol, i la unitat de treball i les transaccions. S'han de decidir amb un ADR abans del primer repositori. | Primer issue amb taules (M2) | obert |
| TD-012 | 🟡 | `alembic revision -m` fa servir el missatge al nom del fitxer, i amb accents genera noms no ASCII. Ara és una convenció del README (missatges sense accents). Cal valorar una plantilla `file_template` que en tregui un slug ASCII. | Arquitecte | obert |

## Tancats

(Encara cap.)
