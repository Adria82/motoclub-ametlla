"""Fixtures compartides dels tests."""

import os
from collections.abc import Iterator
from pathlib import Path

import pytest

from motoclub.compartido.configuracion import obtener_configuracion


@pytest.fixture(autouse=True)
def entorno_aislado(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Iterator[None]:
    """Aïlla cada test de les variables `MOTOCLUB_*` i del `.env` local."""
    for variable in list(os.environ):
        if variable.startswith("MOTOCLUB_"):
            monkeypatch.delenv(variable, raising=False)
    monkeypatch.chdir(tmp_path)
    obtener_configuracion.cache_clear()
    yield
    obtener_configuracion.cache_clear()
