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

**Aïllament entre tests** (ADR-0017):

- `transaccion_de_prueba`: els tests amb dades treballen dins d'una
  transacció externa sobre la base de dades de proves compartida que es desfà
  en acabar. Les sessions s'hi uneixen amb `SAVEPOINT`
  (`join_transaction_mode="create_savepoint"`), de manera que el codi que
  confirma (p. ex. `UnidadDeTrabajoSqlAlchemy.confirmar()`) tampoc no deixa
  res. També es desfà el DDL (p. ex. `create_all`): a PostgreSQL és
  transaccional.
- `base_datos_efimera`: els tests que no poden anar dins d'una transacció (p.
  ex. les migracions, que fan `downgrade base`) treballen en una base de
  dades nova, creada i esborrada per a cada test, amb un nom aleatori que
  també acaba en `_pruebas`. Cal que l'usuari de proves pugui crear bases de
  dades (`CREATEDB`); al CI i amb Docker Compose és superusuari.
"""

import secrets
from collections.abc import Iterator
from contextlib import contextmanager

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError, OperationalError, ProgrammingError
from sqlalchemy.orm import Session, sessionmaker

from motoclub.compartido.configuracion import Configuracion
from motoclub.compartido.persistencia import crear_fabrica_sesiones, crear_motor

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

PREFIJO_BASE_DATOS_EFIMERA = "motoclub_efimera_"
"""Prefix de les bases de dades efímeres (`base_datos_efimera`).

Si un procés s'interromp abans d'esborrar-ne una, el prefix permet
identificar-la i esborrar-la a mà.
"""


def _nombre_efectivo(url: URL) -> tuple[str, dict[str, object]]:
    """Retorna el nom de la base de dades i els paràmetres que farà servir el driver.

    No connecta: fa servir el mateix càlcul que el dialecte de SQLAlchemy, de
    manera que `?dbname=` també es té en compte.
    """
    motor = create_engine(url)
    try:
        _, parametros = motor.dialect.create_connect_args(motor.url)
    finally:
        motor.dispose()
    nombre = str(parametros.get("dbname") or parametros.get("database") or "")
    return nombre, parametros


def validar_url_pruebas(url: str | URL) -> URL:
    """Retorna `url` analitzada si és segura per als tests; si no, fa fallar el test.

    Accepta el text de la URL (p. ex. de l'entorn) o un `URL` ja construït,
    que no cal convertir a text amb la contrasenya. Calcula el nom de la base
    de dades com el calcularà el driver, sense connectar, de manera que
    `?dbname=` no pot esquivar la comprovació. Els missatges mai no inclouen
    la URL; com a molt, el nom de la base de dades. Retorna un `URL`, que no
    mostra la contrasenya a `repr()` ni a `str()`.
    """
    try:
        url_analizada = make_url(url) if isinstance(url, str) else url
        nombre, parametros = _nombre_efectivo(url_analizada)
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


def construir_url_efimera(url: URL) -> URL:
    """Retorna la URL d'una base de dades nova, de nom aleatori, al servidor de `url`.

    `url` ha de ser una URL de proves ja validada. El nom és
    `motoclub_efimera_<aleatori>_pruebas` i es torna a validar amb
    `validar_url_pruebas`. Es treuen `dbname` i `database` dels paràmetres
    perquè no puguin substituir el nom nou, i es comprova que el nom efectiu
    és el generat: un test que esborra la base de dades mai no pot acabar
    apuntant a la compartida. La URL es passa com a `URL`, sense convertir-la
    mai a text amb la contrasenya. No connecta.
    """
    nombre = f"{PREFIJO_BASE_DATOS_EFIMERA}{secrets.token_hex(8)}"
    nombre += SUFIJO_BASE_DATOS_PRUEBAS
    url_efimera = validar_url_pruebas(
        url.set(database=nombre).difference_update_query(("dbname", "database"))
    )
    if _nombre_efectivo(url_efimera)[0] != nombre:
        pytest.fail(
            "Per seguretat, la base de dades efímera ha de tenir el nom generat.",
            pytrace=False,
        )
    return url_efimera


@contextmanager
def base_datos_efimera(url: URL) -> Iterator[URL]:
    """Crea una base de dades buida per a un test, la lliura i l'esborra en acabar.

    La crea i l'esborra amb una connexió d'administració (`AUTOCOMMIT`) a la
    base de dades de proves `url`, ja validada. L'esborrat
    (`DROP DATABASE ... WITH (FORCE)`, que tanca les connexions que hi quedin)
    es fa encara que el test falli. El nom es cita amb el preparador
    d'identificadors del dialecte. Lliura un `URL`, que no mostra la
    contrasenya. Si l'usuari de proves no pot crear bases de dades, el test
    falla amb un missatge que ho indica, sense la URL ni traceback.
    """
    url_efimera = construir_url_efimera(url)
    motor = create_engine(url, isolation_level="AUTOCOMMIT")
    try:
        nombre = motor.dialect.identifier_preparer.quote_identifier(
            str(url_efimera.database)
        )
        with fallar_si_no_conecta(), motor.connect() as conexion:
            try:
                conexion.execute(text(f"CREATE DATABASE {nombre}"))
            except ProgrammingError as error:
                texto = str(error.orig).strip() if error.orig else ""
                motivo = texto.splitlines()[0] if texto else "motiu desconegut"
                # `from None`: l'excepció original no s'encadena a l'informe.
                raise pytest.fail.Exception(
                    f"No s'ha pogut crear la base de dades efímera ({motivo}). "
                    "L'usuari de proves necessita el permís `CREATEDB` (al CI i "
                    "amb Docker Compose és superusuari).",
                    pytrace=False,
                ) from None
        try:
            yield url_efimera
        finally:
            with fallar_si_no_conecta(), motor.connect() as conexion:
                conexion.execute(text(f"DROP DATABASE IF EXISTS {nombre} WITH (FORCE)"))
    finally:
        motor.dispose()


@contextmanager
def transaccion_de_prueba(url: URL) -> Iterator[sessionmaker[Session]]:
    """Lliura una fàbrica de sessions dins d'una transacció que es desfà en acabar.

    Obre una connexió a la base de dades de proves `url` (ja validada),
    comença una transacció externa i lliura la fàbrica de sessions de
    producció (`crear_fabrica_sesiones`, amb les mateixes opcions) lligada a
    aquesta connexió amb `join_transaction_mode="create_savepoint"`: cada
    `commit` de la sessió allibera un `SAVEPOINT`, però no confirma la
    transacció externa. En acabar, encara que el test falli, es fa
    `rollback` de tot i es tanca la connexió.
    """
    motor = crear_motor(configuracion_pruebas(url))
    try:
        with fallar_si_no_conecta():
            conexion = motor.connect()
        try:
            transaccion = conexion.begin()
            try:
                fabrica = crear_fabrica_sesiones(motor)
                fabrica.configure(
                    bind=conexion, join_transaction_mode="create_savepoint"
                )
                yield fabrica
            finally:
                transaccion.rollback()
        finally:
            conexion.close()
    finally:
        motor.dispose()
