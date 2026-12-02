"""Adaptador del port `ComprobadorBaseDatos` amb SQLAlchemy.

Fa `SELECT 1` amb el motor compartit. Si la base de dades no respon, retorna
`False` i registra al log del servidor només el tipus d'excepció i la primera
línia del missatge del driver. Mai la URL ni la contrasenya: libpq no les
inclou als missatges, i el motor té `hide_parameters`.
"""

import logging

from sqlalchemy import Engine, text
from sqlalchemy.exc import DBAPIError, SQLAlchemyError

registro = logging.getLogger(__name__)

CONSULTA_COMPROBACION = text("SELECT 1")


class ComprobadorBaseDatosSqlAlchemy:
    """Comprova la disponibilitat de PostgreSQL amb una consulta mínima.

    Implementa `aplicacion.puertos.ComprobadorBaseDatos`. El temps màxim
    d'espera de la connexió el fixa el motor (`crear_motor`).
    """

    def __init__(self, motor: Engine) -> None:
        self._motor = motor

    def esta_disponible(self) -> bool:
        """Retorna `True` si PostgreSQL respon; `False` si no, sense llançar res.

        Captura els errors de SQLAlchemy (que embolcallen els del driver) i
        els `OSError` (errors de xarxa que poguessin arribar sense embolcallar).
        Qualsevol altra excepció és un error de programació i no s'amaga.
        """
        try:
            with self._motor.connect() as conexion:
                conexion.execute(CONSULTA_COMPROBACION).scalar_one()
        except (SQLAlchemyError, OSError) as error:
            registro.warning(
                "La base de dades no respon: %s: %s",
                type(error).__name__,
                _primera_linea(error),
            )
            return False
        return True


def _primera_linea(error: BaseException) -> str:
    """Retorna la primera línia del missatge del driver, o de l'error si no n'hi ha.

    De `DBAPIError` es fa servir l'excepció original del driver (`orig`), que
    no inclou la consulta ni els paràmetres.
    """
    origen = error.orig if isinstance(error, DBAPIError) and error.orig else error
    texto = str(origen).strip()
    return texto.splitlines()[0] if texto else "motiu desconegut"
