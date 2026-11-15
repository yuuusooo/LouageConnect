# US09 — Suivre ses propositions et confirmations

**Responsable :** BOUDHIR Med Youssef · **Version :** V1 · **Priorité :** SHOULD · **Valeur / Effort :** 2 / 1 · **Dépend de :** US06, US08

> En tant que chauffeur, je veux suivre l’état de mes propositions afin de savoir lesquelles ont été acceptées ou refusées.

## Critères d'acceptation

- [ ] Le chauffeur voit la liste de ses propositions avec leur statut : en attente, acceptée ou refusée.
- [ ] Pour une proposition acceptée, le trajet confirmé (trajet, date, heure, nombre de passagers) est visible.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/driver-proposals/` — `GET /api/driver/proposals` |
| Tests API | `backend/src/features/driver-proposals/driver-proposals.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/driver-proposals/` — route `/driver/proposals` (déjà branchée) |

## Notes

- Joindre `trip_requests` et `stations` pour afficher le trajet. Cette page héberge le composant `proposal-cancel` (US13, V2).

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
