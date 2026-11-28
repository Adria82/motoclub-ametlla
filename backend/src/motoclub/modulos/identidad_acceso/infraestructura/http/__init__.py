"""Adaptador HTTP del mòdul `identidad_acceso`: routers FastAPI.

Els routers validen l'entrada, comproven l'autorització (denegació per
defecte) i deleguen en els casos d'ús d'`aplicacion`. No contenen regles de
negoci.
"""
