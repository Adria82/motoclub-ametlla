# Política de seguretat

La plataforma tracta dades personals de socis, incloent-hi menors, i
operacions econòmiques. La seguretat i la privadesa són requisits
prioritaris ([arquitectura](docs/projecte/arquitectura.md) §8).

## Informar d'una vulnerabilitat

No obris un issue públic. Fes servir l'opció **Report a vulnerability** de
la pestanya *Security* del repositori a GitHub (*private vulnerability
reporting*): l'avís només el veuen els mantenidors del projecte.

Inclou-hi:

- Què has trobat i on (URL, endpoint o fitxer).
- Com reproduir-ho.
- L'impacte que hi veus.

## Controls actius

Són funcions de GitHub gratuïtes per a repositoris públics
([ADR-0006](docs/adr/0006-repositori-public.md)):

| Control | Què fa |
|---|---|
| *Secret scanning* amb *push protection* | Bloqueja el push d'un commit amb un secret de proveïdor reconegut (tokens de GitHub, claus de núvol…) i avisa dels que ja hi hagi a l'historial. No detecta secrets genèrics, com una contrasenya dins d'una URL de base de dades. |
| CodeQL (*default setup*) | Anàlisi estàtica del codi Python, JavaScript/TypeScript i dels workflows a cada PR i periòdicament. |
| Dependabot alerts | Avisa de vulnerabilitats conegudes a les dependències. |
| Dependabot security updates | Obre automàticament un PR que corregeix una dependència vulnerable quan hi ha alerta. De moment no funciona per al backend. |
| Dependabot version updates | Proposa cada mes PR agrupats per actualitzar les dependències del frontend, la documentació i les accions del CI (`.github/dependabot.yml`). |

Encara no hi ha cap control de seguretat que bloquegi un PR al CI (detecció
de secrets genèrics o auditoria de dependències).

## Regles del repositori

- Cap secret al repositori: les credencials van en variables d'entorn.
- Cap dada real de socis fora de producció: només dades sintètiques.
- Els canvis d'autenticació, autorització, pagaments i dades personals
  requereixen revisió humana explícita abans de fusionar-los.
