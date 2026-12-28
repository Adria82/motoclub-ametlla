# Arquitectura general i tecnològica

**Versió:** 1.1 · **Estat:** arquitectura de referència

## 1. Propòsit

Aquest document complementa la [visió del projecte](visio.md) i defineix les
bases arquitectòniques i tecnològiques de la plataforma digital del Moto
Club l'Ametlla. La visió funcional i la identitat visual Heritage Racing +
Carbonet es mantenen al document de visió.

L'objectiu és una plataforma segura, modular, mantenible i preparada per
evolucionar progressivament, evitant complexitat innecessària i
dependències irreversibles de proveïdors externs.

## 2. Arquitectura general

Una única plataforma lògica, organitzada com un **monòlit modular**, amb un
repositori comú i tres àrees diferenciades:

- **Web pública:** presentació del club, arxiu històric, notícies,
  activitats i captació de socis.
- **Àrea privada de socis:** perfil, família, carnet digital, quotes,
  renovacions, inscripcions i aportacions històriques.
- **Gestió interna:** gestió de socis, activitats, tresoreria, continguts,
  documentació i permisos.

Les tres àrees comparteixen una API i un model de domini comú. Podran tenir
desplegaments diferenciats quan això faciliti l'aïllament i redueixi la
superfície d'atac. La separació visual o de rutes **mai** substitueix
l'autorització al backend.

```mermaid
flowchart TD
    U[Visitants, socis i gestors] --> P[Protecció perimetral HTTPS / WAF]
    P --> W[Web pública]
    P --> S[Àrea de socis]
    P --> A[Gestió interna]
    W --> API[API modular FastAPI]
    S --> API
    A --> API
    API --> DB[(PostgreSQL privat)]
    API --> M[Emmagatzematge multimèdia]
    API --> I[Proveïdor d'identitat OIDC]
    API --> E[Integracions externes: pagaments i correu]
```

## 3. Pila tecnològica

| Capa | Tecnologia o enfocament |
|---|---|
| Frontend | Vue 3, TypeScript i Vuetify 4 ([ADR-0011](../adr/0011-eines-frontend.md)) |
| Experiència mòbil | Disseny adaptable, preparat per a PWA |
| Backend | Python i FastAPI, API REST modular |
| Persistència | PostgreSQL, SQLAlchemy 2 i Alembic ([ADR-0010](../adr/0010-persistencia-i-entorn-local.md)) |
| Multimèdia | Emmagatzematge d'objectes, separat de la base de dades |
| Identitat | Preferentment un proveïdor compatible amb OpenID Connect |
| Continguts | Gestor de continguts administrable; solució pendent de decidir |
| Control de versions | Git i repositori públic a GitHub ([ADR-0006](../adr/0006-repositori-public.md)) |
| Automatització | GitHub Actions amb proves i controls de seguretat |
| Documentació | MkDocs Material ([ADR-0005](../adr/0005-documentacio-mkdocs.md)) |

Es preveuen tasques asíncrones per a notificacions, tractament de fitxers i
generació de quotes o documents. Les eines concretes s'escolliran quan hi
hagi una necessitat real.

## 4. Organització funcional del backend

| Mòdul | Responsabilitat |
|---|---|
| `identidad_acceso` | Identitat, sessions, rols i permisos |
| `socios_familias` | Socis, altes, baixes, famílies, tutors i vigències |
| `cuotas_pagos` | Quotes, renovacions, pagaments, SEPA, rebuts i conciliació |
| `actividades` | Esdeveniments, inscripcions i participació |
| `patrimonio_historico` | Arxiu històric, fonts, col·leccions, multimèdia, notícies i moderació |
| `comunicaciones` | Comunicacions i notificacions |
| `auditoria_admin` | Configuració, auditoria i operacions administratives |

Els mòduls tenen responsabilitats clares i límits d'accés explícits. No
s'introduiran microserveis mentre no hi hagi una necessitat justificada.

## 5. Capes internes de cada mòdul

