"""Mòduls de negoci del monòlit modular.

Cada mòdul s'organitza en tres capes (`dominio`, `aplicacion` i
`infraestructura`) i les dependències apunten sempre cap al domini
(ADR-0001). Entre mòduls només es pot fer servir la fatxada d'`aplicacion`
d'un altre mòdul o els seus esdeveniments de domini.
"""
