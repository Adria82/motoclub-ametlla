"""Entorn d'execució d'Alembic per a les migracions d'esquema.

Fa de segona arrel de composició, només per a l'esquema de la base de dades:

- La URL es llegeix de `Configuracion` (`MOTOCLUB_BASE_DATOS_URL`, de l'entorn
  o del `.env` de `backend/`), mai d'un fitxer de configuració d'Alembic. No
  s'escriu mai als missatges ni als registres.
- Les metadades de referència per a `--autogenerate` són les de
  `motoclub.compartido.persistencia.Base`, que comparteixen tots els models.

Aquest fitxer és fora del paquet `motoclub` i, per tant, fora dels contractes
d'import-linter. Pot importar la `infraestructura` dels mòduls, com
`motoclub.main`, però mai el seu `dominio`.

S'executa des de `backend/`: `uv run alembic upgrade head`.
"""

import logging

from alembic import context
from alembic.util import CommandError
from pydantic import ValidationError
from sqlalchemy.exc import OperationalError

from motoclub.compartido.configuracion import Configuracion
from motoclub.compartido.persistencia import Base, crear_motor

# Models ORM dels mòduls: perquè `--autogenerate` els vegi, cal importar-los
# aquí (registren les seves taules a `Base.metadata` en importar-se). Quan un
# mòdul en tingui, s'hi afegirà una línia com aquesta:
#
#     import motoclub.modulos.<modulo>.infraestructura.persistencia.modelos  # noqa: F401
#
# Avui no n'hi ha cap.

AYUDA_CONEXION = (
    "Comprova que PostgreSQL està en marxa (`docker compose up -d` a l'arrel) i "
    "que MOTOCLUB_BASE_DATOS_URL (backend/.env) coincideix amb POSTGRES_USER, "
    "POSTGRES_PASSWORD i POSTGRES_DB del .env de l'arrel. POSTGRES_PASSWORD "
    "només s'aplica en crear el volum. Vegeu el README.md."
)

# Sense alembic.ini no hi ha configuració de registres: des de la CLI es
# mostren els passos d'Alembic i, de SQLAlchemy, només els avisos (mai les
# consultes). Des de l'API de Python (p. ex. els tests) no es toca la
# configuració de registres de qui crida.
if context.config.cmd_opts is not None:
    logging.basicConfig(
        level=logging.WARNING, format="%(levelname)s [%(name)s] %(message)s"
    )
    logging.getLogger("alembic").setLevel(logging.INFO)

metadatos_objetivo = Base.metadata


def _leer_configuracion() -> Configuracion:
    """Llegeix la configuració o atura Alembic amb un missatge entenedor."""
    try:
        return Configuracion()
    except ValidationError as error:
        # `hide_input_in_errors` garanteix que l'error no conté la URL.
        raise CommandError(
            f"La configuració del backend no és vàlida (backend/.env.example): {error}"
        ) from None


def ejecutar_migraciones_offline() -> None:
    """Genera l'SQL de les migracions sense connectar (`alembic upgrade --sql`)."""
    configuracion = _leer_configuracion()
    context.configure(
        url=configuracion.base_datos_url.get_secret_value(),
        target_metadata=metadatos_objetivo,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def ejecutar_migraciones_online() -> None:
    """Aplica les migracions connectant a la base de dades."""
    motor = crear_motor(_leer_configuracion())
    try:
        try:
            conexion = motor.connect()
        except OperationalError as error:
            # El missatge de psycopg indica l'host, el port i l'usuari, però mai
            # la contrasenya; la URL completa no es mostra.
            motivo = str(error.orig).strip().splitlines()[0] if error.orig else ""
            raise CommandError(
                f"No s'ha pogut connectar a PostgreSQL ({motivo}). {AYUDA_CONEXION}"
            ) from None
        with conexion:
            context.configure(connection=conexion, target_metadata=metadatos_objetivo)
            with context.begin_transaction():
                context.run_migrations()
    finally:
        motor.dispose()


if context.is_offline_mode():
    ejecutar_migraciones_offline()
else:
    ejecutar_migraciones_online()
