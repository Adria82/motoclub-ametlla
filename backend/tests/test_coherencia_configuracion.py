"""Coherència entre els fitxers de configuració de l'entorn (sense BD).

Els valors de PostgreSQL es repeteixen a diversos fitxers que no es poden
referenciar entre si: `docker-compose.yml`, `.env.example` de l'arrel,
`backend/.env.example` i el job `backend` del CI. Aquests tests detecten que
algun s'ha canviat sense actualitzar els altres. També comproven els noms
fixos de `docker-compose.yml` (projecte i volum de dades) que cita la
documentació.

Els YAML es llegeixen amb `yaml.safe_load` (sense construir objectes Python).
"""

import re
from pathlib import Path
from typing import Any

import pytest
import yaml
from sqlalchemy.engine import URL, make_url

DIRECTORIO_BACKEND = Path(__file__).resolve().parents[1]
DIRECTORIO_RAIZ = DIRECTORIO_BACKEND.parent

DOCKER_COMPOSE = DIRECTORIO_RAIZ / "docker-compose.yml"
WORKFLOW_CI = DIRECTORIO_RAIZ / ".github" / "workflows" / "ci.yml"
ENV_EJEMPLO_RAIZ = DIRECTORIO_RAIZ / ".env.example"
ENV_EJEMPLO_BACKEND = DIRECTORIO_BACKEND / ".env.example"

# Imatge oficial Debian fixada per versió major.menor i digest.
PATRON_IMAGEN = re.compile(
    r"^postgres:(?P<version>\d+\.\d+)-(?P<variante>[a-z]+)@sha256:[0-9a-f]{64}$"
)

# Noms fixos que cita la documentació (sense el prefix del directori).
NOMBRE_PROYECTO_COMPOSE = "motoclub"
NOMBRE_VOLUMEN_DATOS = "motoclub_pg_datos"
DESTINO_DATOS_POSTGRES = "/var/lib/postgresql"


def _leer_yaml(ruta: Path) -> dict[str, Any]:
    with ruta.open(encoding="utf-8") as fichero:
        contenido = yaml.safe_load(fichero)
    assert isinstance(contenido, dict), f"{ruta.name} no és un document YAML"
    return contenido


def _leer_env(ruta: Path) -> dict[str, str]:
    """Llegeix les assignacions `CLAU=valor` (sense comentaris) d'un `.env`."""
    variables: dict[str, str] = {}
    for linea in ruta.read_text(encoding="utf-8").splitlines():
        linea = linea.strip()
        if linea and not linea.startswith("#"):
            clave, separador, valor = linea.partition("=")
            assert separador, f"Línia sense '=' a {ruta.name}: {clave}"
            variables[clave.strip()] = valor.strip()
    return variables


@pytest.fixture(scope="module")
def docker_compose() -> dict[str, Any]:
    return _leer_yaml(DOCKER_COMPOSE)


@pytest.fixture(scope="module")
def servicio_compose(docker_compose: dict[str, Any]) -> dict[str, Any]:
    return docker_compose["services"]["postgres"]


@pytest.fixture(scope="module")
def job_backend() -> dict[str, Any]:
    return _leer_yaml(WORKFLOW_CI)["jobs"]["backend"]


def _volumen_de_datos(servicio: dict[str, Any]) -> str:
    """Retorna la clau del volum muntat al directori de dades de PostgreSQL.

    Accepta la sintaxi curta (`origen:destí[:mode]`) i la llarga (diccionari
    amb `source` i `target`) dels muntatges de Compose.
    """
    origenes: list[str] = []
    for montaje in servicio["volumes"]:
        if isinstance(montaje, dict):
            origen, destino = montaje.get("source"), montaje.get("target")
        else:
            origen, _, resto = str(montaje).partition(":")
            destino = resto.split(":", 1)[0]
        if destino == DESTINO_DATOS_POSTGRES:
            origenes.append(str(origen))
    assert len(origenes) == 1, f"Cal un únic muntatge a {DESTINO_DATOS_POSTGRES}"
    return origenes[0]


def _url_backend_ejemplo() -> URL:
    return make_url(_leer_env(ENV_EJEMPLO_BACKEND)["MOTOCLUB_BASE_DATOS_URL"])


def test_la_imagen_esta_fijada_por_version_y_digest_y_no_es_alpine(
    servicio_compose: dict[str, Any],
) -> None:
    coincidencia = PATRON_IMAGEN.fullmatch(servicio_compose["image"])

    assert coincidencia, "La imatge ha de ser postgres:<major.menor>-<variant>@sha256"
    assert "alpine" not in coincidencia["variante"]


def test_la_imagen_del_ci_es_la_misma_que_la_de_docker_compose(
    servicio_compose: dict[str, Any], job_backend: dict[str, Any]
) -> None:
    assert job_backend["services"]["postgres"]["image"] == servicio_compose["image"]


def test_el_proyecto_de_docker_compose_se_llama_motoclub(
    docker_compose: dict[str, Any],
) -> None:
    # Sense `name`, Compose faria servir el nom de la carpeta del repositori.
    assert docker_compose.get("name") == NOMBRE_PROYECTO_COMPOSE


def test_el_volumen_de_datos_tiene_nombre_explicito(
    docker_compose: dict[str, Any], servicio_compose: dict[str, Any]
) -> None:
    clave = _volumen_de_datos(servicio_compose)
    volumenes = docker_compose.get("volumes") or {}

    # Ha de ser un volum amb nom declarat, no un directori de l'amfitrió.
    assert clave in volumenes, f"El volum {clave} no és a `volumes:`"
    assert (volumenes[clave] or {}).get("name") == NOMBRE_VOLUMEN_DATOS
    assert not (volumenes[clave] or {}).get("external"), (
        "El volum de dades no pot ser `external`: `docker compose down -v` "
        "l'ha de poder esborrar"
    )


def test_las_credenciales_de_ejemplo_coinciden_con_la_url_del_backend() -> None:
    raiz = _leer_env(ENV_EJEMPLO_RAIZ)
    url = _url_backend_ejemplo()

    assert url.drivername == "postgresql+psycopg"
    assert (url.username, url.password, url.database) == (
        raiz["POSTGRES_USER"],
        raiz["POSTGRES_PASSWORD"],
        raiz["POSTGRES_DB"],
    )


def test_la_url_del_backend_apunta_al_puerto_publicado_por_docker_compose(
    servicio_compose: dict[str, Any],
) -> None:
    url = _url_backend_ejemplo()

    assert f"{url.host}:{url.port}:5432" in servicio_compose["ports"]


def test_docker_compose_lee_las_credenciales_del_env(
    servicio_compose: dict[str, Any],
) -> None:
    entorno = servicio_compose["environment"]

    for variable in ("POSTGRES_USER", "POSTGRES_PASSWORD", "POSTGRES_DB"):
        assert entorno[variable].startswith(f"${{{variable}:?"), variable


def test_el_servicio_del_ci_coincide_con_la_url_del_job(
    job_backend: dict[str, Any],
) -> None:
    servicio = job_backend["services"]["postgres"]["env"]
    url = make_url(job_backend["env"]["MOTOCLUB_BASE_DATOS_URL"])

    assert url.drivername == "postgresql+psycopg"
    assert (url.username, url.password, url.database) == (
        servicio["POSTGRES_USER"],
        servicio["POSTGRES_PASSWORD"],
        servicio["POSTGRES_DB"],
    )
    assert url.database.endswith("_pruebas")
    assert job_backend["env"]["MOTOCLUB_EXIGIR_POSTGRES"] == "1"
