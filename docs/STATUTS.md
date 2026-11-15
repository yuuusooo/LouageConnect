# Statuts et transitions

Source de vérité du code : `backend/src/shared/statuses.ts` (testé dans `statuses.test.ts`), reflété côté Angular dans `frontend/src/app/core/models.ts`.

## Demande de trajet (`trip_requests.status`)

| Code | Libellé | Quand |
| --- | --- | --- |
| `PENDING` | En attente | Demande publiée (US03), aucune proposition ouverte |
| `PROPOSED` | Proposée | Au moins une proposition reçue (US06) |
| `CONFIRMED` | Confirmée | Le passager a accepté une proposition (US08) |
| `CANCELLED` | Annulée | Le passager a annulé avant confirmation (US11) |

Transitions : `PENDING → PROPOSED | CANCELLED` · `PROPOSED → PENDING | CONFIRMED | CANCELLED` · `CONFIRMED` et `CANCELLED` sont finaux.

## Proposition (`proposals.status`)

| Code | Libellé | Quand |
| --- | --- | --- |
| `PENDING` | En attente | Proposition envoyée par le chauffeur (US06) |
| `ACCEPTED` | Acceptée | Choisie par le passager (US08) |
| `REFUSED` | Refusée | Refusée par le passager (US10) ou écartée à l'acceptation d'une autre (US08) |
| `CANCELLED` | Annulée | Retirée par le chauffeur (US13) |

Transitions : `PENDING → ACCEPTED | REFUSED | CANCELLED` ; les trois autres sont finaux.

## Décisions à valider en équipe

Le backlog ne tranche pas ces points ; le squelette propose une convention. À confirmer (puis modifier `statuses.ts` et ce fichier si besoin) :

1. **Acceptation (US08)** : les autres propositions en attente de la demande passent à `REFUSED`, ce qui les rend visibles comme « refusées » côté chauffeur (US09).
2. **Refus / annulation de la dernière proposition ouverte (US10, US13)** : la demande repasse de `PROPOSED` à `PENDING`.
3. **Un chauffeur peut-il proposer plusieurs fois sur la même demande ?** Non précisé ; par défaut rien ne l'interdit.
