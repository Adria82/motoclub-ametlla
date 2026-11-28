# ADR-0005 — Documentació amb MkDocs Material

- **Estat:** Acceptat
- **Data:** 2026-11-27

## Motiu

La documentació l'han de poder llegir la junta i la comunitat del club, i
l'han de poder editar persones i agents sense eines especials. Ha
d'evolucionar amb el codi i comprovar-se al CI.

## Decisió

- Documentació en Markdown a `docs/`, generada com a web amb
  **MkDocs Material** (`mkdocs.yml`).
- El CI la genera amb `mkdocs build --strict` a cada PR i a `main`, i la
  publica com a artefacte `documentacio` de l'execució.
- Guia d'estil i mapa "on va cada canvi" a `docs/contribuir.md`.

## Alternatives considerades

- **Typst → PDF**, com al projecte de referència: ideal per a un lliurable
  formal, però més difícil d'editar per a la comunitat i menys navegable.
- **Markdown sense generar:** no detecta enllaços trencats ni ofereix
  navegació ni cerca.

## Conseqüències

- (+) Markdown, fàcil d'editar per a persones i agents.
- (+) Enllaços i navegació comprovats al CI.
- (−) Publicar-la com a web pública requereix GitHub Pages (de pagament amb
  repositori privat) o un altre allotjament; mentrestant es descarrega com a
  artefacte.
