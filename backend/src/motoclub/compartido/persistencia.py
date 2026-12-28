"""Nucli de persistència compartit: base declarativa, sessions i unitat de treball.

Conté només peces tècniques de SQLAlchemy, sense lògica de negoci i sense
importar cap mòdul:

- `Base`: base declarativa comuna. Els models ORM de cada mòdul en
  hereten i viuen a `modulos/<modulo>/infraestructura/persistencia/`.
  Comparteixen una sola `MetaData`, que fa servir Alembic
  (`backend/migraciones/env.py`). Convencions (ADR-0017):

  - Cada mòdul té el seu esquema de PostgreSQL, amb el mateix nom que el
    mòdul, i els seus models el declaren (`__table_args__ = {"schema":
    "<modulo>"}`). L'esquema el crea i l'esborra la primera migració del
    mòdul. `alembic_version` queda a `public`.
  - Taules en castellà, `snake_case` i en plural, sense prefix de mòdul
    (l'esquema ja fa d'espai de noms).
  - Clau primària `id` de tipus `uuid.UUID`, generada al domini
    (`uuid.uuid4`): `id: Mapped[uuid.UUID] = mapped_column(primary_key=True)`.
    SQLAlchemy la mapeja al tipus `UUID` natiu de PostgreSQL.
  - Sense `relationship` ni claus foranes entre taules de mòduls diferents:
    es referencien per identificador. `tests/arquitectura/` comprova
    l'esquema i les claus foranes.
- `crear_filtro_esquemas`: filtre d'esquemes de l'entorn de migracions.
- `crear_motor` i `crear_fabrica_sesiones`: les crida l'arrel de composició
  (`motoclub.main`) i, si cal, l'entorn de migracions.
- `UnidadDeTrabajoSqlAlchemy`: implementació base del port
  `motoclub.compartido.unidad_de_trabajo.UnidadDeTrabajo`.

Aquest mòdul depèn de SQLAlchemy i de la configuració. **Cap capa `dominio`
ni `aplicacion` no l'ha d'importar** (contractes `dominio-puro` i
`aplicacion-pura` de `pyproject.toml`): els repositoris són ports del domini i
les seves implementacions són a la `infraestructura` de cada mòdul. El port
de la unitat de treball sí que el poden importar, perquè és pur.

`create_engine` no obre cap connexió: la primera es fa amb la primera
consulta. Per això l'API arrenca encara que PostgreSQL estigui aturat.
"""

from collections.abc import Callable, Mapping
from types import TracebackType
from typing import Self

from sqlalchemy import Engine, MetaData, create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from motoclub.compartido.configuracion import Configuracion

CONVENCION_NOMBRES: dict[str, str] = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}
"""Noms deterministes de les restriccions i els índexs.

Així les migracions generades per Alembic són estables i es poden revertir
(sense noms, PostgreSQL n'inventa i `downgrade` no els pot eliminar).
"""


class Base(DeclarativeBase):
    """Base declarativa de tots els models ORM dels mòduls."""

    metadata = MetaData(naming_convention=CONVENCION_NOMBRES)


def crear_filtro_esquemas(
    metadatos: MetaData,
) -> Callable[[str | None, str, Mapping[str, str | None]], bool]:
    """Crea el filtre `include_name` d'Alembic que només inclou els esquemes gestionats.

    Els esquemes gestionats són els de les taules de `metadatos` i l'esquema
    per defecte, que Alembic passa com a `None` i on viu `alembic_version`.
    Així, amb `include_schemas=True`, `--autogenerate` no compara (ni proposa
    esborrar) res d'esquemes aliens. Els esquemes es calculen a cada crida,
    de manera que també compten les taules registrades després de crear el
    filtre. La resta de noms (taules, columnes, índexs) no es filtren.

    Ho fa servir `backend/migraciones/env.py`; és aquí perquè es pugui provar
    sense executar les migracions.
    """

    def incluir_nombre(
        nombre: str | None, tipo: str, _padres: Mapping[str, str | None]
    ) -> bool:
        if tipo != "schema" or nombre is None:
            return True
        return any(tabla.schema == nombre for tabla in metadatos.tables.values())

    return incluir_nombre


TIEMPO_ESPERA_CONEXION_SEGUNDOS = 5
"""Temps màxim (en segons) per establir una connexió nova amb PostgreSQL.

Sense límit, libpq espera el que digui el sistema operatiu (pot ser més d'un
minut si l'host no respon) i cada petició ocupa un fil del *threadpool*
mentrestant. Amb 5 s, una base de dades caiguda es detecta ràpid (p. ex. a
`GET /api/salud`) i queda marge per a xarxes lentes. Es passa a psycopg com a
`connect_timeout` i té prioritat sobre el mateix paràmetre a la URL.

El client de salut del frontend (`TIEMPO_ESPERA_SALUD_MS` a
`frontend/src/compartido/api/salud.ts`) espera més temps que aquest; si es
canvia aquest valor, cal revisar-lo.
"""


