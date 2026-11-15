# US13 — Annuler une proposition de départ

**Responsable :** BOUDHIR Med Youssef · **Version :** V2 · **Priorité :** SHOULD · **Valeur / Effort :** 2 / 2 · **Dépend de :** US06

> En tant que chauffeur, je veux annuler une proposition de départ que j’ai envoyée à un passager afin de la retirer si je ne peux finalement plus assurer le départ prévu.

## Critères d'acceptation

- [ ] Le chauffeur peut annuler uniquement ses propres propositions.
- [ ] Une proposition ne peut être annulée que tant que le passager ne l’a pas acceptée.
- [ ] Le statut de la proposition est mis à jour après l’annulation (« Annulée »).
- [ ] Le passager peut constater que la proposition a été annulée.
- [ ] Une proposition déjà acceptée ne peut pas être annulée avec cette fonctionnalité.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/proposal-cancel/` — `PATCH /api/proposals/:id/cancel` |
| Tests API | `backend/src/features/proposal-cancel/proposal-cancel.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/proposal-cancel/` — composant intégré dans la page `driver-proposals` |

## Notes

- Utiliser `canTransitionProposal` de `shared/statuses.ts` ; vérifier `driver_id = req.user.id`.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
