"""Mòdul `patrimonio_historico`.

Responsabilitat: arxiu històric, fonts, col·leccions, multimèdia, notícies i moderació.

Capes: `dominio` (regles de negoci, Python pur), `aplicacion` (casos d'ús,
DTO, ports i fatxada pública) i `infraestructura` (HTTP, persistència i
integracions). Els altres mòduls només poden fer servir la fatxada
d'`aplicacion` o els esdeveniments de domini d'aquest mòdul.
"""
