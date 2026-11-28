---
name: planificar-issues
description: Redacta esborranys de milestones i issues de GitHub a drafts/issues/ perquè l'usuari els revisi i els creï a mà.
argument-hint: "[àmbit o milestone, opcional]"
disable-model-invocation: true
---

# Planificar issues

Redacta esborranys d'issues i milestones a `drafts/issues/` (exclòs de git).
**No creïs res a GitHub**: l'usuari revisa els esborranys i els crea.
Parla amb l'usuari en castellà; els esborranys s'escriuen en català.

Àmbit demanat: $ARGUMENTS (si és buit, el següent milestone pendent de
`docs/projecte/pla-de-treball.md`).

## 1. Recull el context

1. Llegeix `docs/projecte/pla-de-treball.md`, `docs/projecte/visio.md`,
   `docs/projecte/arquitectura.md`, `base-coneixement/CONEIXEMENT.md`,
   `base-coneixement/DEUTE_TECNIC.md` i els ADR.
2. Llegeix l'estat de GitHub (només lectura):
   - `gh issue list --state all --limit 200 --json number,title,state,milestone,labels`
   - `gh issue view <n> --comments` per als issues relacionats.
   - `gh pr list --state all --limit 50 --json number,title,state`
3. Revisa el codi que tocaran els issues, per fer servir noms reals de
   mòduls, fitxers i ordres.
4. Anota el número més alt entre issues i PR: GitHub comparteix la
   numeració, i el primer esborrany serà aquest número + 1.

## 2. Proposa abans d'escriure

Presenta a l'usuari una llista curta (títol, milestone, etiquetes i una
línia de per què) i espera el seu OK abans d'escriure els fitxers.

## 3. Escriu els esborranys

Un fitxer per issue, `drafts/issues/NN-<slug>.md`, on `NN` és el número
que tindrà a GitHub. Plantilla:

```markdown
# <Títol: imperatiu i concís>

Etiquetes: `<etiqueta>`, `<etiqueta>` · Milestone: <títol o cap (backlog)>

## Context

<per què cal, què hi ha ara i quin problema resol>

## Tasca

<què s'ha de construir o investigar: mòduls, capes, pantalles, ordres>

## Fora d'abast

<el que es deixa per a més endavant> (omet si és buit)

## Criteris d'acceptació

- <resultat observable i comprovable>
- Tests que cobreixen el canvi; CI en verd (inclòs import-linter).
- Documentació actualitzada: <secció de docs/ segons docs/contribuir.md>
- README actualitzat (si escau).
```

I un índex `drafts/issues/00-index.md` amb:

- Els milestones nous, cadascun amb títol, data d'inici i data límit
  (`AAAA-MM-DD`) i la descripció llesta per enganxar.
- Les etiquetes que cal crear, amb color i descripció.
- La taula d'issues: número, títol, milestone i etiquetes.
- L'ordre de creació i de treball i les dependències.
- **Avís:** crear tots els issues de la tanda, en ordre, abans d'obrir cap
  PR, perquè els números coincideixin.

Si cal comentar issues existents, escriu `drafts/issues/comentaris.md` amb
seccions `## #<n>: tancar` o `## #<n>: ampliar` i el text llest per
enganxar.

## Regles dels esborranys

- Cada issue és autocontingut i prou petit per a una branca i un PR.
- Fa servir noms reals de mòduls, funcions, rutes i ordres.
- Sense dades personals ni secrets. Sense fets històrics inventats.
- Mesurable: els criteris d'acceptació es poden comprovar.
- Les referències a altres esborranys fan servir el futur `#N`.
- Les etiquetes habituals: `backend`, `frontend`, `documentacio`, `ci`,
  `seguretat`, `disseny`, `patrimoni`, `socis`, `pagaments`, `deute-tecnic`.

## Final

Resumeix a l'usuari, en castellà, què s'ha escrit i en quin ordre ha de
crear els milestones, les etiquetes i els issues.
