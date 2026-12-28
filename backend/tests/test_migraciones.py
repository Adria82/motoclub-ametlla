"""Tests de les migracions d'Alembic (`backend/migraciones/`).

Fan servir la mateixa configuració que `uv run alembic` (`[tool.alembic]` de
`pyproject.toml`) i el mateix `env.py`, que llegeix la URL de
`MOTOCLUB_BASE_DATOS_URL`.

El test que aplica i reverteix les migracions treballa en una base de dades
efímera (`url_base_datos_efimera`), mai a la de proves compartida: el
`downgrade base` n'esborraria l'esquema mentre altres tests la fan servir.
També hi treballa el test del filtre d'esquemes (`crear_filtro_esquemas`),
que crea un esquema aliè.
"""

import io
from pathlib import Path

import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import Column, Integer, MetaData, Table, create_engine, inspect, text
from sqlalchemy.engine import URL

from motoclub.compartido.persistencia import Base, crear_filtro_esquemas
from tests.postgres import exportar_url_pruebas, fallar_si_no_conecta

PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


def _configuracion_alembic(salida: io.StringIO | None = None) -> Config:
    return Config(toml_file=str(PYPROJECT), output_buffer=salida)


def test_hay_una_sola_cabeza_de_migraciones() -> None:
    # Dues caps vol dir dues branques sense fusionar: `upgrade head` fallaria.
    assert len(ScriptDirectory.from_config(_configuracion_alembic()).get_heads()) == 1


def _revision_aplicada(url: URL) -> str | None:
    motor = create_engine(url)
    try:
        with fallar_si_no_conecta(), motor.connect() as conexion:
            if not inspect(conexion).has_table("alembic_version"):
                return None
            return conexion.execute(
                text("SELECT version_num FROM alembic_version")
            ).scalar_one_or_none()
    finally:
        motor.dispose()


def test_las_migraciones_se_generan_sin_conectar() -> None:
    # Mode offline (`alembic upgrade head --sql`): `env.py` amb la URL fictícia
    # de conftest, sense servidor.
    salida = io.StringIO()

    command.upgrade(_configuracion_alembic(salida), "head", sql=True)

    assert "alembic_version" in salida.getvalue()


@pytest.mark.postgres
def test_las_migraciones_se_aplican_y_se_revierten(
    url_base_datos_pruebas: URL,
    url_base_datos_efimera: URL,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    revision_compartida = _revision_aplicada(url_base_datos_pruebas)
    exportar_url_pruebas(monkeypatch, url_base_datos_efimera)
    configuracion = _configuracion_alembic()
    cabeza = ScriptDirectory.from_config(configuracion).get_current_head()
    assert _revision_aplicada(url_base_datos_efimera) is None

    command.upgrade(configuracion, "head")
    assert _revision_aplicada(url_base_datos_efimera) == cabeza

    command.downgrade(configuracion, "base")
    assert _revision_aplicada(url_base_datos_efimera) is None

    command.upgrade(configuracion, "head")
    assert _revision_aplicada(url_base_datos_efimera) == cabeza

    # La base de dades de proves compartida no s'ha tocat.
    assert _revision_aplicada(url_base_datos_pruebas) == revision_compartida


def test_el_filtro_solo_incluye_los_esquemas_gestionados() -> None:
    metadatos = MetaData()
    filtro = crear_filtro_esquemas(metadatos)
    assert filtro(None, "schema", {})
    assert not filtro("modulo_prueba", "schema", {})
    assert filtro("tabla_cualquiera", "table", {"schema_name": "otro"})

    # Les taules registrades després de crear el filtre també compten.
    Table("registros", metadatos, Column("id", Integer), schema="modulo_prueba")
    assert filtro("modulo_prueba", "schema", {})
    assert not filtro("otro", "schema", {})


ESQUEMA_AJENO = "esquema_ajeno_pruebas"


@pytest.mark.postgres
def test_autogenerate_ignora_los_esquemas_ajenos(
    url_base_datos_efimera: URL,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    exportar_url_pruebas(monkeypatch, url_base_datos_efimera)
    motor = create_engine(url_base_datos_efimera)
    try:
        with fallar_si_no_conecta(), motor.begin() as conexion:
            conexion.execute(text(f"CREATE SCHEMA {ESQUEMA_AJENO}"))
            conexion.execute(text(f"CREATE TABLE {ESQUEMA_AJENO}.ajena (id integer)"))
        configuracion = _configuracion_alembic()
        command.upgrade(configuracion, "head")

        # `env.py` (amb el filtre): les migracions i els models coincideixen.
        command.check(configuracion)

        with motor.connect() as conexion:
            opciones = {"include_schemas": True}
            con_filtro = MigrationContext.configure(
                conexion,
                opts={
                    **opciones,
                    "include_name": crear_filtro_esquemas(Base.metadata),
                },
            )
            assert compare_metadata(con_filtro, Base.metadata) == []

            # Sense el filtre, `--autogenerate` proposaria esborrar la taula aliena.
            sin_filtro = MigrationContext.configure(conexion, opts=opciones)
            diferencias = compare_metadata(sin_filtro, Base.metadata)
            assert [(d[0], d[1].schema, d[1].name) for d in diferencias] == [
                ("remove_table", ESQUEMA_AJENO, "ajena")
            ]
    finally:
        motor.dispose()
