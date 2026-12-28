"""Tests de la unitat de treball (`UnidadDeTrabajo` i `UnidadDeTrabajoSqlAlchemy`).

Els tests sense marca no connecten a cap base de dades: comproven amb una
sessió falsa quan es fa `commit` i `close`. Els tests `postgres`
comproven, amb una base de dades real, que la unitat de treball confirma i
desfà els canvis, i que la transacció per test (`fabrica_sesiones_pruebas`,
`transaccion_de_prueba`) aïlla els tests entre si encara que el codi confirmi.

El model ORM d'aquests tests té una `MetaData` pròpia: no es registra mai a
`Base.metadata`, de manera que Alembic i la resta de tests no el veuen. La
taula es crea dins de la transacció del test i desapareix amb el `rollback`.
"""

import uuid
from unittest.mock import MagicMock

import pytest
from sqlalchemy import MetaData, func, inspect, select
from sqlalchemy.engine import URL
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from motoclub.compartido.persistencia import (
    CONVENCION_NOMBRES,
    Base,
    UnidadDeTrabajoSqlAlchemy,
)
from motoclub.compartido.unidad_de_trabajo import UnidadDeTrabajo
from tests.postgres import transaccion_de_prueba

# --- Tests sense base de dades -------------------------------------------------


class _NegocioError(Exception):
    """Excepció del test per simular un cas d'ús que falla."""


@pytest.fixture
def sesion() -> MagicMock:
    return MagicMock(spec=Session)


@pytest.fixture
def unidad(sesion: MagicMock) -> UnidadDeTrabajoSqlAlchemy:
    return UnidadDeTrabajoSqlAlchemy(lambda: sesion)


def test_cumple_el_puerto_unidad_de_trabajo(unidad: UnidadDeTrabajoSqlAlchemy) -> None:
    # Comprovació estructural: els mètodes del port existeixen i són cridables.
    puerto: UnidadDeTrabajo = unidad
    for metodo in ("__enter__", "__exit__", "confirmar"):
        assert callable(getattr(puerto, metodo))


def test_confirmar_hace_commit_y_al_salir_cierra(
    unidad: UnidadDeTrabajoSqlAlchemy, sesion: MagicMock
) -> None:
    with unidad as uow:
        assert uow is unidad
        assert uow.sesion is sesion
        uow.confirmar()
        sesion.commit.assert_called_once_with()

    sesion.close.assert_called_once_with()


def test_salir_sin_confirmar_solo_cierra_la_sesion(
    unidad: UnidadDeTrabajoSqlAlchemy, sesion: MagicMock
) -> None:
    # `close()` desfà la transacció sense caducar els objectes; un
    # `rollback()` explícit els caducaria (vegeu el test `postgres`).
    with unidad:
        pass

    sesion.commit.assert_not_called()
    sesion.rollback.assert_not_called()
    sesion.close.assert_called_once_with()


def test_una_excepcion_cierra_la_sesion_y_se_propaga(
    unidad: UnidadDeTrabajoSqlAlchemy, sesion: MagicMock
) -> None:
    with pytest.raises(_NegocioError), unidad:
        raise _NegocioError

    sesion.commit.assert_not_called()
    sesion.rollback.assert_not_called()
    sesion.close.assert_called_once_with()


def test_la_unidad_queda_cerrada_aunque_falle_el_cierre(
    unidad: UnidadDeTrabajoSqlAlchemy, sesion: MagicMock
) -> None:
    sesion.close.side_effect = _NegocioError

    with pytest.raises(_NegocioError), unidad:
        pass

    sesion.close.assert_called_once_with()
    with pytest.raises(RuntimeError, match="no està oberta"):
        _ = unidad.sesion


def test_no_es_reentrante(unidad: UnidadDeTrabajoSqlAlchemy) -> None:
    with unidad, pytest.raises(RuntimeError, match="reentrant"), unidad:
        pass


def test_se_puede_volver_a_abrir_con_una_sesion_nueva() -> None:
    sesiones = [MagicMock(spec=Session), MagicMock(spec=Session)]
    unidad = UnidadDeTrabajoSqlAlchemy(lambda: sesiones.pop(0))

    with unidad as primera:
        sesion_primera = primera.sesion
    with unidad as segunda:
        assert segunda.sesion is not sesion_primera


def test_la_sesion_no_esta_disponible_fuera_del_bloque(
    unidad: UnidadDeTrabajoSqlAlchemy,
) -> None:
    with pytest.raises(RuntimeError, match="no està oberta"):
        _ = unidad.sesion
    with unidad:
        pass
    with pytest.raises(RuntimeError, match="no està oberta"):
        unidad.confirmar()


class _UnidadConRepositorios(UnidadDeTrabajoSqlAlchemy):
    """Subclasse com les dels mòduls: crea els repositoris amb la sessió."""

    repositorio: tuple[str, Session]

    def _al_abrir(self, sesion: Session) -> None:
        self.repositorio = ("repositorio", sesion)


def test_el_gancho_crea_los_repositorios_con_la_sesion(sesion: MagicMock) -> None:
    with _UnidadConRepositorios(lambda: sesion) as uow:
        assert uow.repositorio == ("repositorio", sesion)


class _UnidadQueFallaAlAbrir(UnidadDeTrabajoSqlAlchemy):
    def _al_abrir(self, sesion: Session) -> None:
        raise _NegocioError


