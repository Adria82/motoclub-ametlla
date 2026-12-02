---
name: implementar-issue
description: Porta un issue de GitHub fins a la implementació revisada, commits atòmics proposats i el text del PR.
argument-hint: "<número-issue> <nom-branca>"
disable-model-invocation: true
---

# Implementar un issue

Arguments: $ARGUMENTS (número d'issue i nom de branca).
Parla amb l'usuari en castellà. Segueix el model de treball de `CLAUDE.md`
§6: l'arquitecte delega el codi als subagents.

## 1. Llegeix l'issue

- `gh issue view <n> --comments`: l'issue i tots els seus comentaris.
- Si n'hi ha de relacionats (`#N` al text), llegeix-los també.

## 2. Comprova la branca

- El nom ha de ser `<n>-<slug>` (o `<tipus>/<slug>` si no hi ha issue).
- Ha d'existir i ser l'actual (`git branch --show-current`). Si no ho és,
  digues-ho a l'usuari: la crea ell des de l'issue o amb
  `gh issue develop <n> --checkout`.

## 3. Punt d'aturada obligatori: briefing abans d'implementar

Contrasta l'issue amb el codi, la base de coneixement i els ADR, i
presenta sempre a l'usuari (en castellà) un briefing abans de delegar res:

1. **Context:** la situació actual del sistema que toca l'issue (què hi ha
   ara al codi, mòduls i capes afectats, ADR i deute tècnic relacionats).
2. **Objectiu:** què pretén arreglar o aconseguir l'issue i per què, en
   llenguatge planer.
3. **Abast proposat:** què es farà i què queda fora.
4. **Decisions prèvies:** les decisions que cal prendre abans d'implementar,
   cadascuna amb les opcions, els pros i contres i la recomanació de
   l'arquitecte. Si no n'hi ha cap, digues-ho explícitament.
5. **Riscos:** seguretat, dades personals, migracions i impacte en altres
   mòduls.

Si alguna cosa de l'issue està desfasada, és ambigua o contradiu una
decisió, proposa també un comentari per a l'issue, llest per enganxar.

**Atura't i espera l'OK explícit de l'usuari** (i les seves respostes a
les decisions) abans de passar al pas 4.

## 4. Implementa (fases 1–5)

Delega a `backend-ingeniero` i/o `frontend-ingeniero` amb el context
complet (context, objectiu, restriccions, criteris d'acceptació de
l'issue i les decisions preses al briefing del pas 3). Els tests van amb
el codi que proven.

**Porta oberta als imprevistos:** si un subagent detecta alguna cosa que el
briefing no va contemplar (una decisió nova necessària, una contradicció
amb el que s'havia decidit, un risc o un abast més gran del previst),
s'atura i ho reporta. L'arquitecte ho presenta a l'usuari en castellà, amb
les opcions i la seva recomanació, i no es reprèn la implementació fins que
l'usuari decideix. Les observacions que no bloquegen van a l'informe del
subagent i es presenten a l'usuari abans de la revisió.

## 5. Revisa (fase 6)

1. `revisor-codigo` en mode revisió.
2. Presenta les troballes a l'usuari i espera la seva decisió.
3. `revisor-codigo` en mode aplicació amb les troballes aprovades.

## 6. Documentació i coneixement (fase 7)

- Actualitza `docs/` segons el mapa de `docs/contribuir.md`.
- Actualitza la base de coneixement i, si cal, crea l'ADR.
- Actualitza `README.md` i `CLAUDE.md` si canvien ordres o convencions.

## 7. Proposa els commits

Llista de commits atòmics, cadascun amb el missatge (prefix Conventional
Commits + text en català) i els seus fitxers, en aquest ordre: codi i
tests, `docs:` de `docs/`, `docs:` de base de coneixement i `CLAUDE.md`,
`docs:` de `README.md`.

**Fes els commits i el push només si l'usuari ho demana.** Sense
`Co-Authored-By` ni cap menció a Claude o a la IA.

## 8. Proposa el PR

- **Títol:** `<tipus>: <resum curt en català>`.
- **Descripció:** sempre `Closes #<n>`. Afegeix-hi només el que no consti
  ja a l'issue o als commits: decisions de disseny, desviacions,
  limitacions, seguiments o passos de prova manual. Sense menció a Claude.
- No creïs el PR: l'usuari el crea amb aquest text.
