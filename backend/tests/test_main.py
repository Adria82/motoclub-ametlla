"""Tests de l'arrencada de l'aplicació FastAPI."""

from importlib.metadata import version

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine

from motoclub.compartido.configuracion import Configuracion, Entorno
from motoclub.main import TITULO_API, VERSION_API, crear_aplicacion


def test_la_aplicacion_arranca_y_publica_openapi() -> None:
    cliente = TestClient(crear_aplicacion(Configuracion()))

    respuesta = cliente.get("/openapi.json")

    assert respuesta.status_code == 200
    info = respuesta.json()["info"]
    assert info["title"] == TITULO_API
    assert info["version"] == VERSION_API == version("motoclub")


def test_sin_documentacion_api_no_se_publica_openapi() -> None:
    cliente = TestClient(crear_aplicacion(Configuracion(documentacion_api=False)))

    assert cliente.get("/openapi.json").status_code == 404
    assert cliente.get("/docs").status_code == 404
    assert cliente.get("/redoc").status_code == 404


@pytest.mark.parametrize("ruta", ["/openapi.json", "/docs", "/redoc"])
def test_en_produccion_por_defecto_no_se_publica_la_documentacion(ruta: str) -> None:
    configuracion = Configuracion(entorno=Entorno.PRODUCCION)
    cliente = TestClient(crear_aplicacion(configuracion))

    assert cliente.get(ruta).status_code == 404


@pytest.mark.parametrize("ruta", ["/openapi.json", "/docs", "/redoc"])
def test_en_produccion_la_documentacion_se_puede_activar_explicitamente(
    ruta: str,
) -> None:
    configuracion = Configuracion(entorno=Entorno.PRODUCCION, documentacion_api=True)
    cliente = TestClient(crear_aplicacion(configuracion))

    assert cliente.get(ruta).status_code == 200


def test_la_instancia_app_se_importa() -> None:
    from motoclub.main import app

    assert app.title == TITULO_API


def test_el_ciclo_de_vida_crea_y_libera_el_motor_sin_conectar() -> None:
    # La URL de conftest no té servidor: l'API ha d'arrencar igualment.
    aplicacion = crear_aplicacion(Configuracion())

    with TestClient(aplicacion) as cliente:
        motor = aplicacion.state.motor
        assert isinstance(motor, Engine)
        assert motor.pool.checkedout() == 0
        assert cliente.get("/openapi.json").status_code == 200
