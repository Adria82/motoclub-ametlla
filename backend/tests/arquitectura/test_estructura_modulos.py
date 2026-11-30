"""Tests de l'estructura dels mòduls i dels seus contractes d'import-linter.

Complementen `uv run lint-imports`: import-linter no detecta un mòdul nou
sense contractes d'aïllament, ni codi fora de les tres capes, ni importacions
al `__init__.py` del mòdul que reexportin capes privades.
"""

import ast
import tomllib
from pathlib import Path

import pytest

import motoclub.modulos

DIRECTORIO_MODULOS = Path(motoclub.modulos.__file__).parent
PYPROJECT = Path(__file__).resolve().parents[2] / "pyproject.toml"
CAPAS = {"dominio", "aplicacion", "infraestructura"}

MODULOS = sorted(
    directorio.name
    for directorio in DIRECTORIO_MODULOS.iterdir()
    if directorio.is_dir() and directorio.name != "__pycache__"
)


def _contratos_importlinter() -> dict[str, dict]:
    """Retorna els contractes de `[tool.importlinter]` indexats per `id`."""
    with PYPROJECT.open("rb") as fitxer:
        configuracion = tomllib.load(fitxer)
    contratos = configuracion["tool"]["importlinter"]["contracts"]
    return {contrato["id"]: contrato for contrato in contratos}


def test_hay_modulos() -> None:
    # Evita que els tests parametritzats passin en buit si canvia la ruta.
    assert MODULOS


@pytest.mark.parametrize("modulo", MODULOS)
def test_el_modulo_solo_contiene_las_tres_capas(modulo: str) -> None:
    directorio = DIRECTORIO_MODULOS / modulo
    entradas = {
        entrada.name
        for entrada in directorio.iterdir()
        if entrada.name != "__pycache__"
    }

    assert entradas == CAPAS | {"__init__.py"}
    for capa in CAPAS:
        assert (directorio / capa / "__init__.py").is_file()


@pytest.mark.parametrize("modulo", MODULOS)
def test_el_init_del_modulo_no_importa_nada(modulo: str) -> None:
    fichero = DIRECTORIO_MODULOS / modulo / "__init__.py"
    arbol = ast.parse(fichero.read_text(encoding="utf-8"), filename=str(fichero))

    importaciones = [
        nodo
        for nodo in ast.walk(arbol)
        if isinstance(nodo, ast.Import | ast.ImportFrom)
    ]

    assert importaciones == []


@pytest.mark.parametrize("modulo", MODULOS)
def test_el_modulo_tiene_sus_contratos_de_aislamiento(modulo: str) -> None:
    contratos = _contratos_importlinter()
    paquete = f"motoclub.modulos.{modulo}"
    sufijo = modulo.replace("_", "-")

    dominio = contratos.get(f"aislamiento-dominio-{sufijo}")
    assert dominio is not None
    assert dominio["type"] == "protected"
    assert dominio["protected_modules"] == [f"{paquete}.dominio"]
    assert dominio["allowed_importers"] == [paquete]

    infraestructura = contratos.get(f"aislamiento-infraestructura-{sufijo}")
    assert infraestructura is not None
    assert infraestructura["type"] == "protected"
    assert infraestructura["protected_modules"] == [f"{paquete}.infraestructura"]
    assert infraestructura["allowed_importers"] == [paquete, "motoclub.main"]


def test_no_hay_contratos_de_aislamiento_de_modulos_inexistentes() -> None:
    esperados = {
        f"aislamiento-{capa}-{modulo.replace('_', '-')}"
        for modulo in MODULOS
        for capa in ("dominio", "infraestructura")
    }
    existentes = {
        identificador
        for identificador in _contratos_importlinter()
        if identificador.startswith("aislamiento-")
    }

    assert existentes == esperados


def test_dominio_puro_y_aplicacion_pura_prohiben_lo_mismo_salvo_aplicacion() -> None:
    # Les dues llistes es repeteixen a pyproject.toml; només difereixen en
    # `aplicacion`, que el domini no pot importar i l'aplicació sí.
    contratos = _contratos_importlinter()
    dominio = contratos["dominio-puro"]
    aplicacion = contratos["aplicacion-pura"]

    assert dominio["source_modules"] == ["motoclub.modulos.*.dominio"]
    assert aplicacion["source_modules"] == ["motoclub.modulos.*.aplicacion"]
    assert set(dominio["forbidden_modules"]) == set(aplicacion["forbidden_modules"]) | {
        "motoclub.modulos.*.aplicacion"
    }
