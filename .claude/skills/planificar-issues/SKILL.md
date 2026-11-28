---
name: planificar-issues
description: Redacta esborranys de milestones i issues de GitHub a drafts/issues/ perquè l'usuari els revisi i els creï amb un script.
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
4. Si `drafts/issues/` conté una tanda anterior (hi ha `creats.json`),
   proposa a l'usuari esborrar-la abans d'escriure'n una de nova.

## 2. Proposa abans d'escriure

Presenta a l'usuari una llista curta (títol, milestone, etiquetes i una
línia de per què) i espera el seu OK abans d'escriure els fitxers.

## 3. Escriu els esborranys

Els esborranys s'identifiquen per **slug**, no per número (ADR-0007): el
número el posa GitHub en crear l'issue. Un fitxer per issue,
`drafts/issues/<slug>.md`, amb un slug curt en català, en minúscules i
amb guions. Plantilla:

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

Un fitxer `drafts/issues/tanda.json` amb el que necessita el script de
creació:

```json
{
  "milestones": [
    { "titol": "M0 Fonaments", "data_limit": "AAAA-MM-DD", "descripcio": "..." }
  ],
  "etiquetes": [
    { "nom": "backend", "color": "1D4ED8", "descripcio": "..." }
  ],
  "issues": ["<slug>", "<slug>"]
}
```

- `milestones` i `etiquetes`: només els que la tanda fa servir o crea; el
  script salta els milestones que ja existeixen i actualitza les
  etiquetes. `data_limit` pot ser `null`.
- `issues`: els slugs en l'ordre de creació.

I un índex `drafts/issues/00-index.md` per a l'usuari amb:

- Els milestones nous: títol, data límit i descripció.
- Les etiquetes noves, amb color i descripció.
- La taula d'issues: slug, títol, milestone i etiquetes.
- L'ordre de treball i les dependències.
- L'ordre per crear la tanda (vegeu el final).

Si cal comentar issues existents, escriu `drafts/issues/comentaris.md` amb
seccions `## #<n>: tancar` o `## #<n>: ampliar` i el text llest per
enganxar.

## Regles dels esborranys

- Cada issue és autocontingut i prou petit per a una branca i un PR.
- Fa servir noms reals de mòduls, funcions, rutes i ordres.
- Sense dades personals ni secrets. Sense fets històrics inventats.
- Mesurable: els criteris d'acceptació es poden comprovar.
- Les referències a altres esborranys de la tanda s'escriuen `#<slug>`;
  el script les substitueix pel número real. Les referències a issues que
  ja existeixen a GitHub s'escriuen `#<n>`.
- La línia `Etiquetes: ... · Milestone: ...` i la secció `## Context` són
  obligatòries: el script les fa servir.
- Les etiquetes habituals: `backend`, `frontend`, `documentacio`, `ci`,
  `seguretat`, `disseny`, `patrimoni`, `socis`, `pagaments`, `deute-tecnic`.

## Final

Resumeix a l'usuari, en castellà, què s'ha escrit i dona-li l'ordre per
crear la tanda des de l'arrel del repositori:

```powershell
powershell -ExecutionPolicy Bypass -File .\.claude\skills\planificar-issues\crear-a-github.ps1
```

**L'agent no executa mai aquest script**: crear issues, milestones i
etiquetes ho fa l'usuari (ADR-0002). El script es pot tornar a executar
sense duplicar res i desa els números assignats a
`drafts/issues/creats.json`.
