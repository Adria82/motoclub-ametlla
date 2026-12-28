"""Els contractes d'arquitectura detecten les infraccions (ADR-0009).

Cada cas copia el paquet `motoclub` a un directori temporal, hi injecta
importacions i analitza la còpia. El codi de `src/` no es modifica mai.

- **import-linter** s'executa en un subprocés amb el Python de l'entorn, el
  `pyproject.toml` real (contractes) i `PYTHONPATH` apuntant a la còpia.
  `PYTHONPATH` va davant dels `.pth` de `site-packages`, i per tant davant de
  la instal·lació editable de `src/`; `-P` evita que el directori de treball
  entri al `sys.path`. Per no dependre d'aquesta suposició, el subprocés
  imprimeix primer on troba `motoclub` (amb el mateix `find_spec` que fan
  servir import-linter i grimp) i el test comprova que és dins de la còpia.
  Es fa servir la CLI perquè és la interfície pública estable; l'API Python
  d'import-linter només exposa la lectura de la configuració.
- **La llista blanca** (`dependencias_externas.py`) s'executa al mateix
  procés: es posa la còpia al davant del `sys.path`, es treu temporalment
  `motoclub` de `sys.modules` (perquè `find_spec` no retorni el paquet ja
  importat) i també es comprova on el troba `find_spec`. `monkeypatch` ho
  restaura tot en acabar el test.
"""

import importlib.util
import os
import shutil
import subprocess
import sys
import tomllib
from dataclasses import dataclass
from pathlib import Path

import pytest

import motoclub

from .dependencias_externas import (
    buscar_dependencias_no_estandar,
    construir_grafo,
)

DIRECTORIO_PAQUETE = Path(motoclub.__file__).resolve().parent
PYPROJECT = Path(__file__).resolve().parents[2] / "pyproject.toml"
PREFIJO_ORIGEN = "ORIGEN_MOTOCLUB="

# S'executa amb `python -P -c`; els arguments que segueixen arriben a la CLI.
CODIGO_LINT_IMPORTS = (
    "import importlib.util\n"
    f"print({PREFIJO_ORIGEN!r} + importlib.util.find_spec('motoclub').origin)\n"
    "from importlinter.cli import lint_imports_command\n"
    "lint_imports_command()\n"
)

A = "motoclub.modulos.actividades"
B = "motoclub.modulos.socios_familias"


@dataclass(frozen=True)
class Inyeccion:
    """Una línia de codi que s'afegeix al final d'un mòdul de la còpia.

    Si el mòdul no existeix (però sí el seu paquet), es crea.
    """

    modulo: str
    linea: str


def _copiar_paquete(destino: Path) -> Path:
    """Copia `motoclub` a `destino/src` i retorna aquest directori."""
    raiz = destino / "src"
    shutil.copytree(
        DIRECTORIO_PAQUETE,
        raiz / "motoclub",
        ignore=shutil.ignore_patterns("__pycache__"),
    )
    return raiz


def _inyectar(raiz: Path, inyecciones: tuple[Inyeccion, ...]) -> None:
    for inyeccion in inyecciones:
        ruta = raiz.joinpath(*inyeccion.modulo.split("."))
        fichero = ruta / "__init__.py" if ruta.is_dir() else ruta.with_suffix(".py")
        assert fichero.parent.is_dir(), f"El paquet de {inyeccion.modulo} no existeix"
        with fichero.open("a", encoding="utf-8") as salida:
            salida.write(f"\n{inyeccion.linea}\n")


def _preparar_copia(tmp_path: Path, inyecciones: tuple[Inyeccion, ...]) -> Path:
    raiz = _copiar_paquete(tmp_path)
    _inyectar(raiz, inyecciones)
    return raiz


