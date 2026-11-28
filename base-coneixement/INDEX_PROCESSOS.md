# Índex de processos analitzats

Registre dels processos de punta a punta ja analitzats (pantalla → API →
cas d'ús → domini → base de dades), per no haver-los de tornar a analitzar.

## Cicle de vida d'una entrada

- S'afegeix quan s'analitza un procés per primera vegada.
- S'actualitza quan es torna a analitzar.
- Es marca `Desactualitzat` quan canvia algun dels fitxers de
  "Reanalitzar si canvien", i s'elimina si el procés desapareix.

## Salvaguarda d'obsolescència

Quan una pregunta coincideix amb una entrada, respon amb l'entrada **i la
seva data**, i ofereix tornar-la a analitzar, sobretot si té més de 30 dies.

## Estructura de cada entrada

```markdown
### PROC-NNN — Títol

| Camp | Valor |
|---|---|
| Àrea | pública · socis · gestió |
| Mòduls | <mòduls del backend> |
| Estat | Analitzat · Documentat · Desactualitzat |
| Darrera anàlisi | AAAA-MM-DD |
| Resum | <una o dues frases> |
| Documentació | <secció de docs/> |
| Codi principal | <fitxers clau> |
| Paraules clau | <termes de cerca> |
| Reanalitzar si canvien | <fitxers o mòduls> |
```

## Processos registrats

(Encara cap.)
