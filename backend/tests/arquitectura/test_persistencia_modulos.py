"""Convencions de persistència dels mòduls i puresa del port de la unitat de treball.

- Cada mòdul té el seu esquema de PostgreSQL i no hi ha claus foranes entre
  esquemes (ADR-0017). Es comprova sobre `Base.metadata` després d'importar
  tots els models dels mòduls, i amb metadades fictícies per demostrar que
  la comprovació detecta les infraccions.
- `motoclub.compartido.unidad_de_trabajo` només depèn de la biblioteca
  estàndard: el poden fer servir el `dominio` i l'`aplicacion` (ADR-0009).
  Que els contractes d'import-linter ho permeten ho comprova
  `test_contratos_detectan_infracciones.py`.
"""

import sys
import uuid

from sqlalchemy import Column, ForeignKey, MetaData, Table
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from motoclub.compartido.persistencia import Base

from .dependencias_externas import construir_grafo
from .esquemas_persistencia import (
    claves_foraneas_entre_esquemas,
    importar_modelos_de_los_modulos,
    infracciones_de_esquema,
)
from .test_estructura_modulos import MODULOS

PUERTO_UNIDAD_DE_TRABAJO = "motoclub.compartido.unidad_de_trabajo"

SOCIOS = "motoclub.modulos.socios_familias.infraestructura.persistencia.modelos"


def test_los_modelos_de_los_modulos_estan_en_el_esquema_de_su_modulo() -> None:
    importar_modelos_de_los_modulos()

    assert infracciones_de_esquema(Base.registry, set(MODULOS)) == []


def test_no_hay_claves_foraneas_entre_esquemas_de_modulos() -> None:
    importar_modelos_de_los_modulos()

    assert claves_foraneas_entre_esquemas(Base.metadata) == []


def test_se_importa_la_persistencia_de_todos_los_modulos() -> None:
    # Evita que la comprovació passi en buit si canvia l'estructura.
    importados = importar_modelos_de_los_modulos()

    for modulo in MODULOS:
        assert f"motoclub.modulos.{modulo}.infraestructura.persistencia" in importados


def _base_ficticia() -> type[DeclarativeBase]:
    class BaseFicticia(DeclarativeBase):
        metadata = MetaData()

    return BaseFicticia


def test_detecta_tablas_fuera_del_esquema_de_su_modulo() -> None:
    base = _base_ficticia()

    class Correcta(base):
        __module__ = SOCIOS
        __tablename__ = "socios"
        __table_args__ = {"schema": "socios_familias"}
        id: Mapped[uuid.UUID] = mapped_column(primary_key=True)

    class SinEsquema(base):
        __module__ = SOCIOS
        __tablename__ = "familias"
        id: Mapped[uuid.UUID] = mapped_column(primary_key=True)

    class EsquemaAjeno(base):
        __module__ = SOCIOS
        __tablename__ = "tutores"
        __table_args__ = {"schema": "actividades"}
        id: Mapped[uuid.UUID] = mapped_column(primary_key=True)

    class FueraDeModulo(base):
        __module__ = "motoclub.compartido.modelos"
        __tablename__ = "varios"
        __table_args__ = {"schema": "socios_familias"}
        id: Mapped[uuid.UUID] = mapped_column(primary_key=True)

    Table("asociacion_correcta", base.metadata, schema="socios_familias")
    Table("asociacion_sin_esquema", base.metadata)

    infracciones = infracciones_de_esquema(base.registry, set(MODULOS))

    assert len(infracciones) == 4
    for tabla in (
        "familias",
        "actividades.tutores",
        "socios_familias.varios",
        "asociacion_sin_esquema",
    ):
        assert sum(f" {tabla} " in infraccion for infraccion in infracciones) == 1


def test_detecta_claves_foraneas_entre_esquemas() -> None:
    metadatos = MetaData()
    Table("socios", metadatos, Column("id", primary_key=True), schema="socios_fam")
    Table(
        "familias",
        metadatos,
        Column("id", primary_key=True),
        Column("socio_id", ForeignKey("socios_fam.socios.id")),
        schema="socios_fam",
    )
    Table(
        "inscripciones",
        metadatos,
        Column("id", primary_key=True),
        Column("socio_id", ForeignKey("socios_fam.socios.id")),
        schema="actividades",
    )
    Table(
        "pagos",
        metadatos,
        Column("id", primary_key=True),
        Column("socio_id", ForeignKey("socios.id")),
        schema="cuotas_pagos",
    )

    infracciones = claves_foraneas_entre_esquemas(metadatos)

    assert len(infracciones) == 2
    assert any("actividades.inscripciones.socio_id" in i for i in infracciones)
    assert any("cuotas_pagos.pagos.socio_id" in i for i in infracciones)


def test_el_puerto_de_unidad_de_trabajo_solo_usa_la_biblioteca_estandar() -> None:
    grafo = construir_grafo()

    assert PUERTO_UNIDAD_DE_TRABAJO in grafo.modules
    externos = {
        modulo.split(".")[0]
        for modulo in grafo.find_upstream_modules(PUERTO_UNIDAD_DE_TRABAJO)
        if not modulo.startswith("motoclub")
    }
    internos = {
        modulo
        for modulo in grafo.find_upstream_modules(PUERTO_UNIDAD_DE_TRABAJO)
        if modulo.startswith("motoclub.")
    }
    assert externos <= sys.stdlib_module_names
    assert internos <= {"motoclub.compartido"}
