# Client de l'API

Client per comunicar-se amb l'API del backend. Totes les crides al backend
passen per aquí; els components no criden mai `fetch` directament.

## Convenció

- `cliente.ts` té el client mínim, basat en `fetch` nativ (sense
  dependències). Les rutes són relatives a `/api` (`BASE_API`): en
  desenvolupament les redirigeix el proxy de Vite (`vite.config.ts`).
- Cada petició té un temps d'espera (`AbortSignal.timeout`, 5 s per
  defecte).
- `obtenerJson()` no llança mai excepcions. Retorna un resultat discriminat:
  `respuesta` (codi HTTP i cos JSON com a `unknown`) o `sinConexion` (error
  de xarxa, temps d'espera exhaurit o cos que no és JSON).
- Cada recurs de l'API té el seu fitxer (p. ex. `salud.ts`) amb una funció
  tipada que **valida el cos** amb els valors que espera el contracte i
  retorna el seu propi resultat discriminat. Un cos inesperat no es fa
  servir mai.
- El frontend només mostra el que respon el backend: no calcula imports ni
  decideix permisos.

## Recursos

| Fitxer     | Funció             | Endpoint         |
| ---------- | ------------------ | ---------------- |
| `salud.ts` | `consultarSalud()` | `GET /api/salud` |
