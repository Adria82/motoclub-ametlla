"""Utilitats dels tests amb PostgreSQL (marca `postgres`).

Els tests les importen d'aquí; `conftest.py` només conté els hooks i els
fixtures (vegeu-ne el docstring per al funcionament general).

**La contrasenya no surt mai als informes.** La URL de proves circula com a
`sqlalchemy.engine.URL`, que emmascara la contrasenya (`***`) a `repr()` i a
`str()`: pytest la pot mostrar com a argument o variable local d'un test
(consola, `-l`, JUnit) sense filtrar-la. Només es converteix a text amb la
contrasenya dins de les funcions d'aquest mòdul, al punt exacte on cal
(`configuracion_pruebas`, `exportar_url_pruebas`), sense desar-la en cap
variable local.
"""

from collections.abc import Iterator
from contextlib import contextmanager

import pytest
from sqlalchemy import create_engine
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError, OperationalError

from motoclub.compartido.configuracion import Configuracion

VARIABLE_URL = "MOTOCLUB_BASE_DATOS_URL"
VARIABLE_EXIGIR = "MOTOCLUB_EXIGIR_POSTGRES"
SUFIJO_BASE_DATOS_PRUEBAS = "_pruebas"
MARCA_POSTGRES = "postgres"
PARAMETROS_PROHIBIDOS = ("service", "options")
"""Paràmetres de libpq que poden canviar la base de dades o l'esquema efectius."""

URL_BASE_DATOS_FICTICIA = (
    "postgresql+psycopg://usuario_ficticio:clave_ficticia@127.0.0.1:9/bd_ficticia"
)
"""URL vàlida però sense servidor (port 9, `discard`). Mai no s'hi connecta."""


def validar_url_pruebas(url: str) -> URL:
    """Retorna `url` analitzada si és segura per als tests; si no, fa fallar el test.

    Calcula el nom de la base de dades com el calcularà el driver, sense
    connectar, de manera que `?dbname=` no pot esquivar la comprovació. Els
    missatges mai no inclouen la URL; com a molt, el nom de la base de dades.
    Retorna un `URL`, que no mostra la contrasenya a `repr()` ni a `str()`.
    """
    try:
        url_analizada = make_url(url)
        motor = create_engine(url_analizada)
        try:
            _, parametros = motor.dialect.create_connect_args(motor.url)
        finally:
            motor.dispose()
    except (ArgumentError, ImportError):
        # `from None`: l'excepció original (amb la URL) no s'encadena.
        raise pytest.fail.Exception(
            f"{VARIABLE_URL} no és una URL de base de dades vàlida.", pytrace=False
        ) from None
    prohibidos = [
        clave
        for clave in PARAMETROS_PROHIBIDOS
        if clave in url_analizada.query or clave in parametros
    ]
    if prohibidos:
        pytest.fail(
            f"Per seguretat, als tests {VARIABLE_URL} no pot portar els "
            f"paràmetres {', '.join(prohibidos)}.",
            pytrace=False,
        )
    nombre = str(parametros.get("dbname") or parametros.get("database") or "")
    if not nombre.endswith(SUFIJO_BASE_DATOS_PRUEBAS):
        pytest.fail(
            f"Per seguretat, els tests només fan servir bases de dades acabades en "
            f"`{SUFIJO_BASE_DATOS_PRUEBAS}` (la de {VARIABLE_URL} és `{nombre}`).",
            pytrace=False,
        )
    return url_analizada


def configuracion_pruebas(url: URL) -> Configuracion:
    """Construeix la `Configuracion` de l'aplicació amb la URL de proves.

    `Configuracion` la desa com a `SecretStr`, que tampoc no la mostra.
    """
    return Configuracion(base_datos_url=url.render_as_string(hide_password=False))


def exportar_url_pruebas(monkeypatch: pytest.MonkeyPatch, url: URL) -> None:
    """Posa la URL de proves a `MOTOCLUB_BASE_DATOS_URL` durant el test.

    Per al codi que llegeix la configuració de l'entorn (p. ex. `env.py`
    d'Alembic). `monkeypatch` restaura el valor anterior en acabar.
    """
    monkeypatch.setenv(VARIABLE_URL, url.render_as_string(hide_password=False))


@contextmanager
def fallar_si_no_conecta() -> Iterator[None]:
    """Converteix una fallada de connexió en una fallada de test sense traceback.

    Només es mostra la primera línia del missatge del driver (psycopg indica
    l'host, el port i l'usuari, però mai la contrasenya). Ni el traceback ni
    l'informe JUnit no inclouen la URL.
    """
    try:
        yield
    except OperationalError as error:
        texto = str(error.orig).strip() if error.orig else ""
        motivo = texto.splitlines()[0] if texto else "motiu desconegut"
        # `from None`: l'excepció original no s'encadena a l'informe.
        raise pytest.fail.Exception(
            f"No s'ha pogut connectar a PostgreSQL: {motivo}", pytrace=False
        ) from None
