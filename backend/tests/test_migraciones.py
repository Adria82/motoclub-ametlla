"""Tests de les migracions d'Alembic (`backend/migraciones/`).

Fan servir la mateixa configuració que `uv run alembic` (`[tool.alembic]` de
`pyproject.toml`) i el mateix `env.py`, que llegeix la URL de
`MOTOCLUB_BASE_DATOS_URL`.
"""

from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.engine import URL

from tests.postgres import exportar_url_pruebas, fallar_si_no_conecta

PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


def _configuracion_alembic() -> Config:
    return Config(toml_file=str(PYPROJECT))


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


@pytest.mark.postgres
def test_las_migraciones_se_aplican_y_se_revierten(
    url_base_datos_pruebas: URL, monkeypatch: pytest.MonkeyPatch
) -> None:
    exportar_url_pruebas(monkeypatch, url_base_datos_pruebas)
    configuracion = _configuracion_alembic()
    cabeza = ScriptDirectory.from_config(configuracion).get_current_head()

    command.upgrade(configuracion, "head")
    assert _revision_aplicada(url_base_datos_pruebas) == cabeza

    command.downgrade(configuracion, "base")
    assert _revision_aplicada(url_base_datos_pruebas) is None

    # Deixa la base de dades com l'ha trobada el CI (`alembic upgrade head`).
    command.upgrade(configuracion, "head")
    assert _revision_aplicada(url_base_datos_pruebas) == cabeza