Cada mòdul s'organitza en tres capes, i **les dependències apunten sempre
cap al domini** ([ADR-0001](../adr/0001-monolit-modular-amb-capes.md)).

```mermaid
flowchart LR
    INF[infraestructura<br/>HTTP, persistència, integracions] --> APP[aplicacion<br/>casos d'ús, DTO, ports]
    APP --> DOM[dominio<br/>entitats, regles, esdeveniments]
    INF --> DOM
```

| Capa | Conté | Pot dependre de |
|---|---|---|
| `dominio` | Entitats, objectes valor, regles i invariants de negoci, esdeveniments de domini, ports de repositori | Només la biblioteca estàndard de Python i les parts pures de `compartido` |
| `aplicacion` | Casos d'ús, DTO, ordres i resultats (`dataclasses`), ports de serveis externs, fatxada pública del mòdul | `dominio` del seu mòdul, fatxada d'`aplicacion` d'altres mòduls, biblioteca estàndard i parts pures de `compartido` |
| `infraestructura` | Routers FastAPI i esquemes Pydantic (`http/`), models i repositoris SQLAlchemy (`persistencia/`), adaptadors de proveïdors (`integraciones/`) | `aplicacion` i `dominio` del seu mòdul, fatxada d'`aplicacion` d'altres mòduls, `compartido` i biblioteques tecnològiques |

La taula completa, amb el que cada capa **no** pot importar, és a
l'[ADR-0009](../adr/0009-dependencies-permeses-per-capa.md). En resum:

- **"Python pur" vol dir només la biblioteca estàndard.** Ni el domini ni
  l'aplicació poden importar cap biblioteca externa, tampoc Pydantic.
- **Pydantic és només d'infraestructura.** Valida, serialitza i deserialitza
  als adaptadors, que converteixen els esquemes en DTO de l'aplicació.
- **El domini protegeix les invariants de negoci** encara que la
  infraestructura ja hagi validat la forma de les dades.
- **Els ports es defineixen a la capa interior que els necessita**
  (repositoris al domini i serveis externs a l'aplicació). Les
  implementacions són a infraestructura.
- La puresa del domini i de l'aplicació i l'ordre de les capes es comproven
  per a les dependències **directes i indirectes**. L'aïllament entre
  mòduls només es comprova per a les directes, perquè passar per la fatxada
  és legítim.
- **Parts pures de `compartido`:** les que només depenen de la biblioteca
  estàndard. La configuració no ho és mai.
- El domini i l'aplicació no poden fer importacions dinàmiques (`importlib`,
  `__import__`). Cap capa de cap mòdul no pot importar `motoclub.main`.

Regles entre mòduls:

- Un mòdul només pot fer servir la **fatxada d'`aplicacion`** d'un altre
  mòdul.
- Mai pot importar el `dominio` ni la `infraestructura` d'un altre mòdul.
  De moment, tampoc els seus esdeveniments de domini. La manera d'exposar-los
  es decidirà amb un ADR quan n'hi hagi el primer.
- El codi realment comú va a `motoclub/compartido/`, sense lògica de negoci
  de cap mòdul. `compartido` no importa cap mòdul. Hi ha la configuració i
  la persistència comuna (`Base`, el motor, la fàbrica de sessions i
  `UnidadDeTrabajoSqlAlchemy`), que no són parts pures
  ([ADR-0010](../adr/0010-persistencia-i-entorn-local.md)), i el port
  `UnidadDeTrabajo`, que sí que ho és
  ([ADR-0017](../adr/0017-esquemes-unitat-de-treball-i-aillament-dels-tests.md)).
- La injecció de dependències es munta a l'arrel de composició
  (`motoclub/main.py`). L'arrel pot importar la `infraestructura` i
  l'`aplicacion` dels mòduls, però mai el seu `dominio`.

Aquestes regles les comproven **import-linter** (`[tool.importlinter]` a
`backend/pyproject.toml`) i els tests d'arquitectura de `backend/tests/`,
al job `backend` del CI. Un contracte o un test trencat bloqueja el PR. Cada
mòdul nou necessita els seus contractes d'aïllament, i un test avisa si en
falta algun.

