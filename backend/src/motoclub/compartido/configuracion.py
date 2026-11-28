"""Configuració de l'aplicació a partir de variables d'entorn.

Les variables porten el prefix `MOTOCLUB_` (per exemple,
`MOTOCLUB_ENTORNO=produccion`). Si existeix un fitxer `.env` al directori de
treball també es llegeix; les variables d'entorn reals hi tenen prioritat.

Cap valor per defecte no és un secret: els secrets que calguin en el futur
s'han de rebre només per entorn, sense valor per defecte.

Aquest mòdul depèn de Pydantic. **Cap capa `dominio` no l'ha d'importar**:
el domini és Python pur. La configuració es llegeix a l'arrel de composició
(`motoclub.main`) i, si cal, es passa als adaptadors d'infraestructura.
"""

from enum import StrEnum
from functools import lru_cache
from typing import Self

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Entorno(StrEnum):
    """Entorns d'execució admesos."""

    DESARROLLO = "desarrollo"
    PRUEBAS = "pruebas"
    PRODUCCION = "produccion"


class Configuracion(BaseSettings):
    """Paràmetres de configuració de l'aplicació."""

    model_config = SettingsConfigDict(
        env_prefix="MOTOCLUB_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        frozen=True,
    )

    entorno: Entorno = Entorno.DESARROLLO
    """Entorn d'execució. Per defecte, `desarrollo`."""

    depuracion: bool = False
    """Activa el mode de depuració de FastAPI. Mai a producció."""

    documentacion_api: bool | None = None
    """Publica la documentació interactiva (`/docs`, `/redoc`) i `/openapi.json`.

    Si no s'indica, es resol segons l'entorn (vegeu `publica_documentacion_api`).
    """

    @model_validator(mode="after")
    def _validar_coherencia_con_el_entorno(self) -> Self:
        """Rebutja combinacions insegures de paràmetres."""
        if self.depuracion and self.entorno is Entorno.PRODUCCION:
            raise ValueError("La depuració no es pot activar a producció.")
        return self

    @property
    def publica_documentacion_api(self) -> bool:
        """Indica si cal publicar la documentació de l'API.

        Si `documentacion_api` s'ha indicat explícitament, es fa servir aquest
        valor; si no, es publica a tots els entorns excepte a producció.
        """
        if self.documentacion_api is not None:
            return self.documentacion_api
        return self.entorno is not Entorno.PRODUCCION


@lru_cache
def obtener_configuracion() -> Configuracion:
    """Retorna la configuració de l'aplicació, llegida una sola vegada."""
    return Configuracion()
