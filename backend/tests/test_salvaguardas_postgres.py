"""Tests de les salvaguardes dels tests `postgres` (`tests/postgres.py`).

Els tests sense marca no connecten a cap base de dades: comproven que una
URL de proves que no apunta a una base de dades `_pruebas` es rebutja abans
de connectar, que la URL validada no mostra la contrasenya, que els missatges
no mostren la URL ni la contrasenya (tampoc si l'usuari de proves no té
`CREATEDB`) i que la URL de la base de dades efímera no pot apuntar a la
compartida. El test `postgres` comprova que la base de
dades efímera es crea i s'esborra, també si el test falla.
"""

from typing import Any

import pytest
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import OperationalError, ProgrammingError

from tests import postgres
from tests.postgres import (
    PREFIJO_BASE_DATOS_EFIMERA,
    SUFIJO_BASE_DATOS_PRUEBAS,
    base_datos_efimera,
    configuracion_pruebas,
    construir_url_efimera,
    fallar_si_no_conecta,
    validar_url_pruebas,
)

CLAVE = "clave-muy-secreta"
BASE = f"postgresql+psycopg://usuario:{CLAVE}@127.0.0.1:9"


def test_acepta_una_base_de_datos_de_pruebas() -> None:
    url = f"{BASE}/motoclub_pruebas"

    assert validar_url_pruebas(url) == make_url(url)


def test_la_url_validada_no_muestra_la_contrasena() -> None:
    # És el valor del fixture `url_base_datos_pruebas`: pytest el pot escriure a
    # l'informe (argument del test, `-l`, JUnit) si el test falla.
    url = validar_url_pruebas(f"{BASE}/motoclub_pruebas")

    assert CLAVE not in repr(url)
    assert CLAVE not in str(url)
    assert CLAVE not in repr(configuracion_pruebas(url))
    assert url.password == CLAVE


@pytest.mark.parametrize(
    "url",
    [
        f"{BASE}/motoclub",
        f"{BASE}/x_pruebas?dbname=motoclub",
        f"{BASE}/x_pruebas?service=x",
        f"{BASE}/x_pruebas?options=-csearch_path%3Dmotoclub",
        f"{BASE}/",
        "no-es-una-url",
        "basededatosinexistente://u:p@h/x_pruebas",
    ],
)
def test_rechaza_urls_que_no_son_de_pruebas_sin_mostrarlas(url: str) -> None:
    with pytest.raises(pytest.fail.Exception) as error:
        validar_url_pruebas(url)

    assert CLAVE not in str(error.value)
    assert "127.0.0.1" not in str(error.value)


def test_valida_tambien_un_objeto_url() -> None:
    url = make_url(f"{BASE}/motoclub_pruebas")

    assert validar_url_pruebas(url) == url
    with pytest.raises(pytest.fail.Exception):
        validar_url_pruebas(make_url(f"{BASE}/x_pruebas?dbname=motoclub"))


def test_un_fallo_de_conexion_no_muestra_la_contrasena() -> None:
    original = Exception("connection failed: host 127.0.0.1\nDETAIL: segona línia")

    with pytest.raises(pytest.fail.Exception) as error, fallar_si_no_conecta():
        raise OperationalError(f"SELECT 1 -- {BASE}/bd", None, original)

    assert str(error.value) == (
        "No s'ha pogut connectar a PostgreSQL: connection failed: host 127.0.0.1"
    )
    assert error.value.pytrace is False
    assert error.value.__suppress_context__ is True


@pytest.mark.parametrize(
    "consulta", ["", "?dbname=motoclub_pruebas", "?database=motoclub_pruebas"]
)
def test_la_url_efimera_tiene_un_nombre_nuevo_de_pruebas(consulta: str) -> None:
    url = validar_url_pruebas(f"{BASE}/motoclub_pruebas{consulta}")

    efimera = construir_url_efimera(url)

    nombre = str(efimera.database)
    assert nombre.startswith(PREFIJO_BASE_DATOS_EFIMERA)
    assert nombre.endswith(SUFIJO_BASE_DATOS_PRUEBAS)
    assert "dbname" not in efimera.query
    assert "database" not in efimera.query
    assert efimera.password == CLAVE
    assert CLAVE not in repr(efimera)
    assert construir_url_efimera(url).database != nombre


class _ConexionSinPermisoCreatedb:
    """Connexió falsa: `CREATE DATABASE` falla com sense el permís `CREATEDB`."""

    def __enter__(self) -> "_ConexionSinPermisoCreatedb":
        return self

    def __exit__(self, *_: object) -> None:
        return None

    def execute(self, sentencia: object) -> None:
        raise ProgrammingError(
            f"{sentencia} -- {BASE}/bd",
            None,
            Exception("permission denied to create database"),
        )


def test_sin_permiso_createdb_falla_sin_mostrar_la_url(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    crear_motor_original = postgres.create_engine

    def crear_motor_sin_permiso(*args: Any, **kwargs: Any) -> Engine:
        motor = crear_motor_original(*args, **kwargs)
        monkeypatch.setattr(motor, "connect", _ConexionSinPermisoCreatedb)
        return motor

    monkeypatch.setattr(postgres, "create_engine", crear_motor_sin_permiso)
    url = validar_url_pruebas(f"{BASE}/motoclub_pruebas")

    with pytest.raises(pytest.fail.Exception) as error, base_datos_efimera(url):
        pass  # pragma: no cover - no s'hi arriba

    assert "CREATEDB" in str(error.value)
    assert "permission denied to create database" in str(error.value)
    assert CLAVE not in str(error.value)
    assert "127.0.0.1" not in str(error.value)
    assert error.value.pytrace is False
    assert error.value.__suppress_context__ is True


def _existe_base_datos(url: URL, nombre: str) -> bool:
    motor = create_engine(url)
    try:
        with fallar_si_no_conecta(), motor.connect() as conexion:
            return (
                conexion.execute(
                    text("SELECT 1 FROM pg_database WHERE datname = :nombre"),
                    {"nombre": nombre},
                ).scalar_one_or_none()
                is not None
            )
    finally:
        motor.dispose()


class _FalloProvocadoError(Exception):
    """Excepció del test per simular un test que falla."""


@pytest.mark.postgres
def test_la_base_de_datos_efimera_se_crea_y_se_borra_aunque_falle(
    url_base_datos_pruebas: URL,
) -> None:
    nombres: list[str] = []

    with (
        pytest.raises(_FalloProvocadoError),
        base_datos_efimera(url_base_datos_pruebas) as efimera,
    ):
        nombres.append(str(efimera.database))
        assert _existe_base_datos(efimera, nombres[0])
        raise _FalloProvocadoError

    assert not _existe_base_datos(url_base_datos_pruebas, nombres[0])
