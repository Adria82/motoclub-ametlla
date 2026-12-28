# ADR-0016 — Previsualització del prototip a GitHub Pages

- **Estat:** Acceptat
- **Data:** 2026-12-28

## Motiu

El prototip visual de M1 només es podia veure arrencant-lo en local. Per
recollir opinions de la junta, dels antics socis i del municipi cal una
adreça pública on es pugui consultar sense instal·lar res.

El repositori és públic i té GitHub Pages sense cost, però
l'[ADR-0006](0006-repositori-public.md) demana decidir-ne l'ús en un ADR.
L'allotjament de producció continua sent una decisió pendent
([arquitectura](../projecte/arquitectura.md) §12). Aquesta decisió en queda
al marge.

## Decisió

- El frontend es publica com a **previsualització estàtica del prototip** a
  GitHub Pages, a `https://adria82.github.io/motoclub-ametlla/`. No és la
  publicació de la web ni l'allotjament de producció.
- **Mode de compilació `previsualizacion`** de Vite
  (`npm run build:previsualizacion`). Només en aquest mode:
  - l'aplicació se serveix sota la base `/motoclub-ametlla/`, i
    l'enrutador fa servir `import.meta.env.BASE_URL`;
  - l'HTML porta `<meta name="robots" content="noindex">`;
  - es genera un `404.html` idèntic a `index.html`. Així les rutes de
    l'historial funcionen en recarregar o en entrar-hi directament, sense
    cap script en línia;
  - totes les pàgines mostren l'avís de prototip: «Prototip amb dades de
    demostració: els textos, les persones i les imatges són inventats o
    il·lustratius»;
  - l'aplicació no crida l'API: la previsualització no té backend.
- **Publicació:** el workflow `.github/workflows/pages.yml` s'executa en cada
  push a `main` (i a mà amb `workflow_dispatch`, però només publica des de
  `main`).
  - Accions oficials `actions/configure-pages`, `actions/upload-pages-artifact`
    i `actions/deploy-pages`, fixades per SHA i mantingudes per Dependabot.
  - Mínim privilegi: `contents: read` a tot el workflow, `pages: read` al
    job de compilació i `pages: write` i `id-token: write` només al job de
    publicació, que fa servir l'entorn `github-pages`.
  - Concurrència `pages` sense cancel·lar publicacions en curs.
- **Comprovació als PR:** `pages.yml` no s'executa als PR i, per tant, no és
  un check obligatori de `main`. En canvi, el job `frontend` del CI, que ja
  ho és, compila també en mode `previsualizacion`. Així un PR que trenqui la
  compilació publicada no es pot fusionar, sense afegir cap check nou ni
  duplicar la compilació.
- **Contingut il·lustratiu de l'[ADR-0015](0015-contingut-il-lustratiu-dels-destacats.md):**
  es publica tal qual. El cobreixen l'avís global, que diu explícitament que
  el contingut és inventat, i el `noindex`. El criteri de l'issue «cap
  contingut publicat sense la marca `[DEMO]` ni l'avís de prototip» es
  compleix perquè tot el contingut porta una de les dues coses. El TD-053
  continua obert: s'ha de substituir abans de publicar la web de veritat.
- **Configuració manual del repositori** (la fa l'usuari, una vegada):
  Settings → Pages → Source: «GitHub Actions», i comprovar que l'entorn
  `github-pages` només admet publicacions des de `main`.

## Alternatives considerades

- **Executar `pages.yml` també als PR** (compilació sense publicació): obliga
  a afegir un check obligatori nou i duplica la compilació que ja fa el job
  `frontend`.
- **Executar-lo només a `main` sense comprovar res als PR:** una compilació
  trencada només es veuria després de fusionar.
- **Script de redirecció al `404.html`** (estil «spa-github-pages»): retorna
  l'estat 200 a la segona càrrega, però necessita un script en línia, que
  xoca amb la CSP prevista (TD-015).
- **Historial amb `#`:** les adreces serien diferents de les de producció.
- **Avís també en desenvolupament:** caldria recordar-se de treure'l, i
  canviaria els tests i el desenvolupament local sense necessitat.
- **Tornar a posar `[DEMO]` al contingut il·lustratiu a la previsualització,
  o excloure'l:** es perdria justament el que l'ADR-0015 volia ensenyar.
- **Un altre allotjament gratuït** (Netlify, Cloudflare Pages…): permetria
  capçaleres pròpies i reescriptura de rutes, però és un servei extern nou
  amb compte propi, i la decisió d'allotjament és de M6.

## Conseqüències

- (+) Qualsevol persona pot veure el prototip amb un enllaç, sempre al dia
  amb `main`, sense cost ni servei extern nou.
- (+) La compilació publicada es valida a cada PR amb un check que ja
  existia.
- (+) Sense scripts en línia: una CSP futura continua sent possible.
- (−) **Sense capçaleres de seguretat pròpies** (CSP, HSTS,
  `X-Content-Type-Options`, `frame-ancestors`): GitHub Pages no les permet.
  S'accepta perquè el prototip no té formularis, sessions, API ni dades
  personals (TD-015).
- (−) Les adreces internes que s'obren directament reben l'estat HTTP 404 de
  Pages, encara que la pàgina funcioni (TD-062).
- (−) El `noindex` només pot anar a l'HTML: sota el camí d'un projecte no hi
  pot haver `robots.txt` propi.
- (−) La base `/motoclub-ametlla/` és fixa: un canvi de nom del repositori o
  un domini propi a Pages trencaria la previsualització (TD-063).
- (−) Les actualitzacions de les accions de Pages no es proven fins que
  arriben a `main` (TD-064).
- (−) El contingut il·lustratiu i les il·lustracions generades amb IA
  (TD-047) queden visibles a internet, sempre sota l'avís de prototip.
