# US11 — Annuler une demande non confirmée

**Responsable :** KORTAS Salsabil · **Version :** V2 · **Priorité :** SHOULD · **Valeur / Effort :** 1 / 1 · **Dépend de :** US03

> En tant que passager, je veux annuler une demande qui n’est pas encore confirmée afin qu’elle ne soit plus proposée aux chauffeurs.

## Critères d'acceptation

- [ ] Le passager peut annuler une demande « En attente » ou « Proposée » ; elle passe au statut « Annulée ».
- [ ] Une demande annulée n’apparaît plus dans la liste des chauffeurs.
- [ ] L’annulation d’une demande déjà confirmée est refusée avec un message.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/request-cancel/` — `PATCH /api/requests/:id/cancel` |
| Tests API | `backend/src/features/request-cancel/request-cancel.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/request-cancel/` — composant intégré dans la page `request-list` |

## Notes

- Utiliser `canTransitionRequest` de `shared/statuses.ts` ; répondre 409 si la demande est déjà confirmée.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