def _nombres_de_contratos() -> dict[str, str]:
    """Retorna l'`id` de cada contracte indexat pel seu nom."""
    with PYPROJECT.open("rb") as fitxer:
        contratos = tomllib.load(fitxer)["tool"]["importlinter"]["contracts"]
    nombres = {contrato["name"]: contrato["id"] for contrato in contratos}
    assert len(nombres) == len(contratos), "Hi ha contractes amb el mateix nom"
    return nombres


def _assert_es_la_copia(origen: str, raiz: Path) -> None:
    assert Path(origen).resolve().is_relative_to(raiz.resolve()), (
        f"S'ha analitzat {origen} en lloc de la còpia de {raiz}"
    )


def _contratos_rotos(raiz: Path) -> set[str]:
    """Executa `lint-imports` sobre la còpia i retorna els `id` trencats."""
    entorno = {
        clave: valor
        for clave, valor in os.environ.items()
        if clave not in {"PYTHONPATH", "FORCE_COLOR", "PYTHONSTARTUP"}
    }
    entorno |= {
        "PYTHONPATH": str(raiz),
        "PYTHONIOENCODING": "utf-8",
        # Sense colors i sense tallar les línies dels noms dels contractes.
        "NO_COLOR": "1",
        "COLUMNS": "1000",
    }
    resultado = subprocess.run(  # noqa: S603 (ordre fixa, sense shell)
        [
            sys.executable,
            "-P",
            "-c",
            CODIGO_LINT_IMPORTS,
            "--no-cache",
            "--no-logo",
            str(PYPROJECT),
        ],
        cwd=raiz.parent,
        env=entorno,
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=120,
        check=False,
    )
    salida = resultado.stdout
    detalle = f"\nstdout:\n{salida}\nstderr:\n{resultado.stderr}"
    lineas = [linea.strip() for linea in salida.splitlines()]

    assert lineas and lineas[0].startswith(PREFIJO_ORIGEN), detalle
    _assert_es_la_copia(lineas[0].removeprefix(PREFIJO_ORIGEN), raiz)

    estados: dict[str, str] = {}
    for nombre, identificador in _nombres_de_contratos().items():
        for estado in ("KEPT", "BROKEN"):
            if f"{nombre} {estado}" in lineas:
                estados[identificador] = estado
        assert identificador in estados, f"Sense resultat per a {nombre}{detalle}"

    rotos = {i for i, estado in estados.items() if estado == "BROKEN"}
    assert resultado.returncode == (1 if rotos else 0), detalle
    return rotos


