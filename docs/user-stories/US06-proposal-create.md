# US06 — Proposer un départ en réponse à une demande

**Responsable :** KORTAS Salsabil · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 2 · **Dépend de :** US05

> En tant que chauffeur, je veux répondre à une demande en proposant un départ avec une heure et un nombre de places disponibles afin que le passager puisse l’accepter.

## Critères d'acceptation

- [ ] Depuis une demande, le chauffeur saisit l’heure de départ et le nombre de places disponibles ; une information manquante est refusée avec un message clair.
- [ ] La proposition est enregistrée, rattachée à la demande, dont le statut devient « Proposée ».
- [ ] Le nombre de places proposé permet d’accueillir les passagers de la demande.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/proposal-create/` — `POST /api/requests/:id/proposals` |
| Tests API | `backend/src/features/proposal-create/proposal-create.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/proposal-create/` — route `/driver/requests/:id/propose` (déjà branchée) |

## Notes

- Enregistrer la proposition et passer la demande à `PROPOSED` dans une transaction (`pool.getConnection()` + `beginTransaction`).
- Refuser si `available_seats < passengers_count`, si la demande est `CONFIRMED` / `CANCELLED`, ou si la destination n’est pas desservie par le chauffeur.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
