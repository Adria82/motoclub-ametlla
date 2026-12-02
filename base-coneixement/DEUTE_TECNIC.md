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
| TD-005 | 🟡 | Els tests que demostren els contractes (`backend/tests/arquitectura/test_contratos_detectan_infracciones.py`) llancen un subprocés de `lint-imports` per cas (uns 25 s a Windows). A més, a Windows els dos tests de salut que connecten a un port tancat (`backend/tests/modulos/auditoria_admin/`) esgoten el `connect_timeout` de 5 s cadascun. Quan la suite superi ~60 s, cal agrupar casos, marcar-los com a lents o fer servir als tests un motor amb un temps d'espera més curt. | Arquitecte | obert |
| TD-006 | 🟡 | El test d'importacions dinàmiques (`backend/tests/arquitectura/importaciones_dinamicas.py`) detecta `importlib` i `__import__`, però no `exec`, `eval`, `compile` ni `runpy`, que també permetrien carregar codi fora del graf d'importacions a `dominio` i `aplicacion`. Cal valorar si es prohibeixen. | Arquitecte | obert |
| TD-007 | 🟠 | L'API i les migracions es connecten amb el superusuari que crea la imatge oficial de PostgreSQL (`POSTGRES_USER`). Abans de producció calen rols de mínim privilegi: un per a l'API (només DML) i un altre per a les migracions (DDL). En local es poden crear al script de `docker/postgres/init/`. | Issue de desplegament (M6) | obert |
| TD-008 | 🟠 | La imatge de PostgreSQL està fixada per digest a `docker-compose.yml` i a `.github/workflows/ci.yml`, però s'actualitza a mà. Cal Dependabot per als ecosistemes `docker` i `docker-compose` (el test de coherència obliga a actualitzar tots dos fitxers alhora). | #6 (controls de seguretat al CI) | obert |
| TD-009 | 🟡 | El port de PostgreSQL és fix (`127.0.0.1:5432`) i xoca amb altres PostgreSQL locals. Cal fer-lo configurable (p. ex. `${POSTGRES_PUERTO:-5432}`) i adaptar el test de coherència i els exemples de `.env`. | Arquitecte | obert |
| TD-010 | 🟡 | El test de migracions fa `downgrade base` sobre la base de dades de proves compartida. Avui és inofensiu perquè no hi ha taules, però quan n'hi hagi cal aïllar els tests de base de dades (transacció per test o base de dades efímera). | Primer issue amb taules (M2) | obert |
| TD-011 | 🟡 | Decisions de persistència ajornades a l'ADR-0010: esquemes de PostgreSQL per mòdul o un de sol, i la unitat de treball i les transaccions. S'han de decidir amb un ADR abans del primer repositori. | Primer issue amb taules (M2) | obert |
| TD-012 | 🟡 | `alembic revision -m` fa servir el missatge al nom del fitxer, i amb accents genera noms no ASCII. Ara és una convenció del README (missatges sense accents). Cal valorar una plantilla `file_template` que en tregui un slug ASCII. | Arquitecte | obert |
| TD-013 | 🟡 | Cadena de subministrament del frontend: `npm audit` dona 5 vulnerabilitats moderades a les dependències de desenvolupament (`@vue/test-utils` → js-beautify → `minimatch`/`glob`; a producció, 0). A més, `npm ci` executa els scripts d'instal·lació de les dependències: cal valorar `--ignore-scripts`. S'ha de resoldre amb Dependabot (`npm`) i l'auditoria al CI, o amb un `overrides`. | #6 (controls de seguretat al CI) | obert |
| TD-014 | 🟡 | El frontend fa servir TypeScript 6 perquè vue-tsc i typescript-eslint encara no admeten TS 7. La fita `^6.0.3` admetria una futura 6.1, que typescript-eslint 8.74 no accepta (`<6.1.0`). Cal pujar a TS 7 quan les eines ho permetin, i fins llavors vigilar les actualitzacions de TS. | Arquitecte | obert |
| TD-015 | 🟠 | Capçaleres de seguretat del frontend desplegat: CSP sense `unsafe-eval` ni `unsafe-inline` als scripts (avui no en cal cap), HSTS, `X-Content-Type-Options` i `frame-ancestors`. Depenen de l'allotjament, que encara no s'ha decidit. | Issue de desplegament (M6) | obert |
| TD-016 | 🟡 | Accessibilitat de la navegació entre pàgines: quan es canvia de pàgina cal moure el focus i anunciar-ho als lectors de pantalla. També cal un enllaç per saltar al contingut. | Maquetació pública (M1) | obert |
| TD-017 | 🟡 | Vuetify espera per defecte les icones MDI, que no estan instal·lades. Cal triar un joc d'icones empaquetat en local (p. ex. `@mdi/js` o SVG propis), mai des d'un CDN. | Tema visual (M1) | obert |
| TD-018 | 🟡 | `lang="ca"` és fix a `frontend/index.html`. Quan hi hagi un segon idioma, cal sincronitzar `document.documentElement.lang` amb l'idioma actiu de vue-i18n. | Issue del segon idioma | obert |
| TD-019 | 🟡 | No hi ha `.gitattributes` a l'arrel: els finals de línia només es normalitzen a `frontend/`. El backend, la documentació i el CI depenen del `core.autocrlf` de cada màquina. Cal valorar un `.gitattributes` global (`* text=auto eol=lf`) i comprovar l'efecte sobre els fitxers existents. | Arquitecte | obert |
| TD-020 | 🟠 | `GET /api/salud` és públic i consulta la base de dades a cada petició. Si la base de dades no respon, cada petició ocupa un fil del threadpool fins a 5 s (40 fils per defecte), i unes quantes peticions concurrents deixen sense fils els altres endpoints síncrons (OWASP API4). Cal limitar les peticions (al desplegament o a l'API) i valorar desar el resultat uns segons en memòria. | Issue de desplegament (M6), o abans si s'exposa a internet | obert |
| TD-021 | 🟡 | El backend no configura el logging. Els avisos (p. ex. de `ComprobadorBaseDatosSqlAlchemy`) surten pel *handler* de reserva de Python, sense data, nivell ni *logger*, i amb la base de dades caiguda s'escriu un avís per petició. Cal una configuració de logging comuna (format, nivell per entorn i sortida estructurada). | Issue de desplegament (M6) | obert |
| TD-022 | 🟡 | Coses que falten al client de l'API del frontend (`frontend/src/compartido/api/`), a resoldre quan hi hagi més recursos o arribi l'autenticació:<br>- `obtenerJson` no distingeix el temps exhaurit, l'error de xarxa i el cos invàlid (tot és `sinConexion`).<br>- No hi ha cap patró per avortar les peticions quan es desmunta un component.<br>- Falten `POST`, les credencials i el CSRF.<br>- `MOTOCLUB_API_URL` del proxy només es llegeix de l'entorn del procés, no de cap `.env`. | Arquitecte | obert |
| TD-023 | 🟡 | La funció que extreu la "primera línia de l'error del driver" està duplicada entre `backend/tests/postgres.py` i `auditoria_admin/infraestructura/persistencia/salud.py`. Es podria moure a `compartido/persistencia.py`. Com que aquest mòdul no és pur, només la podrien fer servir la infraestructura i els tests. | Arquitecte | obert |

## Tancats

(Encara cap.)