INFRACCIONES = [
    pytest.param(
        (Inyeccion(f"{A}.dominio", f"import {A}.infraestructura"),),
        {"capas", "dominio-puro"},
        id="dominio-a-infraestructura-del-mismo-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", f"import {A}.infraestructura"),),
        {"capas", "aplicacion-pura"},
        id="aplicacion-a-infraestructura-del-mismo-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", f"import {A}.aplicacion"),),
        {"capas", "dominio-puro"},
        id="dominio-a-aplicacion-del-mismo-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", "from fastapi import FastAPI"),),
        {"dominio-puro"},
        id="dominio-a-fastapi",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", "import sqlalchemy"),),
        {"dominio-puro"},
        id="dominio-a-sqlalchemy-no-instalado",
    ),
    pytest.param(
        (
            Inyeccion(
                f"{A}.dominio",
                "from motoclub.compartido.configuracion import Configuracion",
            ),
        ),
        {"dominio-puro"},
        id="dominio-a-compartido-configuracion",
    ),
    pytest.param(
        (
            Inyeccion("motoclub.compartido.utilidades", "import pydantic"),
            Inyeccion(f"{A}.dominio", "import motoclub.compartido.utilidades"),
        ),
        {"dominio-puro"},
        id="dominio-a-pydantic-indirecto-por-compartido",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", f"import {B}.aplicacion"),),
        {"dominio-puro"},
        id="dominio-a-aplicacion-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", f"import {B}.dominio"),),
        {"aislamiento-dominio-socios-familias"},
        id="dominio-a-dominio-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", "from pydantic import BaseModel"),),
        {"aplicacion-pura"},
        id="aplicacion-a-pydantic",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", "import motoclub.main"),),
        {"aplicacion-pura", "main-solo-raiz"},
        id="aplicacion-a-main",
    ),
    pytest.param(
        (
            Inyeccion(
                f"{A}.aplicacion",
                "from motoclub.compartido.configuracion import Configuracion",
            ),
        ),
        {"aplicacion-pura"},
        id="aplicacion-a-compartido-configuracion",
    ),
    # Un sol cas (i un sol subprocés, TD-005) per a les dues capes.
    pytest.param(
        (
            Inyeccion(f"{A}.dominio", "import motoclub.compartido.persistencia"),
            Inyeccion(
                f"{B}.aplicacion",
                "from motoclub.compartido.persistencia import Base",
            ),
        ),
        {"dominio-puro", "aplicacion-pura"},
        id="dominio-y-aplicacion-a-compartido-persistencia",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", "import motoclub.main"),),
        {"dominio-puro", "main-solo-raiz"},
        id="dominio-a-main",
    ),
    pytest.param(
        (Inyeccion(f"{A}.infraestructura", "import motoclub.main"),),
        {"main-solo-raiz"},
        id="infraestructura-a-main",
    ),
    pytest.param(
        (Inyeccion("motoclub.compartido", "import motoclub.main"),),
        # `motoclub.main` importa els mòduls: a través seu, `compartido` també
        # arriba indirectament a `motoclub.modulos`.
        {"main-solo-raiz", "compartido-sin-modulos"},
        id="compartido-a-main",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", f"import {B}.infraestructura"),),
        {"aplicacion-pura", "aislamiento-infraestructura-socios-familias"},
        id="aplicacion-a-infraestructura-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", f"import {B}.dominio"),),
        {"aislamiento-dominio-socios-familias"},
        id="aplicacion-a-dominio-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.infraestructura", f"import {B}.infraestructura"),),
        {"aislamiento-infraestructura-socios-familias"},
        id="infraestructura-a-infraestructura-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion("motoclub.main", f"import {A}.dominio"),),
        {"aislamiento-dominio-actividades"},
        id="main-a-dominio",
    ),
    pytest.param(
        (Inyeccion("motoclub.compartido", f"import {A}.aplicacion"),),
        {"compartido-sin-modulos"},
        id="compartido-a-modulos",
    ),
]

PERMITIDOS = [
    pytest.param((), id="copia-sin-cambios"),
    pytest.param(
        (Inyeccion(f"{A}.infraestructura", f"import {B}.aplicacion"),),
        id="infraestructura-a-aplicacion-de-otro-modulo",
    ),
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", f"import {B}.aplicacion"),),
        id="aplicacion-a-aplicacion-de-otro-modulo",
    ),
    pytest.param(
        (
            Inyeccion(f"{A}.infraestructura", "from pydantic import BaseModel"),
            Inyeccion(f"{A}.infraestructura", "import sqlalchemy"),
        ),
        id="infraestructura-a-pydantic-y-sqlalchemy",
    ),
    pytest.param(
        (Inyeccion("motoclub.main", f"import {A}.infraestructura"),),
        id="main-a-infraestructura",
    ),
    pytest.param(
        (
            Inyeccion("motoclub.compartido.utilidades", "import dataclasses"),
            Inyeccion(f"{A}.dominio", "import motoclub.compartido.utilidades"),
            Inyeccion(f"{A}.aplicacion", f"import {A}.dominio"),
        ),
        id="capas-internas-a-su-dominio-y-a-compartido-puro",
    ),
    pytest.param(
        (
            Inyeccion(
                f"{A}.dominio",
                "from motoclub.compartido.unidad_de_trabajo import UnidadDeTrabajo",
            ),
            Inyeccion(
                f"{A}.aplicacion",
                "from motoclub.compartido.unidad_de_trabajo import UnidadDeTrabajo",
            ),
        ),
        id="capas-internas-al-puerto-de-unidad-de-trabajo",
    ),
]


