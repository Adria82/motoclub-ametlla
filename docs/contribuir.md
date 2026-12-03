# Com contribuir

Aquesta guia explica el flux de treball del repositori i com s'escriu la
documentació. Val igual per a persones i per als agents de Claude Code.

## Flux de treball

1. Cada tasca és un **issue** de GitHub dins d'un **milestone**
   (vegeu el [pla de treball](projecte/pla-de-treball.md)).
2. Es crea una branca des de l'issue: `<n>-<slug>` (botó *Create a branch*
   de l'issue o `gh issue develop <n> --checkout`). Sense issue:
   `<tipus>/<slug>`.
3. Es fa el canvi en **commits atòmics** (vegeu més avall).
4. S'obre un **PR** cap a `main` amb `Closes #<n>` a la descripció.
5. El CI ha d'estar en verd i el canvi revisat abans de fusionar.
6. Es fusiona amb **Rebase and merge**: els commits atòmics de la branca
   arriben a `main` tal com són, en un historial lineal. No es fa servir
   *squash*, que els ajuntaria en un de sol.

### Commits

- Un canvi lògic per commit.
- Una frase en català amb prefix Conventional Commits:
  `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`.
  Exemple: `feat: afegeix la cronologia per dècades`.
- Els tests van al mateix commit que el codi que proven.
- Ordre dins d'un PR: codi i tests; `docs:` de `docs/`; `docs:` de la base
  de coneixement i `CLAUDE.md`; `docs:` de `README.md`.
- El format i el contingut no comparteixen commit.
- Cap menció a eines d'IA (`Co-Authored-By`, "Generated with…").

### Idiomes

Codi en castellà; documentació, comentaris, issues, PR i commits en català
([ADR-0004](adr/0004-idiomes.md)).

## On va cada canvi

| Canvi | On es documenta |
|---|---|
| Visió, abast o públic de la plataforma | [Visió](projecte/visio.md) |
| Mòdul, capa, tecnologia o integració | [Arquitectura](projecte/arquitectura.md) + ADR |
| Decisió d'arquitectura o de tecnologia | ADR nou a `docs/adr/` |
| Colors, tipografies, icones, textures o regles visuals | [Disseny](projecte/disseny.md) i `frontend/src/compartido/tema/README.md` |
| Milestone o ordre de treball | [Pla de treball](projecte/pla-de-treball.md) |
| Ordre per arrencar, provar o comprovar | `README.md` i `CLAUDE.md` §12 |
| Convenció de codi, flux de treball o estil | Aquesta guia |
| Política de seguretat o canal per informar de vulnerabilitats | `SECURITY.md` |
| Regla de negoci, patró o problema conegut | `base-coneixement/CONEIXEMENT.md` |

## Guia d'estil de la documentació

- Cada pàgina comença amb un paràgraf que diu què explica i per què és
  important.
- Primer s'explica, després es detalla.
- Els títols dels avisos diuen el missatge, no el tipus
  (*"Les dates de la maqueta no estan verificades"*, no *"Avís"*).
- Es descriu l'estat actual, no la història: la història és als ADR i a git.
- Un sol terme per a cada concepte.
- Línies de com a màxim 80 columnes. Quan es modifica un text, només es
  toquen les línies que canvien.
- Sense dades personals reals ni secrets. Sense fets històrics no
  verificats: el que falti es marca com a *pendent de documentar*.

## Generar la documentació en local

Amb uv, sense instal·lar res (des de l'arrel del repositori):

```bash
uvx --python 3.13 --with-requirements docs/requirements.txt mkdocs serve   # http://127.0.0.1:8000
uvx --python 3.13 --with-requirements docs/requirements.txt mkdocs build --strict
```

O bé amb pip, en un entorn virtual:

```bash
pip install -r docs/requirements.txt
mkdocs serve
mkdocs build --strict
```
