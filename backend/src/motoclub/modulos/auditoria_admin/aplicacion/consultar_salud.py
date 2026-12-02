"""Cas d'ús: consultar l'estat de salut de l'aplicació.

Indica si l'aplicació està en estat correcte o degradat segons si la base
de dades respon. El resultat només conté estats, mai detalls de l'error
(versions, entorn, missatges del driver...): el detall queda al log del
servidor (OWASP API8).
"""

from dataclasses import dataclass
from enum import StrEnum

from motoclub.modulos.auditoria_admin.aplicacion.puertos import ComprobadorBaseDatos


class EstadoAplicacion(StrEnum):
    """Estat global de l'aplicació."""

    CORRECTO = "correcto"
    DEGRADADO = "degradado"


class EstadoComponente(StrEnum):
    """Estat d'un component del qual depèn l'aplicació (p. ex. la base de dades)."""

    CORRECTO = "correcto"
    ERROR = "error"


@dataclass(frozen=True)
class EstadoSalud:
    """Resultat de la consulta de salut."""

    estado: EstadoAplicacion
    base_datos: EstadoComponente


class ConsultarSalud:
    """Consulta l'estat de l'aplicació i de la base de dades.

    L'aplicació està degradada quan la base de dades no respon. No hi ha cap
    regla de negoci del club implicada: és una regla operativa, i per això
    viu a l'aplicació i no al domini.
    """

    def __init__(self, comprobador_base_datos: ComprobadorBaseDatos) -> None:
        self._comprobador_base_datos = comprobador_base_datos

    def ejecutar(self) -> EstadoSalud:
        """Retorna l'estat de salut actual."""
        if self._comprobador_base_datos.esta_disponible():
            return EstadoSalud(
                estado=EstadoAplicacion.CORRECTO,
                base_datos=EstadoComponente.CORRECTO,
            )
        return EstadoSalud(
            estado=EstadoAplicacion.DEGRADADO,
            base_datos=EstadoComponente.ERROR,
        )
