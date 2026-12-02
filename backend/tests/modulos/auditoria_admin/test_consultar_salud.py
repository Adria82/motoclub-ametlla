"""Tests del cas d'ús `ConsultarSalud`, amb un port fals (sense base de dades)."""

from motoclub.modulos.auditoria_admin.aplicacion.consultar_salud import (
    ConsultarSalud,
    EstadoAplicacion,
    EstadoComponente,
    EstadoSalud,
)
from tests.modulos.auditoria_admin.falsos import ComprobadorBaseDatosFalso


def test_con_la_base_de_datos_disponible_el_estado_es_correcto() -> None:
    comprobador = ComprobadorBaseDatosFalso(disponible=True)

    estado = ConsultarSalud(comprobador).ejecutar()

    assert estado == EstadoSalud(
        estado=EstadoAplicacion.CORRECTO, base_datos=EstadoComponente.CORRECTO
    )
    assert comprobador.llamadas == 1


def test_sin_base_de_datos_el_estado_es_degradado() -> None:
    comprobador = ComprobadorBaseDatosFalso(disponible=False)

    estado = ConsultarSalud(comprobador).ejecutar()

    assert estado == EstadoSalud(
        estado=EstadoAplicacion.DEGRADADO, base_datos=EstadoComponente.ERROR
    )
    assert comprobador.llamadas == 1


def test_los_valores_de_los_estados_son_los_del_contrato() -> None:
    # Són els valors que rep el frontend: canviar-los trenca el contracte HTTP.
    assert {estado.value for estado in EstadoAplicacion} == {"correcto", "degradado"}
    assert {estado.value for estado in EstadoComponente} == {"correcto", "error"}