def crear_motor(configuracion: Configuracion) -> Engine:
    """Crea el motor de SQLAlchemy a partir de la configuració.

    - `pool_pre_ping`: comprova cada connexió abans de fer-la servir, per
      recuperar-se si PostgreSQL s'ha reiniciat.
    - `hide_parameters`: els valors de les consultes no surten als errors ni
      als registres, perquè poden contenir dades personals.
    - `connect_timeout`: temps màxim per connectar
      (`TIEMPO_ESPERA_CONEXION_SEGUNDOS`).

    No connecta a la base de dades; la URL (amb la contrasenya) només es
    llegeix aquí i SQLAlchemy l'emmascara quan la mostra.
    """
    return create_engine(
        configuracion.base_datos_url.get_secret_value(),
        pool_pre_ping=True,
        hide_parameters=True,
        connect_args={"connect_timeout": TIEMPO_ESPERA_CONEXION_SEGUNDOS},
    )


def crear_fabrica_sesiones(motor: Engine) -> sessionmaker[Session]:
    """Crea la fàbrica de sessions lligada al motor.

    `expire_on_commit=False`: després de confirmar, els objectes carregats
    conserven els valors i no es tornen a llegir de la base de dades. Així el
    cas d'ús pot construir els DTO de resposta després de `confirmar()`, fins
    i tot amb la sessió ja tancada, sense càrregues peresoses inesperades.
    A canvi, un objecte confirmat no reflecteix els canvis que hi faci una
    altra transacció posterior; cada unitat de treball torna a llegir el que
    necessita.

    La transacció la controla el cas d'ús amb una unitat de treball
    (`UnidadDeTrabajoSqlAlchemy`), no aquesta fàbrica.
    """
    return sessionmaker(bind=motor, expire_on_commit=False)


class UnidadDeTrabajoSqlAlchemy:
    """Unitat de treball sobre una sessió de SQLAlchemy.

    Implementa el port `motoclub.compartido.unidad_de_trabajo.UnidadDeTrabajo`:

    - `__enter__` obre una sessió nova amb la fàbrica rebuda i crida el
      ganxo `_al_abrir`.
    - `confirmar()` fa `commit` de la sessió.
    - `__exit__` tanca la sessió (també si hi ha una excepció, que es
      propaga). `Session.close()` treu primer els objectes de la sessió
      (`expunge_all`) i després desfà la transacció que quedi oberta: el que
      no s'hagi confirmat no es desa, i els objectes ja confirmats conserven
      els valors fora del bloc encara que després de `confirmar()` s'hagi
      tornat a llegir (un `rollback()` explícit els caducaria i accedir-hi
      fora del bloc llançaria `DetachedInstanceError`).

    **Ganxo per als repositoris.** La unitat de treball de cada mòdul (a la
    seva `infraestructura`) n'hereta, implementa el port del seu `aplicacion`
    i sobreescriu `_al_abrir` per crear-hi els repositoris amb la sessió:

    ```python
    class UnidadDeTrabajoPatrimonioSqlAlchemy(UnidadDeTrabajoSqlAlchemy):
        fuentes: RepositorioFuentes

        def _al_abrir(self, sesion: Session) -> None:
            self.fuentes = RepositorioFuentesSqlAlchemy(sesion)
    ```

    **No és reentrant:** obrir-la quan ja està oberta llança `RuntimeError`.
    Després de sortir-ne es pot tornar a obrir (amb una sessió nova). Els
    repositoris d'una unitat de treball tancada no s'han de fer servir.
    """

    def __init__(self, fabrica_sesiones: Callable[[], Session]) -> None:
        self._fabrica_sesiones = fabrica_sesiones
        self._sesion: Session | None = None

    @property
    def sesion(self) -> Session:
        """Sessió oberta; llança `RuntimeError` fora del bloc `with`."""
        if self._sesion is None:
            raise RuntimeError("La unitat de treball no està oberta.")
        return self._sesion

    def _al_abrir(self, sesion: Session) -> None:
        """Ganxo: les subclasses hi creen els repositoris amb `sesion`."""

    def __enter__(self) -> Self:
        """Obre una sessió nova i prepara els repositoris."""
        if self._sesion is not None:
            raise RuntimeError("La unitat de treball ja està oberta: no és reentrant.")
        sesion = self._fabrica_sesiones()
        self._sesion = sesion
        try:
            self._al_abrir(sesion)
        except BaseException:
            self._sesion = None
            sesion.close()
            raise
        return self

    def confirmar(self) -> None:
        """Confirma (`commit`) els canvis fets fins ara."""
        self.sesion.commit()

    def __exit__(
        self,
        tipo: type[BaseException] | None,
        valor: BaseException | None,
        traza: TracebackType | None,
    ) -> None:
        """Tanca la sessió, cosa que desfà el que no s'hagi confirmat.

        No crida `rollback()`: `close()` desfà la transacció després de treure
        els objectes de la sessió, sense caducar-los (vegeu el docstring de
        la classe). La unitat de treball queda tancada encara que `close()`
        falli. Retorna `None`: si hi ha hagut una excepció, es propaga.
        """
        sesion = self.sesion
        self._sesion = None
        sesion.close()
