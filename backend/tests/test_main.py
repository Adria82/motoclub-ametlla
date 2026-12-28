"""Tests de l'arrencada de l'aplicació FastAPI."""

from importlib.metadata import version

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine
from sqlalchemy.engine import URL, make_url
from sqlalchemy.orm import sessionmaker

from motoclub.compartido.configuracion import Configuracion, Entorno
from motoclub.main import PREFIJO_API, TITULO_API, VERSION_API, crear_aplicacion
from tests.postgres import URL_BASE_DATOS_FICTICIA, configuracion_pruebas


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


def test_el_ciclo_de_vida_crea_el_motor_y_las_sesiones_sin_conectar() -> None:
    # La URL de conftest no té servidor: l'API ha d'arrencar igualment.
    aplicacion = crear_aplicacion(Configuracion())

    with TestClient(aplicacion) as cliente:
        motor = aplicacion.state.motor
        assert isinstance(motor, Engine)
        assert motor.pool.checkedout() == 0
        fabrica = aplicacion.state.fabrica_sesiones
        assert isinstance(fabrica, sessionmaker)
        with fabrica() as sesion:
            assert sesion.get_bind() is motor
            assert sesion.expire_on_commit is False
        assert cliente.get("/openapi.json").status_code == 200


def test_la_ruta_de_salud_es_api_salud() -> None:
    # FastAPI registra els routers inclosos de manera diferida: les rutes es
    # comproven amb l'esquema OpenAPI i amb peticions que no consulten la BD.
    aplicacion = crear_aplicacion(Configuracion())
    cliente = TestClient(aplicacion)

    assert PREFIJO_API == "/api"
    assert set(aplicacion.openapi()["paths"]["/api/salud"]) == {"get"}
    assert cliente.post("/api/salud").status_code == 405
    assert cliente.get("/salud").status_code == 404


def test_salud_sin_base_de_datos_responde_503_sin_detalles_internos() -> None:
    # La URL de conftest apunta a 127.0.0.1:9, on no hi ha cap servidor.
    url = make_url(URL_BASE_DATOS_FICTICIA)

    with TestClient(crear_aplicacion(Configuracion())) as cliente:
        respuesta = cliente.get("/api/salud")

    assert respuesta.status_code == 503
    assert respuesta.json() == {"estado": "degradado", "base_datos": "error"}
    for detalle in (url.password, url.username, url.database, str(url.port)):
        assert detalle is not None
        assert detalle not in respuesta.text
    assert "Error" not in respuesta.text


@pytest.mark.postgres
def test_salud_con_postgresql_responde_200(url_base_datos_pruebas: URL) -> None:
    aplicacion = crear_aplicacion(configuracion_pruebas(url_base_datos_pruebas))

    with TestClient(aplicacion) as cliente:
        respuesta = cliente.get("/api/salud")

    assert respuesta.status_code == 200
    assert respuesta.json() == {"estado": "correcto", "base_datos": "correcto"}