def test_si_el_gancho_falla_la_sesion_se_cierra(sesion: MagicMock) -> None:
    unidad = _UnidadQueFallaAlAbrir(lambda: sesion)

    with pytest.raises(_NegocioError), unidad:
        pass  # pragma: no cover - no s'hi arriba

    sesion.close.assert_called_once_with()
    with pytest.raises(RuntimeError, match="no està oberta"):
        _ = unidad.sesion


# --- Tests amb PostgreSQL -----------------------------------------------------


class _BasePrueba(DeclarativeBase):
    """Base declarativa només d'aquests tests, amb una `MetaData` pròpia."""

    metadata = MetaData(naming_convention=CONVENCION_NOMBRES)


class _RegistroPrueba(_BasePrueba):
    __tablename__ = "registros_prueba_unidad_de_trabajo"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
    texto: Mapped[str]


def test_el_modelo_de_prueba_no_esta_en_la_metadata_de_produccion() -> None:
    assert _RegistroPrueba.__table__.metadata is not Base.metadata
    assert _RegistroPrueba.__tablename__ not in Base.metadata.tables


def _crear_tabla_de_prueba(fabrica: sessionmaker[Session]) -> None:
    """Crea la taula del test dins de la transacció; ha de partir de buit."""
    with fabrica() as sesion:
        conexion = sesion.connection()
        assert not inspect(conexion).has_table(_RegistroPrueba.__tablename__)
        _BasePrueba.metadata.create_all(conexion)
        sesion.commit()


def _contar_registros(fabrica: sessionmaker[Session]) -> int:
    with fabrica() as sesion:
        return sesion.scalar(select(func.count()).select_from(_RegistroPrueba)) or 0


def _insertar(uow: UnidadDeTrabajoSqlAlchemy) -> _RegistroPrueba:
    registro = _RegistroPrueba(id=uuid.uuid4(), texto="[DEMO] registre de prova")
    uow.sesion.add(registro)
    return registro


@pytest.mark.postgres
def test_confirmar_persiste_y_los_objetos_no_caducan(
    fabrica_sesiones_pruebas: sessionmaker[Session],
) -> None:
    _crear_tabla_de_prueba(fabrica_sesiones_pruebas)

    with UnidadDeTrabajoSqlAlchemy(fabrica_sesiones_pruebas) as uow:
        registro = _insertar(uow)
        uow.confirmar()

    # `expire_on_commit=False`: es pot llegir després de tancar la sessió.
    assert registro.texto == "[DEMO] registre de prova"
    assert _contar_registros(fabrica_sesiones_pruebas) == 1


@pytest.mark.postgres
def test_leer_despues_de_confirmar_no_caduca_los_objetos(
    fabrica_sesiones_pruebas: sessionmaker[Session],
) -> None:
    # Després de `confirmar()`, una lectura obre una transacció nova. En
    # sortir, la unitat de treball no ha de caducar els objectes confirmats:
    # si ho fes, llegir-los fora del bloc llançaria `DetachedInstanceError`.
    _crear_tabla_de_prueba(fabrica_sesiones_pruebas)

    with UnidadDeTrabajoSqlAlchemy(fabrica_sesiones_pruebas) as uow:
        registro = _insertar(uow)
        uow.confirmar()
        assert uow.sesion.scalar(select(func.count()).select_from(_RegistroPrueba)) == 1

    assert registro.texto == "[DEMO] registre de prova"
    assert _contar_registros(fabrica_sesiones_pruebas) == 1


@pytest.mark.postgres
def test_sin_confirmar_o_con_excepcion_no_persiste(
    fabrica_sesiones_pruebas: sessionmaker[Session],
) -> None:
    _crear_tabla_de_prueba(fabrica_sesiones_pruebas)

    with UnidadDeTrabajoSqlAlchemy(fabrica_sesiones_pruebas) as uow:
        _insertar(uow)
        uow.sesion.flush()
    with (
        pytest.raises(_NegocioError),
        UnidadDeTrabajoSqlAlchemy(fabrica_sesiones_pruebas) as uow,
    ):
        _insertar(uow)
        uow.sesion.flush()
        raise _NegocioError

    assert _contar_registros(fabrica_sesiones_pruebas) == 0


@pytest.mark.postgres
@pytest.mark.parametrize("intento", [1, 2])
def test_cada_test_parte_de_una_base_de_datos_limpia(
    fabrica_sesiones_pruebas: sessionmaker[Session], intento: int
) -> None:
    # Les dues execucions creen la taula i hi confirmen un registre: si la
    # primera (sigui quina sigui) deixés res, la segona fallaria en crear-la.
    _crear_tabla_de_prueba(fabrica_sesiones_pruebas)

    with UnidadDeTrabajoSqlAlchemy(fabrica_sesiones_pruebas) as uow:
        _insertar(uow)
        uow.confirmar()

    assert _contar_registros(fabrica_sesiones_pruebas) == 1


@pytest.mark.postgres
def test_dos_transacciones_de_prueba_seguidas_no_se_afectan(
    url_base_datos_pruebas: URL,
) -> None:
    for _ in range(2):
        with transaccion_de_prueba(url_base_datos_pruebas) as fabrica:
            _crear_tabla_de_prueba(fabrica)
            with UnidadDeTrabajoSqlAlchemy(fabrica) as uow:
                _insertar(uow)
                uow.confirmar()
            assert _contar_registros(fabrica) == 1

    # Res no ha arribat a la base de dades de proves compartida.
    with transaccion_de_prueba(url_base_datos_pruebas) as fabrica, fabrica() as sesion:
        assert not inspect(sesion.connection()).has_table(_RegistroPrueba.__tablename__)