Estructura prevista:

```text
backend/
├── pyproject.toml
├── migraciones/                   Alembic: una sola cadena de migracions
├── src/motoclub/
│   ├── main.py                    arrel de composició i aplicació FastAPI
│   ├── compartido/                configuració i persistència
│   └── modulos/
│       └── <modulo>/
│           ├── dominio/
│           ├── aplicacion/
│           └── infraestructura/
│               ├── http/
│               ├── persistencia/
│               └── integraciones/
└── tests/
```

El frontend s'organitza per àrees (`areas/publica`, `areas/socios`,
`areas/gestion`) i un `compartido/` amb el tema visual, els components comuns,
les traduccions i el client de l'API:

```text
frontend/
├── src/
│   ├── main.ts                    arrel de composició
│   ├── router/                    enrutador i títol de la pestanya
│   ├── plugins/                   configuració de Vuetify
│   ├── areas/
│   │   └── <area>/                publica, socios, gestion
│   │       ├── rutas.ts           rutes de l'àrea (pàgines a demanda)
│   │       ├── paginas/
│   │       └── componentes/       components propis de l'àrea
│   └── compartido/
│       ├── i18n/                  vue-i18n; textos en català a mensajes/ca.ts
│       ├── tema/                  tema visual
│       ├── componentes/           components usats per més d'una àrea
│       └── api/                   client de l'API (cliente.ts) i un fitxer per recurs
└── tests/                         mateixa estructura que src/
```

### Persistència comuna

Les regles de persistència dels mòduls són a
l'[ADR-0017](../adr/0017-esquemes-unitat-de-treball-i-aillament-dels-tests.md):

- **Un esquema de PostgreSQL per mòdul**, amb el mateix nom que el mòdul
  (`patrimonio_historico.fuentes`). La primera migració del mòdul el crea.
  Hi ha una sola cadena de migracions i un sol `Base.metadata`;
  `alembic_version` és a l'esquema per defecte (`public`).
- **Cap clau forana ni relació ORM entre mòduls.** Una entitat d'un altre
  mòdul es referencia pel seu identificador.
- **Noms:** taules en `snake_case`, en castellà, en plural i sense prefix.
  Clau primària `id` UUID generada al domini. Les restriccions segueixen la
  `naming_convention` de `Base`.
- **Unitat de treball:** el port pur `UnidadDeTrabajo`
  (`compartido/unidad_de_trabajo.py`) és un gestor de context amb
  `confirmar()`; el que no es confirma es desfà en sortir. Cada mòdul
  l'amplia a la seva `aplicacion` amb els seus repositoris, i
  `UnidadDeTrabajoSqlAlchemy` (`compartido/persistencia.py`) n'és la base de
  la implementació.

```mermaid
flowchart LR
    MAIN[main.py<br/>fàbrica de sessions] -->|fàbrica de la UdT| DEP[dependència FastAPI]
    DEP --> CU[cas d'ús]
    CU -->|with uow: ... uow.confirmar()| UDT[UnidadDeTrabajo del mòdul]
    UDT --> REP[repositoris del mòdul]
```

- El **cas d'ús** decideix on comença i on es confirma la transacció. Una
  operació sobre diversos repositoris del mateix mòdul fa servir una sola
  unitat de treball.
- **No hi ha transaccions entre mòduls:** cada fatxada confirma la seva
  part.

### Comunicació entre el frontend i l'API

- **Rutes de l'API.** Totes les rutes de l'API comencen per `/api`. El prefix
  l'aplica només l'arrel de composició (`main.py`). Els routers dels mòduls
  declaren les rutes sense prefix.
- **Routers.** Cada router s'exposa amb una fàbrica
  (`crear_router_<recurs>(obtener_<cas_d_us>)`) que rep una dependència de
  FastAPI que retorna el cas d'ús. És l'arrel de composició qui munta
  aquesta dependència amb els adaptadors reals. Així el router no coneix
  l'estat de l'aplicació, i els tests li passen un cas d'ús amb dobles.
