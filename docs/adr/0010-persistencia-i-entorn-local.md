# ADR-0010 — Persistència, migracions i entorn local de base de dades

- **Estat:** Acceptat
- **Data:** 2026-12-02

## Motiu

La [pila](../projecte/arquitectura.md) ja fixa PostgreSQL com a base de
dades. Abans de crear la primera taula, el backend necessita:

- un entorn local reproduïble, igual per a tothom i per al CI;
- una manera d'accedir a la base de dades que respecti les capes
  ([ADR-0009](0009-dependencies-permeses-per-capa.md));
- un mecanisme de migracions de l'esquema;
- tests que es facin contra un PostgreSQL real sense posar en perill les
  dades de desenvolupament;
- una gestió de la credencial que no deixi secrets al repositori ni als
  missatges d'error.

## Decisió

### Entorn local: Docker Compose

- `docker-compose.yml` a l'arrel del repositori amb un servei `postgres`.
- **Imatge oficial de PostgreSQL basada en Debian**, no Alpine, perquè la
  biblioteca musl limita les col·lacions i el català ordena amb `l·l` i
  accents.
- La imatge es fixa per **digest** `sha256`, i el servei `postgres` del CI
  fa servir exactament la mateixa. Un test comprova que coincideixen.
- El port es publica només a `127.0.0.1`. Les dades es desen en un volum
  amb nom. Un `healthcheck` amb `pg_isready` per TCP indica quan el
  servidor està llest.
- Un script SQL d'inicialització crea també la base de dades de proves
  `motoclub_pruebas`.

### Accés a dades: SQLAlchemy 2 síncron amb psycopg 3

- S'accedeix a PostgreSQL amb **SQLAlchemy 2** en mode **síncron** i el
  driver **psycopg 3** (`postgresql+psycopg://`).
- `motoclub/compartido/persistencia.py` conté:
  - `Base`, la base declarativa comuna, amb una convenció de noms per a
    claus primàries i foranes, índexs i restriccions;
  - `crear_motor()`, amb `pool_pre_ping` i `hide_parameters`;
  - `crear_fabrica_sesiones()`.
- L'arrel de composició (`motoclub/main.py`) crea el motor en arrencar
  l'aplicació i l'allibera en aturar-la. El motor no connecta fins a la
  primera consulta, així que l'API arrenca encara que PostgreSQL estigui
  aturat.
- Els models ORM de cada mòdul aniran a la seva
  `infraestructura/persistencia/`, i hereten de `Base`.
- `compartido.persistencia` **no és una part pura** de `compartido`. Està
  prohibida explícitament als contractes `dominio-puro` i
  `aplicacion-pura`.

### Migracions: Alembic, una sola cadena

- **Alembic**, configurat a `[tool.alembic]` de `backend/pyproject.toml`,
  sense `alembic.ini`.
- Les migracions són a `backend/migraciones/`, fora del paquet `motoclub`,
  en **una sola cadena lineal** per a tot el monòlit.
- `migraciones/env.py` fa de segona arrel de composició, només per a
  l'esquema:
  - llegeix la URL de la configuració, mai d'un fitxer;
  - fa servir `Base.metadata`;
  - hi s'importen els models de tots els mòduls.

  Com que és fora del paquet, import-linter no l'analitza.
- Els noms de fitxer de les migracions duen la data. L'autogenerat d'Alembic
  es pot fer servir, però cada migració es revisa a mà.

### Credencial de la base de dades

- `MOTOCLUB_BASE_DATOS_URL` és **obligatòria**, sense valor per defecte, i
  es desa com a `SecretStr`. Si falta, l'aplicació no arrenca. Així,
  producció no pot caure mai en valors de desenvolupament.
- La configuració amaga els valors d'entrada als errors de validació
  (`hide_input_in_errors`). Alembic i els tests mostren només la primera
  línia de l'error del driver. La contrasenya no apareix mai als missatges.
- En local hi ha dos fitxers d'exemple, que ja vénen coherents entre ells:
  - `.env.example` a l'arrel, per a Docker Compose (`POSTGRES_*`);
  - `backend/.env.example`, per al backend (`MOTOCLUB_*`).

  Un test comprova que coincideixen.
- El CI escriu al workflow unes credencials evidentment falses, d'un
  contenidor efímer que només existeix durant el job.

### Tests contra PostgreSQL

- Els tests que necessiten la base de dades porten la marca `postgres`.
- **En local**, si no hi ha cap URL de proves a l'entorn, aquests tests se
  salten. **Al CI**, `MOTOCLUB_EXIGIR_POSTGRES=1` converteix qualsevol salt
  en una fallada, i la sessió falla si no s'ha superat cap test `postgres`.
- Els tests llegeixen la URL de l'entorn del procés, mai del `.env`. Es
  neguen a executar-se si el nom efectiu de la base de dades no acaba en
  `_pruebas`.
- El job `backend` del CI té un servei `postgres` i aplica
  `alembic upgrade head` abans dels tests. No hi ha cap job nou.

### Decisions ajornades

Es decidiran amb la primera taula de negoci (M2) o amb el desplegament
(M6):

- esquemes de PostgreSQL per mòdul o un de sol;
- la unitat de treball i la gestió de transaccions;
- rols de base de dades amb mínim privilegi, separats per a l'API i per a
  les migracions;
- l'allotjament, les còpies de seguretat i la restauració.

## Alternatives considerades

- **Motor i `Base` a la `infraestructura` d'un mòdul:** els contractes
  d'aïllament impedeixen que els altres mòduls la importin. Caldria
  duplicar el motor, i Alembic no tindria un `MetaData` únic.
- **Motor i `Base` només a `main.py`:** cap mòdul pot importar
  `motoclub.main`, així que els models no podrien heretar de `Base`.
- **Accés asíncron (`AsyncSession`, asyncpg):** les signatures dels ports
  de repositori del `dominio` passarien a ser `async`. A més, afegeix
  complexitat (càrrega peresosa, `pytest-asyncio`, Alembic asíncron) que
  l'escala del club no necessita. psycopg 3 permet passar-hi en el futur
  sense canviar de driver.
- **psycopg2:** està en manteniment i no té sentit començar-hi.
- **Una cadena de migracions per mòdul:** obligaria a ordenar a mà les
  dependències entre mòduls.
- **Imatge Alpine:** limitacions de col·lacions amb musl.
- **Credencials del CI als *secrets* de GitHub:** no protegeixen res i els
  PR de *forks* d'un repositori públic no hi tenen accés.
- **`POSTGRES_HOST_AUTH_METHOD=trust` al CI:** el CI no provaria
  l'autenticació amb contrasenya.
- **Un sol `.env` per a Compose i el backend:** acoblaria el backend a
  l'estructura del repositori i barrejaria variables de dues eines.

## Conseqüències

- (+) Entorn local i CI amb el mateix PostgreSQL, reproduïble i fixat.
- (+) El domini i l'aplicació continuen sent Python pur. Les regles les
  comprova import-linter.
- (+) Cap credencial real al repositori ni als missatges d'error.
- (+) El CI no pot sortir en verd sense haver provat la base de dades, i
  els tests no poden esborrar dades de desenvolupament.
- (−) Cal Docker per treballar amb la base de dades en local.
- (−) El digest de la imatge s'ha d'actualitzar a mà o amb Dependabot.
- (−) La contrasenya local és a dos fitxers. `POSTGRES_PASSWORD` només
  s'aplica en crear el volum.
- (−) `migraciones/env.py` queda fora d'import-linter i s'ha de revisar a
  mà.
