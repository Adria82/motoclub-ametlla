"""Tests del router de salut amb un adaptador fals (sense base de dades).

Segueixen el patró de routers de `motoclub.main`: el router es crea amb una
dependència que retorna el cas d'ús amb el port fals, sense
`dependency_overrides`. L'aplicació de prova no fa servir cap prefix: el
`/api` el posa l'arrel de composició (vegeu `tests/test_main.py`).
"""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from motoclub.modulos.auditoria_admin.aplicacion.consultar_salud import (
    ConsultarSalud,
)
from motoclub.modulos.auditoria_admin.infraestructura.http.salud import (
    RUTA_SALUD,
    crear_router_salud,
)
from tests.modulos.auditoria_admin.falsos import ComprobadorBaseDatosFalso


def _cliente(disponible: bool) -> TestClient:
    def obtener_consultar_salud() -> ConsultarSalud:
        return ConsultarSalud(ComprobadorBaseDatosFalso(disponible=disponible))

    aplicacion = FastAPI()
    aplicacion.include_router(crear_router_salud(obtener_consultar_salud))
    return TestClient(aplicacion)


def test_con_base_de_datos_responde_200_con_el_cuerpo_exacto() -> None:
    respuesta = _cliente(disponible=True).get(RUTA_SALUD)

    assert respuesta.status_code == 200
    assert respuesta.json() == {"estado": "correcto", "base_datos": "correcto"}


def test_sin_base_de_datos_responde_503_con_el_cuerpo_exacto() -> None:
    respuesta = _cliente(disponible=False).get(RUTA_SALUD)

    assert respuesta.status_code == 503
    assert respuesta.json() == {"estado": "degradado", "base_datos": "error"}


@pytest.mark.parametrize(
    ("disponible", "codigo"), [(True, 200), (False, 503)], ids=["200", "503"]
)
def test_la_respuesta_no_se_guarda_en_cache(disponible: bool, codigo: int) -> None:
    respuesta = _cliente(disponible=disponible).get(RUTA_SALUD)

    assert respuesta.status_code == codigo
    assert respuesta.headers["Cache-Control"] == "no-store"
    assert "Retry-After" not in respuesta.headers


@pytest.mark.parametrize("metodo", ["post", "put", "patch", "delete"])
def test_solo_admite_get(metodo: str) -> None:
    respuesta = getattr(_cliente(disponible=True), metodo)(RUTA_SALUD)

    assert respuesta.status_code == 405


def test_el_openapi_documenta_200_y_503_con_el_mismo_esquema() -> None:
    esquema = _cliente(disponible=True).get("/openapi.json").json()

    respuestas = esquema["paths"][RUTA_SALUD]["get"]["responses"]
    assert set(respuestas) == {"200", "503"}
    referencias = {
        respuestas[codigo]["content"]["application/json"]["schema"]["$ref"]
        for codigo in ("200", "503")
    }
    assert referencias == {"#/components/schemas/EsquemaSalud"}
    propiedades = esquema["components"]["schemas"]["EsquemaSalud"]["properties"]
    assert set(propiedades) == {"estado", "base_datos"}