- **Crides des del frontend.** Els components no criden mai `fetch`
  directament: ho fan a través de `compartido/api/`.
  - El client fa servir `fetch` nativ i rutes relatives a `/api`.
  - Té un temps d'espera i no llança excepcions: retorna un resultat
    discriminat (resposta o sense connexió).
  - Cada recurs valida el cos que rep.
- **Desenvolupament i producció.**
  - En desenvolupament, el proxy de Vite redirigeix `/api` cap al backend,
    i així el frontend i l'API comparteixen origen sense CORS.
  - Com se serviran tots dos a producció depèn de l'allotjament
    (decisió pendent, §12).
- **Endpoint de salut.** `GET /api/salud` (mòdul `auditoria_admin`) és
  públic. Només retorna l'estat global i el de la base de dades, sense cap
  detall intern: `200` si tot funciona i `503` si la base de dades no
  respon.

Cap text visible no s'escriu directament a una plantilla: tot passa per
i18n, i ho comprova el linter. Les rutes de socis i de gestió encara no
estan protegides. Quan ho estiguin, la protecció al frontend només serà
per a la navegació: l'autorització la fa sempre el backend.

## 6. Arxiu històric i gestió de continguts

L'arxiu històric és un domini central del projecte. No es tracta com una
col·lecció d'articles independents, sinó com un conjunt d'entitats
relacionades: esdeveniments, persones, llocs, fonts, col·leccions,
fotografies, documents i testimonis.

La cronologia, les fitxes d'esdeveniments i les col·leccions temàtiques
reutilitzen el mateix patrimoni documental. Els continguts són
administrables sense modificar el codi.

Es conserven els originals, les seves metadades, la procedència i els drets
de publicació. Les aportacions dels socis són privades fins que es revisen i
s'aproven. Les dades històriques públiques estan separades de la informació
personal dels socis.

El contracte de dades de l'arxiu i la proposta de model de domini per a M2
són a [Arxiu històric](arxiu-historic.md).

## 7. Socis, quotes i pagaments

La plataforma permetrà sol·licitar l'alta i renovar la condició de soci des
de la web. Les quotes domiciliades seguiran un circuit SEPA; les no
domiciliades es podran pagar amb una passarel·la externa.

La lògica de membres està desacoblada del proveïdor de pagaments.
L'aprovació de l'alta, l'estat de la quota i la vigència de la condició de
soci són conceptes diferents.

No es desaran dades de targetes. El backend determina els imports i
confirma els cobraments mitjançant notificacions verificades del proveïdor,
amb protecció davant de duplicats i traçabilitat. L'elecció de banc,
passarel·la i operativa SEPA queda pendent.

## 8. Seguretat i privadesa per disseny

La seguretat és un requisit transversal i prioritari, no un mòdul opcional.

- Autenticació amb usuari i contrasenya o delegada, preferentment via OIDC,
  amb MFA obligatori per al personal administratiu.
- Autorització per rols, permisos i recurs, amb mínim privilegi i denegació
  per defecte. Cada soci només accedeix a les dades que li corresponen.
- Sessions segures amb galetes HttpOnly, Secure i SameSite, amb protecció
  CSRF quan correspongui.
- HTTPS, validació d'entrades, protecció perimetral, limitació de peticions
  i polítiques de seguretat del navegador.
- Base de dades sense exposició pública, xifratge en trànsit i en repòs,
  secrets fora del repositori i còpies de seguretat amb restauració provada.
- Validació, anàlisi i quarantena de fitxers abans de publicar-los.
- Auditoria de les operacions sensibles, els canvis de permisos i les
  operacions econòmiques.
- Compliment del RGPD i de la LOPDGDD, minimització de dades i protecció
  especial de menors i imatges.
- Desenvolupament segur basat en OWASP ASVS i OWASP API Security Top 10,
  amb proves d'autorització, anàlisi de codi i dependències, detecció de
  secrets i revisió humana dels canvis crítics.