@pytest.mark.parametrize(("inyecciones", "esperados"), INFRACCIONES)
def test_la_infraccion_rompe_el_contrato_esperado(
    tmp_path: Path, inyecciones: tuple[Inyeccion, ...], esperados: set[str]
) -> None:
    raiz = _preparar_copia(tmp_path, inyecciones)

    assert _contratos_rotos(raiz) == esperados


@pytest.mark.parametrize("inyecciones", PERMITIDOS)
def test_la_importacion_permitida_no_rompe_ningun_contrato(
    tmp_path: Path, inyecciones: tuple[Inyeccion, ...]
) -> None:
    raiz = _preparar_copia(tmp_path, inyecciones)

    assert _contratos_rotos(raiz) == set()


def _cadenas_no_estandar(
    raiz: Path, monkeypatch: pytest.MonkeyPatch
) -> set[tuple[str, ...]]:
    """Aplica la llista blanca a la còpia i retorna les cadenes trobades."""
    monkeypatch.syspath_prepend(str(raiz))
    monkeypatch.delitem(sys.modules, "motoclub")
    especificacion = importlib.util.find_spec("motoclub")
    assert especificacion is not None and especificacion.origin is not None
    _assert_es_la_copia(especificacion.origin, raiz)

    return {d.cadena for d in buscar_dependencias_no_estandar(construir_grafo())}


LISTA_BLANCA_INFRACCIONES = [
    pytest.param(
        (Inyeccion(f"{A}.aplicacion", "import click"),),
        {(f"{A}.aplicacion", "click")},
        id="aplicacion-a-paquete-externo",
    ),
    pytest.param(
        (
            Inyeccion("motoclub.compartido.utilidades", "import rich"),
            Inyeccion(f"{A}.dominio", "import motoclub.compartido.utilidades"),
        ),
        {(f"{A}.dominio", "motoclub.compartido.utilidades", "rich")},
        id="dominio-a-paquete-externo-indirecto-por-compartido",
    ),
    pytest.param(
        (
            Inyeccion(f"{B}.aplicacion", "import httpx2"),
            Inyeccion(f"{A}.aplicacion", f"import {B}.aplicacion"),
        ),
        {
            (f"{B}.aplicacion", "httpx2"),
            (f"{A}.aplicacion", f"{B}.aplicacion", "httpx2"),
        },
        id="aplicacion-a-paquete-externo-indirecto-por-otra-fachada",
    ),
    pytest.param(
        (Inyeccion(f"{A}.dominio", "import paquete_inexistente_demo"),),
        {(f"{A}.dominio", "paquete_inexistente_demo")},
        id="dominio-a-paquete-no-instalado",
    ),
]


@pytest.mark.parametrize(("inyecciones", "esperadas"), LISTA_BLANCA_INFRACCIONES)
def test_la_lista_blanca_detecta_paquetes_externos(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    inyecciones: tuple[Inyeccion, ...],
    esperadas: set[tuple[str, ...]],
) -> None:
    raiz = _preparar_copia(tmp_path, inyecciones)

    assert _cadenas_no_estandar(raiz, monkeypatch) == esperadas


def test_la_lista_blanca_admite_la_biblioteca_estandar(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    raiz = _preparar_copia(
        tmp_path,
        (
            Inyeccion(f"{A}.dominio", "import dataclasses, enum, json"),
            Inyeccion(f"{A}.aplicacion", "from collections.abc import Callable"),
            Inyeccion(f"{A}.aplicacion", "import typing"),
            Inyeccion(
                f"{A}.aplicacion",
                "from motoclub.compartido.unidad_de_trabajo import UnidadDeTrabajo",
            ),
        ),
    )

    assert _cadenas_no_estandar(raiz, monkeypatch) == set()
