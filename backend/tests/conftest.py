"""Fixtures i hooks compartits dels tests.

Les constants i les utilitats dels tests amb PostgreSQL són a
`tests/postgres.py`; els tests les importen d'allà, mai d'aquest fitxer.

**Aïllament de l'entorn.** Cada test s'executa sense les variables
`MOTOCLUB_*` reals ni el `.env` local, amb una URL de base de dades fictícia
(`URL_BASE_DATOS_FICTICIA`): la configuració l'exigeix, però crear el motor
no connecta i cap test sense la marca `postgres` no fa consultes.

**Tests amb PostgreSQL (marca `postgres`).** Obtenen la URL de la mateixa
variable que l'aplicació, `MOTOCLUB_BASE_DATOS_URL`, però **només de l'entorn
del procés** (mai del `.env`, que apunta a la base de dades de
desenvolupament). Es llegeix a `pytest_configure`, abans de l'aïllament.

- Sense la variable, fan skip (desenvolupament sense Docker).
- Si el nom efectiu de la base de dades (el que farà servir el driver, també
  si la URL porta `?dbname=`) no acaba en `_pruebas`, o si la URL porta
  `service` o `options`, fallen sense connectar: així mai no poden esborrar
  dades de desenvolupament.
- Amb `MOTOCLUB_EXIGIR_POSTGRES=1` (CI), qualsevol skip d'aquests tests es
  converteix en fallada, i la sessió falla si no se n'ha superat cap.
- El fixture `url_base_datos_pruebas` retorna un `sqlalchemy.engine.URL`, que
  no mostra la contrasenya si pytest l'escriu a l'informe.
- Si no es poden connectar, fallen amb el motiu del driver i sense traceback,
  perquè la URL (amb la contrasenya) no surti a l'informe
  (`fallar_si_no_conecta`).
- Aïllament entre tests (ADR-0017): els tests amb dades fan servir
  `fabrica_sesiones_pruebas` (transacció externa que es desfà en acabar) i
  els que no poden anar dins d'una transacció, com les migracions,
  `url_base_datos_efimera` (base de dades nova per a cada test). Cap test no
  ha de deixar canvis a la base de dades de proves compartida.
"""

import os
from collections.abc import Generator, Iterator
from pathlib import Path

import pytest
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session, sessionmaker

from motoclub.compartido.configuracion import obtener_configuracion
from tests.postgres import (
    MARCA_POSTGRES,
    URL_BASE_DATOS_FICTICIA,
    VARIABLE_EXIGIR,
    VARIABLE_URL,
    base_datos_efimera,
    transaccion_de_prueba,
    validar_url_pruebas,
)

# Es llegeixen a `pytest_configure`, abans que res modifiqui l'entorn.
_URL_PRUEBAS: str | None = None
_EXIGIR_POSTGRES: bool = False

# Tests `postgres` superats durant la sessió (vegeu `pytest_sessionfinish`).
_postgres_superados: list[str] = []


def pytest_configure(config: pytest.Config) -> None:
    """Captura la configuració de PostgreSQL de proves i aïlla l'entorn.

    `motoclub.main` crea `app` en importar-se (durant la recol·lecció, abans
    dels fixtures): la configuració ha de ser vàlida sense dependre de l'entorn
    ni del `.env` del desenvolupador. Aquest hook s'executa abans de la
    recol·lecció.
    """
    global _URL_PRUEBAS, _EXIGIR_POSTGRES
    _URL_PRUEBAS = os.environ.get(VARIABLE_URL) or None
    _EXIGIR_POSTGRES = os.environ.get(VARIABLE_EXIGIR) == "1"
    os.environ[VARIABLE_URL] = URL_BASE_DATOS_FICTICIA


