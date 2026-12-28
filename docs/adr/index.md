# Decisions d'arquitectura (ADR)

Cada decisió rellevant d'arquitectura o de tecnologia es registra en un fitxer
`NNNN-<slug>.md` amb la [plantilla](plantilla.md).

Un ADR acceptat **no es reescriu**. Si una decisió se supera, se'n crea un
de nou que la substitueix, i l'anterior passa a l'estat
*Substituït per ADR-NNNN*.

| ADR | Títol | Estat |
|---|---|---|
| [ADR-0001](0001-monolit-modular-amb-capes.md) | Monòlit modular amb capes internes | Acceptat |
| [ADR-0002](0002-github-i-flux-de-treball.md) | GitHub, issues i flux de treball per PR | Acceptat (parcialment substituït per ADR-0006 i ADR-0007) |
| [ADR-0003](0003-agents-i-base-de-coneixement.md) | Sistema d'agents i base de coneixement | Acceptat |
| [ADR-0004](0004-idiomes.md) | Idiomes del projecte | Acceptat |
| [ADR-0005](0005-documentacio-mkdocs.md) | Documentació amb MkDocs Material | Acceptat |
| [ADR-0006](0006-repositori-public.md) | Repositori públic i protecció de `main` | Acceptat |
| [ADR-0007](0007-esborranys-issues-per-slug.md) | Esborranys d'issues identificats per slug | Acceptat |
| [ADR-0008](0008-eines-backend-python.md) | Eines del backend Python | Acceptat |
| [ADR-0009](0009-dependencies-permeses-per-capa.md) | Dependències permeses per capa | Acceptat |
| [ADR-0010](0010-persistencia-i-entorn-local.md) | Persistència, migracions i entorn local de base de dades | Acceptat (decisions ajornades resoltes per ADR-0017) |
| [ADR-0011](0011-eines-frontend.md) | Eines del frontend | Acceptat |
| [ADR-0012](0012-tipografies-i-icones.md) | Tipografies i icones del frontend | Acceptat (ampliat per ADR-0013) |
| [ADR-0013](0013-tipografia-de-pinzell-del-titular.md) | Tipografia de pinzell per al titular de la portada | Acceptat (criteri de contrast del gra substituït per ADR-0014) |
| [ADR-0014](0014-criteri-de-contrast-del-gra-de-guix.md) | Criteri de contrast del gra de guix del titular | Acceptat |
| [ADR-0015](0015-contingut-il-lustratiu-dels-destacats.md) | Contingut il·lustratiu versemblant als destacats de l'arxiu de demostració | Acceptat |
| [ADR-0016](0016-previsualitzacio-del-prototip-a-github-pages.md) | Previsualització del prototip a GitHub Pages | Acceptat |
| [ADR-0017](0017-esquemes-unitat-de-treball-i-aillament-dels-tests.md) | Esquemes per mòdul, unitat de treball i aïllament dels tests de base de dades | Acceptat |
