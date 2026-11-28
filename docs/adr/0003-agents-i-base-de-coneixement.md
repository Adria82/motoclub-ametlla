# ADR-0003 — Sistema d'agents i base de coneixement

- **Estat:** Acceptat
- **Data:** 2026-11-27

## Motiu

El projecte es desenvoluparà durant molt de temps amb ajuda de Claude Code.
Sense una memòria externa, el coneixement es perd entre sessions, les
decisions es contradiuen i el codi deriva de l'arquitectura. Un sistema
d'agents i base de coneixement ja provat en un altre projecte (Neopolar2) ha
donat bon resultat.

## Decisió

- La sessió principal fa d'**arquitecte**: analitza, dissenya, delega,
  revisa i manté el coneixement. No implementa codi directament.
- Quatre subagents a `.claude/agents/`: `backend-ingeniero`,
  `frontend-ingeniero`, `revisor-codigo` i `mantenedor-agentes`.
- Model de treball de 7 fases (`CLAUDE.md` §6), amb revisió obligatòria.
- El `revisor-codigo` treballa en dos passos: **proposa** troballes sense
  editar i, només amb l'OK de l'usuari, **aplica** les troballes aprovades.
- Base de coneixement a `base-coneixement/` amb tres fitxers de rol únic
  (`CONEIXEMENT.md`, `DEUTE_TECNIC.md`, `INDEX_PROCESSOS.md`), i les
  decisions com a ADR a `docs/adr/`, un fitxer per decisió.
- Identificadors `ADR-NNNN`, `TD-NNN` i `PROC-NNN`, assignats per
  l'arquitecte.

## Alternatives considerades

- **Còpia literal de Neopolar2** (vuit agents, fitxer únic de decisions,
  identificadors amb inicials, guardià de codificació): pensat per a un
  sistema heretat amb Oracle i diversos desenvolupadors. Aquí sobra.
- **Revisor sense permís d'edició:** l'usuari vol que el revisor pugui
  aplicar els canvis aprovats. El permís d'edició no pot ser condicional a
  Claude Code, així que la regla queda al prompt i al flux de treball.
- **Sense subagents:** més simple, però barreja disseny, implementació i
  revisió en una sola conversa i en perd la independència.

## Conseqüències

- (+) El coneixement sobreviu entre sessions i és revisable a git.
- (+) Revisió sistemàtica de seguretat i arquitectura abans de cada PR.
- (−) Més passos per a canvis petits.
- (−) La base de coneixement s'ha de mantenir; si no, enganya.
