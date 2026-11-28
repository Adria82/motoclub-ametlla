# ADR-0004 — Idiomes del projecte

- **Estat:** Acceptat
- **Data:** 2026-11-27

## Motiu

El club i la seva comunitat són catalanoparlants; l'usuari treballa amb
Claude en castellà. Cal fixar quin idioma es fa servir a cada lloc per
evitar barreges.

## Decisió

| Què | Idioma |
|---|---|
| Codi: identificadors, mòduls, carpetes, taules, endpoints | Castellà |
| Documentació: docstrings, comentaris, `docs/`, ADR, base de coneixement, agents, skills, issues i PR | Català |
| Missatges de commit | Prefix Conventional Commits + text en català |
| Converses de Claude amb l'usuari | Castellà |
| Interfície de la plataforma | Català, preparada per a altres idiomes |

El que imposa una eina o un framework es manté com és (`main.py`,
`package.json`, `README.md`…).

## Alternatives considerades

- **Codi en anglès:** és l'habitual, però l'usuari prefereix el castellà.
- **Tot en castellà:** la documentació l'ha de poder llegir la junta i la
  comunitat del club, en català.

## Conseqüències

- (+) Cada públic llegeix en el seu idioma.
- (−) Codi i documentació en idiomes diferents: cal vigilar-ho a la revisió.
- (−) Els documents inicials de visió i arquitectura, escrits en castellà,
  s'han traduït al català.
