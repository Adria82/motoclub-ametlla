"""Arrel de composició i aplicació FastAPI.

Aquí es munta la injecció de dependències i es registren els routers de la
capa `infraestructura/http` de cada mòdul.

El motor de base de dades es crea en arrencar l'aplicació (`lifespan`), es
desa a `app.state.motor` i s'allibera en aturar-la. Crear-lo no connecta a
PostgreSQL: l'API arrenca encara que la base de dades estigui aturada.

Patró dels routers (el fixa el de salut):

- Cada mòdul exposa una fàbrica `crear_router_<x>(obtener_<cas_d_us>)` que
  rep com a paràmetre una dependència FastAPI que retorna el cas d'ús.
- Aquí es defineixen aquestes dependències: llegeixen el que calgui de
  `request.app.state` (p. ex. el motor), creen els adaptadors i el cas d'ús.
  Cap router no llegeix `app.state` ni coneix aquest mòdul.
- Tots els routers es registren amb el prefix `PREFIJO_API`.
- Els tests creen el router amb una dependència que retorna el cas d'ús amb
  adaptadors falsos, sense `dependency_overrides`.

Arrencada en desenvolupament (des de `backend/`): `uv run fastapi dev`.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from importlib.metadata import version

from fastapi import FastAPI, Request

from motoclub.compartido.configuracion import Configuracion, obtener_configuracion
from motoclub.compartido.persistencia import crear_motor
from motoclub.modulos.auditoria_admin.aplicacion.consultar_salud import (
    ConsultarSalud,
)
from motoclub.modulos.auditoria_admin.infraestructura.http.salud import (
    crear_router_salud,
)
from motoclub.modulos.auditoria_admin.infraestructura.persistencia.salud import (
    ComprobadorBaseDatosSqlAlchemy,
)

PREFIJO_API = "/api"
"""Prefix comú de totes les rutes de l'API. Els routers no el coneixen."""

TITULO_API = "API del Moto Club l'Ametlla"
VERSION_API = version("motoclub")
DESCRIPCION_API = (
    "API de la plataforma digital del Moto Club l'Ametlla: web pública, "
    "àrea privada de socis i gestió interna."
)


def obtener_consultar_salud(request: Request) -> ConsultarSalud:
    """Dependència FastAPI: munta el cas d'ús de salut amb el motor de l'aplicació."""
    return ConsultarSalud(ComprobadorBaseDatosSqlAlchemy(request.app.state.motor))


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

    aplicacion.include_router(
        crear_router_salud(obtener_consultar_salud), prefix=PREFIJO_API
    )

    return aplicacion


app = crear_aplicacion()
