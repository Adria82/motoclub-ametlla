"""Tests de la configuració per variables d'entorn."""

import pytest
from pydantic import ValidationError

from motoclub.compartido.configuracion import (
    Configuracion,
    Entorno,
    obtener_configuracion,
)


def test_valores_por_defecto() -> None:
    configuracion = Configuracion()

    assert configuracion.entorno is Entorno.DESARROLLO
    assert configuracion.depuracion is False
    assert configuracion.documentacion_api is None
    assert configuracion.publica_documentacion_api is True


def test_lee_variables_de_entorno_con_prefijo(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MOTOCLUB_ENTORNO", "pruebas")
    monkeypatch.setenv("MOTOCLUB_DEPURACION", "true")

    configuracion = Configuracion()

    assert configuracion.entorno is Entorno.PRUEBAS
    assert configuracion.depuracion is True


def test_rechaza_la_depuracion_en_produccion(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MOTOCLUB_ENTORNO", "produccion")
    monkeypatch.setenv("MOTOCLUB_DEPURACION", "true")

    with pytest.raises(ValidationError, match="depuració"):
        Configuracion()


@pytest.mark.parametrize(
    ("entorno", "esperado"),
    [
        (Entorno.DESARROLLO, True),
        (Entorno.PRUEBAS, True),
        (Entorno.PRODUCCION, False),
    ],
)
def test_documentacion_api_por_defecto_segun_el_entorno(
    entorno: Entorno, esperado: bool
) -> None:
    assert Configuracion(entorno=entorno).publica_documentacion_api is esperado


def test_documentacion_api_explicita_tiene_prioridad() -> None:
    produccion = Configuracion(entorno=Entorno.PRODUCCION, documentacion_api=True)
    desarrollo = Configuracion(entorno=Entorno.DESARROLLO, documentacion_api=False)

    assert produccion.publica_documentacion_api is True
    assert desarrollo.publica_documentacion_api is False


def test_ignora_variables_sin_prefijo(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENTORNO", "produccion")

    assert Configuracion().entorno is Entorno.DESARROLLO


def test_rechaza_un_entorno_desconocido(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MOTOCLUB_ENTORNO", "inventado")

    with pytest.raises(ValidationError):
        Configuracion()


def test_obtener_configuracion_se_lee_una_sola_vez() -> None:
    assert obtener_configuracion() is obtener_configuracion()
