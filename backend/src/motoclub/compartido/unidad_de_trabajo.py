"""Port genèric de la unitat de treball (transaccions controlades pel cas d'ús).

És una part **pura** de `motoclub.compartido`: només depèn de la biblioteca
estàndard. Per això el poden importar el `dominio` i l'`aplicacion` de
qualsevol mòdul (ADR-0009); `tests/arquitectura/` ho comprova.

Patró d'ús:

- Cada mòdul, quan tingui repositoris, defineix al seu `aplicacion` un port
  que estén `UnidadDeTrabajo` amb els seus repositoris com a atributs (p. ex.
  `fuentes: RepositorioFuentes`). La implementació és a la seva
  `infraestructura` i hereta de
  `motoclub.compartido.persistencia.UnidadDeTrabajoSqlAlchemy`.
- El cas d'ús rep una fàbrica (`Callable[[], <la seva unitat de treball>]`),
  que munta l'arrel de composició (`motoclub.main`), i decideix quan es
  confirma:

  ```python
  with self._unidad_de_trabajo() as uow:
      uow.fuentes.agregar(fuente)
      uow.confirmar()
  ```

- Tot el que no s'hagi confirmat es desfà en sortir del bloc, també si hi ha
  una excepció.
- No hi ha transaccions entre mòduls: cada fatxada confirma la seva.
"""

from types import TracebackType
from typing import Protocol, Self


class UnidadDeTrabajo(Protocol):
    """Transacció d'un cas d'ús, com a gestor de context.

    - `__enter__` comença la unitat de treball i la retorna.
    - `confirmar()` fa persistents els canvis fets fins aquell moment. Es pot
      cridar més d'una vegada dins del mateix bloc.
    - `__exit__` desfà el que no s'hagi confirmat (també si hi ha una
      excepció, que no s'amaga mai) i allibera els recursos.

    **No és reentrant:** una mateixa instància no es pot obrir dues vegades
    alhora. Sí que es pot tornar a obrir després de sortir-ne.
    """

    def __enter__(self) -> Self:
        """Comença la unitat de treball."""
        ...

    def __exit__(
        self,
        tipo: type[BaseException] | None,
        valor: BaseException | None,
        traza: TracebackType | None,
    ) -> None:
        """Desfà el que no s'hagi confirmat i allibera els recursos."""
        ...

    def confirmar(self) -> None:
        """Confirma els canvis fets fins ara dins de la unitat de treball."""
        ...
