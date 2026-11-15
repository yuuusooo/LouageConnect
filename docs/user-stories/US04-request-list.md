# US04 — Suivre ses demandes et leur statut

**Responsable :** BEN GHEZAIL Rayen · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 1 · **Dépend de :** US03

> En tant que passager, je veux consulter mes demandes et leur statut afin de savoir où en est chacune.

## Critères d'acceptation

- [ ] Le passager voit la liste de ses demandes (trajet, date, heure, nombre de personnes) avec leur statut.
- [ ] Le statut évolue selon l’avancement : « En attente », « Proposée », « Confirmée ».
- [ ] Le passager ne voit que ses propres demandes.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/request-list/` — `GET /api/requests/mine` |
| Tests API | `backend/src/features/request-list/request-list.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/request-list/` — route `/passenger/requests` (déjà branchée) |

## Notes

- Filtrer par `passenger_id = req.user.id`. Utiliser le composant partagé `<app-status-badge kind="request" [status]="r.status" />`.
- Cette page héberge le composant `request-cancel` (US11, V2) ; les données de test : `npm run db:reset`.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
