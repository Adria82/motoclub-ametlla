"""El domini i l'aplicació només depenen de la biblioteca estàndard (ADR-0009).

Complementa els contractes `dominio-puro` i `aplicacion-pura`, que només
prohibeixen una llista tancada de paquets. Que la comprovació detecta les
infraccions ho demostra `test_contratos_detectan_infracciones.py`.
"""

from .dependencias_externas import (
    buscar_dependencias_no_estandar,
    construir_grafo,
    modulos_de_capas_puras,
)


def test_dominio_y_aplicacion_solo_dependen_de_la_biblioteca_estandar() -> None:
    grafo = construir_grafo()

    # Evita que el test passi en buit si canvia l'estructura dels mòduls.
    assert modulos_de_capas_puras(grafo)
    dependencias = buscar_dependencias_no_estandar(grafo)

    assert not dependencias, "\n".join(str(d) for d in dependencias)
