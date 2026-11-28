# Pla de treball

El desenvolupament s'organitza en **milestones** de GitHub. Cada milestone
agrupa issues prou petits per a una branca i un PR. Els esborranys d'issues
els prepara la skill `/planificar-issues` i l'usuari els crea a GitHub.

Les dates s'assignen quan es crea cada milestone. Fins que no es tanca un
milestone no se'n planifiquen en detall els issues del següent.

## Fites

| Milestone | Objectiu | Surt amb |
|---|---|---|
| **M0 Fonaments** | Mètode de treball i esquelet tècnic que arrenca | Backend i frontend buits però connectats, PostgreSQL local, CI amb tests, lint, contractes de capes i controls de seguretat |
| **M1 Prototip visual** | Web pública i arxiu històric navegables amb dades de demostració | Tema Heritage Racing + Carbonet, pàgina d'inici, cronologia, fitxa d'esdeveniment i col·leccions |
| **M2 Nucli de plataforma** | API, persistència, identitat i seguretat base | Arxiu històric servit pel backend, gestió de continguts, autenticació i rols |
| **M3 Socis** | Àrea privada i gestió de membres | Alta, famílies, carnet digital i administració de socis |
| **M4 Quotes i pagaments** | Cobrament de quotes | Renovacions, passarel·la externa, SEPA i conciliació |
| **M5 Activitats i participació** | Vida del club a la plataforma | Inscripcions, comunicacions i aportacions històriques moderades |
| **M6 Posada en producció** | Llançament segur | Revisió de seguretat i privadesa, proves de restauració i validació operativa |

M1 a M6 segueixen l'estratègia incremental de l'[arquitectura](arquitectura.md)
§11. M0 s'afegeix al davant per construir el mètode i l'esquelet seguint el
mateix flux d'issues i PR que la resta del projecte.

## M0 Fonaments

Ja fet fora d'issues (estat inicial del repositori): `CLAUDE.md`, agents,
skills, base de coneixement, ADR 0001–0005, documentació i CI de
documentació.

Issues previstos (esborranys a `drafts/issues/`):

| # | Issue | Depèn de |
|---|---|---|
| 1 | Crear el backend FastAPI amb els set mòduls i les tres capes | — |
| 2 | Comprovar les capes amb import-linter i el backend al CI | #1 |
| 3 | Crear el frontend Vue 3 + Vuetify amb les tres àrees | — |
| 4 | Afegir PostgreSQL local i migracions | #1 |
| 5 | Connectar frontend i backend amb un endpoint de salut | #3, #4 |
| 6 | Afegir controls de seguretat al CI | #2, #3 |

## M1 Prototip visual

Sense dades personals ni pagaments reals. Les dades històriques de
demostració porten la marca `[DEMO]` i no es presenten com a reals.

| # | Issue | Depèn de |
|---|---|---|
| 7 | Definir el tema visual Heritage Racing + Carbonet | #3 |
| 8 | Crear la maquetació pública: capçalera, navegació i peu | #7 |
| 9 | Definir el contracte de dades de l'arxiu històric i les dades de demostració | #3 |
| 10 | Construir la pàgina d'inici | #8, #9 |
| 11 | Construir la cronologia interactiva | #9 |
| 12 | Construir la fitxa d'esdeveniment | #11 |
| 13 | Construir les col·leccions temàtiques | #12 |

## Decisions pendents que bloquegen fites

| Decisió | Bloqueja |
|---|---|
| Proveïdor d'identitat i MFA per a socis | M2 |
| Gestor de continguts integrat o *headless* | M2 |
| Allotjament i emmagatzematge multimèdia | M2, M6 |
| Categories de socis, quotes i regles estatutàries | M3, M4 |
| Banc, passarel·la i operativa SEPA | M4 |
| Drets de publicació, conservació de dades i resposta a incidents | M5, M6 |
