# ADR-0009 — Dependències permeses per capa

- **Estat:** Acceptat
- **Data:** 2026-11-30

## Motiu

L'[ADR-0001](0001-monolit-modular-amb-capes.md) fixa que les dependències
apunten cap al domini, però deixa obertes dues preguntes:

- Quines biblioteques externes pot fer servir la capa `aplicacion`. En
  concret, si els DTO poden ser models de Pydantic.
- Fins on arriba la regla entre mòduls quan una dependència és indirecta.
  Per exemple, quan el domini d'un mòdul importa l'aplicació d'un altre.

Una regla ambigua l'acaba interpretant cada desenvolupament a la seva
manera. Aquest ADR la concreta perquè import-linter i els tests la puguin
comprovar sense excepcions.

## Decisió

### Dependències de cada capa

| Capa | Pot importar | No pot importar |
|---|---|---|
| `dominio` | La biblioteca estàndard de Python, el seu propi mòdul (només `dominio`) i les parts pures de `motoclub.compartido` | Cap biblioteca externa. Cap altra capa de cap mòdul. `motoclub.main` ni `motoclub.compartido.configuracion` |
| `aplicacion` | La biblioteca estàndard de Python, el `dominio` del seu mòdul, la fatxada d'`aplicacion` d'altres mòduls i les parts pures de `motoclub.compartido` | Cap biblioteca externa (tampoc Pydantic). Cap `infraestructura`. El `dominio` d'altres mòduls. `motoclub.main` ni `motoclub.compartido.configuracion` |
| `infraestructura` | `aplicacion` i `dominio` del seu mòdul, la fatxada d'`aplicacion` d'altres mòduls, `motoclub.compartido` i les biblioteques tecnològiques (FastAPI, Starlette, Pydantic, SQLAlchemy…) | El `dominio` ni la `infraestructura` d'altres mòduls |
| `motoclub.main` (arrel de composició) | La `infraestructura` i l'`aplicacion` de cada mòdul, i `motoclub.compartido` | El `dominio` de cap mòdul |
| `motoclub.compartido` | La biblioteca estàndard i biblioteques externes (només a les parts que no són pures, com la configuració) | Cap mòdul de `motoclub.modulos` ni `motoclub.main` |

Cap capa de cap mòdul no pot importar `motoclub.main`. Només l'importa qui
arrenca l'aplicació.

Definicions:

- **"Python pur"** vol dir **només la biblioteca estàndard**.
- **Parts pures de `compartido`:** els mòduls de `motoclub.compartido` que
  només depenen de la biblioteca estàndard, directament o indirectament.
  `motoclub.compartido.configuracion` no ho és mai.
- **Importacions dinàmiques:** `dominio` i `aplicacion` no poden fer servir
  `importlib` ni `__import__`. Les anàlisis estàtiques no les veuen, i
  servirien per saltar-se les regles.

Abast directe o indirecte de cada regla:

- **Directes i indirectes:** la puresa de `dominio` i `aplicacion` (només
  la biblioteca estàndard, cap framework, ni la configuració, ni
  `infraestructura`, ni `motoclub.main`), la prohibició que el domini
  depengui de l'aplicació de cap mòdul, i l'ordre de les capes. Si el
  domini importa un mòdul de `compartido` i aquest importa Pydantic, la
  regla es trenca igualment.
- **Només directes:** l'aïllament del `dominio` i de la `infraestructura`
  de cada mòdul respecte dels altres mòduls i de `motoclub.main`. Passar
  per la fatxada és legítim i arriba indirectament al domini de l'altre
  mòdul (`A.aplicacion → B.aplicacion → B.dominio`, o
  `main → A.infraestructura → A.dominio`).

### Contingut de cada capa

- **DTO, ordres i resultats** de l'aplicació: `dataclasses` de la
  biblioteca estàndard (preferentment `frozen=True`).
- **Pydantic** només es fa servir a infraestructura, per validar,
  serialitzar i deserialitzar dades als adaptadors (esquemes HTTP,
  configuració, missatges de proveïdors). L'adaptador converteix l'esquema
  de Pydantic en el DTO de l'aplicació, i a l'inrevés.
- **Les regles i les invariants de negoci les protegeix el domini**, encara
  que infraestructura ja hagi validat la forma de les dades. La validació
  de Pydantic no substitueix mai la del domini.
- **Els ports es defineixen a la capa interior que els necessita**: els
  repositoris al `dominio`, i els serveis externs (correu, pagaments,
  emmagatzematge…) a l'`aplicacion`. Les implementacions sempre són a
  `infraestructura`.

### Esdeveniments de domini entre mòduls

De moment, un mòdul no pot importar res del `dominio` d'un altre, tampoc
els esdeveniments. Quan aparegui el primer esdeveniment que un altre mòdul
hagi de consumir, es decidirà amb un ADR nou com s'exposen (per exemple,
un submòdul públic d'esdeveniments o la fatxada d'`aplicacion`).

### Comprovació automàtica

- **import-linter** (`backend/pyproject.toml`, `[tool.importlinter]`)
  comprova:
  - les capes;
  - el domini i l'aplicació sense frameworks;
  - el nucli compartit;
  - que només l'arrel importa `motoclub.main`;
  - l'aïllament de cada mòdul.

  Té les dependències externes incloses a l'anàlisi.
- **Tests d'arquitectura** (`backend/tests/arquitectura/`) comproven:
  - que `dominio` i `aplicacion` només depenen de la biblioteca estàndard,
    també indirectament. És una llista blanca, i fa servir el graf
    d'importacions de `grimp`, la biblioteca en què es basa import-linter,
    declarada com a dependència de desenvolupament;
  - que `dominio` i `aplicacion` no fan importacions dinàmiques;
  - que cada mòdul té l'estructura i els contractes que li toquen;
  - que els contractes detecten les infraccions i admeten els casos
    permesos.
- Tot s'executa al job `backend` del CI. Un contracte o un test que falla
  bloqueja el PR.

## Alternatives considerades

- **DTO de Pydantic a l'aplicació:** és més pràctic perquè valida i
  serialitza sense codi de conversió, però lliga els casos d'ús a una
  biblioteca externa i barreja la validació de la forma amb les regles de
  negoci.
- **Llista de frameworks prohibits sense llista blanca:** és més senzilla,
  però deixa entrar qualsevol biblioteca externa que no s'hagi previst.
- **Comprovar només les importacions directes:** el domini podria arribar
  a l'aplicació o al domini d'un altre mòdul a través d'intermediaris.

## Conseqüències

- (+) Els casos d'ús es poden provar i reutilitzar sense cap framework.
- (+) Canviar FastAPI, Pydantic o SQLAlchemy afecta només
  `infraestructura`.
- (+) La regla no admet interpretacions: si una importació no és a la
  taula, el CI falla. L'abast directe o indirecte de cada regla és el que
  descriu la secció anterior.
- (−) Cal escriure codi de conversió entre els esquemes de Pydantic i els
  DTO de l'aplicació.
- (−) Cada mòdul nou necessita els seus contractes d'aïllament. Un test
  avisa si en falta algun.
- (−) Afegir una biblioteca externa al domini o a l'aplicació exigeix un
  ADR nou.
