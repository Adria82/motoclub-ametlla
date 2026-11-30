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

## Tancats

(Encara cap.)
