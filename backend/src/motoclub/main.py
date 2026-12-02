"""Arrel de composició i aplicació FastAPI.

Aquí es munta la injecció de dependències i es registren els routers de la
capa `infraestructura/http` de cada mòdul. De moment no n'hi ha cap.

El motor de base de dades es crea en arrencar l'aplicació (`lifespan`), es
desa a `app.state.motor` i s'allibera en aturar-la. Crear-lo no connecta a
PostgreSQL: l'API arrenca encara que la base de dades estigui aturada.

Arrencada en desenvolupament (des de `backend/`): `uv run fastapi dev`.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from importlib.metadata import version

from fastapi import FastAPI

from motoclub.compartido.configuracion import Configuracion, obtener_configuracion
from motoclub.compartido.persistencia import crear_motor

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

    @asynccontextmanager
    async def ciclo_de_vida(instancia: FastAPI) -> AsyncIterator[None]:
        """Crea el motor de base de dades en arrencar i l'allibera en aturar."""
        motor = crear_motor(configuracion)
        instancia.state.motor = motor
        try:
            yield
        finally:
            motor.dispose()

    documentacion = configuracion.publica_documentacion_api
    aplicacion = FastAPI(
        lifespan=ciclo_de_vida,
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
