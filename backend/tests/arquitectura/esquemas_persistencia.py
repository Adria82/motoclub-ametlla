"""Comprovacions de les convencions de persistència dels mòduls (ADR-0017).

- Cada taula d'un model ORM definit a `motoclub.modulos.<m>...` és a
  l'esquema `<m>`.
- Tota taula de la `MetaData` és a l'esquema d'algun mòdul (també les taules
  sense model, com les d'associació).
- Cap clau forana no apunta a una taula d'un altre esquema (els mòduls es
  referencien per identificador).

Les funcions reben el registre o la `MetaData` com a paràmetre perquè els
tests puguin demostrar que detecten les infraccions amb metadades fictícies.
"""

import importlib
import pkgutil
import re

from sqlalchemy import MetaData
from sqlalchemy.orm import registry

import motoclub.modulos

PATRON_MODULO = re.compile(r"^motoclub\.modulos\.([^.]+)(\.|$)")
PATRON_PERSISTENCIA = re.compile(
    r"^motoclub\.modulos\.[^.]+\.infraestructura\.persistencia(\..+)?$"
)


def importar_modelos_de_los_modulos() -> list[str]:
    """Importa tots els submòduls de `infraestructura.persistencia` dels mòduls.

    Els models registren les seves taules a `Base.metadata` en importar-se.
    Retorna els noms importats.
    """
    importados = []
    for informacion in pkgutil.walk_packages(
        motoclub.modulos.__path__, prefix=f"{motoclub.modulos.__name__}."
    ):
        if PATRON_PERSISTENCIA.match(informacion.name):
            importlib.import_module(informacion.name)
            importados.append(informacion.name)
    return importados


def _esquema_de_destino(nombre_completo: str) -> str | None:
    """Esquema de `esquema.taula.columna`; `None` si és `taula.columna`."""
    partes = nombre_completo.split(".")
    return partes[0] if len(partes) == 3 else None


def infracciones_de_esquema(registro: registry, modulos: set[str]) -> list[str]:
    """Retorna les taules que no són a l'esquema que els toca."""
    infracciones = []
    tablas_mapeadas = set()
    for mapper in registro.mappers:
        clase = mapper.class_
        coincidencia = PATRON_MODULO.match(clase.__module__)
        for tabla in mapper.tables:
            tablas_mapeadas.add(tabla)
            if coincidencia is None:
                infracciones.append(
                    f"El model {clase.__module__}.{clase.__qualname__} defineix "
                    f"la taula {tabla.fullname} fora de motoclub.modulos."
                )
            elif tabla.schema != coincidencia.group(1):
                infracciones.append(
                    f"La taula {tabla.fullname} del mòdul {coincidencia.group(1)} "
                    f"ha de ser a l'esquema `{coincidencia.group(1)}`."
                )
    for tabla in registro.metadata.tables.values():
        if tabla not in tablas_mapeadas and tabla.schema not in modulos:
            infracciones.append(
                f"La taula {tabla.fullname} no és a l'esquema de cap mòdul."
            )
    return infracciones


def claves_foraneas_entre_esquemas(metadatos: MetaData) -> list[str]:
    """Retorna les claus foranes que apunten a una taula d'un altre esquema."""
    infracciones = []
    for tabla in metadatos.tables.values():
        for clave in tabla.foreign_keys:
            destino = _esquema_de_destino(clave.target_fullname)
            if destino != tabla.schema:
                infracciones.append(
                    f"La clau forana {tabla.fullname}.{clave.parent.name} apunta "
                    f"a {clave.target_fullname}, d'un altre esquema: entre mòduls "
                    "es referencia per identificador, sense clau forana."
                )
    return infracciones
