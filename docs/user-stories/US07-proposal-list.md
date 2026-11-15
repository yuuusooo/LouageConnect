# US07 — Consulter les propositions reçues

**Responsable :** KORTAS Salsabil · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 1 · **Dépend de :** US06

> En tant que passager, je veux consulter les propositions reçues pour ma demande afin de choisir un départ.

## Critères d'acceptation

- [ ] Depuis une demande, le passager voit chaque proposition : chauffeur, heure de départ, places disponibles.
- [ ] Un message indique lorsqu’aucune proposition n’a été reçue.
- [ ] Une proposition en attente peut être acceptée (US08).

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/proposal-list/` — `GET /api/requests/:id/proposals` |
| Tests API | `backend/src/features/proposal-list/proposal-list.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/proposal-list/` — route `/passenger/requests/:id/proposals` (déjà branchée) |

## Notes

- Vérifier que la demande appartient bien au passager connecté (sinon 404/403).
- Cette page héberge les composants `proposal-accept` (US08, V1) et `proposal-refuse` (US10, V2) : chacun reçoit `[proposal]` et émet `(done)` pour rafraîchir la liste.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
