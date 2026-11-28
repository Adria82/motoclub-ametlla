"""Capa d'infraestructura del mòdul `comunicaciones`.

Conté els adaptadors que implementen els ports d'`aplicacion` i `dominio`:
API HTTP (`http/`), persistència (`persistencia/`) i integracions amb
proveïdors externs (`integraciones/`).

Pot dependre d'`aplicacion` i de `dominio` d'aquest mateix mòdul.
"""
