# Índex de processos analitzats

Registre dels processos de punta a punta ja analitzats (pantalla → API →
cas d'ús → domini → base de dades), per no haver-los de tornar a analitzar.

## Cicle de vida d'una entrada

- S'afegeix quan s'analitza un procés per primera vegada.
- S'actualitza quan es torna a analitzar.
- Es marca `Desactualitzat` quan canvia algun dels fitxers de
  "Reanalitzar si canvien", i s'elimina si el procés desapareix.

## Salvaguarda d'obsolescència

Quan una pregunta coincideix amb una entrada, respon amb l'entrada **i la
seva data**, i ofereix tornar-la a analitzar, sobretot si té més de 30 dies.

## Estructura de cada entrada

```markdown
### PROC-NNN — Títol

| Camp | Valor |
|---|---|
| Àrea | pública · socis · gestió |
| Mòduls | <mòduls del backend> |
| Estat | Analitzat · Documentat · Desactualitzat |
| Darrera anàlisi | AAAA-MM-DD |
| Resum | <una o dues frases> |
| Documentació | <secció de docs/> |
| Codi principal | <fitxers clau> |
| Paraules clau | <termes de cerca> |
| Reanalitzar si canvien | <fitxers o mòduls> |
```

## Processos registrats

### PROC-001 — Consulta de l'estat de salut de la plataforma

| Camp | Valor |
|---|---|
| Àrea | gestió |
| Mòduls | `auditoria_admin` |
| Estat | Documentat |
| Darrera anàlisi | 2026-12-02 |
| Resum | `/gestion` mostra l'estat de l'API i de PostgreSQL. Flux: `IndicadorSalud.vue` → `consultarSalud()` → proxy de Vite → `GET /api/salud` → `ConsultarSalud` → port `ComprobadorBaseDatos` → `ComprobadorBaseDatosSqlAlchemy` (`SELECT 1`). Respon `200` correcte/correcte o `503` degradado/error, sense detalls interns i amb `Cache-Control: no-store`. El frontend espera 15 s, més que el `connect_timeout` de 5 s del motor: si espera menys, mostra "sense connexió" en lloc de "degradat". És el primer flux de punta a punta i el model per als altres routers i crides de l'API. |
| Documentació | `docs/projecte/arquitectura.md` §5 (Comunicació entre el frontend i l'API) i `README.md` (Arrencar-ho tot) |
| Codi principal | `frontend/src/areas/gestion/componentes/IndicadorSalud.vue`, `frontend/src/compartido/api/{cliente,salud}.ts`, `frontend/vite.config.ts`, `backend/src/motoclub/main.py`, `backend/src/motoclub/modulos/auditoria_admin/aplicacion/{consultar_salud,puertos}.py`, `backend/src/motoclub/modulos/auditoria_admin/infraestructura/{http,persistencia}/salud.py`, `backend/src/motoclub/compartido/persistencia.py` |
| Paraules clau | salut, health, /api/salud, estat, base de dades, 503, proxy, indicador, gestió |
| Reanalitzar si canvien | els fitxers de "Codi principal", `TIEMPO_ESPERA_CONEXION_SEGUNDOS` o el contracte JSON de `/api/salud` |
