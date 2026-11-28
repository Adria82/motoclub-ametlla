# ADR-0006 — Repositori públic i protecció de `main`

- **Estat:** Acceptat
- **Data:** 2026-11-28
- **Substitueix parcialment:** [ADR-0002](0002-github-i-flux-de-treball.md),
  només en la visibilitat del repositori.

## Motiu

L'ADR-0002 preveia un repositori privat. En un compte personal de GitHub,
un repositori privat no té accés gratuït a les eines de seguretat que
demana l'[arquitectura](../projecte/arquitectura.md) §8 (anàlisi de codi,
detecció de secrets amb bloqueig al push, avisos privats de
vulnerabilitats) ni a GitHub Pages. A més, el projecte és d'un club
associatiu: la transparència del codi és coherent amb el seu caràcter
comunitari.

## Decisió

- El repositori `Adria82/motoclub-ametlla` és **públic**.
- La branca `main` té una **regla de protecció** amb *status checks*
  obligatoris. Ara només hi ha `docs`.
- **Cada job nou del CI s'afegeix com a check obligatori de la regla** en
  el mateix issue que l'introdueix. Ho fa l'usuari, i és un criteri
  d'acceptació de l'issue. Sense aquest pas, un PR es podria fusionar
  encara que el job fallés.
- S'aprofiten les funcions de seguretat gratuïtes per a repositoris
  públics (anàlisi de codi, detecció de secrets, Dependabot i avisos
  privats de vulnerabilitats). S'activen i es configuren a l'issue de
  controls de seguretat del CI.
- La resta de l'ADR-0002 (issues, milestones, branques, commits, PR i
  permisos de l'agent) continua vigent.

## Alternatives considerades

- **Mantenir-lo privat:** obliga a substituir les eines de seguretat de
  GitHub per alternatives pròpies i a pagar per publicar la documentació
  amb GitHub Pages.
- **Públic sense protecció de `main`:** un PR amb el CI en vermell es
  podria fusionar per error.

## Conseqüències

- (+) Eines de seguretat de GitHub sense cost.
- (+) GitHub Pages disponible per publicar la documentació, si es decideix
  en un ADR futur.
- (+) La comunitat del club pot consultar el projecte i proposar canvis
  amb issues i PR des de forks. Ningú no pot escriure al repositori sense
  ser-ne col·laborador.
- (−) **Tot l'historial és públic i permanent**: codi, commits, autors i
  correus dels autors. Un secret o una dada personal pujada per error
  queda exposada encara que s'esborri després. Les regles de seguretat de
  `CLAUDE.md` §11 i `SECURITY.md` passen a ser encara més crítiques.
- (−) Les imatges, els documents i els fets històrics del club només es
  poden pujar si se'n tenen els drets de publicació i estan verificats.
- (−) Cal mantenir la regla de `main` al dia a mesura que el CI creix.
- (−) Sense llicència explícita, el codi és públic però no reutilitzable
  per tercers. La llicència queda com a decisió pendent
  ([arquitectura](../projecte/arquitectura.md) §12).
