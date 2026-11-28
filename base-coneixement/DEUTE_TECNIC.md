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

## Tancats

(Encara cap.)
