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

### PROC-002 — Consulta de la fitxa d'un esdeveniment de l'arxiu

| Camp | Valor |
|---|---|
| Àrea | pública |
| Mòduls | cap al backend a M1 (`patrimonio_historico` a M2) |
| Estat | Documentat |
| Darrera anàlisi | 2026-12-28 (revisat a #24 i #25) |
| Resum | Un enllaç construït amb `rutaFichaAcontecimiento` porta a la ruta `ficha-acontecimiento` (`/historia/:slug`, `tituloDinamico`). `PaginaFichaAcontecimiento` rep el slug com a prop; si és invàlid o reservat, mostra la 404 sense consultar. Si no, crida `usarRepositorioPatrimonio().obtenerAcontecimiento(slug)`, i el resultat (`respuesta`, `noEncontrado` o `sinConexion`) dona l'estat de la pàgina. Al final notifica el títol (`usarTituloPagina`): pestanya i, si venia d'una navegació, anunci i focus a l'`h1`. A M1 el repositori és el de demostració (JSON `[DEMO]`); a M2 serà el de l'API, sense canviar la pàgina. Les migues tornen a la cronologia amb l'estat d'origen (`history.state`, vegeu PROC-003), i anterior i següent el propaguen. A no trobat, marca la pàgina perquè la capçalera no marqui la secció (vegeu PROC-004). |
| Documentació | `docs/projecte/arxiu-historic.md` (Fitxa d'esdeveniment) i `docs/projecte/disseny.md` (Fitxa d'esdeveniment; Accessibilitat de la navegació) |
| Codi principal | `frontend/src/areas/publica/rutas.ts`, `frontend/src/areas/publica/paginas/PaginaFichaAcontecimiento.vue`, `frontend/src/areas/publica/componentes/archivo/`, `frontend/src/areas/publica/componentes/RutaMigas.vue`, `frontend/src/areas/publica/patrimonio/{repositorio,enlaces,slugs,formatoFechas,relato}.ts`, `frontend/src/compartido/accesibilidad/{navegacion,tituloPagina}.ts` |
| Paraules clau | fitxa, esdeveniment, acontecimiento, historia, slug, galeria, visor, autenticitat, recreació, títol dinàmic, no trobada |
| Reanalitzar si canvien | els fitxers de "Codi principal", `FichaAcontecimiento` a `repositorio.ts` o la implementació del repositori que proveeix `main.ts` |

### PROC-003 — Exploració de la cronologia de l'arxiu

| Camp | Valor |
|---|---|
| Àrea | pública |
| Mòduls | cap al backend a M1 (`patrimonio_historico` a M2) |
| Estat | Documentat |
| Darrera anàlisi | 2026-12-28 |
| Resum | La ruta `historia` (`/historia`, `desplazamientoDiferido` i `conservarDesplazamientoEnConsulta`) carrega `PaginaCronologia`. La pàgina llegeix la consulta amb `leerConsultaCronologia` (`decada` numèrica o `todas`, `tipo` repetit) i, si no és canònica, la normalitza amb `replace`. Crida `listarDecadas({ tipos })` i `listarAcontecimientos({ decada?, tipos })` del repositori injectat (`todas` = sense `decada`) i pinta les seccions dècada → anys → `TarjetaAcontecimiento`. Dècades (enllaços) i filtres (`push`) canvien l'adreça sense desplaçar la finestra. Cada targeta enllaça a la fitxa amb la consulta a `history.state` (`destinoFichaAcontecimiento`). En tornar enrere, el `scrollBehavior` espera l'avís de pàgina llesta (màxim 1500 ms). Per les migues (`rutaCronologiaDeAcontecimiento`), l'adreça porta l'ancoratge de la targeta, que rep el focus. |
| Documentació | `docs/projecte/arxiu-historic.md` (Pàgina de la cronologia) i `docs/projecte/disseny.md` (Cronologia) |
| Codi principal | `frontend/src/areas/publica/rutas.ts`, `frontend/src/areas/publica/nombresRutas.ts`, `frontend/src/areas/publica/paginas/PaginaCronologia.vue`, `frontend/src/areas/publica/componentes/archivo/TarjetaAcontecimiento.vue`, `frontend/src/areas/publica/patrimonio/enlaces.ts`, `frontend/src/compartido/accesibilidad/desplazamientoDiferido.ts`, `frontend/src/router/index.ts`, `frontend/src/areas/publica/paginas/PaginaFichaAcontecimiento.vue` (migues, anterior i següent) |
| Paraules clau | cronologia, historia, dècada, totes, todas, any, filtre, tipus, consulta, history.state, migues, desplaçament diferit, scrollBehavior, ancoratge, focus |
| Reanalitzar si canvien | els fitxers de "Codi principal", `FiltroAcontecimientos`, `listarDecadas` o `listarAcontecimientos` a `repositorio.ts`, o la implementació del repositori que proveeix `main.ts` |

### PROC-004 — Exploració de les col·leccions de l'arxiu

| Camp | Valor |
|---|---|
| Àrea | pública |
| Mòduls | cap al backend a M1 (`patrimonio_historico` a M2) |
| Estat | Documentat |
| Darrera anàlisi | 2026-12-28 |
| Resum | Des de la cronologia («Explora les col·leccions»), la fitxa («Totes les col·leccions») o una col·lecció d'una fitxa, `rutaColecciones()` / `rutaColeccion(slug)` porten a les rutes `colecciones` (`/historia/colecciones`) i `coleccion` (`/historia/colecciones/:slug`, `tituloDinamico`), estàtiques i provades abans que `historia/:slug`; totes dues amb `desplazamientoDiferido`. `PaginaColecciones` crida `listarColecciones()` al `setup` i pinta `TarjetaColeccion`. `PaginaColeccion` rep el slug com a prop; si és invàlid, no trobat sense consultar; si no, `obtenerColeccion(slug)` (`respuesta`, `noEncontrado` o `sinConexion`). Pinta els esdeveniments (`TarjetaAcontecimiento` → fitxa, sense estat d'historial) i una galeria (`TarjetaMultimedia` + `VisorMultimedia`) en l'ordre de la col·lecció. A no trobat, marca la pàgina (`usarMarcaPaginaNoEncontrada`) perquè `CabeceraPublica` no marqui la secció. En tornar enrere des d'una fitxa, el `scrollBehavior` espera l'avís de pàgina llesta. La pertinença només és a la col·lecció. |
| Documentació | `docs/projecte/arxiu-historic.md` (Col·leccions) i `docs/projecte/disseny.md` (Col·leccions; Web pública, navegació) |
| Codi principal | `frontend/src/areas/publica/rutas.ts`, `frontend/src/areas/publica/nombresRutas.ts`, `frontend/src/areas/publica/paginas/{PaginaColecciones,PaginaColeccion}.vue`, `frontend/src/areas/publica/componentes/archivo/{TarjetaColeccion,TarjetaAcontecimiento,TarjetaMultimedia,VisorMultimedia}.vue`, `frontend/src/areas/publica/componentes/CabeceraPublica.vue`, `frontend/src/areas/publica/patrimonio/{repositorio,enlaces}.ts`, `frontend/src/compartido/accesibilidad/{paginaNoEncontrada,desplazamientoDiferido,tituloPagina}.ts` |
| Paraules clau | col·leccions, colecciones, coleccion, temàtiques, galeria, visor, no trobada, aria-current, capçalera, desplaçament diferit |
| Reanalitzar si canvien | els fitxers de "Codi principal", `ResumenColeccion` o `ColeccionDetallada` a `repositorio.ts`, `colecciones.json`, o la implementació del repositori que proveeix `main.ts` |
