"""Tests de l'adaptador `ComprobadorBaseDatosSqlAlchemy`.

El test sense marca fa servir un servidor inexistent (`127.0.0.1`, port 9,
tancat): no necessita cap base de dades. El test `postgres` consulta la base
de dades de proves (vegeu `tests/conftest.py` i `tests/postgres.py`).
"""

import logging
from collections.abc import Iterator

import pytest
from sqlalchemy import Engine
from sqlalchemy.engine import URL

from motoclub.compartido.configuracion import Configuracion
from motoclub.compartido.persistencia import crear_motor
from motoclub.modulos.auditoria_admin.infraestructura.persistencia import salud
from motoclub.modulos.auditoria_admin.infraestructura.persistencia.salud import (
    ComprobadorBaseDatosSqlAlchemy,
)
from tests.postgres import configuracion_pruebas

CLAVE = "clave-muy-secreta"
URL_SIN_SERVIDOR = f"postgresql+psycopg://usuario:{CLAVE}@127.0.0.1:9/bd"


@pytest.fixture
def motor_sin_servidor() -> Iterator[Engine]:
    motor = crear_motor(Configuracion(base_datos_url=URL_SIN_SERVIDOR))
    yield motor
    motor.dispose()


def test_sin_servidor_devuelve_false_sin_excepcion_ni_secretos(
    motor_sin_servidor: Engine, caplog: pytest.LogCaptureFixture
) -> None:
    with caplog.at_level(logging.WARNING, logger=salud.__name__):
        disponible = ComprobadorBaseDatosSqlAlchemy(
            motor_sin_servidor
        ).esta_disponible()

    assert disponible is False
    registros = [r for r in caplog.records if r.name == salud.__name__]
    assert len(registros) == 1
    mensaje = registros[0].getMessage()
    assert mensaje.startswith("La base de dades no respon: OperationalError: ")
    assert "\n" not in mensaje
    assert CLAVE not in caplog.text
    assert "usuario:" not in caplog.text
    assert registros[0].exc_info is None


@pytest.mark.postgres
def test_con_postgresql_devuelve_true(url_base_datos_pruebas: URL) -> None:
    motor = crear_motor(configuracion_pruebas(url_base_datos_pruebas))
    try:
        assert ComprobadorBaseDatosSqlAlchemy(motor).esta_disponible() is True
    finally:
        motor.dispose()
