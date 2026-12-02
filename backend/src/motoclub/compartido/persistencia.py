"""Nucli de persistència compartit: base declarativa, motor i sessions.

Conté només peces tècniques de SQLAlchemy, sense lògica de negoci i sense
importar cap mòdul:

- `Base`: base declarativa comuna. Els models ORM de cada mòdul en
  hereten i viuen a `modulos/<modulo>/infraestructura/persistencia/`.
  Comparteixen una sola `MetaData`, que fa servir Alembic
  (`backend/migraciones/env.py`).
- `crear_motor` i `crear_fabrica_sesiones`: les crida l'arrel de composició
  (`motoclub.main`) i, si cal, l'entorn de migracions.

Aquest mòdul depèn de SQLAlchemy i de la configuració. **Cap capa `dominio`
ni `aplicacion` no l'ha d'importar** (contractes `dominio-puro` i
`aplicacion-pura` de `pyproject.toml`): els repositoris són ports del domini i
les seves implementacions són a la `infraestructura` de cada mòdul.

`create_engine` no obre cap connexió: la primera es fa amb la primera
consulta. Per això l'API arrenca encara que PostgreSQL estigui aturat.
"""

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


def crear_motor(configuracion: Configuracion) -> Engine:
    """Crea el motor de SQLAlchemy a partir de la configuració.

    - `pool_pre_ping`: comprova cada connexió abans de fer-la servir, per
      recuperar-se si PostgreSQL s'ha reiniciat.
    - `hide_parameters`: els valors de les consultes no surten als errors ni
      als registres, perquè poden contenir dades personals.

    No connecta a la base de dades; la URL (amb la contrasenya) només es
    llegeix aquí i SQLAlchemy l'emmascara quan la mostra.
    """
    return create_engine(
        configuracion.base_datos_url.get_secret_value(),
        pool_pre_ping=True,
        hide_parameters=True,
    )


def crear_fabrica_sesiones(motor: Engine) -> sessionmaker[Session]:
    """Crea la fàbrica de sessions lligada al motor.

    Fa servir les opcions per defecte de SQLAlchemy: la gestió de
    transaccions (unitat de treball) encara no està decidida.
    """
    return sessionmaker(bind=motor)
