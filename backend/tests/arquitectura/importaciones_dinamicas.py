"""Detecció d'importacions dinàmiques al domini i a l'aplicació (ADR-0009).

grimp, i per tant import-linter i la llista blanca de
`dependencias_externas.py`, només veuen les sentències `import` i
`from ... import` amb un nom fix. Una importació dinàmica
(`importlib.import_module("fastapi")`, `__import__("sqlalchemy")`...) no
apareix al graf i se saltaria tots els contractes. Per això `dominio` i
`aplicacion` no poden fer servir cap mecanisme d'importació dinàmica, i aquí
es detecten analitzant el codi font amb `ast`.

Es detecta:

- `import importlib`, `import importlib.<submòdul>` i
  `from importlib[.<submòdul>] import ...`;
- `from builtins import __import__`;
- qualsevol ús del nom `__import__` (crida directa o referència) i qualsevol
  atribut `__import__` o `import_module` (`builtins.__import__`,
  `__builtins__.__import__`, `modul.import_module`...);
- qualsevol ús del nom `importlib`, encara que s'hagi obtingut sense
  importar-lo;
- les cadenes `"__import__"`, `"importlib"` i `"importlib.<submòdul>"`, que
  permetrien arribar-hi amb `getattr(builtins, "__import__")` o
  `sys.modules["importlib"]`.

No pretén ser una barrera contra codi maliciós (el codi el revisen persones),
sinó evitar que una importació dinàmica feta de bona fe passi desapercebuda.
"""

import ast
from dataclasses import dataclass
from pathlib import Path

import motoclub.modulos

DIRECTORIO_MODULOS = Path(motoclub.modulos.__file__).resolve().parent
CAPAS_PURAS = ("dominio", "aplicacion")

PAQUETE_IMPORTLIB = "importlib"
NOMBRE_IMPORT = "__import__"
ATRIBUTOS_PROHIBIDOS = {NOMBRE_IMPORT, "import_module"}


@dataclass(frozen=True)
class ImportacionDinamica:
    """Un ús d'un mecanisme d'importació dinàmica en un fitxer font."""

    fichero: str
    linea: int
    descripcion: str

    def __str__(self) -> str:
        return f"{self.fichero}:{self.linea}: {self.descripcion}"


def _es_importlib(nombre: str | None) -> bool:
    return nombre is not None and (
        nombre == PAQUETE_IMPORTLIB or nombre.startswith(f"{PAQUETE_IMPORTLIB}.")
    )


def _descripcion(nodo: ast.AST) -> str | None:
    """Retorna per què el node és una importació dinàmica, o `None` si no ho és."""
    if isinstance(nodo, ast.Import):
        for alias in nodo.names:
            if _es_importlib(alias.name):
                return f"importa '{alias.name}'"
    elif isinstance(nodo, ast.ImportFrom):
        if nodo.level == 0 and _es_importlib(nodo.module):
            return f"importa de '{nodo.module}'"
        if nodo.level == 0 and nodo.module == "builtins":
            for alias in nodo.names:
                if alias.name == NOMBRE_IMPORT:
                    return f"importa '{NOMBRE_IMPORT}' de 'builtins'"
    elif isinstance(nodo, ast.Name):
        if nodo.id in {NOMBRE_IMPORT, PAQUETE_IMPORTLIB}:
            return f"fa servir '{nodo.id}'"
    elif isinstance(nodo, ast.Attribute):
        if nodo.attr in ATRIBUTOS_PROHIBIDOS:
            return f"fa servir l'atribut '{nodo.attr}'"
    elif (
        isinstance(nodo, ast.Constant)
        and isinstance(nodo.value, str)
        and (nodo.value == NOMBRE_IMPORT or _es_importlib(nodo.value))
    ):
        return f"fa servir la cadena '{nodo.value}'"
    return None


def buscar_importaciones_dinamicas(
    codigo: str, fichero: str = "<cadena>"
) -> list[ImportacionDinamica]:
    """Retorna les importacions dinàmiques del codi font, ordenades per línia."""
    arbol = ast.parse(codigo, filename=fichero)
    encontradas = []
    for nodo in ast.walk(arbol):
        descripcion = _descripcion(nodo)
        if descripcion is not None:
            encontradas.append(
                ImportacionDinamica(
                    fichero=fichero, linea=nodo.lineno, descripcion=descripcion
                )
            )
    return sorted(encontradas, key=lambda i: (i.linea, i.descripcion))


def ficheros_de_capas_puras(
    directorio_modulos: Path = DIRECTORIO_MODULOS,
) -> list[Path]:
    """Retorna tots els `.py` de `dominio` i `aplicacion` de tots els mòduls."""
    return sorted(
        fichero
        for capa in CAPAS_PURAS
        for fichero in directorio_modulos.glob(f"*/{capa}/**/*.py")
    )


def buscar_en_ficheros(ficheros: list[Path]) -> list[ImportacionDinamica]:
    """Aplica `buscar_importaciones_dinamicas` a cada fitxer."""
    return [
        importacion
        for fichero in ficheros
        for importacion in buscar_importaciones_dinamicas(
            fichero.read_text(encoding="utf-8"), fichero=str(fichero)
        )
    ]
