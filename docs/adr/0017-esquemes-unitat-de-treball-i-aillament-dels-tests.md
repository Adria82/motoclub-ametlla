# ADR-0017 — Esquemes per mòdul, unitat de treball i aïllament dels tests de base de dades

- **Estat:** Acceptat
- **Data:** 2026-12-28

## Motiu

L'[ADR-0010](0010-persistencia-i-entorn-local.md) va fixar PostgreSQL,
SQLAlchemy 2 síncron i Alembic, però va ajornar dues decisions fins a la
primera taula de negoci (TD-011): si cada mòdul té el seu esquema de
PostgreSQL i com es gestionen la unitat de treball i les transaccions. M2
crearà les primeres taules (`patrimonio_historico`, `identidad_acceso` i
`auditoria_admin`), i cal decidir-ho abans del primer repositori.

A més, el test de migracions feia `downgrade base` sobre la base de dades de
proves compartida (TD-010). Amb taules, hauria esborrat les dades dels altres
tests.

## Decisió

### Esquemes: un per mòdul

- Cada mòdul desa les seves taules en un **esquema de PostgreSQL amb el
  mateix nom que el mòdul** (p. ex. `patrimonio_historico.fuentes`). Els
  models ho declaren amb `__table_args__ = {"schema": "<modulo>"}`.
- La **primera migració de cada mòdul** crea el seu esquema
  (`CREATE SCHEMA`) i el `downgrade` l'esborra: `--autogenerate` no crea
  esquemes.
- Es manté **una sola cadena de migracions** i un sol `Base.metadata`.
  `alembic_version` és a l'esquema per defecte (`public`, amb el
  `search_path` habitual). No es fixa `version_table_schema`: amb
  `include_schemas`, l'autogenerat d'Alembic anomena `None` l'esquema per
  defecte i, si la taula de versions declarés `"public"`, en proposaria
  l'esborrat.
- `migraciones/env.py` fa servir `include_schemas=True` i el filtre
  `crear_filtro_esquemas` (`compartido/persistencia.py`), que només inclou
  l'esquema per defecte i els esquemes que apareixen a `Base.metadata`. Així `--autogenerate` no proposa mai canvis en esquemes
  aliens. `compartido` no coneix els noms dels mòduls: els esquemes es
  dedueixen de les taules.
- **Cap clau forana ni `relationship` entre taules de mòduls diferents.**
  Una taula fa referència a una entitat d'un altre mòdul pel seu
  identificador, i la integritat es garanteix per la fatxada d'aquell mòdul.
  Una excepció necessita un ADR.
- Un test d'arquitectura comprova que cada taula d'un mòdul és al seu
  esquema i que no hi ha claus foranes entre esquemes.

### Unitat de treball: la controla el cas d'ús

- **Port pur** `UnidadDeTrabajo` a `motoclub/compartido/unidad_de_trabajo.py`
  (`typing.Protocol`, només biblioteca estàndard): és un gestor de context
  amb `confirmar()`. El que no s'ha confirmat es desfà en sortir del bloc,
  també si hi ha una excepció, que sempre es propaga. És una part pura de
  `compartido`, i per tant el `dominio` i l'`aplicacion` el poden fer servir
  ([ADR-0009](0009-dependencies-permeses-per-capa.md)).
- Cada mòdul **amplia el port a la seva `aplicacion`** amb els seus
  repositoris com a atributs. El cas d'ús rep una fàbrica
  (`Callable[[], <UdT del mòdul>]`) i decideix on comença i on es confirma
  la transacció. Una operació que toca diversos repositoris del mateix mòdul
  fa servir una sola unitat de treball.
- **Implementació** `UnidadDeTrabajoSqlAlchemy` a
  `compartido/persistencia.py`. Obre una sessió en entrar, `confirmar()` fa
  *commit* i en sortir tanca la sessió (`close()`), que desfà el que no
  s'ha confirmat sense caducar els objectes ja confirmats. Les subclasses de
  cada mòdul creen els repositoris al ganxo `_al_abrir(sesion)`. No és
  reentrant.
