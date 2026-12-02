"""Dobles de prova dels ports del mòdul `auditoria_admin`."""

from dataclasses import dataclass


@dataclass
class ComprobadorBaseDatosFalso:
    """Implementa `ComprobadorBaseDatos` amb una resposta fixa, sense base de dades."""

    disponible: bool
    llamadas: int = 0

    def esta_disponible(self) -> bool:
        self.llamadas += 1
        return self.disponible