L'administració tècnica no implica automàticament accés a tota la
informació personal o financera. Els rols i permisos es concretaran segons
les responsabilitats reals del club.

## 9. Repositori i documentació

Repositori públic a GitHub, amb `main` protegida i els jobs del CI com a
checks obligatoris ([ADR-0002](../adr/0002-github-i-flux-de-treball.md),
[ADR-0006](../adr/0006-repositori-public.md)):

```text
App/
├── CLAUDE.md                 instruccions per a Claude Code
├── README.md
├── SECURITY.md
├── mkdocs.yml
├── docker-compose.yml        PostgreSQL local
├── .env.example              credencials locals de PostgreSQL (exemple)
├── docker/                   scripts d'inicialització de PostgreSQL
├── .github/                  CI, plantilles d'issue i de PR
├── .claude/                  agents, skills i permisos
├── base-coneixement/         memòria permanent de l'arquitecte
├── docs/
│   ├── projecte/             visió, arquitectura i pla de treball
│   ├── adr/                  decisions d'arquitectura
│   └── contribuir.md         flux de treball i guia d'estil
├── backend/                  (M0)
└── frontend/                 (M0)
```

La documentació d'arquitectura, seguretat i decisions evoluciona amb el
codi. Les decisions rellevants queden justificades i són revisables.

## 10. Entorns i desplegament

El desenvolupament comença en local, amb PostgreSQL a Docker Compose i la
mateixa imatge que el CI
([ADR-0010](../adr/0010-persistencia-i-entorn-local.md)). Més endavant hi
haurà entorns separats
de desenvolupament, preproducció i producció, amb dades sintètiques fora de
producció.

Els desplegaments han de ser reproduïbles i automatitzats, amb controls de
qualitat i seguretat, gestió de migracions, monitoratge i procediments de
recuperació. El proveïdor d'allotjament i la infraestructura definitiva es
decidiran segons necessitats, cost i seguretat.

Mentrestant, el prototip visual es publica com a **previsualització
estàtica** a GitHub Pages
([ADR-0016](../adr/0016-previsualitzacio-del-prototip-a-github-pages.md)):

- Adreça: `https://adria82.github.io/motoclub-ametlla/`.
- La publica el workflow `.github/workflows/pages.yml` a cada push a
  `main`. El job `frontend` del CI comprova als PR que la compilació
  publicada (`npm run build:previsualizacion`) funciona.
- És només el frontend, sense backend: no crida l'API, mostra un avís de
  prototip a totes les pàgines i no s'indexa als cercadors (`noindex`).
- No té capçaleres de seguretat pròpies (TD-015). No és l'allotjament de
  producció.

## 11. Estratègia d'implementació

El desenvolupament és incremental. Les fites i els seus issues són al
[pla de treball](pla-de-treball.md).

Els controls de seguretat s'incorporen a cada fase, no només abans de
producció.

## 12. Decisions pendents

- Proveïdor d'identitat i política de MFA per als socis.
- Allotjament, regió de desplegament i proveïdor d'emmagatzematge
  multimèdia.
- Gestor de continguts integrat o *headless*.
- Banc, passarel·la de pagament i operativa SEPA.
- Categories de socis, quotes i regles estatutàries d'aprovació i
  renovació.
- Drets de publicació, conservació de dades, objectius de recuperació i
  resposta a incidents.
- Llicència del codi del repositori públic.

## 13. Directrius per als agents de desenvolupament

Fer servir aquest document juntament amb la [visió](visio.md) com a context
de referència. Respectar l'arquitectura modular i les capes, la identitat
visual acordada i la prioritat de la seguretat.

No introduir tecnologies, serveis externs ni canvis arquitectònics
rellevants sense justificar-ne la necessitat en un ADR. No donar per
tancades les decisions pendents ni fer servir dades reals de socis en
prototips. Els canvis d'autenticació, autorització, pagaments i protecció de
dades requereixen revisió humana explícita.
