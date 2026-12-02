"""Configuració de l'aplicació a partir de variables d'entorn.

Les variables porten el prefix `MOTOCLUB_` (per exemple,
`MOTOCLUB_ENTORNO=produccion`). Si existeix un fitxer `.env` al directori de
treball també es llegeix; les variables d'entorn reals hi tenen prioritat.

Cap valor per defecte no és un secret: els secrets (com la URL de la base de
dades, que conté la contrasenya) es reben només per entorn o `.env`, sense
valor per defecte, i es desen com a `SecretStr` perquè no surtin a `repr()`,
a `str()` ni als missatges d'error.

Aquest mòdul depèn de Pydantic. **Cap capa `dominio` no l'ha d'importar**:
el domini és Python pur. La configuració es llegeix a l'arrel de composició
(`motoclub.main`) i, si cal, es passa als adaptadors d'infraestructura.
"""

from enum import StrEnum
from functools import lru_cache
from typing import Self
from urllib.parse import urlsplit

from pydantic import SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Entorno(StrEnum):
    """Entorns d'execució admesos."""

    DESARROLLO = "desarrollo"
    PRUEBAS = "pruebas"
    PRODUCCION = "produccion"


ESQUEMA_BASE_DATOS = "postgresql+psycopg"
"""Esquema de les URL de base de dades admeses: PostgreSQL amb psycopg (v3)."""


class Configuracion(BaseSettings):
    """Paràmetres de configuració de l'aplicació."""

    model_config = SettingsConfigDict(
        env_prefix="MOTOCLUB_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        frozen=True,
        # Els errors de validació no mostren els valors rebuts: podrien
        # contenir secrets (p. ex. la contrasenya de la base de dades).
        hide_input_in_errors=True,
    )

    base_datos_url: SecretStr
    """URL de PostgreSQL (`postgresql+psycopg://usuari:contrasenya@host:port/bd`).

    Obligatòria i sense valor per defecte: si falta, l'aplicació no arrenca.
    Variable `MOTOCLUB_BASE_DATOS_URL`.
    """

    entorno: Entorno = Entorno.DESARROLLO
    """Entorn d'execució. Per defecte, `desarrollo`."""

    depuracion: bool = False
    """Activa el mode de depuració de FastAPI. Mai a producció."""

    documentacion_api: bool | None = None
    """Publica la documentació interactiva (`/docs`, `/redoc`) i `/openapi.json`.

    Si no s'indica, es resol segons l'entorn (vegeu `publica_documentacion_api`).
    """

    @field_validator("base_datos_url")
    @classmethod
    def _validar_base_datos_url(cls, valor: SecretStr) -> SecretStr:
        """Exigeix PostgreSQL amb el controlador psycopg (v3) i una base de dades.

        Els missatges no inclouen mai la URL.
        """
        partes = urlsplit(valor.get_secret_value())
        if partes.scheme != ESQUEMA_BASE_DATOS:
            raise ValueError(
                f"La URL de la base de dades ha de fer servir l'esquema {ESQUEMA_BASE_DATOS}://."
            )
        if not partes.hostname or not partes.path.strip("/"):
            raise ValueError(
                "La URL de la base de dades ha d'indicar l'host i la base de dades."
            )
        return valor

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