@pytest.fixture(autouse=True)
def entorno_aislado(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Iterator[None]:
    """Aïlla cada test de les variables `MOTOCLUB_*` i del `.env` local."""
    for variable in list(os.environ):
        if variable.startswith("MOTOCLUB_"):
            monkeypatch.delenv(variable, raising=False)
    monkeypatch.setenv(VARIABLE_URL, URL_BASE_DATOS_FICTICIA)
    monkeypatch.chdir(tmp_path)
    obtener_configuracion.cache_clear()
    yield
    obtener_configuracion.cache_clear()


@pytest.fixture
def url_base_datos_pruebas(request: pytest.FixtureRequest) -> URL:
    """URL de la base de dades de proves, validada (vegeu el docstring del mòdul).

    És un `URL` de SQLAlchemy: la contrasenya no surt a `repr()` ni a `str()`.
    Per passar-la a l'aplicació, feu servir `configuracion_pruebas` o
    `exportar_url_pruebas` (`tests/postgres.py`). Els missatges mai no inclouen
    la URL; com a molt, el nom de la base de dades.
    """
    if request.node.get_closest_marker(MARCA_POSTGRES) is None:
        pytest.fail(
            "Els tests que fan servir la base de dades necessiten la marca "
            f"`{MARCA_POSTGRES}`."
        )
    if _URL_PRUEBAS is None:
        pytest.skip(f"Sense {VARIABLE_URL} a l'entorn: no hi ha PostgreSQL de proves.")
    return validar_url_pruebas(_URL_PRUEBAS)


@pytest.fixture
def fabrica_sesiones_pruebas(
    url_base_datos_pruebas: URL,
) -> Iterator[sessionmaker[Session]]:
    """Fàbrica de sessions dins d'una transacció que es desfà en acabar el test.

    Vegeu `transaccion_de_prueba` (`tests/postgres.py`): els `commit` (p. ex.
    els de `UnidadDeTrabajoSqlAlchemy`) només alliberen `SAVEPOINT`s.
    """
    with transaccion_de_prueba(url_base_datos_pruebas) as fabrica:
        yield fabrica


@pytest.fixture
def url_base_datos_efimera(url_base_datos_pruebas: URL) -> Iterator[URL]:
    """URL d'una base de dades buida creada per al test i esborrada en acabar.

    Vegeu `base_datos_efimera` (`tests/postgres.py`). Té el mateix tractament
    que `url_base_datos_pruebas`: és un `URL` i acaba en `_pruebas`.
    """
    with base_datos_efimera(url_base_datos_pruebas) as url:
        yield url


@pytest.hookimpl(wrapper=True)
def pytest_runtest_makereport(
    item: pytest.Item, call: pytest.CallInfo[None]
) -> Generator[None, pytest.TestReport, pytest.TestReport]:
    """Tracta els informes dels tests `postgres`.

    - Amb `MOTOCLUB_EXIGIR_POSTGRES=1`, un test `postgres` omès és una
      fallada. Cobreix qualsevol origen del skip (fixture, `pytest.skip`,
      marques `skip`/`skipif`) i qualsevol fase (preparació, execució o
      neteja).
    - Compta els tests `postgres` superats (vegeu `pytest_sessionfinish`).
    """
    informe = yield
    es_postgres = item.get_closest_marker(MARCA_POSTGRES) is not None
    if (
        _EXIGIR_POSTGRES
        and es_postgres
        and informe.skipped
        and not hasattr(informe, "wasxfail")
    ):
        motivo = informe.longrepr[2] if isinstance(informe.longrepr, tuple) else ""
        informe.outcome = "failed"
        informe.longrepr = (
            f"{VARIABLE_EXIGIR}=1: els tests `{MARCA_POSTGRES}` no es poden ometre. "
            f"Motiu de l'omissió: {motivo}"
        )
    if es_postgres and informe.when == "call" and informe.passed:
        _postgres_superados.append(item.nodeid)
    return informe


def pytest_sessionfinish(session: pytest.Session, exitstatus: int) -> None:
    """Amb `MOTOCLUB_EXIGIR_POSTGRES=1`, falla si no s'ha superat cap test `postgres`.

    Evita que el CI quedi en verd sense haver provat mai PostgreSQL (p. ex.
    amb `-m "not postgres"` o si una reorganització deixa de recollir-los).
    """
    if (
        _EXIGIR_POSTGRES
        and exitstatus == pytest.ExitCode.OK
        and not _postgres_superados
    ):
        session.config.get_terminal_writer().line(
            f"{VARIABLE_EXIGIR}=1 però no s'ha superat cap test `{MARCA_POSTGRES}`.",
            red=True,
        )
        session.exitstatus = pytest.ExitCode.TESTS_FAILED