- La fàbrica de sessions fa servir `expire_on_commit=False`: els DTO es
  poden construir després de confirmar sense càrregues peresoses.
- L'**arrel de composició** crea la fàbrica de sessions en arrencar
  (`app.state.fabrica_sesiones`) i construeix la fàbrica de la unitat de
  treball de cada cas d'ús a la seva dependència FastAPI.
- **No hi ha transaccions entre mòduls.** Si un cas d'ús crida la fatxada
  d'un altre mòdul, cadascun confirma la seva part.

### Convenció de noms

- Taules en `snake_case`, en castellà, en plural i sense prefix de mòdul
  (l'esquema ja fa d'espai de noms).
- Claus primàries: columna `id` de tipus UUID, generada al domini
  (`uuid.uuid4`). El domini crea identitats sense dependre de la base de
  dades i l'API no exposa números seqüencials.
- Restriccions i índexs: es manté la `naming_convention` de `Base`
  (`pk_`, `fk_`, `ix_`, `uq_`, `ck_`).

### Aïllament dels tests de base de dades

- Els **tests amb dades** fan servir una **transacció per test** sobre
  `motoclub_pruebas`: una connexió amb una transacció externa i sessions amb
  `join_transaction_mode="create_savepoint"`. El *commit* del codi provat
  queda dins de la transacció, que es desfà en acabar (també el DDL).
- El **test de migracions** s'executa sobre una **base de dades efímera**
  (`motoclub_efimera_<hex>_pruebas`) que el *fixture* crea i esborra
  (`DROP DATABASE … WITH (FORCE)`), encara que el test falli. El nom també
  acaba en `_pruebas` i es torna a validar amb les mateixes salvaguardes.
- Es mantenen les salvaguardes de l'ADR-0010: només bases de dades acabades
  en `_pruebas`, sense els paràmetres `service` ni `options`, i la URL mai
  en text en una variable local.

## Alternatives considerades

- **Un sol esquema amb prefix per mòdul:** més simple, però la frontera
  entre mòduls només seria una convenció i no es podrien separar permisos
  per esquema (TD-007).
- **Claus foranes entre mòduls:** integritat sense cost, però acoblen els
  esquemes i les migracions i compliquen l'esborrat per RGPD.
- **Sessió per petició amb una dependència FastAPI que confirma al final:**
  molt simple, però lliga la transacció a HTTP i el cas d'ús no en controla
  l'abast; no serveix per a tasques fora de l'API.
- **Que cada repositori confirmi:** trenca les operacions que toquen més
  d'un repositori.
- **Claus primàries enteres seqüencials:** depenen de la base de dades per
  crear la identitat i exposen la quantitat i l'ordre dels registres.
- **Una base de dades efímera per test:** aïllament total, però massa lent.
- **Buidar les taules entre tests:** fràgil, i no protegeix del test de
  migracions.

## Conseqüències

- (+) La frontera entre mòduls també existeix a la base de dades i prepara
  els permisos per esquema.
- (+) La transacció és explícita al cas d'ús i es prova amb dobles sense
  base de dades.
- (+) Cap test no deixa canvis a `motoclub_pruebas` i el test de migracions
  no pot esborrar dades d'altres tests.
- (−) Cada mòdul ha de crear i esborrar el seu esquema a la seva primera
  migració.
- (−) La integritat referencial entre mòduls no la garanteix la base de
  dades.
- (−) L'usuari dels tests necessita el privilegi `CREATEDB` per a la base de
  dades efímera. Si el procés s'interromp a la força, en pot quedar alguna
  (identificable pel prefix `motoclub_efimera_`).
- (−) La ubicació d'`alembic_version` depèn del `search_path` del rol de
  les migracions (TD-068).
- (−) El codi que obrís connexions amb el motor, en lloc de fer servir la
  fàbrica de sessions, escaparia de l'aïllament dels tests.
