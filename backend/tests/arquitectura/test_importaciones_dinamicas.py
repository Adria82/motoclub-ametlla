"""El domini i l'aplicació no fan importacions dinàmiques (ADR-0009).

grimp i import-linter només veuen les importacions estàtiques: una importació
dinàmica se saltaria els contractes `dominio-puro` i `aplicacion-pura` i la
llista blanca de la biblioteca estàndard. La detecció és a
`importaciones_dinamicas.py`; aquí es comprova el codi real i es demostra que
la detecció funciona i no dona falsos positius.
"""

from pathlib import Path

import pytest

from .importaciones_dinamicas import (
    buscar_en_ficheros,
    buscar_importaciones_dinamicas,
    ficheros_de_capas_puras,
)


def test_dominio_y_aplicacion_no_hacen_importaciones_dinamicas() -> None:
    ficheros = ficheros_de_capas_puras()

    # Evita que el test passi en buit si canvia l'estructura dels mòduls.
    assert ficheros
    assert {f.parent.name for f in ficheros} >= {"dominio", "aplicacion"}
    importaciones = buscar_en_ficheros(ficheros)

    assert not importaciones, "\n".join(str(i) for i in importaciones)


IMPORTACIONES_DINAMICAS = [
    pytest.param("import importlib", 1, id="import-importlib"),
    pytest.param("import importlib.util", 1, id="import-submodulo-importlib"),
    pytest.param("import importlib as il", 1, id="import-importlib-con-alias"),
    pytest.param("from importlib import import_module", 1, id="from-importlib-import"),
    pytest.param(
        "from importlib.util import find_spec", 1, id="from-submodulo-importlib"
    ),
    pytest.param("from builtins import __import__", 1, id="from-builtins-import"),
    pytest.param("x = 1\nmodulo = __import__('fastapi')", 2, id="llamada-import"),
    pytest.param("cargar = __import__", 1, id="referencia-import"),
    pytest.param(
        "import builtins\nbuiltins.__import__('fastapi')", 2, id="builtins-import"
    ),
    pytest.param("__builtins__.__import__('fastapi')", 1, id="dunder-builtins"),
    pytest.param(
        "import builtins\ngetattr(builtins, '__import__')('fastapi')",
        2,
        id="getattr-import",
    ),
    pytest.param(
        "import sys\nsys.modules['importlib'].import_module('fastapi')",
        2,
        id="sys-modules-importlib",
    ),
    pytest.param(
        "def f(m):\n    return m.import_module('fastapi')",
        2,
        id="atributo-import-module",
    ),
]


@pytest.mark.parametrize(("codigo", "linea"), IMPORTACIONES_DINAMICAS)
def test_detecta_la_importacion_dinamica(codigo: str, linea: int) -> None:
    encontradas = buscar_importaciones_dinamicas(codigo, fichero="demo.py")

    assert encontradas
    assert {i.linea for i in encontradas} == {linea}
    assert str(encontradas[0]).startswith(f"demo.py:{linea}: ")


IMPORTACIONES_PERMITIDAS = [
    pytest.param("import dataclasses, enum, json", id="import-estandar"),
    pytest.param("from collections.abc import Callable", id="from-estandar"),
    pytest.param("import typing as t\nfrom typing import Protocol", id="typing"),
    pytest.param("from . import entidades", id="relativa"),
    pytest.param("from .importlib import algo", id="relativa-con-nombre-parecido"),
    pytest.param("import motoclub.compartido", id="interna"),
    pytest.param(
        '"""Docstring que parla d\'importlib i de __import__."""',
        id="docstring-que-los-menciona",
    ),
    pytest.param("importador = 1\nimportlibre = 2", id="nombres-parecidos"),
]


@pytest.mark.parametrize("codigo", IMPORTACIONES_PERMITIDAS)
def test_no_da_falsos_positivos(codigo: str) -> None:
    assert buscar_importaciones_dinamicas(codigo) == []


def test_analiza_los_ficheros_de_dominio_y_aplicacion(tmp_path: Path) -> None:
    for capa in ("dominio", "aplicacion", "infraestructura"):
        directorio = tmp_path / "modulo_demo" / capa / "sub"
        directorio.mkdir(parents=True)
        (directorio.parent / "__init__.py").write_text("", encoding="utf-8")
        (directorio / "casos.py").write_text(
            "import json\nimport importlib\n", encoding="utf-8"
        )

    ficheros = ficheros_de_capas_puras(tmp_path)
    encontradas = buscar_en_ficheros(ficheros)

    # La infraestructura no s'analitza; dominio i aplicacion, també els
    # subpaquets.
    assert {f.relative_to(tmp_path).parts[1] for f in ficheros} == {
        "dominio",
        "aplicacion",
    }
    assert len(ficheros) == 4
    esperadas = [
        tmp_path / "modulo_demo" / capa / "sub" / "casos.py"
        for capa in ("dominio", "aplicacion")
    ]
    assert sorted(str(i) for i in encontradas) == sorted(
        f"{fichero}:2: importa 'importlib'" for fichero in esperadas
    )
