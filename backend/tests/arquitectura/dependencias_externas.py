"""Llista blanca de dependències del domini i de l'aplicació (ADR-0009).

Els contractes `forbidden` d'import-linter només prohibeixen una llista de
paquets coneguts (fastapi, pydantic...). Aquí es comprova la regla general:
`dominio` i `aplicacion` només poden dependre de la biblioteca estàndard, tant
directament com indirectament, a través de qualsevol mòdul de `motoclub`.

Amb `include_external_packages=True`, grimp afegeix al graf cada importació
absoluta que no és del paquet analitzat com un mòdul extern "aixafat"
(només el paquet de primer nivell: `pydantic`, no `pydantic.fields`). Hi
inclou la biblioteca estàndard (`typing`, `enum`...) i també els paquets que
no estan instal·lats. Per això es filtren amb `sys.stdlib_module_names`; si
una versió futura de grimp deixés fora la biblioteca estàndard, la comprovació
continuaria sent correcta.

El paquet arrel és sempre `motoclub` (`PAQUETE_RAIZ`, el mateix que fa servir
`PATRON_CAPAS_PURAS`). Els tests de `test_contratos_detectan_infracciones.py`
les executen sobre una còpia de `motoclub` amb infraccions injectades posant
la còpia al davant del `sys.path`, no canviant-ne el nom.
"""

import re
import sys
from dataclasses import dataclass

import grimp

PAQUETE_RAIZ = "motoclub"

# `motoclub.modulos.<modul>.dominio` i `.aplicacion`, i tots els seus submòduls.
PATRON_CAPAS_PURAS = re.compile(
    rf"^{re.escape(PAQUETE_RAIZ)}\.modulos\.[^.]+\.(dominio|aplicacion)(\..+)?$"
)


@dataclass(frozen=True)
class DependenciaNoEstandar:
    """Un mòdul de capa pura que arriba a un paquet extern no estàndard."""

    modulo: str
    paquete: str
    cadena: tuple[str, ...]

    def __str__(self) -> str:
        return (
            f"{self.modulo} depèn de '{self.paquete}', que no és de la "
            f"biblioteca estàndard: {' -> '.join(self.cadena)}"
        )


def construir_grafo() -> grimp.ImportGraph:
    """Construeix el graf de `motoclub` amb els paquets externs i sense memòria cau.

    grimp localitza el paquet amb `importlib.util.find_spec`, és a dir, amb
    el `sys.path` i el `sys.modules` del procés actual.
    """
    return grimp.build_graph(
        PAQUETE_RAIZ, include_external_packages=True, cache_dir=None
    )


def modulos_de_capas_puras(grafo: grimp.ImportGraph) -> list[str]:
    """Retorna els mòduls de `dominio` i `aplicacion` de tots els mòduls."""
    return sorted(m for m in grafo.modules if PATRON_CAPAS_PURAS.match(m))


def _es_interno(modulo: str) -> bool:
    return modulo == PAQUETE_RAIZ or modulo.startswith(f"{PAQUETE_RAIZ}.")


def buscar_dependencias_no_estandar(
    grafo: grimp.ImportGraph,
) -> list[DependenciaNoEstandar]:
    """Retorna cada dependència, directa o indirecta, fora de la llista blanca.

    Per a cada mòdul de capa pura es recorre tot el que és aigües amunt
    (`find_upstream_modules`), també a través de `compartido`, de la fatxada
    d'altres mòduls o de qualsevol altre mòdul de `motoclub`. La cadena és la
    més curta entre el mòdul i el paquet extern.
    """
    dependencias = []
    for origen in modulos_de_capas_puras(grafo):
        for importado in sorted(grafo.find_upstream_modules(origen)):
            if _es_interno(importado):
                continue
            paquete = importado.split(".")[0]
            if paquete in sys.stdlib_module_names:
                continue
            cadena = grafo.find_shortest_chain(importer=origen, imported=importado)
            dependencias.append(
                DependenciaNoEstandar(
                    modulo=origen,
                    paquete=paquete,
                    cadena=tuple(cadena or (origen, importado)),
                )
            )
    return dependencias
