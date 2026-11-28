# ADR-0007 — Esborranys d'issues identificats per slug

- **Estat:** Acceptat
- **Data:** 2026-11-28
- **Substitueix parcialment:** [ADR-0002](0002-github-i-flux-de-treball.md),
  només en la restricció de numeració dels esborranys.

## Motiu

L'ADR-0002 numerava els esborranys d'issues (`NN-<slug>.md`) amb el número
que havien de tenir a GitHub, i s'hi referien com a `#N`. Com que GitHub
comparteix la numeració entre issues i PR, calia crear tots els issues
d'una tanda abans d'obrir cap PR. Qualsevol PR o issue creat entremig
desquadrava els números i les referències. La restricció era fràgil i
condicionava l'ordre de treball.

## Decisió

- Cada esborrany és `drafts/issues/<slug>.md` i s'identifica pel slug.
- Les referències entre esborranys de la tanda s'escriuen `#<slug>`. Les
  referències a issues que ja existeixen s'escriuen `#<n>`.
- `drafts/issues/tanda.json` recull els milestones, les etiquetes i
  l'ordre de creació dels issues.
- El script `.claude/skills/planificar-issues/crear-a-github.ps1` crea la
  tanda, substitueix cada `#<slug>` pel número que ha assignat GitHub i
  desa la correspondència a `drafts/issues/creats.json`. Es pot tornar a
  executar sense duplicar res.
- L'executa l'usuari. L'agent continua sense poder crear issues,
  milestones ni etiquetes (ADR-0002).

## Alternatives considerades

- **Mantenir la numeració prevista:** obliga a crear cada tanda sencera
  abans de cap PR i trenca les referències si l'ordre es desquadra.
- **Migrar a GitLab**, on issues (`#`) i merge requests (`!`) tenen
  numeracions separades: resol el problema, però cal refer el CI, les
  plantilles, les skills, els permisos i els ADR. A més, al pla gratuït
  es perden eines de seguretat que GitHub ofereix sense cost en un
  repositori públic (ADR-0006).
- **Crear els issues a mà i corregir les referències després:** és
  laboriós i propens a errors.

## Conseqüències

- (+) Issues i PR es poden crear en qualsevol ordre.
- (+) Les referències entre issues sempre apunten a l'issue correcte.
- (+) Crear una tanda és una sola ordre.
- (−) El número d'un issue no es coneix fins que es crea. Els documents que
  en citen un (pla de treball, base de coneixement) s'actualitzen després.
- (−) Hi ha un script més a mantenir. Depèn de `gh` i de PowerShell.
