# ADR-0013 — Tipografia de pinzell per al titular de la portada

- **Estat:** Acceptat (el criteri de contrast del gra, substituït per
  l'[ADR-0014](0014-criteri-de-contrast-del-gra-de-guix.md))
- **Data:** 2026-12-12
- **Relació:** amplia l'[ADR-0012](0012-tipografies-i-icones.md), que continua
  vigent.

## Motiu

El titular de la pàgina d'inici, «50 anys de passió per la moto»
([visió](../projecte/visio.md) §6), és el primer missatge de la web. A la
maqueta, «de passió per la moto» és una cal·ligrafia de pinzell gruixuda,
amb gra de guix o de carbonet, i és una de les peces que més transmeten la
identitat Heritage Racing + Carbonet.

Amb les fonts de l'ADR-0012 no s'hi arriba:

- Barlow Condensed és una pal sec, sense traç manual.
- Caveat és una lletra manuscrita fina, pensada per a anotacions breus i
  decoratives. No té el gruix ni el ritme d'un pinzell, i la guia de disseny
  no la permet en text important com l'`h1`.

## Decisió

- S'afegeix **Kaushan Script** (llicència OFL-1.1) amb
  `@fontsource/kaushan-script`, a `dependencies` amb fita `^`, com la resta
  de fonts.
- Només s'importen el pes 400 i el subconjunt `latin`, que inclou els
  caràcters del català.
- **Ús restringit:** només la part manuscrita del titular de la portada
  («de passió per la moto»). No es fa servir en text corrent, en controls
  ni en cap altre títol sense un ADR nou o una regla explícita a la guia de
  disseny.
- El titular continua sent text real, amb el mateix nom accessible. El gra
  de guix i el traç de pinzell són SVG propis del tema:
  - no poden fer baixar el contrast per sota de l'AA;
  - desapareixen amb `forced-colors` i amb `prefers-contrast: more`.
- Com la resta, la font se serveix des del mateix origen, mai des d'un CDN
  (ADR-0011, ADR-0012).

## Alternatives considerades

- **Només amb les fonts actuals** (Caveat més gran, amb gra i traç SVG): no
  cal cap dependència, però el resultat queda més a prop d'una anotació que
  del pinzell de la maqueta.
- **Permanent Marker:** ja es va descartar a l'ADR-0012 perquè es llegeix
  pitjor. A més, la seva llicència és Apache-2.0 i no OFL.
- **Una imatge o un SVG amb el titular dibuixat:** dona un control total
  sobre la forma, però el text deixa de ser text. Perjudica l'accessibilitat,
  la traducció i el focus del canvi de pàgina, que va a l'`h1`.
- **Copiar el `woff2` al repositori:** caldria mantenir a mà les
  actualitzacions i la llicència (mateix motiu que a l'ADR-0012).

## Conseqüències

- (+) El titular s'acosta a la maqueta sense deixar de ser text accessible i
  traduïble.
- (+) Un ús molt acotat: la font només es descarrega a la pàgina d'inici.
- (−) Una dependència més, que actualitza Dependabot (`npm`).
- (−) Més pes de fonts al `dist/` (`woff2` i `.woff` de reserva). La xifra
  és a `docs/projecte/disseny.md`.
- (−) Una llicència més a l'avís de tercers pendent (TD-027).
