"""Tests del nucli de persistència (`motoclub.compartido.persistencia`).

Els tests sense marca no connecten a cap base de dades: comproven com es
construeixen el motor i la fàbrica de sessions. El test `postgres` fa una
consulta real a la base de dades de proves (vegeu `tests/conftest.py` i
`tests/postgres.py`).
"""

from collections.abc import Iterator
from unittest.mock import patch

import pytest
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session

from motoclub.compartido.configuracion import Configuracion
from motoclub.compartido.persistencia import (
    CONVENCION_NOMBRES,
    TIEMPO_ESPERA_CONEXION_SEGUNDOS,
    Base,
    crear_fabrica_sesiones,
    crear_motor,
)
from tests.postgres import configuracion_pruebas, fallar_si_no_conecta

URL_SIN_SERVIDOR = "postgresql+psycopg://usuario:clave-muy-secreta@127.0.0.1:9/bd"


@pytest.fixture
def motor() -> Iterator[Engine]:
    motor = crear_motor(Configuracion(base_datos_url=URL_SIN_SERVIDOR))
    yield motor
    motor.dispose()


def test_crear_motor_aplica_los_parametros_esperados(motor: Engine) -> None:
    assert motor.url.drivername == "postgresql+psycopg"
    assert motor.url.database == "bd"
    assert motor.hide_parameters is True
    assert not motor.echo


def test_crear_motor_activa_pool_pre_ping() -> None:
    with patch(
        "motoclub.compartido.persistencia.create_engine", wraps=create_engine
    ) as crear:
        crear_motor(Configuracion(base_datos_url=URL_SIN_SERVIDOR)).dispose()

    crear.assert_called_once()
    assert crear.call_args.kwargs["pool_pre_ping"] is True
    assert crear.call_args.kwargs["hide_parameters"] is True
    assert crear.call_args.kwargs["connect_args"] == {
        "connect_timeout": TIEMPO_ESPERA_CONEXION_SEGUNDOS
    }


def test_el_tiempo_de_espera_de_conexion_es_corto() -> None:
    # Una base de dades caiguda s'ha de detectar ràpid (p. ex. a /api/salud)
    # sense ocupar fils del threadpool durant minuts.
    assert 1 <= TIEMPO_ESPERA_CONEXION_SEGUNDOS <= 10


def test_el_motor_no_muestra_la_contrasena(motor: Engine) -> None:
    assert "clave-muy-secreta" not in repr(motor)
    assert "clave-muy-secreta" not in str(motor.url)


def test_la_fabrica_de_sesiones_usa_el_motor(motor: Engine) -> None:
    fabrica = crear_fabrica_sesiones(motor)

    with fabrica() as sesion:
        assert isinstance(sesion, Session)
        assert sesion.get_bind() is motor


def test_la_fabrica_de_sesiones_no_caduca_los_objetos_al_confirmar(
    motor: Engine,
) -> None:
    # Els casos d'ús construeixen els DTO després de `confirmar()`.
    with crear_fabrica_sesiones(motor)() as sesion:
        assert sesion.expire_on_commit is False


def test_la_base_declarativa_usa_la_convencion_de_nombres() -> None:
    convencion = Base.metadata.naming_convention

    assert {clave: convencion[clave] for clave in CONVENCION_NOMBRES} == (
        CONVENCION_NOMBRES
    )


@pytest.mark.postgres
def test_consulta_real_a_postgresql(url_base_datos_pruebas: URL) -> None:
    motor = crear_motor(configuracion_pruebas(url_base_datos_pruebas))
    try:
        with fallar_si_no_conecta(), motor.connect() as conexion:
            assert conexion.execute(text("SELECT 1")).scalar_one() == 1
    finally:
        motor.dispose()
