# ADR-0001 — Monòlit modular amb capes internes

- **Estat:** Acceptat
- **Data:** 2026-11-27

## Motiu

La plataforma té tres àrees (pública, socis i gestió) que comparteixen
model de domini, i un equip molt petit. Cal una estructura que mantingui
els límits entre àmbits de negoci clars sense el cost operatiu dels
microserveis, i que permeti canviar proveïdors (pagaments, identitat,
emmagatzematge) sense tocar les regles de negoci.

## Decisió

- **Monòlit modular**: un sol backend FastAPI amb set mòduls
  (`identidad_acceso`, `socios_familias`, `cuotas_pagos`, `actividades`,
  `patrimonio_historico`, `comunicaciones`, `auditoria_admin`).
- Cada mòdul té tres capes: `dominio`, `aplicacion` i `infraestructura`.
- **Les dependències apunten sempre cap al domini**
  (`infraestructura → aplicacion → dominio`). El domini no depèn de cap
  framework.
- Entre mòduls, només es fa servir la fatxada d'`aplicacion` o els
  esdeveniments de domini.
- Les regles es comproven automàticament amb **import-linter** al CI.

## Alternatives considerades

- **Microserveis:** massa cost d'operació i desplegament per a l'equip i
  per al volum previst.
- **Monòlit per capes globals** (`dominio/`, `aplicacion/`… a l'arrel, sense
  mòduls): barreja àmbits de negoci i fa més difícil separar-los més
  endavant.
- **Sense comprovació automàtica:** les regles s'acaben trencant sense que
  ningú se n'adoni.

## Conseqüències

- (+) Les regles de negoci es poden provar sense base de dades ni HTTP.
- (+) Canviar de proveïdor afecta només `infraestructura`.
- (+) Si mai cal, un mòdul es pot extreure com a servei.
- (−) Més fitxers i més codi d'adaptació (DTO, mapatges) que en un CRUD
  directe.
