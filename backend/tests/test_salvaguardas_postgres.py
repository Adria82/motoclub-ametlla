"""Tests de les salvaguardes dels tests `postgres` (`tests/postgres.py`).

No connecten a cap base de dades: comproven que una URL de proves que no
apunta a una base de dades `_pruebas` es rebutja abans de connectar, que la
URL validada no mostra la contrasenya i que els missatges no mostren la URL
ni la contrasenya.
"""

import pytest
from sqlalchemy.engine import make_url
from sqlalchemy.exc import OperationalError

from tests.postgres import (
    configuracion_pruebas,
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


def test_un_fallo_de_conexion_no_muestra_la_contrasena() -> None:
    original = Exception("connection failed: host 127.0.0.1\nDETAIL: segona línia")

    with pytest.raises(pytest.fail.Exception) as error, fallar_si_no_conecta():
        raise OperationalError(f"SELECT 1 -- {BASE}/bd", None, original)

    assert str(error.value) == (
        "No s'ha pogut connectar a PostgreSQL: connection failed: host 127.0.0.1"
    )
    assert error.value.pytrace is False
    assert error.value.__suppress_context__ is True
