# ADR-0002 — GitHub, issues i flux de treball per PR

- **Estat:** Acceptat. Parcialment substituït: la visibilitat del
  repositori per [ADR-0006](0006-repositori-public.md) i la numeració dels
  esborranys per [ADR-0007](0007-esborranys-issues-per-slug.md)
- **Data:** 2026-11-27

## Motiu

Cal un flux de treball traçable des de la necessitat fins al codi, i que
funcioni bé amb agents d'IA. El model de referència és un projecte a GitLab
amb milestones, issues, una branca i un merge request per issue, i CI a cada
MR. El projecte es farà en un compte personal de GitHub.

## Decisió

- Repositori privat a **GitHub**, CI amb **GitHub Actions**.
- Les tasques són **issues** agrupats en **milestones**
  (`docs/projecte/pla-de-treball.md`).
- La skill `/planificar-issues` redacta esborranys a `drafts/issues/` (fora
  de git); l'usuari els crea a GitHub. La skill `/implementar-issue` porta un
  issue fins als commits i el text del PR.
- Branca `<n>-<slug>` per issue; tot entra a `main` per PR amb `Closes #<n>`
  i el CI en verd.
- Commits atòmics amb prefix Conventional Commits i text en català. Sense
  `Co-Authored-By` ni cap menció a Claude o a la IA.
- Permisos de l'agent (`.claude/settings.json`): `git commit` i `git push`
  demanen confirmació i només es fan quan l'usuari ho demana. Crear o
  modificar issues i PR, fusionar, fer rebase i crear etiquetes estan
  denegats: ho fa l'usuari.

## Alternatives considerades

- **GitLab**, com al projecte de referència: no hi ha compte disponible per
  a aquest projecte.
- **Sincronitzar els issues automàticament des del repositori:** afegeix
  complexitat i treu a l'usuari la revisió final de cada issue.
- **Agent sense permís de commit:** l'usuari prefereix poder-ho demanar.

## Conseqüències

- (+) Cada canvi queda lligat a un issue, un PR i una execució del CI.
- (+) L'usuari controla tot el que s'escriu a GitHub.
- (−) GitHub comparteix la numeració entre issues i PR: cal crear tots els
  issues d'una tanda abans d'obrir cap PR perquè els números coincideixin
  amb els esborranys.
- (−) La documentació generada es descarrega des de l'execució del CI, no
  des del PR. GitHub Pages en repositoris privats requereix un pla de
  pagament.
