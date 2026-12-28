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

| Issue | Depèn de |
|---|---|
| Crear el backend FastAPI amb els set mòduls i les tres capes | — |
| Comprovar les capes amb import-linter i el backend al CI | backend |
| Crear el frontend Vue 3 + Vuetify amb les tres àrees | — |
| Afegir PostgreSQL local i migracions | backend |
| Connectar frontend i backend amb un endpoint de salut | frontend, PostgreSQL |
| Afegir controls de seguretat al CI | import-linter, frontend |

Els controls de seguretat de M0 són funcions de GitHub; els controls
bloquejants al CI s'ajornen (vegeu `SECURITY.md`).

Els números d'issue els assigna GitHub en crear-los (ADR-0007).

## M1 Prototip visual

Sense dades personals ni pagaments reals. Les dades històriques de
demostració porten la marca `[DEMO]` i no es presenten com a reals,
excepte el contingut il·lustratiu dels destacats de l'arxiu (ADR-0015).

Issues previstos, en ordre aproximat. Es redacten en detall i es
numeren quan es tanca M0, amb el que s'hi hagi après.

- Definir el tema visual Heritage Racing + Carbonet.
- Crear la maquetació pública: capçalera, navegació i peu.
- Definir el contracte de dades de l'arxiu històric i les dades de
  demostració.
- Construir la pàgina d'inici.
- Construir la cronologia interactiva.
- Construir la fitxa d'esdeveniment.
- Construir les col·leccions temàtiques.

## Decisions pendents que bloquegen fites

| Decisió | Bloqueja |
|---|---|
| Proveïdor d'identitat i MFA per a socis | M2 |
| Gestor de continguts integrat o *headless* | M2 |
| Allotjament i emmagatzematge multimèdia | M2, M6 |
| Categories de socis, quotes i regles estatutàries | M3, M4 |
| Banc, passarel·la i operativa SEPA | M4 |
| Drets de publicació, conservació de dades i resposta a incidents | M5, M6 |
