"""Ports de serveis externs del mòdul `auditoria_admin`.

Els defineix l'aplicació, que és qui els necessita, i els implementen els
adaptadors d'`infraestructura` (ADR-0009). Són Python pur: `typing.Protocol`.
"""

from typing import Protocol


class ComprobadorBaseDatos(Protocol):
    """Comprova si la base de dades respon.

    L'adaptador no ha de llançar cap excepció quan la base de dades falla:
    retorna `False` i registra el motiu al seu log, sense secrets.
    """

    def esta_disponible(self) -> bool:
        """Retorna `True` si la base de dades respon a una consulta mínima."""
        ...
