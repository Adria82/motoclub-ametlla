# Política de seguretat

La plataforma tracta dades personals de socis, incloent-hi menors, i
operacions econòmiques. La seguretat i la privadesa són requisits
prioritaris ([arquitectura](docs/projecte/arquitectura.md) §8).

## Informar d'una vulnerabilitat

No obris un issue públic. Fes servir l'opció **Report a vulnerability** de
la pestanya *Security* del repositori a GitHub, o contacta directament amb
la persona responsable del projecte.

Inclou-hi:

- Què has trobat i on (URL, endpoint o fitxer).
- Com reproduir-ho.
- L'impacte que hi veus.

## Regles del repositori

- Cap secret al repositori: les credencials van en variables d'entorn.
- Cap dada real de socis fora de producció: només dades sintètiques.
- Els canvis d'autenticació, autorització, pagaments i dades personals
  requereixen revisió humana explícita abans de fusionar-los.
