# Contrat de l'API

Préfixe `/api`, JSON, champs en `camelCase`. Authentification : `Authorization: Bearer <jwt>` (sauf register / login). Erreurs : `{ "message": "..." }` avec les statuts 400 (données invalides, + `issues`), 401 (non connecté), 403 (mauvais rôle), 404, 409 (conflit d'état), 500.

Cette page est le contrat entre le frontend et le backend : si un format change, mettre à jour ce fichier dans la même PR.

## Formes communes

```jsonc
// Station
{ "id": 4, "name": "Béja" }

// TripRequest
{ "id": 1, "origin": { "id": 1, "name": "Bab Saadoun" }, "destination": { "id": 4, "name": "Béja" },
  "date": "2026-11-18", "time": "16:30", "passengersCount": 2, "status": "PENDING" }

// Proposal
{ "id": 1, "requestId": 2, "driver": { "id": 5, "name": "Chauffeur Deux" },
  "departureTime": "08:30", "availableSeats": 3, "status": "PENDING" }
```

Statuts : voir [`STATUTS.md`](STATUTS.md). Heures au format `HH:mm`, dates `YYYY-MM-DD`.

## Endpoints

| US | Méthode et chemin | Rôle | Corps | Réponse |
| --- | --- | --- | --- | --- |
| — | `GET /stations` | connecté | — | `Station[]` *(déjà implémenté)* |
| US01 | `POST /auth/register` | public | `{ role: "passenger"\|"driver", name, email, password, destinationIds?: number[] }` | `201 { id }` ; `400` incomplet ; `409` e-mail déjà utilisé |
| US02 | `POST /auth/login` | public | `{ email, password }` | `{ token, user: { id, name, email, role } }` ; `401` identifiants incorrects |
| US02 | `GET /auth/me` | connecté | — | `{ id, name, email, role }` |
| US03 | `POST /requests` | passager | `{ originStationId, destinationStationId, date, time, passengersCount }` | `201 TripRequest` (statut `PENDING`) |
| US04 | `GET /requests/mine` | passager | — | `TripRequest[]` (uniquement les siennes) |
| US11 | `PATCH /requests/:id/cancel` | passager | — | `TripRequest` ; `409` si déjà confirmée |
| US05 | `GET /driver/requests` | chauffeur | — | `TripRequest[]` (destinations desservies, hors confirmées / annulées) |
| US06 | `POST /requests/:id/proposals` | chauffeur | `{ departureTime, availableSeats }` | `201 Proposal` ; la demande passe à `PROPOSED` |
| US07 | `GET /requests/:id/proposals` | passager | — | `Proposal[]` |
| US08 | `POST /proposals/:id/accept` | passager | — | `{ proposal: Proposal, request: TripRequest }` ; `409` si déjà confirmée |
| US10 | `POST /proposals/:id/refuse` | passager | — | `Proposal` (statut `REFUSED`) |
| US09 | `GET /driver/proposals` | chauffeur | — | `(Proposal & { request: TripRequest })[]` |
| US13 | `PATCH /proposals/:id/cancel` | chauffeur | — | `Proposal` ; `409` si déjà acceptée |
| US12 | `GET /admin/stats` | admin | — | `{ requests, proposals, confirmations, byDestination: { destination: string, count: number }[], recent: TripRequest[] }` |

Tous les endpoints non implémentés répondent `501` jusqu'à ce que leur propriétaire les remplace.
