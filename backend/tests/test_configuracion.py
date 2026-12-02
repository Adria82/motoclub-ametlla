"""Tests de la configuració per variables d'entorn."""

import pytest
from pydantic import SecretStr, ValidationError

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


# --- URL de la base de dades -------------------------------------------------

URL_SECRETA = "postgresql+psycopg://usuario:clave-muy-secreta@127.0.0.1:5432/bd"


def test_la_url_de_base_de_datos_es_obligatoria(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("MOTOCLUB_BASE_DATOS_URL")

    with pytest.raises(ValidationError, match="base_datos_url"):
        Configuracion()


def test_la_url_de_base_de_datos_se_lee_del_entorno_como_secreto(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("MOTOCLUB_BASE_DATOS_URL", URL_SECRETA)

    configuracion = Configuracion()

    assert isinstance(configuracion.base_datos_url, SecretStr)
    assert configuracion.base_datos_url.get_secret_value() == URL_SECRETA


def test_la_url_de_base_de_datos_no_aparece_al_mostrar_la_configuracion() -> None:
    configuracion = Configuracion(base_datos_url=URL_SECRETA)

    for texto in (
        repr(configuracion),
        str(configuracion),
        repr(configuracion.base_datos_url),
    ):
        assert "clave-muy-secreta" not in texto
        assert URL_SECRETA not in texto


@pytest.mark.parametrize(
    "url",
    [
        "postgresql://usuario:clave-muy-secreta@127.0.0.1:5432/bd",
        "sqlite:///clave-muy-secreta.db",
        "postgresql+psycopg://usuario:clave-muy-secreta@127.0.0.1:5432",
        "postgresql+psycopg:///bd-clave-muy-secreta",
    ],
    ids=["sin-controlador-psycopg", "otro-motor", "sin-base-de-datos", "sin-host"],
)
def test_rechaza_urls_no_admitidas_sin_mostrarlas(url: str) -> None:
    with pytest.raises(ValidationError) as error:
        Configuracion(base_datos_url=url)

    assert "clave-muy-secreta" not in str(error.value)


def test_los_errores_de_validacion_no_muestran_la_url(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    # Un error d'un altre camp tampoc no ha de mostrar els valors rebuts.
    monkeypatch.setenv("MOTOCLUB_BASE_DATOS_URL", URL_SECRETA)
    monkeypatch.setenv("MOTOCLUB_ENTORNO", "produccion")
    monkeypatch.setenv("MOTOCLUB_DEPURACION", "true")

    with pytest.raises(ValidationError) as error:
        Configuracion()

    assert "clave-muy-secreta" not in str(error.value)
