"""Router HTTP de salut: `GET /salud`.

És el primer router del sistema i fixa el patró per a tots els altres
(vegeu `motoclub.main`):

- El router s'exposa amb una fàbrica, `crear_router_salud`, que rep com a
  paràmetre la dependència FastAPI que construeix el cas d'ús. Així el
  router no coneix l'arrel de composició, ni `app.state`, ni el prefix
  `/api`: tot això ho decideix `motoclub.main`.
- Els esquemes de Pydantic són només aquí. El router converteix el DTO de
  l'aplicació en l'esquema de resposta.

L'endpoint és públic (no exposa cap dada personal) i síncron: la consulta a
la base de dades és síncrona i FastAPI l'executa al *threadpool*. El cos
només té els dos estats; el detall dels errors va al log del servidor.
"""

from collections.abc import Callable
from http import HTTPStatus
from typing import Annotated, Self

from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel, ConfigDict

from motoclub.modulos.auditoria_admin.aplicacion.consultar_salud import (
    ConsultarSalud,
    EstadoAplicacion,
    EstadoComponente,
    EstadoSalud,
)

RUTA_SALUD = "/salud"


class EsquemaSalud(BaseModel):
    """Cos de la resposta de `GET /salud`."""

    model_config = ConfigDict(frozen=True)

    estado: EstadoAplicacion
    base_datos: EstadoComponente

    @classmethod
    def desde_dto(cls, dto: EstadoSalud) -> Self:
        """Converteix el DTO de l'aplicació en l'esquema de resposta."""
        return cls(estado=dto.estado, base_datos=dto.base_datos)


def crear_router_salud(
    obtener_consultar_salud: Callable[..., ConsultarSalud],
) -> APIRouter:
    """Crea el router de salut.

    `obtener_consultar_salud` és una dependència FastAPI (pot rebre la
    `Request` o altres dependències) que retorna el cas d'ús ja muntat.
    """
    router = APIRouter(tags=["salud"])

    @router.get(
        RUTA_SALUD,
        summary="Estat de l'aplicació i de la base de dades",
        response_model=EsquemaSalud,
        responses={
            HTTPStatus.OK.value: {
                "description": "L'aplicació i la base de dades funcionen.",
            },
            HTTPStatus.SERVICE_UNAVAILABLE.value: {
                "model": EsquemaSalud,
                "description": "La base de dades no respon: l'aplicació està "
                "degradada.",
            },
        },
    )
    def consultar_salud(
        respuesta: Response,
        caso_de_uso: Annotated[ConsultarSalud, Depends(obtener_consultar_salud)],
    ) -> EsquemaSalud:
        """Retorna 200 si tot funciona i 503 si l'aplicació està degradada.

        La resposta no es pot desar a cap memòria cau (`no-store`): ha de
        reflectir sempre l'estat actual.
        """
        respuesta.headers["Cache-Control"] = "no-store"
        estado = caso_de_uso.ejecutar()
        if estado.estado is EstadoAplicacion.DEGRADADO:
            respuesta.status_code = HTTPStatus.SERVICE_UNAVAILABLE
        return EsquemaSalud.desde_dto(estado)

    return router
