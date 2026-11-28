"""Arrel de composició i aplicació FastAPI.

Aquí es munta la injecció de dependències i es registren els routers de la
capa `infraestructura/http` de cada mòdul. De moment no n'hi ha cap.

Arrencada en desenvolupament (des de `backend/`): `uv run fastapi dev`.
"""

from importlib.metadata import version

from fastapi import FastAPI

from motoclub.compartido.configuracion import Configuracion, obtener_configuracion

TITULO_API = "API del Moto Club l'Ametlla"
VERSION_API = version("motoclub")
DESCRIPCION_API = (
    "API de la plataforma digital del Moto Club l'Ametlla: web pública, "
    "àrea privada de socis i gestió interna."
)


def crear_aplicacion(configuracion: Configuracion | None = None) -> FastAPI:
    """Crea i configura l'aplicació FastAPI.

    Si no es passa cap configuració, es llegeix de les variables d'entorn.
    Rebre-la com a paràmetre permet crear aplicacions aïllades als tests.
    """
    configuracion = configuracion or obtener_configuracion()

    documentacion = configuracion.publica_documentacion_api
    aplicacion = FastAPI(
        title=TITULO_API,
        version=VERSION_API,
        description=DESCRIPCION_API,
        debug=configuracion.depuracion,
        openapi_url="/openapi.json" if documentacion else None,
        docs_url="/docs" if documentacion else None,
        redoc_url="/redoc" if documentacion else None,
    )

    # Registre dels routers dels mòduls (s'afegiran als issues següents).

    return aplicacion


app = crear_aplicacion()
